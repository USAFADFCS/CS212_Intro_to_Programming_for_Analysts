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
| **Baseline** | The reference from which a length is measured | A bar from 0 to 8 is twice as long as a bar from 0 to 4. |
| **Data-ink ratio** | The fraction of a graphic’s ink that conveys data without repeating it | Shading a bar to look three-dimensional adds ink without showing another measurement. A flat bar shows the same value. |
| **Encoding** | The rule that turns a value into a visual feature | On a rainfall chart, bar height represents depth. A 10 mm bar is twice as tall as a 5 mm bar when both start at zero. |
| **Explanation** | Showing the evidence for a specific claim | To show when a machine reached its limit, mark the first time its temperature crossed 80 °C on a line chart. |
| **Exploration** | Trying different views to look for a pattern | Compare a histogram and a dot plot of commute times to see whether one very long trip skews the distribution. |
| **Figure** | The chart object a program can inspect or display | A function can return a Plotly figure of daily rainfall. A test can inspect its axis labels before anyone displays the chart. |
| **Gestalt grouping** | The tendency to see related items as a group because of their spacing, appearance or connections | Two bars side by side under “Monday” look like a pair when a wider gap separates them from Tuesday’s bars. |
| **Layout** | Settings shared across the figure | Changing a chart’s title from “Scores” to “Final scores” updates the layout. The plotted scores stay the same. |
| **Mark** | A visible item that represents data | On a rainfall chart, a dot at 8 mm above the label “Tuesday” represents Tuesday’s rainfall. |
| **Observation** | One case represented by a row | A single row records a runner’s age (19 years) and race time (21 minutes). Both measurements describe one runner. |
| **Trace** | One series of marks and instructions for drawing them | On a chart comparing two airports, one trace draws Denver’s wind speeds and a second draws Seattle’s. |
| **Visual hierarchy** | The relative prominence of the parts of a display | On a map of bus routes, a bold line for the selected route stands out against thin gray lines for the others. |

### Keywords, functions and methods

**Plotly Express** builds figures from tables. After `import plotly.express as px`, pass a DataFrame and name the columns that supply each axis. In `x="time"`, `x` selects the horizontal axis and `"time"` names the column. A row with `time=5` and `value=13` becomes a point at `(5, 13)`.

<div class="syntax-strip" role="group" aria-label="Plotly Express uses columns from a table to construct a figure"><code><span class="syntax-result">fig</span> = px.scatter(<span class="syntax-iterate">frame</span>, <span class="syntax-select">x="time", y="value"</span>)</code><div class="syntax-key"><span class="syntax-result">returned figure</span><span class="syntax-iterate">source table</span><span class="syntax-select">column names</span></div></div>

| Syntax | Purpose | Example and effect |
|---|---|---|
| `px.bar` | Compare categories | `px.bar(teams, x="team", y="wins")` draws one bar per team when each row holds a team total. |
| `px.scatter` | Pair two measurements | `px.scatter(runs, x="distance", y="time")` gives each run one point. |
| `px.line` | Follow a sequence | `px.line(hourly, x="hour", y="temp")` joins temperatures in row order. Sort the rows by hour first. |
| `px.histogram` | Count observations in intervals | `px.histogram(trips, x="minutes")` groups trips by duration. |
| `fig.data` | Inspect a series | In a one-series scatterplot, `fig.data[0].x` holds all horizontal coordinates. |
| `fig.update_yaxes` | Set the vertical scale | `fig.update_yaxes(rangemode="tozero")` includes zero when Plotly chooses the limits. |
| `return` | Give the caller a figure | A function ending in `return fig` lets a test inspect the plotted values. |
| `fig.show()` | Display the result | In a notebook, `fig.show()` draws the chart under the cell. |

