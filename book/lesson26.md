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

# Lesson 26 · Building interactive applications with Streamlit

**Complete Check 6 first.** Close the TeachBook for the check. Use the
provided Python quick reference.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Distinguish analytical logic, application logic and presentation.
2. Adapt an existing Python script into an interactive Streamlit application.
3. Construct user controls and display analytical results using Streamlit components.
4. Trace application execution and explain the effects of reruns, caching and decorators.
5. Verify that an interactive application responds correctly to changing inputs and empty results.
:::

## Vocabulary and Streamlit syntax

| Term | Meaning | Example |
|---|---|---|
| **Analytical logic** | Code that applies rules to input data to recommend a decision or course of action | A depot reorders when stock falls below two days of demand. With 15 units left and 10 used daily, a function recommends ordering more. |
| **Application logic** | Decisions about which work to run and how to handle its result | A search returns no rows. The app asks for a different date and skips the call that computes an average. |
| **Cache** | Stored results that can satisfy later requests | A report takes five seconds to compute for 2025. Asking for 2025 again can reuse that result. The first request for 2024 needs its own calculation. |
| **Fragment** | A function that Streamlit can rerun independently of the rest of a page | Put a chart and its controls in a fragment. Moving a Streamlit slider inside the fragment can redraw its chart while a map elsewhere on the page stays put. |
| **Presentation** | How the program communicates an answer | A report can show a fraction of `0.125` as “12.5%” without changing the value used in later calculations. |
| **Rerun** | Another execution triggered by an action or change | Changing a Streamlit dropdown normally runs the script from the top. A line that loads a table near the top runs again too. |
| **State** | Values describing the app at a particular moment | An app displays April sales for Denver. Selecting May changes the month while the selected city stays Denver. |

### Keywords, functions and methods

Streamlit runs a Python script as an interactive web app. In the script,
`import streamlit as st` makes the package
available under the short name `st`. An input command displays a
control and returns its current value to Python.

| Expression in a Streamlit app | Example and effect |
|---|---|
| `st.selectbox("Unit", ["km", "m"])` | Shows a menu labeled Unit. The first choice initially returns `"km"`. Choosing metres returns `"m"`. |
| `st.number_input("Rows", min_value=1, value=5)` | Starts at 5 and returns an integer. The control enforces a lower bound of 1. |
| `st.text_input("Flight", value="007")` | Shows an editable field. With that initial text the result is the string `"007"`, including both leading zeros. |
| `st.checkbox("Show labels", value=True)` | Starts checked. Clearing the box makes the call return `False`. |
| `st.write("Rows", 4)` | Displays “Rows 4” on the app page. A regular `print("Rows", 4)` writes to the terminal running the app. |
| `st.plotly_chart(fig)` | Given a Plotly figure `fig` with two bar traces, displays both traces in the page. Hover over a bar to inspect its value. |
| `st.info("No readings")` | Displays an informational message. Python continues with the next statement, so put any chart that requires data in a separate branch. |

(setup-26)=
## Install and launch Streamlit

Install Streamlit in the {ref}`environment with Plotly <setup-24>`.
The pinned protobuf version is compatible with later course packages.
If you already installed both, use just the version check.

```sh
python -m pip install streamlit==1.68.0 protobuf==6.33.6
python -m streamlit version
```

Expected version check

```text
Streamlit, version 1.68.0
```

Use a scratch folder for the local scripts in this chapter. The
TeachBook’s Live Code cells let you test calculations without starting
the app. To interact with a real control, start Streamlit from the
folder containing your script.

(l26-read-the-supplied-notebook-callback)=
### Trace a full rerun

In {ref}`Lesson 25 <l25-interact>`, a notebook widget called one
function when a value changed. Streamlit takes a different approach
by default. A change runs the script again **from the top**.
When execution reaches the same widget, its call returns the current
selection.

Save this complete file as `distance.py` in the scratch folder.

```python
import streamlit as st

# Use the terminal to see when the script starts.
print("Starting distance.py")

# Read the current setting and display the corresponding distance.
laps = st.number_input("Laps", min_value=1, value=2)
st.write("Metres", laps * 400)
```

Run the app from the terminal.

```sh
python -m streamlit run distance.py
```

