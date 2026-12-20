## Impulse and Force Pulse

If the fist, of effective mass $m_f$ and speed $v$, and the head, of mass $M$, move together during the contact (a perfectly inelastic collision), conservation of momentum gives the impulse delivered to the head,

$$
J = \mu\,v, \qquad \mu = \frac{m_f\,M}{m_f + M},
$$

where $\mu$ is the reduced mass; a guard absorbs a fraction $g$ of it, leaving $(1 - g)\,J$. The force rises and falls as a half sine over the contact time $T$,

$$
F(t) = F_0 \sin\!\left(\frac{\pi t}{T}\right), \qquad 0 \le t \le T,
$$

and since its integral must equal the impulse, $\int_0^T F\,dt = 2F_0T/\pi = J$, the peak force is $F_0 = \pi J/(2T)$. With $m_f = 2.9$ kg, $v = 9$ m/s, $M = 4.54$ kg and $T = 12$ ms [@walilko2005biomechanics; @humaneticshybridiii50productsheet], this gives $\mu \approx 1.77$ kg, $J \approx 15.9$ N·s and $F_0 \approx 2.1$ kN. A rigid head that receives the impulse along the direction $\hat d$, on a line passing at the offset $\mathbf o$ from its center, changes its velocity and angular velocity by

$$
\Delta\mathbf v = \frac{J}{M}\,\hat d, \qquad \Delta\boldsymbol\omega = \frac{J\,(\mathbf o \times \hat d)}{I}, \qquad I = \tfrac25 M R_h^2,
$$

where the head is treated as a uniform ball of radius $R_h = 9$ cm _[citation needed]_. Both changes build up with the fraction of the impulse delivered by time $t$, $s(t) = \tfrac12\left(1 - \cos(\pi t/T)\right)$, so that the head reaches its final velocity smoothly at the end of the contact.
