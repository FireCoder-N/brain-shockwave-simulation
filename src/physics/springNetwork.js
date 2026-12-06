/**
 * Mass-spring-damper network: point masses joined by Kelvin-Voigt springs (see kelvinVoigt.js).
 *
 * State vector (first-order form, for rk4Step):
 *   y = [x₀, y₀, z₀, x₁, …  (positions, 3N)  |  vx₀, vy₀, vz₀, …  (velocities, 3N)]
 *
 * For a spring between nodes a and b, with rest length L₀:
 *   d = x_b − x_a,   L = |d|,   û = d / L              direction from a to b
 *   x = L − L₀                                          extension (stretch > 0)
 *   ẋ = (v_b − v_a)·û                                   extension rate
 *   F = k·x + c·ẋ                                       tension (Kelvin-Voigt)
 *   node a is pulled toward b by F·û, node b toward a by −F·û   (equal and opposite)
 *
 * Newton's law for each node:  m·a = Σ spring forces + external force.
 *
 * Some nodes may be "driven": their motion is prescribed (e.g. glued to a moving skull), so
 * their acceleration comes from that motion instead of from forces.
 *
 * From material to springs. A spring of length L₀ stands in for a column of tissue of
 * cross-section ≈ L₀², so (axial stiffness = modulus × area / length):
 *
 *   k = E·L₀²/L₀ = E·L₀           c = η_E·L₀
 *
 * Brain tissue is nearly incompressible (eskandari2020effect), for which Young's modulus and the
 * extensional viscosity are three times the shear values:  E = 3G,  η_E = 3η.
 * This is an APPROXIMATION: a spring network's real stiffness also depends on how the springs
 * are arranged, and it cannot be both soft in shear and stiff in compression (see the Project
 * article). The tetrahedral method will not have this limitation.
 */

/**
 * @typedef {object} Network
 * @property {number} nodeCount
 * @property {Float64Array} positions   Rest positions [m]
 * @property {Float64Array} masses      [kg]
 * @property {Int32Array} springA
 * @property {Int32Array} springB
 * @property {Float64Array} restLength  [m]
 */

/**
 * @typedef {object} Driver  Prescribed motion for some nodes.
 * @property {Int32Array} nodes
 * @property {(t: number, i: number) => { v: number[], a: number[] }} motion
 *   Velocity [m/s] and acceleration [m/s²] of the i-th driven node at time t.
 */

/**
 * Spring constants from tissue properties (see the file header).
 *
 *   k = 3G·L₀       c = 3η·L₀
 *
 * @param {Float64Array} restLength  L₀ [m]
 * @param {number} G    Shear modulus [Pa]
 * @param {number} eta  Shear viscosity η [Pa·s]
 * @returns {{ k: Float64Array, c: Float64Array }}  [N/m], [N·s/m]
 */
export function springConstants(restLength, G, eta) {
  const E = 3 * G; // Young's modulus of an incompressible solid
  const etaE = 3 * eta; // its extensional viscosity
  return {
    k: restLength.map((L0) => E * L0),
    c: restLength.map((L0) => etaE * L0),
  };
}

/**
 * Build dy/dt = f(t, y) for the network.
 *
 * @param {object} p
 * @param {Network} p.network
 * @param {Float64Array} p.k     Spring stiffness per spring [N/m]
 * @param {Float64Array} p.c     Damping coefficient per spring [N·s/m]
 * @param {Driver} [p.driver]    Nodes with prescribed motion
 * @param {(t: number, force: Float64Array, y: Float64Array) => void} [p.externalForce]
 *   Adds external forces [N] into `force` (3N entries, already holding the spring forces);
 *   y is the current state.
 * @returns {(t: number, y: Float64Array) => Float64Array}
 */
