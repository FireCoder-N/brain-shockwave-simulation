/**
 * Simulation modes, kept on independent axes (labels: models.<id> / methods.<id> /
 * displays.<id> in the translation files):
 * - MODELS change the geometry and restart the simulation.
 * - METHODS choose the physics engine and restart the simulation.
 * - DISPLAYS only change how the same simulation is drawn, and can switch live.
 */

export const MODELS = ['sphere', 'twoLobes'];

/** Models the physics engines can simulate; the others are listed as "coming soon". */
export const SIMULATED_MODELS = ['sphere'];

export const METHODS = ['springNetwork', 'tetrahedral', 'radial'];

/** Methods that are implemented; the others are listed as "coming soon". */
export const READY_METHODS = ['springNetwork'];

export const DISPLAYS = ['strain', 'displacement', 'pressure'];

/** Displays the engines can draw; the others are listed as "coming soon". */
export const READY_DISPLAYS = ['strain', 'displacement'];

/** Playback speeds as a fraction of real time (1 is labeled "Real time"). */
export const SPEEDS = [1, 1 / 10, 1 / 30, 1 / 100];