Open the local address printed by Streamlit if a tab does not open
automatically. Press the **+** beside Laps once.

| When | Terminal | Browser |
|---|---|---|
| Initial run | `Starting distance.py` | Laps is 2. The page shows `Metres 800`. |
| Increase to 3 | Another `Starting distance.py` | Laps is 3. The page shows `Metres 1200`. |

`value=2` sets the starting value. The next run reads the 3 you chose.
If the script wrote an extra row to a file at the top, that operation
could repeat on every change, too. Keep the terminal visible and press
**Ctrl+C** there to stop the server before launching the next app.

[Streamlit · How the script runs](https://docs.streamlit.io/get-started/fundamentals/main-concepts)
· [What happens when a widget changes](https://docs.streamlit.io/develop/concepts/architecture/widget-behavior#order-of-operations)

(l26-review-widgets)=
(let-someone-ask-the-next-question)=
## Separate the analysis from the interface

Hovering over a point reveals a measurement already on the chart.
Changing a limit can reveal **whether the team should act**. Show the
recommendation alongside the readings that support it so the user
can check the decision.

In a simulated airfield exercise, a sensor beside a flightline camera
records airborne particles every five minutes. The team wants to
distinguish a short burst of dust from a sustained one. For this
exercise, **recommend inspecting the camera filter if two consecutive
readings reach or exceed a chosen limit**. Otherwise recommend continued
monitoring. With no data, make no recommendation.

The two tables cover the same hour, split at 08:30. At a limit of 20 particles per litre, the **bold** readings qualify. Look for two in a row. A pair can also straddle the break between the tables.

| Morning | 08:00 | 08:05 | 08:10 | 08:15 | 08:20 | 08:25 |
|---|---:|---:|---:|---:|---:|---:|
| Today | 12 | 14 | 17 | **20** | **24** | **22** |
| Previous | 16 | **22** | 15 | 14 | **24** | 17 |

| Morning | 08:30 | 08:35 | 08:40 | 08:45 | 08:50 | 08:55 |
|---|---:|---:|---:|---:|---:|---:|
| Today | 15 | 12 | 14 | **23** | 17 | 13 |
| Previous | 13 | **20** | 15 | 16 | **23** | 14 |

Both mornings peaked at 24 and had four high readings. **Should the two recommendations agree?** Today’s readings at 08:15, 08:20 and 08:25 form a run. On the previous morning each high reading has a lower neighbor on either side.

<figure class="lesson-flow">
<figcaption>Three responsibilities in one request</figcaption>
<ol>
<li><strong>Application</strong><span>Read the controls, request the selected morning and handle a day without measurements.</span></li>
<li><strong>Analysis</strong><span>Apply the limit to the readings. Decide whether the pattern warrants an inspection.</span></li>
<li><strong>Presentation</strong><span>Display the recommendation. Mark the readings behind it and offer a choice of numeric labels.</span></li>
</ol>
</figure>

(l26-widget-callback)=
### Replay a request without a browser interface

A menu can restrict a user's choices. A test or another program can
still request an unknown day. Decide what the caller should receive
in each case before writing the interface.

<figure class="lesson-fork">
<figcaption>Does the archive contain this day code?</figcaption>
<div>
<div><strong>Yes · Return its list</strong><span>The readings are in time order. The sensor was offline on one known day, so its list is empty.</span></div>
<div><strong>No · Raise <code>ValueError</code></strong><span>The caller can report the bad request and try the next selection.</span></div>
</div>
</figure>

Review {ref}`Lesson 7 on invalid input <l07-raise-an-exception-when-a-value-breaks-a-rule>`
if a missing key and an empty list sound alike.

:::{admonition} Browser experiment · Valid, empty, invalid, restored
:class: experiment

Predict what the loop prints for `"offline"` and `"?"`. Run it,
then replace just the first `"today"` in the `for day` line with
`"prior"`. Which readings appear at 08:15 and 08:20?
:::

```{code-cell} python
def readings(day):
    # Store one measurement every five minutes, starting at 08:00.
    archive = {
        "today": [12, 14, 17, 20, 24, 22, 15, 12, 14, 23, 17, 13],
        "prior": [16, 22, 15, 14, 24, 17, 13, 20, 15, 16, 23, 14],
        "offline": [],
    }
    if day not in archive:
        raise ValueError("Unknown day")
    return archive[day]

# Positions 3 and 4 hold the samples 15 and 20 minutes after 08:00.
for day in ["today", "offline", "?", "today"]:
    try:
        print(readings(day)[3:5])
    except ValueError as error:
        # Report one bad request and let the loop continue.
        print(error)
```

Expected output

```text
[20, 24]
[]
Unknown day
[20, 24]
```

A {ref}`slice <l04-selecting-one-item-or-a-slice>` of an empty list
is empty. An unknown day raises an exception before the slice runs.
Catching it **inside** the loop lets the fourth request finish.
Switching the first request to `"prior"` changes its result to
`[14, 24]`. Only the earlier reading in that pair changes.

**Apply the same distinction to a menu.** A travel desk supports
Colorado Springs (COS) and Denver (DEN). A dropdown offers those codes,
but another Python caller could supply extra spaces or an unknown code.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P26.1</strong></a> · Decide which airport entries to clean up and which to reject. Test both kinds of input without running an app.</p>

## Adapt a working script without rewriting the analysis

### Start with a script you can test

Return to the sensor readings. First check the recommendation and chart
for a fixed morning and limit. Save the code below as `sensor_report.py`
in your scratch folder. The
{ref}`main guard <l11-top-level-statements-and-the-main-guard>`
lets the app import the same functions without running the request.

**Keep the positions.** For `[17, 20, 24, 13]`, `enumerate` produces
pairs starting with `(0, 17)` and `(1, 20)`. A limit of 20 leaves
positions `[1, 2]` in the list named `high`. The expression
`zip(high, high[1:])` pairs each position with the next one in that
list. A difference of one means the original readings were consecutive.
`any` returns `True` as soon as one pair meets the rule. With fewer
than two positions, there is no pair and `any` returns `False`.

**Show the evidence.** As in {ref}`Lesson 24 <l24-return-a-figure-the-caller-can-inspect>`,
return a figure the caller can inspect. Its first trace shows the full
sequence. Add a second trace of diamonds at the selected positions and
a dashed horizontal line with `add_hline` to mark the limit. Passing
`None` for the marker text hides the labels while keeping the diamonds.

```python
import plotly.graph_objects as go

def readings(day):
    # Measurements arrive every five minutes from 08:00 to 08:55.
    archive = {
        "today": [12, 14, 17, 20, 24, 22, 15, 12, 14, 23, 17, 13],
        "prior": [16, 22, 15, 14, 24, 17, 13, 20, 15, 16, 23, 14],
        "offline": [],
    }
    if day not in archive:
        raise ValueError("Unknown day")
    return archive[day]

def assess(values, limit):
    # An empty record cannot support either recommendation.
    if not values:
        raise ValueError("No readings")

    # Find adjacent high samples in the original time sequence.
    high = [i for i, value in enumerate(values) if value >= limit]
    inspect = any(b == a + 1 for a, b in zip(high, high[1:]))
    action = "Inspect filter" if inspect else "Keep monitoring"
    return high, action

def trend(values, high, limit, title, labels):
    # Draw every measurement on the same time and concentration scales.
    minutes = [5 * i for i in range(len(values))]
    fig = go.Figure()
    fig.add_trace(go.Scatter(
        x=minutes, y=values, name="Sensor", mode="lines+markers",
        line={"color": "#12629b"},
    ))

    # Use the positions chosen by the analysis to mark the evidence.
    levels = [values[i] for i in high]
    fig.add_trace(go.Scatter(
        x=[minutes[i] for i in high], y=levels, name="At or above",
        mode="markers+text", text=levels if labels else None,
        textposition="top center",
        marker={"symbol": "diamond", "color": "#aa4617", "size": 12},
    ))

    # Keep the reference behind the marks, including points on the line.
    fig.add_hline(y=limit, line_dash="dash", layer="below")
    fig.update_xaxes(title="Minutes after 08:00", dtick=10)
    fig.update_yaxes(title="Particles per litre", range=[0, 30])
    fig.update_layout(title=f"{title} · Limit {limit}")
    return fig

if __name__ == "__main__":
    # Try one request with fixed inputs before connecting the controls.
    values = readings("today")
    limit = 20
    high, action = assess(values, limit)
    print(action, high)
    trend(values, high, limit, "Today", True).show()
```

Run `python sensor_report.py`. The terminal prints

```text
Inspect filter [3, 4, 5, 9]
```

The chart opens in a browser. The book preview lets you try the same
calculation at other limits. Start at 20 and compare the diamonds at
minutes 15, 20 and 25 with the isolated one at minute 45.

<div class="book-plot" id="filter-today" data-chart="filter-today">
<label>Limit (particles per litre) <select><option>20</option><option>21</option><option>22</option><option>23</option><option>24</option><option>25</option></select></label>
<strong class="plot-caption" data-decision aria-live="polite">Inspect filter · 4 high readings</strong>
<div class="plot-view" role="img" aria-label="Today’s twelve readings. Diamonds identify samples at or above the dashed limit.">At a limit of 20 the readings at 08:15, 08:20, 08:25 and 08:45 qualify. The first three are consecutive.</div>
</div>

**Try a limit of 23.** The peak of 24 is still there. Only minutes
20 and 45 qualify, so the recommendation becomes **Keep monitoring**.
A rule that simply counted two high readings would trigger an unnecessary inspection. This example assumes
an unbroken five-minute schedule. With gaps, compare timestamps to
avoid treating observations an hour apart as consecutive.

(l26-connect-two-controls-in-vs-code)=
### Replace fixed inputs and display the returned figure

| Fixed part of the script | Streamlit replacement | Effect |
|---|---|---|
| `"today"` | A selectbox that displays morning names | Returns a day code such as `"prior"` |
| `20` | A number input from 20 to 25 | Changes the rule used by `assess` |
| `True` | A checkbox | Toggles numbers on the diamonds |
| `print` and `.show()` | `st.write` and `st.plotly_chart` | Display the action and figure on the app page |

Supply the available codes with `list(names)`, which lists the
dictionary’s keys in insertion order. For a readable menu, pass
`names.get` as the [selectbox formatting function](https://docs.streamlit.io/develop/api-reference/widgets/st.selectbox).
Streamlit calls it with each code to get the label. The selectbox
still returns the code, just as a {ref}`notebook dropdown <l25-interact>` did.

**Choose what a menu offers.** The mornings above form a fixed list.
For a menu that depends on another input, build the options from the
current data first. At the travel desk, choosing an airport determines
which hours appear in a second menu. Multiple flights in one hour should
produce one choice. A {ref}`set <l04-set-membership-and-duplicates>`
removes repeats but does not guarantee
{ref}`display order <l14-keep-the-original-order-or-sort-in-place>`.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P26.2</strong></a> · Build the hour menu for each airport. Keep both lists for the next control change.</p>

**Connect the sensor controls.** Save `sensor_app.py` beside
`sensor_report.py`. Follow the day code from the menu to `load_day`.
The `print` calls trace execution in the terminal. The analyst sees the
results in the browser.

```python
import streamlit as st
from sensor_report import readings, assess, trend

def load_day(day):
    # Trace when the program actually fetches a morning's readings.
    print("Read", day)
    return readings(day)

def panel(values, title):
    # Read both controls on each redraw.
    print("Redraw")
    limit = st.number_input("Limit", min_value=20, max_value=25)
    labels = st.checkbox("Label high readings", value=True)

    # Replace a previous result when there is no evidence.
    if not values:
        st.info("No readings for this selection")
        return

    # Pass the same selection to the analysis and the chart.
    high, action = assess(values, limit)
    st.write(f"{action} · High readings {len(high)}")
    st.plotly_chart(trend(values, high, limit, title, labels))

# Display readable names and pass short codes to the data loader.
print("Run app")
names = {"today": "Today", "prior": "Previous", "offline": "Offline"}
day = st.selectbox("Morning", list(names), format_func=names.get)
panel(load_day(day), names[day])
```

Launch the app in the same folder.

```sh
python -m streamlit run sensor_app.py
```

The browser opens with **Today**, a limit of **20** and a checked
box. The number input starts at its minimum when you omit `value`.
Expect **Inspect filter · High readings 4** and the first chart at 20.
The terminal trace is

```text
Run app
Read today
Redraw
```

In `panel(load_day(day), names[day])`, Python evaluates both arguments
before entering `panel`. That explains why the read appears before the
redraw. The early `return` keeps an empty list away from `assess` and
`trend`.

### Verify a whole sequence of changes

Keep the app open. Each row starts where the previous one ended.
All three terminal messages should print on each change.

| Action | Evidence to check |
|---|---|
| Clear **Label high readings** | Numbers disappear. All four diamonds and the recommendation stay. |
| Choose **Previous** | The peak is still 24 and four readings still qualify. The recommendation changes. |
| Set **Limit** to 25 | All twelve readings remain. No diamonds appear. The app still recommends monitoring. |
| Choose **Offline** | A message replaces the recommendation and chart. Both panel controls remain available. |
| Return to **Today** | Twelve readings return with no diamonds. The limit is still 25. |
| Restore 20 and check the box | Compare the recommendation, title and labeled diamonds with the original display. |

This is the **Previous** chart at the second step. Look along the
timeline. Between any two diamonds, at least one reading falls below the limit.
A single large number or a count would conceal the difference.

<div class="book-plot" id="filter-prior" data-chart="filter-prior">
<label>Limit (particles per litre) <select><option>20</option><option>21</option><option>22</option><option>23</option><option>24</option><option>25</option></select></label>
<strong class="plot-caption" data-decision aria-live="polite">Keep monitoring · 4 high readings</strong>
<div class="plot-view" role="img" aria-label="Previous morning’s twelve readings. Diamonds identify samples at or above the dashed limit.">At a limit of 20 the high readings at 08:05, 08:20, 08:35 and 08:50 are isolated. No pair is consecutive.</div>
</div>

Set both previews to 20. Here the four diamonds are separated. In <a href="#filter-today">today’s chart</a>, three touch the limit or rise above it in succession. Each preview has its own control. Changing it leaves the Streamlit app unchanged.

**When a selection becomes unavailable.** The sensor app kept the
limit at 25 when you changed mornings. That worked because every morning
offers the same limits. The travel desk’s hour menu can lose a choice
when the airport changes. Its application logic must decide what to
select next.

Use the two menus from P26.2. When you change airports and return,
should the app restore an earlier selection for each airport or track
just the current hour? The first policy needs a separate history. The
second can use the new menu and one previously selected hour.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P26.3</strong></a> · Predict the menu and selected hour at each step of COS → DEN → COS. Check both runs of the replay. Why can the final hour differ from the starting hour?</p>

## Control what runs again with decorators

In the sensor app, the terminal showed `Read today` even when you
only hid the labels.
Fetching twelve readings is cheap. Reading a year of observations
from a database could take longer than drawing the graph.
There are two separate questions to ask before optimizing.

<figure class="lesson-fork">
<figcaption>Where is the repeated work?</figcaption>
<div>
<div><strong>Same data requested again</strong><span>Cache the result of a particular function call. The script still runs and asks for the data.</span></div>
<div><strong>Only one panel needs an update</strong><span>Put the controls and their outputs in a fragment. A local change can skip the surrounding script.</span></div>
</div>
</figure>

Recall {ref}`how a decorator works <l15-decorators>`. When Python
defines the function, the line beginning with `@` tells Python to
apply a decorator to it. The caller still writes an ordinary function
call. The decorator can change what happens during that call.

(l26-cache-data)=
### Reuse a result with @st.cache_data

In `sensor_app.py`, add `@st.cache_data` immediately above
`def load_day(day):`. Leave the body and call unchanged. The edited
function in that file should read

```python
@st.cache_data
def load_day(day):
    # Trace when the program actually fetches a morning's readings.
    print("Read", day)
    return readings(day)
```

Save the file, stop the app with **Ctrl+C** and relaunch with
`python -m streamlit run sensor_app.py`. Start with a fresh browser
tab. Compare the terminal with the previous version.

| Request in order | Expected trace with a fresh cache | Why |
|---|---|---|
| First view of today | `Run app` → `Read today` → `Redraw` | No result exists for this call yet. |
| Clear the checkbox | `Run app` → `Redraw` | The day argument is unchanged. |
| Select the previous morning | `Run app` → `Read prior` → `Redraw` | This is the first request for `"prior"`. |
| Return to this morning | `Run app` → `Redraw` | The earlier result for `"today"` is available. |

A [cached data function](https://docs.streamlit.io/develop/api-reference/caching-and-state/st.cache_data)
uses its code and arguments to identify a saved result. On a hit,
Streamlit returns a copy and skips the body. The app still calls
`panel` with the current settings.

**How fresh must the data be?** A filename can stay the same while
its contents change. For a fixed classroom extract, reading it once
can be enough. For a live feed, pass a data version as an argument,
set an expiry such as `@st.cache_data(ttl=60)` for a 60-second lifetime,
or read it again on every request. Expiry makes the **next** request
refresh the result. It does not schedule a request.

(l26-fragment)=
### Rerun one part of a page with @st.fragment

Keep the cache decorator. Add `@st.fragment` immediately above
`def panel(values, title):` in `sensor_app.py`. Keep both controls,
the empty message, recommendation and chart inside the function. Save and
restart the app as before.

<figure class="lesson-flow">
<figcaption>Clear Label high readings inside the fragment</figcaption>
<ol>
<li><strong>Keep the page</strong><span>The morning selector outside the panel stays in place.</span></li>
<li><strong>Rerun the panel</strong><span>Streamlit supplies the same readings and title, then reads the current controls.</span></li>
<li><strong>Replace its output</strong><span>Numbers disappear. The high readings and recommendation stay the same.</span></li>
</ol>
</figure>

| Action after the first display | Terminal output | What ran? |
|---|---|---|
| Clear **Label high readings** | `Redraw` | Only the fragment |
| Change **Limit** to 23 | `Redraw` | Only the fragment, including the new recommendation |
| Choose **Previous** for the first time | `Run app` → `Read prior` → `Redraw` | The selectbox sits outside the fragment, so the whole app runs. |
| Return to **Today** | `Run app` → `Redraw` | The whole app runs and reuses the cached readings. |

If the recommendation were outside the fragment, changing the limit
to 23 could leave “Inspect filter” above a chart with two isolated
diamonds. Keep dependent outputs together.
Prefer a full rerun for a small page until you can identify independent
work worth skipping.

[Streamlit · Fragment behavior](https://docs.streamlit.io/develop/api-reference/execution-flow/st.fragment)
· [Displaying Plotly charts](https://docs.streamlit.io/develop/api-reference/charts/st.plotly_chart)

## Verify the result independently of the page

### Predict the effect of one control change

You can test the effect of each control without launching the app.
First make a prediction from the readings. A label change should never
affect the recommendation. A change of morning might change it even
if the same number of readings reach the limit.

The three settings in this cell stand in for the controls. The
{ref}`conditional expression <l04-conditional>` counts one label for
each high reading when the box is checked and zero otherwise.

```{code-cell} python
# Keep both complete mornings available for comparison.
archive = {
    "today": [12, 14, 17, 20, 24, 22, 15, 12, 14, 23, 17, 13],
    "prior": [16, 22, 15, 14, 24, 17, 13, 20, 15, 16, 23, 14],
}

# Change one control at a time.
day = "today"
limit = 20
labels = True

# Decide whether two high readings occur in a row.
values = archive[day]
high = [i for i, value in enumerate(values) if value >= limit]
inspect = any(b == a + 1 for a, b in zip(high, high[1:]))

# Count the labels separately from the readings.
high_count = len(high)
label_count = high_count if labels else 0
print("High readings", high_count)
print("Inspect", inspect)
print("Labels", label_count)
```

Expected output

```text
High readings 4
Inspect True
Labels 4
```

The readings at 08:15 and 08:20 already meet the rule. Both get
labels, as do the high readings at 08:25 and 08:45. For each change
below, predict which result changes. Each step builds on the last.

<div id="rooftop-controls" class="predict-change" data-context="Filter" role="group" aria-label="Predict which result changes in the filter inspection report">
<div class="predict-source">
<strong data-question>Which result changes?</strong>
<table data-inputs aria-label="Filter report controls">
<thead><tr><th scope="col">Setting</th><th scope="col">Value</th></tr></thead>
<tbody>
<tr><th scope="row">day</th><td>today</td></tr>
<tr><th scope="row">limit</th><td>20</td></tr>
<tr><th scope="row">labels</th><td>True</td></tr>
</tbody>
</table>
<table data-measures aria-label="Initial report results">
<thead><tr><th scope="col">Result</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>high_count</code></th><td><code>len(high)</code></td><td>4</td></tr>
<tr><th scope="row"><code>inspect</code></th><td>Two high readings in a row?</td><td>True</td></tr>
<tr><th scope="row"><code>label_count</code></th><td><code>high_count if labels else 0</code></td><td>4</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="labels" data-column="Value" data-value="False" data-after="4 True 0">
<strong>Clear the box to hide the numbers.</strong>
<span>The label count falls to zero. All four high readings still qualify. Three of them are consecutive.</span>
</li>
<li data-row="limit" data-column="Value" data-value="21" data-after="3 True 0">
<strong>Raise the limit from 20 to 21.</strong>
<span>The reading at 08:15 falls below the new limit. That leaves three high readings. The pair at 08:20 and 08:25 still warrants inspection.</span>
</li>
<li data-row="day" data-column="Value" data-value="prior" data-after="3 False 0">
<strong>Choose the previous morning.</strong>
<span>The three high readings at 08:05, 08:20 and 08:50 are isolated. The count stays at three but the inspection rule no longer applies.</span>
</li>
<li data-row="labels" data-column="Value" data-value="True" data-after="3 False 3">
<strong>Check the box to show the numbers again.</strong>
<span>All three high readings get labels. They remain isolated, so the recommendation stays the same.</span>
</li>
</ol>
</div>
</div>

**Check it in code.** With `day = "prior"`, `limit = 21` and
`labels = True`, expect `3`, `False` and `3`. Next set `limit = 25`.
Both counts fall to zero. Why should the app still show a chart?

All twelve measurements are available and below the limit. That is
evidence for continued monitoring. An offline sensor supplies no
evidence either way.

## Apply the design to a travel report

### Reuse a chart function from a terminal script

Moving the travel report into a browser changes how users enter
two values and see the result. The loader and chart function still
have the same jobs.

| Task | Terminal | Streamlit |
|---|---|---|
| Choose an airport | Type a code at a prompt | Select a code from a menu |
| Set the guide line | Enter a number as text | Adjust a numeric input |
| Read the chart | Open a figure window | Inspect the figure beside the controls |

In the sensor app, a limit can change the recommendation. Here a
**guide line** gives the user a reference. Even bars below it stay visible.

### Transfer the decisions to airport and hour choices

Compare three controls that can appear on an airport report. For each
one, decide which results have to change together.

| Change | What to check |
|---|---|
| Airport | The title and bars refer to the same airport. |
| Hour menu after the airport changes | An unavailable hour cannot remain selected. A supported airport with no observations has no hour to offer. |
| Guide line | Moving the line leaves the selected observations and bar heights unchanged. |

<p class="l01-practice"><a href="#practice-and-preparation"><strong>App adaptation</strong></a> · Reuse the terminal report in Streamlit with just the airport and guide controls. Change both inputs, then restore the starting view.</p>

(apply-it-to-the-flight-report)=
(l26-keep-the-data-labels-and-highlights-in-sync)=
### Keep the table, chart and message in sync

A **minimum count** determines whether an hour appears at all.
For example, a bar for 12 scheduled events remains visible under a
guide line at 16. A minimum of 16 scheduled events removes that hour.
When a coordinator switches from arrivals to departures, the table, chart and
{ref}`list of peak hours <l25-test-a-recommendation-before-adopting-it>`
must all describe the same selection.

Consider a simulated hour. Keep the minimum fixed and vary only
which scheduled events count.

| Hour | Arrivals | Departures | Minimum |
|---|---:|---:|---:|
| 08:00 | 6 | 5 | 10 |

For **All**, the combined count of 11 qualifies. **Arrival** alone
has 6 and **Departure** alone has 5. Filtering each direction before
combining would silently lose an eligible hour. A useful test needs
an hour where those two orders of operation disagree.

**Can the table and chart have different orders?** A time-ordered table helps the coordinator look up a shift. A {ref}`ranked chart <l25-category-order>` makes the largest percentage easy to find. Compare each hour with its own row, even when the first bar and the first row refer to different hours.

**Replay a change.** Keep the first figure. Choose a minimum that removes every hour, then restore the original choice. Return a fresh figure each time. An {ref}`annotation <l24-customize-one-trace-with-graph-objects>` can explain why the middle plot is empty. The first figure should still show the original data and the restored figure should have no leftover note.

**Choosing other components.** A dashboard might let the user choose
a minimum, show a single total and list the observations behind it.
Start with {ref}`the documentation search from Lesson 25 <l25-review-apis>`.
Consider [`st.slider`](https://docs.streamlit.io/develop/api-reference/widgets/st.slider) for a numeric range,
[`st.metric`](https://docs.streamlit.io/develop/api-reference/data/st.metric) for a headline value and
[`st.dataframe`](https://docs.streamlit.io/develop/api-reference/data/st.dataframe) for the supporting rows. Which of these calls supplies a value to the calculation?

(diagnose-a-notebook-interface)=
## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| No browser page opens | The script ran as ordinary Python or the browser stayed closed. | Use `python -m streamlit run sensor_app.py` and open the local address in the terminal. |
| A number looks right but a comparison fails | A text field supplied a string. | Inspect `type(value)` and compare the control with the function’s input contract. |
| Old readings survive a file update | The cached call used the same arguments. | Inspect the terminal trace. Try a fresh server and compare the result with a direct read. |
| The recommendation still says “Inspect filter” at a limit of 23 | The recommendation may sit outside the fragment. | Choose Today and change 20 to 23. Only two isolated diamonds remain. Trace where the app calculates and displays the action. |
| A page still shows the previous chart after an empty request | The display may reuse a previous result. | Compare the current rows with the empty branch. Confirm the same panel replaces the chart with a message. |

## Practice and preparation

**Ungraded practice.** In HW6, follow `practice/lesson26.md`. Test `practice/lesson26.py` with `practice/replay26.py`, then adapt `practice/report26.py` in `practice/app26.py`.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW6 | Follow `lesson26.md` and complete `lesson26.py`. Use `flight_app.py` to compare Time and Priority and restore an empty selection to its previous state. | Due before class at Lesson 28 |

(l26-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-26">
<summary><strong>How can an app remember a comparison?</strong><span>Optional · Ungraded · 4 min</span></summary>

A researcher wants to keep one peak on screen while investigating a
different morning. A variable assigned at the top of a Streamlit script
resets on every full rerun. [Streamlit Session State](https://docs.streamlit.io/develop/api-reference/caching-and-state/st.session_state)
stores values across reruns for the current user session.

A weather station reports peak wind speed in kilometres per hour.
This morning’s peak is 20 and yesterday’s was 17.
How can a reader save today’s peak and then view yesterday’s beside it? Save this
independent app as `compare.py` in a folder you can open in the
{ref}`Streamlit environment <setup-26>`. A button
returns `True` on the run triggered by its click. The assignment
inside that branch saves the peak until you replace it.

```python
import streamlit as st

# Show one of the two full-morning peaks.
peaks = {"Today": 20, "Previous": 17}
day = st.selectbox("Morning", list(peaks))
st.write("Current peak", peaks[day])

# Remember the current number only on a button click.
if st.button("Save for comparison"):
    st.session_state["saved_peak"] = peaks[day]

# A new session has no saved reading until the first click.
if "saved_peak" in st.session_state:
    st.write("Saved peak", st.session_state["saved_peak"])
```

Run `python -m streamlit run compare.py`. Initially you see
`Current peak 20` and no saved peak. Click **Save for comparison**,
then select **Previous**. Predict both numbers. What will happen
if you click the button again?

<details class="beyond-answer">
<summary>Check your prediction</summary>

Selecting Previous changes the current peak to 17. The saved value
stays 20 until you click again, when it becomes 17. A cache could
save the effort of recomputing either peak. The session value answers
a different question, **which one did this user choose to save?**

A new session starts without the saved number. Use a file or database
for information you need to keep after the session ends.

</details>

</details>
