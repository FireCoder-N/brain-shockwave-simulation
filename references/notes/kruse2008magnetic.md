# Magnetic resonance elastography of the brain

- **Citation key:** `kruse2008magnetic`
- **Authors:** Kruse, Scott A. and Rose, Gregory H. and Glaser, Kevin J. and Manduca, Armando and Felmlee, Joel P. and Jack, Clifford R. and Ehman, Richard L.
- **Year:** 2008
- **DOI:** [10.1016/j.neuroimage.2007.08.030](https://doi.org/10.1016/j.neuroimage.2007.08.030)
- **Local PDF:** `references/papers/nihms47002.pdf` (not committed; NIH author manuscript, page
  numbers below are manuscript pages)
- **Relevance:** ★★ **useful** (context, with caveats)

## Summary

2D MR elastography at **100 Hz** in 25 healthy adults (23–79 yr). Shear stiffness is estimated
from the local shear wavelength λ: v = λ·f, then μ = ρ·v² with ρ = 1000 kg/m³. White matter
13.6 kPa, gray matter 5.22 kPa; no age trend detected.

## Relevance to this project

- The only paper we have at **100 Hz**, the frequency range of a punch. But its numbers are
  **not directly comparable** with `sack2007noninvasive`:
  - it reports an apparent "shear stiffness" ρv² from the wavelength alone, ignoring viscosity;
  - 2D processing (LFE algorithm); the authors note that 3D inversions (Green, Hamhaber) give
    **lower** values (p. 6);
  - white and gray matter are separated, while Sack reports a whole-slice average.
- Shows white matter is roughly 2–3× stiffer than gray matter. Relevant if we ever model the
  two tissues separately.
- Recommendation: keep Sack's values as defaults; cite Kruse as the upper end of the stiffness
  slider range and for the white/gray contrast.

## Key equations / models

- Shear wave speed (Eq. 2, p. 3): v = √(μ / ρ)
- Wavelength to speed (Eq. 3, p. 3): v = λ·f
- So μ = ρ·(λ·f)², with ρ = 1000 kg/m³ assumed (p. 3)

## Material parameters

| Parameter         | Value                    | Units | Tissue / condition                 | Page |
| ----------------- | ------------------------ | ----- | ---------------------------------- | ---- |
| Shear stiffness μ | 13.6 (95 % CI 12.3–14.8) | kPa   | Human white matter in vivo, 100 Hz | 5    |
| Shear stiffness μ | 5.22 (95 % CI 4.76–5.66) | kPa   | Human gray matter in vivo, 100 Hz  | 5    |
| Density ρ         | 1000                     | kg/m³ | Assumed (water)                    | 3    |

## Open questions

- Our stiffness slider goes up to 10 kPa; should the maximum be raised to ~15 kPa to cover
  Kruse's white-matter value?
