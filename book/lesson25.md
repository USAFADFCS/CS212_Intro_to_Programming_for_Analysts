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

# Lesson 25 · Learning an unfamiliar API with ipywidgets

**Complete the controlled PEX2 code review first.** Keep the TeachBook and your repository closed during the review. Use only the supplied review materials and Python quick reference.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Locate and interpret official documentation for an unfamiliar Python package.
2. Inspect unfamiliar modules, classes, functions and objects using Python's built-in tools.
3. Infer required arguments, return values, defaults and expected behavior from documentation and examples.
4. Adapt a published example to satisfy a different programming requirement.
5. Evaluate and test the behavior of an unfamiliar API before integrating it into existing software.
:::

## Vocabulary and API syntax

| Term | Meaning | Example |
|---|---|---|
| **API (application programming interface)** | The public operations a package or object offers and the rules for using them | The string API includes `upper()`. Calling `"den".upper()` returns `"DEN"`. |
| **Callback** | A function you give another program to call when an event occurs | Connect `show_page` to a page selector. Selecting 3 makes the notebook call `show_page(3)` to display the third page. |
| **Contract** | What an operation promises for specified inputs | Python’s `list.sort()` arranges a list in place and returns `None`. A caller looking for the sorted values must read the list again. |
| **Label and value** | The words a user sees and the data a program receives | Choose “Fahrenheit” on a menu and the conversion function can receive the code `"F"`. |
| **Signature** | The parameters a callable accepts, their order and defaults | In `def total(prices, tax=0):`, the caller must supply prices. Omitting `tax` sets it to zero. |
| **Widget** | An interactive control in a user interface | A notebook slider lets a reader request 10 rows instead of 5 without editing Python. |

### Keywords, functions and methods

| Expression | Example and effect |
|---|---|
| `dir(list)` | Returns names attached to Python’s list class. Seeing `"sort"` gives you a method to look up. |
| `help(list.sort)` | Displays documentation for the method. Find `reverse=False` to check the default sort direction. No list gets sorted. |
| `callable(len)` | Returns `True` because Python can call `len`. It cannot tell you whether `len(5)` will succeed. |
| `type(result)` | If `result` holds `"2"`, this gives `str`. A program expecting an integer still needs a conversion. |
| `widgets.__version__` | After `import ipywidgets as widgets` in the course kernel, this attribute holds the version string `"8.1.9"`. Read it without parentheses. |
| `widgets.Dropdown(options=["m", "km"])` | With `import ipywidgets as widgets`, this creates a menu object. Selecting the second option sets its `.value` to `"km"`. |
| `@interact(n=[5, 10])` | After `from ipywidgets import interact`, place this above `def preview(n):` in a notebook. The package calls `preview` for 5 initially and again with 10 when you choose it. |

(setup-25)=
## Install ipywidgets in the notebook environment

Use the {ref}`Python environment with Plotly <setup-24>` to install
the package that supplies notebook controls. If it is already installed,
run just the version check.

```sh
python -m pip install ipywidgets==8.1.9
python -c "import ipywidgets; print(ipywidgets.__version__)"
```

Expected version

```text
8.1.9
```

Select {ref}`that environment as the kernel <local-kernel-setup>`
in a scratch notebook. Use it for the interactive controls. The Live
Code cells in the book run independently of the local notebook.

(l25-review-apis)=
## Find a feature by the behavior you need

Suppose you need to let a reader choose exactly one of three units.
A search for “Python input” returns many ways to ask for text. Add
the environment and the constraint. Search for **ipywidgets single
selection** and open the project's [Widget List](https://ipywidgets.readthedocs.io/en/stable/examples/Widget%20List.html#dropdown).
The selection section shows both dropdowns and radio buttons. Both
constrain the answer. Radio buttons expose every option at once.
A dropdown saves space when the list grows.

<figure class="lesson-flow">
<figcaption>How to decide whether an unfamiliar operation fits</figcaption>
<ol>
<li><strong>Specify</strong><span>What must the user see? What type and value must the caller receive?</span></li>
<li><strong>Locate</strong><span>Find the package, version and object that offers the operation.</span></li>
<li><strong>Read</strong><span>Compare the signature, parameter descriptions, return value and a worked example.</span></li>
<li><strong>Probe</strong><span>Predict a small result. Vary one input that could expose a wrong assumption.</span></li>
</ol>
</figure>

