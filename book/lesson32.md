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

# Lesson 32 · Scientific computing and technical documentation

:::{admonition} Lesson objectives
:class: learning-objectives

1. Locate and interpret relevant information in official technical documentation for an unfamiliar computational library.
2. Use documented functions and objects to complete a specified scientific-computing task.
3. Infer required inputs, outputs, types, and constraints from API signatures and examples.
4. Diagnose errors caused by incorrect assumptions about library behavior or data types.
5. Evaluate whether a third-party library function is appropriate for a stated programming need.
:::

## Vocabulary and tools

| Term | Meaning | Motor pool example |
|---|---|---|
| Feature | An input available when making a prediction | Outside temperature before departure |
| Target | The quantity or category the model learns to predict | Energy consumed on a trip |
| Regression | Prediction of a number | 12.4 kilowatt-hours (kWh) |
| Classification | Prediction of a category | Returned below 20% charge or returned with adequate charge |
| Model | A rule learned from examples | A curve relating temperature to energy |
| Training data | Observations used to fit the rule | Trips at 13 temperatures |
| Validation data | Separate observations used to compare candidate rules | Trips at 12 other temperatures |
| Test data | Fresh observations reserved for estimating performance after selection | A later set of trips kept out of the comparison |

Use the **HW6** clone locally in VS Code. Open `practice/lesson32.ipynb`
with the {ref}`course kernel <local-kernel-setup>`. The exercises reuse
NumPy, {ref}`Plotly <setup-24>` and {ref}`scikit-learn <setup-31>`.
All trips are synthetic. The numbers illustrate programming choices
and make no claim about the performance of real vehicles.

## Read an unfamiliar API before fitting a curve

One vehicle drives the same 40-mile route on several days. Each trip
has an outside temperature in °C and a measured energy use in kWh.
The dispatcher wants an estimate at a temperature between two
observations. A **regression** model can use the measured pairs to
make that estimate. A lookup by exact temperature would miss it.

### Connect the documented signature to the data

