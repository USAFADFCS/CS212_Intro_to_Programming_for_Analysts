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

# Lesson 37 · Performance, profiling and scaling

:::{admonition} Lesson objectives
:class: learning-objectives

1. Measure program execution time or resource usage using appropriate profiling tools.
2. Identify computational bottlenecks using profiler output and code inspection.
3. Relate observed performance problems to algorithm, data-structure, or implementation choices.
4. Modify a program to improve performance while preserving required behavior.
5. Evaluate whether a proposed optimization produces a meaningful improvement relative to its added complexity.
:::

**Local practice** · Open `practice/lesson37.md` and
`practice/lesson37.ipynb` in your existing HW6 folder in VS Code. Use
the course kernel. Save your work locally. There is no new submission.

## Vocabulary and performance tools

| Term | Meaning in this lesson | Example |
|---|---|---|
| Objective | Quantity a search tries to improve | Reduce the average cost of heating the workshop |
| Trial | One evaluation of a candidate setting | Run a 22 °C thermostat setting on the same five shifts |
| Baseline | A simple method for comparison | Try eight evenly spaced settings |
| Surrogate model | An approximation built from the trials so far | Predict the score and uncertainty at an untried setting |
| Profile | Breakdown of calls and time by function | Count how often the simulator reads weather data |
| Bottleneck | Work responsible for enough elapsed time to limit performance | Most of a run is spent advancing temperatures |
| Regression | A change that breaks behavior that used to work | A faster calculation drops the last interval |

| Tool | How to read it |
|---|---|
| `max(scores, key=scores.get)` | With `scores = {"A": 8, "B": 5}`, Python compares the scores and returns the winning name `"A"`. Use `max(scores.values())` if you need the score `8` itself. |
| `np.linspace(18, 24, 8)` | Generate eight evenly spaced values, including both endpoints. |
| `profile.runcall(f, x)` | With `profile = cProfile.Profile()` after `import cProfile`, `profile.runcall(sum, [2, 3])` records the work and returns `5`. |
| `timeit.repeat(f, number=3, repeat=5)` | After `import timeit`, pass a function `f` that takes no arguments. Python returns five elapsed times in seconds, each covering three calls to `f`. |

(setup-37)=
### Install Bayesian Optimization for the notebook

```sh
python -m pip install bayesian-optimization==3.1.0
python -c "from bayes_opt import BayesianOptimization; print(BayesianOptimization.__name__)"
```

The package installs as `bayesian-optimization` and imports as
`bayes_opt`. The second command should print `BayesianOptimization`.
Restart the {ref}`course kernel <local-kernel-setup>` and run the opening
cells. If the import works in the terminal but fails in the notebook,
compare `sys.executable` in both environments and select the matching
kernel. A saved set of trials lets you continue if installation fails.

## Tune a thermostat against a fixed measure of comfort

In {ref}`Lesson 35 <l35-review-simulation>`, a 4 kW heater used the
same energy on every six-hour shift. A controller can reduce power as
the room warms. The motor pool now wants to choose **one thermostat
setting** in the range 18–24 °C for several different shifts.
Each new setting requires another simulation. First compare energy use
and exposure to cold. Then measure which parts of the simulation take
the most time and check that a faster version produces the same results.

### Trace one control decision

At the start of each 15-minute interval, measure how far the air falls
below the setting. Apply 2 kW per degree, limited to the heater's range
of 0 to 8 kW. Keep that power fixed during the step.

Read `min(8, max(0, request))` from the inside out. The inner `max`
sets a lower limit of 0. The outer `min` caps that result at 8.
This is called **clamping** a value to a range. For a request of
12 kW, the inner call gives 12 and the outer call gives 8. Predict
the power when the room is warmer than the requested setting.

```{code-cell} python
setting = 22
for air in [16, 20, 23]:
    request = 2 * (setting - air)
    power = min(8, max(0, request))
    print(air, power, power * 0.25)
```

Expected output

```text
16 8 2.0
20 4 1.0
23 0 0.0
```

The columns are air temperature in °C, heater power in kW and energy
used during the interval in kWh. The first request is 12 kW, above the
heater's capacity. The last is negative, so the heater turns off.
Raise the setting to 24 °C. The coldest case still receives 8 kW,
but the 23 °C room now receives 2 kW and uses 0.5 kWh.

The thermostat setting controls heater power. A separate **comfort
threshold** stays at 20 °C for every trial. Lowering the setting can
save energy. A fair comparison must still count every degree-hour
below 20 °C, even when the operator asks for only 18 °C.

### Convert competing outcomes into one target

Use one cost point per kWh and four points per degree-hour of cold
exposure. Those weights express a preference about the tradeoff.
The Bayesian optimization library searches for the **largest** target.
Use negative cost as the target so that lower costs win. A cost of
16 points gives a target of −16. A lower cost of 12 gives a larger
target of −12.

