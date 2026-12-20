## Using the simulator

> **Draft.** Describes the simulator as it is now; to be reviewed by the team.

1. **Choose a model** in the viewport's Model menu (see
   [Two ways a punch loads the brain](#two-ways-a-punch-loads-the-brain)):
   - **Brain in skull:** the punch throws the head and the brain lags behind inside it.
   - **Direct impact:** the punch dents the skull, and the dent presses on the brain.
2. **Set up the blow.** Pick a preset (Jab or Heavy hook) or adjust the parameters below the
   viewport.
3. **Strike.** The simulation runs in the background and plays in slow motion as soon as the first
   frames are ready.
4. **Read the results** in the viewport's readouts, its color legend and the Statistics tab.

### Parameters

The parameters are grouped by what they describe. Each one shows its symbol and unit; the info
button next to its name gives a short explanation. **Advanced** parameters are hidden until you switch them on.

| Group        | Parameters                                                                            |
| ------------ | ------------------------------------------------------------------------------------- |
| Impact       | Punch speed, guard, direction of the blow, off-center offset, fist mass, contact time |
| Brain tissue | Stiffness, viscosity, density                                                         |
| Model        | Head mass, number of tissue layers, mesh resolution                                   |

The direction of the blow is set with two angles, explained in
[Spherical coordinates](#spherical-coordinates). Changing any parameter clears the current run, so
the picture always matches the settings.

### Views

The **Display** menu chooses what the colors show:

- **Strain:** each spring of the tissue is colored by how much it is stretched or compressed. The
  legend marks the strain at which axons are likely to be injured (see
  [When does strain injure the brain?](#when-does-strain-injure-the-brain)).
- **Displacement:** each point of the tissue is colored by how far it has moved from its resting
  place. In _Brain in skull_ this is measured relative to the skull.

The color scale runs from zero to the largest value of the whole run.

### The simulation window

- **Rotate** the view by dragging, and **zoom** with the mouse wheel or a pinch.
- The **axis gizmo** in the top-right corner shows the orientation of the head: x to the front,
  y to the left, z up. Click an axis to look along it.
- **Cut view** hides the half of the brain that faces you, so you can see inside. In the Strain view
  it shows a slice one layer thick.
- **Align to hit** turns the view so that the cut runs along the blow.
- In _Brain in skull_, a faint **skull** around the brain helps to see where the blow lands.
- The **timeline** at the bottom holds every computed frame. Drag it, or step one frame at a time,
  to look at any moment. The speed menu slows the playback down to as little as 1/100 of real
  time.
- The **expand** button turns the window into a full-page view; press Esc to leave it.
