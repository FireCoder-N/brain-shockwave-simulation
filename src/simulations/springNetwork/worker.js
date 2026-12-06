/**
 * Web Worker: runs the spring-network engine off the main thread, so the page stays responsive.
 *
 * Messages in:   { id, si, loading }                  start a new run (replaces any running one)
 * Messages out:  { id, type: 'start', topology, summary, frame }
 *                { id, type: 'frames', frames }       a batch of newly computed frames
 *                { id, type: 'done' }
 *
 * Frames are computed in batches of ~30 ms, yielding in between so a new run can take over.
 */

import { createSpringRun } from './engine.js';
import { FRAME_DT, RUN_DURATION } from '../shared/playback.js';

const TOTAL_FRAMES = Math.round(RUN_DURATION / FRAME_DT);
const BATCH_MS = 30;

let currentId = 0;

self.onmessage = (/** @type {MessageEvent} */ event) => {
  const { id, si, loading } = event.data;
  currentId = id;
  const run = createSpringRun({ si, loading });
  self.postMessage({
    id,
    type: 'start',
    topology: run.topology,
    summary: run.summary,
    frame: run.firstFrame(),
  });

  let computed = 0;
  const work = () => {
    if (currentId !== id) return; // a newer run took over
    const frames = [];
    const started = performance.now();
    while (computed < TOTAL_FRAMES && performance.now() - started < BATCH_MS) {
      frames.push(run.nextFrame());
      computed++;
    }
    self.postMessage({ id, type: 'frames', frames });
    if (computed < TOTAL_FRAMES) setTimeout(work, 0);
    else self.postMessage({ id, type: 'done' });
  };
  setTimeout(work, 0);
};
