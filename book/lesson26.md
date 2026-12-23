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
| **User interface** | The part of a program a person sees and operates | A notebook with controls and a chart |
| **Widget** | One control or display in the interface | A checkbox or a box that displays a result |
| **Label** | Text that tells the user what a choice means | A dropdown displays the label *Group A*. |
| **Value** | The setting passed to the program | Selecting “Group A” sends the string `"A"`. |
| **State** | The values that describe the application at this moment | The user selected group A and checked the box. |
| **Event** | Something the interface notices | Someone clears the checkbox. |
| **Callback** | A function another part of the program calls in response to an event | A change to the checkbox triggers a new chart. |
| **Validation** | Checking whether a request follows the input rules | Reject an unknown group code. |
| **Empty result** | A valid request that selects no rows | The chosen group exists but contains no records yet. |

### Keywords, functions and methods

The `ipywidgets` package provides notebook controls. In this reference,
`widgets` is the short name from `import ipywidgets as widgets`.
A **dropdown** offers a list of choices. A **checkbox** supplies
`True` or `False`. A **text box** supplies a string, even if someone
enters digits. Read the current setting through the widget’s `.value`
attribute.

- `choices` holds pairs such as `("All hours", "A")`. The user sees the label and the program receives the value.
- `available` lists the permitted values. The string `text` holds what the user typed.
- `control` is one widget. The dictionary `controls` maps each callback parameter name to its widget.

| Expression | How to read it |
|---|---|
| `for label, value in choices:` | Unpack each pair into a name to display and a value to use. |
| `"A" in available` | Test whether the available choices include `"A"`. |
| `if not text.isdecimal():` | Take this branch if the string is empty or contains anything other than decimal digits. |
| `widgets.Dropdown(options=choices)` | Create a dropdown. The keyword argument `options` supplies its choices. |
| `widgets.Checkbox(value=True)` | Create a checkbox that starts checked. |
| `widgets.Text(value="3", description="Limit")` | Set the initial text to `"3"` and the label to “Limit.” |
| `control.value` | Read the current setting without calling a method. |

Recall {ref}`how Lesson 9 passed a function to a test <l09-passing-a-function-and-calling-it>`.
Writing `refresh` hands over the function itself. Writing `refresh()`
calls the function immediately. Notebook controls use this distinction
to run a callback whenever a value changes.

| Expression | Who calls the function and what happens |
|---|---|
| `return fig` | A chart function gives its caller a figure to check or show. |
| `widgets.interactive_output(show, controls)` | The library calls `show` at setup and on each change, passing current control values by parameter name. An output widget captures the display. |
| `control.observe(refresh, names="value")` | Register `refresh` to receive a description of each change to this control’s value. |
| `display(control)` | Ask the notebook to show the control. |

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
## Let someone ask the next question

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

For a briefing on this morning alone, the peak is 20 at 09:00.
A researcher checking the same hour on other mornings needs a way
to select a day. What should happen to the point at 09:00 when the
researcher selects **Previous morning**? Follow the request through
four parts of the program.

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

Predict which value reaches the function when a person chooses Previous
morning. Then change just that label to `"Yesterday"`.
:::

```{code-cell} python
choices = [("This morning", "today"), ("Previous morning", "prior")]
for label, value in choices:
    print(label, "sends", value)
```

Expected output

```text
This morning sends today
Previous morning sends prior
```

Each pass through the loop unpacks one pair. The second label can
change to `"Yesterday"` while `value` stays `"prior"`. The new line
reads `Yesterday sends prior`. A lookup keyed by `"prior"` still
works. Changing the code to `"Yesterday"` as well would break it.

### Rebuild the choices from the original data

A selection is valid only if it belongs to the **current** list of
options. After a day change, rebuild the hour choices from the
original archive and use `in` to check the selected hour.

Try a shorter test archive in which yesterday’s logger missed a
reading. The researcher starts with 09:00 selected.

| Day code | Available hours |
|---|---|
| `"today"` | 8, 9, 10 |
| `"prior"` | 8, 10 |
| `"offline"` | None |

