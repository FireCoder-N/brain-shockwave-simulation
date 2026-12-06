/**
 * Parameter definitions for the simulation UI. The parameter panel is generated from this data.
 * Labels and descriptions are translated: see `params.<id>.label` / `.description` and
 * `groups.<id>` in src/i18n/locales/*.json.
 *
 * Values in the UI are in DISPLAY units (e.g. kPa). `scale` converts to SI: si = display × scale.
 * Convert with `toSI()` at the boundary to the physics engine.
 *
 * Sources: values with a citation key in a comment come from references/references.bib. The
 * rest (impact angles, offset, mesh settings) are modelling choices, not measured quantities.
 */

/**
 * A number set with a slider.
 * @typedef {object} NumberParameter
 * @property {string} id           Also the translation key: params.<id>.label / .description
 * @property {undefined} [type]
 * @property {string} [symbol]     Physics symbol, shown next to the label.
 * @property {string} unit         Display unit ('' for dimensionless).
 * @property {number} scale        Multiply a display value by this to get SI.
 * @property {number} min
 * @property {number} max
 * @property {number} step
 * @property {number} default
 * @property {boolean} [advanced]  Hidden unless "Show advanced" is on.
 */

/**
 * One of a few named options, set with a toggle. Option labels: params.<id>.options.<option>.
 * @typedef {object} ChoiceParameter
 * @property {string} id
 * @property {'choice'} type
 * @property {string[]} options
 * @property {string} default
 * @property {boolean} [advanced]
 */

/** @typedef {NumberParameter | ChoiceParameter} ParameterDef */

/**
 * @typedef {object} ParameterGroup
 * @property {string} id  Translation key: groups.<id>
 * @property {ParameterDef[]} params
 */

const DEG = Math.PI / 180;

/** Mean adult brain mass [kg]: 1341 g, Thai men ≤ 45 yr (n = 299), heymsfield2009differences, Table 1. */
const BRAIN_MASS = 1.341;
/** Brain tissue density used to get that mass [kg/m³]: 1.03 kg/L, heymsfield2009differences, p. 41. */
const BRAIN_MASS_DENSITY = 1030;

/**
 * Radius of the spherical brain model [m]: the sphere with the same volume as a mean adult brain.
 *
 *   V = m / ρ           volume of the brain
 *   R = ∛(3V / (4π))    radius of a sphere with that volume   (≈ 0.068 m)
 */
export const BRAIN_RADIUS = Math.cbrt((3 * (BRAIN_MASS / BRAIN_MASS_DENSITY)) / (4 * Math.PI));

/**
 * Outer radius of the head, for its moment of inertia [m]. PROVISIONAL [citation needed]:
 * a typical magnitude, until we have measured head inertias (Yoganandan et al. 2009, SAE 880638).
 */
export const HEAD_RADIUS = 0.09;

/**
 * Moment of inertia of the head [kg·m²], treating it as a uniform ball:  I = (2/5)·M·R²
 * @param {number} M  Head mass [kg]
 */
export function headInertia(M) {
  return 0.4 * M * HEAD_RADIUS ** 2;
}

