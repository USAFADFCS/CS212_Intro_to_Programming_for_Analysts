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

# Lesson 26 · Interactive analytical applications

**Complete Check 6 first.** Close the TeachBook for the check. Use the
provided Python quick reference.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Describe the separation between analytical logic and a user interface.
2. Integrate reusable analytical functions into an interactive application.
3. Implement user input/output and basic application state using an appropriate framework.
4. Validate user inputs and handle expected errors.
5. Evaluate whether an interactive interface adds value for the intended user and task.
:::

## Vocabulary and Python syntax

| Term | Meaning | Example |
|---|---|---|
| **User interface** | The part of a program a person sees and operates | A weather app lets you select a date and see that day’s temperature graph. |
| **Widget** | One control or display in an interface | An ipywidgets slider in a notebook lets you change the preview from 5 rows to 10 without editing the code. |
| **Label** | Text that tells a person what a choice or input means | A box labeled “Range (km)” tells you to enter a distance in kilometers. |
| **Value** | The setting the program reads | A dropdown menu can display “Colorado Springs” on screen while its `.value` gives Python the airport code `"COS"`. |
| **State** | The values describing the application at this moment | A map remembers the selected city and zoom level. Changing the zoom can leave the city unchanged. |
| **Event** | Something the interface notices | Clearing a checkbox changes its value from `True` to `False`. The widget can notify a function watching that setting. |
| **Callback** | A function another part of the program calls in response to an event | Connect your `redraw` function to a day selector. When you select Tuesday, the interface calls it to update the graph. |
| **Validation** | Checking whether a request follows the input rules | A form accepts whole numbers from 1 to 10. Entering `"3.5"` should prompt the user to enter a whole number. |
| **Empty result** | A valid request that selects no rows | A station accepts a search for Sunday. If the sensor was off all Sunday, the result has zero readings. |

### Keywords, functions and methods

| Expression | Example and effect |
|---|---|
| `for label, value in choices:` | With `choices = [("North", "N")]`, Python unpacks the pair into `label = "North"` and `value = "N"` before running the loop body. |
| `"km" in ["m", "km"]` | Returns `True` because `"km"` is one of the permitted units. |
| `if not text.isdecimal():` | `isdecimal()` requires at least one character and accepts only decimal digits. With `text = "3.5"`, the dot makes the test return `False`, so `not` sends Python into the branch. With `text = "3"`, Python skips it. |
| `widgets.Dropdown(options=pairs)` | With `import ipywidgets as widgets` and `pairs = [("East", "E"), ("West", "W")]`, this creates a menu. Choosing “West” sets its value to `"W"`. |
| `widgets.Checkbox(value=True)` | After `import ipywidgets as widgets`, this creates a checked box. Clearing it changes its `.value` to `False`. |
| `widgets.Text(value="3", description="Limit")` | After `import ipywidgets as widgets`, this creates a text box labeled “Limit” containing the string `"3"`. |
| `control.value` | If `control` is an ipywidgets text box displaying 12, its value is `"12"`. Convert the string to a number before doing arithmetic. |

Recall {ref}`how Lesson 9 passed a function to a test <l09-passing-a-function-and-calling-it>`.
With a callback, you pass a function to the interface. The interface
decides when to call it.

| Expression | Who calls the function and what happens |
|---|---|
| `return fig` | In a chart function, if `fig` is a Plotly figure, the caller receives that figure. The caller can check its data before displaying it. |
| `widgets.interactive_output(show, {"n": slider})` | After `import ipywidgets as widgets`, the key `"n"` connects the widget `slider` to the parameter `n` in `show(n)`. The library calls `show` at setup and on each change. At 5 it calls `show(n=5)` and captures the display in an output widget. |
| `box.observe(refresh, names="value")` | For an ipywidgets checkbox `box`, this registers your function `refresh(change)`. Toggling the box makes the widget call `refresh` with details of the change, including the new value. |
| `display(control)` | After `from IPython.display import display`, pass a notebook widget named `control` to show it. For example, a checkbox appears as a clickable box. |

See {ref}`how a chart gets both current settings <l26-connect-two-controls-in-vs-code>`
and {ref}`how a widget reports a change <l26-read-the-supplied-notebook-callback>`.

(setup-26)=
## Install ipywidgets

After Check 6, open a new terminal in VS Code with your course interpreter
selected. Install the notebook controls once in that environment.

```sh
python -m pip install ipywidgets==8.1.9
python -c "import ipywidgets; print(ipywidgets.__version__)"
```

Terminal output from the version check

```text
8.1.9
```

