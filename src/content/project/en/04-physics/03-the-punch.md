## The punch

> **Draft.** Written from the project's notes and decision records; to be reviewed by the team.

A punch is described by five numbers: how fast the fist moves, how much mass takes part in the
impact, how much the guard absorbs, how long the fist stays in contact, and how heavy the head is.
The defaults come from measurements of Olympic boxers striking an instrumented dummy head
([Walilko et al., 2005](#ref-walilko2005biomechanics)).

| Quantity            | Symbol | Default | Source                                                                             |
| ------------------- | ------ | ------- | ---------------------------------------------------------------------------------- |
| Punch speed         | $v$    | 9 m/s   | Mean hand speed, 9.14 m/s ([Walilko et al., 2005](#ref-walilko2005biomechanics))   |
| Effective fist mass | $m_f$  | 2.9 kg  | Mean effective punch mass ([Walilko et al., 2005](#ref-walilko2005biomechanics))   |
| Guard               | $g$    | 0 %     | The dummy did not block                                                            |
| Contact time        | $T$    | 12 ms   | Measured 11.4–13 ms ([Walilko et al., 2005](#ref-walilko2005biomechanics))         |
| Head mass           | $M$    | 4.54 kg | Hybrid III dummy head ([Humanetics, 2012](#ref-humaneticshybridiii50productsheet)) |

### How much momentum the punch delivers

During contact the fist and the head move together, like two bodies that collide and stick. Momentum
is conserved, so the head receives the **impulse**

$$
J = \mu\,v, \qquad \mu = \frac{m_f\,M}{m_f + M},
$$

where $\mu$ is the reduced mass of fist and head. A guard absorbs a fraction $g$ of it, leaving
$J_\text{eff} = (1 - g)\,J$. With the defaults, $\mu \approx 1.77$ kg and $J \approx 15.9$ N·s.

### How the force rises and falls

The force does not appear all at once. It rises and falls smoothly over the contact time, as a half
sine:

$$
F(t) = F_0 \sin\!\left(\frac{\pi t}{T}\right), \quad 0 \le t \le T .
$$

The area under this curve must equal the impulse, $\int_0^T F\,dt = 2F_0T/\pi = J$, which fixes the
peak force:

$$
F_0 = \frac{\pi J}{2T} .
$$

With the defaults $F_0 \approx 2.1$ kN. A shorter contact gives a sharper, higher peak for the same
impulse.

### Comparison with the measurements

| Quantity          | Model   | Measured (mean ± SD)                                                 |
| ----------------- | ------- | -------------------------------------------------------------------- |
| Peak force        | 2.1 kN  | 3.4 ± 0.8 kN ([Walilko et al., 2005](#ref-walilko2005biomechanics))  |
| Head speed change | 3.5 m/s | 3.0 ± 0.8 m/s ([Walilko et al., 2005](#ref-walilko2005biomechanics)) |

The model's peak force is lower because a real impact pulse is sharper than a half sine. Its head
speed change is higher because a real collision is partly elastic and the neck holds back part of
the head's motion; both are left out of the model.

### Off-center blows make the head spin

A blow whose line passes at a distance $o$ from the center of the head also makes it spin. The
change of angular velocity is

$$
\Delta\vec\omega = \frac{J\,(\vec o \times \hat d)}{I}, \qquad I = \tfrac{2}{5} M R^2,
$$

with $\hat d$ the direction of the blow and $I$ the moment of inertia of a uniform ball of radius
$R = 9$ cm _[citation needed]_. This is how a hook rotates the head, which the
[Biomechanics of a blow](#biomechanics-of-a-blow) section identifies as the main cause of brain
injury. See [Spherical coordinates](#spherical-coordinates) for how the offset is set.