Use page 1 of the {download}`Plotly quick reference (PDF) <downloads/plotly-quick-reference.pdf>`
to build a figure and adjust its traces and axes. Page 2 pairs example
charts with the code that creates them. For more examples, pick a chart in [Plotly’s Python gallery](https://plotly.com/python/) and compare the columns in its example with yours.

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

| What should the reader be able to do? | A useful display | Why it works and what can go wrong |
|---|---|---|
| Look up an exact measurement | Table with units | Read the number directly. Estimating a value between two tick marks costs precision. |
| Rank categories by amount | Bars on a common baseline | Compare aligned lengths. A pie asks readers to distinguish similar angles, and a cropped bar exaggerates differences. |
| Compare two measurements on each item | Scatterplot | Position shows each pair. Separate bar charts force the reader to find the same item twice. |
| Follow one quantity over time | Line with markers | The line leads the eye from one observation to the next. Connecting unrelated places implies a sequence. |
| See where values cluster | Histogram | Adjacent intervals reveal groups and gaps. Wide intervals can hide a gap altogether. |

Claus Wilke’s [examples of visualizing amounts](https://clauswilke.com/dataviz/visualizing-amounts.html) show how order and alignment affect comparisons even when the numbers stay fixed.

### Choose what one mark means

In a simulated airfield survey, a cadet team samples airborne
particles at three stations. The **concentration** is the number of
particles per litre of air. All the readings use the same units.

Each site has two concentration readings. The team also measures wind during the afternoon visit.

| Site | AM particles per litre | PM particles per litre | PM wind (km/h) |
|---|---:|---:|---:|
| Gate | 18 | 23 | 6 |
| Hill | 21 | 19 | 11 |
| Ramp | 24 | 21 | 8 |

**Which site had the highest morning reading?** Compare the tops of the bars. **Did the windiest site have the highest afternoon reading?** Find the rightmost point and check its height. Each view leaves out columns the reader can ignore.

<div class="plot-pair" id="airfield-questions">
<div class="book-plot" data-chart="survey-am"><strong class="plot-caption">Morning · Compare sites</strong><div class="plot-view" role="img" aria-label="Gate 18, Hill 21 and Ramp 24 particles per litre.">Gate 18, Hill 21 and Ramp 24 particles per litre.</div></div>
<div class="book-plot" data-chart="survey-pm"><strong class="plot-caption">Afternoon · Compare wind and concentration</strong><div class="plot-view" role="img" aria-label="Wind speed and particles per litre at Gate (6, 23), Hill (11, 19) and Ramp (8, 21).">Wind speed and particles per litre at Gate (6, 23), Hill (11, 19) and Ramp (8, 21).</div></div>
</div>

Ramp has the tallest morning bar at 24. The rightmost afternoon point is Hill at 11 km/h. Its reading of 19 particles per litre is the **lowest** of the three. You can check both answers in the table.

(keep-each-observation-together)=
(build-a-time-series-with-express)=
(wind-paths)=
### Decide whether to connect points

**What would the line mean?** The scatterplot above pairs wind and concentration at three different sites. A line from Gate to Hill to Ramp would suggest a path. Sorting the sites by wind makes a smoother path, but the crew never followed one air sample through changing wind speeds.

Now consider a **time series** from one sensor on the airfield roof. Each point is the next reading from the same instrument. A line helps you see when the reading rose and fell. Markers tell you which times the sensor actually measured.

The sensor sends its 09:00 reading late. Compare the two views. Where would you place the peak if you read the line from left to right?

<div class="plot-pair" id="upload-order">
<div class="book-plot" data-chart="roof-upload"><strong class="plot-caption">Upload order · 08 → 10 → 09</strong><div class="plot-view" role="img" aria-label="Connect 8 and 13 to 10 and 18, then back to 9 and 20. The path doubles back.">Connect 8 and 13 to 10 and 18, then back to 9 and 20. The path doubles back.</div></div>
<div class="book-plot" data-chart="roof-time"><strong class="plot-caption">Time order · 08 → 09 → 10</strong><div class="plot-view" role="img" aria-label="The reading rises from 13 to 20 and then falls to 18. The peak is at 09:00.">The reading rises from 13 to 20 and then falls to 18. The peak is at 09:00.</div></div>
</div>

Plotly connects points in the order you supply them. The first chart doubles back because 09:00 follows 10:00 in the file. For the second, we sort **whole observations** by hour. In a DataFrame, `readings.sort_values("hour")` moves the other columns with each timestamp.

:::{admonition} Browser experiment A · Keep a timestamp with its reading
:class: experiment

The following list holds `(hour, reading)` pairs. Python sorts these tuples by their first entry, using the second to break ties. Find the reading of 20 before and after the sort. What would happen if you sorted the hours alone?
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

The peak stays at 09:00. Sorting only the hours to `[8, 9, 10]` while leaving the readings as `[13, 18, 20]` would put the peak at **10:00**. In the first list, change `(9, 20)` to `(7, 20)`. The peak now belongs first and the sorted readings become `[20, 13, 18]`.

[Plotly · Connecting points in a line chart](https://plotly.com/python/line-charts/)

### Count observations in intervals

A histogram trades individual identities for counts. Each bar counts observations in one range, called a **bin**. The three afternoon concentrations were 23, 19 and 21 particles per litre. What detail disappears when you double the bin width?

<div class="plot-pair" id="bin-widths">
<div class="book-plot" data-chart="airfield-bins"><strong class="plot-caption">Width 3 · Two intervals</strong><div class="plot-view" role="img" aria-label="One sample between 17.5 and 20.5. Two between 20.5 and 23.5.">One sample between 17.5 and 20.5. Two between 20.5 and 23.5.</div></div>
<div class="book-plot" data-chart="bins-wide"><strong class="plot-caption">Width 6 · One interval</strong><div class="plot-view" role="img" aria-label="All three samples are in the single interval from 17.5 to 23.5.">All three samples are in the single interval from 17.5 to 23.5.</div></div>
</div>

With width 3, only 19 falls between 17.5 and 20.5. The next interval holds 21 and 23. With width 6, a single bar holds all three readings. You can verify how the bins work with three samples, but you need more observations to describe a typical distribution.

[Plotly · Histograms and bin settings](https://plotly.com/python/histograms/)

(guide-attention-with-grouping-and-contrast)=
(l24-attention)=
## Make comparisons accurate and understandable

### Group values the reader needs to compare

The crew has time to revisit one site and wants to check whether any increase persists. Find the **only site where the reading rose**. Which display makes it easier to find that site and verify the increase?

Both drafts show the same six measurements on the same scale. Turn off one change in B at a time. Try a different question, too. Which draft makes it easiest to rank all three sites **in the morning**?

<figure id="chart-revision" aria-label="Two arrangements of the same six observations. Morning and afternoon at Gate are 18 and 23, Hill 21 and 19, Ramp 24 and 21 particles per litre.">
<div class="dv-pair">
<div class="dv-draft"><span class="dv-kicker">A · Original</span><strong>Airfield readings</strong><span class="dv-unit">Particles per litre</span>
<div class="dv-series">
<div class="dv-row" data-site="Gate" data-time="AM" style="margin-top:0rem"><span>AM Gate</span><div class="dv-track"><div class="dv-fill " style="width:60.00000%">18</div></div></div>
<div class="dv-row" data-site="Hill" data-time="AM" style="margin-top:0rem"><span>AM Hill</span><div class="dv-track"><div class="dv-fill " style="width:70.00000%">21</div></div></div>
<div class="dv-row" data-site="Ramp" data-time="AM" style="margin-top:0rem"><span>AM Ramp</span><div class="dv-track"><div class="dv-fill " style="width:80.00000%">24</div></div></div>
<div class="dv-row" data-site="Gate" data-time="PM" style="margin-top:1.28rem"><span>PM Gate</span><div class="dv-track"><div class="dv-fill dv-pm" style="width:76.66667%">23</div></div></div>
<div class="dv-row" data-site="Hill" data-time="PM" style="margin-top:0rem"><span>PM Hill</span><div class="dv-track"><div class="dv-fill dv-pm" style="width:63.33333%">19</div></div></div>
<div class="dv-row" data-site="Ramp" data-time="PM" style="margin-top:0rem"><span>PM Ramp</span><div class="dv-track"><div class="dv-fill dv-pm" style="width:70.00000%">21</div></div></div>
</div>
<div class="dv-axis" aria-hidden="true"><span>0</span><span>10</span><span>20</span><span>30</span></div>
</div>
<div class="dv-draft dv-quiet" data-draft=""><span class="dv-kicker">B · Your revision</span><strong>Only Gate rose (+5)</strong><span class="dv-unit">Particles per litre</span>
<div class="dv-series">
<div class="dv-row dv-highlight" data-site="Gate" data-time="AM" style="margin-top:0rem"><span>Gate AM</span><div class="dv-track"><div class="dv-fill dv-focus" style="width:60.00000%">18</div></div></div>
<div class="dv-row dv-highlight" data-site="Gate" data-time="PM" style="margin-top:0rem"><span>Gate PM</span><div class="dv-track"><div class="dv-fill dv-focus" style="width:76.66667%">23</div></div></div>
<div class="dv-row" data-site="Hill" data-time="AM" style="margin-top:.62rem"><span>Hill AM</span><div class="dv-track"><div class="dv-fill dv-muted" style="width:70.00000%">21</div></div></div>
<div class="dv-row" data-site="Hill" data-time="PM" style="margin-top:0rem"><span>Hill PM</span><div class="dv-track"><div class="dv-fill dv-muted" style="width:63.33333%">19</div></div></div>
<div class="dv-row" data-site="Ramp" data-time="AM" style="margin-top:.62rem"><span>Ramp AM</span><div class="dv-track"><div class="dv-fill dv-muted" style="width:80.00000%">24</div></div></div>
<div class="dv-row" data-site="Ramp" data-time="PM" style="margin-top:0rem"><span>Ramp PM</span><div class="dv-track"><div class="dv-fill dv-muted" style="width:70.00000%">21</div></div></div>
</div>
<div class="dv-axis" aria-hidden="true"><span>0</span><span>10</span><span>20</span><span>30</span></div>
</div>
</div>
<div class="dv-controls" role="group" aria-label="Edit chart B" hidden>
<label><input type="checkbox" name="group" checked>Pair by site</label>
<label><input type="checkbox" name="grid" checked>Lighten the grid</label>
<label><input type="checkbox" name="focus" checked>Emphasize the increase</label>
</div>
<figcaption class="dv-note" role="status">A groups readings by visit. B pairs the morning and afternoon readings at each site. Gate rises by five particles per litre.</figcaption>
</figure>

A keeps the three morning bars together. In B, you can check a change without holding a number in memory while you search for its partner. Gate rises from 18 to 23. Hill falls by 2 and Ramp falls by 3.

### Use Gestalt principles to make comparisons visible

Readers tend to see groups before they read every label. You can influence what stands out, though readers bring their own questions to a chart.

| Principle | Where to look in the drafts | Design choice |
|---|---|---|
| **Proximity** | The smallest gaps in B fall between two readings at the same site. | Put the two values a reader must compare next to each other. |
| **Similarity** | In A, bars of the same color belong to one visit. In B, the two emphasized bars belong to Gate. | Give a repeated style one consistent meaning. Keep the AM and PM labels so the comparison survives a grayscale printout. |
| **Figure and ground** | The dark guides in A compete with the bar ends. The lighter guides in B recede. | Give evidence more contrast than the grid behind it. |
| **Connection** | Imagine a line joining Gate to Hill to Ramp. It would invite you to follow a path. | Connect readings only when the connection itself carries information, such as successive times at one sensor. |

The **visual hierarchy** in B gives the claim a prominent title, draws attention to the pair that supports it and leaves the other measurements visible so a reader can challenge “only.” If every bar gets a special color and a bold label, none stands out.

See the [UC Davis illustrations of Gestalt principles in section 18.5.5](https://ucdavisdatalab.github.io/adventures_in_data_science/chapters/week05/data-visualization-principles.html) and Wilke’s [examples of using more than one visual cue](https://clauswilke.com/dataviz/redundant-coding.html).

### Decide what earns space on a chart

Edward Tufte’s [*The Visual Display of Quantitative Information*](https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/) proposes the **data-ink ratio**. Imagine printing the graphic. How much of the ink would you need to show each measurement once?

**Data-ink ratio = ink showing nonredundant data ÷ all ink in the graphic.**

Use the ratio as an editing question. If you erase something, what can a reader no longer do?

- **Remove** the extra gridlines in A. The bar lengths and labels still give the values.
- **Keep** the units. A reader needs them to tell a concentration from a total particle count.
- **Repeat deliberately.** The number 23 at the end of the bar repeats its length. It lets the lead verify the five-unit change exactly. That benefit is worth the extra ink.

### Tell a story the evidence supports

<figure class="lesson-flow">
<figcaption>From a comparison to a recommendation</figcaption>
<ol>
<li><strong>State the finding</strong><span>Gate was the only site with a higher afternoon reading.</span></li>
<li><strong>Show the evidence</strong><span>Pair 18 with 23. Leave the two decreases visible for comparison.</span></li>
<li><strong>Bound the action</strong><span>Repeat the Gate sample. Two visits cannot establish a lasting trend or its cause.</span></li>
</ol>
</figure>

“Air quality is deteriorating across the airfield” overstates the evidence.
Two of the three comparisons contradict it.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Paper sketch</strong></a> · Suppose Ramp’s afternoon reading is missing. Revise the headline and sketch the evidence you can still defend.</p>

(distinguish-the-measurement-from-the-visible-length)=
### Read the baseline before comparing lengths

Even a well-labeled chart can mislead. In the morning survey, Ramp recorded 24 particles per litre and Gate recorded 18. That makes Ramp’s reading about a third higher. Can a chart of the same data make Ramp’s bar look **three times as tall**?

A bar encodes a value by its **length**. Use the selector to raise the lower limit from 0 to 15. Compare the two visible lengths while the readings stay fixed.

<div class="book-plot" data-chart="sites"><label>Lower end of the vertical axis <select><option value="0">0 · Full bars</option><option value="15">15 · Cropped bars</option></select></label><div class="plot-view" aria-label="Counts at Gate 18, Hill 21 and Ramp 24.">Gate 18 · Hill 21 · Ramp 24</div></div>

:::{admonition} Browser experiment B · Measure the visible bars
:class: experiment

Subtract the lower limit from each reading. The first and last entries belong to Gate and Ramp. Predict the ratio of their visible lengths at 15, then change `baseline` to `0`.
:::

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

With the cropped axis, Gate shows 3 units and Ramp shows 9. The ratio 9 ÷ 3 describes **how far each value exceeds 15**. It would make sense for a chart labeled “Particles per litre above 15.” With a zero baseline, the lengths are 18, 21 and 24. Their endpoints show the original measurements, and 24 ÷ 18 is about 1.33.

Use a zero baseline for bars that compare amounts. In a scatterplot, readers compare **positions**. A narrow, clearly labeled axis can make small differences easier to see without cutting off any bar lengths.

(place-related-bars-around-a-category)=
### Decide when a stack represents a total

Use grouped bars to compare morning and afternoon at each site. Switch to **Stacked**. What would the top of the stack at Gate represent?

<div class="book-plot" data-chart="groups"><label>Arrange the measurements <select><option value="group">Side by side</option><option value="stack">Stacked</option></select></label><div class="plot-view" aria-label="Morning and afternoon concentrations at the same sites.">Gate 18 and 23 · Hill 21 and 19 · Ramp 24 and 21</div></div>

At Gate the stack reaches 18 + 23 = 41. No sample had that concentration. Side by side, the two bars show the change directly. Stacking works when the parts have a meaningful total, such as the numbers of arrivals and departures at an airport in the same hour.

(compare-sites-with-different-numbers-of-readings)=
### Aggregate repeated observations before plotting

Suppose the crew took an extra morning reading of 19 at Hill. The lead asks which site had the highest **average** concentration. If you add all the readings at each site, which site benefits from being sampled twice?

As in {ref}`Lesson 20 <group-rows-and-summarize-values>`, `groupby` identifies the rows that belong together. Calling `agg` produces one summary row per site. Here `size` counts samples, `sum` adds the readings and `mean` gives the requested bar height.

:::{admonition} Browser experiment C · Choose a summary for a bar
:class: experiment

Compare Hill with Ramp. Predict which site leads by sum and which leads by mean. The two charts below use the original data even if you edit the cell.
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

<div class="plot-pair" id="site-summary">
<div class="book-plot" data-chart="site-sum"><strong class="plot-caption">Sum · Hill appears highest</strong><div class="plot-view" role="img" aria-label="The sum of the readings is 18 at Gate, 40 at Hill and 24 at Ramp.">The sum of the readings is 18 at Gate, 40 at Hill and 24 at Ramp.</div></div>
<div class="book-plot" data-chart="site-mean"><strong class="plot-caption">Mean · Ramp is highest</strong><div class="plot-view" role="img" aria-label="Mean particles per litre are 18 at Gate, 20 at Hill and 24 at Ramp.">Mean particles per litre are 18 at Gate, 20 at Hill and 24 at Ramp.</div></div>
</div>

Hill leads by sum because 21 + 19 = 40. Its mean is 20, so Ramp leads by average at 24. Before plotting, decide what one bar should represent and check that the summary table has one row per bar.

**Predict which bar changes.** The controls below start with the original four readings and operate independently of Live Code. Apply each change to the previous result. `means["Hill"]` looks up a height by site name.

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
</ol>
</div>
</div>

Try the first correction in the cell by changing the last reading from 19 to 23. Hill’s sum increases by four, but the mean rises by only two. A label showing how many samples went into each bar helps readers interpret that difference.

## Create a visualization with Plotly

(setup-24)=
### Install Plotly

You can explore the charts on this page without installing anything. To build your own figures, use a scratch notebook.

In the {ref}`Python environment you use for notebooks <setup-20>`,
install Plotly and its notebook display support. If both packages
are already installed, use the two version checks.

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

Plotly uses `nbformat` to display figures in a notebook. If an import
fails after installation, {ref}`compare the terminal and kernel paths <local-kernel-setup>`.

The charts on this page are previews. To edit a Plotly example, run its Python in your VS Code notebook. The **Live Code** cells on this page let you check the underlying calculations separately.

(change-an-axis-without-editing-the-table)=
(l24-change-an-axis-without-editing-the-table)=
### Set the scale and group the bars

The morning chart uses `px.bar` to plot the three sites. Its `x` values are the names Gate, Hill and Ramp. Its `y` values are the readings 18, 21 and 24. The result, `fig`, holds the series in `fig.data` and the axis settings in `fig.layout`.

You can let Plotly choose an upper limit and still **include zero**. Call `fig.update_yaxes(rangemode="tozero")` on a new figure. Check `fig.layout.yaxis.rangemode` to verify that setting. If you need an exact interval, `fig.update_yaxes(range=[0, 30])` fixes both ends instead. A fixed range takes priority over automatic scaling.

In each case, `fig.data[0].y` still holds the heights of the first series. The distinction matters when checking a figure. A test that reads only the heights will miss a cropped axis.

<details class="plot-recipe">
<summary>Plotly notebook · Compare a fixed axis with automatic scaling</summary>

```python
import plotly.express as px

# Use a separate bar for each site.
fig = px.bar(
    x=["Gate", "Hill", "Ramp"], y=[18, 21, 24],
    labels={"x": "Site", "y": "Particles per litre"},
    title="Morning concentrations",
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

Replace the line that sets `range` with `fig.update_yaxes(rangemode="tozero")`. The printed range becomes `None` because the program no longer fixes the limits. Plotly chooses them when drawing the bars.

</details>

For paired bars, use `color="period"` to make one trace per period. Set `barmode="group"` to place those traces side by side. The site column puts the two measurements at the same category.

<details class="plot-recipe">
<summary>Plotly notebook · Build paired bars from six rows</summary>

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

</details>

[Plotly bar charts](https://plotly.com/python/bar-charts/)

(check-the-relationship-a-chart-suggests)=
(plotly-express-in-a-notebook)=
### Build and inspect a scatterplot with Plotly Express

In the afternoon survey, did the site with the strongest wind also have the most particles per litre? Build an **exploratory** figure first. A hover label lets you identify a point while you investigate it.

In `px.scatter(samples, x="wind", y="count")`, the first argument is a table. Each row supplies both coordinates for one point. The optional `hover_name` identifies the row when the pointer rests on its point. The `labels` dictionary replaces short column names with axis titles that include units.

The call returns a figure. Its `data` attribute is a tuple of traces. Here `fig.data[0]` selects the single series. Each trace keeps its coordinates in `x` and `y`. Here `.tolist()` converts each array into a list. The print call pairs entries in order so you can check them against the source.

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

Hover over the rightmost point to check the wind speed and concentration. Switch to **Points connected in input order**. The line doubles back because 8 follows 11. Here even a sorted line would imply a connection between different sites. Use points alone.

[Plotly · Hover text and formatting](https://plotly.com/python/hover-text-and-formatting/)

(l24-follow-a-row-into-the-figure)=
### Follow a row into the figure

The first index in `fig.data[0].x[1]` chooses a series. The second chooses a point **within** that series. Follow Hill across the second row.

| Site | Row position | x coordinate | y coordinate |
|---|---:|---|---|
| Gate | 0 | `trace.x[0]` → 6 | `trace.y[0]` → 23 |
| Hill | 1 | `trace.x[1]` → 11 | `trace.y[1]` → 19 |
| Ramp | 2 | `trace.x[2]` → 8 | `trace.y[2]` → 21 |

Hill is at position 1 even though it appears farthest right. Wind determines horizontal position on the page. Row order determines the order of the stored values.

Try adding `color="site"` to the plotting call. Plotly now creates a separate trace for each site. `len(fig.data)` changes from 1 to 3. The printout now contains only Gate’s pair. Hill’s wind speed moves to `fig.data[1].x[0]`, the first point of the second trace. Check the number of traces before assuming one contains every observation.

**Keep each label with its data.** For a travel desk, one row can
represent all the flights in a support hour. The count of affected
flights measures workload. Their share of scheduled flights measures
how common disruptions were. A label such as “3 of 12” keeps both
counts visible. When you reverse the table, the label should follow
its row. Review {ref}`Lesson 23 on reading named fields <l23-pass-one-record-at-a-time-to-another-function>`.

**One notebook exercise · Use the same two hours for both steps.**

<div role="group" aria-label="Compare and label the same two observations">
<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P24.1</strong></a> · Compare the shares. Then try a tie with different sample sizes.</p>
<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P24.2</strong></a> · Label the original observations. Reverse the rows and check which label goes with each hour.</p>
</div>

(l24-return-a-figure-the-caller-can-inspect)=
## Return a figure the caller can inspect

A notebook, a test and an interactive app can use the same chart function. A test needs the coordinates. A person reading the notebook wants to see the plot. The app needs to place it next to its controls. Let the function **return the figure** and let each caller decide what to do with it.

<figure class="lesson-flow">
<figcaption>Keep preparation, presentation and use separate</figcaption>
<ol>
<li><strong>Prepare the table</strong><span>Select the rows, compute any summaries and put the observations in the intended order.</span></li>
<li><strong>Build the figure</strong><span>Map columns to positions, add units and label the evidence. Return the figure.</span></li>
<li><strong>Use the result</strong><span>A test can check a coordinate. A notebook can display the chart. An app can redraw it for another selection.</span></li>
</ol>
</figure>

### Turn an exploratory plot into an explanation

A crew lead reading a printed briefing cannot hover over the points. Make the site names visible and distinguish Hill with a diamond. A reader can now identify the site even in a black-and-white printout.

With `text="site"`, Plotly draws the label from the same row as the coordinates. `update_traces` changes how the traces are drawn. Its `marker_symbol` option accepts a list of shapes in point order. A {ref}`conditional expression <l04-conditional>` chooses a shape by **site name** so the diamond stays with Hill if the rows move. With `cliponaxis=False`, labels can extend a little beyond the plotting area.

The import `import plotly.graph_objects as go` lets us write `-> go.Figure` as a return type hint. Plotly Express already builds this type of object. Use the three-row `samples` table from the {ref}`scatterplot example <plotly-express-in-a-notebook>` in the same notebook.

```python
import plotly.express as px
import plotly.graph_objects as go

def wind_chart(samples) -> go.Figure:
    # Keep each site name with its two measurements.
    fig = px.scatter(
        samples, x="wind", y="count", text="site",
        labels={"wind": "Wind (km/h)", "count": "Particles per litre"},
        title="Wind and particles by site",
    )

    # Identify Hill by name, even when the rows arrive in a new order.
    shapes = [
        "diamond" if site == "Hill" else "circle"
        for site in samples["site"]
    ]
    # Leave labels visible at the upper edge of the plot.
    fig.update_traces(
        textposition="top center", marker_symbol=shapes, cliponaxis=False,
    )
    return fig

# The notebook chooses to display the returned figure.
brief = wind_chart(samples)
brief.show()
```

<div class="book-plot" data-chart="wind-summary"><div class="plot-view" aria-label="Hill, marked with a diamond, recorded 11 kilometres per hour and 19 particles per litre. Gate recorded 6 and 23. Ramp recorded 8 and 21.">Hill had the fastest wind. Gate (6, 23) · Hill (11, 19) · Ramp (8, 21)</div></div>

Hill is still the rightmost point at 11 km/h. Its concentration is 19 particles per litre. In this survey the windiest site had the lowest reading. The measurements came from different locations, so the chart alone cannot establish that wind cleared the particles.

What if you ended the function with `return fig.show()`?

<figure class="lesson-fork">
<figcaption>What does the chart function give its caller?</figcaption>
<div>
<div><strong><code>return fig</code></strong><span>A figure. The caller can test the data, display the chart or save it.</span></div>
<div><strong><code>return fig.show()</code></strong><span>The chart appears, but the caller receives <code>None</code> and has no figure to inspect.</span></div>
</div>
</figure>

(check-the-meaning-of-a-label)=
(l24-check-the-figure-itself)=
### Check the figure itself

**A downward slope can survive a mistake.** Both views below use the same three pairs. Which one answers a request to put wind on the horizontal axis? Find the diamond and read its coordinates in each version.

<div class="plot-pair" id="hill-axes">
<div class="book-plot" data-chart="hill-x"><strong class="plot-caption">Wind on x · Hill at (11, 19)</strong><div class="plot-view" role="img" aria-label="Hill is the rightmost point. Wind is horizontal and concentration is vertical.">Hill is the rightmost point. Wind is horizontal and concentration is vertical.</div></div>
<div class="book-plot" data-chart="hill-y"><strong class="plot-caption">Wind on y · Hill at (19, 11)</strong><div class="plot-view" role="img" aria-label="Hill is the highest point. Concentration is horizontal and wind is vertical.">Hill is the highest point. Concentration is horizontal and wind is vertical.</div></div>
</div>

Hill moves from `(11, 19)` to `(19, 11)` when the axes switch. A test can check the coordinates and the unit labels independently.

The following notebook cell uses the returned `brief`. A trace stores the site names in `text`. Convert that sequence to a list and use `.index("Hill")` to locate the point. In this survey each site appears exactly once. An assertion stops the cell if its condition is false.

```python
# Find the observation by its label, regardless of its position.
trace = brief.data[0]
position = list(trace.text).index("Hill")

# Check the plotted evidence and the units separately.
assert (trace.x[position], trace.y[position]) == (11, 19)
assert brief.layout.xaxis.title.text == "Wind (km/h)"
assert brief.layout.yaxis.title.text == "Particles per litre"
print("Hill and both axes checked")
```

Notebook output

```text
Hill and both axes checked
```

Try `brief = wind_chart(samples.sort_values("wind"))` and rerun the check. Hill moves from the second row to the third. The check still passes because it follows the label. A test that always checks position 1 would now read Ramp.

Changing the vertical axis title to “Particles per cubic metre” would leave the coordinates untouched. The last assertion would fail. A unit conversion requires changing the values as well as the label.

(customize-one-trace-with-graph-objects)=
(attach-a-note-to-a-measurement)=
(l24-customize-one-trace-with-graph-objects)=
### Customize a trace or add a note

A **trace** holds a series of marks. An **annotation** is a note in the figure’s layout. To add another series you can pass a trace such as `go.Scatter(...)` to `fig.add_trace(...)`. To explain a point you already have, attach a note to its coordinates.

The following example uses `go.Figure(brief)` to make a separate copy. The copy gets an arrow and a note. The original stays available for comparison.

<details class="plot-recipe">
<summary>Plotly notebook · Attach a note without changing the original</summary>

Run this cell after building `brief`. Plotly uses the coordinates `x` and `y` for the arrow tip. The wording limits the claim to these readings.

```python
import plotly.graph_objects as go

# Add a note to a copy of the three-site survey.
marked = go.Figure(brief)
marked.add_annotation(
    x=11, y=19, text="Highest wind in this survey", showarrow=True,
    ax=-105, ay=-40,
)

# Compare the number of notes and the number of data series.
print(len(brief.layout.annotations), len(marked.layout.annotations))
print(len(marked.data))
marked.show()
```

Notebook output

```text
0 1
1
```

<div class="book-plot" data-chart="wind-note"><div class="plot-view" role="img" aria-label="An arrow marks the Hill sample at 11 kilometres per hour and 19 particles per litre.">Hill has the strongest wind in this survey, 11 km/h.</div></div>

The copy has one note and still has one trace. The location `(11, 19)` is specific to this survey. With new data, check which point supports the claim before reusing the note.

An empty chart has no point to label. Plotly can position a message relative to the plotting area instead. In `add_annotation`, setting `xref="paper"` and `yref="paper"` makes `(0, 0)` the lower left and `(1, 1)` the upper right. The center stays at `(0.5, 0.5)` even when the axis limits change.

[Plotly · Text and annotations](https://plotly.com/python/text-and-annotations/)

</details>

[Learning Data Science §11.6 · Figures and traces](https://learningds.org/ch/11/viz_plotly.html) ·
[Figure structure](https://plotly.com/python/figure-structure/) ·
[Graph objects](https://plotly.com/python/graph-objects/) ·
[Creating and updating figures](https://plotly.com/python/creating-and-updating-figures/)

(l24-decide-what-to-test-when-the-chart-changes)=
### Decide what to test when the chart changes

| Check | Catches | Can miss |
| --- | --- | --- |
| Compare each label and value in the trace | A height assigned to the wrong site, even when the range stays the same. | Clipped labels or a misleading axis. |

**What should an empty chart contain?** A filter can select zero rows. A caller might need a blank figure, or it might expect a bar series it can inspect even when there are no bars. The pictures can look identical.

With `import plotly.graph_objects as go`, `go.Figure()` starts with no traces. `go.Bar(x=[], y=[])` constructs a bar trace with two empty sequences. Passing it to `go.Figure(...)` creates a figure containing that one trace.

<figure class="lesson-fork">
<figcaption>Both charts look empty. What does <code>fig.data[0].x</code> do?</figcaption>
<div>
<div><strong>No traces · <code>go.Figure()</code></strong><span>There is no index 0. The expression raises <code>IndexError</code>.</span></div>
<div><strong>One bar trace with empty coordinates</strong><span><code>len(fig.data)</code> is 1. The expression returns an empty sequence.</span></div>
</div>
</figure>

Decide which result your function promises. Check the number of traces before indexing them. For a labeled report, check that the title and units still explain what a reader would have seen if rows had matched.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P24.3</strong></a> · Return a scatterplot. Check one point’s coordinates and label after reversing the rows. Save the two COS tables for the decision below.</p>

(which-hour-has-more-affected-events)=
## Communicate a decision with data

The travel desk can staff one additional hour. Compare two ways to choose it using a fresh pair of observations.

(make-the-unit-visible)=
### Compare counts and percentages on a chart

The travel office counts each scheduled arrival or departure as one
event. A cancellation, diversion or delay of at least 15 minutes
makes an event affected. Each row in this invented report summarizes
one local support hour at the same airport. That is the hour when the desk needs staff, which can differ from the flight time.

| Support hour | Scheduled | Affected |
|---|---:|---:|
| 07:00 | 20 | 4 |
| 09:00 | 4 | 2 |

Which hour would cover more affected events? Which has the higher affected percentage? Read the two lists in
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

**Staff for volume** · Choose 07:00 to reach four affected events,
twice as many as at 09:00.

**Compare rates** · At 09:00, 2 of 4 events were affected. If one
more had needed help, the share would rise from 50% to 75%. At 07:00,
one more affected event would raise the share from 20% to 25%.
Keep the group sizes visible so readers can see why one event makes
such a difference at 09:00.

(put-the-denominator-beside-the-mark)=
### Label each percentage with its group size

Here `n` counts scheduled events in each hour.
A label of 50% could mean two affected events when `n=4` or ten when `n=20`.

<figure class="lesson-dots">
<figcaption>One circle per scheduled event · filled circles are affected</figcaption>
<div><strong>07:00</strong><span aria-hidden="true"><i class="marked"></i><i class="marked"></i><i class="marked"></i><i class="marked"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><b>4 of 20 · 20%</b></div>
<div><strong>09:00</strong><span aria-hidden="true"><i class="marked"></i><i class="marked"></i><i></i><i></i></span><b>2 of 4 · 50%</b></div>
</figure>

In a briefing, put the sample size beside each mark so readers can check the comparison even in a screenshot.

(combine-arrivals-and-departures)=
### Combine groups of different sizes

At 07:00 the desk has 2 affected arrivals out of 5 and 2 affected departures out of 15. The two groups have different sizes. Averaging 40% and about 13.3% gives about 26.7%, which gives each direction equal weight.

To give each **event** equal weight, combine the counts first. The result is 4 of 20, or 20%. This is the {ref}`pooled rate from Lesson 20 <l20-rate-weighting>`.

### Check the plotted evidence in a new setting

Treat the two counts in each hour as a pair. Use scheduled events
for x and affected events for y. The 07:00 observation belongs at
`(20, 4)`. A point at `(4, 20)` would claim that 20 of four scheduled
events were affected. The coordinates have different roles even though
both axes measure events. Check the label, units and paired values
before drawing a conclusion.

<div class="book-plot" data-chart="desk-pairs"><strong class="plot-caption">One point per hour</strong><div class="plot-view" role="img" aria-label="09:00 at 4 scheduled and 2 affected. 07:00 at 20 scheduled and 4 affected.">09:00 at 4 scheduled and 2 affected. 07:00 at 20 scheduled and 4 affected.</div></div>

**Make the decision explicit.** “09:00 was worse” leaves the reader guessing.
For staffing, four events needed support at 07:00, twice as many as at 09:00.
For reliability, half of the four events at 09:00 were affected.
Neither comparison tells us whether the pattern is typical.

Would your recommendation hold for arrivals alone? Use the two COS
hours at the end of P24.3 to check which claim the evidence supports.

(troubleshooting-a-chart)=
## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| A time series doubles back | The rows arrived out of time order. | Inspect `fig.data[0].x` and compare it with the times in the input table. |
| Only one series appears | Two groups share one trace or a trace is hidden. | Check `len(fig.data)`. If both traces exist, inspect the legend. Otherwise, check the grouping column. |
| A caller receives `None` | The function displays the chart without returning it. | Look for `return fig` on the path the function took. Call `fig.show()` in the caller. |
| A chart looks plausible but shows the wrong values | The calculation and axis label use different units or summaries. | Compute one point by hand. Check both trace coordinates and the axis labels against it. |
| No chart appears in the notebook | The kernel has yet to build or display the figure. | Restart the selected kernel, run the setup and chart cells, then call `fig.show()`. |

## Practice and preparation

**Ungraded practice.** In HW6, follow `practice/lesson24.md` for the sketch and edit `practice/lesson24.ipynb` to compare support hours.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW6 | Follow `lesson24.md` and complete `lesson24.py`. Use the supplied hourly report even if your export is unfinished. | Due before class at Lesson 28 |
| PEX2 code review | Use `DESIGN.md` to locate a crew scheduling rule in your code. Explain which test would change if that rule changed. | Start of [Lesson 25](lesson25.ipynb) |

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
