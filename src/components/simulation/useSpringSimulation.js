import { useCallback, useEffect, useRef, useState } from 'react';

/** @typedef {import('../../simulations/springNetwork/engine.js').Frame} Frame */
/** @typedef {import('../../simulations/springNetwork/engine.js').Topology} Topology */

/**
 * @typedef {object} SimulationRun
 * @property {Topology} topology
 * @property {{ impulse: number, peakForce: number }} summary
 * @property {Frame[]} frames                       Computed so far, one per FRAME_DT
 * @property {{ displacement: number, strain: number }} maxima
 *   Largest values over all computed frames (fixes the color scales)
 * @property {number[]} maxStrainSoFar              Largest strain up to each frame
 * @property {boolean} done
 */

/**
 * Runs the spring-network engine in a Web Worker and collects its frames.
 *
 * @returns {{ run: SimulationRun | null, computedTime: number, start: (si: Record<string, number>, model: import('../../simulations/springNetwork/engine.js').Model) => void, clear: () => void }}
 */
export default function useSpringSimulation() {
  const workerRef = useRef(/** @type {Worker | null} */ (null));
  const idRef = useRef(0);
  const [run, setRun] = useState(/** @type {SimulationRun | null} */ (null));

  useEffect(() => () => workerRef.current?.terminate(), []);

  const start = useCallback(
    (
      /** @type {Record<string, number>} */ si,
      /** @type {import('../../simulations/springNetwork/engine.js').Model} */ model,
    ) => {
      if (!workerRef.current) {
        workerRef.current = new Worker(
          new URL('../../simulations/springNetwork/worker.js', import.meta.url),
          { type: 'module' },
        );
      }
      const id = ++idRef.current;
      const worker = workerRef.current;
      setRun(null);

      worker.onmessage = (/** @type {MessageEvent} */ event) => {
        const message = event.data;
        if (message.id !== idRef.current) return; // stale message from an older run
        if (message.type === 'start') {
          const frame = /** @type {Frame} */ (message.frame);
          setRun({
            topology: message.topology,
            summary: message.summary,
            frames: [frame],
            maxima: { displacement: 0, strain: 0 },
            maxStrainSoFar: [frame.maxStrain],
            done: false,
          });
        } else if (message.type === 'frames') {
          setRun((prev) => {
            if (!prev) return prev;
            const frames = [...prev.frames, ...message.frames];
            const maxima = { ...prev.maxima };
            const maxStrainSoFar = [...prev.maxStrainSoFar];
            for (const f of /** @type {Frame[]} */ (message.frames)) {
              maxima.displacement = Math.max(maxima.displacement, f.maxDisplacement);
              maxima.strain = Math.max(maxima.strain, f.maxStrain);
              maxStrainSoFar.push(Math.max(maxStrainSoFar[maxStrainSoFar.length - 1], f.maxStrain));
            }
            return { ...prev, frames, maxima, maxStrainSoFar };
          });
        } else if (message.type === 'done') {
          setRun((prev) => prev && { ...prev, done: true });
        }
      };
      worker.postMessage({ id, si, model });
    },
    [],
  );

  const clear = useCallback(() => {
    idRef.current++; // ignore anything still arriving
    setRun(null);
  }, []);

  const last = run?.frames[run.frames.length - 1];
  return { run, computedTime: last?.time ?? 0, start, clear };
}
