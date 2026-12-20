## The Spring Network

The brain is a sphere of radius $R \approx 6.8$ cm, the radius of a sphere with the volume of an average adult brain of 1341 g [@heymsfield2009differences]. It is divided into a center point and $S$ concentric shells of radius $r_s = s\,R/S$, each an icosphere with $N_v = 10 \cdot 4^n + 2$ points ($N_v = 42$, $162$ or $642$ for $n = 1, 2, 3$). Springs connect neighbors within a shell, each point to the same direction on the next shell outwards, and each point to its neighbors' directions on the next shell, which braces the mesh against shearing freely. Each point carries the mass $\rho V$ of the spherical band of tissue around its shell, shared equally among the points of the shell, so that the masses add up to the mass of the whole sphere. A spring of rest length $L_0$ and current length $L$ pulls on its two ends with the tension

$$
F = k\,(L - L_0) + c\,\dot L, \qquad k = 3G\,L_0, \qquad c = 3\eta\,L_0,
$$

which treats it as a column of tissue of cross-section $L_0^2$ with the Young's modulus $E = 3G$ and extensional viscosity $3\eta$ of an incompressible material. Every point then obeys Newton's law, $m_i\,\ddot{\mathbf x}_i = \sum \mathbf F$, over the springs attached to it. This is an approximation: a network of springs between points resists stretching but hardly resists a change of volume, so it cannot be both as soft in shear and as stiff in compression as real tissue [@budday2020fifty]. In Brain in skull, the points of the outer shell move with the skull, which after the blow has its center at $\mathbf c(t) = \Delta\mathbf v\,S(t)$ and is turned by the angle $|\Delta\boldsymbol\omega|\,S(t)$ about the fixed axis of $\Delta\boldsymbol\omega$, where $S(t) = \int_0^t s\,dt'$ (see Impulse and Force Pulse). In Direct impact, every point instead hangs on a weak anchor spring to its rest place $\mathbf x_{0,i}$,

$$
\mathbf F_i = -k_a\,(\mathbf x_i - \mathbf x_{0,i}) - c_a\,\dot{\mathbf x}_i, \qquad k_a = \frac{G}{\ell^2}\,V_i, \qquad c_a = \frac{\eta}{\ell^2}\,V_i,
$$

an elastic foundation of the same tissue whose depth $\ell = R/2$ is a modelling choice _[citation needed]_. The skull is dented by $\delta(t) = F(t)/k_s$, with the stiffness $k_s = 4023$ N/mm measured on human skulls under impact [@yoganandan1995biomechanics], and the outer points within $\alpha = 30^\circ$ of the hit point follow the dent along the blow direction $\hat d$ while the fist is in contact,

$$
\mathbf x_i = \mathbf x_{0,i} + s_i\,\delta(t)\,\hat d, \qquad s_i = \frac{\cos\psi_i - \cos\alpha}{1 - \cos\alpha},
$$

where $\psi_i$ is the angle between point $i$ and the hit point, seen from the center.