:::{admonition} Browser experiment B · Keep a valid selection
:class: experiment

For this short archive, predict when the selected hour 9 will be
available. Include a morning when the sensor was offline.
:::

```{code-cell} python
hours = {"today": [8, 9, 10], "prior": [8, 10], "offline": []}
for day in ["today", "prior", "offline", "today"]:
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
The previous day offers two other choices. The offline day offers
none. Taking `available[0]` without checking for an empty list
would raise `IndexError`.

Change the previous day to `[8, 9, 10]`. The second check now gives
`True`. The last check succeeds in both versions because each lookup
starts from the complete archive. A list of available options and the
user’s current choice are two separate pieces of state.

(l26-widget-callback)=
### Replay a request without a notebook

**Test all three outcomes before wiring the controls.** Restore both
complete mornings from Lesson 24. `readings(day)` checks the keys
using `day not in archive` and returns `(hour, particles per litre)` pairs.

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

Predict what the loop will print for `"offline"` and `"?"`. Then
replace the first `"today"` in the loop with `"prior"` and track
the value at hour 9.
:::

```{code-cell} python
def readings(day):
    archive = {
        "today": [(8, 13), (9, 20), (10, 18)],
        "prior": [(8, 16), (9, 14), (10, 17)],
        "offline": [],
    }
    if day not in archive:
        raise ValueError("Unknown day")
    return archive[day]

for day in ["today", "offline", "?", "today"]:
    try:
        print(readings(day))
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

The key `"offline"` exists. Its empty list reports a genuine absence
of observations. The key `"?"` is missing. The function raises an
exception and the caller decides how to report it. The next request
starts over. Switching the first request to `"prior"` changes the
middle pair to `(9, 14)`. The final request still has `(9, 20)`.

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

In a VS Code scratch notebook, copy the `readings` function from
experiment C and run that definition first. The browser and VS Code
have separate Python sessions. Then run this cell. Predict which
values can change if you change only `connect`.

```python
import plotly.express as px

def trend(hours, values, title, connect):
    fig = px.line(
        x=hours, y=values, markers=True, title=title,
        labels={"x": "Hour", "y": "Particles per litre"},
    )
    if not connect:
        fig.update_traces(mode="markers")
    fig.update_xaxes(dtick=1)
    fig.update_yaxes(range=[0, 25])
    return fig

chart = trend([8, 9, 10], [13, 20, 18], "This morning", True)
print(chart.data[0].mode, chart.data[0].y.tolist())
chart.show()
```

Notebook output

```text
lines+markers [13, 20, 18]
```

<div class="book-plot" data-chart="today-line"><div class="plot-view" aria-label="This morning. Three connected readings of 13, 20 and 18 particles per litre at 08:00, 09:00 and 10:00.">This morning · (8, 13), (9, 20), (10, 18) with a connecting line</div></div>

Now change just the last argument to `False` and rerun.

```text
markers [13, 20, 18]
```

Only the line disappears. Its segments helped compare consecutive
hours. The markers alone emphasize that the sensor took three readings.

`dtick=1` spaces hour marks one hour apart. The shared vertical range
keeps the two mornings comparable. It fits this small archive. If a
future reading could exceed 25, check the range before reusing it or
you could hide the very point the researcher needs to see.

(l26-connect-two-controls-in-vs-code)=
### Connect two controls in VS Code

Write the callback in the same notebook and call it with ordinary
Python arguments first. Keep the `try` block around the lookup alone.
A plotting error should never be reported as an unknown day.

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

Which calls reach the chart function?

