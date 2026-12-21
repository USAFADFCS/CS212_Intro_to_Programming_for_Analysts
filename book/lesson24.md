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

# Lesson 24 · Visualization as software output

:::{admonition} Lesson objectives
:class: learning-objectives

1. Select an appropriate visualization for a stated analytical question and data type.
2. Create clear programmatic visualizations.
3. Encapsulate visualization logic in reusable functions and separate data preparation from presentation.
4. Analyze visualizations for misleading scales, encodings, labels, or omitted context.
5. Revise a visualization to improve accuracy, readability, and decision usefulness.
:::

## Vocabulary and plotting syntax

| Term | Meaning | Example |
|---|---|---|
| **Observation** | One measured case | One afternoon air sample |
| **Encoding** | How a value becomes a visible mark | Wind speed determines horizontal position |
| **Figure** | The whole chart returned to the caller | `fig = px.scatter(...)` |
| **Trace** | One series of related marks and its drawing instructions | `fig.data[0]` contains the first series |
| **Layout** | Settings shared across the figure | Title, axes, legend and margins |
| **Baseline** | Reference from which a length or change is measured | A bar starts at zero, a change starts at an earlier reading |
| **Hover label** | Details revealed by pointing at a mark | Site name, wind speed and particle count |

### From columns to a figure

Use page 1 of the {download}`Plotly quick reference (PDF) <downloads/plotly-quick-reference.pdf>`
to build a figure and adjust its traces and axes. Page 2 pairs example
charts with the code that creates them.

A field team records wind speed and airborne particles per litre.
In Plotly Express, pass the table and two column names to `px.scatter`
to draw one point for each pair of readings.

<div class="syntax-strip" role="group" aria-label="Plotly Express uses columns from a table to construct a figure"><code><span class="syntax-result">fig</span> = px.scatter(<span class="syntax-iterate">samples</span>, <span class="syntax-select">x="wind", y="count"</span>)</code><div class="syntax-key"><span class="syntax-result">returned figure</span><span class="syntax-iterate">source table</span><span class="syntax-select">column names</span></div></div>

| Python expression | What to look for |
|---|---|
| `import plotly.express as px` | Use the short name `px` for Plotly Express. |
| `px.scatter(df, x="wind", y="count")` | One point per pair of measurements. |
| `px.bar(df, x="site", y="count")` | Compare lengths across categories. Check the number of rows per site. |
| `px.line(df, x="hour", y="count", markers=True)` | Connect observations in the order supplied. |
| `readings.diff()` | For a numeric Series, subtract the preceding value from each value in the current order. |
| `fig.data[0].x`, `fig.data[0].y` | Inspect values that will be plotted. |
| `fig.layout.yaxis.title.text` | Read the displayed quantity and its units. |
| `fig.update_traces(...)` | Change the existing traces. By default, this affects every trace in the figure. |
| `fig.update_layout(...)` | Change a shared setting such as the figure title. |
| `fig.add_annotation(x=9, y=20, text="Peak")` | Point out a location on the chart without adding a measurement. |
| `fig.update_yaxes(...)` | Change a vertical axis setting such as its displayed range. |
| `fig.show()` | Display a figure after constructing it. |

A column name in quotes tells Plotly which field to read from the table.
For example, `x="wind"` uses the values in `samples["wind"]`. An axis
title like `"Wind (km/h)"` is a label for readers. Changing the title
doesn't convert the values.

Some examples pass sequences directly, as in
`px.bar(x=["Park", "Hill"], y=[18, 21])`. With no table to look up,
the first x and y values describe the first bar. The `labels` dictionary
then uses `"x"` and `"y"` as its keys. With a table, use its column
names as keys.

(setup-24)=
### Install Plotly

In **HW6**, select the course Python 3.11.4 interpreter. Open a new VS Code
terminal. Use the {ref}`Lesson 20 notebook setup <local-kernel-setup>` if
you haven't selected a kernel yet.

```sh
python -m pip install plotly==7.2.0 nbformat==5.11.1
python -c "import plotly; print(plotly.__version__)"
python -c "import nbformat; print(nbformat.__version__)"
```

Look for `7.2.0` and `5.11.1`, respectively. Select the same environment in your notebook
and restart a running kernel.

The charts on this page have controls and hover labels. To change
the plotted data, run the Plotly examples in a VS Code notebook.
Editing a browser cell leaves the book's charts unchanged.

