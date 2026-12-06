import { heatGradientCss } from '../../simulations/shared/colormap.js';

/**
 * Color scale legend for the heat-colored displays, with an optional marked value (e.g. an
 * injury threshold) shown as a tick on the bar when it lies inside the scale.
 *
 * @param {object} props
 * @param {string} props.title  What the colors show, e.g. "Displacement"
 * @param {string} props.low    Text under the left end, e.g. "0"
 * @param {string} props.high   Text under the right end, e.g. "3.7 mm"
 * @param {{ at: number, label: string } | null} [props.marker]
 *   Position on the bar (0 = left end, 1 = right end; hidden if > 1) and its text.
 * @param {string} [props.className]
 */
export default function HeatLegend({ title, low, high, marker = null, className = '' }) {
  const showTick = marker !== null && marker.at >= 0 && marker.at <= 1;
  return (
    <div
      className={`rounded-lg border border-line bg-bg/80 px-3 py-2 text-xs backdrop-blur ${className}`}
    >
      <div className="mb-1 font-medium">{title}</div>
      <div className="relative w-36">
        <div className="h-2 rounded-full" style={{ background: heatGradientCss() }} />
        {showTick && (
          <div
            className="absolute -top-0.5 h-3 w-0.5 -translate-x-1/2 rounded-full bg-fg"
            style={{ left: `${marker.at * 100}%` }}
            aria-hidden="true"
          />
        )}
      </div>
      <div className="mt-1 flex w-36 justify-between text-muted tabular-nums">
        <span>{low}</span>
        <span>{high}</span>
      </div>
      {marker && (
        <div className="mt-1 flex items-center gap-1.5 text-muted">
          <span className="inline-block h-3 w-0.5 rounded-full bg-fg" aria-hidden="true" />
          {marker.label}
        </div>
      )}
    </div>
  );
}
