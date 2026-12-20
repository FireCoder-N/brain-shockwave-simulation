## Two ways a punch loads the brain

> **Draft.** Written from the project's notes and decision records; to be reviewed by the team.

A punch loads the brain in two ways at once. The skull is **thrown**, and the brain, which is
not attached to it rigidly, lags behind. And the skull **bends in** slightly where the fist lands,
pressing on the brain beneath. The simulator shows each effect separately, as two models. Both use
the same punch (see [The punch](#the-punch)) and the same brain: a sphere of soft, viscoelastic
tissue (see [Brain tissue as a viscoelastic material](#brain-tissue-as-a-viscoelastic-material)).

### Brain in skull: the head is thrown

The fist hits the whole head, which picks up speed and, for an off-center blow, spin. The outer
surface of the brain moves with the skull; the inside only follows as the tissue pulls it along.
The view shows the motion **relative to the skull**, so the head stays still on screen and only
the deformation is visible.

This is why, in a punch to the face, the brain seems to move **towards** the fist: the skull is
pushed back and the brain lags behind. It is the same lag described in
[Biomechanics of a blow](#biomechanics-of-a-blow).

With the default punch the inside of the brain lags by up to about 14 mm and the largest spring
strain reaches about 50 %.

**Limitation.** Real brain tissue is nearly incompressible
([Budday et al., 2020](#ref-budday2020fifty)): it cannot bunch up against one side of the skull.
The spring network used so far resists stretching but hardly resists a change of volume, so the
inside lags too far, and the result depends on how many layers the brain is divided into. These
numbers are therefore illustrative only. The planned tetrahedral method models the volume
stiffness and will remove this limitation.

### Direct impact: the skull is dented

Here the head is not thrown. The punch force bends the skull in locally, by

$$
\delta(t) = \frac{F(t)}{k_s},
$$

where $k_s = 4023$ N/mm is the mean stiffness of human skulls under impact
([Yoganandan et al., 1995](#ref-yoganandan1995biomechanics)). The dent presses on the brain over a
patch about 7 cm across, deepest at the hit point _[citation needed]_. The rest of the head holds the
brain in place, modeled as a weak spring from every point of the brain to its resting place, so the
picture is that of a gel ball held in a cradle and struck.

With the default punch the dent is only about 0.5 mm deep, and the strain stays near 2.5 %,
whatever the number of layers. The push spreads inward from the hit point, weakening as it goes.

### What the comparison shows

The same punch deforms the brain far more when it throws the head than when it dents the skull.
This agrees with the view that most brain injuries come from the motion of the head, and especially
its rotation, rather than from the blow's local effect on the skull
([Holbourn, 1943](#ref-holbourn1943mechanics); [Kleiven, 2013](#ref-kleiven2013why)).