(l24-review-charts)=
## Choose the chart that answers the question

Start by writing down what the reader should compare. Then identify
the unit of one observation. That tells you whether to plot the rows
directly or summarize them first.

| Reader’s task | One mark represents | Chart | Check before drawing |
|---|---|---|---|
| Compare sites | One site summary | Bar | More than one sample per site requires a rule for combining them. |
| Look for an association | One pair of measurements | Scatter | Both coordinates must come from the same sample. |
| Track change over time | One reading at one time | Line with markers | Sort by time within each series before connecting observations. |

### Choose what one mark means

The first survey reports a particle count for each site. The second
pairs a wind speed with each count. These are different surveys, so
the first row in one table need not describe the same sample as the
first row in the other. Decide what one mark should represent in each
chart.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Compare locations
:class-card: comparison-card

| Site | Particles per litre |
|---|---:|
| Park | 18 |
| Hill | 21 |
| Mall | 24 |

Each bar represents one location. A line from Park to Hill could
suggest a sequence the data never measured.
:::
:::{grid-item-card} Look for a relationship
:class-card: comparison-card

| Wind (km/h) | Particles per litre |
|---:|---:|
| 6 | 23 |
| 11 | 19 |
| 8 | 21 |

Each mark represents a sample. Wind speed gives a meaningful horizontal position.
:::
::::

### Keep each observation together

A sensor records wind speed and particle count in separate lists.
The first item in each list belongs to the same sample. Predict the
pairs before and after sorting only the counts in descending order.

`zip` gives you an **iterator** that produces one pair at a time.
`list(...)` requests all the pairs and saves them in order. By default,
`zip` stops when the shorter input runs out. With `strict=True`, it
raises `ValueError` if it encounters an extra item in either input.

```{code-cell} python
wind = [4, 8]
particles = [11, 15]
pairs = list(zip(wind, particles, strict=True))
print(pairs)
```

Expected output

```text
[(4, 11), (8, 15)]
```

`zip` pairs items by position, giving a count of 11 at 4 km/h.
With `particles = [15, 11]`, the pairs become `[(4, 15), (8, 11)]`.
Both observations would be wrong. `strict=True` cannot detect the
sort because both lengths stayed the same.
Sorting whole rows of a DataFrame keeps each sample's measurements
together.

### Plotly Express in a notebook

Return to the three wind and particle pairs in the second survey.
The `site` column now identifies each sample. Predict which point
will be furthest right. Read the first trace's coordinates before
looking at the chart.

`px.scatter` builds a figure you can inspect before calling `fig.show()`.
Read `fig.data[0]` in two steps. `fig.data` holds the traces, and `[0]`
selects the first **trace**. A single trace can contain many points.
Within that trace, `trace.x[0]` and `trace.y[0]` give the coordinates
of its first **point**.

| Argument | Where the reader sees its effect |
|---|---|
| `x="wind", y="count"` | The point’s horizontal and vertical positions |
| `hover_name="site"` | The heading when the pointer rests on the point |
| `labels={"wind": "Wind (km/h)", ...}` | Descriptive axis titles and hover labels |
| `title="Afternoon samples"` | The title above the plot |

```python
import pandas as pd
import plotly.express as px

samples = pd.DataFrame({
    "site": ["Park", "Hill", "Mall"],
    "wind": [6, 11, 8],
    "count": [23, 19, 21],
})
fig = px.scatter(
    samples, x="wind", y="count", hover_name="site",
    labels={"wind": "Wind (km/h)", "count": "Particles per litre"},
    title="Afternoon samples",
)
trace = fig.data[0]
print(list(zip(trace.x.tolist(), trace.y.tolist())))
fig.show()
```

<div class="book-plot" data-chart="wind"><label>Draw the samples as <select><option value="markers">Points</option><option value="lines+markers">Points connected in input order</option></select></label><div class="plot-view" aria-label="Wind and particles. Park 6 and 23, Hill 11 and 19, Mall 8 and 21.">Park (6, 23) · Hill (11, 19) · Mall (8, 21)</div></div>

The trace holds the pairs `[(6, 23), (11, 19), (8, 21)]` in input
order. Hill, the second row, lies furthest right because its wind
speed of 11 km/h is the largest. Hover over that point to see Hill's
name and particle count of 19 per litre.

