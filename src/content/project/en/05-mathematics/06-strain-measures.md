## Strain Measures

If a spring, or a fiber of tissue, of rest length $L_0$ is stretched to the length $L$, its stretch ratio is $\lambda = L/L_0$. The simulation reports the engineering strain, the relative change of length, while the injury threshold of the Physics section is given as a Lagrangian (Green) strain,

$$
\varepsilon = \lambda - 1, \qquad E = \tfrac12\left(\lambda^2 - 1\right) = \varepsilon + \tfrac12\varepsilon^2 .
$$

The two agree for small stretches and drift apart for large ones. The threshold $E = 0.18$ [@bain2000tissue] therefore corresponds to the engineering strain

$$
\varepsilon = \sqrt{1 + 2E} - 1 = \sqrt{1.36} - 1 \approx 0.166 = 16.6\ \% .
$$

The Strain view colors every spring by $|\varepsilon|$, and the Displacement view colors every point by its distance $|\mathbf x_i - \mathbf x_{0,i}|$ from its rest place, measured in the frame of the skull in Brain in skull.