```python
names = {
    "today": "This morning",
    "prior": "Previous morning",
    "offline": "Offline day",
}

def show(day, connect):
    try:
        pairs = readings(day)
    except ValueError as error:
        print(error)
        return
    if not pairs:
        print("No readings for this selection")
        return
    hours = [hour for hour, value in pairs]
    values = [value for hour, value in pairs]
    trend(hours, values, names[day], connect).show()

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

Only the first call draws a chart. The 09:00 point is now at 14.
The next two calls print one message each. The three direct calls
leave their outputs in this cell for comparison.

**Connect the widgets.** The dictionary `names` stores code first,
label second. The list comprehension reverses each pair for the
dropdown, starting with `("This morning", "today")`.
`interactive_output` takes a function and a dictionary. Its keys
name the function parameters. Its values are the widget objects.

| Parameter of `show` | Widget | Initial value |
|---|---|---|
| `day` | `morning` dropdown | `"today"` |
| `connect` | `line` checkbox | `True` |

The library reads each widget’s `.value` and calls `show` once at
setup. Each later change replaces just the contents of the output
widget, using **both** current values. Run this cell in the same
scratch notebook.

```python
import ipywidgets as widgets
from IPython.display import display

choices = [(label, code) for code, label in names.items()]
morning = widgets.Dropdown(options=choices, description="Morning")
line = widgets.Checkbox(value=True, description="Connect readings")
result = widgets.interactive_output(show, {"day": morning, "connect": line})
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
| Restore This morning and check the box | `("today", True)` | The first chart returns. |

Pause after the third row and inspect both values in another cell.

```python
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
<div><strong>Yes, but the widget is wrong</strong><span>Inspect the connection between controls and display.</span></div>
<div><strong>No, both are wrong</strong><span>Inspect the callback and the inputs it receives.</span></div>
</div>
</figure>

A labeled chart is easy to share for a single morning. Controls help
a researcher compare mornings while changing one choice at a time.
Keep the scale fixed so values remain comparable across clicks.

[ipywidgets · Controlling the layout of interact](https://ipywidgets.readthedocs.io/en/stable/examples/Using%20Interact.html)

**Predict the effect of one control change.** The researcher wants to
compare mornings using only readings up to a chosen hour. Try this
idea in Live Code. Leave the two notebook controls as they are.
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

Read `points - 1 if connect else 0` as one fewer segment than points when connected, otherwise zero.

```{code-cell} python
archive = {
    "today": [(8, 13), (9, 20), (10, 18)],
    "prior": [(8, 16), (9, 14), (10, 17)],
}
day = "today"
through = 10
connect = True

values = [value for hour, value in archive[day] if hour <= through]
points = len(values)
peak = max(values)
segments = points - 1 if connect else 0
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
two segments join the three markers. For each edit below, identify
the line that uses the changed setting. Keep all earlier edits in effect.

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

**Check it in code.** Set `connect = False`, run the cell, then set
`through = 9` and run again. Switch to `day = "prior"` and check the
peak before restoring `connect = True`. Now try `through = 10`. This
time all three results change. Restoring the 10:00 reading of 17
gives three points, a peak of 17 and two segments. A callback needs
to recompute every result that depends on the current settings.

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

Airport events in the table are scheduled arrivals and departures.
A widget event is a change a user makes to the interface. Several
airport events may lead to the same choice of hour. For COS the list
`[12, 8, 12]` has two distinct hours. A control needs the actual
choices. A set removes repeats and makes no promise about display order.
Review {ref}`distinct values in Lesson 4 <l04-set-membership-and-duplicates>`
and {ref}`returning an ordered result in Lesson 14 <l14-keep-the-original-order-or-sort-in-place>`.

<p class="l01-practice"><strong>Try P26.2</strong> · In <code>practice/lesson26.md</code>, find the hours available for one airport.</p>

Start with 08:00 selected at COS, then change the airport to DEN.
Which hours remain? Read the practice rule for how the program
should respond if the previous hour disappears or no hours remain.

<p class="l01-practice"><strong>Try P26.3</strong> · In <code>practice/lesson26.md</code>, decide what happens to a selected hour after the airport changes.</p>

(l26-read-the-supplied-notebook-callback)=
### Read the supplied notebook callback

**HW6 homework** · In practice you picked one hour. Now compare
**all qualifying hours** at one airport. Open `flight_app.ipynb`.

