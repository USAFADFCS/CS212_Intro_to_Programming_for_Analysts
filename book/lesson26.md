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

A static chart can answer a question about one set of observations.
Plotly adds hovering and zooming so the reader can inspect those
points. To request **different observations**, the reader needs a
way to pass a new input to the analysis. A callback reads the request,
calls ordinary Python functions and updates the display.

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

| Part | Receives | Produces |
|---|---|---|
| Interface | A click on Previous morning | The code `"prior"` |
| Analysis | A day code | Ordered pairs of hours and readings for that day |
| Chart function | Those pairs and the current checkbox value | A fresh figure the caller can inspect |
| Display | The figure or a message | The result of the current request |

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

A lookup can have three outcomes. A known key returns its list,
which may be empty. An unknown key raises an error. Test all three
with plain Python before adding controls.

The function `readings` takes a day code and returns a list of
`(hour, particles per litre)` pairs. The test `day not in archive`
checks the dictionary’s keys. The caller uses `try` and `except`
inside the loop so it can report a `ValueError` and continue to the
next request. Review {ref}`Lesson 7 on reporting invalid input <l07-raise-an-exception-when-a-value-breaks-a-rule>`
if a missing key and an empty list sound alike.

Restore both complete mornings from Lesson 24. The offline day is
on file even though the sensor recorded no observations.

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

In the same notebook, write the display callback first. Its parameters
are plain Python values. Call it directly before adding any widgets.
The `try` block covers just the lookup. A plotting error should never
turn into a message about an unknown day.

Two **early returns** end the callback before it tries to draw a
chart. The first handles an invalid day. The second handles an empty
list, which makes `if not pairs:` true. For a nonempty list, two
comprehensions read the same pairs in order. One collects hours,
the other collects measurements.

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

If these values are right, try `show("prior", False)` directly. A mismatch
between that result and the widget points to the connection or display.
A mismatch in both directs attention to the callback or its inputs.

For a single briefing on one morning, a labeled chart is easier to
share. For a researcher comparing several mornings, the controls let
them change one choice while holding the other fixed. The fixed scale
makes it possible to compare values across clicks.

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

Use only these two complete mornings and a cutoff of 9 or 10.
Each request has at least two readings, so `max(values)` always has
data. One marker represents each visible reading. With the line on,
three points need two segments and two points need one. With the
line off, no segments appear.

Read `points - 1 if connect else 0` as “use one fewer segment than
points when connecting, otherwise use zero.” In the list comprehension,
`for hour, value in archive[day]` unpacks each pair into a time and a
reading. Keep just the readings whose hours pass the cutoff.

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

**HW6 homework.** In practice you chose a single hour. Now the
coordinator wants to compare **all hours with enough scheduled
events** at one airport. Open `flight_app.ipynb`. Choose an airport
and a minimum event count. The supplied direction control offers
**All**, **Arrival** and **Departure**.

Find `refresh` in that notebook. It clears old results, shows errors
and updates several outputs. Here `observe` registers a callback for one named attribute, `"value"`.
The control passes a description of each change to that callback.

In `def refresh(change=None)`, the default `None` also permits a call
with no argument. Compare these two lines from the supplied notebook.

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

The minimum comes from a text box. The strings
`"002"` and `"2"` both pass `.isdecimal()` and become the integer `2`.
Converting first loses information about the number of digits. A
digit check by itself also accepts zero and decimal digits from other
writing systems. Use the written input rules to decide which spellings
and values are legal. Revisit {ref}`Lesson 7’s conversion example <l07-what-does-a-successful-conversion-prove>`.

Read the body of `refresh` in this order.

1. Clear the old output. A report for the last request would be
   misleading if the new request fails.
2. Read the current direction and call the supplied `for_direction`
   to prepare a table. The notebook passes that table and the current
   airport and minimum to `update_panel`.
3. If the entry is invalid, show the explanation. Otherwise display
   the new message and table. An empty table has no bars to display.

The notebook owns the widgets. Your analysis receives ordinary arguments.
A direct function call can therefore reproduce the same request in a test.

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

| Direction | Events in the selected view | Meets a minimum of 10? |
|---|---:|---|
| Arrival | 6 | No |
| Departure | 5 | No |
| All | 11 | Yes |

The supplied helper combines counts for **All** before your function
applies the minimum. Filtering each direction first would discard both
rows. Adding the remaining rows could never recover that hour. The
minimum applies to the group the user wants to see.

After saving the Lesson 24–26 functions, run the preview from the top.

1. Choose COS, **All** and a minimum of `16`. Press Enter in the text
   box. Pick one hour and compare its table row with its bar.
2. Switch to **Arrival**, then **Departure**, then **All**. The first
   and last views should agree. An hour can disappear in a single
   direction even though its combined count was large enough.
3. Try `9999` and then `0`. The first is a valid request with no
   eligible hours in this sample. The second violates the minimum rule.
   Neither should leave the previous bars on screen.
4. Restore `16`. Check the rows, marked peaks and message together.
   A peak belongs to the visible rows. Removing a high bar can make a
   different hour the new maximum without changing any source data.

## Diagnose a notebook interface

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
In [Lesson 27](lesson27.ipynb), you will test whether every part of
the display uses the same rows.