Use the {ref}`same notebook kernel <local-kernel-setup>`
as in {ref}`Lesson 24 <setup-24>` and restart it if it was running during installation.
Use a scratch notebook for the widget examples. The browser cells
run the Python calculations without needing a notebook control.

(l26-review-widgets)=
(let-someone-ask-the-next-question)=
## Choose inputs for an interactive figure

<figure class="lesson-fork">
<figcaption>What does the reader want to change?</figcaption>
<div>
<div><strong>Inspect the points already plotted</strong><span>Hover for details or zoom to check part of the chart.</span></div>
<div><strong>Request different observations</strong><span>Pass a new input to the analysis. A callback reads the request and updates the display.</span></div>
</div>
</figure>

Return to the simulated airfield survey from
{ref}`Lesson 24 <l24-customize-one-trace-with-graph-objects>`. The rooftop
sensor measured airborne particles per litre. Each entry below is
one measurement at the indicated hour.

| Morning | 08:00 | 09:00 | 10:00 |
|---|---:|---:|---:|
| This morning | 13 | 20 | 18 |
| Previous morning | 16 | 14 | 17 |

For a briefing on this morning alone, a labeled chart can show the
peak of 20 at 09:00. For two mornings the crew can compare the lines
in Lesson 24. Now imagine a researcher choosing days from a month of
recordings. Drawing every line at once makes an individual reading
hard to find. A dropdown lets the researcher choose a day without
editing the code.

Start with the two mornings above. What should happen to the 09:00
point when the researcher selects **Previous morning**? Follow the
request through four parts of the program.

<figure class="lesson-flow">
<figcaption>One click, four handoffs</figcaption>
<ol>
<li><strong>Interface</strong><span>Previous morning sends <code>"prior"</code>.</span></li>
<li><strong>Analysis</strong><span>Use that day’s ordered pairs of hours and readings.</span></li>
<li><strong>Chart</strong><span>Build a fresh figure with the pairs and current checkbox value.</span></li>
<li><strong>Display</strong><span>Show the new figure or a message for this request.</span></li>
</ol>
</figure>

The point at 09:00 moves from 20 to 14. The title should change too.
Keep the analysis independent of the interface. A test can call the
same function as the callback. If the returned rows are correct but
the title still says “This morning,” check the code that builds the
figure.

### Decide which inputs a person can choose

A dropdown constrains a choice to a short list of known values. A
checkbox fits a yes-or-no decision. A text box offers more freedom
and more ways to make a mistake. For each input, decide which mistakes
the control can prevent and which the program must handle.

A dropdown option may be a `(label, value)` pair. The user sees the
first item. The analysis receives the second. A loop can unpack those
pairs in the same order before you build the control.

| Label | Value |
|---|---|
| This morning | `"today"` |
| Previous morning | `"prior"` |

:::{admonition} Browser experiment A · Inspect control values
:class: experiment

Predict which value the dropdown would send for Previous morning.
Run the loop, then change only `"Previous morning"` to `"Yesterday"`.
Which part of the second line changes?
:::

```{code-cell} python
# Pair each label on screen with the code the program will use.
choices = [("This morning", "today"), ("Previous morning", "prior")]

# Unpack each pair to compare the label with its stored value.
for label, value in choices:
    print(label, "sends", value)
```

Expected output

```text
This morning sends today
Previous morning sends prior
```

On the second pass, Python assigns `"Previous morning"` to `label`
and `"prior"` to `value`. After the edit the second line reads
`Yesterday sends prior`. The archive can still look up `"prior"`.
Changing the second item to `"yesterday"` as well would ask for a
key the archive lacks.

### Rebuild the choices from the original data

Suppose the researcher also wants to select one hour. A day change
can make that hour unavailable. Rebuild the hour choices from the
original archive and use `in` to check the current selection before
trying to display a reading.

Try a shorter test archive in which yesterday’s logger missed a
reading. The researcher starts with 09:00 selected.

| Day code | Available hours |
|---|---|
| `"today"` | 8, 9, 10 |
| `"prior"` | 8, 10 |
| `"offline"` | None |

:::{admonition} Browser experiment B · Keep a valid selection
:class: experiment

The loop checks today, the previous morning, an offline day and
today again. Predict which checks for hour 9 will succeed.
:::

```{code-cell} python
# Store the available hours separately for each day.
hours = {"today": [8, 9, 10], "prior": [8, 10], "offline": []}

# Check whether the 09:00 choice is still valid.
for day in ["today", "prior", "offline", "today"]:
    # Look up the choices again each time the day changes.
    available = hours[day]
    print(day, available, 9 in available)
```

