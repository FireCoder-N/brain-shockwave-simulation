## Spherical Coordinates

The direction a blow comes from is described with spherical coordinates $(\rho, \theta, \varphi)$, a distance and two angles, much like latitude and longitude on a globe. The distance from the origin is $\rho \ge 0$; the polar angle $\theta$ is measured from the positive $z$-axis, $0^\circ \le \theta \le 180^\circ$; and the azimuth $\varphi$ is measured in the $xy$-plane from the positive $x$-axis, counterclockwise when seen from above, $0^\circ \le \varphi < 360^\circ$. This is the convention of physics and of the ISO 80000-2 standard; many mathematics texts swap the names $\theta$ and $\varphi$. The conversion to Cartesian coordinates and back is

$$
x = \rho \sin\theta \cos\varphi, \qquad y = \rho \sin\theta \sin\varphi, \qquad z = \rho \cos\theta ,
$$

$$
\rho = \sqrt{x^2 + y^2 + z^2}, \qquad \theta = \arccos\frac{z}{\rho}, \qquad \varphi = \operatorname{atan2}(y, x) .
$$

The simulation uses a right-handed frame fixed to the head, with its origin at the center of the model, $x$ pointing to the front (the nose), $y$ to the left side and $z$ to the top; these are the axes of the gizmo in the simulation window. A blow to the top of the head comes from $\theta = 0^\circ$, a blow to the forehead from $\theta = 60^\circ$, $\varphi = 0^\circ$, a blow to the left temple from $\theta = 90^\circ$, $\varphi = 90^\circ$, a blow to the back of the head from $\theta = 90^\circ$, $\varphi = 180^\circ$, and an uppercut to the chin from $\theta = 150^\circ$, $\varphi = 0^\circ$. At every point of the sphere there are three perpendicular unit vectors,

$$
\hat{\mathbf r} = (\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta), \quad
\hat{\boldsymbol\theta} = (\cos\theta\cos\varphi,\ \cos\theta\sin\varphi,\ -\sin\theta), \quad
\hat{\boldsymbol\varphi} = (-\sin\varphi,\ \cos\varphi,\ 0),
$$

where $\hat{\mathbf r}$ points outwards, $\hat{\boldsymbol\theta}$ down along the surface (towards the chin) and $\hat{\boldsymbol\varphi}$ sideways. A blow aimed at the center travels along $-\hat{\mathbf r}$. An off-center blow is shifted sideways by a distance $d$, in a direction $\psi$ within the plane perpendicular to the blow,

$$
\mathbf o = d\,\left(\cos\psi\,\hat{\boldsymbol\varphi} - \sin\psi\,\hat{\boldsymbol\theta}\right),
$$

so that $\psi = 0^\circ$ shifts the blow horizontally, like a hook, and $\psi = 90^\circ$ shifts it upwards. On a spherical head of radius $R$, the blow first touches the surface at

$$
\mathbf h = \mathbf o + \sqrt{R^2 - d^2}\;\hat{\mathbf r}, \qquad d < R ,
$$

and it misses the head if $d \ge R$. A force $\mathbf F$ along the blow exerts a torque $\boldsymbol\tau = \mathbf h \times \mathbf F = \mathbf o \times \mathbf F$ about the center, of magnitude $d\,|\mathbf F|$, because the $\hat{\mathbf r}$ part of $\mathbf h$ is parallel to $\mathbf F$. A centered blow therefore pushes the head straight, while an off-center blow also makes it rotate, the main mechanism of brain injury [@kleiven2013why].
