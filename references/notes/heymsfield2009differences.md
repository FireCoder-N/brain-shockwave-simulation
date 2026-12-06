# Differences between brain mass and body weight scaling to height: potential mechanism of reduced mass-specific resting energy expenditure of taller adults

- **Citation key:** `heymsfield2009differences`
- **Authors:** Heymsfield, Steven B. and Chirachariyavej, Thamrong and Rhyu, Im Joo and Roongpisuthipong, Chulaporn and Heo, Moonseong and Pietrobelli, Angelo
- **Year:** 2009
- **DOI:** [10.1152/japplphysiol.91123.2008](https://doi.org/10.1152/japplphysiol.91123.2008)
- **Local PDF:** `references/papers/heymsfield2009.pdf` (not committed)
- **Relevance:** ★ **minor** (geometry sizing only)

## Summary

A physiology/nutrition paper: brain mass scales with height more weakly than body weight does,
which may explain why taller adults burn less energy per kg. Data: 372 Thai men (autopsy brain
weights), 30 young Korean men (MRI brain volume), 28 Asian men in New York (whole-body MRI).

## Relevance to this project

- Nothing about mechanics. Useful only for **sizing the head model**: typical adult brain mass
  and the tissue density used to convert volume to mass.
- An equal-volume sphere for a 1.34 kg brain at 1.03 kg/L has radius
  r = (3V / 4π)^(1/3) ≈ 6.8 cm (for 1.44 kg: ≈ 6.9 cm). Our provisional `HEAD_RADIUS` is
  7.5 cm (calculation ours, not from the paper).
- Caveats: men only, Asian cohorts; the density value is secondary (Snyder et al. 1975, ICRP
  Reference Man).

## Key equations / models

- Mass from MRI volume: m = ρ·V with ρ = 1.03 kg/L (p. 41)

## Material parameters

| Parameter              | Value      | Units               | Tissue / condition                           | Page |
| ---------------------- | ---------- | ------------------- | -------------------------------------------- | ---- |
| Brain tissue density ρ | 1.03       | kg/L (= 1030 kg/m³) | Cited from Snyder et al. 1975 (secondary)    | 41   |
| Brain mass             | 1334 ± 125 | g                   | Thai men, all ages 18–88 (n = 372), autopsy  | 42   |
| Brain mass             | 1341 ± 121 | g                   | Thai men ≤ 45 yr (n = 299), autopsy          | 42   |
| Brain mass             | 1440 ± 102 | g                   | Korean men 20–30 yr (n = 30), MRI volume × ρ | 42   |

## Open questions

- Should `HEAD_RADIUS` represent the brain (≈ 6.8 cm equal-volume sphere) or the whole head
  (skull + scalp)? This decides whether to adopt the value above.
