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

# Lesson 30 · Exploratory programming with data

:::{admonition} Lesson objectives
:class: learning-objectives

1. Inspect an unfamiliar dataset for structure, data types, ranges, missingness, and quality issues.
2. Construct programmatic summaries that reveal useful characteristics of the data.
3. Formulate computational questions that can be investigated with the available data.
4. Distinguish exploratory code from reusable production-oriented processing.
5. Document observations, assumptions, and uncertainty discovered during exploration.
:::

## Vocabulary and exploratory tools

| Term | Meaning | Example |
|---|---|---|
| Unit of observation | What one row represents | One staffed opening period at a climbing center |
| Coverage | Which cases the source can capture | Entries while the desk was staffed |
| Missingness | Where expected measurements are absent | An open period with no recorded count |
| Denominator | Quantity that gives a comparison its scale | Hours open in a visits-per-hour rate |
| Quantile | Value at a chosen position in ordered data | The median is the 0.5 quantile |
| Sensitivity | How a conclusion responds to a changed assumption or observation | Recalculate a rate using a corrected closing time |
| Limitation | A boundary on what the evidence supports | Entry records omit people turned away |

### Choose a first inspection

In {ref}`pandas <setup-17>`, use `df` for the full DataFrame and `s` for one column, such as
`df["visits"]`. Choose the check that matches the detail you need.

| Inspect | Python | What still needs checking |
|---|---|---|
| Table dimensions and first rows | `df.shape`, `df.head()` | Whether the first few rows are typical |
| Inferred column types | `df.dtypes` | Whether every value in a text column has the same meaning |
| Missing values per column | `df.isna().sum()` | Whether a text code represents an absent value |
| Every row with a repeated key | `df.duplicated(["day", "session"], keep=False)` | Whether repeats are legitimate readings |
| Frequency of each category | `s.value_counts(dropna=False)` | Whether every expected category is represented |
| Range and middle half of the data | `s.describe()`, `s.quantile([0.25, 0.75])` | Whether an extreme value is an error |

## Inspect what a row represents

A climbing center wants to compare how busy its desk was on different
days. A session with more visits may also have lasted longer. To compare
visits per session with visits per hour, first check what the log counts.

One row of the climbing center log describes one opening period.
A day with two staffed sessions contributes twice. A turnstile
records entries. If a person leaves and returns, that person may
contribute two visits. Decide whether a question needs sessions,
visits or distinct visitors before calculating an average.

### Count blanks by field

First try the missing-value check on a small table with two columns,
`x` and `y`. Count the blanks in each column and predict which column
label `idxmax()` will return.

```{code-cell} python
import pandas as pd

d = pd.DataFrame({"x": [4, 2, None], "y": [None, None, 8]})
print(d.isna().sum().idxmax())
```

Expected output

```text
y
```

`isna()` produces a Boolean table with the original shape. By default
`sum()` adds down each column, counting true flags. The two counts
are 1 and 2. `idxmax()` returns the label associated with the first
largest count, so `y` wins with two missing entries.

Replace the first `4` with `None`. Both columns now have two missing
entries. The program prints `x` because it appears first in the tie.
Print `d.isna().sum()` alongside the label to make that tie visible.

In the original table, **every row** has a blank somewhere. Dropping
all rows with a blank would leave no data. A calculation that needs only
`x` can still use 4 and 2.

### Separate a status from a measurement

The climbing center’s log has two scheduled periods on Sunday.
The center was closed for one period. The other has no recorded visit
count. Keep the original entries so you can distinguish these cases
after numeric conversion makes both values missing.

:::{admonition} Browser experiment A · Look behind the dtype
:class: experiment

Predict the number of missing values before and after numeric conversion.
Run the cell again with `"0"` in place of `"closed"` and compare the
counts and means.
:::

```{code-cell} python
import pandas as pd

log = pd.DataFrame({"day": ["Fri", "Sat", "Sun", "Sun"],
                    "visits": ["34", "47", "closed", None]})
print(log.shape)
print(log.dtypes)
print(log.isna().sum().to_dict())
print(pd.to_numeric(log["visits"], errors="coerce").describe())
```

| Raw entry | Before conversion | Numeric result | Interpretation |
|---|---|---|---|
| `"34"` | Text | 34 | Recorded visits |
| `"47"` | Text | 47 | Recorded visits |
| `"closed"` | Text | Missing | The center did not open |
| `None` | Missing | Missing | The record gives no count |

There is one missing raw visit count and two missing numeric results.
`describe()` reports a count of 2 and a mean of 40.5. Changing the
closure to `"0"` would claim there was a measured period with zero
visits. The same 81 visits would be spread across three periods instead
of two, lowering the mean to 27. A closed period does not belong in an
average of visits **while open**.

### Keep evidence for an exclusion

Restore `"closed"` in the visits column before appending this fragment
to experiment A. It selects entries that were present in the log but
became missing during conversion.

```python
raw = log["visits"]
number = pd.to_numeric(raw, errors="coerce")
lost = raw.notna() & number.isna()
print(log.loc[lost])
```

