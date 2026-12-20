## Viscoelastic Model and Wave Speeds

The tissue is described by the Kelvin–Voigt model, a spring and a damper side by side. In shear, the stress $\tau$ [Pa] depends on the strain $\gamma$ and its rate of change $\dot\gamma$ as

$$
\tau(t) = G\,\gamma(t) + \eta\,\dot\gamma(t),
$$

with the shear modulus $G$ [Pa] and the viscosity $\eta$ [Pa·s]. Under a constant stress $\tau_0$ the strain does not appear at once but creeps towards its final value,

$$
\gamma(t) = \frac{\tau_0}{G}\left(1 - e^{-t/t_r}\right), \qquad t_r = \frac{\eta}{G},
$$

and with $G = 1.56$ kPa and $\eta = 3.4$ Pa·s [@sack2007noninvasive] the retardation time is $t_r \approx 2.2$ ms. In an elastic material of density $\rho$, shear waves travel at $c_s = \sqrt{G/\rho}$, and pressure waves, which are governed mainly by the bulk modulus $K$, at

$$
c_p = \sqrt{\frac{K + \tfrac43 G}{\rho}} \approx \sqrt{\frac{K}{\rho}} .
$$

With $\rho = 1030$ kg/m³ [@heymsfield2009differences] and $K \approx 2.1$ GPa [@ganpule2017effect], this gives $c_s \approx 1.2$ m/s and $c_p \approx 1400$ m/s, so that the pressure wave crosses a brain 13.5 cm wide in about 0.1 ms and the shear wave in about 0.1 s.