### Inspect a module, class and instance with dir()

[Python’s `dir`](https://docs.python.org/3.11/library/functions.html#dir)
suggests names to investigate. It can include internal names and omit
attributes supplied dynamically. Check a promising name in the public
documentation before depending on it.

In a VS Code notebook cell, inspect the module, the class it supplies
and one object created from the class. In the comprehension, `"Drop" in name`
keeps only names containing that exact sequence of letters.

```python
import ipywidgets as widgets

# Check which package the notebook actually imported.
print(widgets.__version__)
print([name for name in dir(widgets) if "Drop" in name])

# Look for a setting on the class, then read it on one menu.
print("value" in dir(widgets.Dropdown))
unit_menu = widgets.Dropdown(options=["m", "km"])
print(unit_menu.value, type(unit_menu.value))
```

Notebook output

```text
8.1.9
['Dropdown']
True
m <class 'str'>
```

The class tells you which settings to look for. The instance `unit_menu`
tells you which option is currently selected. Creating the object
above lets you inspect its value before displaying the control.

(l25-read-a-signature-alongside-its-documentation)=
### Read a signature alongside its documentation

Start with a familiar method. You need a lookup that supplies a
default for a missing key. As in {ref}`Lesson 2 <l02-read-a-function-s-documentation-with-help>`,
pass the method itself to `help`. The dictionary below maps unit codes
to names. Which argument tells `get` what to return for an unknown code?

```{code-cell} python
# Look up documentation for a method on this dictionary.
units = {"m": "metres", "km": "kilometres"}
print("get" in dir(units))
help(units.get)
```

The first line of output is `True`. The call `help(units.get)` describes
the method. Writing `help(units.get("ft"))` would run the lookup first
and describe its result, `None`. Look for this signature in the help text.

```text
get(key, default=None, /)
```

Supply `key`. Omit `default` and a missing key gives `None`. The
`/` marks the preceding arguments as **positional only**. Write
`units.get("ft", "unknown")` and supply the values in that order.
Check the [dictionary method reference](https://docs.python.org/3.11/library/stdtypes.html#dict.get)
for the case where the key exists.

```{code-cell} python
units = {"m": "metres", "km": "kilometres"}

# Compare the omitted default with one supplied by the caller.
for code in ["km", "ft"]:
    print(code, units.get(code), units.get(code, "unknown"))
```

Expected output

```text
km kilometres kilometres
ft None unknown
```

Both calls find `"km"`. Only the missing key exposes the default.
Add `"ft": None` to the dictionary and predict the last line.
Both lookups now return `None` because the key exists.

(watch-for-a-change-in-shape)=
### Find the parameter that controls the result

In the VS Code notebook, give `help` the **class** you found.
This cell works independently.

```python
import ipywidgets as widgets

# Inspect the constructor and the meanings of its settings.
help(widgets.Dropdown)
```

Look near the top of the notebook output.

```text
Dropdown(*args, **kwargs)
```

The signature allows extra positional (`*args`) and named (`**kwargs`)
arguments. It leaves their meanings to the **Parameters** section.
Read `options`, `index`, `label` and `value`, then compare the
[two official Dropdown examples](https://ipywidgets.readthedocs.io/en/stable/examples/Widget%20List.html#dropdown).

| What the examples supply | What the user sees | What Python receives for the second choice |
|---|---|---|
| A list of strings such as `["1", "2"]` | 2 | `"2"`, a string |
| Pairs such as `[("One", 1), ("Two", 2)]` | Two | `2`, an integer |

Try this shortened adaptation of the second example in a scratch
notebook. `display` makes the menu visible. The final `print` takes a
snapshot of its settings at the instant that line runs.

```python
import ipywidgets as widgets
from IPython.display import display

# Start on the option whose stored value is 2.
menu = widgets.Dropdown(options=[("One", 1), ("Two", 2)], value=2)
display(menu)

# Compare the zero-based position, visible text and stored value.
print(menu.index, menu.label, menu.value, type(menu.value))
```

The notebook shows a menu with **Two** selected and prints

```text
1 Two 2 <class 'int'>
```

Select **One**. The menu changes while the old printout stays put.
Run `print(menu.index, menu.label, menu.value)` in a **new cell** to
see `0 One 1`. Rerunning the construction cell would create a fresh
menu with Two selected again. To update a result automatically, give
the package a function to call when the selection changes.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Notebook inspection</strong></a> · In the practice notebook, adapt the documented dropdown to show cities and pass airport codes. Select Denver. Which property holds the code?</p>

(leave-a-small-contract-at-the-boundary)=
## Adapt a published example to a new requirement

A travel desk wants a menu of city names. Its existing Python function
looks up scheduled arrivals and departures by **airport code**. The
following counts cover one simulated hour. The practice notebook
uses a different set of totals for the same two cities.

| Menu label | Airport code | Arrivals | Departures |
|---|---|---:|---:|
| Colorado Springs | COS | 4 | 3 |
| Denver | DEN | 8 | 5 |

A list of city names would look right but give the function `"Denver"`.
The records use `"DEN"`. Keep the pair structure from the published
example and change what the two items mean.

<div class="syntax-strip" role="group" aria-label="The label Denver is visible. The stored value DEN is passed to the function."><code>(<span class="syntax-select">"Denver"</span>, <span class="syntax-result">"DEN"</span>)</code></div>

### Test the function before connecting a control

A **probe** is a small experiment that isolates one behavior. This one
uses an ordinary tuple in place of the widget. Predict the effect of
relabeling `"Denver"` as `"Denver International"` while keeping the code fixed.

```{code-cell} python
def scheduled(code):
    # Each airport record holds arrivals followed by departures.
    counts = {"COS": (4, 3), "DEN": (8, 5)}
    arrivals, departures = counts[code]
    return arrivals + departures

# Trace the two parts of a single menu option.
label, value = ("Denver", "DEN")
print(label, value, scheduled(value))
```

Expected output

```text
Denver DEN 13
```

The longer name changes the printed label alone. The lookup still
uses `"DEN"`. Passing the label to `scheduled` instead would raise
`KeyError` because the dictionary has no key named `"Denver"`.

(l25-interact)=
### Connect a function with @interact

The [ipywidgets guide to interact](https://ipywidgets.readthedocs.io/en/stable/examples/Using%20Interact.html)
shows how to turn a list of pairs into a dropdown and pass its selected
value to a function. This adaptation supplies an explicit menu so you
can choose the starting value and the label beside the control.

Recall {ref}`decorators in Lesson 15 <l15-decorators>`. Python applies
the line beginning with `@` when it defines the function beneath it.
Here `@interact(code=airport)` connects the widget named `airport`
to the parameter named `code`. The package calls `show` once for the
initial selection and again when the value changes. Keep the
calculation in `scheduled` so you can still call it on its own.

Run this complete cell in a VS Code notebook.

```python
from ipywidgets import Dropdown, interact

def scheduled(code):
    # Return the total number of movements for one airport.
    counts = {"COS": (4, 3), "DEN": (8, 5)}
    arrivals, departures = counts[code]
    return arrivals + departures

# Give each city a code that the existing function accepts.
airport = Dropdown(
    options=[("Colorado Springs", "COS"), ("Denver", "DEN")],
    value="COS",
    description="Airport",
)

# Refresh just the report when the user selects another city.
@interact(code=airport)
def show(code):
    print(code, scheduled(code))
```

| Notebook action | Menu label | Output below the control |
|---|---|---|
| Run the cell | Colorado Springs | `COS 7` |
| Select Denver | Denver | `DEN 13` |
| Select Colorado Springs again | Colorado Springs | `COS 7` |

<figure class="lesson-flow">
<figcaption>What runs when you select Denver?</figcaption>
<ol>
<li><strong>Dropdown</strong><span>The label is Denver. The widget's value becomes <code>"DEN"</code>.</span></li>
<li><strong>Callback</strong><span>ipywidgets calls <code>show(code="DEN")</code>.</span></li>
<li><strong>Calculation</strong><span><code>scheduled("DEN")</code> returns 8 + 5.</span></li>
<li><strong>Display</strong><span>The notebook replaces the previous output with <code>DEN 13</code>.</span></li>
</ol>
</figure>

To inspect the calculation separately, run `help(scheduled)` in
the next notebook cell. The line `scheduled(code)` tells you that the
function takes one required argument. Check its result directly with
`scheduled("DEN")`. It returns `13` even if the menu currently shows
Colorado Springs.

The menu is an object. Its `.value` is a string. The calculation
returns an integer. The callback prints a line and returns `None`.
Those four results serve different callers.

**Where does the result appear?** The `@interact` decorator places
the control and output together. To separate them, use
[`interactive_output`](https://ipywidgets.readthedocs.io/en/stable/examples/Using%20Interact.html)
with an existing control. For a plain function `show(code)`, the call
`widgets.interactive_output(show, {"code": airport})` connects the
menu named `airport` to the parameter named `code`. It returns an output
widget. Display it beside the menu to keep the choice and result together.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Notebook replay</strong></a> · Return to the practice notebook. Switch to Colorado Springs and back to Denver. Which result updates on each change? Which one stays fixed, and why?</p>

(l25-test-a-recommendation-before-adopting-it)=
## Test a recommendation before adopting it

The menu showed why a label and a value can serve different purposes.
The same distinction matters when a report uses **hours** as labels
and **event counts** as values.

The travel desk tracks affected arrivals and departures. An event is
affected if it was canceled, diverted or at least 15 minutes late.
The desk wants to highlight **every hour tied for the largest affected
count** while keeping the chart in its original order.

An assistant makes this recommendation.

> Use `idxmax()`. It gives you every hour tied for the largest count.

A **counterexample** is an input for which a claim fails. What would
a table have to contain to distinguish finding one peak from finding
every peak?

(predict-the-users-answer-2-minutes)=
(predict-the-users-answer)=
### Distinguish positions, labels and values

Here the hours are index labels. The rows arrived out of clock order.

| Local support hour | 16:00 | 03:00 | 09:00 |
|---|---:|---:|---:|
| Affected events | 5 | 2 | 5 |

Recall {ref}`Lesson 24 on plotted coordinates <l24-follow-a-row-into-the-figure>`.
Read the first entry three ways.

| Position | Index label | Value |
| --- | --- | --- |
| `0` · first entry | `16` · hour | `5` · affected events |

The first row has position `0` even though hour `3` comes earlier on the clock.

Write the labels a user expects to see highlighted. What should change
if the data arrive in reverse order? Decide whether the caller needs a
count, one label or a collection of labels.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P25.1</strong></a> · Use the five rows in the practice table. List every hour the desk needs, then predict what the method returns. Find the tie rule in the documentation and check your prediction.</p>

(read-the-contract-3-minutes)=
(read-the-contract)=
### Check the documented tie rule for idxmax()

Compare the **Returns** section of
[pandas 2.2.3 · Series.idxmax](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.idxmax.html)
with the rule for ties. You can test the return type and the tie
rule separately.

First give hour 9 just **four** affected events so there is a single
leader. For a nonempty Series of counts, `.max()` gives the largest
count. Call `.idxmax()` on the same Series to see which label it returns.

```{code-cell} python
import pandas as pd

# Hours are labels. Keep them out of clock order to distinguish a label from a position.
counts = pd.Series([5, 2, 4], index=[16, 3, 9])

# Ask how many events occurred and which hour recorded that count.
print("Count", counts.max())
print("Hour", counts.idxmax())
```

Expected output

```text
Count 5
Hour 16
```

Position `0` holds the count `5` at hour `16`. This example tells you
which number the method returns. With only one leader, a chart that
marks the first leader and a chart that marks every leader look
identical. What input would make those charts disagree?

(change-only-the-order-4-minutes)=
(change-only-the-order)=
### Test whether row order changes the result

In the original table, hours 16 and 9 each have five affected events.
For this **probe**, change just the order. Reverse complete rows so each count
stays with its hour. Recall {ref}`Lesson 17 on keeping labels aligned <swe-l17>`.

| Row order | First (hour, count) | Second | Third |
|---|---|---|---|
| Original | (16, 5) | (3, 2) | (9, 5) |
| Reversed | (9, 5) | (3, 2) | (16, 5) |

Which hours should the desk highlight in each report? If the method
selects a different hour after reversal, what does that tell you?

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P25.2</strong></a> · Keep both results side by side after reversing the practice rows. Does either call identify every leader? Explain the results using the documented tie rule before opening the self-check.</p>

:::{dropdown} Self-check after P25.2

In the chapter table the desk needs hours 16 **and** 9. The maximum
count is 5 in both runs. `idxmax()` returns the index label of the
first entry that reaches the maximum. It returns 16 in the original
order and 9 after reversal. Now compare your two practice results
with your list of leaders. Can an hour lead in both orders and
never be returned?
:::

### Test a documented default against a near miss

How do you design a case that exposes a wrong assumption? Start with
one input that both rules accept. Change one detail so that only one
rule should still accept it. This second input is a **near miss**.

Suppose the travel desk searches gate descriptions for the exact
mark `"A.1"`, including the period. `"AB1"` differs by one character.
Should it match? Case matters, and a missing description never matches.

| Record ID | 53 | 11 | 27 | 19 |
|---|---|---|---|---|
| Description | `A.1` | `AB1` | `a.1` | missing |

Read [pandas 2.2.3 · Series.str.contains](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.str.contains.html).
On a text Series, `.str` offers string operations. The default
`regex=True` interprets the search as a **regular expression**,
a pattern in which the dot can match a single character such as B.
With `regex=False` the dot has to be a literal period. Both searches
below use `na=False` for missing entries.

**Which search would notice a correction from `"AB1"` to `"A.1"`?**
Run both searches on the original descriptions first. The Series index
holds the record IDs. Each search keeps that index, and `.sum()` adds one
for every `True`.
Keep the flags as well as the count so you can trace a difference
back to a specific record.

```{code-cell} python
import pandas as pd

# Keep each record ID as the row label for its description.
codes = pd.Series(["A.1", "AB1", "a.1", None], index=[53, 11, 27, 19])

# Change one option and keep the test inputs fixed.
pattern = codes.str.contains("A.1", regex=True, na=False)
literal = codes.str.contains("A.1", regex=False, na=False)

# Count the true flags returned by each search.
print("Pattern", pattern.sum())
print("Literal", literal.sum())
```

Expected output

```text
Pattern 2
Literal 1
```

The extra pattern match is record 11. In each step below, change one
description while keeping both searches fixed.

<div id="pod-search" class="predict-change" data-context="Gate descriptions" role="group" aria-label="Gate descriptions prediction">
<div class="predict-source">
<strong data-question>Which match count changes?</strong>
<table data-inputs aria-label="Gate descriptions">
<thead><tr><th scope="col">ID</th><th scope="col">description</th></tr></thead>
<tbody>
<tr><th scope="row">53</th><td>A.1</td></tr>
<tr><th scope="row">11</th><td>AB1</td></tr>
<tr><th scope="row">27</th><td>a.1</td></tr>
<tr><th scope="row">19</th><td>None</td></tr>
</tbody>
</table>
<table data-measures aria-label="Starting results">
<thead><tr><th scope="col">Result</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>Pattern</code></th><td><code>pattern.sum()</code></td><td>2</td></tr>
<tr><th scope="row"><code>Literal</code></th><td><code>literal.sum()</code></td><td>1</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="11" data-column="description" data-value="A.1" data-after="2 2">
<strong>In record 11, replace “AB1” with “A.1”.</strong>
<span>The literal count rises to 2. Either middle character matches the pattern, so its count stays at 2.</span>
</li>
<li data-row="27" data-column="description" data-value="AX1" data-after="3 2">
<strong>In record 27, replace “a.1” with “AX1”.</strong>
<span>The uppercase A and the X satisfy the pattern, raising its count to 3. The literal search still needs a dot.</span>
</li>
<li data-row="53" data-column="description" data-value="A-1" data-after="3 1">
<strong>In record 53, replace “A.1” with “A-1”.</strong>
<span>Only record 11 retains a printed dot after the A. The pattern also accepts the hyphen, so it still finds 3 records.</span>
</li>
<li data-row="27" data-column="description" data-value="A12" data-after="2 1">
<strong>In record 27, replace “AX1” with “A12”.</strong>
<span>The pattern needs a final 1 after its middle character. A12 ends in 2, so the pattern count falls to 2. Record 11 remains the only literal match.</span>
</li>
</ol>
</div>
</div>

In the first change, both counts reach 2. Replacing `"AB1"` with `"A.1"`
removed the only record on which the searches disagreed. A useful test
keeps that near miss alongside an ordinary match.

(decide-and-defend-3-minutes)=
(decide-and-defend)=
### Evaluate the method against the requirement

Apply the same test design to the peak-hour recommendation. Start with
one leading hour, then change one count so a second hour catches up.
Write down what the desk should see **before** you run either order.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P25.3</strong></a> · Design your own four-hour counterexample. Use both results to defend a decision and propose a test for a replacement.</p>

| Question | Evidence to use |
|---|---|
| Did the method follow its contract? | Compare both returned labels with the documentation’s tie rule. |
| Does that contract meet the desk’s need? | Compare the hours a user would see with all the hours you identified by hand. |
| Would a change fix it? | Specify which hours must remain highlighted when the rows change order. |

**Check what the labels represent.** The row labeled `42` might describe hour `16`. Use the hour column when reporting times. Read the [pandas ranking options](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.rank.html) to see how ties and rank direction affect a selection.

(l25-category-order)=
### Check the display order of a horizontal bar chart

A traveler wants the shortest wait at the top of a list. The gate waits are already in order, A (3 minutes), B (5) and C (9). Why does the first chart put C at the top?

<div class="plot-pair" id="gate-waits">
<div class="book-plot" data-chart="gate-default"><strong class="plot-caption">Default category axis</strong><div class="plot-view" role="img" aria-label="Top to bottom, C nine minutes, B five, A three.">C 9, B 5, A 3 minutes from top to bottom.</div></div>
<div class="book-plot" data-chart="gate-reverse"><strong class="plot-caption">Reversed category axis</strong><div class="plot-view" role="img" aria-label="Top to bottom, A three minutes, B five, C nine.">A 3, B 5, C 9 minutes from top to bottom.</div></div>
</div>

In a [horizontal bar chart](https://plotly.com/python/horizontal-bar-charts/), `orientation="h"` puts lengths on `x` and categories on `y`. By default these categories run from bottom to top. Reversing the [category axis](https://plotly.com/python/categorical-axes/) changes where the reader starts. It keeps each gate paired with its wait.

<details class="plot-recipe">
<summary>Plotly notebook · Compare the two views</summary>

In a VS Code notebook with Plotly installed as in {ref}`Lesson 24 <setup-24>`, display the figure before and after changing the axis.

```python
import plotly.graph_objects as go

# Use the same gate and wait pairs for both views.
bars = go.Bar(x=[3, 5, 9], y=["A", "B", "C"], orientation="h")
fig = go.Figure(bars)
fig.update_layout(xaxis_title="Wait (min)", yaxis_title="Gate")
fig.show()

# Put the first category at the top without changing the trace.
fig.update_yaxes(autorange="reversed")
fig.show()
```

The first figure puts gate C on top. The second puts A on top. In both figures gate B still has a five-minute wait.

</details>

(diagnose-an-unfamiliar-call)=
## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| A package imports in the terminal but fails in the notebook | The two sessions use different Python environments. | Run `import sys` and `print(sys.executable)` in both. Compare the paths. |
| `help` describes an integer when you wanted a function | Python evaluated a call before passing its result to `help`. | Compare `help(len)` with `help(len("abc"))`. |
| A notebook prints a widget description instead of a menu | The current environment cannot display notebook controls. | Check the VS Code Jupyter extension, selected kernel and installed version. Verify the function independently with a direct call. |
| A lookup fails after a menu change | The control passed a city name where the caller expects a code. | Compare the selected `.label` and `.value` with the keys the function accepts. |
| The display stays fixed after a click | A print statement ran once at setup. | Check whether the line that prints the result is inside the decorated function. Match its parameter name with the keyword in `@interact`. |
| An edit to a trial chart changes the original | Two names refer to the same figure. | Check `trial is original`. Review {ref}`aliases <l12-trace-a-method-call-through-an-alias>`, then compare the original trace and axis settings before and after the edit. |

## Practice and preparation

**Ungraded practice.** In HW6, follow `practice/lesson25.md`. Trace a selection in `practice/lesson25.ipynb` and evaluate the supplied suggestion in `practice/lesson25.py` without live AI.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW6 | Follow `lesson25.md` and complete `lesson25.py`. Check tied counts and the order of percentages on the chart. | Due before class at Lesson 28 |
| Check 6 | Review a CSV transformation and find an input that exposes a method’s default behavior. | Start of [Lesson 26](lesson26.ipynb) |

(l25-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-25">
<summary><strong>Can a weather request succeed with no temperature?</strong><span>Optional · Ungraded · 5 min</span></summary>

You’re building a weather display for Colorado Springs Airport.
The [National Weather Service (NWS)](https://www.weather.gov/documentation/services-web-api)
offers a **web API**. Your program sends a request to a URL called
an **endpoint**. The service sends back a response. Which part tells
you the request worked, and which part tells you what to display?

<figure class="lesson-flow">
<figcaption>From an airport code to a temperature reading</figcaption>
<ol>
<li><strong>Request</strong><span>Ask for the latest observation at station <code>KCOS</code>.</span></li>
<li><strong>Check the response</strong><span>HTTP status <code>200</code> means the request succeeded.</span></li>
<li><strong>Check the reading</strong><span>Find the timestamp, temperature value and units. A reading can be missing.</span></li>
</ol>
</figure>

**Optional live request in VS Code.** The
[Requests package](https://requests.readthedocs.io/en/latest/user/quickstart/)
provides `requests.get(url)` to fetch a response. The `User-Agent`
header identifies your program to NWS. A ten-second timeout limits
how long the call waits to connect or for more data to arrive.

The station sends **JSON**, text that can represent nested data.
First, `raise_for_status()` raises an exception for an HTTP error.
Then `response.json()` decodes this report into a dictionary.
The `properties` entry holds the observation.

If needed, run `python -m pip install requests` in your terminal.
Save this as `station.py` in a scratch folder and run `python station.py`.
For an offline experiment, go straight to the Live Code cell below.

```python
import requests

# Request one observation from the airport weather station.
url = "https://api.weather.gov/stations/KCOS/observations/latest"
headers = {"User-Agent": "station-observation-example/1.0"}
response = requests.get(url, headers=headers, timeout=10)

# Stop on an HTTP error before reading the data.
response.raise_for_status()
report = response.json()["properties"]
print(response.status_code, report["timestamp"])
print(report["temperature"])
```

Sample output from KCOS on December 29, 2026. Your result will vary.

```text
200 2026-12-29T15:54:00+00:00
{'unitCode': 'wmoUnit:degC', 'value': None, 'qualityControl': 'Z'}
```

The request succeeded at the HTTP level. The observation time is
15:54 UTC. Within `temperature`, the unit code identifies degrees
Celsius, but the value is missing. What should the display say?

**Try the saved reading in Live Code.** Keep just the temperature
value and its unit. Python’s [`json.loads`](https://docs.python.org/3.11/library/json.html#json.loads)
decodes JSON text you already have. JSON `null` becomes Python `None`.

```{code-cell} python
import json

# Decode just the temperature from the saved airport observation.
text = '{"unitCode": "wmoUnit:degC", "value": null}'
reading = json.loads(text)
value = reading["value"]

# Check for a missing reading before adding units.
if value is None:
    print("Temperature unavailable")
elif reading["unitCode"] == "wmoUnit:degC":
    print(value, "°C")
else:
    print("Check the temperature units")
```

Expected output

```text
Temperature unavailable
```

**Change only `null` to `0`.** What should the display show now?
Would `if not value:` make the same decision?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The display shows `0 °C`. Testing `if not value:` would mark both
`None` and `0` as unavailable. Use `is None` to preserve a reading
right at freezing.

</details>

**What if the source is a web page?** The same airport has an
[observation history](https://forecast.weather.gov/data/obhistory/KCOS.html)
in an HTML table. [`pandas.read_html`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.read_html.html)
reads HTML tables into a list of DataFrames. Check the units before
comparing sources. The default history page displays Fahrenheit.

</details>
