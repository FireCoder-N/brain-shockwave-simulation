import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Tabs from '../components/Tabs.jsx';
import Viewport from '../components/simulation/Viewport.jsx';
import TransportBar from '../components/simulation/TransportBar.jsx';
import ParameterPanel from '../components/simulation/ParameterPanel.jsx';
import StatisticsPanel from '../components/simulation/StatisticsPanel.jsx';
import useSpringSimulation from '../components/simulation/useSpringSimulation.js';
import { defaultValues, presetValues, toSI } from '../simulations/shared/parameters.js';
import { READY_METHODS, SIMULATED_MODELS } from '../simulations/shared/modes.js';
import { frameAt, initialPlayback, playbackReducer } from '../simulations/shared/playback.js';
import { restTopology } from '../simulations/springNetwork/engine.js';
import { formatNumber } from '../i18n/format.js';
import { AXONAL_INJURY_STRAIN } from '../physics/injury.js';

const NO_MAXIMA = { displacement: 0, strain: 0 };

/**
 * Home page. Desktop: fills one screen, simulation window and panel split 50/50 (panel scrolls
 * inside). Mobile: stacks and the page scrolls. "Expand" turns the simulation window into a
 * full-page overlay with a floating, collapsible parameter panel.
 *
 * Strike starts a run of the physics engine in a background worker; playback shows its frames
 * as they are computed and never runs ahead of them. Changing any setting resets the run, so the
 * picture always matches the controls.
 */
