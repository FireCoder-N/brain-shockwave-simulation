# Non‐invasive measurement of brain viscoelasticity using magnetic resonance elastography

- **Citation key:** `sack2007noninvasive`
- **Authors:** Sack, Ingolf and Beierbach, Bernd and Hamhaber, Uwe and Klatt, Dieter and Braun, Jürgen
- **Year:** 2007 (online; printed in NMR Biomed. 2008, 21: 265–271)
- **DOI:** [10.1002/nbm.1189](https://doi.org/10.1002/nbm.1189)
- **Local PDF:** `references/papers/sack2007.pdf` (not committed)
- **Relevance:** ★★★ **core**

## Summary

Magnetic resonance elastography (MRE) of the living human brain: a head-rocker shakes the head at
25 Hz and 50 Hz, MRI images the resulting shear waves, and the wave pattern is inverted to a
complex shear modulus G* = G′ + iG″. Six healthy men, 23–39 repeat scans each over 6 months.
Values are averaged over the whole slice (gray + white matter).

## Relevance to this project

- Gives **in vivo human** shear modulus and shear viscosity, interpreted **with exactly our
  Kelvin-Voigt model** (μ = G′, η = G″/ω). These are the best-sourced defaults we have for the
  `shearModulus` and `viscosity` parameters.
- **Adopted:** the 50 Hz values (G = 1.56 kPa, η = 3.4 Pa·s) are the defaults of the
  `shearModulus` and `viscosity` parameters (`src/simulations/shared/parameters.js`).
- The paper itself warns that the Voigt model is only an approximation: the measured modulus rises
  with frequency (≈ +33 % from 25 to 50 Hz), which a pure Kelvin-Voigt material cannot reproduce.
- A punch lasts ~10 ms, i.e. frequency content around ~100 Hz, above the range measured here.
  The paper quotes other MRE studies at higher frequencies (see table).

## Key equations / models

- Complex shear modulus, Voigt interpretation: G* = μ + iωη (p. 267).
- Shear wave speed for the inversion uses ρ = 1000 kg/m³ (assumed, p. 267).
- Ad-hoc dispersion correction suggested (not a rheological model): μ + λ/ω with
  λ ≈ 120 kPa/s, which brings both frequencies to 1.7–2.2 kPa (p. 270).

## Material parameters

| Parameter                 | Value       | Units | Tissue / condition                             | Page |
| ------------------------- | ----------- | ----- | ---------------------------------------------- | ---- |
| Shear modulus μ (G′)      | 1.17 ± 0.03 | kPa   | Human brain in vivo, 25 Hz, slice average      | 269  |
| Shear modulus μ (G′)      | 1.56 ± 0.07 | kPa   | Human brain in vivo, 50 Hz, slice average      | 269  |
| Shear viscosity η         | 3.1 ± 0.4   | Pa·s  | Human brain in vivo, 25 Hz                     | 269  |
| Shear viscosity η         | 3.4 ± 0.2   | Pa·s  | Human brain in vivo, 50 Hz                     | 269  |
| Loss modulus G″           | 0.49 ± 0.06 | kPa   | Human brain in vivo, 25 Hz                     | 270  |
| Density ρ                 | 1000        | kg/m³ | Assumed by the authors, not measured           | 267  |
| Shear modulus (other MRE) | 2.5         | kPa   | Green et al. 2005, 65 Hz (cited, secondary)    | 270  |
| Shear modulus (other MRE) | 3.5         | kPa   | Hamhaber et al. 2007, 83 Hz (cited, secondary) | 270  |
| Shear modulus (other MRE) | 2.5–15.2    | kPa   | White matter, earlier MRE studies (cited)      | 265  |

## Open questions

- Which frequency best represents a punch? A ~100 Hz value (≈ 3–4 kPa, extrapolating the cited
  data) may suit impacts better than the 25 Hz value.
- Should we later move from Kelvin-Voigt to a model that captures dispersion (e.g. standard linear
  solid or a power-law/springpot model)?
