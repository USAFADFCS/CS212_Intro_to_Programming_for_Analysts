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
| Observation | One measured case | One afternoon air sample |
| Encoding | How a value becomes a visible mark | Wind speed determines horizontal position |
| Figure | The whole chart returned to the caller | `fig = px.scatter(...)` |
| Trace | One series of related marks and its drawing instructions | `fig.data[0]` contains the first series |
| Layout | Settings shared across the figure | Title, axes, legend and margins |
| Baseline | Reference from which a length or change is measured | A bar starts at zero, a change starts at an earlier reading |
| Hover label | Details revealed by pointing at a mark | Site name and the two measured values |

### From columns to a figure

<div class="syntax-strip" role="group" aria-label="Plotly Express uses columns from a table to construct a figure"><code><span class="syntax-result">fig</span> = px.scatter(<span class="syntax-iterate">samples</span>, <span class="syntax-select">x="wind", y="count"</span>)</code><div class="syntax-key"><span class="syntax-result">returned figure</span><span class="syntax-iterate">source table</span><span class="syntax-select">column names</span></div></div>

| Python expression | What to look for |
|---|---|
| `import plotly.express as px` | Start with a complete chart built from a table. |
| `px.scatter(df, x="wind", y="count")` | One point per pair of measurements. |
| `px.bar(df, x="site", y="count")` | Compare lengths across categories. Check the number of rows per site. |
| `px.line(df, x="hour", y="count", markers=True)` | Connect observations in the order supplied. |
| `fig.data[0].x`, `fig.data[0].y` | Inspect values that will be plotted. |
| `fig.layout.yaxis.title.text` | Read the displayed quantity and its units. |
| `fig.show()` | Display a figure after constructing it. |

A column name in quotes tells Plotly which field to read from the table.
For example, `x="wind"` uses the values in `samples["wind"]`. An axis
title like `"Wind (km/h)"` is a label for readers. Changing the title
doesn't convert the values.

(setup-24)=
### Install Plotly

In **HW6**, select the course Python 3.11.4 interpreter. Open a new VS Code
terminal. Use the {ref}`Lesson 20 notebook setup <local-kernel-setup>` if
you haven't selected a kernel yet.

```sh
python -m pip install plotly==7.2.0 nbformat==5.11.1
python -c "import plotly, nbformat; print(plotly.__version__, nbformat.__version__)"
```

Look for `7.2.0 5.11.1`. Select the same environment in your notebook
and restart a running kernel. Open `practice/lesson24.md` and
`practice/lesson24.ipynb`. Use a scratch notebook for the examples here.

**On this page**, hover over the charts and use their controls. The
{ref}`Live Code <browser-live>` cells let you change the data and check
your predictions. **In VS Code**, run the Plotly examples to build and
edit the figures themselves. The book's charts keep their original data.

(l24-review-charts)=
## Choose the chart that answers the question

A field team records a site, a wind speed and a particle count for
each air sample. To compare sites, use a bar per site. To see whether
wind speed and particle count vary together, use one point per sample.
These two surveys illustrate how the meaning of a mark determines
the choice of chart.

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
Both observations would be wrong. `strict=True` raises `ValueError`
when the lengths differ, but a sort leaves both lengths unchanged.
Sorting whole rows of a DataFrame keeps each sample's measurements
together.

### Plotly Express in a notebook

For three new samples, predict which point is furthest to the right.
Run this cell in VS Code. Read the first trace's coordinates before
looking at the chart.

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

The chart uses one trace because all three points belong to one series.
Try adding `color="site"`. Now inspect `len(fig.data)` and
`[t.name for t in fig.data]`. The three site names create three
traces. Reading only `fig.data[0]` would miss two sites.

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
`samples` gives each point and its successor. The line runs from
6 to 11 km/h, then back from 11 to 8. Sorting the pairs puts them
in order by wind speed, 6 to 8 to 11. Either path connects distinct
sites. We have no timestamps to establish a sequence or evidence that
wind caused the differences in particle counts. Points alone show the
measured pairs without implying a path.

[Plotly Express overview](https://plotly.com/python/plotly-express/) ·
[Connecting points in a line chart](https://plotly.com/python/line-charts/)

<p class="l01-practice"><strong>Try P24.1</strong> in <code>practice/lesson24.md</code> to compare the units on the two sets of plant measurements.</p>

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

In a VS Code notebook, run this example. Change the lower end of the
range to 15, then print the data and range again.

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

A second team collected another sample at Hill. Compare the sum and
the mean for Hill. Then append `"Park"` to the site list and `18` to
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

Use a separate column to identify which series each row belongs to.
In this notebook example each site has a morning and evening reading.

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

Switch to stacked bars. The tops reach 10 at Alpha and 16 at Beta.
Each height is a sum of two concentrations measured at different
times. Neither height is a measured concentration or a daily average.
Side-by-side bars show that Alpha increased from 4 to 6 while Beta
decreased from 9 to 7.

[Plotly bar charts](https://plotly.com/python/bar-charts/)

<p class="l01-practice"><strong>Try P24.2</strong> in <code>practice/lesson24.md</code> to express growth relative to the initial observation and interpret the sign.</p>

## Return a figure the caller can inspect

Put table preparation ahead of chart construction. Give the caller a
figure so a notebook can display it, a test can inspect it, and an
application can reuse it.

<div class="syntax-strip" role="group" aria-label="A figure has data traces for measured values and a layout for units and titles"><code><span class="syntax-result">fig</span> → <span class="syntax-iterate">data[0].y</span> &nbsp; · &nbsp; <span class="syntax-select">layout.yaxis.title.text</span></code><div class="syntax-key"><span class="syntax-result">figure</span><span class="syntax-iterate">measurements</span><span class="syntax-select">displayed units</span></div></div>

### Check the meaning of a label

Predict the printed label and the last value. Change the label to
`"Distance (m)"` and run the cell again.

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

Run this example in VS Code. Decide which line would need to change if
the notebook should save an interactive report instead of displaying it.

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

`trend` returns a fresh figure on each call. The two print statements
let the caller check `[13, 20, 18]` and `"Particles per litre"` before
displaying the chart. To save the interactive figure, replace only
the last line with `chart.write_html("morning.html")`. The function
stays the same. Writing `return fig.show()` inside `trend` would display
the chart and return `None`, leaving the caller without a figure to test.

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

Plotly Express returns a `plotly.graph_objects.Figure`. You can keep
that figure and add a differently styled trace. For a comparison with
the prior morning, run this cell **after** the `trend` definition in
the same notebook.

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

At 9 a.m. the rooftop reading is 20 and the previous morning's
reading is 14, a difference of 6 particles per litre. The lines
connect the samples. We have no measurements between those times.

[Learning Data Science §11.6 · Figures and traces](https://learningds.org/ch/11/viz_plotly.html) ·
[Graph objects](https://plotly.com/python/graph-objects/) ·
[Creating and updating figures](https://plotly.com/python/creating-and-updating-figures/)

<p class="l01-practice"><strong>Try P24.3</strong> in <code>practice/lesson24.md</code> to keep days paired with measurements and check the labels of both growth trajectories.</p>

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

Save the notebook before checking. Complete unfinished work outside
class and push HW6 before Lesson 28. The **PEX2 code review** starts
Lesson 25. Be ready to explain your submitted code and your tests.
