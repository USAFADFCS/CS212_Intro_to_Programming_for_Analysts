---
jupytext:
  text_representation:
    extension: .md
    format_name: myst
kernelspec:
  display_name: Python 3
  language: python
  name: python3
---

# Lesson 35 · Simulating heat flow in a workshop

**Complete the controlled PEX3 code review first.** You have 20 minutes.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Trace the state transitions and control flow of a simple simulation program.
2. Modify an existing simulation to incorporate a new input, behavior, or outcome measure.
3. Use random seeds or equivalent controls to support reproducible execution.
4. Develop tests or validation checks for selected simulation components.
5. Evaluate whether observed output reflects software behavior, stochastic variation, or an implementation defect.
:::

**Local practice** · Open `practice/lesson35.md` and
`practice/lesson35.ipynb` in your existing HW6 folder in VS Code. Use
the course kernel. Save your work locally. There is no new submission.

## Vocabulary and simulation tools

| Term | Meaning in a simulation | Workshop example |
|---|---|---|
| Simulation | A process that uses rules to update a model’s state over time | Recalculate the air and floor temperatures every 15 minutes |
| State | Values carried from one instant to the next | Indoor air and concrete floor temperatures in °C |
| External input | Value supplied from outside the model | Outdoor temperature for the next 15 minutes |
| Time step | Elapsed time between saved states | `dt = 0.25` hours |
| Rate | Change per unit of time | Air warming at 0.75 °C/h |
| Thermal mass | Material that stores energy and exchanges heat with its surroundings | The concrete slab releases heat into cooler air |
| Feedback | A change in the state affects its own future rate | Warmer air loses heat faster to cold surroundings |
| Seed | Starting value for a repeatable sequence of pseudorandom draws | Generate the same weather for two heater settings |

| Python | Use |
|---|---|
| `np.array([air, slab])` | After `import numpy as np`, use `air = 18` and `slab = 20` to store both temperatures in that order. Index 0 always refers to the air in this model. |
| `enumerate(outside, start=1)` | With `outside = [4, 7]`, the loop receives `(1, 4)` and `(2, 7)`. The first interval starts at time zero. |
| `np.random.default_rng(seed)` | Start a fresh generator before producing a weather sequence. |
| `np.allclose(a, b, rtol=0, atol=1e-6)` | Check numerical agreement to within one millionth in each component. |

The notebook uses {ref}`NumPy <setup-04>` to update the temperatures
and {ref}`Plotly <setup-24>` to plot them over time.

(l35-review-simulation)=
## Translate heat flow into temperature change

To compare heaters in the motor pool workshop, start with the air
at 18 °C. Each step uses the current air and floor temperatures to
estimate how much heat moves in the next 15 minutes.

A warmer concrete floor transfers heat to the air. A colder floor draws
heat from it.
Two rooms with the same air temperature and the same heater can
therefore warm at different rates.

This **system dynamics** model follows two stores of thermal energy.
We represent each by its temperature and a fixed heat capacity. The
capacities and transfer rates below are illustrative. Using this model
to size real equipment would require measurements from the building.

### Keep power, energy and temperature separate

**Power** is the rate of energy transfer. A 4-kilowatt (kW) heater
running for one hour supplies 4 kilowatt-hours (kWh) of energy.
In 15 minutes it supplies `4 * 0.25 = 1` kWh. A material’s **heat
capacity** tells us how much energy it needs to warm by one degree.

| Component | Heat capacity | Temperature increase from 1 kWh if isolated |
|---|---:|---:|
| Indoor air in this model | 2 kWh/°C | 0.5 °C |
| Concrete slab | 8 kWh/°C | 0.125 °C |

Now let heat move. At the start, the air is 18 °C, the slab is 20 °C
and the outdoors is 4 °C. In each column, positive power adds energy
to that part of the workshop and negative power removes it.
The slab exchanges 0.5 kW for each degree of difference. The walls
exchange 0.25 kW per degree between the air and outdoors.

| Path | Calculation | Power into air | Power into slab |
|---|---|---:|---:|
| Heater | Fixed | +4 kW | 0 |
| Walls | `0.25 * (4 - 18)` | −3.5 kW | 0 |
| Slab | `0.5 * (20 - 18)` | +1 kW | −1 kW |
| **Net power** | | **+1.5 kW** | **−1 kW** |