To supply additional detail on demand, insert
`samples["hour"] = [13, 14, 15]` just before calling `px.scatter`,
then add `hover_data=["hour"]` to the call. Hill now shows hour 14
when you point to it. Its coordinates remain `(11, 19)`. An extra
hover field lets a reader inspect a particular sample without adding
another axis or labeling every point.

[Plotly · Hover text and formatting](https://plotly.com/python/hover-text-and-formatting/)

### Follow a row into the figure

In the original run, `fig.data` is a tuple containing one trace.
`fig.data[0]` selects that trace. The trace holds the x and y coordinates
in two arrays. Locate Hill by following the second row into each array.

| Site | Row position | x coordinate | y coordinate |
|---|---:|---|---|
| Park | 0 | `trace.x[0]` → 6 | `trace.y[0]` → 23 |
| Hill | 1 | `trace.x[1]` → 11 | `trace.y[1]` → 19 |
| Mall | 2 | `trace.x[2]` → 8 | `trace.y[2]` → 21 |

Try adding `color="site"` to `px.scatter`. Inspect `len(fig.data)`
and `[t.name for t in fig.data]`. The three site names create three
traces named `"Park"`, `"Hill"` and `"Mall"`. Hill now has its own
one-point trace. Its x coordinate is `fig.data[1].x[0]`. Reading
only the first trace would miss two sites.

:::{admonition} Browser experiment A · Follow a line through the samples
:class: experiment

Switch the chart above to connected points. Identify the segment
that runs from right to left. Compare the two printed segments with
the ones you get after inserting `samples.sort()` before the loop.
:::

```{code-cell} python
samples = [(6, 23), (11, 19), (8, 21)]
for start, end in zip(samples, samples[1:]):
    print(start, "to", end)
```

`samples[1:]` starts at the second observation. Pairing it with
`samples` gives each point and its successor. Here the lists have
lengths three and two. The default `zip` stops at the shorter one,
exactly when the final point runs out of successors. Using
`strict=True` here would raise `ValueError` after the two pairs.
The line runs from
6 to 11 km/h, then back from 11 to 8. Sorting the pairs puts them
in order by wind speed, 6 to 8 to 11. Either path connects distinct
sites. We have no timestamps to establish a sequence or evidence that
wind caused the differences in particle counts. Points alone show the
measured pairs without implying a path.

The same ordering decision matters when computing a change.
For `wind = pd.Series([6, 11, 8])`, `wind.diff()` gives a missing
first entry followed by `5` and `-3`. The first entry has no previous
value. Reordering the speeds to `[6, 8, 11]` gives a missing entry,
`2` and `3`. The second calculation describes gaps between sorted
speeds. Neither calculation measures a change over time at one site.

[pandas · Differences between successive values](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.diff.html)

[Plotly Express overview](https://plotly.com/python/plotly-express/) ·
[Connecting points in a line chart](https://plotly.com/python/line-charts/)

<p class="l01-practice"><strong>Try P24.1</strong> · In <code>practice/lesson24.md</code>, check which units appear in the plant observations.</p>

## Read the baseline before comparing lengths

Return to the survey with 18, 21 and 24 particles per litre. The
measurements stay fixed in both charts below. Compare how long the
Mall bar looks relative to the Park bar on each scale.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Baseline at 0
:class-card: comparison-card

<div class="scale-bars" role="img" aria-label="Park 18, Hill 21, Mall 24. Bar lengths start at zero."><div>Park <b style="width:60%">18</b></div><div>Hill <b style="width:70%">21</b></div><div>Mall <b style="width:80%">24</b></div></div>

Mall has about 1.33 times the count at Park.
:::
:::{grid-item-card} Baseline at 15
:class-card: comparison-card

<div class="scale-bars" role="img" aria-label="Same values with a cropped scale starting at 15. The visible bar for Mall is three times the Park bar."><div>Park <b style="width:20%">18</b></div><div>Hill <b style="width:40%">21</b></div><div>Mall <b style="width:60%">24</b></div></div>

The visible lengths now represent 3, 6 and 9. One bar appears three times as long.
:::
::::

### Distinguish the measurement from the visible length

Predict the visible length of each bar when the axis starts at 15.
Run the cell, then set `baseline = 0` and compare the two ratios.

```{code-cell} python
counts = {"Park": 18, "Hill": 21, "Mall": 24}
baseline = 15
lengths = [value - baseline for value in counts.values()]
print(lengths)
print(lengths[-1] / lengths[0])
```

Expected output

```text
[3, 6, 9]
3.0
```

With a baseline of 15, the Mall bar has visible length 24 − 15 = 9.
The Park bar has length 18 − 15 = 3. The 3-to-1 ratio compares how far
each reading exceeds 15. With a baseline of zero, the visible lengths
are `[18, 21, 24]`, so the ratio is `24 / 18`, about 1.33.

Start bars at zero to compare the measurements themselves. If the
report instead needs the excess above a policy threshold, calculate
that excess explicitly and label the axis “Particles per litre above 15.”

### Change an axis without editing the table

Run the notebook cell with the lower bound at zero. Then replace
`range=[0, 30]` with `range=[15, 30]` and rerun. Predict which part
of the printed output will change. The selector below lets you see
the two scales without changing the notebook.

`fig.update_yaxes(...)` modifies the existing figure. Follow the
attributes after the update. `fig.layout.yaxis.range` reads the two
limits on the vertical axis, while `fig.data[0].y` reads the heights
supplied to the first trace.

```python
import plotly.express as px

fig = px.bar(
    x=["Park", "Hill", "Mall"], y=[18, 21, 24],
    labels={"x": "Site", "y": "Particles per litre"},
    title="Site counts",
)
fig.update_yaxes(range=[0, 30])
print(fig.data[0].y.tolist(), fig.layout.yaxis.range)
fig.show()
```

<div class="book-plot" data-chart="sites"><label>Lower end of the vertical axis <select><option value="0">0 · Full bars</option><option value="15">15 · Cropped bars</option></select></label><div class="plot-view" aria-label="Counts at Park 18, Hill 21 and Mall 24.">Park 18 · Hill 21 · Mall 24</div></div>

`fig.update_yaxes` changes the range in the layout from `(0, 30)` to
`(15, 30)`. The trace still contains `[18, 21, 24]`. To include zero and
let Plotly choose the other end of the scale, replace the range setting
with `fig.update_yaxes(rangemode="tozero")`.
A marker plot on a clearly labeled scale is another option
when small differences are the point of the analysis.

:::{admonition} Browser experiment B · Check for repeated categories
:class: experiment

The site chart had one row per bar. A second sample at Hill now
gives that site two rows. Compare the sum and the mean for Hill.
Then append `"Park"` to the site list and `18` to
the count list to see how a repeated reading affects each statistic.
:::

```{code-cell} python
import pandas as pd

samples = pd.DataFrame({
    "site": ["Park", "Hill", "Mall", "Hill"],
    "count": [18, 21, 24, 19],
})
print(samples.groupby("site")["count"].agg(["size", "sum", "mean"]))
```

Hill has two samples, 21 and 19, with a sum of 40 and a mean of 20.
Mall has the highest individual reading at 24. Adding another 18 for
Park doubles its sum to 36 while its mean stays 18.

Decide what a bar should represent **before** passing a table to
`px.bar`. Multiple rows at one category can appear as stacked marks.
If you want the average concentration by site, compute the means
first so the chart has exactly one row per site.

### Place related bars around a category

Each site now has a morning and an evening reading. The `period`
column identifies the series. Read across each row first. Then
trace the two rows marked `"AM"` into the first series.

```python
import pandas as pd
import plotly.express as px

table = pd.DataFrame({
    "site": ["Alpha", "Beta", "Alpha", "Beta"],
    "period": ["AM", "AM", "PM", "PM"],
    "count": [4, 9, 6, 7],
})
fig = px.bar(table, x="site", y="count", color="period", barmode="group",
             labels={"site": "Site", "count": "Particles per litre"})
print([(t.name, list(t.x)) for t in fig.data])
fig.show()
```

<div class="book-plot" data-chart="groups"><label>Arrange the measurements <select><option value="group">Side by side</option><option value="stack">Stacked</option></select></label><div class="plot-view" aria-label="Alpha has morning and evening values of 4 and 6. Beta has 9 and 7.">Alpha 4 and 6 · Beta 9 and 7</div></div>

The printed result is `[('AM', ['Alpha', 'Beta']), ('PM', ['Alpha', 'Beta'])]`.
Both traces use the same sites. In grouped mode the AM trace comes
first, so the left bar of each pair gives the morning reading.

| Trace | Table positions | x values | y values |
|---|---|---|---|
| AM | 0, 1 | Alpha, Beta | 4, 9 |
| PM | 2, 3 | Alpha, Beta | 6, 7 |

Switch to stacked bars. The tops reach 10 at Alpha and 16 at Beta.
Each height is a sum of two concentrations measured at different
times. Neither height is a measured concentration or a daily average.
Side-by-side bars show that Alpha increased from 4 to 6 while Beta
decreased from 9 to 7.

[Plotly bar charts](https://plotly.com/python/bar-charts/)

<p class="l01-practice"><strong>Try P24.2</strong> · In <code>practice/lesson24.md</code>, measure growth relative to the initial height.</p>

## Return a figure the caller can inspect

Put table preparation ahead of chart construction. Give the caller a
figure so a notebook can display it, a test can inspect it, and an
application can reuse it.

<div class="syntax-strip" role="group" aria-label="A figure has data traces for measured values and a layout for units and titles"><code><span class="syntax-result">fig</span> → <span class="syntax-iterate">data[0].y</span> &nbsp; · &nbsp; <span class="syntax-select">layout.yaxis.title.text</span></code><div class="syntax-key"><span class="syntax-result">figure</span><span class="syntax-iterate">measurements</span><span class="syntax-select">displayed units</span></div></div>

### Check the meaning of a label

A figure stores axis labels separately from the values in a trace.
The distances in this example are in kilometres. Change only the label to
`"Distance (m)"` and predict the last value.

```{code-cell} python
labels = {"distance": "Distance (km)"}
distances = [4, 8, 12]
print(labels["distance"])
print(distances[-1])
```

Expected output

```text
Distance (km)
12
```

After the edit the label reads `Distance (m)`, but the final value is
still 12. The dictionary and the list are independent. To report
12 km as 12,000 m, multiply the distances by 1,000 and update the label.
A chart test needs to check the units and the plotted values together.

### Build a time series with Express

The rooftop sensor now supplies one reading per hour. Time gives the
samples a meaningful order, so a line can show how the count changed.
Trace the figure from its creation inside `trend` to its display in
the notebook. The caller needs the figure to inspect the units.
`return fig` hands that object to the caller. Writing `return fig.show()`
would display the chart and return `None`, leaving the caller without
a figure to test.

```python
import plotly.express as px

def trend(hours, values):
    fig = px.line(
        x=hours, y=values, markers=True, title="Morning samples",
        labels={"x": "Hour", "y": "Particles per litre"},
    )
    fig.update_traces(name="Rooftop", showlegend=True)
    return fig

chart = trend([8, 9, 10], [13, 20, 18])
print(chart.data[0].y.tolist())
print(chart.layout.yaxis.title.text)
chart.show()
```

The argument `markers=True` puts a dot at each measured time.
`fig.update_traces` changes the single trace in this figure.
`name="Rooftop"` supplies its legend entry and `showlegend=True`
asks Plotly to display that entry.

`trend` returns a fresh figure on each call. The two print statements
let the caller check `[13, 20, 18]` and `"Particles per litre"` before
displaying the chart. To save the interactive figure, replace only
the last line with `chart.write_html("morning.html")`. The function
stays the same.

:::{admonition} Browser experiment C · Keep a timestamp attached to its reading
:class: experiment

The logger uploaded the 9 a.m. reading late. Trace the reading of
20 through both printed lists. Compare its hour with the hour it
would get if you sorted only the timestamps.
:::

```{code-cell} python
readings = [(8, 13), (10, 18), (9, 20)]
ordered = sorted(readings)
print(readings)
print(ordered)
print([value for hour, value in ordered])
```

The pairs sort by hour first, giving `[(8, 13), (9, 20), (10, 18)]`.
The peak of 20 belongs at 9 a.m. Sorting only the hours to `[8, 9, 10]`
and keeping the original readings `[13, 18, 20]` would move that peak
to 10 a.m. For a DataFrame, sort rows with `sort_values("hour")`
before plotting.

### Customize one trace with graph objects

Plotly Express returns a `plotly.graph_objects.Figure`. In starter
code, `from plotly.graph_objects import Figure` lets a function use
`-> Figure` as its return hint. For manual control of a trace, the
usual import is `import plotly.graph_objects as go`.

| Operation | Result |
|---|---|
| `px.line(...)` | A figure with at least one trace for these readings |
| `go.Figure()` | An empty figure that can receive traces |
| `go.Scatter(...)` | A single trace. The `mode` option selects points, lines or both. |
| `chart.add_trace(previous)` | Append the trace to the existing figure. |

Keep the figure from Express and add a second trace with its own
drawing instructions. For a comparison with the prior morning, run
this cell **after** the `trend` definition in the same notebook.

```python
import plotly.graph_objects as go

chart = trend([8, 9, 10], [13, 20, 18])
previous = go.Scatter(
    x=[8, 9, 10], y=[16, 14, 17],
    mode="lines+markers", name="Previous morning",
    line={"dash": "dash"}, marker={"symbol": "diamond"},
)
chart.add_trace(previous)
chart.update_xaxes(dtick=1)
print([trace.name for trace in chart.data])
chart.show()
```

<div class="book-plot" data-chart="trend"><div class="plot-view" aria-label="Rooftop readings 13, 20 and 18. Previous morning 16, 14 and 17.">Rooftop 13, 20, 18 · Previous morning 16, 14, 17</div></div>

`chart.add_trace(previous)` keeps the original trace and appends
the comparison series. The printed names are `['Rooftop', 'Previous morning']`.
`dtick=1` places the hour ticks one unit apart. Use the legend to
hide and restore one series. The dashed line and diamond markers
identify the previous morning even without color.

The dictionaries `line={"dash": "dash"}` and
`marker={"symbol": "diamond"}` style only `previous`. Calling
`chart.update_traces(name="Rooftop")` after adding it would rename
**both** traces, leaving the legend ambiguous. To change the shared
heading instead, insert `chart.update_layout(title="Two mornings")`
before `chart.show()`. Inspect `chart.layout.title.text`. It now reads
`"Two mornings"` and the two distinct trace names remain intact.

At 9 a.m. the rooftop reading is 20 and the previous morning's
reading is 14, a difference of 6 particles per litre. The lines
connect the samples. We have no measurements between those times.

### Attach a note to a measurement

An **annotation** is a note on the figure. In the same notebook,
mark the highest rooftop reading. Predict whether the note changes
the number of traces.

```python
chart.add_annotation(x=9, y=20, text="Peak", showarrow=True)
print(len(chart.data), chart.layout.annotations[0].text)
chart.show()
```

The result is `2 Peak`. The arrow points at the data coordinates
`(9, 20)`. Plotly stores the note in the layout, so the two traces
keep all their original measurements. Changing the axis range can move
that point off screen. For a note that belongs to the whole plotting
area, `xref="paper"` and `yref="paper"` use fractions of its width
and height, from 0 at the lower left to 1 at the upper right.

[Plotly · Text and annotations](https://plotly.com/python/text-and-annotations/)

[Learning Data Science §11.6 · Figures and traces](https://learningds.org/ch/11/viz_plotly.html) ·
[Figure structure](https://plotly.com/python/figure-structure/) ·
[Graph objects](https://plotly.com/python/graph-objects/) ·
[Creating and updating figures](https://plotly.com/python/creating-and-updating-figures/)

<p class="l01-practice"><strong>Try P24.3</strong> · In <code>practice/lesson24.md</code>, return a figure that lets a reader compare both growth curves.</p>

### Decide what to test when the chart changes

A design change replaces blue bars with green bars. A screenshot
comparison flags every bar, even though all measurements are intact.
Now imagine a different edit that pairs a value with the wrong site.
The overall range of heights can stay identical. Compare each trace's
paired labels and values before judging the presentation. Then inspect
the rendered chart for clipped text, an honest scale and readable units.
The checks answer different questions.

## Troubleshooting a chart

| Symptom | Inspect | Next step |
|---|---|---|
| A line crosses back on itself | `fig.data[0].x` | Order rows by the meaningful sequence. |
| Only one series appears | `len(fig.data)` and the legend | Check the grouping column and which traces are hidden. |
| A caller receives `None` | Last line of the chart function | Return the figure before displaying it in the caller. |
| The chart looks right with the wrong values | Trace coordinates and axis units | Check the conversion, aggregation and row order independently. |
| No notebook output | Kernel and display call | Restart the selected kernel, run dependencies, then call `fig.show()`. |

## Assignments and submission

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson24.md` and `practice/lesson24.ipynb` | `python check.py --practice 24` |
| Homework | `lesson24.md` and `lesson24.py` | `python check.py --lesson 24` |

The **PEX2 code review** starts Lesson 25. Be ready to explain your
submitted code and your tests. **HW6 is due before Lesson 28.**