:::{admonition} Browser experiment A · Change the value of comfort
:class: experiment

Two trials give different energy and cold-exposure totals. Predict the
winner when each degree-hour costs four points. Reduce the penalty to
one point and predict whether the same trial wins.
:::

The loop unpacks one dictionary item at a time. The first item,
`("Cooler", (12, 3))`, gives `name` the value `"Cooler"`, `energy`
the value 12 and `exposure` the value 3.

In `max(targets, key=targets.get)`, Python passes the method itself
as a **callback**, a function another function will call. Iterating
over `targets` supplies the trial names. For each name, `max` calls
`targets.get(name)` to find its score. Then `max` returns the
winning name.

```{code-cell} python
penalty = 4
outcomes = {"Cooler": (12, 3), "Warmer": (16, 1)}
targets = {}
for name, (energy, exposure) in outcomes.items():
    targets[name] = -(energy + penalty * exposure)
print(targets)
print(max(targets, key=targets.get))
```

At four points per degree-hour, the warmer trial wins −20 to −24.
Its four extra kWh avert two degree-hours, worth eight points.
At one point per degree-hour, the cooler trial wins −15 to −17.
The simulator's outputs stayed fixed. The operator changed how to value
them. In the notebook, each candidate earns the negative **mean** cost
over the same shifts so that a warm day cannot give one setting a head start.

### Spend eight trials two different ways

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Evenly spaced grid
:class-card: comparison-card

Choose all eight settings before seeing any scores. The spacing is
`(24 - 18) / 7`, about 0.86 °C. The grid samples the entire range
but may miss a peak between two settings.
:::
:::{grid-item-card} Bayesian optimization
:class-card: comparison-card

Start with three random settings. Fit a **surrogate model** that
estimates how scores vary with the thermostat setting. For each of
five more trials, choose a setting using both its predicted score and
uncertainty. Run the simulator, then update the model.
:::
::::

A setting near a strong result can improve the best score so far.
A setting in a poorly sampled region can reveal an overlooked peak.
An **acquisition function** uses the model's predictions and uncertainty
to trade off those two reasons for sampling. A trial always records the
**simulated** score at the selected setting. A promising prediction
alone cannot win.

