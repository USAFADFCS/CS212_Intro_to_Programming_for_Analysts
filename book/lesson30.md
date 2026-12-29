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

<div class="l01-plan">
<ol class="l01-blocks" role="list" aria-label="Course overview">
<li><span>Block 1</span> Programming foundations <small>Lessons 1–10</small></li>
<li><span>Block 2</span> Software development <small>Lessons 11–19</small></li>
<li><span>Block 3</span> Programming with data <small>Lessons 20–29</small></li>
<li aria-current="step"><span>Block 4</span> Analytical applications <small>Lessons 30–38</small></li>
<li><span>Block 5</span> Final project <small>Lessons 39–41</small></li>
</ol>
</div>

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
| **Unit of observation** | What one row represents | One scheduled session, including a session canceled before opening |
| **Coverage** | Which cases the source can capture | The turnstile counts entries during open hours. |
| **Missingness** | Where expected measurements are absent | An open session with no recorded count |
| **Denominator** | The quantity you divide by to put a comparison on a particular scale | Hours open in a visits-per-hour rate |
| **Pooled rate** | Total events divided by total exposure across groups | Total visits divided by total staffed hours |
| **Quantile** | A value at a chosen fraction of the way through ordered data | The median is the 0.5 quantile. |
| **Sensitivity** | How a conclusion responds to a changed assumption or observation | Recalculate a rate using a corrected closing time. |
| **Limitation** | A boundary on what the evidence supports | Entry records omit people turned away. |

### Choose a first inspection

Here `df` is a pandas DataFrame and `s` is one column, such as
`df["visits"]`. The column names in each check must exist in the table.

| Inspect | Python | What still needs checking |
|---|---|---|
| Table dimensions and first rows | `df.shape`, `df.head()` | Whether the first few rows are typical |
| Inferred column types | `df.dtypes` | Whether every value in a text column has the same meaning |
| Missing values per column | `df.isna().sum()` | Whether a text code represents an absent value |
| Flag repeated keys | `df.duplicated(["day", "session"], keep=False)` marks every occurrence of a repeated day and session, including the first. | Whether repeats are legitimate readings |
| Frequency of each category | `s.value_counts(dropna=False)` | Whether every expected category is represented |
| Range and middle half of the data | `s.describe()`, `s.quantile([0.25, 0.75])` | Whether an extreme value is an error |
| Middle value | `s.median()` | Whether one observation represents a whole shift or a single hour |
| Recorded values | `s.dropna()` | Whether excluded records represent a different population |
| Exclude a labeled observation | `s.drop(index="Sat")` removes rows labeled `"Sat"` from the result. | Whether Saturday is an index label or a value in a column |
| Round a number | `round(rate, 2)` | The rounded number may display fewer than two decimal places. |

For numeric data, `describe()` reports the nonmissing count, mean,
standard deviation (`std`), minimum, quartiles and maximum. The
standard deviation describes spread around the mean. The three rows
labeled `25%`, `50%` and `75%` describe positions in the sorted sample.
They use the same scale as the measurements.

## Inspect what a row represents

A climbing center wants to compare how busy its desk was on different
days. A session with more visits may also have lasted longer. Before
choosing a rate, check what the log counts.

One row of the log describes a scheduled session. A day with two
sessions contributes two rows, even if the center canceled one.
A visitor who leaves and comes back passes the turnstile twice.
The log can support several questions, each requiring different evidence.

| Question | What to calculate | Evidence needed |
|---|---|---|
| Which session handled more entries? | Compare visit counts. | Recorded counts for both sessions |
| Which shift handled entries more rapidly? | Divide each count by that session’s hours open. | Counts and positive durations for the same sessions |
| How many different people came in? | Count distinct visitors. | Visitor identifiers, which the turnstile log lacks |

Start a notebook investigation with one sentence stating the comparison
and its units. If the needed fields are missing, narrow the question
before writing the calculation.

### Count blanks by field

Start with three sessions. Follow the shape of the data through
`log.isna().sum()`. First, `isna()` marks each blank with `True`.
Then `sum()` adds down each column, counting each `True` as 1.
The resulting Series, `missing`, has one count per column. Its index
contains the **column names**.

`missing.max()` would give the largest count. `missing.idxmax()` gives
the first index label with that count. Count the blanks in visits
and hours separately, then predict which label will print.

```{code-cell} python
import pandas as pd

log = pd.DataFrame({"visits": [4, 2, None], "hours": [None, None, 8]})
missing = log.isna().sum()
print(missing.to_dict())
print(missing.idxmax())
```

Expected output

```text
{'visits': 1, 'hours': 2}
hours
```

The largest count is 2, so `idxmax()` returns its label, `"hours"`.
That answers which field is missing most often. It says nothing about
which rows are usable.

