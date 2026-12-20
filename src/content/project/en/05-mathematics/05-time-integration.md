## Time Integration

The equations of motion are written as a first-order system. All positions and velocities are collected in one state vector $\mathbf y = (\mathbf x, \mathbf v)$, whose rate of change is

$$
\frac{d\mathbf y}{dt} = \mathbf f(t, \mathbf y) = \left(\mathbf v,\ \mathbf a(t, \mathbf x, \mathbf v)\right),
$$

with the accelerations $\mathbf a$ from the spring forces, the anchors and the prescribed motion of the outer points. The system is advanced by the classical fourth-order Runge–Kutta method, which samples $\mathbf f$ four times per step of length $h$,

$$
\begin{aligned}
\mathbf k_1 &= \mathbf f(t_n, \mathbf y_n), &
\mathbf k_2 &= \mathbf f\!\left(t_n + \tfrac h2,\ \mathbf y_n + \tfrac h2 \mathbf k_1\right), \\
\mathbf k_3 &= \mathbf f\!\left(t_n + \tfrac h2,\ \mathbf y_n + \tfrac h2 \mathbf k_2\right), &
\mathbf k_4 &= \mathbf f\!\left(t_n + h,\ \mathbf y_n + h\,\mathbf k_3\right),
\end{aligned}
$$

$$
\mathbf y_{n+1} = \mathbf y_n + \frac h6\left(\mathbf k_1 + 2\mathbf k_2 + 2\mathbf k_3 + \mathbf k_4\right),
$$

with an error that shrinks as $h^4$. The method is stable only for steps short enough for the fastest motion in the mesh. A point of mass $m$ held by springs of total stiffness $\sum k$ and damping $\sum c$ oscillates at most at $\omega \approx \sqrt{2\sum k/m}$ and decays at most at the rate $\gamma \approx 2\sum c/m$, and the Runge–Kutta method is stable for $\omega h \lesssim 2.8$ and $\gamma h \lesssim 2.7$. With a safety factor of two, the step is

$$
h = \min_i\left(\frac{1.4}{\omega_i},\ \frac{1.35}{\gamma_i}\right).
$$

A frame is stored every 0.5 ms, after the whole number of steps that keeps $h$ below this limit, for 100 ms after the blow. The calculation runs in the background of the browser, so that the page stays responsive.