| Control | What it selects |
| --- | --- |
| Airport | The location to inspect |
| Direction | **All**, **Arrival** or **Departure** |
| Minimum | How many scheduled events an hour needs |

Find `refresh`. It clears previous results, shows errors and updates
several outputs. `observe` registers it for changes to the `"value"`
attribute. The widget passes a description of each change.
`def refresh(change=None)` also allows a call with no argument.

```python
airport.observe(refresh, names="value")
refresh()
```

| Line | Visible result |
|---|---|
| `airport.observe(refresh, names="value")` | None yet. The control now knows which function to call later. |
| `refresh()` | The first report or status message appears immediately. |

After registration, changing the airport triggers another call. If
the initial call were missing, the output could stay blank until
the first change.

<figure class="lesson-fork">
<figcaption>What information disappears during conversion?</figcaption>
<div>
<div><strong>Text box · <code>"002"</code> or <code>"2"</code></strong><span>Both pass <code>.isdecimal()</code>. You can still check spelling and digit count.</span></div>
<div><strong>Integer · <code>2</code></strong><span>Both inputs become the same number. The original width is gone.</span></div>
</div>
</figure>

A digit check also accepts zero and decimal digits from other writing
systems. Use the written rules for legal spellings and values. Revisit
{ref}`Lesson 7’s conversion example <l07-what-does-a-successful-conversion-prove>`.

<figure class="lesson-flow">
<figcaption>Follow <code>refresh</code> in order</figcaption>
<ol>
<li><strong>Clear</strong><span>Remove the old output, even if the next request fails.</span></li>
<li><strong>Prepare</strong><span><code>for_direction</code> builds the selected view. Send that table, airport and minimum to <code>update_panel</code>.</span></li>
<li><strong>Display</strong><span>Show the error or the new message and table. An empty table has no bars.</span></li>
</ol>
</figure>

The notebook owns the widgets. Tests can replay a request with ordinary function arguments.

### Apply it to the flight report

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

**What if you reversed the order?** Six arrivals and five departures
each fall short of ten in their separate views. Filtering first would
erase both rows. Apply the minimum to the group the user asked to see.

After saving the Lesson 24–26 functions, run the preview from the top.

| Preview in order | What to check |
| --- | --- |
| 1. COS · **All** · `16`. Press Enter. | Pick one hour. Compare its row with its bar. |
| 2. **Arrival** → **Departure** → **All** | An hour can disappear in one direction. First and last views should agree. |
| 3. Try `9999`, then `0`. | Valid but empty, then invalid. Clear old bars in both cases. |
| 4. Restore `16`. | Check the rows, peaks and message together. Removing a high bar can move the peak without changing the source. |

(diagnose-a-notebook-interface)=
## Troubleshooting

| Symptom | What to check | How to verify the repair |
|---|---|---|
| A widget prints as text | Run the cell in a VS Code notebook with the Jupyter extension and the course kernel. | Run the two-control example. Look for a dropdown and checkbox. |
| Nothing appears until the first click | Register the observer, then make the initial call. | Restart and run all cells without touching a control. |
| A label still describes the previous choice | Compare the current control values with the rows sent to the chart. | Switch the airport and switch back. Check both the label and bars. |
| One action produces duplicate output | A setup cell may have attached several observers to a reused control. | Restart the kernel, run the cells once in order and try one change. |
| A saved edit has no effect | An earlier import may still be in memory. | Save the module, restart the kernel and run all cells. Compare a direct call with the displayed result. |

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

**Next lesson** · [Testing and debugging analytical software](lesson27.ipynb) asks whether every part
of a display uses the same rows. You’ll test a change that updates the
bars while the title still describes the previous selection.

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

survey = {
    "today": {8: 13, 9: 20, 10: 18},
    "prior": {8: 16, 9: 14, 10: 17},
}

def report(day, hour):
    print(day, hour, survey[day][hour], "particles per litre")

panel = widgets.interact_manual(
    report, day=["today", "prior"], hour=[8, 9, 10]
)
```

**Predict** which reading stays visible while you change both controls.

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
