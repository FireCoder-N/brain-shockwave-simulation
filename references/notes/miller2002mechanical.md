# Mechanical properties of brain tissue in tension

- **Citation key:** `miller2002mechanical`
- **Authors:** Miller, Karol and Chinzei, Kiyoyuki
- **Year:** 2002
- **DOI:** [10.1016/S0021-9290(01)00234-2](<https://doi.org/10.1016/S0021-9290(01)00234-2>)
- **Local PDF:** `references/papers/miller2002.pdf` (not committed)
- **Relevance:** ★★ **useful** (mainly for a later, nonlinear model)

## Summary

First uniaxial **tension** tests of brain tissue (swine, in vitro, ~30 mm × 10 mm cylinders) at
strain rates 0.64 s⁻¹ and 0.0064 s⁻¹. The tissue is much **softer in tension than in
compression** and stiffens with loading rate. The authors propose a hyper-viscoelastic model:
an Ogden strain-energy function whose shear modulus relaxes over time (Prony series). It fits both
tension and compression up to ~30 % strain over five orders of magnitude of strain rate.

## Relevance to this project

- Supplies a **sourced instantaneous shear modulus** μ₀ = 842 Pa, the right quantity for very
  fast loading, because the relaxation times (0.5 s and 50 s) are far longer than our 20 ms
  run: during an impact the tissue has no time to relax.
- Shows brain tissue is **nonlinear** and **tension/compression asymmetric**. Our linear
  Kelvin-Voigt springs cannot capture this; it matters if strains exceed ~10 %.
- Caveats: swine (not human), in vitro, room temperature, and strain rates far below impact rates
  (a punch gives roughly 10–100 s⁻¹).

## Key equations / models

- Ogden hyperelastic energy (Eq. 2, p. 486): W = (2μ/α²)(λ₁^α + λ₂^α + λ₃^α − 3)
- Time-dependent version (Eq. 3, p. 487): the same energy in a convolution integral with the
  relaxing modulus
- Relaxing shear modulus (Eq. 4, p. 487): μ(t) = μ₀ [1 − Σₖ gₖ (1 − e^(−t/τₖ))]

## Material parameters

| Parameter                      | Value                     | Units | Tissue / condition                                  | Page |
| ------------------------------ | ------------------------- | ----- | --------------------------------------------------- | ---- |
| Instantaneous shear modulus μ₀ | 842                       | Pa    | Swine brain, in vitro, fit to tension + compression | 488  |
| Ogden exponent α               | 4.7                       | –     | Same fit                                            | 488  |
| Relaxation time τ₁             | 0.5                       | s     | From Miller 1999                                    | 488  |
| Relaxation coefficient g₁      | 0.450                     | –     | From Miller 1999                                    | 488  |
| Relaxation time τ₂             | 50                        | s     | From Miller 1999                                    | 488  |
| Relaxation coefficient g₂      | 0.365                     | –     | From Miller 1999                                    | 488  |
| Coefficient of variation       | 0.2 (medium) / 0.5 (fast) | –     | Test repeatability                                  | 485  |

## Open questions

- μ₀ = 842 Pa (swine, quasi-static fit) vs 1.17–1.56 kPa (human, in vivo MRE,
  `sack2007noninvasive`): same order of magnitude; which do we use as the default?
- If we add nonlinearity later, the Ogden model with α = 4.7 is a ready, sourced candidate.