The [Bayesian Optimization basic tour](https://bayesian-optimization.github.io/BayesianOptimization/master/basic-tour.html)
shows the interface used in the VS Code notebook. This excerpt depends
on the installed package and the notebook’s `search` function. After
completing the objective function, use the trial cell that defines
`search` to run the comparison.

Here `f=search` supplies another callback. The optimizer chooses a
temperature from the bounds in `pbounds`, then makes a call such as
`search(setting=21.5)` to obtain a score. The key `"setting"` must
match the function’s parameter name because the optimizer passes
the value by keyword.

```python
from bayes_opt import BayesianOptimization

optimizer = BayesianOptimization(
    f=search,
    pbounds={"setting": (18, 24)},
    random_state=212,
    verbose=0,
)
optimizer.maximize(init_points=3, n_iter=5)
print(optimizer.max)
```

The search seed controls the choice of trial settings. A separate weather
seed controls outdoor temperatures. `optimizer.res` holds the individual
observations. `optimizer.max` identifies the best observed parameters
and target in those trials.

**Audit the budget.** A teammate reports eight guided trials after
three warm-up trials. The first three scores helped fit the model,
so that search used eleven evaluations. At five shifts per setting,
it saw 55 simulated shifts while the grid saw 40. Which line in the
excerpt keeps the total at eight? Count the observations in
`optimizer.res` before accepting a comparison.

Lock in each method's best setting **before** evaluating on fresh shifts.
On each fresh shift, compare the cost of the two selected settings.
Suppose the setting from the guided search costs three points less
than the grid’s choice on a mild day and five points more on a cold
day. Across those days it costs `(-3 + 5) / 2 = 1` extra point per
day on average. Report the paired results alongside their mean.
Five synthetic shifts leave considerable uncertainty about an entire winter.

In Lesson 36 a solver reporting `OPTIMAL` could certify the best feasible
assignment for its stated model. Eight thermostat trials support a narrower
claim about the settings and weather actually sampled. Either search can win.
Even with equal trial counts, fitting the surrogate takes extra time. That
expense may be worthwhile when evaluating a single trial is costly.

<p class="l01-practice"><strong>Try P37.1</strong> · In <code>practice/lesson37.md</code>, compare two searches on fresh weather.</p>

(l37-review-profiling)=
## Profile the computation before changing it

Keep the chosen settings and weather fixed. Now the goal is to compute
the **same answers** with less work. Start by counting how many times
the program enters the part you plan to change.

### Count the repeated work

For the timing exercise the notebook reports **mean heater energy**
in kWh per shift for each grid setting. The earlier search also charged
a penalty for cold exposure. The timing exercise checks that the mean
energy values stay the same as we change the implementation. Each
setting runs on every shift. Each outdoor reading advances the state
one step. Lesson 35’s fourth-order Runge–Kutta method (RK4) needs
four rate estimates per step. Predict the number of steps and rate
estimates.

```{code-cell} python
settings, shifts, intervals = 8, 5, 24
runs = settings * shifts
steps = runs * intervals
print(runs, steps, 4 * steps)
```

Expected output

```text
40 960 3840
```

Each of 40 simulated shifts uses 24 steps. Halving
the time step while covering the same six hours requires 48 intervals
and 7,680 rate estimates. Doubling the number of settings as well
would raise that count to 15,360.

### Locate the time inside a call

In the notebook, `original_grid` converts five rows of weather data
into numbers for each of eight temperatures. Does `parse_day` really
run 40 times? Use Python’s built-in `cProfile` to check.

This small version keeps the two loops. For each setting, it counts
how many readings fall below that temperature. Each string represents
one shift. Predict what will happen to the call count if you remove
one setting.

Pass the function itself to `runcall` so the profiler sees the work.
Calling `original_grid(...)` before starting the profiler would time
the wrong operation.

`pstats.Stats(profile)` reads the recorded results. The methods on
`stats` shorten file paths and sort by
**cumulative time**, which includes the work each function delegates
to other functions. `print_stats(10)` shows the first ten entries.

```{code-cell} python
import cProfile
import pstats

raw_days = ["18 20", "17 19", "19 21", "15 18", "17 22"]
settings = [18, 19, 20, 21, 22, 23, 23.5, 24]


def parse_day(row):
    return [float(value) for value in row.split()]


def original_grid(days, settings):
    counts = []
    for setting in settings:
        below = 0
        for row in days:
            # Count readings below the setting on this shift.
            for reading in parse_day(row):
                if reading < setting:
                    below += 1
        counts.append(below)
    return counts


# Measure the grid calculation and sort by cumulative time.
profile = cProfile.Profile()
values = profile.runcall(original_grid, raw_days, settings)
stats = pstats.Stats(profile)
stats.strip_dirs().sort_stats("cumulative").print_stats(10)
```

Look under `ncalls` for `1` next to `original_grid` and `40` next to
`parse_day`. Seven settings give `7 × 5 = 35` calls. File names,
timings and row order can vary. The profiler counts calls even when
their total duration rounds to zero.

**Compare with the complete simulation.** The VS Code notebook runs a
heater model for each shift in place of the simple count. One local run
with all eight settings produced these rounded times in seconds.

| Function | `ncalls` | `tottime` | `cumtime` |
|---|---:|---:|---:|
| `original_grid` | 1 | 0.000 | 0.014 |
| `run_day` | 40 | 0.001 | 0.014 |
| `rk4_step` | 960 | 0.008 | 0.012 |
| `parse_day` | 40 | 0.000 | 0.000 |

**Total time** (`tottime`) measures the function's own work. The
`cumtime` column includes functions it calls. The 0.012 seconds spent
inside `rk4_step` are already included in `run_day`. Adding the column
would count that time repeatedly. A displayed 0.000 can also mean that
a small positive time rounded to zero.

### Check the effect of doing less work

:::{admonition} Browser experiment B · Bound the possible speedup
:class: experiment

Suppose a longer run spends 2 milliseconds parsing and 98 milliseconds
simulating. Predict the time saved if parsing becomes eight times faster.
Then swap the original times and keep the same improvement to parsing.
:::

```{code-cell} python
parse_ms, simulate_ms = 2, 98
before = parse_ms + simulate_ms
after = parse_ms / 8 + simulate_ms
print("Saved (ms)", before - after)
print("Speedup", round(before / after, 2))
```

The first change saves 1.75 ms. The overall speedup is only 1.02 times.
Even eliminating parsing entirely could save at most 2 ms. When parsing
takes 98 ms and simulation takes 2 ms, the same improvement saves
85.75 ms and gives about a sevenfold speedup. A count of calls alone
cannot tell these workloads apart.

### Compare the results before measuring speed

Moving `parse_day` outside the loop over settings reduces 40 calls
to five. Compare the original list of mean energy values (`baseline`)
with the revised list (`updated`) using the same weather, settings and
output order. Check the list length first, then compare results using
a tolerance justified by the reported units. Here `rtol=0` turns off
the relative tolerance. With `atol=1e-9`, every pair of energy values
must agree to within one billionth of a kWh. The notebook uses this
tight limit because reusing identical inputs should leave every
arithmetic operation unchanged.

Try the check on three sample energy values. The second pair differs
by about one ten-billionth of a kWh.

```{code-cell} python
import numpy as np

baseline = [12.0, 13.5, 14.25]
updated = [12.0, 13.5000000001, 14.25]

# Compare the number of results before comparing their values.
assert len(baseline) == len(updated)
assert np.allclose(baseline, updated, rtol=0, atol=1e-9)
print("All three results agree within tolerance.")
```

The cell prints `All three results agree within tolerance.` Change
`13.5000000001` to `13.51`. The lists still have the same length,
but the second assertion catches the change in energy.

In the VS Code notebook, time both versions **without** the profiler using `timeit.repeat`.
With three grids per timed run, divide each total by three to compare
time per grid. If repeated measurements overlap, a single faster run
gives weak evidence of a speedup. Consider readability and the cost of
retaining parsed rows in memory. Changing the physical time step to
make the code faster also changes the model's numerical results and
requires a separate accuracy check.

[Python profiling tools](https://docs.python.org/3.11/library/profile.html) ·
[Scientific Python Lectures on profiling](https://lectures.scientific-python.org/advanced/optimizing/index.html#profiling-python-code)

<p class="l01-practice"><strong>Try P37.2</strong> · In <code>practice/lesson37.md</code>, measure the effect of reusing weather data.</p>

(l37-gr-self-check)=
## Cumulative GR review · Trace a failure and justify a repair

A report function receives a list in collection order. Its contract
requires a sorted copy for display and the original readings in their
original order. A caller also uses the first reading to label the
start of the shift.

### Trace both names through the call

Predict the displayed report and the first item the caller sees after
the function returns.

```{code-cell} python
def report(values):
    rows = values
    rows.sort()
    return rows

readings = [19, 17, 20]
result = report(readings)
print(result)
print(readings[0])
print(result is readings)
```

Expected output

```text
[17, 19, 20]
17
True
```

The printed report is correctly sorted. The original first reading
should still be 19, so a test of the caller's first item fails.
`rows = values` gives the same list another name. `rows.sort()`
rearranges that list in place. The identity test confirms that the
function returned the caller's object.

### Use documentation to choose a repair

The [Python documentation for sorted](https://docs.python.org/3.11/library/functions.html#sorted)
promises a new list. Returning `sorted(values)` therefore preserves
collection order while creating the report. The additional list takes
space proportional to the number of entries. If order matters to another
caller, that cost protects a required behavior.

:::{admonition} Browser experiment C · Check the input as well as the result
:class: experiment

Run the repaired version. Then replace `return sorted(values)` with
`return values`. Predict which check first fails on already sorted
readings and which first fails on unsorted readings.
:::

```{code-cell} python
def report(values):
    return sorted(values)

for readings in [[17, 19], [19, 17]]:
    original = readings.copy()
    result = report(readings)
    print(result == [17, 19], readings == original, result is not readings)
```

All three checks pass on each input with the repair. Returning the
original list gives `True True False` for the already sorted case.
Only the identity test exposes the missing copy. The unsorted case
gives `False True False`. Its order also exposes the missing sort.
A failing test should distinguish these faults so a repair addresses
the right part of the contract.

<p class="l01-practice"><strong>Try P37.3</strong> · In <code>practice/lesson37.md</code>, test a numerical comparison for regressions.</p>

### Rehearse a reasoning step from each block

| Skill | Work through a small example | Check the reasoning |
|---|---|---|
| [Trace control flow](lesson09.ipynb) | A loop examines `[0, 4, 7]` and breaks at the first positive number. | It sees 0 and 4. The break skips 7 and the loop's `else`. |
| {ref}`Evaluate a design <l16-review-refactoring>` | Two displays calculate the same quantity with different rounding rules. | Share the unrounded calculation. Test each display's formatting separately. |
| {ref}`Interpret a join <l21-review-joins>` | Two measurements for one officer match three rows for the same ID. | The join produces six pairs. Check lookup-key uniqueness before trusting totals. |
| {ref}`Test a simulation <l35-review-simulation>` | A team halves the step size but keeps 24 steps. | The run now covers three hours. Double the steps to compare the original six-hour shift. |
| {ref}`Read a profile <l37-review-profiling>` | A caller takes 15 ms including an 11 ms helper. | The helper already accounts for 11 of those 15 ms. Inspect the remaining 4 ms separately. |

**HW6 practice** · `python check.py --practice 37`

## Final project and next lesson

Use the team's checkpoint feedback to address a risk or strengthen one
test. Reproduce the issue on a small input, make the change and verify
the original behavior on an unaffected case. Save the evidence with the
team's work.

Review the [Lesson 38 cumulative Graded Review scope](lesson38.md) before
the controlled assessment.