Start at NumPy’s [Polynomial.fit reference](https://numpy.org/doc/stable/reference/generated/numpy.polynomial.polynomial.Polynomial.fit.html).
Read the first three parameters and the **Returns** section before
copying the example. In `Polynomial.fit(x, y, deg)`, `x` is the
predictor and `y` is the measured response. Swapping two equally
long arrays may run without error while fitting the reverse relationship.

| Item | Meaning in the documentation | Choice for one route |
|---|---|---|
| `x` | One-dimensional sample positions | Temperature for each trip |
| `y` | Observed values at the corresponding positions | kWh in the same trip order |
| `deg` | Highest power for an integer degree | 1 for a line or 2 for a quadratic |
| Default result | Fitted polynomial object | Call it with a new temperature to obtain predicted kWh |

The **degree** limits the shape of the curve. A line has a constant
slope. A quadratic can turn once. For temperatures on both sides of a
low point, a quadratic can represent higher use in both colder and
warmer conditions. The fitting routine chooses coefficients that
minimize the sum of squared differences between observations and
fitted values at the training temperatures.

### Separate fitting from prediction

For a first check use three readings that lie on a line. Every increase
of 10 °C corresponds to one fewer kWh. Predict the result at 15 °C.

```{code-cell} python
import numpy as np
from numpy.polynomial import Polynomial

temps = np.array([0, 10, 20])
energy = np.array([14, 13, 12])
curve = Polynomial.fit(temps, energy, 1)
print(type(curve).__name__)
print(f"{curve(15):.1f} kWh")
```

Expected output

```text
Polynomial
12.5 kWh
```

`fit` produces an object that remembers the fitted relationship.
`curve(15)` evaluates that object halfway between 10 and 20 °C.
The midpoint of 13 and 12 kWh is 12.5 kWh. Change 15 to 5 and the
prediction becomes 13.5 kWh. Neither prediction changes the fit.

Calling `curve` is useful because NumPy can internally rescale the
temperature range for fitting. Reading the stored coefficients as if
they applied directly to the original Celsius values can give a wrong
answer. When an equation in the original units is needed, inspect
`curve.convert().coef` and check the result against `curve(15)`.

### Test the return type with a small input

:::{admonition} Browser experiment A · Request several estimates
:class: experiment

Predict the shape of the answer for three new temperatures. Replace
the array passed to `curve` with the single number `10` and compare.
:::

```{code-cell} python
import numpy as np
from numpy.polynomial import Polynomial

curve = Polynomial.fit([0, 10, 20], [15, 11, 15], 2)
estimate = curve(np.array([5, 10, 15]))
print(np.shape(estimate))
print(np.round(estimate, 2))
```

The array has shape `(3,)`. It contains `[12., 11., 12.]` because the
fitted quadratic is symmetric about 10 °C. A single input of 10 gives
a scalar value of 11 and shape `()`. Fitting produced one model in
both cases. The **input to the fitted model** determined the shape of
the predictions.

Passing `np.array([[0], [10], [20]])` as the original `x` would give
the fitting routine a two-dimensional column instead of a vector.
Check `x.shape` and extract a single column with `table["temp_c"]`
rather than `table[["temp_c"]]` when the documented input is
one-dimensional. Before fitting, also check that each reading still
matches its trip. Sorting temperatures alone breaks those pairs.

<p class="l01-practice"><strong>Try P32.1</strong> in <code>practice/lesson32.md</code> to return a fitted curve and use it for scalar and array predictions.</p>

## Compare models on trips they have not seen

The next comparison uses 13 training trips from −12 to 36 °C, spaced
4 °C apart. Twelve validation trips fall halfway between those
temperatures. Every candidate uses the same training pairs and faces
the same validation trips. This isolates the effect of changing degree.

### Measure a typical error in kWh

For each trip, subtract the measurement from the prediction. A positive
difference means the estimate was high. A negative one means it was
low. **Mean absolute error** (MAE) averages the magnitudes of those
differences. It keeps the same units as the observations.

```{code-cell} python
import numpy as np

measured = np.array([12, 14, 11])
predicted = np.array([14, 12, 11])
errors = predicted - measured
print(errors.tolist())
print(f"Signed mean {errors.mean():.2f} kWh")
print(f"MAE {np.abs(errors).mean():.2f} kWh")
```

Expected output

```text
[2, -2, 0]
Signed mean 0.00 kWh
MAE 1.33 kWh
```

The first two errors cancel in the signed mean. Their magnitudes
add to 4, so the MAE is `4 / 3` kWh. Change the second prediction
from 12 to 16. Both errors are now positive, so the signed mean rises
to 1.33 kWh while the MAE stays at 1.33 kWh. Use the signed mean to
spot a tendency to overestimate and MAE to describe how far predictions
typically miss.

### Inspect each fit between the readings

Start with **Training only**. Compare the three curves near −10 °C,
between the first two observations. Then choose **Show validation**
to add the held-out readings. All panels use the same axes. The
negative part of the vertical axis makes a model failure visible.

<div class="book-plot" data-chart="overfit"><label>Observations <select><option value="train">Training only</option><option value="valid">Show validation</option></select></label><div class="plot-view" aria-label="Energy use on a 40-mile route. Degrees 1, 2 and 12.">Degree 1, 2 and 12 polynomial fits</div></div>

| Degree | Training MAE (kWh) | Validation MAE (kWh) | What the curve does |
|---:|---:|---:|---|
| 1 | 1.22 | 1.17 | A straight line misses the rise at warmer temperatures. |
| 2 | 0.72 | 0.48 | One turn follows the broad pattern across the range. |
| 12 | 0.00 | 2.88 | The curve hits all 13 training points but swings sharply between some of them. |

At −10 °C the measured trip used 15.3 kWh. The line predicts 13.82
and the quadratic predicts 15.66. The degree-12 prediction is **−6.60
kWh**, an impossible value for consumption in this example. That one
miss contributes about `21.90 / 12 = 1.83` kWh to the validation MAE.

The line **underfits** because it cannot represent the turn in the
data. The degree-12 curve **overfits**. With 13 coefficients and 13
distinct training temperatures it can pass through even the random
fluctuations in the readings. Those fluctuations do not recur in the
same pattern on new trips. Its validation error is about six times
the quadratic’s despite a training error that rounds to zero.

### Reproduce the comparison

:::{admonition} Browser experiment B · Move one reading
:class: experiment

Run the comparison once. Then change `shift` from 0 to 1. This increases
the training reading at 12 °C by 1 kWh. Watch the predictions at −10 °C
and leave the validation data fixed.
:::

```{code-cell} python
import numpy as np
from numpy.polynomial import Polynomial

rng = np.random.default_rng(212)

def readings(c):
    noise = rng.normal(0, 0.65, len(c))
    return np.round(11 + 0.007 * (c - 16) ** 2 + noise, 1)

x = np.arange(-12, 37, 4)
v = np.arange(-10, 35, 4)
y = readings(x)
observed = readings(v)
shift = 0
y[x == 12] += shift
for degree in [1, 2, 12]:
    curve = Polynomial.fit(x, y, degree)
    error = np.abs(curve(v) - observed).mean()
    print(f"{degree}  at -10: {curve(-10):.2f}  MAE: {error:.2f}")
```

The fixed seed regenerates the same trips each run. Drawing the training
noise first and the validation noise second gives distinct readings.
The two sets share a broad curved pattern. Each observation includes
a random deviation and is rounded to a tenth of a kWh.

| Degree | Original prediction at −10 °C | After the edit |
|---:|---:|---:|
| 1 | 13.82 kWh | 13.90 kWh |
| 2 | 15.66 kWh | 15.63 kWh |
| 12 | −6.60 kWh | −20.14 kWh |

A 1 kWh change in the middle of the range shifts the degree-12
estimate by over 13 kWh near the cold end. All the coefficients can
change when the model is refitted. The effect reaches temperatures
far from the edited observation.

Choose degree 2 for these trips using its lower validation MAE.
The comparison itself used the validation results to make a choice.
Estimate how that choice performs with a **separate test set** after
settling on the model. These validation temperatures lie inside the
training range. The experiment gives no evidence about forecasts at
−30 °C, an example of **extrapolation** beyond the observed range.

[scikit-learn · Underfitting and overfitting](https://scikit-learn.org/stable/auto_examples/model_selection/plot_underfitting_overfitting.html)

<p class="l01-practice"><strong>Try P32.2</strong> in <code>practice/lesson32.md</code> to calculate MAE, compare the three fits and document one decision.</p>

## Predict a low return from dispatch information

The next decision concerns trips of different lengths. A dispatcher
needs a warning before departure if a vehicle is likely to return
with **less than 20% charge**. The output is now a category. A
**classifier** learns to assign categories from examples with known
outcomes. Both classification and regression are forms of supervised
learning because training examples include a target.

### Separate the prediction time from the outcome

| Field | Known at dispatch | Role |
|---|---|---|
| Starting charge (%) | Yes | Feature |
| Scheduled distance (miles) | Yes | Feature |
| Measured return charge (%) | No | Source of the true label after the trip |
| Return charge below 20% | No | Target to predict |

A return at exactly 20% is adequate under this rule. Using measured
return charge as an input would let a model reconstruct the answer
from the same field used to define it. This is **data leakage**.
A successful validation run would then depend on information the
dispatcher cannot supply at prediction time.

### Trace a nearest-neighbor vote

A nearest-neighbor classifier compares a new trip with the most
similar training trips. For this trace the distances have already
been calculated after scaling the two features. Smaller distances
indicate closer neighbors. Every selected trip gets one vote.

```{code-cell} python
trips = [(0.3, 24), (0.1, 16), (0.7, 28), (0.2, 20), (0.4, 12)]
nearest = sorted(trips)[:3]
votes = [charge < 20 for distance, charge in nearest]
print(nearest)
print(votes)
print(sum(votes) > len(votes) / 2)
```

Expected output

```text
[(0.1, 16), (0.2, 20), (0.3, 24)]
[True, False, False]
False
```

Each pair contains a distance and a measured return percentage.
Sorting by distance brings the 16%, 20% and 24% trips to the front.
Only one of the three returned low, so the classifier predicts adequate
charge. Change 20 to 19 and the vote becomes two to one in favor of
a warning. The new trip still has the same neighbors.

### Fit the preprocessing on training trips

Separate training and validation rows **before** fitting a scaler.
A scaler learns the mean and spread of each feature. Using validation
rows to set those values would let the held-out data influence which
training trips look close. A pipeline keeps the transformations and
the classifier together.

In the VS Code notebook, `train` and `valid` are separate DataFrames.
The following fragment shows how to train a three-neighbor model with
the same inputs as the vote above.

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

fields = ["start_pct", "miles"]
model = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=3))
model.fit(train[fields], train["return_pct"] < 20)
warnings = model.predict(valid[fields])
```

Read [KNeighborsClassifier.fit](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier.fit)
for the shapes of `X` and `y`. Here `X` has two columns and one row per
training trip. The Boolean target `y` has one label per trip. A single
new trip still needs a two-dimensional table. Use `valid[fields].iloc[[0]]`
to keep one row and two columns. With `.iloc[0]`, pandas would return a
one-dimensional Series.

`predict` reuses the training scaler. It returns an array of predictions
in input order. Wrap it in `pd.Series(warnings, index=valid.index)`
before comparing it with a Series indexed by trip ID. An array carries
positions but has no memory of the original trip labels.

[scikit-learn · Pipelines and data leakage](https://scikit-learn.org/stable/common_pitfalls.html#data-leakage)

### Count the two kinds of mistake

:::{admonition} Browser experiment C · Compare a warning policy with a baseline
:class: experiment

Use the same five trips for both policies. A missed low return leaves
the dispatcher unprepared. A false alarm can reserve a spare unnecessarily.
Change the second warning to `False` and trace which count changes.
:::

```{code-cell} python
import numpy as np

