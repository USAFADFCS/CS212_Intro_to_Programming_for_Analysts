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
| **Observation** | One case represented by a row | A single row records a runner’s age (19 years) and race time (21 minutes). Both measurements describe one runner. |
| **Count** | Number of cases meeting a rule | Four of twenty trials failed. The failure count is 4. |
| **Rate** | Here, the fraction of cases meeting a rule | Four failures in twenty trials give a failure rate of 20%. |
| **Exploration** | Trying different views to look for a pattern | Compare a histogram and a dot plot of commute times to see whether one very long trip skews the distribution. |
| **Explanation** | Showing the evidence for a specific claim | To show when a machine reached its limit, mark the first time its temperature crossed 80 °C on a line chart. |
| **Mark** | A visible item that represents data | On a rainfall chart, a dot at 8 mm above the label “Tuesday” represents Tuesday’s rainfall. |
| **Encoding** | The rule that turns a value into a visual feature | On a rainfall chart, bar height represents depth. A 10 mm bar is twice as tall as a 5 mm bar when both start at zero. |
| **Baseline** | The reference from which a length is measured | A bar from 0 to 8 is twice as long as a bar from 0 to 4. |
| **Plotly** | A Python library for interactive charts | Pointing at a dot on a Plotly map can reveal the population of the city it represents. |
| **Plotly Express** | The part of Plotly that builds a chart from a table in one call | After `import plotly.express as px`, `px.bar(x=["A", "B"], y=[4, 8])` returns a chart with one bar for A and one for B. |
| **Figure** | The chart object a program can inspect or display | A function can return a Plotly figure of daily rainfall. A test can inspect its axis labels before anyone displays the chart. |
| **Trace** | One series of marks and instructions for drawing them | On a chart comparing two airports, one trace draws Denver’s wind speeds and a second draws Seattle’s. |
| **Layout** | Settings shared across the figure | Changing a chart’s title from “Scores” to “Final scores” updates the layout. The plotted scores stay the same. |
| **Hover label** | Details that appear when you point at a mark | Point at a dot on a wind chart and a small box shows “09:00, 6 km/h.” |

### Keywords, functions and methods

A scatterplot pairs two measurements from each row. For example,
a DataFrame `frame` with columns `time` and `value` records 13 particles
per litre after 5 seconds and 20 after 9 seconds.

Import Plotly Express with `import plotly.express as px`. The call
below saves the returned figure as `fig`. A **keyword argument** pairs
an option with its setting. In `x="time"`, `x` selects the horizontal
axis and `"time"` names the column supplying its values.

<div class="syntax-strip" role="group" aria-label="Plotly Express uses columns from a table to construct a figure"><code><span class="syntax-result">fig</span> = px.scatter(<span class="syntax-iterate">frame</span>, <span class="syntax-select">x="time", y="value"</span>)</code><div class="syntax-key"><span class="syntax-result">returned figure</span><span class="syntax-iterate">source table</span><span class="syntax-select">column names</span></div></div>

| Python expression | Example and effect |
|---|---|
| `import plotly.express as px` | Name the Plotly Express module `px` so you can use `px.scatter` to build a scatterplot. |
| `px.scatter(frame, x="time", y="value")` | With Plotly Express imported as `px`, DataFrame `frame` with time/value pairs (5, 13) and (9, 20) gives a figure with dots at those two coordinates. |
| `px.bar(x=["A", "B"], y=[4, 8])` | Plotly Express (`px`) pairs the lists by position and returns a figure with a bar of height 4 for A and 8 for B. Repeated categories can stack. |
| `px.line(x=[2, 1], y=[8, 4], markers=True)` | Plotly Express (`px`) connects (2, 8) to (1, 4) in input order and marks both points. Sort by time first for a time trend. |
| `px.histogram(x=[1, 1, 4])` | Plotly Express (`px`) returns a figure that counts values in intervals. When the chart displays, Plotly chooses the intervals automatically. Both copies of 1 contribute to the same bar. |
| `frame["value"].diff()` | If DataFrame `frame` has values 13 and 20 in column `value`, pandas subtracts the previous row. The first difference is missing and the second is 7. |
| `return fig` | Inside a chart function, send Plotly figure `fig` back to the caller. A test can then read its title without opening a chart window. |
| `assert len(fig.data) == 1` | On a Plotly figure `fig`, `fig.data` holds the traces. This test requires exactly one trace. Two traces raise `AssertionError` even if each contains only one point. |

A figure has **attributes** that hold data and **methods** that act
on the figure. Read `fig.layout.yaxis.title.text` from left to right.
Open the layout, find the vertical axis, then read its title text.
The Plotly update methods below change the figure in place and return
that same figure, so a later call sees the changes.

| Expression | Example and effect |
|---|---|
| `fig.data[0].x`, `fig.data[0].y` | If the first trace of Plotly figure `fig` contains points (5, 13) and (9, 20), index 0 selects that trace. Its x values are 5 and 9 and its y values are 13 and 20. |
| `fig.layout.yaxis.title.text` | If the vertical axis of Plotly figure `fig` reads “Speed (km/h)”, this attribute gives the string `"Speed (km/h)"`. |
| `fig.update_traces(marker_size=9)` | On a Plotly scatterplot `fig` with two traces, this changes both marker sizes to 9 and returns the updated figure. |
| `fig.update_layout(title="Results")` | This returns the Plotly figure `fig` after changing its title to “Results”. The plotted values stay the same. |
| `fig.update_yaxes(range=[0, 30])` | This returns Plotly figure `fig` with the vertical range set to 0 through 30. A point at 35 stays in the data but falls outside the view. |
| `fig.add_annotation(x=9, y=20, text="Peak")` | This adds a note labeled “Peak” at (9, 20) in Plotly figure `fig` and returns the updated figure. You choose the coordinates yourself. |
| `fig.show()` | In a configured notebook, this displays Plotly figure `fig` under the cell and returns `None`. Try pointing at a bar to see its hover label. |

An axis title describes the numbers. It cannot convert their units.
Add `labels={"time": "Time (s)"}` to the scatterplot call to label
the horizontal axis. If you pass lists directly to `px.bar`, as in
`px.bar(x=["A", "B"], y=[4, 8])`, label the axes with
`labels={"x": "Sensor", "y": "Particles per litre"}`. The first
bar pairs sensor A with 4.

Use page 1 of the {download}`Plotly quick reference (PDF) <downloads/plotly-quick-reference.pdf>`
to build a figure and adjust its traces and axes. Page 2 pairs example
charts with the code that creates them.

(setup-24)=
## Install Plotly

In your VS Code workspace, select the course Python 3.11.4 interpreter. Open a new VS Code
terminal. If you need a kernel, follow the {ref}`Lesson 20 notebook setup <setup-20>`.
If the notebook cannot find a package you installed, use the
{ref}`workspace guide <local-kernel-setup>` to compare the Python paths.

```sh
python -m pip install plotly==7.2.0 nbformat==5.11.1
python -c "import plotly; print(plotly.__version__)"
python -c "import nbformat; print(nbformat.__version__)"
```

Terminal output from the two version checks

```text
7.2.0
5.11.1
```

Plotly uses `nbformat` to display figures inside notebooks.

1. Select the same environment in your notebook. Restart the kernel if it is running.
2. Rerun the imports and the cells that build your table. Review {ref}`Lesson 20 on notebook state <l20-notebook-cells-and-the-state-of-a-program>` if a variable disappears.

**In the book** · Compare the paired charts and hover over marks for detail.
Editing a browser cell leaves those charts unchanged.

**In VS Code** · Use a scratch notebook for the chart experiments.
Leave the original figure visible and make the change in a second
cell so you can compare both versions with the same table. Rerun
the plotting call after an edit. A saved picture shows the data from
its last run. Keep the practice notebook for the assigned tasks.

(l24-review-charts)=
## Choose the chart that answers the question

**Start with the comparison.** In Lesson 23 you checked which records
reached a report. To check a chart, follow a record one step farther.
Should it supply a point, contribute to a bar or join a sequence of
measurements? Choose the mark that makes the reader’s comparison easy.

<figure class="lesson-flow">
<figcaption>From a question to a chart someone can check</figcaption>
<ol>
<li><strong>Explore</strong><span>Ask a question. Identify one row and sketch a comparison.</span></li>
<li><strong>Challenge</strong><span>Inspect a surprising point. Try a second view. Check rows, units and scales if the views disagree.</span></li>
<li><strong>Explain</strong><span>Write a checkable claim. Choose the clearest view, label its evidence and state what remains uncertain.</span></li>
</ol>
</figure>

