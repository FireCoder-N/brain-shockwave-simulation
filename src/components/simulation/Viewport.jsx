import { Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Select from '../Select.jsx';
import Hud from './Hud.jsx';
import HeatLegend from './HeatLegend.jsx';
import {
  DISPLAYS,
  METHODS,
  MODELS,
  READY_DISPLAYS,
  READY_METHODS,
  SIMULATED_MODELS,
} from '../../simulations/shared/modes.js';

// three.js is large: load the 3D view in its own chunk so the rest of the page appears first.
const Scene3D = lazy(() => import('./Scene3D.jsx'));

/**
 * Dropdown options; the ones not implemented yet are listed but disabled, marked "coming soon".
 * @param {string[]} ids @param {string[]} ready @param {string} group  Translation prefix
 * @param {import('i18next').TFunction} t
 */
function modeOptions(ids, ready, group, t) {
  return ids.map((id) => ({
    value: id,
    label: ready.includes(id)
      ? t(`${group}.${id}`)
      : t('viewport.comingSoon', { name: t(`${group}.${id}`) }),
    disabled: !ready.includes(id),
  }));
}

const OVERLAY_BUTTON =
  'rounded-lg border border-line px-2.5 py-1 text-xs font-medium backdrop-blur transition-colors';

/**
 * The simulation window: mode selectors and expand button on top, 3D view with HUD/legend
 * overlays in the middle, playback bar (passed as `transport`) at the bottom. Next to the axis
 * gizmo: the cut-view toggle and a button that turns the camera to look across the blow.
 *
 * @param {object} props
 * @param {string} props.model
 * @param {(id: string) => void} props.onModelChange
 * @param {string} props.method
 * @param {(id: string) => void} props.onMethodChange
 * @param {string} props.display
 * @param {(id: string) => void} props.onDisplayChange
 * @param {import('../../simulations/shared/parameters.js').ParameterValues} props.values
 * @param {import('react').ComponentProps<typeof Scene3D>['physics']} props.physics
 *   Simulated mesh to draw.
 * @param {{ label: string, value: string, unit: string }[]} props.hud
 * @param {import('react').ComponentProps<typeof HeatLegend> | null} props.legend
 * @param {boolean} props.expanded
 * @param {() => void} props.onToggleExpanded
 * @param {import('react').ReactNode} props.transport
 * @param {import('react').ReactNode} [props.overlay]  Extra floating content (full-view panel).
 * @param {string} [props.className]
 */
export default function Viewport({
  model,
  onModelChange,
  method,
  onMethodChange,
  display,
  onDisplayChange,
  values,
  physics,
  hud,
  legend,
  expanded,
  onToggleExpanded,
  transport,
  overlay,
  className = '',
}) {
  const { t } = useTranslation();
  const expandLabel = expanded ? t('viewport.collapse') : t('viewport.expand');
  const [cut, setCut] = useState(true);
  const [alignRequest, setAlignRequest] = useState(0);

  return (
    <section
      aria-label={t('viewport.label')}
      className={`flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-surface ${className}`}
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-3 py-2">
        <Select
          label={t('viewport.model')}
          value={model}
          onChange={onModelChange}
          options={modeOptions(MODELS, SIMULATED_MODELS, 'models', t)}
        />
        <Select
          label={t('viewport.method')}
          value={method}
          onChange={onMethodChange}
          options={modeOptions(METHODS, READY_METHODS, 'methods', t)}
        />
        <Select
          label={t('viewport.display')}
          value={display}
          onChange={onDisplayChange}
          options={modeOptions(DISPLAYS, READY_DISPLAYS, 'displays', t)}
        />
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleExpanded}
            aria-label={expandLabel}
            aria-pressed={expanded}
            title={expandLabel}
            className="grid size-8 place-items-center rounded-lg border border-line text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              {expanded ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 4v5H4m11-5v5h5M9 20v-5H4m11 5v-5h5"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        <Suspense
          fallback={
            <div className="grid h-full place-items-center text-sm text-muted">
              {t('viewport.loading3d')}
            </div>
          }
        >
          <Scene3D
            display={/** @type {'strain' | 'displacement'} */ (display)}
            values={values}
            physics={physics}
            cut={cut}
            alignRequest={alignRequest}
            showSkull={model !== 'directImpact'}
            label={t('viewport.sceneLabel', { model: t(`models.${model}`) })}
          />
        </Suspense>

        {/* Overlays don't capture the pointer, so dragging still rotates the scene. */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-2">
          <Hud items={hud} />
          {legend && <HeatLegend {...legend} />}
        </div>
        {/* View tools, left of the axis gizmo (which takes the top-right corner). */}
        <div className="absolute top-3 right-[8.5rem] flex flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={() => setCut((c) => !c)}
            aria-pressed={cut}
            title={t('viewport.cutTitle')}
            className={`${OVERLAY_BUTTON} ${cut ? 'bg-accent text-accent-fg' : 'bg-bg/80 text-fg hover:bg-surface-2'}`}
          >
            {t('viewport.cut')}
          </button>
          <button
            type="button"
            onClick={() => setAlignRequest((n) => n + 1)}
            title={t('viewport.alignToHitTitle')}
            className={`${OVERLAY_BUTTON} bg-bg/80 text-fg hover:bg-surface-2`}
          >
            {t('viewport.alignToHit')}
          </button>
        </div>
        {overlay}
      </div>

      {transport}
    </section>
  );
}