The slab loses exactly what the air gains from it. Add the two net powers.
The workshop gains **0.5 kW** overall, equal to heater input minus wall
loss. This balance gives us a check independent of the temperatures we
will calculate.

Predict which temperature changes faster. Divide the powers by the heat
capacities, then estimate the change in the first quarter hour by holding
these initial rates constant.

Keep the arrays in the same order, air first and slab second.
NumPy divides **element by element**, so `net_kw / capacity`
calculates `1.5 / 2` for the air and `-1 / 8` for the slab.
Multiplying by the single value `dt` uses that duration for both.

```{code-cell} python
import numpy as np

state = np.array([18.0, 20.0])
net_kw = np.array([1.5, -1.0])
capacity = np.array([2.0, 8.0])
rates = net_kw / capacity
dt = 0.25
print(rates.tolist())
print((state + dt * rates).tolist())
```

Expected output

```text
[0.75, -0.125]
[18.1875, 19.96875]
```

The first line reports °C **per hour**. The second reports temperatures
in °C **after 15 minutes**. The air warmed by 0.1875 °C. The slab lost
energy but cooled by only 0.03125 °C because of its greater heat capacity.
Halve `dt` to 0.125. The rates stay fixed for this calculation and the air
increase halves to 0.09375 °C. That result now describes 7.5 minutes.

### Check both sides of the same transfer

:::{admonition} Browser experiment A · Reverse the flow
:class: experiment

Before changing the slab from 20 °C to 16 °C, predict which signs
will reverse and whether the total power into the workshop will change.
:::

```{code-cell} python
air, slab = 18, 20
from_slab = 0.5 * (slab - air)
air_kw = 4 + 0.25 * (4 - air) + from_slab
slab_kw = -from_slab
print("Air, slab", air_kw, slab_kw)
print("Total", air_kw + slab_kw)
```

The warmer slab contributes 1 kW to the air. With the colder slab the
transfer reverses. The air now loses 0.5 kW overall and the slab gains
1 kW. Their sum stays at 0.5 kW because the heater and wall loss did
not change. A positive sign for the same transfer on **both** sides
would create energy inside the model.

<p class="l01-practice"><strong>Try P35.1</strong> · In <code>practice/lesson35.md</code>, check the workshop’s heat balance.</p>

## Advance both temperatures on a fixed clock

A six-hour shift contains 24 quarter hours. It takes **25 states** to
describe them, one at time zero and one at the end of each interval.
Each step reads the current state and the next external input, computes
a new pair of temperatures and hands that pair to the next step.

| Elapsed time | State read | Input applied next | State saved |
|---|---|---|---|
| 0 to 0.25 h | Starting air and slab | Outdoor reading 1 | Temperatures at 0.25 h |
| 0.25 to 0.50 h | Temperatures at 0.25 h | Outdoor reading 2 | Temperatures at 0.50 h |
| 0.50 to 0.75 h | Temperatures at 0.50 h | Outdoor reading 3 | Temperatures at 0.75 h |

### Recalculate the rates at each step

An **ordinary differential equation** specifies how fast a value changes.
Here we have two coupled equations because each rate depends on **both**
temperatures. The forward Euler method estimates the next state from the
rate at the start of the interval. Its update is
`next_state = state + dt * rate`.

Hold the heater at 4 kW and the outdoors at 4 °C for one hour. Predict
whether the fourth interval warms the air as much as the first.

In the update `air, slab = ...`, Python evaluates both expressions
on the right before assigning either new value. Each step uses the
same starting temperatures for both rates.

```{code-cell} python
air, slab = 18.0, 20.0
dt = 0.25
for step in range(1, 5):
    transfer = 0.5 * (slab - air)
    air_rate = (4 + 0.25 * (4 - air) + transfer) / 2
    slab_rate = -transfer / 8
    air, slab = air + dt * air_rate, slab + dt * slab_rate
    print(f"{step * dt:.2f} h  {air:.3f} °C  {slab:.3f} °C")
```

Expected output

```text
0.25 h  18.188 °C  19.969 °C
0.50 h  18.355 °C  19.941 °C
0.75 h  18.506 °C  19.916 °C
1.00 h  18.641 °C  19.894 °C
```

The air warms more slowly as it approaches the slab temperature. Less
heat reaches the air from the slab and more escapes through the walls.
Calculating both rates before updating either temperature keeps the two
transfers consistent.