This sequence draws on [Learning Data Science §10.5, Guidelines for
Exploration](https://learningds.org/ch/10/eda_guidelines.html)
and [Cole Nussbaumer Knaflic’s distinction between exploratory
and explanatory analysis](https://www.storytellingwithdata.com/blog/2014/04/exploratory-vs-explanatory-analysis).

| Reader’s task | One mark represents | Chart | Check before drawing |
|---|---|---|---|
| Compare categories | One summary per category | Bar | Choose how to combine repeated observations. |
| Look for an association | One pair of measurements | Scatter | Both coordinates must come from the same observation. |
| Track change over time | One reading at one time | Line with markers | Sort by time within each series before connecting observations. |
| See how measurements cluster | The number of samples in an interval | Histogram | The width and starting point of each interval affect the pattern. |

### Choose what one mark means

In a simulated airfield survey, a cadet team samples airborne
particles at three stations. The **concentration** is the number of
particles per litre of air. All the readings use the same units.

The crew visits Gate, Hill and Ramp twice. In the **morning** the lead
wants to compare locations. In the **afternoon** the crew also measures
wind speed. The question becomes whether stronger winds coincide with
higher concentrations. Use the time of day to keep the two sets of
readings straight.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Morning · Compare sites
:class-card: comparison-card

| Site | Particles per litre |
|---|---:|
| Gate | 18 |
| Hill | 21 |
| Ramp | 24 |

Each bar represents one location. A line from Gate to Hill could
suggest a sequence the data never measured.
:::
:::{grid-item-card} Afternoon · Compare pairs
:class-card: comparison-card

| Site | Wind (km/h) | Particles per litre |
|---|---:|---:|
| Gate | 6 | 23 |
| Hill | 11 | 19 |
| Ramp | 8 | 21 |

Each mark represents a sample. Wind speed gives a meaningful horizontal position.
:::
::::

<div class="plot-pair" id="airfield-questions">
<div class="book-plot" data-chart="survey-am"><strong class="plot-caption">Morning · Compare sites</strong><div class="plot-view" role="img" aria-label="Gate 18, Hill 21 and Ramp 24 particles per litre.">Gate 18, Hill 21 and Ramp 24 particles per litre.</div></div>
<div class="book-plot" data-chart="survey-pm"><strong class="plot-caption">Afternoon · Pair wind and count</strong><div class="plot-view" role="img" aria-label="Wind speed and particles per litre at Gate (6, 23), Hill (11, 19) and Ramp (8, 21).">Wind speed and particles per litre at Gate (6, 23), Hill (11, 19) and Ramp (8, 21).</div></div>
</div>

Find Hill in each view. The height of its morning bar gives the
concentration, 21 particles per litre. To find Hill in the afternoon
plot, look for the point at 11 km/h. Its height gives the concentration
measured at that same visit, 19 particles per litre.

Ramp has the highest morning concentration. In the afternoon, the
windiest site, Hill, has the lowest concentration. These three pairs
show lower concentrations at higher wind speeds. Check the pairing before interpreting the pattern.

### Keep each observation together

When two lists describe the same observations, `zip` pairs their
entries by position. It returns an **iterator**, which produces one
pair at a time. `list(...)` collects those pairs in order. By default,
`zip` stops when the shorter input runs out. With `strict=True`, it
raises `ValueError` if either input has an extra item.

Take just Gate and Hill from the afternoon survey. A sensor stores
one list per measurement. Both lists must use the same site order.

| Site | Wind (km/h) | Particles per litre |
|---|---:|---:|
| Gate | 6 | 23 |
| Hill | 11 | 19 |

Predict the pairs before and after sorting only the particle counts
in ascending order. Would the lengths still match?

```{code-cell} python
# Keep both lists in the same site order.
wind = [6, 11]
particles = [23, 19]

# Reject unmatched readings instead of dropping them.
pairs = list(zip(wind, particles, strict=True))

print(pairs)
```

Expected output

```text
[(6, 23), (11, 19)]
```

Gate pairs 6 km/h with 23 particles per litre. Try
`particles = [19, 23]`. The output becomes `[(6, 19), (11, 23)]`.
That would give Gate the count from Hill and Hill the count from Gate.
The two points would now suggest that concentration rose with wind.
`strict=True` cannot detect this reversal because the lengths stayed
the same. Sorting whole rows of a DataFrame keeps each sample together.

(plotly-express-in-a-notebook)=
### Build and inspect a scatterplot with Plotly Express

`px.scatter` builds a figure you can inspect before calling `fig.show()`.
Read `fig.data[0]` in two steps. `fig.data` holds the traces, and `[0]`
selects the first trace. Save it with `trace = fig.data[0]`.
The entries `trace.x[0]` and `trace.y[0]` give the coordinates of
the first **point**. You need that second index because one trace can
hold all three sites.

Use **all three afternoon sites** again. The DataFrame `samples`
stores each station name in `site`, wind speed in `wind` and particle
concentration in `count`. Choose the columns and labels before drawing
the chart.

| Argument | Where the reader sees its effect |
|---|---|
| `x="wind", y="count"` | The point’s horizontal and vertical positions |
| `hover_name="site"` | The heading when the pointer rests on the point |
| `labels={"wind": "Wind (km/h)", ...}` | Descriptive axis titles and hover labels |
| `title="Afternoon samples"` | The title above the plot |

| `site` | `wind` (km/h) | `count` (particles per litre) |
|---|---:|---:|
| Gate | 6 | 23 |
| Hill | 11 | 19 |
| Ramp | 8 | 21 |

Which point will lie furthest right? Trace each row into the two arrays.
The call to `.tolist()` converts each array into a Python list for
pairing and printing. Run this Plotly cell in your VS Code scratch notebook.

```python
import pandas as pd
import plotly.express as px

# Keep the site and both measurements together in each row.
samples = pd.DataFrame({
    "site": ["Gate", "Hill", "Ramp"],
    "wind": [6, 11, 8],
    "count": [23, 19, 21],
})

# Plot each pair and show its site name when the pointer hovers.
fig = px.scatter(
    samples,
    x="wind",
    y="count",
    hover_name="site",
    labels={"wind": "Wind (km/h)", "count": "Particles per litre"},
    title="Afternoon samples",
)

# Check the coordinate pairs before displaying the figure.
trace = fig.data[0]

print(list(zip(trace.x.tolist(), trace.y.tolist())))
fig.show()
```

Notebook output

```text
[(6, 23), (11, 19), (8, 21)]
```

<div class="book-plot" data-chart="wind"><label>Draw the samples as <select><option value="markers">Points</option><option value="lines+markers">Points connected in input order</option></select></label><div class="plot-view" aria-label="Wind and particles. Gate 6 and 23, Hill 11 and 19, Ramp 8 and 21.">Gate (6, 23) · Hill (11, 19) · Ramp (8, 21)</div></div>

The trace follows table order. Hill is second in the table and farthest
right on the chart because its wind speed, 11 km/h, is largest.
Hover to check its concentration of 19 particles per litre. Choose
**Points connected in input order**. The line doubles back from Hill
to Ramp because 8 follows 11 in the table.

**Add an hour without another axis in your notebook.**

1. Insert `samples["hour"] = [13, 14, 15]` just before `px.scatter`.
2. Add `hover_data=["hour"]` to the plotting call.
3. Rerun the plotting cell and hover over Hill. The point stays at `(11, 19)` and now shows hour 14.

[Plotly · Hover text and formatting](https://plotly.com/python/hover-text-and-formatting/)

(l24-follow-a-row-into-the-figure)=
### Follow a row into the figure

In the original run, `fig.data` is a tuple containing one trace.
`fig.data[0]` selects that trace. The trace holds the x and y coordinates
in two arrays. Locate Hill by following the second row into each array.

| Site | Row position | x coordinate | y coordinate |
|---|---:|---|---|
| Gate | 0 | `trace.x[0]` → 6 | `trace.y[0]` → 23 |
| Hill | 1 | `trace.x[1]` → 11 | `trace.y[1]` → 19 |
| Ramp | 2 | `trace.x[2]` → 8 | `trace.y[2]` → 21 |

Try adding `color="site"` to `px.scatter`. Inspect `len(fig.data)`
and `[t.name for t in fig.data]`. The three site names create three
traces named `"Gate"`, `"Hill"` and `"Ramp"`. Hill now has its own
one-point trace. Its x coordinate is `fig.data[1].x[0]`. Reading
only the first trace would miss two sites.

### Turn an exploratory plot into an explanation

<figure class="lesson-fork">
<figcaption>Same three afternoon samples · two different jobs</figcaption>
<div>
<div><strong>Explore the pattern</strong><span>As wind increases, particle count falls. Read the pairs in order — (6, 23), (8, 21), (11, 19).</span></div>
<div><strong>Explain it on paper</strong><span>Help the crew lead find the windiest station without hovering. Put the name beside the point.</span></div>
</div>
</figure>

**Limit the claim.** The site changes with every reading. These three
measurements cannot establish cause or tell us how often this happens.

1. In your VS Code notebook, build a fresh figure with `px.scatter`. Use `text="site"` for names.
2. In `update_traces`, set `textposition` and give `marker_symbol` one shape per point in trace order.
3. Leave room for labels with the two axis calls. Predict which coordinates change when you emphasize Hill.

```python
import pandas as pd
import plotly.express as px

# Each point comes from one site’s paired measurements.
samples = pd.DataFrame({
    "site": ["Gate", "Hill", "Ramp"],
    "wind": [6, 11, 8],
    "count": [23, 19, 21],
})

# Use the site column to label the points directly.
brief = px.scatter(
    samples,
    x="wind",
    y="count",
    text="site",
    labels={"wind": "Wind (km/h)", "count": "Particles per litre"},
    title="Hill had the fastest wind",
)

# Make the site names visible without hovering.
brief.update_traces(
    textposition="top center",
    marker_symbol=["circle", "diamond", "circle"],
)

# Leave room around the points for the labels.
brief.update_xaxes(range=[4, 13])
brief.update_yaxes(range=[17, 25])

# Verify the order of the labels and the second point.
print(list(brief.data[0].text))
print(brief.data[0].x[1], brief.data[0].y[1])
brief.show()
```

Notebook output

```text
['Gate', 'Hill', 'Ramp']
11 19
```

<div class="book-plot" data-chart="wind-summary"><div class="plot-view" aria-label="Hill, marked with a diamond, recorded 11 kilometres per hour and 19 particles per litre. Gate recorded 6 and 23. Ramp recorded 8 and 21.">Hill had the fastest wind. Gate (6, 23) · Hill (11, 19) · Ramp (8, 21)</div></div>

Hill stays at **(11, 19)**. The rightmost point has the highest wind speed.
The second entry in `marker_symbol` is `"diamond"`, so Hill gets
the diamond because it occupies the second row. Insert
`samples = samples.iloc[[1, 0, 2]]` just before `brief = px.scatter(...)`
to put Hill first and Gate second. Predict which site gets the diamond.

| Encoding | After reordering | Why |
| --- | --- | --- |
| `text="site"` | Hill follows its point. | Names come from the same rows as the coordinates. |
| Fixed symbol list | Gate gets the diamond. The last print call now shows `6 23`. | Both the symbol list and the print call use position. |

**Keep the diamond on Hill.** Replace the fixed list with
`["diamond" if name == "Hill" else "circle" for name in samples["site"]]`.
The comprehension chooses a symbol for each site in the current row
order. Hill now comes first, so the diamond comes first. The print
call still reads position 1 and shows Gate’s coordinates. The next
check expects Hill at position 1, so remove the `iloc` line and rerun
the plotting cell before checking the figure.

Apply three tests before sharing a figure.

- **Proximity.** Put the name close to its own point. Readers can see the
  match even in a printout with no hover labels.
- **Similarity.** The two circles look like a group. The diamond draws
  attention to Hill even when every point has the same color. A caption
  can also give the exact reading, 19 particles per litre at 11 km/h.
- **Graphical integrity.** Check the comparison against the source
  values. Remove decoration that competes with the evidence. Keep
  the units, scale and context a reader needs to verify the claim.

The first two are [Gestalt principles of grouping, illustrated by
UC Davis in §18.5.5](https://ucdavisdatalab.github.io/adventures_in_data_science/chapters/week05/data-visualization-principles.html).
The last test applies Edward Tufte’s guidance on graphical integrity and
**data-ink**, the marks that convey the data, in
[The Visual Display of Quantitative Information](https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/).

(l24-check-the-figure-itself)=
### Check the figure itself

An `assert` statement checks one condition. A true condition produces
no output. A false one raises `AssertionError` and stops the cell.
Check the coordinates, site name and axis units against the source.

The crew lead needs a plot with wind on the horizontal axis.
A chart that swaps the columns can still look reasonable. Run this
cell in the notebook where you built `brief`. Check Hill’s coordinates
and the units separately.

```python
# Index zero selects the first trace in the finished chart.
trace = brief.data[0]

# Check both the location and the label of the second point.
assert (trace.x[1], trace.y[1], trace.text[1]) == (11, 19, "Hill")
assert brief.layout.yaxis.title.text == "Particles per litre"

print("Hill and units checked")
```

Notebook output

```text
Hill and units checked
```

Both checks pass for the original order. In the plotting cell, use
`x="count"` and `y="wind"`. Swap the two axis ranges so all three points
remain visible. Rerun the plotting cell, then the check. The first
assertion now fails.

<div class="plot-pair" id="hill-axes">
<div class="book-plot" data-chart="hill-x"><strong class="plot-caption">Wind on x · Hill at (11, 19)</strong><div class="plot-view" role="img" aria-label="Hill is the rightmost point. Wind is horizontal and concentration is vertical.">Hill is the rightmost point. Wind is horizontal and concentration is vertical.</div></div>
<div class="book-plot" data-chart="hill-y"><strong class="plot-caption">Wind on y · Hill at (19, 11)</strong><div class="plot-view" role="img" aria-label="Hill is the highest point. Concentration is horizontal and wind is vertical.">Hill is the highest point. Concentration is horizontal and wind is vertical.</div></div>
</div>

**Both plots slope down.** Hill is now at `(19, 11)`, which puts it
highest instead of farthest right. Swapping only the columns would
put every point outside the old limits. Check the titles and the
coordinates separately.

1. Run the original plotting cell. In a separate cell, run `brief.update_yaxes(title_text="Particles per millilitre")`. Rerun the checks. The coordinates pass and the units fail.
2. To test label visibility on the original chart, rerun the original plotting cell. Then run `brief.update_traces(mode="markers")` and `brief.show()`. All names disappear.
3. Inspect `list(brief.data[0].text)`. All three names are still stored. The trace’s `mode` controls whether Plotly draws them.

### Decide whether to connect points

A line joins successive points in **input order**. In this browser
cell, `samples` is a list of coordinate pairs. The slice `samples[1:]`
starts at Hill, the second point. In `zip(samples, samples[1:])`, the
first pair therefore runs from Gate to Hill. Each pair supplies the
start and end of one segment.

| Input position | Site | (Wind speed, particles per litre) |
|---:|---|---|
| 0 | Gate | (6, 23) |
| 1 | Hill | (11, 19) |
| 2 | Ramp | (8, 21) |

:::{admonition} Browser experiment A · Follow a line through the samples
:class: experiment

Predict which segment runs from right to left. Compare the two printed
segments with the ones you get after inserting `samples.sort()` before
the loop. The two plots below number the points in the order drawn.
:::

```{code-cell} python
# Read each pair as wind speed and particle count.
samples = [(6, 23), (11, 19), (8, 21)]

# Pair each observation with the one immediately after it.
for start, end in zip(samples, samples[1:]):
    print(start, "to", end)
```

Expected output

```text
(6, 23) to (11, 19)
(11, 19) to (8, 21)
```

<div class="plot-pair" id="wind-paths">
<div class="book-plot" data-chart="wind-file"><strong class="plot-caption">File order · 6 → 11 → 8</strong><div class="plot-view" role="img" aria-label="The path goes from Gate to Hill and back toward Ramp. Vertex 2 is to the right of vertex 3.">The path goes from Gate to Hill and back toward Ramp. Vertex 2 is to the right of vertex 3.</div></div>
<div class="book-plot" data-chart="wind-sort"><strong class="plot-caption">Sorted by wind · 6 → 8 → 11</strong><div class="plot-view" role="img" aria-label="Gate to Ramp to Hill. Vertex 2 is between 1 and 3.">Gate to Ramp to Hill. Vertex 2 is between 1 and 3.</div></div>
</div>

**Follow 1 → 2 → 3.** The first line nearly retraces itself. Reordering
the same points changes both the path and the differences. After
`samples.sort()`, the first segment goes from `(6, 23)` to `(8, 21)`
and the second goes from `(8, 21)` to `(11, 19)`. Neither runs back
toward the left.

To check the horizontal steps numerically, use `import pandas as pd`
and put the speeds in `wind = pd.Series([6, 11, 8])`. The method `wind.diff()`
subtracts the previous entry. The step from Hill to Ramp is
8 − 11 = −3 km/h, which explains the move to the left.

| Pair order | Wind speed (km/h) | `wind.diff()` | What the numbers describe |
| --- | --- | --- | --- |
| File order | 6 → 11 → 8 | missing, +5, −3 | Steps forward and back across the plot |
| Sorted by wind | 6 → 8 → 11 | missing, +2, +3 | Gaps between ordered speeds |

**Why only two segments?** `zip(samples, samples[1:])` pairs three
points with two successors. The last point has no successor. Ordinary
`zip` stops after two pairs. With `strict=True` the unequal lengths
would raise `ValueError`.

For consecutive pairs, Python also provides `pairwise`. After
`from itertools import pairwise`, you can write
`for start, end in pairwise(samples):` with the same loop body.
It pairs each point with its successor without copying a slice.
Use `zip` when the two inputs come from separate sequences, such
as wind speeds and particle counts.

**Why is the first change missing?** Gate is first in both orders.
There is no earlier entry to subtract from 6.

**Which chart is defensible?** These are different locations. Even
with visit times, neither sequence tells you how wind changed at one
site. Use points alone to avoid implying a path.

[pandas · Differences between successive values](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.diff.html)

[Plotly Express overview](https://plotly.com/python/plotly-express/) ·
[Connecting points in a line chart](https://plotly.com/python/line-charts/)

### Count observations in intervals

Suppose the lead now asks how many afternoon readings fall in each
range of concentrations. Wind and site no longer determine where to
place a reading. Each sample adds one to the count for its interval.

A **bin** is one interval of a histogram. In `xbins`, `start` is
the first boundary, `end` the final boundary here and `size` the
interval width. With width 3, the first interval starts at 17.5 and
ends just before 20.5. Half-unit boundaries put whole-number readings
unambiguously on one side.

| Afternoon sample | Gate | Hill | Ramp |
|---|---:|---:|---:|
| Particles per litre | 23 | 19 | 21 |

How many measurements fall below 20.5? Predict the two bar heights,
then run the histogram in your VS Code notebook. Compare the bars
with the values stored in the trace. Keep the axes
fixed for both plots. The `range` setting gives the displayed limits.
Use `tick0` to position the first tick and `dtick` to set the gap
between ticks. One step on the vertical axis is one sample.

```python
import plotly.express as px

# Give Plotly the individual readings to count in intervals.
distribution = px.histogram(
    x=[23, 19, 21],
    labels={"x": "Particles per litre"},
)

# Fix the bin boundaries so the counts are reproducible.
distribution.update_traces(xbins={"start": 17.5, "end": 23.5, "size": 3})

# Align axis ticks with the interval edges.
distribution.update_xaxes(range=[17.5, 23.5], tick0=17.5, dtick=3)
distribution.update_yaxes(
    title="Number of samples", range=[0, 3.4], dtick=1
)

# Check the raw readings stored in the trace before plotting.
print(distribution.data[0].x.tolist())
distribution.show()
```

Notebook output

```text
[23, 19, 21]
```

Compare the original width with the result of changing only `size` to 6.

<div class="plot-pair" id="bin-widths">
<div class="book-plot" data-chart="airfield-bins"><strong class="plot-caption">Width 3 · Two intervals</strong><div class="plot-view" role="img" aria-label="One sample between 17.5 and 20.5. Two between 20.5 and 23.5.">One sample between 17.5 and 20.5. Two between 20.5 and 23.5.</div></div>
<div class="book-plot" data-chart="bins-wide"><strong class="plot-caption">Width 6 · One interval</strong><div class="plot-view" role="img" aria-label="All three samples are in the single interval from 17.5 to 23.5.">All three samples are in the single interval from 17.5 to 23.5.</div></div>
</div>

The trace holds the original readings. Plotly counts them when it draws
the histogram. The bin from 17.5 up to 20.5 contains just 19. The next
contains 21 and 23. The two heights are **1** and **2**. Change
`"size": 3` to `"size": 6` and all three observations fall in one
bin. The input values stay the same. Three measurements are enough to
check the arithmetic and too few to establish a typical distribution.

[Plotly · Histograms and bin settings](https://plotly.com/python/histograms/)

## Read the baseline before comparing lengths

A bar encodes a value by its **length**. When the bottom of the
axis hides part of a bar, readers see only the length above that
baseline. Use the original **morning** readings at Gate, Hill and Ramp.

| Station | Gate | Hill | Ramp |
|---|---:|---:|---:|
| Particles per litre | 18 | 21 | 24 |

Keep all three measurements fixed. Compare the length of the Ramp
bar with the Gate bar on each scale.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Baseline at 0
:class-card: comparison-card

<div class="scale-bars" role="img" aria-label="Gate 18, Hill 21, Ramp 24. Bar lengths start at zero."><div>Gate <b style="width:60%">18</b></div><div>Hill <b style="width:70%">21</b></div><div>Ramp <b style="width:80%">24</b></div></div>

Ramp has about 1.33 times the count at Gate.
:::
:::{grid-item-card} Baseline at 15
:class-card: comparison-card

<div class="scale-bars" role="img" aria-label="Same values with a cropped scale starting at 15. The visible bar for Ramp is three times the Gate bar."><div>Gate <b style="width:20%">18</b></div><div>Hill <b style="width:40%">21</b></div><div>Ramp <b style="width:60%">24</b></div></div>

Only 3 units of Gate’s bar and 9 units of Ramp’s bar remain visible. Ramp now looks three times as high.
:::
::::

### Distinguish the measurement from the visible length

For these three bars, subtract the bottom of the visible axis from
each reading. The list comprehension does that once for each value
in the dictionary, in station order. `lengths[-1] / lengths[0]`
compares the last bar with the first.

Predict the visible length of each bar when the axis starts at 15.
Run the cell, then set `baseline = 0` and compare the two ratios.

```{code-cell} python
# Set one common starting height for all three bars.
counts = {"Gate": 18, "Hill": 21, "Ramp": 24}
baseline = 15

# Only the part above the baseline is visible.
lengths = [value - baseline for value in counts.values()]

# Compare the visible lengths for Ramp and Gate.
print(lengths)
print(lengths[-1] / lengths[0])
```

Expected output

```text
[3, 6, 9]
3.0
```

With a baseline of 15, the Ramp bar has visible length 24 − 15 = 9.
The Gate bar has length 18 − 15 = 3. The 3-to-1 ratio compares how far
each reading exceeds 15. With a baseline of zero, the visible lengths
are `[18, 21, 24]`, so the ratio is `24 / 18`, about 1.33.

Start bars at zero to compare the measurements themselves. If the
report instead needs the excess above a policy threshold, calculate
that excess explicitly and label the axis “Particles per litre above 15.”

(l24-change-an-axis-without-editing-the-table)=
### Change an axis without editing the table

`fig.update_yaxes(...)` changes a setting on the existing figure.
`fig.layout.yaxis.range` reads the two limits on the vertical axis.
`fig.data[0].y` reads the heights supplied to the first trace.

Run the notebook cell with the lower bound at zero. Predict which
part of the printed output will change when you raise the lower bound.
Replace `range=[0, 30]` with `range=[15, 30]` and rerun. The selector
below lets you see both scales without changing the notebook.

```python
import plotly.express as px

# Use a separate bar for each site.
fig = px.bar(
    x=["Gate", "Hill", "Ramp"], y=[18, 21, 24],
    labels={"x": "Site", "y": "Particles per litre"},
    title="Site counts",
)

# Set the visible range and inspect it beside the stored values.
fig.update_yaxes(range=[0, 30])
print(fig.data[0].y.tolist(), fig.layout.yaxis.range)
fig.show()
```

Notebook output

```text
[18, 21, 24] (0, 30)
```

<div class="book-plot" data-chart="sites"><label>Lower end of the vertical axis <select><option value="0">0 · Full bars</option><option value="15">15 · Cropped bars</option></select></label><div class="plot-view" aria-label="Counts at Gate 18, Hill 21 and Ramp 24.">Gate 18 · Hill 21 · Ramp 24</div></div>

**Check the scale.** `fig.update_yaxes` shifts the range from `(0, 30)`
to `(15, 30)`. The trace still holds `[18, 21, 24]`. For a zero baseline
and an automatic upper limit, replace the entire `update_yaxes` line
with `fig.update_yaxes(rangemode="tozero")` and rebuild `fig` from
the top of the cell. The printed range is now `None`. Plotly chooses
the limits when it draws the bars. Adding `rangemode` to the existing
figure would leave the explicit range in place.

(compare-sites-with-different-numbers-of-readings)=
### Aggregate repeated observations before plotting

**What if Hill reported twice?** Add one reading to the three morning
samples for this experiment only. A bar chart can stack rows that
share a location. For a mean concentration, prepare one row per site.

<figure class="lesson-flow">
<figcaption>One bar per site</figcaption>
<ol>
<li><strong>Group</strong><span><code>groupby("site")</code> collects readings at the same location.</span></li>
<li><strong>Summarize</strong><span><code>agg</code> computes group size, sum and mean. Select <code>"mean"</code> for the heights.</span></li>
<li><strong>Label</strong><span><code>.reset_index()</code> returns site names to a column for display.</span></li>
</ol>
</figure>

In `samples.groupby("site")["count"]`, `"count"` is the name of
the column containing concentrations. The result is a
`SeriesGroupBy` object that keeps track of which readings belong to each
site. Calling `.agg(["size", "sum", "mean"])` on that object returns a DataFrame
with one row per site and three results. Read `size` as the number of samples, `sum` as
the sum of their readings and `mean` as the average concentration.
`report["mean"]` keeps the site names as row labels, so `means["Hill"]`
retrieves the height of the Hill bar.

| Sample | Site | Count (particles per litre) |
|---|---|---:|
| s1 | Gate | 18 |
| s2 | Hill | 21 |
| s3 | Ramp | 24 |
| s4 | Hill | 19 |

:::{admonition} Browser experiment B · Check for repeated categories
:class: experiment

Compare Hill with Ramp. Which would have the taller bar if the chart
used the sum? Which would lead if it used the mean?
:::

```{code-cell} python
import pandas as pd

# Each row is one reading. A site can appear more than once.
samples_data = {
    "site": ["Gate", "Hill", "Ramp", "Hill"],
    "count": [18, 21, 24, 19],
}
samples = pd.DataFrame(samples_data, index=["s1", "s2", "s3", "s4"])

# Compare the number of samples, total and average by site.
report = samples.groupby("site")["count"].agg(
    ["size", "sum", "mean"]
)
means = report["mean"]

# Show site names as a column alongside the summary values.
print(report.reset_index())
```

Expected output

```text
   site  size  sum  mean
0  Gate     1   18  18.0
1  Hill     2   40  20.0
2  Ramp     1   24  24.0
```

If Live Code shows a PyArrow warning on the first pandas import,
look below it for the printed result.

Compare the `sum` and `mean` columns on the same vertical scale.
Only the bar for a site with more than one reading changes here.

<div class="plot-pair" id="site-summary">
<div class="book-plot" data-chart="site-sum"><strong class="plot-caption">Sum · Hill appears highest</strong><div class="plot-view" role="img" aria-label="The sum of the readings is 18 at Gate, 40 at Hill and 24 at Ramp.">The sum of the readings is 18 at Gate, 40 at Hill and 24 at Ramp.</div></div>
<div class="book-plot" data-chart="site-mean"><strong class="plot-caption">Mean · Ramp is highest</strong><div class="plot-view" role="img" aria-label="Mean particles per litre are 18 at Gate, 20 at Hill and 24 at Ramp.">Mean particles per litre are 18 at Gate, 20 at Hill and 24 at Ramp.</div></div>
</div>

Hill has the largest sum, 21 + 19 = 40, partly because the crew
sampled it twice. For the brief, use the mean. Hill’s two readings
give 40 ÷ 2 = 20 particles per litre. Ramp now leads with 24.
Each bar gets its height from one entry in `means`.

**Predict which bar changes.** Apply each correction to the previous
table. A sample can move between sites. Check both averages before
choosing a bar.

<div id="airfield-means" class="predict-change" data-context="Airfield" role="group" aria-label="Predict which site’s mean concentration changes">
<div class="predict-source">
<strong data-question>Which bar changes height?</strong>
<table data-inputs aria-label="Airfield samples in particles per litre">
<thead><tr><th scope="col">ID</th><th scope="col">site</th><th scope="col">count</th></tr></thead>
<tbody>
<tr><th scope="row">s1</th><td>Gate</td><td>18</td></tr>
<tr><th scope="row">s2</th><td>Hill</td><td>21</td></tr>
<tr><th scope="row">s3</th><td>Ramp</td><td>24</td></tr>
<tr><th scope="row">s4</th><td>Hill</td><td>19</td></tr>
</tbody>
</table>
<table data-measures aria-label="Mean particles per litre at each site">
<thead><tr><th scope="col">Bar</th><th scope="col">Height</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>Gate</code></th><td><code>means["Gate"]</code></td><td>18</td></tr>
<tr><th scope="row"><code>Hill</code></th><td><code>means["Hill"]</code></td><td>20</td></tr>
<tr><th scope="row"><code>Ramp</code></th><td><code>means["Ramp"]</code></td><td>24</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="s4" data-column="count" data-value="23" data-after="18 22 24">
<strong>Correct sample s4 from 19 to 23 particles per litre.</strong>
<span>Hill’s mean rises to (21 + 23) ÷ 2 = 22. The four-unit correction raises the bar by only two because Hill has two samples.</span>
</li>
<li data-add='["s5","Gate","24"]' data-after="21 22 24">
<strong>Add sample s5 with a reading of 24 at Gate.</strong>
<span>Gate now has two readings. Its mean rises to (18 + 24) ÷ 2 = 21. Ramp’s reading is also 24, but it belongs to a different sample.</span>
</li>
<li data-row="s5" data-column="site" data-value="Ramp" data-after="18 22 24">
<strong>Correct the site for s5 from Gate to Ramp.</strong>
<span>Gate falls back to 18. Ramp now has two readings of 24. Its sample size doubles while its mean stays at 24.</span>
</li>
<li data-row="s3" data-column="count" data-value="20" data-after="18 22 22">
<strong>Correct the original Ramp sample, s3, from 24 to 20.</strong>
<span>Ramp now averages (20 + 24) ÷ 2 = 22. It ties Hill because Ramp’s bar fell. Neither Hill reading changed.</span>
</li>
</ol>
</div>
</div>

**Check it in code.** Change the last count in the cell from `19`
to `23` and run it. For the next step, insert
`samples.loc["s5"] = ["Gate", 24]` just before the line that assigns `report`.
Rerun, then replace `"Gate"` in that new line with `"Ramp"`. Check
the `size` and `mean` columns together after each run. Finally, change
the third value in the original `count` list (s3) from `24` to `20`.
Leave the new s5 row at `24`.
What if s5 also read 20? Ramp’s mean would be 20 and Hill alone
would have the tallest bar.

### Place related bars around a category

Use **grouped bars** to compare separate series at each location.
`color="period"` makes a trace for each period. `barmode="group"`
places those traces side by side. Stacking adds their heights.

Return to the two **original** surveys, with one reading per site
in each period. Leave out the extra Hill reading and the corrections
you tried in experiment B.

| Position | Site | Period | Particles per litre |
|---:|---|---|---:|
| 0 | Gate | AM | 18 |
| 1 | Hill | AM | 21 |
| 2 | Ramp | AM | 24 |
| 3 | Gate | PM | 23 |
| 4 | Hill | PM | 19 |
| 5 | Ramp | PM | 21 |

In your VS Code notebook, follow the three AM rows into the first
trace of the grouped chart. The print call visits
each trace `t` and pairs its name with its list of sites. Check that
the sites appear in the same order, then compare the two readings at
each site. Which site’s reading increased in the afternoon?

```python
import pandas as pd
import plotly.express as px

# Pair each measurement with its site and time of day.
table = pd.DataFrame({
    "site": ["Gate", "Hill", "Ramp", "Gate", "Hill", "Ramp"],
    "period": ["AM", "AM", "AM", "PM", "PM", "PM"],
    "count": [18, 21, 24, 23, 19, 21],
})

# Each period becomes a separate trace.
fig = px.bar(
    table,
    x="site",
    y="count",
    color="period",
    barmode="group",
    labels={"site": "Site", "count": "Particles per litre"},
)

# Check the group names and site order in the two traces.
print([(t.name, list(t.x)) for t in fig.data])
fig.show()
```

Notebook output

```text
[('AM', ['Gate', 'Hill', 'Ramp']), ('PM', ['Gate', 'Hill', 'Ramp'])]
```

<div class="book-plot" data-chart="groups"><label>Arrange the measurements <select><option value="group">Side by side</option><option value="stack">Stacked</option></select></label><div class="plot-view" aria-label="Morning and afternoon concentrations at the same sites.">Gate 18 and 23 · Hill 21 and 19 · Ramp 24 and 21</div></div>

Both traces use the same sites. The left bar of each pair gives the
morning reading. Only Gate increased, from 18 to 23.

| Trace | Table positions | x values | y values |
|---|---|---|---|
| AM | 0, 1, 2 | Gate, Hill, Ramp | 18, 21, 24 |
| PM | 3, 4, 5 | Gate, Hill, Ramp | 23, 19, 21 |

Select **Stacked** above, or change `barmode="group"` to
`barmode="stack"` in `px.bar` and rerun the cell. The tops now reach
41 at Gate, 40 at Hill and 45 at Ramp. Those heights add concentrations
from different times. They cannot tell you the concentration in a
sample or the average for the day. Switch back to **Side by side**
to compare the two periods.

[Plotly bar charts](https://plotly.com/python/bar-charts/)

(l24-return-a-figure-the-caller-can-inspect)=
## Return a figure the caller can inspect

When Hill had two readings, the choice of sum or mean changed which
site ranked highest. Make that choice while preparing the table.
Then give the chart function the values you want to show. Returning
a figure lets a test inspect it and a notebook display the same result.

<div class="syntax-strip" role="group" aria-label="A figure has data traces for measured values and a layout for units and titles"><code><span class="syntax-result">fig</span> → <span class="syntax-iterate">data[0].y</span> &nbsp; · &nbsp; <span class="syntax-select">layout.yaxis.title.text</span></code><div class="syntax-key"><span class="syntax-result">figure</span><span class="syntax-iterate">measurements</span><span class="syntax-select">displayed units</span></div></div>

### Check the meaning of a label

A figure stores axis labels separately from the values in a trace.
Use the morning readings from Gate, Hill and Ramp. Suppose a reader
asks for particles per **cubic metre**. A cubic metre contains 1,000
litres. Predict the last printed value if you edit only the label.

```{code-cell} python
# Keep the unit label separate from the measured values.
labels = {"count": "Particles per litre"}
counts = [18, 21, 24]

# Look up the unit and inspect the final measurement.
print(labels["count"])
print(counts[-1])
```

Expected output

```text
Particles per litre
24
```

Change the label to `"Particles per cubic metre"`. The last value
is still 24. To express the same concentration per cubic metre,
multiply each value by 1,000. Insert `counts = [v * 1000 for v in counts]`
after the original list assignment. The final value becomes 24000.
A chart test needs to check the units and the plotted values together.

### Build a time series with Express

The earlier wind plot linked different sites when you connected its
points. Now one rooftop sensor stays in place and records a reading
each hour. These observations form a **time series**. A line makes
sense here because the order tells you what happened next. `px.line`
connects points in the order supplied. Use `markers=True` to show
exactly when the sensor recorded a measurement.

<figure class="lesson-fork">
<figcaption>What does the chart function give its caller?</figcaption>
<div>
<div><strong><code>return fig</code></strong><span>A figure. The caller can test the data, display the chart or save it.</span></div>
<div><strong><code>return fig.show()</code></strong><span>The chart appears, but the caller receives <code>None</code> and has no figure to inspect.</span></div>
</div>
</figure>

| Hour | 08:00 | 09:00 | 10:00 |
|---|---:|---:|---:|
| Particles per litre | 13 | 20 | 18 |

Predict the hour and height of the highest point. Define `trend` in
your VS Code notebook so you can reuse it for the next chart. In this function,
`fig.update_xaxes(dtick=1)` puts a tick at each whole hour.

```python
import plotly.express as px

def trend(hours, values):
    # Connect readings in the order supplied by the caller.
    fig = px.line(
        x=hours, y=values, markers=True, title="Morning samples",
        labels={"x": "Hour", "y": "Particles per litre"},
    )

    # Mark every hour and return the chart for inspection.
    fig.update_xaxes(dtick=1)
    return fig

# Build a morning chart in chronological order.
chart = trend([8, 9, 10], [13, 20, 18])

# Verify the measurements and units before showing the chart.
print(chart.data[0].y.tolist())
print(chart.layout.yaxis.title.text)
chart.show()
```

Notebook output

```text
[13, 20, 18]
Particles per litre
```

<div class="book-plot" data-chart="rooftop"><div class="plot-view" aria-label="Rooftop particles per litre at 08:00, 09:00 and 10:00 are 13, 20 and 18.">Rooftop particles per litre at 08:00, 09:00 and 10:00 are 13, 20 and 18.</div></div>

**Read the peak.** The 09:00 marker sits above both neighbors at
20 particles per litre. `dtick=1` places ticks an hour apart.

- **Reuse the chart.** `trend` returns a fresh figure. After checking readings and units, change only the last line to `chart.write_html("morning.html")` to save it.
- **Handle a late upload.** If the 09:00 point arrives last, sort the pairs by hour. Python compares tuple elements from the left, using later elements to break ties.

| Upload order | Hour | Particles per litre |
|---:|---:|---:|
| 1 | 8 | 13 |
| 2 | 10 | 18 |
| 3 | 9 | 20 |

:::{admonition} Browser experiment C · Keep a timestamp attached to its reading
:class: experiment

Trace the reading of 20 through the first two printed lists. Compare
its hour with the hour it would get if you sorted only the timestamps.
:::

```{code-cell} python
# Each pair contains one hour and its observation.
readings = [(8, 13), (10, 18), (9, 20)]

# Sort whole pairs so the hour stays with its reading.
ordered = sorted(readings)

# Compare the two orders, then read off the sorted values.
print(readings)
print(ordered)
print([value for hour, value in ordered])
```

Expected output

```text
[(8, 13), (10, 18), (9, 20)]
[(8, 13), (9, 20), (10, 18)]
[13, 20, 18]
```

In the notebook where you defined `trend`, compare the charts from
`trend([8, 10, 9], [13, 18, 20]).show()` and
`trend([8, 9, 10], [13, 20, 18]).show()`. The first call connects the
readings in upload order. The second follows the clock.

<div class="plot-pair" id="upload-order">
<div class="book-plot" data-chart="roof-upload"><strong class="plot-caption">Upload order · 08 → 10 → 09</strong><div class="plot-view" role="img" aria-label="Connect 8 and 13 to 10 and 18, then back to 9 and 20. The path doubles back.">Connect 8 and 13 to 10 and 18, then back to 9 and 20. The path doubles back.</div></div>
<div class="book-plot" data-chart="roof-time"><strong class="plot-caption">Time order · 08 → 09 → 10</strong><div class="plot-view" role="img" aria-label="The reading rises from 13 to 20 and then falls to 18. The peak is at 09:00.">The reading rises from 13 to 20 and then falls to 18. The peak is at 09:00.</div></div>
</div>

The pairs sort by hour first, giving `[(8, 13), (9, 20), (10, 18)]`.
The peak of 20 belongs at 9 a.m. Sorting only the hours to `[8, 9, 10]`
and keeping the original readings `[13, 18, 20]` would move that peak
to 10 a.m. For a DataFrame, sort rows with `sort_values("hour")`
before plotting.

(l24-customize-one-trace-with-graph-objects)=
### Customize one trace with graph objects

Plotly Express returns a `plotly.graph_objects.Figure`. In starter
code, `from plotly.graph_objects import Figure` lets a function use
`-> Figure` as its return hint. For manual control of a trace, the
usual import is `import plotly.graph_objects as go`. In the example
below, `chart` is a figure for this morning’s readings and `previous`
is a trace for yesterday’s readings.

| Operation | Result |
|---|---|
| `px.line(...)` | A figure with at least one trace for these readings |
| `go.Figure()` | An empty figure that can receive traces |
| `go.Scatter(...)` | A single trace. The `mode` option selects points, lines or both. |
| `chart.add_trace(previous)` | Append the trace to the existing figure. |

`go.Bar` builds one bar trace. For an empty table, check how many
traces Express created before trying to read the first one.

**Compare two mornings at the same rooftop.** The crew wants to see
whether the 09:00 peak also occurred the previous morning. Keep the
Express figure and add a second trace. The legend uses `Rooftop` for
this morning and `Previous morning` for yesterday.

1. Name the only existing trace `"Rooftop"` and set `showlegend=True`. At this point, `update_traces` affects just this morning.
2. Give the second trace `mode="lines+markers"` for a connecting line with a symbol at each reading. Style it independently with `line` and `marker` dictionaries.
3. Add that trace to the figure.

| Hour | This morning (particles per litre) | Previous morning (particles per litre) |
|---|---:|---:|
| 08:00 | 13 | 16 |
| 09:00 | 20 | 14 |
| 10:00 | 18 | 17 |

Which hour shows the biggest gap? Run this cell **after** the
`trend` definition in the same notebook.

```python
import plotly.graph_objects as go

# Name the first trace so readers can identify it in the legend.
chart = trend([8, 9, 10], [13, 20, 18])
chart.update_traces(name="Rooftop", showlegend=True)

# Use a second line style and marker to distinguish days.
previous = go.Scatter(
    x=[8, 9, 10],
    y=[16, 14, 17],
    mode="lines+markers",
    name="Previous morning",
    line={"dash": "dash"},
    marker={"symbol": "diamond"},
)

# Add the comparison to the same axes and check both labels.
chart.add_trace(previous)
print([trace.name for trace in chart.data])
chart.show()
```

Notebook output

```text
['Rooftop', 'Previous morning']
```

<div class="book-plot" data-chart="trend"><div class="plot-view" aria-label="Rooftop readings 13, 20 and 18. Previous morning 16, 14 and 17.">Rooftop 13, 20, 18 · Previous morning 16, 14, 17</div></div>

**At 09:00** today’s reading is 20 and yesterday’s is 14, a difference
of 6 particles per litre. The other gaps are 3 at 08:00 and 1 at
10:00. Hide today’s trace in the legend. Yesterday’s lowest reading
came at 09:00, so the peak did not repeat across the two mornings.
The markers show the measured values. The line
segments span times when nobody took a measurement.

| Change | Scope |
| --- | --- |
| `chart.add_trace(previous)` | Keep the original trace and append the comparison. The legend follows that order. |
| `line={"dash": "dash"}` and `marker={"symbol": "diamond"}` on `previous` | Distinguish the earlier morning without relying on color. |
| `chart.update_traces(name="Rooftop")` after adding the comparison | Renames **both** traces. The legend becomes ambiguous. |
| `chart.update_layout(title="Two mornings")` before `chart.show()` | Changes the shared heading. Check `chart.layout.title.text` and both distinct trace names. |

### Attach a note to a measurement

An **annotation** is a note on a figure. Give `add_annotation` the
point’s coordinates, the note text and `showarrow=True` to draw an
arrow to the point. Use the two-trace figure in the same notebook.
Mark the highest reading, 20 at 09:00. Predict whether the note
changes the number of traces.

```python
# Point to the peak and inspect the note alongside the trace count.
chart.add_annotation(x=9, y=20, text="Peak", showarrow=True)
print(len(chart.data), chart.layout.annotations[0].text)
chart.show()
```

Notebook output

```text
2 Peak
```

<div class="book-plot" data-chart="rooftop-peak"><div class="plot-view" aria-label="The same two morning traces with an arrow marking the peak of 20 particles per litre at 09:00.">The same two morning traces with an arrow marking the peak of 20 particles per litre at 09:00.</div></div>

The `2` counts the traces in `chart.data`. The word `Peak` comes
from the first note in `chart.layout.annotations`. Adding a note
leaves both traces intact. Its arrow points to `(9, 20)`, so a range
that excludes 09:00 hides the point. For a note that belongs to the
whole plot, use `xref="paper"` and `yref="paper"`. With those settings,
`x=0.5, y=1` means the top center of the plotting area.

[Plotly · Text and annotations](https://plotly.com/python/text-and-annotations/)

[Learning Data Science §11.6 · Figures and traces](https://learningds.org/ch/11/viz_plotly.html) ·
[Figure structure](https://plotly.com/python/figure-structure/) ·
[Graph objects](https://plotly.com/python/graph-objects/) ·
[Creating and updating figures](https://plotly.com/python/creating-and-updating-figures/)

(l24-decide-what-to-test-when-the-chart-changes)=
### Decide what to test when the chart changes

| Check | Catches | Can miss |
| --- | --- | --- |
| Compare each label and value in the trace | A height assigned to the wrong site, even when the range stays the same. | Clipped labels or a misleading axis. |
| Inspect the rendered chart | Unreadable units, clipped labels or a misleading axis. | A bar at 19 can look like a bar at 20. Compare its stored height with the source. |

Read the caller’s requirement before testing an empty result. If a
filter keeps no rows, a function could return `go.Figure()` or build
one empty trace with `go.Figure(go.Bar(x=[], y=[]))`. Predict what
happens if a test asks for the first trace in each case.

<figure class="lesson-fork">
<figcaption>Both charts look empty. What does <code>fig.data[0].x</code> do?</figcaption>
<div>
<div><strong>No traces · <code>go.Figure()</code></strong><span>There is no index 0. The expression raises <code>IndexError</code>.</span></div>
<div><strong>One bar trace with empty coordinates</strong><span><code>len(fig.data)</code> is 1. The expression returns an empty sequence.</span></div>
</div>
</figure>

(which-hour-has-more-affected-events)=
## Compare counts and percentages on a chart

Choose the height of a bar to match the question. A **count**
measures volume. A **percentage** describes a share of a group.
Divide the count by the size of its own group and multiply by 100.
The largest count and the largest percentage can belong to different
groups.

For an airport travel desk, one bar represents one local hour when
staff are needed. A 07:15 departure requires support at 06:15, so
it contributes to the 06:00 bar. Compare two other support hours
using the invented data below.

### Make the unit visible

The travel office counts each scheduled arrival or departure as one
event. A cancellation, diversion or delay of at least 15 minutes
makes an event affected. Each row in this invented report summarizes
one local support hour at the same airport.

| Support hour | Scheduled | Affected |
|---|---:|---:|
| 07:00 | 20 | 4 |
| 09:00 | 4 | 2 |

A supervisor can staff one hour. Which hour would cover more affected
events? Which has the higher affected percentage? Read the two lists in
the same hour order as the table.

```{code-cell} python
import pandas as pd

# Each hour has its own number of scheduled events.
hours = pd.DataFrame({
    "hour": [7, 9],
    "scheduled": [20, 4],
    "affected": [4, 2],
})

# Use the scheduled total for each hour.
percent = 100 * hours["affected"] / hours["scheduled"]

# Compare counts and percentages in the same hour order.
print(hours["affected"].tolist())
print(percent.tolist())
```

Expected output

```text
[4, 2]
[20.0, 50.0]
```

Read the axis titles before comparing heights. Each label gives the
number of affected events out of the number scheduled.

<div class="plot-pair" id="desk-comparison">
<div class="book-plot" data-chart="desk-volume"><strong class="plot-caption">Workload · How many?</strong><div class="plot-view" role="img" aria-label="07:00 has 4 affected events out of 20. 09:00 has 2 out of 4.">07:00 has 4 affected events out of 20. 09:00 has 2 out of 4.</div></div>
<div class="book-plot" data-chart="desk-share"><strong class="plot-caption">Share · What percentage?</strong><div class="plot-view" role="img" aria-label="At 07:00, 4 of 20 is 20 percent. At 09:00, 2 of 4 is 50 percent.">At 07:00, 4 of 20 is 20 percent. At 09:00, 2 of 4 is 50 percent.</div></div>
</div>

<figure class="lesson-dots">
<figcaption>One circle per scheduled event · filled circles are affected</figcaption>
<div><strong>07:00</strong><span aria-hidden="true"><i class="marked"></i><i class="marked"></i><i class="marked"></i><i class="marked"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><b>4 of 20 · 20%</b></div>
<div><strong>09:00</strong><span aria-hidden="true"><i class="marked"></i><i class="marked"></i><i></i><i></i></span><b>2 of 4 · 50%</b></div>
</figure>

**Staff for volume** · Choose 07:00 to reach four affected events,
twice as many as at 09:00.

**Compare rates** · At 09:00, 2 of 4 events were affected. If one
more had needed help, the share would rise from 50% to 75%. At 07:00,
one more affected event would raise the share from 20% to 25%.
Keep the group sizes visible so readers can see why one event makes
such a difference at 09:00.

Open `practice/lesson24.ipynb` for the three practice tasks.

<p class="l01-practice"><strong>Try P24.1</strong> · In <code>practice/lesson24.md</code>, compare the shares before choosing a chart.</p>

(put-the-denominator-beside-the-mark)=
### Label each percentage with its group size

Here `n` counts scheduled events in each hour.
A label of 50% could mean two affected events when `n=4` or ten when `n=20`.

- **For HW6**, use zero-based bars for counts. Show each scheduled count on the bar, such as `n=20`. Hover text disappears in a screenshot.
- **For a relationship between two numerical variables**, use a scatterplot.

A label such as “4 of 20” uses two values from the same observation.
Review {ref}`Lesson 23 on reading named fields <l23-pass-one-record-at-a-time-to-another-function>`
to see how to keep them together as you visit rows in order.

<p class="l01-practice"><strong>Try P24.2</strong> · In <code>practice/lesson24.md</code>, label each sample with its size.</p>

(combine-arrivals-and-departures)=
### Combine groups of different sizes

In the {ref}`Lesson 23 pipeline <l23-review-pipeline>`, a summary row
covers one airport, direction and support hour. The helper `for_direction` takes the direction choice. With `"All"`, it combines
arrivals and departures for the same airport and support hour.
Trace the 07:00 bar back to those two rows.

<figure class="lesson-flow">
<figcaption>What does <code>for_direction</code> do with <code>"All"</code>?</figcaption>
<ol>
<li><strong>Read both rows</strong><span>Keep scheduled and affected counts together for each direction.</span></li>
<li><strong>Combine</strong><span>The supplied helper sums each count across directions.</span></li>
<li><strong>Compare</strong><span>Use the single row for that airport and hour to show a count or calculate a rate.</span></li>
</ol>
</figure>

| Invented hour | Scheduled | Affected | Share |
|---|---:|---:|---:|
| Arrivals at 07:00 | 5 | 2 | 40% |
| Departures at 07:00 | 15 | 2 | about 13% |
| Both directions | 20 | 4 | 20% |

Averaging 40% and about 13.3% gives about 26.7%. That gives the five
arrivals as much influence as the fifteen departures. To give each
event the same weight, combine counts first. The combined share is
(2 + 2) ÷ (5 + 15) = 4 ÷ 20 = 20%. With no scheduled events
in one direction, its percentage is undefined. It contributes zero
events to the combined counts.

### Check the plotted evidence in a new setting

Treat the two counts in each hour as a pair. Use scheduled events
for x and affected events for y. The 07:00 observation belongs at
`(20, 4)`. A point at `(4, 20)` would claim that 20 of four scheduled
events were affected. The coordinates have different roles even though
both axes measure events. Check the label, units and paired values
before drawing a conclusion.

<div class="book-plot" data-chart="desk-pairs"><strong class="plot-caption">One point per hour</strong><div class="plot-view" role="img" aria-label="09:00 at 4 scheduled and 2 affected. 07:00 at 20 scheduled and 4 affected.">09:00 at 4 scheduled and 2 affected. 07:00 at 20 scheduled and 4 affected.</div></div>

The rightmost point is 07:00, with 20 scheduled and 4 affected.
At 09:00 the point is `(4, 2)`. Keep each hour label in the same
row as its two counts so sorting the table preserves the labels.
Two hours let you check the coordinates. You would need more hours
and days to describe a typical day.

The supplied `go` alias in `practice/lesson24.ipynb` refers to Plotly’s
graph objects. The return hint `-> go.Figure` describes the object to
give the caller. Express returns this type of figure too. If you use it,
import `plotly.express as px` in the practice notebook. A scratch
notebook has its own imports.

<p class="l01-practice"><strong>Try P24.3</strong> · In <code>practice/lesson24.md</code>, make a scatterplot that lets a reader check the comparison.</p>

(troubleshooting-a-chart)=
## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| A time series doubles back | The rows arrived out of time order. | Inspect `fig.data[0].x` and compare it with the times in the input table. |
| Only one series appears | Two groups share one trace or a trace is hidden. | Check `len(fig.data)`. If both traces exist, inspect the legend. Otherwise, check the grouping column. |
| A caller receives `None` | The function displays the chart without returning it. | Look for `return fig` on the path the function took. Call `fig.show()` in the caller. |
| A chart looks plausible but shows the wrong values | The calculation and axis label use different units or summaries. | Compute one point by hand. Check both trace coordinates and the axis labels against it. |
| No chart appears in the notebook | The kernel has yet to build or display the figure. | Restart the selected kernel, run the setup and chart cells, then call `fig.show()`. |

## Assignments and submission

In HW6, the notebook practice compares two counts in a **scatterplot**.
The graded script returns a **bar chart** for one airport, with a choice
of count or rate. Follow `lesson24.md` to load the supplied `data/hourly.csv`
even if your Lesson 23 export is unfinished. In the `"All"` view,
`for_direction` combines arrivals and departures for you.

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Ungraded practice | `practice/lesson24.md` and `practice/lesson24.ipynb` | `python check.py --practice 24` |
| Homework | `lesson24.md` and `lesson24.py` | `python check.py --lesson 24` |

**Practice** · Restart the kernel, run every cell from the top and save before checking.

**Graded work** · Compare noon with 22:00 at COS in the supplied example.

1. Predict the two heights for one measure. Match each hour to its bar height in the returned figure.
2. Switch measures. Check the axis title as well as both heights.
3. Record help in `DOCUMENTATION.md` or enter `None` for this lesson. Commit and push your graded work.

**HW6 is due before class at Lesson 28.**

**Next lesson** · [Learning an unfamiliar API](lesson25.ipynb) begins with the **PEX2 code review**.
Use your five `DESIGN.md` questions to practice before class. Pick a
requirement and point to the code that meets it. If that requirement
changed, which test would need a different expected result?

The review is individual and lasts 20 minutes. Close the TeachBook and
your repository before it starts. Afterward, you’ll use a small example
to check whether a new library call returns every label the chart needs.

(l24-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-24">
<summary><strong>What fraction of readings meet the limit?</strong><span>Optional · Ungraded · 4 min</span></summary>

The airfield team has six particle readings. A briefing asks what
fraction are **at or below** 21 particles per litre. Count them by
hand first. A reading exactly on the limit qualifies.

| Particles per litre | Gate | Hill | Ramp |
|---|---:|---:|---:|
| Morning | 18 | 21 | 24 |
| Afternoon | 23 | 19 | 21 |

A **histogram** counts readings in each interval. Here each bar
covers one whole-number reading. An **empirical cumulative distribution
function** (ECDF) shows the share of observations up to and including
each value. Think of walking along the bars from left to right,
adding each count to a running total and dividing by six.

**Move the limit** from 20 to 21. Which bar explains the size of
the jump in the cumulative plot? Then try 22. The dashed line shows
the limit on both plots. Read the dot on the step to find the share
that qualifies.

<div class="algorithm-trace" data-trace="airfield" role="group" aria-label="Compare an airfield histogram and cumulative distribution at the same limit">
<p>The ordered readings are 18, 19, 21, 21, 23 and 24. Two of six qualify at 20. Both readings of 21 enter together, so four of six qualify at 21 and at 22.</p>
</div>

**Recreate the cumulative plot in a VS Code notebook.** `px.ecdf`
builds the cumulative plot from the six readings. Set
`ecdfnorm="percent"` to show percentages on the vertical axis.
`add_vline` draws a vertical guide at the chosen limit. To check the
step height independently, `sum` counts one for each reading where
`value <= limit` is true.

```python
import plotly.express as px

# Count qualifying readings directly, including ties at the limit.
readings = [18, 21, 24, 23, 19, 21]
limit = 21
count = sum(value <= limit for value in readings)

print(count, "of", len(readings))

# Compare the curve at the limit with the count above.
fig = px.ecdf(
    x=readings,
    ecdfnorm="percent",
    labels={"x": "Particles per litre"},
)

# Label the percentage scale and mark the chosen limit.
fig.update_yaxes(title="Readings at or below (%)", range=[0, 105])
fig.add_vline(x=limit, line_dash="dot")
fig.show()
```

Notebook output above the plot

```text
4 of 6
```

At a jump, read the **top** of the step. Both readings of 21 count,
so the curve reaches about 67%. The vertical guide marks the question
you asked. Moving it leaves the data and the curve unchanged.

**Try it.** Keep `limit = 21`. Replace the last reading of 21 with
22 in the notebook. Which part of the curve changes?

<details class="beyond-answer">
<summary>Check your prediction</summary>

At 21 the share drops to 3 of 6, or 50%. At 22 it catches up to
4 of 6. The single large jump splits into two smaller jumps. The
diagram above keeps the original observations for comparison.

</details>

[Plotly · Empirical cumulative distribution plots](https://plotly.com/python/ecdf-plots/)

</details>