Expected output

```text
today [8, 9, 10] True
prior [8, 10] False
offline [] False
today [8, 9, 10] True
```

`hours["prior"]` gives `[8, 10]`, so `9 in available` is false.
The previous day offers 08:00 and 10:00. Ask the researcher to pick
one or follow the application’s rule for choosing a replacement. On the offline day there are
no choices, so clear the selection. Taking `available[0]` would raise
`IndexError`.

The loop always tests `9`. It does not change the selected hour.
Suppose the researcher switches to 08:00 when yesterday’s 09:00
reading is unavailable. When the researcher returns to today, the
application needs to check the current choice, 08:00, against
today’s hours.

In `hours`, change the list for `"prior"` to `[8, 9, 10]`. The second check now gives
`True`. The last check succeeds in both versions because each lookup
starts from the complete archive. A list of available options and the
user’s current choice are two separate pieces of state.

(l26-widget-callback)=
### Replay a request without a notebook

**Test all three outcomes before connecting the controls.** The next
cell includes both complete mornings from Lesson 24. The function
`readings(day)` checks the day code and returns every hour and reading
for that day as a list of pairs. Because it takes a string, a test can send an unknown
code even if the dropdown prevents a user from choosing one.

<figure class="lesson-fork">
<figcaption>Does the archive contain this day code?</figcaption>
<div>
<div><strong>Yes · Return its list</strong><span>A complete morning gives pairs. The offline day is on file but has an empty list.</span></div>
<div><strong>No · Raise <code>ValueError</code></strong><span>The caller catches the error inside the loop so it can try the next request.</span></div>
</div>
</figure>

Review {ref}`Lesson 7 on reporting invalid input <l07-raise-an-exception-when-a-value-breaks-a-rule>` if a missing key and an empty list sound alike.

| Day code | Recorded pairs |
|---|---|
| `"today"` | (8, 13), (9, 20), (10, 18) |
| `"prior"` | (8, 16), (9, 14), (10, 17) |
| `"offline"` | No observations |

:::{admonition} Browser experiment C · Valid, empty, invalid, restored
:class: experiment

Predict what the loop will print for `"offline"` and `"?"`. Run it,
then replace the first `"today"` in the `for day` line with `"prior"`.
Compare the 09:00 readings in the first and last lines of output.
:::

```{code-cell} python
def readings(day):
    # Keep each hour paired with its measurement.
    archive = {
        "today": [(8, 13), (9, 20), (10, 18)],
        "prior": [(8, 16), (9, 14), (10, 17)],
        "offline": [],
    }

    # Reject unknown days. A known day can have an empty list.
    if day not in archive:
        raise ValueError("Unknown day")
    return archive[day]

# After an empty or invalid selection, try a valid one again.
for day in ["today", "offline", "?", "today"]:
    try:
        print(readings(day))
    # Report the bad request so the next selection can still run.
    except ValueError as error:
        print(error)
```

Expected output

```text
[(8, 13), (9, 20), (10, 18)]
[]
Unknown day
[(8, 13), (9, 20), (10, 18)]
```

The key `"offline"` exists, so `return archive[day]` gives an empty
list. The key `"?"` is missing, so `readings` raises `ValueError`.
Because the `try` and `except` are **inside** the loop, the caller
can print `Unknown day` and still handle the fourth request.
Switching the first request to `"prior"` changes its middle pair to
`(9, 14)`. The final request still has `(9, 20)`.

## Update the display when an input changes

### Make the figure depend on ordinary arguments

Start from {ref}`Lesson 24’s chart function <l24-return-a-figure-the-caller-can-inspect>`.
The earlier function always connected the points and used a fixed
title. Two new parameters let the caller control those choices.

| Argument | Initial input | What it controls |
|---|---|---|
| `hours` | `[8, 9, 10]` | Horizontal positions |
| `values` | `[13, 20, 18]` | Vertical positions |
| `title` | `"This morning"` | Heading above the plot |
| `connect` | `True` | Whether to draw a line through the points |

`px.line(..., markers=True)` starts in `"lines+markers"` mode.
When `connect` is false, `if not connect:` runs the update that
sets the trace’s drawing mode to `"markers"` alone.

Start a VS Code scratch notebook for this chart and its controls.
Keep it open so the callback and widgets can use the same `trend`
function. Which values can change if you change only `connect`?

