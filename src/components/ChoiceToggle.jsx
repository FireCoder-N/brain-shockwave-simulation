import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import InfoTip from './InfoTip.jsx';

/**
 * Labeled segmented toggle for picking one of a few options (a radio group, styled as buttons),
 * with an ⓘ explanation like the sliders.
 *
 * @param {object} props
 * @param {string} props.label
 * @param {string} props.value
 * @param {{ value: string, label: string }[]} props.options
 * @param {(value: string) => void} props.onChange
 * @param {string} [props.description]
 */
export default function ChoiceToggle({ label, value, options, onChange, description }) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1">
        <span id={`${id}-label`} className="text-sm font-medium">
          {label}
        </span>
        {description && <InfoTip text={description} label={t('panel.about', { name: label })} />}
      </div>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg border border-line bg-surface p-1"
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              value === o.value ? 'bg-accent text-accent-fg' : 'text-muted hover:text-fg'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