Replace the first `4` with `None`. Both columns now have two missing
entries. The last line prints `visits` because that column appears
first in the tie. The dictionary exposes the tie.

In the original table, **every row** has a blank somewhere. The two
recorded counts can tell you the average for measured sessions,
`(4 + 2) / 2 = 3`. No row contains both a count and its duration.
Dividing six visits by eight hours would pair measurements from
different sessions.

### Separate a status from a measurement

The climbing center’s log has two scheduled periods on Sunday.
The center was closed for one period. The other has no recorded visit
count. Keep the original entries so you can distinguish these cases
after numeric conversion. With `errors="coerce"`, `pd.to_numeric`
turns unreadable text into a missing value. An existing blank also
stays missing.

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

The two Sunday rows have the same day label. A duplicate day alone
does not prove that either row is a duplicate session. Without a
session number or start time, the table cannot identify which Sunday
period lost its count. Preserve both rows and seek the missing field
before removing records.

### Keep evidence for an exclusion

Which entries were present in the log but became missing during
conversion? The first condition checks the original text and the
second checks the numeric result. Predict which Sunday row satisfies both.

```{code-cell} python
import pandas as pd

log = pd.DataFrame({
    "day": ["Fri", "Sat", "Sun", "Sun"],
    "visits": ["34", "47", "closed", None],
})

# Keep the original entries for comparison after conversion.
raw = log["visits"]
number = pd.to_numeric(raw, errors="coerce")

# Select only values lost during conversion.
lost = raw.notna() & number.isna()
print(log.loc[lost])
```

Expected output

```text
   day  visits
2  Sun  closed
```

Only the closure appears. A missing entry that was already absent
does not satisfy `raw.notna()`. If several spellings of the status
occur, examine their frequency before choosing a rule. Keep the raw
column until you can explain what each exclusion means.

[pandas · Descriptive statistics](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.describe.html) ·
[pandas · Missing data](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/missing_data.html)

<p class="l01-practice"><strong>Try P30.1</strong> · Open <code>practice/lesson30.md</code> in your local HW6 clone and identify comparable soil measurements in <code>practice/lesson30.ipynb</code>.</p>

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

For these five ordered values, the 25%, 50% and 75% positions
land on the second, third and fourth entries. Passing a list of
fractions to `quantile` returns a Series labeled by those fractions.
The call to `.tolist()` keeps the three values in the requested order.
For an even number of values, the middle position lies halfway
between two entries. With `[6, 8, 12, 24]`, pandas uses the average
of 8 and 12, giving a median of 10.

The middle half of the original observations lies between 13 and 15. The
median is 14, while the mean is 22. Change 56 to 112. The median
and both quartiles are unchanged because the values at the three middle
positions stayed put. The total grew by 56, so the mean grows by
`56 / 5 = 11.2` to 33.2.
The large value might represent a special event, a short recording
period or a data-entry problem. Investigate its source before
discarding it.

[pandas · Series.quantile](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.quantile.html)

### Distinguish a session from an hour

When you divide two Series, pandas pairs values by **index label**.
Here both Series have labels `0`, `1` and `2`, and label `0` means
Friday in both. The first rate is therefore `36 / 3`. If someone
sorted just the visit counts and reset their index, label `0` could
pair one session’s visits with another session’s hours.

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

Which result to report depends on how the reader will use it.

| Quantity | Calculation | Interpretation |
|---|---|---|
| Median session rate | Middle of `[6, 8, 12]` = 8 | A typical session by rank |
| Mean of session rates | `(12 + 6 + 8) / 3 ≈ 8.67` | Expected rate if each session has an equal chance of selection |
| Pooled rate | `(36 + 48 + 32) / (3 + 8 + 4) ≈ 7.73` | Average entries per staffed hour across the log |

The slowest session, Saturday, contributed eight of the fifteen
staffed hours. It has more influence on the pooled rate than on the
mean of the three rates. This accounts for the lower pooled value.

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

To draw a horizontal line across three days, provide three identical
y coordinates. The list expression `[pooled] * len(sessions)` repeats
the pooled rate once per day. The `line` dictionary controls the
stroke pattern of that trace. `hover_data` gives the reader the two
inputs behind each point.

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

<p class="l01-practice"><strong>Try P30.2</strong> · In <code>practice/lesson30.md</code>, compare a signed difference for each plot with the overall pattern.</p>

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

### Remove a label or a missing value

Take three survey responses with labels that are also numbers.
The distinction matters when a record needs to be excluded for a
reason other than missing data.

```{code-cell} python
import pandas as pd

votes = pd.Series(["yes", None, "no"], index=[8, 4, 2])

# Compare excluding missing responses with removing a particular label.
print(votes.dropna().to_dict())
print(votes.drop(index=8).to_dict())
```