```python
import plotly.express as px

def trend(hours, values, title, connect):
    # Build a new figure from the hours and their readings.
    fig = px.line(
        x=hours, y=values, markers=True, title=title,
        labels={"x": "Hour", "y": "Particles per litre"},
    )

    # Keep the same data when switching to points alone.
    if not connect:
        fig.update_traces(mode="markers")

    # Use the same scales across selections so heights are comparable.
    fig.update_xaxes(dtick=1)
    fig.update_yaxes(range=[0, 25])
    return fig

# Try the chart function before connecting any controls.
chart = trend([8, 9, 10], [13, 20, 18], "This morning", True)

# Check the drawing mode and values before showing the plot.
print(chart.data[0].mode, chart.data[0].y.tolist())
chart.show()
```

Notebook output

```text
lines+markers [13, 20, 18]
```

<div class="book-plot" data-chart="today-line"><div class="plot-view" aria-label="This morning. Three connected readings of 13, 20 and 18 particles per litre at 08:00, 09:00 and 10:00.">This morning · (8, 13), (9, 20), (10, 18) with a connecting line</div></div>

In `chart = trend(...)`, change the last argument to `False` and rerun the notebook cell.

```text
markers [13, 20, 18]
```

The mode changes from `lines+markers` to `markers`. The same three
heights remain in `chart.data[0].y` because `connect` controls only
how the trace is drawn. The isolated markers make it clear the sensor
took just three readings.

`dtick=1` spaces hour marks one hour apart. The shared vertical range
keeps the two mornings comparable. It fits this small archive. If a
future reading could exceed 25, check the range before reusing it or
you could hide the very point the researcher needs to see.

(l26-connect-two-controls-in-vs-code)=
### Connect two controls in VS Code

Write `show(day, connect)` in the same notebook. Test it first with
ordinary Python arguments so you can check the chart before adding
controls. The dictionary `names` translates a day code into a chart
title. Keep the `try` block around `readings(day)` alone so a plotting
error cannot be mistaken for an unknown day.

| What happened? | Action in `show` |
| --- | --- |
| Lookup raised `ValueError` | Print the error and return early. |
| `if not pairs:` is true | Print the no-readings message and return early. |
| Pairs are available | Two comprehensions read them in the same order, one for hours and one for values. Draw the chart. |

| Call | Archive entry | Line requested? |
|---|---|---|
| `show("prior", False)` | (8, 16), (9, 14), (10, 17) on file | No |
| `show("offline", False)` | Known day with no readings | No |
| `show("?", False)` | No such day code | No |

Which calls reach the chart function? The cell includes `readings`
from experiment C because Live Code and your VS Code notebook have
separate Python sessions.

```python
def readings(day):
    # Keep each hour paired with its measurement.
    archive = {
        "today": [(8, 13), (9, 20), (10, 18)],
        "prior": [(8, 16), (9, 14), (10, 17)],
        "offline": [],
    }

    # Reject unknown days. A known day can have an empty list.
    if day not in archive:
        raise ValueError("Unknown day")
    return archive[day]

# Translate stored day codes into readable chart titles.
names = {
    "today": "This morning",
    "prior": "Previous morning",
    "offline": "Offline day",
}

def show(day, connect):
    # Handle an unknown day before trying to plot any data.
    try:
        pairs = readings(day)
    except ValueError as error:
        print(error)
        return

    # A valid choice can have no data.
    if not pairs:
        print("No readings for this selection")
        return

    # Split the pairs into coordinates without changing their order.
    hours = [hour for hour, value in pairs]
    values = [value for hour, value in pairs]
    chart = trend(hours, values, names[day], connect)
    chart.show()

# Exercise the callback directly with three different requests.
show("prior", False)
show("offline", False)
show("?", False)
```

Notebook output

<div class="book-plot" data-chart="prior-points"><div class="plot-view" aria-label="Previous morning. Three unconnected readings of 16, 14 and 17 particles per litre at 08:00, 09:00 and 10:00.">Previous morning · (8, 16), (9, 14), (10, 17) with no connecting line</div></div>

```text
No readings for this selection
Unknown day
```

For `show("prior", False)`, the two comprehensions turn `(9, 14)`
into the second entry of each list. The chart places 14 at 09:00
and uses `names["prior"]` for the title. The `"offline"` call reaches
`if not pairs:` because an empty list is false. The `"?"` call reaches
`except`. Both return before the chart function runs. The cell keeps
all three outputs visible for comparison.

**Connect the widgets.** The callback `show(day, connect)` decides
what to display. The final `.show()` in its body is a method on the
returned Plotly figure. It draws that figure. The dictionary `names`
stores code first, label second. The list comprehension reverses
each pair for the dropdown, starting with `("This morning", "today")`.
`interactive_output` takes a function and a dictionary. Its keys
name the function parameters. Its values are the widget objects.

