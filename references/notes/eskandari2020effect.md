# The effect of large deformation on Poisson’s ratio of brain white matter: An experimental study

- **Citation key:** `eskandari2020effect`
- **Authors:** Eskandari, Faezeh and Rahmani, Zahra and Shafieian, Mehdi
- **Year:** 2020 (online; printed 2021, vol. 235(4))
- **DOI:** [10.1177/0954411920984027](https://doi.org/10.1177/0954411920984027)
- **Local PDF:** `references/papers/eskandari2020.pdf` (not committed)
- **Relevance:** ★★ **useful**

## Summary

Bovine white-matter cubes (n = 25) compressed by 5 %, 10 % and 30 % (unconfined, lubricated,
10 mm/min, 60 s hold). Axial and transverse strains measured from video give Poisson's ratio ν.
At 5–10 % strain ν ≈ 0.45–0.47 (nearly incompressible); at 30 % ν ≈ 0.67, which the authors
attribute to tissue damage beyond the injury threshold.

## Relevance to this project

- Supports treating brain tissue as **nearly incompressible** (bulk modulus K ≫ shear modulus G)
  at the strains we expect. This decides how fast pressure waves travel compared with shear waves
  (see `longitudinalWaveSpeed` in `src/physics/materials.js`).
- Quotes a **tissue injury threshold of ≈ 18 % tensile strain** (from other papers: Wright &
  Ramesh 2012, Bain & Meaney 2000). That could later drive an "injury risk" color scale, but we
  should cite the original papers, not this one.
- Caveat: quasi-static test. ν = 0.45 would imply K ≈ 10·G, far softer than the K ≈ 2 GPa
  (water-like) usually assumed for fast loading. A measured ν near 0.5 cannot pin down K.

## Key equations / models

- Poisson's ratio (Eq. 1, p. 403): ν = −ε_transverse / ε_axial
- Standard isotropic relation (not in the paper, textbook): K = 2G(1 + ν) / (3(1 − 2ν))

## Material parameters

| Parameter                 | Value       | Units            | Tissue / condition                               | Page |
| ------------------------- | ----------- | ---------------- | ------------------------------------------------ | ---- |
| Poisson's ratio ν         | 0.45 ± 0.01 | –                | Bovine white matter, 5 % compression             | 403  |
| Poisson's ratio ν         | 0.47 ± 0.1  | –                | Bovine white matter, 10 % compression            | 403  |
| Poisson's ratio ν         | 0.67 ± 0.05 | –                | Bovine white matter, 30 % compression (damaged?) | 403  |
| Injury threshold          | ≈ 18        | % tensile strain | Cited from refs 37–39 (secondary)                | 404  |
| Compressive failure onset | 30–50       | % strain         | Cited from Bilston (secondary)                   | 404  |

## Open questions

- Which bulk modulus K should we use for impact loading? Needs a source that measures it at high
  rates (none of the current papers do).
- Do we want an injury-threshold overlay? If yes, add Bain & Meaney 2000 to the references.