Only the closure appears. A missing entry that was already absent
does not satisfy `raw.notna()`. If several spellings of the status
occur, examine their frequency before choosing a rule. Keep the raw
column until you can explain what each exclusion means.

[pandas · Descriptive statistics](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.describe.html) ·
[pandas · Missing data](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/missing_data.html)

<p class="l01-practice"><strong>Try P30.1</strong> · Identify comparable soil measurements.</p>

## Choose a statistic that matches the question

A different weekend’s log records both visits and staffed hours.
Use total visits to compare how many entries the desk handled. Use
visits per open hour to compare how quickly those entries arrived.
Estimating staffing needs would also require information about service
times and people who left without being served.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Compare session totals
:class-card: comparison-card

| Period | Visits |
|---|---:|
| Friday evening | 36 |
| Saturday | 48 |

Saturday records more total visits.
:::
:::{grid-item-card} Account for time open
:class-card: comparison-card

| Period | Hours | Visits/h |
|---|---:|---:|
| Friday evening | 3 | 12 |
| Saturday | 8 | 6 |

The Friday session was busier per open hour.
:::
::::

### Compare a typical value with an extreme

A separate sample of five sessions includes an unusually high rate.
Locate the middle value in visits per hour, then predict how doubling
the largest value will affect the median and the mean.

```{code-cell} python
import pandas as pd

s = pd.Series([12, 13, 14, 15, 56])
print(s.quantile([0.25, 0.5, 0.75]).tolist())
print(s.mean())
```

Expected output

```text
[13.0, 14.0, 15.0]
22.0
```

The middle half of the observations lies between 13 and 15. The
median is 14, while the mean is 22. Change 56 to 112. The median
and both quartiles are unchanged because the values at the three middle
positions stayed put. The total grew by 56, so the mean grows by
`56 / 5 = 11.2` to 33.2.
The large value might represent a special event, a short recording
period or a data-entry problem. Investigate its source before
discarding it.

[pandas · Series.quantile](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.quantile.html)

### Distinguish a session from an hour

:::{admonition} Browser experiment B · Compare competing measures
:class: experiment

Return to the Friday and Saturday sessions and add Sunday morning.
Find the median of the three session rates. Then divide total visits
by total hours to get the **pooled rate** across all staffed hours.
Compare how much influence the eight-hour session has in each calculation.
:::

```{code-cell} python
import pandas as pd

hours = pd.Series([3, 8, 4])
visits = pd.Series([36, 48, 32])
print("Typical session rate", (visits / hours).median())
print("All hours", visits.sum() / hours.sum())
```

| Session | Hours | Visits | Visits per hour |
|---|---:|---:|---:|
| Friday evening | 3 | 36 | 12 |
| Saturday | 8 | 48 | 6 |
| Sunday morning | 4 | 32 | 8 |

Sorting the three rates gives `[6, 8, 12]`. The middle session rate is
8. Across 15 staffed hours there were 116 visits, about 7.73 visits
per hour. Taking a simple mean of the three rates would give each
session equal weight. The ratio of totals gives the eight-hour
Saturday session eight times the weight of a one-hour session.

Add one hour and 24 visits as a fourth row. The new session rates
are `[6, 8, 12, 24]` in ascending order. The median becomes 10 and
the pooled rate becomes `140 / 16`, or 8.75. The short, busy session
gets one of four places in the sorted list but contributes only one of
16 hours. Use 10 to describe the middle of the session rates. Use 8.75
to estimate visits in an hour chosen at random from all 16 hours.

### Highlight the comparison on a chart

Run this {ref}`Plotly <setup-24>` example in a VS Code notebook with the
{ref}`course kernel <local-kernel-setup>`. Each marker shows one session.
A separate graph object shows a common rate across all staffed hours.
Predict which sessions lie above it.

```python
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go

sessions = pd.DataFrame({
    "day": ["Friday", "Saturday", "Sunday"],
    "visits": [36, 48, 32],
    "hours": [3, 8, 4],
})
sessions["rate"] = sessions["visits"] / sessions["hours"]
pooled = sessions["visits"].sum() / sessions["hours"].sum()
fig = px.scatter(sessions, x="day", y="rate", hover_data=["visits", "hours"],
                 labels={"day": "Session", "rate": "Visits per hour"})
fig.add_trace(go.Scatter(
    x=sessions["day"], y=[pooled] * len(sessions), mode="lines",
    line={"dash": "dash"}, name="All staffed hours", hoverinfo="skip",
))
fig.show()
```

<div class="book-plot" data-chart="sessions"><label>Reference line <select><option value="pooled">All staffed hours</option><option value="median">Median session rate</option></select></label><div class="plot-view" aria-label="Friday 12, Saturday 6 and Sunday 8 visits per hour. The pooled rate is about 7.73 and the median is 8.">Friday 12 · Saturday 6 · Sunday 8 visits per hour</div></div>

The chart uses the original three sessions. Friday (12) and Sunday (8)
sit above the pooled rate of about 7.73 visits per hour. Saturday (6)
sits below it. Hover over Sunday to check its 32 visits in four hours.
`hoverinfo="skip"` keeps the line from obscuring the point's hover text.

