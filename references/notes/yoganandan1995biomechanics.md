# Biomechanics of Skull Fracture

- **Citation key:** `yoganandan1995biomechanics`
- **Authors:** Yoganandan, N and Pintar, F A and Sances, A and Walsh, P R and Ewing, C L and Thomas, D J and Snyder, R G
- **Year:** 1995
- **DOI:** [10.1089/neu.1995.12.659](https://doi.org/10.1089/neu.1995.12.659)
- **Local PDF:** none yet (values below are from the abstract)
- **Relevance:** ★★ **useful** (skull stiffness under impact)

## Summary

Twelve unembalmed human cadaver heads were loaded to failure at several sites on the skull,
both slowly (quasistatic) and by impact. Failure force, deflection, stiffness and energy were
measured. The skull is about five times stiffer under impact than under slow loading.

## Relevance to this project

- Sets the skull's local stiffness `k_skull` in the "Direct impact" model: the punch force
  bends the skull in by δ = F / k_skull, and that dent presses on the brain. We use the
  dynamic (impact) mean, 4023 N/mm, since a punch is an impact.

## Key equations / models

- Stiffness = force / deflection of the loaded skull region.

## Material parameters

| Parameter                         | Value         | Units | Tissue / condition         | Page     |
| --------------------------------- | ------------- | ----- | -------------------------- | -------- |
| Stiffness, all tests (range)      | 467 – 5867    | N/mm  | Whole heads, several sites | abstract |
| Stiffness, quasistatic (mean)     | 812 (SD 139)  | N/mm  | Same                       | abstract |
| Stiffness, dynamic (mean)         | 4023          | N/mm  | Same, impact loading       | abstract |
| Failure force, quasistatic (mean) | 6.4 (SD 1.1)  | kN    | Same                       | abstract |
| Failure force, dynamic (mean)     | 11.9          | kN    | Same                       | abstract |
| Failure deflection (mean)         | 12.0 (SD 1.6) | mm    | Quasistatic                | abstract |

## Open questions

- The per-site values (frontal vs temporo-parietal) are in the full text, not yet read.
