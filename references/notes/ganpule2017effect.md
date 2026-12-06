# Effect of bulk modulus on deformation of the brain under rotational accelerations

- **Citation key:** `ganpule2017effect`
- **Authors:** Ganpule, S. and Daphalapurkar, N. P. and Cetingul, M. P. and Ramesh, K. T.
- **Year:** 2017 (online; printed in Shock Waves 2018, 28(1): 127–139)
- **DOI:** [10.1007/s00193-017-0791-z](https://doi.org/10.1007/s00193-017-0791-z)
- **Local PDF:** `references/papers/nihms928909.pdf` (not committed; NIH author manuscript, page
  numbers below are manuscript pages)
- **Relevance:** ★★★ **core** (bulk modulus, i.e. the pressure-wave speed)

## Summary

A subject-specific 3D head model (material point method, from MRI + DTI) is run with bulk moduli
spanning three orders of magnitude and compared with measured, non-injurious brain deformations
in a human volunteer (tagged MRI during mild head rotation). A bulk modulus **on the order of GPa**
matches the measurements best, and also gives the most plausible injury predictions.

## Relevance to this project

- Answers our main open question: **K ≈ 2 GPa** is the experimentally supported value. Many head
  models use much smaller values (MPa) only to keep their solvers stable.
- With K ≈ 2 GPa and G ≈ 1.5 kPa, the pressure wave (~1400 m/s) is ~1000× faster than the shear
  wave (~1.2 m/s). The paper stresses this **timescale separation** (p. 2): pressure fills the
  brain in < 1 ms, shear/rotation effects develop over > 10 ms. Any solver we build must handle
  both, which constrains the time step (a stiff problem).
- Table 1 is a ready-made literature review of measured and modelled bulk moduli.

## Key equations / models

- Pressure stabilization against volumetric locking (Eq. 11, p. 7): F_new = (J_cell / J_mp)^(1/3) · F_old
- Not needed by us now; relevant only if we build a finite-element/MPM solver.

## Material parameters

| Parameter                   | Value               | Units | Tissue / condition                                                          | Page |
| --------------------------- | ------------------- | ----- | --------------------------------------------------------------------------- | ---- |
| Bulk modulus K              | 2.10                | GPa   | Human brain, hydrodynamic compression, 0–100 Hz (Stalnaker 1969, secondary) | 23   |
| Bulk modulus K              | 2.08                | GPa   | Monkey brain, same (Stalnaker 1969, secondary)                              | 23   |
| Bulk modulus K              | 2.06                | GPa   | Human + monkey, 0–100 Hz (McElhaney et al. 1973, secondary)                 | 23   |
| Bulk modulus K              | 2.7                 | GPa   | Bovine gray matter, ultrasound 1.7 MHz (Etoh 1994, secondary)               | 23   |
| Dynamic bulk modulus K      | 1.46                | GPa   | Human cerebrum, ~10³ s⁻¹ (authors' unpublished data)                        | 6    |
| Dynamic bulk modulus K      | 1.19                | GPa   | Human cerebellum, ~10³ s⁻¹ (unpublished)                                    | 6    |
| Bulk modulus used in models | 0.83 MPa – 2.37 GPa | –     | Survey of head models (Table 1b)                                            | 23   |
| White matter G₀ / G∞        | 1520 / 286          | Pa    | Model input (from Lee et al., secondary)                                    | 24   |
| Gray matter G₀ / G∞         | 2750 / 385          | Pa    | Model input (secondary)                                                     | 24   |

## Open questions

- The measured 2.06–2.10 GPa values are from 1969/1973 papers we do not have. Good enough to cite
  through this paper for now?