Select **Median session rate**. The line moves up to 8 and now passes
through Sunday. To reproduce that change in the notebook,
replace the line's y values with `[sessions["rate"].median()] * len(sessions)`
and change its name. The points still represent the same sessions.

<p class="l01-practice"><strong>Try P30.2</strong> · Interpret a signed difference between soil measurements.</p>

## Test how much the conclusion depends on one choice

### Make the denominator visible

The choice of denominator also matters in a survey. The center invited
four visitors to respond. Three answered. Trace which entries remain
after `dropna()` and use that count as the denominator.

```{code-cell} python
import pandas as pd

answers = pd.Series(["yes", None, "no", "yes"])
observed = answers.dropna()
print(f"{(observed == 'yes').sum()} of {len(observed)} responses")
```

Expected output

```text
2 of 3 responses
```

Two of three **respondents** said yes. It is also accurate to say that
two of four **invitees** replied yes. The second entry is missing,
so the records establish only one explicit no.

Try `pd.Series([None, None])`. The cell prints `0 of 0 responses`.
There is no percentage to report because dividing by zero is undefined.

### Find the value where the conclusion changes

Return to the desk log. Friday had 36 visits in three hours. Saturday
had 48 visits, but its recorded closing time may be wrong. Hold the
visit counts fixed. Predict the number of hours that would
put Saturday's rate exactly at Friday's rate.

:::{admonition} Browser experiment C · Change one assumption
:class: experiment

Read the second number on each output line as Saturday's rate minus
Friday's rate. A negative value puts Friday ahead. Zero indicates a tie.
:::

```{code-cell} python
def rate(visits, hours):
    if hours <= 0:
        raise ValueError("Hours must be positive")
    return visits / hours

for hours in [8, 5, 4, 3]:
    print(hours, round(rate(48, hours) - rate(36, 3), 2))
```

| Saturday hours | Saturday visits per hour | Saturday minus Friday |
|---:|---:|---:|
| 8 | 6 | −6 |
| 5 | 9.6 | −2.4 |
| 4 | 12 | 0 |
| 3 | 16 | 4 |

Friday's rate is `36 / 3 = 12`. For Saturday to match it,
`48 / hours` must equal 12, which gives four hours. The sign
reverses below that threshold. At three hours Saturday leads by four
visits per hour. A half-hour error in an eight-hour shift leaves Friday
ahead, but a possible four-hour error makes the closing time worth
checking before reporting a winner.

Add zero at the end of the list of durations. Line 3 raises `ValueError`
before division. Zero visits in an open hour gives a rate of zero.
Zero open hours leaves the rate undefined.

<p class="l01-practice"><strong>Try P30.3</strong> · Check how much one plot affects the conclusion.</p>

## Move a reusable rule out of the notebook

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Notebook evidence
:class-card: comparison-card

**Comparison** · Use visits per staffed hour to compare Friday with Saturday.

**Observation** · Friday had fewer visits but twice the rate in the two sessions shown.

**Limit** · The sample omits unstaffed periods.
:::
:::{grid-item-card} Reusable module
:class-card: comparison-card

```python
def visits_per_hour(visits, hours):
    if hours <= 0:
        raise ValueError("Hours must be positive")
    return visits / hours
```

Test the interface independently of the selected dataset.
:::
::::

The function has a useful contract across datasets. A caller supplies
numeric visits and a positive duration in hours. The result is a rate,
with no rounding for display. Useful tests include `visits_per_hour(0, 3)`
returning 0, `visits_per_hour(3, 2)` returning 1.5, and a duration of
zero raising `ValueError`. Keep the choice of Friday and Saturday,
the chart title and the interpretation in the notebook.

### Write the evidence beside the result

> In two recorded periods, Friday had 36 visits in 3 hours and Saturday
> had 48 in 8 hours. Friday averaged 12 visits per hour, twice Saturday's
> 6. These records cover staffed periods only. Check the hours and collect
> observations across more weekends before changing staffing.

A reader can reproduce both rates and see where the claim ends. A chart
or a percentage alone would leave the sample size and observation window
unclear.

The [exploration questions in Learning Data Science §10.5](https://learningds.org/ch/10/eda_guidelines.html) can help you check whether a sample represents the periods you want to describe. For example, if Friday included a special event, compare several ordinary Fridays before recommending a permanent change in staffing.

## Studio · Leave a reproducible argument

Finish the notebook’s observation and limitation cells.
Exchange explanations without exchanging code. Have your reader identify
what you compared, what one row represents, which records you excluded,
the result with units and one reason for caution. Clarify any point the
reader had to guess.

Pick a transformation another analysis could use. In a Markdown cell, sketch its inputs, output and one test you would keep with the function in a module. Run the notebook from a fresh kernel and verify the conclusion still follows.

## Practice check and PEX3 checkpoint

**HW6 practice** · `python check.py --practice 30`

The **PEX3 checkpoint** is at Lesson 31, when the course also introduces
relational data and SQL.