export function networkDerivative({ network, k, c, driver, externalForce }) {
  const { nodeCount: N, masses, springA, springB, restLength } = network;
  const force = new Float64Array(3 * N);

  return (t, y) => {
    const dydt = new Float64Array(6 * N);
    const V = 3 * N; // offset of the velocities in y

    // ẋ = v
    dydt.set(y.subarray(V, 2 * V), 0);

    // Spring forces.
    force.fill(0);
    for (let e = 0; e < springA.length; e++) {
      const a = 3 * springA[e];
      const b = 3 * springB[e];
      const dx = y[b] - y[a];
      const dy = y[b + 1] - y[a + 1];
      const dz = y[b + 2] - y[a + 2];
      const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-12;
      const [ux, uy, uz] = [dx / L, dy / L, dz / L]; // û
      const x = L - restLength[e]; // extension
      const xDot = // (v_b − v_a)·û
        (y[V + b] - y[V + a]) * ux +
        (y[V + b + 1] - y[V + a + 1]) * uy +
        (y[V + b + 2] - y[V + a + 2]) * uz;
      const F = k[e] * x + c[e] * xDot; // tension
      force[a] += F * ux;
      force[a + 1] += F * uy;
      force[a + 2] += F * uz;
      force[b] -= F * ux;
      force[b + 1] -= F * uy;
      force[b + 2] -= F * uz;
    }
    externalForce?.(t, force, y);

    // v̇ = a = F / m
    for (let n = 0; n < N; n++) {
      const m = masses[n];
      dydt[V + 3 * n] = force[3 * n] / m;
      dydt[V + 3 * n + 1] = force[3 * n + 1] / m;
      dydt[V + 3 * n + 2] = force[3 * n + 2] / m;
    }

    // Driven nodes follow their prescribed motion.
    if (driver) {
      for (let i = 0; i < driver.nodes.length; i++) {
        const n = 3 * driver.nodes[i];
        const { v, a } = driver.motion(t, i);
        dydt.set(v, n);
        dydt.set(a, V + n);
      }
    }
    return dydt;
  };
}

/**
 * Strain and tension of every spring in state y.
 *
 *   ε = (L − L₀) / L₀          F = k·(L − L₀) + c·ẋ
 *
 * @param {Network} network
 * @param {Float64Array} k
 * @param {Float64Array} c
 * @param {Float64Array} y
 * @returns {{ strain: Float64Array, tension: Float64Array }}  [-], [N]
 */
export function springMeasures(network, k, c, y) {
  const { nodeCount: N, springA, springB, restLength } = network;
  const V = 3 * N;
  const strain = new Float64Array(springA.length);
  const tension = new Float64Array(springA.length);
  for (let e = 0; e < springA.length; e++) {
    const a = 3 * springA[e];
    const b = 3 * springB[e];
    const d = [y[b] - y[a], y[b + 1] - y[a + 1], y[b + 2] - y[a + 2]];
    const L = Math.hypot(...d) || 1e-12;
    const xDot = d.reduce((sum, di, i) => sum + (y[V + b + i] - y[V + a + i]) * (di / L), 0);
    const x = L - restLength[e];
    strain[e] = x / restLength[e];
    tension[e] = k[e] * x + c[e] * xDot;
  }
  return { strain, tension };
}

/**
 * Largest stable RK4 time step, estimated per node.
 *
 * A node of mass m held by springs Σk and dampers Σc behaves at worst like an oscillator with
 * ω² ≈ 2Σk/m and decay rate γ ≈ 2Σc/m (the factor 2 covers neighbors moving the opposite way).
 * RK4 is stable for ω·dt ≲ 2.8 and γ·dt ≲ 2.7; we keep a safety factor of 2:
 *
 *   dt = min over nodes of min(1.4/ω, 1.35/γ)
 *
 * @param {Network} network
 * @param {Float64Array} k
 * @param {Float64Array} c
 * @returns {number} dt [s]
 */
export function stableTimeStep(network, k, c) {
  const { nodeCount: N, masses, springA, springB } = network;
  const sumK = new Float64Array(N);
  const sumC = new Float64Array(N);
  springA.forEach((a, e) => {
    const b = springB[e];
    sumK[a] += k[e];
    sumK[b] += k[e];
    sumC[a] += c[e];
    sumC[b] += c[e];
  });
  let dt = Infinity;
  for (let n = 0; n < N; n++) {
    const w = Math.sqrt((2 * sumK[n]) / masses[n]);
    const gamma = (2 * sumC[n]) / masses[n];
    dt = Math.min(dt, w > 0 ? 1.4 / w : Infinity, gamma > 0 ? 1.35 / gamma : Infinity);
  }
  return dt;
}