| Parameter of `show` | Widget | Initial value |
|---|---|---|
| `day` | `morning` dropdown | `"today"` |
| `connect` | `line` checkbox | `True` |

At setup, `interactive_output` reads each widget’s `.value` and calls
`show(day="today", connect=True)`. Clearing the checkbox triggers
`show(day="today", connect=False)`. Even though only one setting
changed, the callback receives **both** current settings. The output
widget `result` replaces the previous chart with whatever `show`
displays. Run this cell in the same scratch notebook.

```python
import ipywidgets as widgets
from IPython.display import display

# Put the visible label first in every dropdown option.
choices = [(label, code) for code, label in names.items()]
morning = widgets.Dropdown(options=choices, description="Morning")
line = widgets.Checkbox(value=True, description="Connect readings")

# The dictionary keys must match the callback parameters.
controls = {"day": morning, "connect": line}

# Let ipywidgets call show at setup and after either value changes.
result = widgets.interactive_output(show, controls)

# Place both controls and the output area in the notebook.
display(morning, line, result)
```

**Initial notebook display.** The dropdown shows **This morning**.
The **Connect readings** checkbox is checked. Beneath them the
chart matches the first `trend` plot above, with a line through
`(8, 13)`, `(9, 20)` and `(10, 18)`. Follow the actions in order.

| Action | Arguments received by `show` | What to check |
|---|---|---|
| Open the controls | `("today", True)` | The line connects 13, 20 and 18. |
| Clear the checkbox | `("today", False)` | Only the connecting line disappears. |
| Select Previous morning | `("prior", False)` | The title changes and 9 a.m. now shows 14. |
| Select Offline day | `("offline", False)` | The message replaces the entire chart. |
| Restore This morning | `("today", False)` | The three points return without lines. |
| Check the box | `("today", True)` | The first chart returns. |

Pause after selecting **Previous morning**, with the box still clear.
Inspect both values in another cell of that notebook.

```python
# Inspect the values sent to the callback.
print(morning.value, line.value)
```

Notebook output after selecting Previous morning with the box cleared

```text
prior False
```

If the control values are correct, call `show("prior", False)` directly.

<figure class="lesson-fork">
<figcaption>Does the direct call show the expected result?</figcaption>
<div>
<div><strong>Yes, but the widget is wrong</strong><span>Check that <code>day</code> maps to <code>morning</code> and <code>connect</code> maps to <code>line</code>. Rerun the setup if you redefined <code>show</code>.</span></div>
<div><strong>No, both are wrong</strong><span>Check for <code>(9, 14)</code> in <code>readings("prior")</code>. If the pair is there, trace it through <code>show</code> and <code>trend</code>.</span></div>
</div>
</figure>

For a side-by-side comparison of two mornings, keep both series
visible as in Lesson 24. For exploring an archive, use the selector
and keep the scale fixed across clicks. A researcher can then tell
whether a point moved because the reading changed.

