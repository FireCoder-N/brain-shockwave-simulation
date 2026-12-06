# Tissue-Level Thresholds for Axonal Damage in an Experimental Model of Central Nervous System White Matter Injury

- **Citation key:** `bain2000tissue`
- **Authors:** Bain, Allison C. and Meaney, David F.
- **Year:** 2000
- **DOI:** [10.1115/1.1324667](https://doi.org/10.1115/1.1324667)
- **Local PDF:** `references/papers/BainMeaney2000_TissueThresholdsDamage.pdf` (not committed)
- **Relevance:** ★★ **useful** (for a future injury-risk view)

## Summary

The right optic nerve of adult guinea pigs (a model of brain white matter) was stretched
dynamically in vivo (70 animals, 7 stretch levels, strain rate ≈ 30–60 s⁻¹). Injury was measured
morphologically (neurofilament staining) and functionally (delay of the visual evoked potential).
Logistic regression and ROC analysis give strain thresholds for axonal injury.

## Relevance to this project

- The original source of the "≈ 18 % strain" threshold quoted in `eskandari2020effect`:
  0.18 is the optimal **functional** threshold, 0.21 the optimal **morphological** one.
- If we add an injury-risk color scale, these three levels (conservative / optimal / liberal)
  map naturally onto it: below 0.13–0.14 no injury observed, above 0.28–0.34 all nerves injured.
- Caveats: guinea pig optic nerve (not human brain), uniaxial stretch (our model gives 3D strain),
  and **Lagrangian strain**, so we must compute the same measure to compare.

## Key equations / models

- Lagrangian (Green) strain along the nerve: E₁₁ = ½(λ² − 1), λ = stretched length / initial
  length (definition used throughout, p. 616–617)

## Material parameters

| Parameter                                | Value | Units             | Tissue / condition             | Page |
| ---------------------------------------- | ----- | ----------------- | ------------------------------ | ---- |
| Morphological threshold, conservative    | 0.14  | Lagrangian strain | Guinea pig optic nerve in vivo | 615  |
| Morphological threshold, optimal         | 0.21  | Lagrangian strain | Same                           | 615  |
| Morphological threshold, liberal         | 0.34  | Lagrangian strain | Same                           | 615  |
| Functional (VEP) threshold, conservative | 0.13  | Lagrangian strain | Same                           | 615  |
| Functional (VEP) threshold, optimal      | 0.18  | Lagrangian strain | Same                           | 615  |
| Functional (VEP) threshold, liberal      | 0.28  | Lagrangian strain | Same                           | 615  |
| Strain rate of the stretch               | 30–60 | s⁻¹               | Loading condition              | 616  |

## Open questions

- Which threshold (functional 0.18 or morphological 0.21) would an injury overlay use?
