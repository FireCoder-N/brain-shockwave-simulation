# Biomechanics of the head for Olympic boxer punches to the face

- **Citation key:** `walilko2005biomechanics`
- **Authors:** Walilko, T J and Viano, D C and Bir, C A
- **Year:** 2005
- **DOI:** [10.1136/bjsm.2004.014126](https://doi.org/10.1136/bjsm.2004.014126)
- **Local PDF:** `references/papers/Walilko2005_OlympicBoxerPunches.pdf` (not committed)
- **Relevance:** ★★★ **core** (punch loading: speed, effective mass, duration)

## Summary

Seven Olympic boxers from five weight classes threw 18 straight punches (gloved, maximum effort)
at the frangible face of an instrumented Hybrid III dummy head. Hand velocity, punch force,
effective punch mass, head accelerations, head ΔV, HIC and neck loads were measured. Severity
rises with weight class, mainly through a larger effective mass of the punch.

## Relevance to this project

- Sets our **default punch**: effective fist mass 2.9 kg, punch speed ≈ 9 m/s, no guard
  (the dummy did not block).
- Sets the **contact duration** (≈ 11–13 ms), which fixes the peak force of our half-sine pulse.
- Gives a check for the collision model: measured head ΔV 2.97 m/s. Our perfectly inelastic
  collision with these inputs and a 4.54 kg head gives ≈ 3.6 m/s (the real contact is partly
  elastic and the neck takes some of the momentum).
- Their momentum equation uses 3.64 kg, the part of the dummy head above the upper neck load
  cell; we use the full head assembly, 4.54 kg (`humaneticshybridiii50productsheet`).

## Key equations / models

- Effective punch mass from momentum: m_h·V_p = (m_h + m)·V_h, with V_p the hand speed before
  impact, V_h the head speed after, m the Hybrid III head mass (p. 713).

## Material parameters

| Parameter                                   | Value          | Units  | Tissue / condition               | Page |
| ------------------------------------------- | -------------- | ------ | -------------------------------- | ---- |
| Punch force                                 | 3427 (SD 811)  | N      | All landed punches               | 714  |
| Hand velocity at impact                     | 9.14 (SD 2.06) | m/s    | Same                             | 714  |
| Effective punch mass                        | 2.86 (SD 2.03) | kg     | Same (2.9 in abstract)           | 714  |
| Effective mass, super heavyweight           | 5.0 (SD 2.4)   | kg     | Weight-class mean                | 716  |
| Head acceleration duration                  | 11.4           | ms     | Mean, headform cg                | 714  |
| Total impact duration (example)             | 13             | ms     | Flyweight, rigid wrist (us018-3) | 714  |
| Head ΔV                                     | 2.97 (SD 0.81) | m/s    | All landed punches               | 714  |
| Peak translational acceleration             | 58 (SD 13)     | g      | Headform cg                      | 714  |
| Peak rotational acceleration                | 6343 (SD 1789) | rad/s² | Same                             | 714  |
| Hybrid III head mass (above neck load cell) | 3.64           | kg     | Used in their momentum equation  | 713  |

## Open questions

- Contact area of the glove on the face is measured (Tekscan) but not reported as a number.
