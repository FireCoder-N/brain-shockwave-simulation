import { heatGradientCss } from '../../simulations/shared/colormap.js';

/**
 * Color scale legend for the heat-colored displays.
 *
 * @param {object} props
 * @param {string} props.title  What the colors show, e.g. "Displacement"
 * @param {string} props.low    Text under the left end, e.g. "0"
 * @param {string} props.high   Text under the right end, e.g. "3.7 mm"
 * @param {string} [props.className]
 */
export default function HeatLegend({ title, low, high, className = '' }) {
  return (
    <div
      className={`rounded-lg border border-line bg-bg/80 px-3 py-2 text-xs backdrop-blur ${className}`}
    >
      <div className="mb-1 font-medium">{title}</div>
      <div className="h-2 w-36 rounded-full" style={{ background: heatGradientCss() }} />
      <div className="mt-1 flex justify-between text-muted tabular-nums">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}