Change `dt` to 0.125 **and** the loop to `range(1, 9)`. Eight shorter
steps reach the same one-hour endpoint at about 18.627 °C for the air.
The shorter steps account sooner for the dwindling heat transfer.
Changing only `dt` would stop the simulation after half an hour.

### Estimate rates within a step with RK4

Euler uses the rates at the start of the interval even though heat
flow changes as the air warms. Classical fourth-order Runge–Kutta
(RK4) estimates the rates at four trial states to advance one interval.
Each estimate is a pair in °C/h. The outdoor temperature and heater
power stay fixed during the interval.

| Estimate | State used to calculate both rates |
|---|---|
| `k1` | Start of the interval |
| `k2` | A midpoint estimated using `k1` |
| `k3` | A revised midpoint estimated using `k2` |
| `k4` | An endpoint estimated using `k3` |

Each trial state starts from the same original pair. The final update
gives each midpoint estimate twice the weight of an endpoint estimate.
The weights sum to six. See the [MIT notes on Runge–Kutta methods](https://web.mit.edu/10.001/Web/Course_Notes/Differential_Equations_Notes/node5.html)
for the formula. Here `k1` through `k4` are rates, so the update
multiplies their weighted average by `dt` once.

In the code, `slope` is a **nested function** defined inside `step`.
Each call to `slope(state)` gets a trial pair of temperatures.
When Python looks up `outdoor`, it finds that parameter in the
enclosing call to `step`. This is why the four trials can use different
indoor temperatures while all four use the same outdoor reading.

Trace the first midpoint for the air. With `k1` giving 0.75 °C/h,
`start + dt * k1 / 2` uses `18 + 0.25 * 0.75 / 2`, or 18.09375 °C.
The call that computes `k2` uses this estimate to recalculate heat
flow. Only the final weighted update advances the simulation clock.

:::{admonition} Browser experiment B · Carry a warm interval forward
:class: experiment

Run the three intervals. Then change only the **second** outdoor
reading from 4 to 12. Predict the first row that can change and whether
the third row will return to its original value.
:::

```{code-cell} python
import numpy as np

def step(start, outdoor):
    dt = 0.25

    def slope(state):
        air, slab = state
        flow = 0.5 * (slab - air)
        return np.array([(4 + 0.25 * (outdoor - air) + flow) / 2, -flow / 8])

    k1 = slope(start)
    k2 = slope(start + dt * k1 / 2)
    k3 = slope(start + dt * k2 / 2)
    k4 = slope(start + dt * k3)
    return start + dt * (k1 + 2 * k2 + 2 * k3 + k4) / 6

state = np.array([18.0, 20.0])
for i, outdoor in enumerate([4, 4, 4], start=1):
    state = step(state, outdoor)
    print(i, state.round(4).tolist())
```

| End of interval | Air with `[4, 4, 4]` | Air with `[4, 12, 4]` |
|---|---:|---:|
| 1 | 18.1781 °C | 18.1781 °C |
| 2 | 18.3385 °C | 18.5772 °C |
| 3 | 18.4831 °C | 18.7007 °C |

The first interval receives the same inputs both times. In the second,
warmer weather reduces the loss through the walls. Both runs return to
4 °C outdoors for the third interval, but they begin it with different
indoor temperatures. That difference persists in the saved state.

**A check before changing the clock.** Suppose two runs disagree.
One takes 24 quarter-hour steps and one takes 24 eighth-hour steps.
They end at six hours and three hours respectively. A temperature
difference tells you little about numerical error. To compare the
methods over six hours, take 48 shorter steps and use each original
outdoor reading for two consecutive steps. Compare the saved states
at the same times. Agreement supports the choice of step size. It
cannot establish whether the walls lose heat at the rate we assumed.

### Read the full trajectory

The **trajectory** is the sequence of saved states. This chart uses
the same RK4 step for six hours at a constant outdoor temperature
of 4 °C. Its two lines show the air and slab temperatures at each
of the 25 saved times.

<div class="book-plot" data-chart="building"><label>Heater <select><option value="4">4 kW</option><option value="0">Off</option></select></label><div class="plot-view" aria-label="Air starts at 18 °C and the slab at 20 °C. Switch off the heater to compare cooling.">Air 18 °C · Slab 20 °C</div></div>

With 4 kW of heating, the air reaches 19.66 °C and the slab cools to
19.75 °C. Switch the heater **Off**. The air drops to 14.51 °C but the
slab still holds at 18.66 °C after six hours. The warmer slab slows the
air's cooling as it releases stored energy. Both lines start at the
same values under either setting.

<p class="l01-practice"><strong>Try P35.2</strong> · In <code>practice/lesson35.md</code>, compare two temperature traces.</p>

## Separate weather variation from changes in the program

A weather sequence can vary even when the simulation follows the same
rules. To compare two heaters fairly, create the sequence once and give
both heaters the same observations. Reset the indoor temperatures at
the start of each run.

### Replay a sequence with a seed

In `rng.normal(4, 1, 3)`, the arguments give the mean (4 °C), standard
deviation (1 °C) and number of simulated outdoor readings (3).
The result is a NumPy array. The call `.round(1)` rounds each reading
to one decimal place and `.tolist()` converts the array to a Python list.
Predict which lists match.

```{code-cell} python
import numpy as np

def weather(seed):
    rng = np.random.default_rng(seed)
    return rng.normal(4, 1, 3).round(1).tolist()

print(weather(35))
print(weather(35))
print(weather(36))
```

Expected output

```text
[2.9, 4.8, 5.2]
[2.9, 4.8, 5.2]
[2.9, 3.7, 3.7]
```

A fresh generator with the same seed and the same sequence of calls
replays the weather in this environment. A different seed can produce
some of the same rounded values by chance. Both lists begin at 2.9 °C
here. If you move generator creation outside the function and draw twice
from that generator, the second draw continues where the first stopped.
To preserve an exact trial across software upgrades, save the actual
inputs with your results. See [NumPy's random generator](https://numpy.org/doc/stable/reference/random/generator.html).

### Measure a shortfall over time

Two shifts can reach the same low temperature but spend different
amounts of time below the workshop’s **20 °C comfort threshold**.
Use **degree-hours** to capture both the size and duration of the
shortfall. A quarter hour at 18 °C contributes `(20 - 18) * 0.25 = 0.5`
°C·h. Intervals at or above 20 °C contribute zero.

:::{admonition} Browser experiment C · Include only elapsed intervals
:class: experiment

This short example gives six air temperatures, including the initial
reading, at 15-minute intervals. Predict the number of elapsed intervals.
Compare the totals using `trace[1:]` and the entire trace.
:::

```{code-cell} python
trace = [18, 18, 19, 20, 21, 20]
endings = trace[1:]
deficits = [max(20 - value, 0) for value in endings]
print(len(endings), deficits)
print(sum(deficits) * 0.25)
```

Five intervals contribute `[2, 1, 0, 0, 0]` degrees of shortfall.
Multiplying their sum by 0.25 gives **0.75 °C·h**. Replacing
`trace[1:]` with `trace` adds 0.5 °C·h for an interval that never
elapsed and raises the total to 1.25 °C·h. Using the end reading for
an entire interval is itself an approximation. A shorter time step can
capture a temperature crossing the threshold more precisely.

<p class="l01-practice"><strong>Try P35.3</strong> · In <code>practice/lesson35.md</code>, compare cold exposure across weather sequences.</p>

### Diagnose an unexpected result

| Observation | Check and interpretation |
|---|---|
| An unheated room warms when air, slab and outdoors all start at 18 °C. | All three flows should be zero. Check for a sign error or heater power carried over from another run. |
| Different heaters seem to receive different weather. | Compare the input lists. Generate one list outside the heater loop and reset both initial temperatures. |
| The same weather produces small differences after changing the step size. | Compare at the same elapsed time. Repeat each outdoor input twice when halving the step. Numerical estimates can differ even when the model is unchanged. |
| A warmer shift needs less heat in real life but the modeled heater always uses 24 kWh. | A 4 kW heater running six hours consumes 24 kWh by design. A temperature-dependent controller changes that assumption in Lesson 37. |

**HW6 practice** · `python check.py --practice 35`

## Final project · Rehearse the checkpoint

Connect two project components and trace one small input through them.
Have a teammate reproduce the output and run the initial automated tests.
For the **Lesson 36 progress checkpoint**, be ready to show the working
path, each member's commits, current risks and the next integration step.