export default function SimulationPage() {
  const { t, i18n } = useTranslation();
  const [model, setModel] = useState('brainInSkull');
  const [method, setMethod] = useState('springNetwork');
  const [display, setDisplay] = useState('strain');
  const [values, setValues] = useState(defaultValues);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [playback, dispatch] = useReducer(playbackReducer, initialPlayback);
  const [speed, setSpeed] = useState(1 / 30);
  const [tab, setTab] = useState('parameters');
  const [expanded, setExpanded] = useState(false);
  const [floatingOpen, setFloatingOpen] = useState(true);
  const simulation = useSpringSimulation();
  const { run } = simulation;

  /** Whether the physics engine covers this model and method (else: preview illustration). */
  const simulated = SIMULATED_MODELS.includes(model) && READY_METHODS.includes(method);
  const lang = i18n.language;

  // The mesh at rest, drawn before the first strike.
  const { layers, resolution } = values;
  const idleTopology = useMemo(
    () =>
      simulated
        ? restTopology({ layers: Number(layers), resolution: Number(resolution), density: 1 })
        : null,
    [simulated, layers, resolution],
  );

  // Advance simulated time while running, but never beyond the computed frames.
  const limitRef = useRef(/** @type {number | undefined} */ (undefined));
  limitRef.current = simulated ? simulation.computedTime : undefined;
  useEffect(() => {
    if (playback.status !== 'running') return;
    let last = performance.now();
    let frame = requestAnimationFrame(function loop(now) {
      dispatch({ type: 'tick', dt: ((now - last) / 1000) * speed, limit: limitRef.current });
      last = now;
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [playback.status, speed]);

  // Full view: Esc closes it, and the page behind doesn't scroll.
  useEffect(() => {
    if (!expanded) return;
    /** @param {KeyboardEvent} e */
    const onKey = (e) => e.key === 'Escape' && setExpanded(false);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [expanded]);

  /** Back to the start: no run, playback idle. */
  const resetRun = () => {
    simulation.clear();
    dispatch({ type: 'reset' });
  };

  /** Playback actions; a strike also starts a new engine run. @param {import('../simulations/shared/playback.js').PlaybackAction} action */
  const playbackAction = (action) => {
    if (action.type === 'strike' && simulated)
      simulation.start(
        toSI(values),
        /** @type {import('../simulations/springNetwork/engine.js').Model} */ (model),
      );
    if (action.type === 'reset') simulation.clear();
    dispatch(action);
  };

  /** Any setting change invalidates the current run. @param {(prev: import('../simulations/shared/parameters.js').ParameterValues) => import('../simulations/shared/parameters.js').ParameterValues} update */
  const changeValues = (update) => {
    setValues(update);
    if (playback.status !== 'idle') resetRun();
  };

  // The frame on screen and the numbers that go with it.
  const frameIndex = run ? Math.min(frameAt(playback.time), run.frames.length - 1) : 0;
  const frame = run && playback.status !== 'idle' ? run.frames[frameIndex] : null;
  const maxima = run?.maxima ?? NO_MAXIMA;
  const physics =
    simulated && idleTopology ? { topology: run?.topology ?? idleTopology, frame, maxima } : null;

  const fmt = (/** @type {number} */ value, /** @type {number} */ digits) =>
    formatNumber(value, digits, lang);
  const peakForce = run ? fmt(run.summary.peakForce / 1000, 2) : '—'; // N → kN
  const maxStrainNow = frame && run ? fmt(run.maxStrainSoFar[frameIndex] * 100, 1) : '—';

  // Color scale: 0 to the largest value so far. The strain scale also marks the strain at which
  // axons are likely to be injured (bain2000tissue, see physics/injury.js).
  const legend = simulated
    ? ({
        strain: {
          title: t('viewport.legend.strain'),
          low: '0',
          high: run ? `${fmt(maxima.strain * 100, 1)} %` : '—',
          marker: {
            at: maxima.strain > 0 ? AXONAL_INJURY_STRAIN / maxima.strain : Infinity,
            label: `${t('viewport.legend.threshold')}: ${fmt(AXONAL_INJURY_STRAIN * 100, 1)} %`,
          },
        },
        displacement: {
          title: t('viewport.legend.displacement'),
          low: '0',
          high: run ? `${fmt(maxima.displacement * 1000, 1)} mm` : '—',
        },
      }[display] ?? null)
    : null;

  const parameterPanel = (/** @type {boolean} */ compact) => (
    <ParameterPanel
      compact={compact}
      values={values}
      onChange={(id, v) => changeValues((prev) => ({ ...prev, [id]: v }))}
      onPreset={(id) => changeValues(() => presetValues(id))}
      onReset={() => changeValues(() => defaultValues())}
      showAdvanced={showAdvanced}
      onShowAdvancedChange={setShowAdvanced}
    />
  );

  const floatingPanel = expanded && (
    <div className="absolute top-36 right-3 bottom-3 flex w-[min(22rem,calc(100%-1.5rem))] flex-col items-end gap-2">
      <button
        type="button"
        onClick={() => setFloatingOpen((o) => !o)}
        aria-expanded={floatingOpen}
        className="rounded-lg border border-line bg-bg/90 px-3 py-1.5 text-xs font-medium backdrop-blur hover:bg-surface-2"
      >
        {floatingOpen ? t('panel.hidePanel') : t('panel.showPanel')}
      </button>
      {floatingOpen && (
        <div className="min-h-0 w-full flex-1 overflow-y-auto rounded-xl border border-line bg-bg/90 p-3 shadow-lg backdrop-blur">
          {parameterPanel(true)}
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 p-3 sm:px-5 md:h-[calc(100dvh-3.5rem)]">
      <div
        className={
          expanded
            ? 'fixed inset-0 z-50 flex bg-bg p-2 sm:p-3'
            : 'flex h-[70vh] min-h-96 md:h-auto md:min-h-0 md:flex-1'
        }
      >
        <Viewport
          className="min-w-0 flex-1"
          model={model}
          onModelChange={(id) => {
            setModel(id);
            resetRun();
          }}
          method={method}
          onMethodChange={(id) => {
            setMethod(id);
            resetRun();
          }}
          display={display}
          onDisplayChange={setDisplay}
          values={values}
          physics={physics}
          legend={legend}
          hud={[
            { label: t('viewport.hud.peakForce'), value: peakForce, unit: 'kN' },
            { label: t('viewport.hud.maxStrain'), value: maxStrainNow, unit: '%' },
            {
              label: t('viewport.hud.time'),
              value: playback.status === 'idle' ? '—' : fmt(playback.time * 1000, 1),
              unit: 'ms',
            },
          ]}
          expanded={expanded}
          onToggleExpanded={() => setExpanded((e) => !e)}
          overlay={floatingPanel}
          transport={
            <TransportBar
              playback={playback}
              dispatch={playbackAction}
              speed={speed}
              onSpeedChange={setSpeed}
            />
          }
        />
      </div>

      <section className="flex min-h-0 flex-col rounded-xl border border-line bg-surface md:flex-1">
        <div className="border-b border-line px-2">
          <Tabs
            idPrefix="panel"
            label={t('panel.label')}
            tabs={[
              { id: 'parameters', label: t('panel.parameters') },
              { id: 'statistics', label: t('panel.statistics') },
            ]}
            value={tab}
            onChange={setTab}
          />
        </div>
        <div
          role="tabpanel"
          id={`panel-panel-${tab}`}
          aria-labelledby={`panel-tab-${tab}`}
          className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4"
        >
          {tab === 'parameters' ? (
            parameterPanel(false)
          ) : (
            <StatisticsPanel
              values={{
                peakForce,
                maxStrain: run ? fmt(maxima.strain * 100, 1) : '—',
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
}