The first call gives `{8: 'yes', 2: 'no'}` because the missing response
has label 4. The second gives `{4: None, 2: 'no'}` because it drops
label 8 even though that response was recorded. Both calls start
from the original Series. If two respondents share label 8, the second
call removes both. Inspect `votes.index.is_unique` before treating a
label as one observation.

[pandas · Removing labels from a Series](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.drop.html)

### Find the value where the conclusion changes

Return to the desk log. Friday had 36 visits in three hours. Saturday
had 48 visits, but its recorded closing time may be wrong. Hold the
visit counts fixed. Predict the number of hours that would
put Saturday's rate exactly at Friday's rate.

:::{admonition} Browser experiment C · Change one assumption
:class: experiment

Read the second number on each output line as Saturday's rate minus
Friday's rate. A negative value puts Friday ahead. Zero indicates a tie.
The call `round(difference, 2)` rounds the final difference to two
decimal places. Calculate with the full rates before rounding.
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

<p class="l01-practice"><strong>Try P30.3</strong> · In <code>practice/lesson30.md</code>, check how much one plot affects the conclusion.</p>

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

`visits_per_hour(visits, hours)` takes two numbers. It returns the
unrounded rate and rejects a duration of zero or less. The caller
chooses which sessions to compare.
:::
::::

Check the calculation on two small inputs before moving it to a module.
What should zero visits mean when the desk was open for three hours?

```{code-cell} python
def visits_per_hour(visits, hours):
    # A rate needs a positive amount of time.
    if hours <= 0:
        raise ValueError("Hours must be positive")
    return visits / hours


print(visits_per_hour(0, 3))
print(visits_per_hour(3, 2))
```

Expected output

```text
0.0
1.5
```

A count of zero is valid. Change the first call to `visits_per_hour(0, 0)`.
The guard raises `ValueError` before the division, so Python never
reaches the second call. Move just the function into the module. Keep
the session choices, title and interpretation in the notebook.

### Write the evidence beside the result

> In two recorded periods, Friday had 36 visits in 3 hours and Saturday
> had 48 in 8 hours. Friday averaged 12 visits per hour, twice Saturday's
> 6. These records cover staffed periods only. Check the hours and collect
> observations across more weekends before changing staffing.

A reader can reproduce both rates and see where the claim ends. A chart
or a percentage alone would leave the sample size and observation window
unclear.

The [exploration questions in Learning Data Science §10.5](https://learningds.org/ch/10/eda_guidelines.html) can help you check whether a sample represents the periods you want to describe. For example, if Friday included a special event, compare several ordinary Fridays before recommending a permanent change in staffing.

### Decide what the evidence can support

Suppose the busiest site is the only site open on Sunday. A large
Sunday total cannot separate the effect of the day from the effect
of the site. Compare that site across days before attributing the
difference to the weekend. If it never opens on weekdays, the table
cannot answer that question. Record that missing comparison in the
notebook alongside the result. See
[Learning Data Science §10.5](https://learningds.org/ch/10/eda_guidelines.html)
for more ways to examine relationships within groups.

## Reproduce a notebook result

A notebook can display the right number for the wrong reason. Suppose
you run the cell that sets Saturday's hours to `8`. You then edit it
to `4` and rerun only the calculation below it. The kernel still holds
`8`. The displayed result says Friday was busier, even though the
visible inputs imply a tie.

| Check | What to inspect |
|---|---|
| Restart the kernel and run all cells in order. | With four hours, both sessions should show 12 visits per hour. A missing name points to a cell that used to supply an input. |
| Compare the saved conclusion with the new result. | If the text still says Friday led, update the claim or correct the source value and rerun. |
| Identify the reusable calculation. | Define its inputs, output units and one test that works without the notebook. |

Use the same checks on the soil notebook. Include the observations
you kept, the units of the comparison and one limitation a reader
needs to know. Save the rerun notebook before checking it.

## Practice check and PEX3 checkpoint

**HW6 practice** · `python check.py --practice 30`

### Try a change in PEX3 · 20 minutes

Switch to PEX3. Ask a partner to name an airport and try another one
after your initial prediction. Keep the implementation and notebook your
own. If the dashboard is unfinished, use the supplied report and the
candidate table in the notebook. Inspect the arrival and departure
counts. Predict which events survive the selected airport and desk hours
before comparing results. Use support time for the boundary check.
What happens if an arrival is scheduled at 20:50 and support starts at
21:05? Work through the small two-hour examples
by hand in `analysis.ipynb` and compare them with `rank_windows`.
Would a single unusual group of flights explain the top-ranked window?
Compare arrivals with departures. Remember that `FlightDate` records
the flight's departure date, even on an overnight arrival. State one
limitation on your claim. This trial
adds no deliverable. Save the notebook and run `python check.py --checkpoint`.
The **PEX3
checkpoint** is at Lesson 31. That lesson also introduces relational
data and SQL.