[ipywidgets · Controlling the layout of interact](https://ipywidgets.readthedocs.io/en/stable/examples/Using%20Interact.html)

### Predict the effect of one control change

The researcher wants to compare mornings using only readings up to
a chosen hour. In this Live Code cell, three variables stand in for the controls.
`through` is the last hour to include. The expression `hour <= through`
keeps a reading taken exactly at that hour.

| Hour | Today | Prior |
|---:|---:|---:|
| 8 | 13 | 16 |
| 9 | 20 | 14 |
| 10 | 18 | 17 |

Use only the two complete mornings and a cutoff of 9 or 10. Each
request includes at least two readings, so `max(values)` has data.
`for hour, value in archive[day]` unpacks each pair. The comprehension
keeps values through the cutoff.

| Through | Points | Line on | Line off |
| --- | --- | --- | --- |
| 09:00 | 2 | 1 segment | 0 |
| 10:00 | 3 | 2 segments | 0 |

Read `points - 1 if connect else 0` as a
{ref}`conditional expression <l04-conditional>`. Python tests `connect` first.
If it is true, three points need two segments, one from 8 to 9 and
one from 9 to 10. If it is false, the result is zero for either cutoff.

```{code-cell} python
# Keep the complete measurements available for the next request.
archive = {
    "today": [(8, 13), (9, 20), (10, 18)],
    "prior": [(8, 16), (9, 14), (10, 17)],
}

# These settings stand in for user choices.
day = "today"
through = 10
connect = True

# Select the points before counting the line segments.
values = [value for hour, value in archive[day] if hour <= through]
points = len(values)
peak = max(values)
# Each connection joins a pair of adjacent points.
segments = points - 1 if connect else 0

# Inspect what would appear on the chart.
print("Points", points)
print("Peak", peak)
print("Segments", segments)
```

Expected output

```text
Points 3
Peak 20
Segments 2
```

The starting request shows all three readings. The peak is 20 and
two segments join the three markers. In the activity below, each change
builds on the last. Predict which result will change and find the line
of Python that calculates it.

<div id="rooftop-controls" class="predict-change" data-context="Rooftop" role="group" aria-label="Predict which result changes in the rooftop chart">
<div class="predict-source">
<strong data-question>Which number changes on the chart?</strong>
<table data-inputs aria-label="Rooftop display settings">
<thead><tr><th scope="col">Setting</th><th scope="col">Value</th></tr></thead>
<tbody>
<tr><th scope="row">day</th><td>today</td></tr>
<tr><th scope="row">through</th><td>10</td></tr>
<tr><th scope="row">connect</th><td>True</td></tr>
</tbody>
</table>
<table data-measures aria-label="Initial chart results">
<thead><tr><th scope="col">Result</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>points</code></th><td><code>len(values)</code></td><td>3</td></tr>
<tr><th scope="row"><code>peak</code></th><td><code>max(values)</code></td><td>20</td></tr>
<tr><th scope="row"><code>segments</code></th><td><code>points - 1 if connect else 0</code></td><td>2</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="connect" data-column="Value" data-value="False" data-after="3 20 0">
<strong>Clear the checkbox to turn off the line.</strong>
<span>The three readings stay in view. With <code>connect</code> false, the segment count falls from 2 to 0. The peak remains 20.</span>
</li>
<li data-row="through" data-column="Value" data-value="9" data-after="2 20 0">
<strong>Move the last included hour from 10 to 9.</strong>
<span>The 10:00 reading of 18 drops out, leaving 2 points. The peak of 20 at 09:00 still qualifies, and the line is still off.</span>
</li>
<li data-row="day" data-column="Value" data-value="prior" data-after="2 16 0">
<strong>Switch from this morning to the previous morning.</strong>
<span>The two visible readings are now 16 and 14. The peak falls to 16. The reading of 17 at 10:00 is outside the selected hours.</span>
</li>
<li data-row="connect" data-column="Value" data-value="True" data-after="2 16 1">
<strong>Check the box to reconnect the readings.</strong>
<span>One segment joins the two visible points. The count rises from 0 to 1 because the cutoff still excludes the third reading.</span>
</li>
</ol>
</div>
</div>

**Check it in code.** To reproduce the last step, run the cell with
`day = "prior"`, `through = 9` and `connect = True`. You should see
two points, a peak of 16 and one segment. Now change only `through`
to `10`. Why do all three numbers change?

Including the 10:00 reading of 17 gives three points, a peak of 17
and two segments. A callback needs to recompute every result that
depends on the current settings.

### Transfer the decisions to airport and hour choices

**HW6 practice.** Open `practice/lesson26.md`. A travel coordinator
chooses an airport, then a local support hour. Choosing an airport
determines which hours are available, just as choosing a morning
determined the available sensor times in experiment B.

| Airport in the practice sample | Hours in source order |
|---|---|
| Colorado Springs (COS) | `[12, 8, 12]` |
| Denver (DEN) | `[12]` |

The display label “Denver” can send the code `"DEN"`. A dropdown
prevents most typing errors. A function called from a test or another
program can still receive an unsupported input. Read its contract before
deciding what to accept.

<p class="l01-practice"><strong>Try P26.1</strong> · In <code>practice/lesson26.md</code>, validate an airport choice.</p>

Here the word **event** has two meanings. A scheduled arrival or
departure is an airport event. Changing the dropdown is a widget
event. At COS, two airport events share the noon support hour, so
`[12, 8, 12]` gives the dropdown just two choices. A set removes
repeats and makes no promise about display order.
Review {ref}`distinct values in Lesson 4 <l04-set-membership-and-duplicates>`
and {ref}`returning an ordered result in Lesson 14 <l14-keep-the-original-order-or-sort-in-place>`.

<p class="l01-practice"><strong>Try P26.2</strong> · In <code>practice/lesson26.md</code>, find the hours available for one airport.</p>

Start with 08:00 selected at COS, then change the airport to DEN.
Only 12:00 remains available. Read the practice rule for what happens
to the selection on the way back to COS. Distinguish the hour the
user chose at the start from the one currently selected.

<p class="l01-practice"><strong>Try P26.3</strong> · In <code>practice/lesson26.md</code>, decide what happens to a selected hour after the airport changes.</p>

(l26-read-the-supplied-notebook-callback)=
### Read the supplied notebook callback

A callback can update several outputs at once. Instead of selecting
one hour, a coordinator wants to compare **all qualifying hours** at
one airport. A minimum
number of scheduled events lets the coordinator set aside hours with
very few observations. Open `flight_app.ipynb` in HW6.

| Control | What it selects |
| --- | --- |
| Airport | The location to inspect |
| Direction | **All**, **Arrival** or **Departure** |
| Minimum | How many scheduled events an hour needs |

Read this fragment in `flight_app.ipynb` alongside the function
`refresh` and the airport dropdown, `airport`.
The call to `observe` registers `refresh` for changes to the dropdown’s
`"value"` attribute. When the coordinator chooses another airport,
the widget passes a description of that change to `refresh`. The
default in `def refresh(change=None)` also lets the notebook call
the function with no argument to draw the first report.

```python
# Ask the widget to call refresh when the selected airport changes.
airport.observe(refresh, names="value")

# Draw once before the first change.
refresh()
```

| Line | Visible result |
|---|---|
| `airport.observe(refresh, names="value")` | None yet. The control now knows which function to call later. |
| `refresh()` | The first report or status message appears immediately. |

`interactive_output` calls its function at setup. Here `observe`
waits for a change. Without the explicit `refresh()`, the display could stay blank until
the first change. The notebook also registers `refresh` on the
direction and minimum controls. The minimum box sets
`continuous_update=False`. Type a complete number and press Enter
so the callback receives the new text.

<figure class="lesson-fork">
<figcaption>What information disappears during conversion?</figcaption>
<div>
<div><strong>Text box · <code>"002"</code> or <code>"2"</code></strong><span>Both pass <code>.isdecimal()</code>. You can still check spelling and digit count.</span></div>
<div><strong>Integer · <code>2</code></strong><span>Both inputs become the same number. The original width is gone.</span></div>
</div>
</figure>

The string `"0"` passes `.isdecimal()`, yet zero is an invalid
minimum for this report. Decimal digits from other writing systems
can also pass. Check the assignment’s rules for both the spelling
and the value. Revisit
{ref}`Lesson 7’s conversion example <l07-what-does-a-successful-conversion-prove>`.

<figure class="lesson-flow">
<figcaption>Follow <code>refresh</code> in order</figcaption>
<ol>
<li><strong>Clear</strong><span>Remove the old output, even if the next request fails.</span></li>
<li><strong>Prepare</strong><span><code>for_direction</code> builds the selected view. Send that table, airport and minimum to <code>update_panel</code>.</span></li>
<li><strong>Display</strong><span>Show the error or the new message and table. An empty table has no bars.</span></li>
</ol>
</figure>

The notebook reads the widgets. A test can pass the same table,
airport code and minimum text directly to `update_panel`. If the
notebook reports a problem with the minimum, check the direct call
as well. The notebook catches a `ValueError` from either preparation
step, so the message alone cannot tell you which call failed.

(apply-it-to-the-flight-report)=
### Keep the data, labels and highlights in sync

When a coordinator switches from arrivals to departures, the table,
title, chart and {ref}`Lesson 25’s check for tied peaks <l25-test-a-recommendation-before-adopting-it>`
must all use the new selection. Updating only the bars could leave a
peak from the previous direction highlighted.

Use this invented hour to trace a direction change. The minimum
stays fixed while the number of scheduled events in view changes.

| Support hour | Arrivals | Departures | Minimum |
|---|---:|---:|---:|
| 08:00 | 6 | 5 | 10 |

Predict which views retain 08:00. Apply the minimum to the number
of scheduled events in the selected view.

<figure class="lesson-flow">
<figcaption>Trace 08:00 with All selected</figcaption>
<ol>
<li><strong>Combine first</strong><span>The supplied helper adds 6 arrivals and 5 departures.</span></li>
<li><strong>Apply the minimum</strong><span>11 scheduled events meet the minimum of 10.</span></li>
<li><strong>Keep 08:00</strong><span>The combined view includes this hour.</span></li>
</ol>
</figure>

Only **All** retains 08:00. With **Arrival** selected, the callback
compares 6 with 10. With **Departure**, it compares 5 with 10.
Filtering those two rows separately before combining them would
erase an hour that qualifies with 11 events in the combined view.

After saving the Lesson 24–26 functions, run the preview from the top.

| Preview in order | What to check |
| --- | --- |
| 1. COS · **All** · `16`. Press Enter. | Pick one hour. Compare its row with its bar. |
| 2. **Arrival** → **Departure** → **All** | An hour can disappear in one direction. First and last views should agree. |
| 3. Try `9999`, then `0`. | Valid but empty, then invalid. Clear old bars in both cases. |
| 4. Restore `16`. | Check the rows, peaks and message together. Removing a high bar can move the peak without changing the source. |

(diagnose-a-notebook-interface)=
## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| A widget prints as text | The current session cannot display notebook controls. | Run the two-control example in a VS Code notebook with the Jupyter extension and course kernel. Look for a dropdown and checkbox. |
| Nothing appears until the first click | The setup registers an observer but never calls `refresh()`. | Restart and run all cells without touching a control. Call `refresh()` once and check whether the figure appears. |
| A label still describes the previous choice | The callback updated the data but reused an old title. | Switch airports and back. Compare the current control value with the title and bars after each change. |
| One action produces duplicate output | A setup cell attached several observers to one control. | Restart the kernel, run the cells once in order and try one change. |
| A saved edit has no effect | The kernel still holds an earlier import. | Save the module, restart the kernel and run all cells. Compare a direct call with the displayed result. |

## Assignments and submission

In HW6, the practice script manages an airport and its available hours.
The graded script handles an airport and a **minimum count**. The supplied
notebook owns the direction selector. Read the matching instructions
before editing each script.

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Ungraded practice | `practice/lesson26.md` and `practice/lesson26.py` | `python check.py --practice 26` |
| Homework | `lesson26.md` and `lesson26.py` | `python check.py --lesson 26` |

Save changes to `lesson26.py`. In `flight_app.ipynb`, restart the kernel
and use **Run All** to preview your functions. Leave the supplied
notebook unchanged. Its final section previews Lesson 27 and can wait.
Record assistance in `DOCUMENTATION.md` or write `None` for this lesson
if you worked without help.

Commit and push your homework. **HW6 is due before class at Lesson 28.**

**Next lesson** · [Responsible AI in software development](lesson27.ipynb)
asks how to check an AI suggestion about a report. When a control
changes, the bars can change while the displayed total stays the same.
You’ll predict the result from the input rows and use an independent
test to decide whether the suggestion fits the evidence.

(l26-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-26">
<summary><strong>When should the notebook recalculate?</strong><span>Optional · Ungraded · 4 min</span></summary>

Suppose a full airfield report takes 30 seconds to build. You want
to change both the morning and the hour. An automatic callback would
build an intermediate report you never meant to request.

`interact_manual` creates a **Run Interact** button. Each list
supplies choices for a dropdown named after a function parameter.
Pressing the button calls the function with both current selections.

**In VS Code** · Run this cell in a
{ref}`scratch notebook with ipywidgets <setup-26>`. The small report
uses the same particle readings as the airfield chart and runs immediately
when requested.

```python
import ipywidgets as widgets

# Look up a reading by day and then by hour.
survey = {
    "today": {8: 13, 9: 20, 10: 18},
    "prior": {8: 16, 9: 14, 10: 17},
}

def report(day, hour):
    # Use the two settings passed in by the controls.
    print(day, hour, survey[day][hour], "particles per litre")

# Wait for a button click before running the report.
panel = widgets.interact_manual(
    report, day=["today", "prior"], hour=[8, 9, 10]
)
```

In `survey[day][hour]`, the first lookup selects a morning’s
dictionary and the second selects a reading. For example,
`survey["prior"][9]` gives 14. **Predict** which reading stays visible
while you change both controls before pressing the button again.

| Action | Output below the button |
|---|---|
| Run the cell. | No report yet. |
| Press **Run Interact**. | `today 8 13 particles per litre` |
| Choose `prior` and hour `9`. | `today 8 13 particles per litre` |
| Press **Run Interact** again. | `prior 9 14 particles per litre` |

The controls show your **next request**. The printed day and hour
identify the **last completed report**. Include them so a reader can
tell when the two differ.

**Try it.** Change only `interact_manual` to `interact` and rerun the
cell. Choose `prior` and then hour `9`. Which extra report appears?

<details class="beyond-answer">
<summary>Check your prediction</summary>

`interact` runs at setup and after each change. The reading goes
from 13 to **16** to 14. The extra report is for the previous morning
at 08:00. With the button, you can skip that intermediate calculation.

</details>

[ipywidgets · Running a function on demand](https://ipywidgets.readthedocs.io/en/stable/examples/Using%20Interact.html#interact-manual)

</details>
