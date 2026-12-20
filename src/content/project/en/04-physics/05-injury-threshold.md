## When does strain injure the brain?

> **Draft.** Written from the project's notes and decision records; to be reviewed by the team.

Brain cells, and especially the long fibers that connect them (axons), are damaged when they are
stretched too far, too quickly. Bain and Meaney stretched the optic nerve of guinea pigs, a model of
the brain's white matter, quickly (strain rates of 30–60 per second), and measured when the nerve stopped
carrying signals ([Bain & Meaney, 2000](#ref-bain2000tissue)). Their best estimate of the threshold
is a **Lagrangian strain of 0.18**.

### Two ways to measure stretch

If a fiber of length $L_0$ is stretched to length $L$, its stretch ratio is $\lambda = L/L_0$.
Engineers usually measure strain as the relative change of length, while the study uses the
Lagrangian (Green) strain:

$$
\varepsilon = \lambda - 1, \qquad E = \tfrac{1}{2}\left(\lambda^2 - 1\right) = \varepsilon + \tfrac{1}{2}\varepsilon^2 .
$$

The two agree for small stretches and drift apart for large ones. The simulator reports engineering
strain, so the threshold is converted:

$$
\varepsilon = \sqrt{1 + 2E} - 1 = \sqrt{1.36} - 1 \approx 0.166 = 16.6\ \% .
$$

### In the simulator

In the Strain view, the color legend marks 16.6 % as the injury threshold. Strains above it suggest
that axons in that region could be injured.

The threshold is a guide, not a diagnosis: it was measured on an animal nerve, stretched along one
direction, while the simulator's springs are stretched in all directions; and real injury also
depends on how quickly and how often the tissue is strained (see
[Risk Factors and Prevention](#risk-factors-and-prevention)).