charge = np.array([14, 20, 18, 26, 30])
actual = charge < 20
warnings = np.array([True, True, False, False, False])
baseline = np.zeros(len(charge), dtype=bool)
for name, flags in [("Always adequate", baseline), ("Model", warnings)]:
    misses = actual & ~flags
    alarms = ~actual & flags
    print(name, int(misses.sum()), int(alarms.sum()))
```

| Policy | Missed low returns | False alarms | Correct decisions |
|---|---:|---:|---:|
| Always predict adequate | 2 | 0 | 3 of 5 |
| Model | 1 | 1 | 3 of 5 |

Both policies initially get three decisions right. The model catches the
14% return, misses the 18% return and warns unnecessarily at 20%.
Changing the second warning to `False` removes the false alarm. The
18% trip is still missed. In `actual & ~flags`, `~` reverses each
Boolean prediction and `&` requires both conditions on the same trip.

A **baseline** gives a simple policy to compare against. If missed
returns disrupt more trips than an unused spare, a dispatcher might
prefer the model even when total accuracy is tied. Report both counts
and the number of trips behind them before recommending a policy.

<p class="l01-practice"><strong>Try P32.3</strong> in <code>practice/lesson32.md</code> to audit the inputs and compare five-neighbor warnings with a baseline on 60 held-out trips.</p>

## Troubleshooting

| Symptom | Check | Repair |
|---|---|---|
| A curve fits but predicts the wrong units | Identify the first and second arguments of `fit` | Give the predictor first and the measured response second |
| Training error vanishes while validation error rises | Compare fits on the same held-out trips | Try a lower degree before selecting a model |
| The classifier expects a 2-D array | Inspect the feature table’s `shape` | Keep the row and column dimensions when selecting one trip |
| Error counts look implausible after a split | Compare the prediction and validation indexes | Restore the validation row labels before comparing Series |

## Assignments and submission

Save your notebook and run `python check.py --practice 32` from HW6.
Keep this practice local. Use the PEX3 repository for final testing
and integration. **PEX3 is due before class at Lesson 33.** The final
project launches after submission.