/** @type {ParameterGroup[]} */
export const PARAMETER_GROUPS = [
  {
    id: 'impact',
    params: [
      {
        id: 'punchSpeed',
        symbol: 'v',
        unit: 'm/s',
        scale: 1,
        min: 2,
        max: 15,
        step: 0.5,
        default: 9, // 9.14 m/s mean hand velocity, walilko2005biomechanics, p. 714
      },
      // The boxers in walilko2005biomechanics hit an unguarded dummy head.
      { id: 'guard', unit: '%', scale: 0.01, min: 0, max: 100, step: 5, default: 0 },
      {
        id: 'impactPolar',
        symbol: 'θ',
        unit: '°',
        scale: DEG,
        min: 0,
        max: 180,
        step: 5,
        default: 90,
      },
      {
        id: 'impactAzimuth',
        symbol: 'φ',
        unit: '°',
        scale: DEG,
        min: 0,
        max: 360,
        step: 5,
        default: 90,
      },
      { id: 'offset', symbol: 'd', unit: 'cm', scale: 0.01, min: 0, max: 6, step: 0.5, default: 0 },
      {
        id: 'offsetDirection',
        symbol: 'ψ',
        unit: '°',
        scale: DEG,
        min: 0,
        max: 360,
        step: 15,
        default: 0,
        advanced: true,
      },
      {
        id: 'fistMass',
        symbol: 'm',
        unit: 'kg',
        scale: 1,
        min: 0.5,
        max: 6, // covers super heavyweights, 5.0 (SD 2.4) kg, walilko2005biomechanics, p. 716
        step: 0.1,
        default: 2.9, // effective punch mass, walilko2005biomechanics, p. 714 and abstract
        advanced: true,
      },
      {
        // How long the fist stays in contact with the head; sets the peak force.
        id: 'contactDuration',
        symbol: 'T',
        unit: 'ms',
        scale: 1e-3,
        min: 5,
        max: 30,
        step: 0.5,
        // ≈ 11.4 ms mean head-acceleration duration, 13 ms total in the worked example
        // (walilko2005biomechanics, p. 714).
        default: 12,
        advanced: true,
      },
    ],
  },
  {
    id: 'tissue',
    params: [
      {
        id: 'shearModulus',
        symbol: 'G',
        unit: 'kPa',
        scale: 1e3,
        min: 0.5,
        max: 15, // covers white matter at 100 Hz, 13.6 kPa (kruse2008magnetic)
        step: 0.01,
        default: 1.56, // sack2007noninvasive, Table 1: human brain in vivo, 50 Hz
      },
      {
        id: 'viscosity',
        symbol: 'η',
        unit: 'Pa·s',
        scale: 1,
        min: 0,
        max: 20,
        step: 0.1,
        default: 3.4, // sack2007noninvasive, Table 1: human brain in vivo, 50 Hz
      },
      {
        id: 'density',
        symbol: 'ρ',
        unit: 'kg/m³',
        scale: 1,
        min: 1000,
        max: 1100,
        step: 5,
        default: BRAIN_MASS_DENSITY, // 1030 kg/m³, heymsfield2009differences, p. 41
        advanced: true,
      },
    ],
  },
  {
    id: 'model',
    params: [
      {
        id: 'headMass',
        symbol: 'M',
        unit: 'kg',
        scale: 1,
        min: 2.5,
        max: 6.5, // adult heads ≈ 2.8–6.5 kg (Yoganandan et al. 2009, not yet in references.bib)
        step: 0.01,
        default: 4.54, // Hybrid III 50th male head, 10.0 lb, humaneticshybridiii50productsheet
        advanced: true,
      },
      { id: 'layers', unit: '', scale: 1, min: 1, max: 5, step: 1, default: 3 },
      // Icosphere subdivisions: 1, 2, 3 → 42, 162, 642 points per layer.
      { id: 'resolution', unit: '', scale: 1, min: 1, max: 3, step: 1, default: 2, advanced: true },
    ],
  },
];

/** All parameter definitions, flattened. */
export const PARAMETERS = PARAMETER_GROUPS.flatMap((g) => g.params);

/** Numeric parameters only (the ones with sliders). */
export const NUMBER_PARAMETERS = /** @type {NumberParameter[]} */ (
  PARAMETERS.filter((p) => p.type !== 'choice')
);

/**
 * Display-unit values keyed by parameter id (numbers for sliders, option names for choices).
 * @typedef {Record<string, number | string>} ParameterValues
 */

/** @returns {ParameterValues} */
export function defaultValues() {
  return Object.fromEntries(PARAMETERS.map((p) => [p.id, p.default]));
}

/**
 * Convert the numeric display-unit values to SI for the physics engine (choices are left out:
 * read them from `values` directly).
 * @param {ParameterValues} values
 * @returns {Record<string, number>}
 */
export function toSI(values) {
  return Object.fromEntries(
    NUMBER_PARAMETERS.map((p) => [p.id, Number(values[p.id] ?? p.default) * p.scale]),
  );
}

/**
 * Presets for non-expert visitors (translation key: presets.<id>). Display units; unspecified
 * parameters use defaults.
 * @type {{ id: string, values: Partial<ParameterValues> }[]}
 */
export const PRESETS = [
  {
    id: 'jab',
    // A straight punch to the face, as measured by walilko2005biomechanics (means).
    values: { punchSpeed: 9, fistMass: 2.9, guard: 0, impactPolar: 80, impactAzimuth: 0 },
  },
  {
    id: 'hook',
    values: {
      punchSpeed: 11,
      fistMass: 5, // super heavyweight effective mass, walilko2005biomechanics, p. 716
      guard: 20,
      impactPolar: 90,
      impactAzimuth: 90,
      offset: 3,
    },
  },
];

/** @param {string} presetId @returns {ParameterValues} */
export function presetValues(presetId) {
  const preset = PRESETS.find((p) => p.id === presetId);
  return /** @type {ParameterValues} */ ({ ...defaultValues(), ...(preset?.values ?? {}) });
}

/**
 * Which preset the current values match exactly, or 'custom'.
 * @param {ParameterValues} values
 */
export function matchPreset(values) {
  const match = PRESETS.find((p) => {
    const target = presetValues(p.id);
    return PARAMETERS.every((d) => target[d.id] === values[d.id]);
  });
  return match?.id ?? 'custom';
}
