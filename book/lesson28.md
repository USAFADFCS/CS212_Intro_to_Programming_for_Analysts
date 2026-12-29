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

# Lesson 28 · Data programming studio and PA3 review

:::{admonition} Lesson objectives
:class: learning-objectives

1. Analyze a multi-source data problem to identify inputs, transformations, validation requirements, and outputs.
2. Design a modular solution to the problem.
3. Implement a functioning data-processing application.
4. Test and debug the solution using normal, boundary, malformed, and incomplete inputs.
5. Evaluate and improve the solution for correctness, reproducibility, readability, and maintainability.
:::

(l28-review-tools)=
## Vocabulary and review tools

| Term | Meaning | Example |
|---|---|---|
| **Unit of observation** | What one row represents | A log has one row per flight. An aircraft that flies three times has three rows. A summary by aircraft gives it one row. |
| **Contract** | What a function accepts and promises to return | A function selects scores above a cutoff. Even if none qualify, the caller should receive a table with the promised `name` and `score` columns. |
| **Schema** | The expected column names and data types | A table requires text for `sensor_id` and an integer for `count`. The row `"005", 8` preserves both zeros in the ID. |
| **Boundary** | A value at which a decision can change | A rule accepts a battery level of at least 20%. At exactly 20%, `20 >= 20` accepts it and `20 > 20` rejects it. |
| **Regression test** | A check for the return of a known defect | After repairing a function that dropped readings of zero, keep a test that checks `[0, 4]` still produces two readings. |
| **Key** | A field or combination of fields used to identify a record or make a match | Flight ID `"F17"` appears in a schedule and a gate assignment. Matching that ID connects the departure time to its gate. |
| **Cardinality** | How many rows on one side can match rows on the other | Three readings share one sensor ID. All three match a single row in an equipment table. This is a many-to-one match. |
| **Multiplicity** | How many times an item occurs | ID `8` occurs twice in `[8, 3, 8]`. Converting the list to a set loses that count. |
| **Filter** | A rule that keeps or removes entire rows | Filtering for speeds above 50 km/h keeps a row recording 60 km/h and removes one recording 45 km/h. |
| **Aggregation** | Combining observations into a summary | Runs lasting 3 and 7 minutes have a mean duration of 5 minutes. |
| **Audit trail** | Evidence explaining how a result was produced | A log entry says “Skipped sample 007 because its time was missing.” You can look up sample 007 to check that decision. |
| **Interface** | What a caller supplies and what it gets back | For a function you write to convert distances, `km_to_m(1.5)` takes kilometers and returns `1500` meters. |
| **Callback** | A function a library or program calls in response to an event | Connect a function to a notebook slider. When the user selects 10, the widget calls the function to show a ten-row preview. |
| **Trace** | One plotted data series and the instructions for drawing it | A Plotly line chart showing temperatures in two cities can use one trace per city so either line can be hidden. |
| **Round trip** | Writing data and reading it back | Save ID `"007"` to a CSV file, then read it back as text. Check that both leading zeros survived. |

### Keywords, functions and methods

| Expression | Example and effect |
|---|---|
| `if count == 0:` | For `count = 0`, Python runs the indented block. A function can handle an empty input there before calculating a mean. |
| `return result` | Inside a function with `result = 5`, this ends the call and sends `5` back to the caller. Printing `5` alone would leave the caller with `None` at the end of the function. |
| `assert actual == expected` | In a test with `actual = 2` and `expected = 3`, the comparison fails and Python raises `AssertionError`. |
| `s.isna()` | For a pandas Series `s` containing `[0, None]`, the result is a Series with `[False, True]`. Zero is a measurement. |
| `df.merge(rules, on="group", how="left")` | For pandas tables `df` and `rules`, each row in `df` gets every matching rule. One row for group A with two rules becomes two rows. A row with no match stays in the result. |
| `df.loc[mask]` | For a two-row pandas DataFrame `df` with `mask = [False, True]`, the result contains just the second row, with its original index label. |
| `df.empty` | A pandas DataFrame `df` with one row and one column gives `False` even if its only value is missing. An axis must have length zero for `empty` to be `True`. |
| `df["value"].isna().sum()` | If the `"value"` column of a pandas DataFrame `df` holds `[2, None, 0]`, `isna()` marks only the middle entry as `True`. Summing the flags counts one missing measurement. |
| `s.is_unique` | A pandas Series `s` of IDs `[8, 3, 8]` gives `False`. ID 8 occurs twice and could produce two matches in a lookup. |
| `s.map({"A": 60, "B": 90})` | A pandas Series `s` containing `["B", "A"]` produces a new Series with `[90, 60]`. The original row labels stay attached. |
| `set(ids)` and `Counter(ids)` | For `ids = [8, 3, 8]`, the set contains 8 and 3. After `from collections import Counter`, `Counter(ids)[8]` gives the frequency `2`. |
| `s.astype(str)` | For a pandas Series `s` holding the integers `[3, 5]`, this returns a Series of strings `["3", "5"]` with the same index labels. |
| `s.where(s <= 5, 0)` | For a pandas Series `s` containing `[3, 8]`, `where` keeps each value that passes the test and replaces the rest with `0`. Both rows remain, with values `[3, 0]`. |
| `len(fig.data)` | A Plotly figure `fig` with one empty trace gives `1`. This counts plotted series even if a series has no points. |
| `fig.data[0].x` and `fig.data[0].y` | For a Plotly figure `fig` whose first trace joins `(0, 4)` to `(1, 12)`, the horizontal values are 0 and 1. The vertical values are 4 and 12 in that order. |
| `fig.layout.yaxis.title.text` | For a Plotly figure `fig` with the vertical axis titled “Speed (km/h)”, this returns `"Speed (km/h)"`. A test can check the units before display. |

**How to use this studio.** HW6 was due before class. Leave the
submitted commit unchanged. Work with a partner in your local HW6
folder for the {ref}`travel desk studio <l28-studio>` (70 minutes).
Then work alone on the {ref}`PA3 rehearsal <l28-pa3-self-check>`
(28 minutes). The wind tunnel examples below are a reference you
can revisit at the step where you need them.

**Can you catch a mistake before it reaches the total?** A function
keeps readings at or above a minimum. The caller adds them. Suppose
readings `a`, `b` and `c` are 2, 5 and 8. With a minimum of 5, which
labels should the caller receive?

```{code-cell} python
import pandas as pd

def select(frame, minimum):
    # Test each row and keep the ones that meet the minimum.
    mask = frame["value"] >= minimum
    return frame.loc[mask]

# Include a reading exactly at the minimum.
data = pd.DataFrame({"value": [2, 5, 8]}, index=["a", "b", "c"])
chosen = select(data, 5)

# Check which rows contributed before trusting the sum.
print(chosen.index.tolist())
print(chosen["value"].sum())
```

Expected output

```text
['b', 'c']
13
```

If Live Code shows a PyArrow warning on the first pandas import,
look below it for the printed result.

- **Original `>=`.** Rows b and c contribute 5 and 8 for a total of 13.
- **Try `>`.** Row b disappears and the total falls to 8. The wrong selection is visible before the addition because you can inspect the IDs.

This is the same review you made in {ref}`Lesson 27 <l27-review-supplied-code>`.
Predict the result from the rule, inspect the first stage that can
break it and repeat your check after a change. Here you can catch
the loss of `b` even if you have yet to write the function that
summarizes the rows.

(l28-pipeline)=
## Design the pipeline before coding

### Define one decision per stage

A **pipeline** passes data between stages. In a modular design,
each function makes one decision and returns evidence the next
function can use. A total duration alone cannot tell you which
recording exceeded its limit. See {ref}`Lesson 23’s pipeline trace <l23-trace-one-row-and-one-decision>`.

In a simulated Air Force wind tunnel exercise, cadets record the sound
of air flowing past a model wing. They have a limited time to play the
audio at a briefing. Which recordings need shortening? Which need
investigation before anyone can play them?

<figure class="lesson-flow">
<figcaption>What does the team need to know about each recording?</figcaption>
<ol>
<li><strong>Identify the clip</strong><span>Each <code>clip</code> ID marks one recording attempt in the log.</span></li>
<li><strong>Find its rule</strong><span>The <code>series</code> code, such as A or B, identifies a limit in a second file.</span></li>
<li><strong>Interpret the duration</strong><span>Zero means no audio. A question mark means the duration is unknown.</span></li>
</ol>
</figure>

The first table lists the recording attempts. Its `series` column
identifies the group of wind tunnel tests, A or B. The second table
sets a different playback limit for each group. In Python, selecting
the `series` column gives you a pandas `Series`, just like selecting
any other single column.

| `clip` | `series` | `seconds` |
|---|---|---:|
| 007 | A | 68 |
| 008 | A | ? |
| 009 | B | 0 |

| `series` | Playback limit (seconds) |
|---|---:|
| A | 60 |
| B | 90 |

Each clip gets its own time allowance. A clip that fills its slot exactly can play in full. Clip `007` needs an excerpt because 68 − 60 = **8 seconds over**.
Clip `008` needs a measurement. Clip `009` fits the limit but provides
no audio to play. Keep that zero in a summary of recorded durations
and flag the empty recording for the team.

| Stage | Responsibility | Result a caller can inspect |
|---|---|---|
| Read | Preserve codes and recognize missing markers | Three rows with their original clip IDs |
| Validate | Separate missing and invalid durations from measured ones | Two measured IDs and a reason to set aside `008` |
| Combine | Attach one applicable rule to each measured clip | Two measurements with limits in seconds |
| Decide | Compare each duration with its limit and check for zero | An edit flag for `007` and an empty recording flag for `009` |
| Present | Show the team which recordings need attention | IDs and reasons from all stages, including the missing duration |

### Trace one record across the functions

A function’s **interface** tells the caller what to pass in and what
to expect back. Here the caller looks up the limit by series code,
then passes two numbers to `excess`. The caller keeps the clip ID
so it can identify the recording when it reports the answer. Follow clip `007`, a 68-second recording in
series A, through the two decisions.

<div class="syntax-strip" role="group" aria-label="The reader preserves text ID 007 and series A. A lookup supplies 60 seconds. The comparison finds eight seconds over the limit.">
<code><span class="syntax-iterate">"007", "A", 68</span> → <span class="syntax-result">"007", 68, 60</span> → <span class="syntax-select">"007", 8</span></code>
<div class="syntax-key"><span class="syntax-iterate">ID, series, seconds</span><span class="syntax-result">ID, seconds, limit</span><span class="syntax-select">ID, seconds over</span></div>
</div>

The diagram shows the information the caller keeps at each step.
For series A, the limit is 60 seconds. For series B, it’s 90.
The loop below tries the same 68-second clip under both rules so
you can see what a change in the series code would do.
`max(0, seconds - limit)` reports zero whenever the clip fits.

```{code-cell} python
def excess(seconds, limit):
    # Report only the seconds beyond the limit.
    return max(0, seconds - limit)

# Each series has its own limit in seconds.
limits = {"A": 60, "B": 90}

# Keep the duration fixed while changing its series.
for series in ["A", "B"]:
    limit = limits[series]
    print("007", series, excess(68, limit))
```

Expected output

```text
007 A 8
007 B 0
```

- **Try an exact fit.** Change A’s limit to 68 in the dictionary. Its excess falls to zero and B’s stays the same. The caller chooses the limit, so a new rule changes the table alone. `excess` works with numbers.
- **What about a missing duration?** Keep it out of `excess`. Clip `008` takes a different path. Validation records its ID and “missing duration” before any arithmetic. Filling the gap with zero would report an empty recording without changing the row count.

(preserve-information-at-the-first-read)=
### Preserve identifiers and missing values when reading CSV

The CSV stores the clip IDs as three characters each. Compare the last
two durations. The question mark means the length is unknown. The zero means the recorder measured zero seconds.

<!-- sample: lesson28_clips.csv -->

The cell can read this CSV directly in {ref}`Live Code <browser-live>`.
To try it in VS Code, save the CSV beside your script and run the script
from that folder.

`dtype={"clip": str}` tells the reader to keep the ID as text.
`na_values=["?"]` gives it an extra marker for a missing value.
By default, `.mean()` skips missing values and includes recorded
zeros. Count the measurements that will contribute before dividing.

:::{admonition} Browser experiment A · Preserve leading zeros
:class: experiment

Predict the clip IDs, the number of measured durations, the total
number of rows and the mean duration. Run the cell. Remove the
`dtype` line and rerun it. Which IDs change?
:::

```{code-cell} python
import pandas as pd

# Preserve leading zeros in IDs and treat a question mark as missing.
clips = pd.read_csv(
    "lesson28_clips.csv",
    dtype={"clip": str},
    na_values=["?"],
)

# Compare the IDs, the number of measured durations and the row count.
print(clips["clip"].tolist())
print(clips["seconds"].count(), len(clips))
print(clips["seconds"].mean())
```

Expected output

```text
['007', '008', '009']
2 3
34.0
```

**Read the three output lines.**

1. **IDs.** `dtype={"clip": str}` reads `clip` as text, preserving the leading zeros.
2. **Counts.** Reading `?` as missing leaves two measured durations in three records.
3. **Mean.** Clip `009` contributes its zero. The result is (68 + 0) ÷ 2 = 34 seconds.

Without `dtype`, pandas reads `[7, 8, 9]`. Turning `7` back into
text gives `"7"`. Was the original `7`, `07` or `007`? You would
need a separate rule about code width to know.

| Change | Result | Which clips contribute to the mean |
|---|---|---|
| Use the original records | `68 / 2 = 34` | Both measured clips, including the one lasting zero seconds |
| Replace missing durations with zero | `68 / 3 ≈ 22.67` | All three clips, with an assumed duration for `008` |
| Drop all zero values as well as missing ones | `68 / 1 = 68` | Only `007`, the one positive measurement |

**Try** `print(clips["seconds"].fillna(0).mean())` at the end of the cell.
The total stays at 68 seconds while the divisor grows from two to three.

**Report the evidence.** “Two of the three clips had recorded
durations. Their mean was 34 seconds.”

Keep the ID and reason for exclusion together. If someone sorts
the log, `008` still needs a measurement even if it moves to row one.

**Separate missing data from bad data.** Suppose the next export contains these
raw fields. The recorder accepts nonnegative whole seconds and uses
`?` for an unknown duration. Check the spelling and range first.

| ID | Raw field | Decision | Reason |
|---|---|---|---|
| 010 | `?` | Request the duration | The file explicitly marks it missing. |
| 011 | `6O` | Flag the original text | The last character is the letter O. |
| 012 | `-3` | Flag the value | It is a number but a duration cannot be negative. |
| 013 | `0` | Keep the measurement and flag the recording | The recorder measured zero seconds. |

Converting every unreadable field to a missing number would make
`010` and `011` look alike. Keep the raw field beside its ID until
you can explain the validation failure.

**Count the clips needing each action.** The next cell recreates
clips `007`, `008` and `009` with their original durations.

1. **Find the limit.** Every series here has a known limit. `.map()` attaches it to each row.
2. **Identify missing values.** Pandas stores `None` as `NaN` in this numeric column. Use `.isna()`. The two numeric comparisons both give `False` for `NaN`.
3. **Count the flags.** Each Boolean sum counts the rows that meet its condition.

```{code-cell} python
import pandas as pd

# Include both a missing duration and a measured zero.
clips_data = {
    "series": ["A", "A", "B"],
    "seconds": [68, None, 0],
}
clips = pd.DataFrame(clips_data, index=["007", "008", "009"])

# Match each recording to the limit for its series.
limits = clips["series"].map({"A": 60, "B": 90})
seconds = clips["seconds"]

# Adding the True values counts rows meeting each condition.
print("missing", seconds.isna().sum())
print("empty", (seconds == 0).sum())
print("over", (seconds > limits).sum())
```

Expected output

```text
missing 1
empty 1
over 1
```

All three counts are 1, but they refer to different recordings.
Ask for the missing duration of `008`, investigate the empty recording
`009` and shorten `007`. If a series had no playback limit, a comparison
against the missing limit could quietly return `False`. Check for
missing rules before promising that every clip fits.

**Predict the next review.** Series A allows 60 seconds and B allows
90. Follow one edit at a time. Each change carries forward in this
exercise, independently of the Live Code cell.

<div id="clip-review" class="predict-change" data-context="Playback" role="group" aria-label="Predict the number of wind tunnel recordings needing each action">
<div class="predict-source">
<strong data-question>Which count changes?</strong>
<table data-inputs aria-label="Recording log for the wind tunnel review">
<thead><tr><th scope="col">Clip</th><th scope="col">series</th><th scope="col">seconds</th></tr></thead>
<tbody>
<tr><th scope="row">007</th><td>A</td><td>68</td></tr>
<tr><th scope="row">008</th><td>A</td><td>None</td></tr>
<tr><th scope="row">009</th><td>B</td><td>0</td></tr>
</tbody>
</table>
<table data-measures aria-label="Starting counts for playback review">
<thead><tr><th scope="col">Count</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>missing</code></th><td><code>seconds.isna().sum()</code></td><td>1</td></tr>
<tr><th scope="row"><code>empty</code></th><td><code>(seconds == 0).sum()</code></td><td>1</td></tr>
<tr><th scope="row"><code>over</code></th><td><code>(seconds &gt; limits).sum()</code></td><td>1</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="008" data-column="seconds" data-value="60" data-after="0 1 1">
<strong>Replace the missing duration for 008 with 60 seconds.</strong>
<span>All clips now have a measurement, so the missing count falls from 1 to 0. An exact fit of 60 seconds in series A leaves only 007 over its limit.</span>
</li>
<li data-row="007" data-column="series" data-value="B" data-after="0 1 0">
<strong>Correct the series for 007 from A to B.</strong>
<span>The lookup raises the limit for 007 from 60 to 90 seconds. Its 68 seconds now fit, so the over-limit count falls from 1 to 0. No duration changed.</span>
</li>
<li data-row="009" data-column="seconds" data-value="85" data-after="0 0 0">
<strong>Update 009 from 0 seconds to 85 seconds after a new recording.</strong>
<span>The last zero disappears, taking the empty count from 1 to 0. Both values were recorded, and 85 still fits within the 90 seconds for series B.</span>
</li>
<li data-row="008" data-column="seconds" data-value="61" data-after="0 0 1">
<strong>Correct 008 from 60 seconds to 61 seconds.</strong>
<span>Clip 008 now exceeds the series A limit by one second. The over-limit count rises from 0 to 1. All durations are still present and positive.</span>
</li>
</ol>
</div>
</div>

**Verify the boundary in pandas.** In `clips_data`, replace `None`
with `60` and change the first `"A"` in the series list to `"B"`.
Run the cell. The counts should be 0 missing, 1 empty and 0 over.
Then change only `seconds > limits` to `seconds >= limits` and rerun.
The over-limit count rises to 1 because the new comparison flags
`008`. That clip fits exactly, so the original `>` matches the rule.

(test-the-output-at-the-other-end)=
### Verify a CSV export by reading it back

The export example uses the original clip `007`. It lasted 68 seconds,
eight seconds over the limit for series A. The editor wants a file listing
each clip to shorten and its **original duration**. The next tool
expects exactly two columns, `clip` and `seconds`. Will pandas include
the row index as a third field?

```{code-cell} python
import pandas as pd

# Start with a text ID that includes leading zeros.
clips = pd.DataFrame({"clip": ["007"], "seconds": [68]})
target = "lesson28_export.csv"

# Control whether pandas writes the row index as an extra column.
clips.to_csv(target, index=False)

# Inspect the saved columns and then the raw text.
reloaded = pd.read_csv(target)

print(reloaded.columns.tolist())

with open(target) as saved:
    print(saved.read(), end="")
```

Expected output

```text
['clip', 'seconds']
clip,seconds
007,68
```

<figure class="lesson-flow">
<figcaption>Check the file that reaches the editor</figcaption>
<ol>
<li><strong>Write · <code>to_csv</code></strong><span>Replace <code>lesson28_export.csv</code>. Use <code>index=False</code> to omit row labels.</span></li>
<li><strong>Read · <code>read_csv</code></strong><span>Reopen the file. The two column names should be <code>clip</code> and <code>seconds</code>.</span></li>
<li><strong>Inspect the text</strong><span>The last two output lines show the header and the original duration in <code>007,68</code>.</span></li>
</ol>
</figure>

The last two lines of the original output show the raw file.
To see what pandas read back,
add `print(reloaded["clip"].tolist())` at the end of the cell. The
default reader gives `[7]`. With `pd.read_csv(target, dtype={"clip": str})`,
the same file gives `['007']`.

**Try each change to the export call separately.**

| Change | Saved header | What the reader sees |
|---|---|---|
| `clips.to_csv(target)` | `,clip,seconds` | A leading comma marks the unnamed index. Pandas calls the extra field `Unnamed: 0`. |
| `clips.iloc[:0].to_csv(target, index=False)` | `clip,seconds` | The slice stops before position 0. Both columns survive even with no rows. A blank file would lose their names. |

If the index carries an important identifier, give it a name and make
it an explicit column before export.

[pandas · Exporting a DataFrame to CSV](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.to_csv.html)

(l28-join)=
## Test the relationship between sources

### Trace the matching pairs

A repeated ID can hide a missing ID in a row count. Use
{ref}`Lesson 27’s ID check <l27-follow-an-identifier-through-the-pipeline>`
to compare IDs before and after the join.

**Default rule.** Without `how`, `merge` performs an **inner join**.
Count one row per matching pair. Two partners give two rows. No
partner gives none.

**Predict the matches.** For a shorter briefing, the team cuts the
series A limit from 60 to 45 seconds and keeps B at 90. Use two
new clips to isolate the lookup from the duration calculation.
Clips X and Y should each appear once. Someone entered the second
rule under the wrong letter. How often will each clip ID appear?

| `clip` | `series` |
|---|---|
| X | A |
| Y | B |

| Rule row | `series` in file | `limit` in seconds |
|---:|---|---:|
| 0 | A | 45 |
| 1 | A | 90 |

:::{admonition} Browser experiment B · Trace a duplicate and a missing match
:class: experiment

Sketch the matched pairs before running the cell. Change the second
rule's series from A to B and predict which printed line changes.
:::

```{code-cell} python
import pandas as pd

# Build one row per recording.
clips = pd.DataFrame({
    "clip": ["X", "Y"],
    "series": ["A", "B"],
})
# Give one series two possible limits.
rules = pd.DataFrame({
    "series": ["A", "A"],
    "limit": [45, 90],
})

# Compare the identities as well as the number of rows.
linked = clips.merge(rules, on="series")

# Check how many rows survived and which clips they represent.
print(len(clips), len(linked))
print(linked["clip"].tolist())
```

Expected output

```text
2 2
['X', 'X']
```

| Input | Matching limits in original rules | Matching limits after correction |
|---|---|---|
| X in series A | 45 and 90 | 45 |
| Y in series B | None | 90 |
| Output IDs | `["X", "X"]` | `["X", "Y"]` |

The extra match for X and the lost match for Y cancel in the row
count. Both versions print `2 2`. Only the list of IDs changes
when you correct the rule for B.

**What would a left join reveal?** In `rules`, give both limits the
key `"A"` again. Add `how="left"` to `clips.merge(...)` and append
`print(linked[["clip", "limit"]])` to the cell. Now X appears twice,
once with each limit. The third row keeps Y with `NaN` for its limit,
so you can see which series lacks a rule.

### Inspect each match before trusting a total

Two clips, X in series A and Y in series B, each need one playback
limit. Both rules currently say A. Compare an inner join, a left
join and an inner join after correcting the second key to B. Follow
each series key across the row, then check whether the **sequence of
clip IDs** survived the join.

<div class="l04-map b2-lab" data-clip-join role="group" aria-label="Trace each clip through three versions of the join">
<div class="l04-controls" hidden>
<div role="group" aria-label="Choose a join and rule table"><button type="button">Inner · A, A</button><button type="button">Left · A, A</button><button type="button">Inner · A, B</button></div>
</div>
<div class="b2-pair">
<div><strong>Clips</strong><code>X → A</code><code>Y → B</code></div>
<div><strong>Rules</strong><code>A → 45 s</code><code data-second-rule>A → 90 s</code></div>
</div>
<table aria-label="Contribution from each input clip">
<thead><tr><th scope="col">Clip</th><th scope="col">Matching limits</th><th scope="col">Output rows</th><th scope="col">Effect</th></tr></thead>
<tbody>
<tr><th scope="row">X</th><td>45 s, 90 s</td><td>2</td><td>Duplicated</td></tr>
<tr><th scope="row">Y</th><td>None</td><td>0</td><td>Lost</td></tr>
</tbody>
</table>
<div role="status" aria-live="polite">Output [X, X]. Two rows remain, but the second belongs to the wrong clip.</div>
</div>

A left join makes a missing match visible. It still allows two rules
to match X. Correcting the rule key solves both problems in this
example. If the corrected table gave X a limit of 450 seconds, every ID
would match once. Check the limit as well as the IDs.

### Compare counts, membership and order

A set would have caught the missing Y. What if every code appears,
but one appears too often? Compare the series codes from the original
recordings `007`, `008` and `009` with an export.

| Evidence | Original | Export |
|---|---|---|
| Series in order | A, A, B | A, B, B |
| Distinct codes | A, B | A, B |
| Occurrences of A | 2 | 1 |

Recall {ref}`the character counts in Lesson 11 <l11-count-in-one-order-and-report-in-another>`.
Here each series code plays the role of a character. `Counter` from
`collections` builds a dictionary with a count for each distinct
item. `Counter(a)["A"]` tells you how often A occurs regardless
of its position.

```{code-cell} python
from collections import Counter

# Use the same two labels with different frequencies.
a = ["A", "A", "B"]
b = ["A", "B", "B"]

# Sets check membership. Counters also check repetitions.
print(set(a) == set(b), Counter(a) == Counter(b))
```

Expected output

```text
True False
```

`set(a) == set(b)` tests whether the reports use the same codes.
Both sets contain A and B. `Counter` then compares how often each code occurs.
A occurs twice in `a` but only once in `b`.

Set `b = ["B", "A", "A"]` and add `print(a == b)`. The set and
count checks now pass. The list comparison gives `False` because
the first codes differ. Compare lists
when the caller needs the original order. Compare counts when the
caller can accept the same entries in any order.

| Check | Detects | Can still miss |
|---|---|---|
| `len(a) == len(b)` | A change in total size | A loss and a duplicate canceling each other |
| `set(a) == set(b)` | An entirely absent or new code | Repetitions of an existing code |
| `Counter(a) == Counter(b)` | A change in frequency | A change in order |
| `a == b` for lists | A changed element or sequence | A wrong limit attached to an otherwise correct ID |

[Python · Counting items with `Counter`](https://docs.python.org/3.11/library/collections.html#collections.Counter)

### Check the inputs and the joined result

**Before the join**, require each rule key to appear once and every
observed series to have a match. **After the join**, check what the code actually
produced. A correct input file alone cannot guarantee a correct merge.

Read `clips["series"].isin(keys)` as one flag per clip. The flags are
`[True, False]` because B has no match. `.all()` asks whether every
flag is true.

Normally, Python stops at the first failed assertion. Here `check`
catches each `AssertionError` so you can see all four results in
one run. Predict which check can pass even with two rules for A
and none for B.

```{code-cell} python
import pandas as pd

# Build one row per recording.
clips = pd.DataFrame({
    "clip": ["X", "Y"],
    "series": ["A", "B"],
})

# Give one series two possible limits.
rules = pd.DataFrame({
    "series": ["A", "A"],
    "limit": [45, 90],
})

def check(label, condition):
    # Report this failure and let the remaining checks run.
    try:
        assert condition
    except AssertionError:
        print(label, "FAIL")
    else:
        print(label, "PASS")

# Before joining, check the rule keys and coverage separately.
keys = rules["series"]
check("Unique keys", keys.is_unique)
check("Every series covered", clips["series"].isin(keys).all())

# After joining, check the clip IDs and the limits that survived.
linked = clips.merge(rules, on="series")
ids = linked["clip"].tolist()
check("Same clips in order", ids == clips["clip"].tolist())
check("Every output has a limit", linked["limit"].notna().all())
```

Expected output

```text
Unique keys FAIL
Every series covered FAIL
Same clips in order FAIL
Every output has a limit PASS
```

The first two assertions fail because A repeats and B lacks a rule.
The ID assertion fails because X appears twice and Y disappears.

**Why did the final assertion pass?** The join returned `["X", "X"]`.
`.notna().all()` checks the limits of the rows that survived.
It never sees the absent Y.

Make the edits in order. Predict which results will change each time.

| Edit the rules and rerun | What to expect | What the edit tests |
|---|---|---|
| Correct the second key to B. | Both groups of assertions pass. | Each clip gets one match. |
| Change only 45 to 450. | The assertions still pass. | Check that X received the required **45 seconds**. A present limit can be wrong. |
| Restore 45 and reverse the two corrected rules. | X still needs 45 because it belongs to A. | Position-based pairing would give X the 90 seconds for B. |

For this two-clip example, `assert linked["limit"].tolist() == [45, 90]`
checks the values in the expected X, Y order. Run it alongside the ID
check. The faulty join also returns limits 45 and 90, but it gives
both to X.

**In an application**, report an invalid series to the person who can
fix the file. Reserve assertions for tests. Python can skip them when
optimization is enabled.

(l28-selection)=
## Keep calculations separate from display text

### Filtering rows and replacing values

The team wants every series B clip visible, with `"edit"` in place
of any duration over 90 seconds. Which operation meets that need?

- **Filter.** Remove rows that fail the condition.
- **Replace.** Keep the rows and change the values at those positions.

In {ref}`Lesson 27 <l27-replace>`, dropping an unresolved kit could
hide an inspection. The same choice matters here. Use three new
series B clips at, above and below the playback limit.

| Clip | K | L | M |
|---|---:|---:|---:|
| Duration (seconds) | 90 | 104 | 61 |

Inspect a numeric Series as a dictionary. The clip IDs become keys.

```{code-cell} python
import pandas as pd

# Use clip IDs as labels so each duration stays identifiable.
s = pd.Series([90, 104, 61], index=["K", "L", "M"])

print(s.to_dict())
```

Expected output

```text
{'K': 90, 'L': 104, 'M': 61}
```

- **Entry labels.** `s.index` identifies K, L and M. A repeated label can disappear in a dictionary preview because each key holds just one value. Revisit {ref}`Lesson 17 on repeated labels <l17-predict-the-shape-of-a-selection>`.
- **Measurement name.** Adding `name="seconds"` to the constructor changes `s.name` from `None` to `"seconds"` for the whole Series. K, L and M stay in place.

<figure class="lesson-flow">
<figcaption>Keep the original numbers for the comparison</figcaption>
<ol>
<li><strong>Compare</strong><span><code>s &lt;= 90</code> gives <code>[True, False, True]</code> in label order.</span></li>
<li><strong>Prepare display text</strong><span><code>s.astype(str)</code> gives <code>["90", "104", "61"]</code> with the same labels.</span></li>
<li><strong>Apply the mask</strong><span><code>.where(condition, other)</code> keeps values at true positions and substitutes <code>other</code> at false ones.</span></li>
</ol>
</figure>

Which version keeps a place for clip L while hiding its duration?

```{code-cell} python
import pandas as pd

# Use clip IDs as labels so each duration stays identifiable.
s = pd.Series([90, 104, 61], index=["K", "L", "M"])

# Select entire entries using the numeric limit.
short = s[s <= 90]

print(short.to_dict())

# Prepare display text but compare the original numbers.
view = s.astype(str)
visible = view.where(s <= 90, "edit")

print(visible.to_dict())
```

Expected output

```text
{'K': 90, 'M': 61}
{'K': '90', 'L': 'edit', 'M': '61'}
```

- **Filter observations.** K and M remain. The result no longer has an entry for L.
- **Replace selected values.** All three labels remain. The middle entry becomes `"edit"`.

Use replacement for the briefing display. The comparison uses
numbers and the replacement uses a Series of text.
Comparing the text directly would put `"104"` before `"90"` because
Python compares `"1"` with `"9"` before looking at any other digit. Test the
numeric duration before formatting it for display.

:::{admonition} Browser experiment C · Keep the labels visible
:class: experiment

Predict the dictionary for `labels(duration, False)` and run the cell.
Try `labels(duration, True)` to reveal every duration. Switch back to
`False` so the `if not reveal` block runs. Now replace `seconds <= 90`
with `seconds > 90`. Which labels change from the first run?
:::

```{code-cell} python
import pandas as pd

def labels(seconds, reveal):
    # Create text labels without changing the original durations.
    view = seconds.astype(str)

    # Use the original numbers to decide which text to hide.
    if not reveal:
        view = view.where(seconds <= 90, "edit")
    return view

# Try durations at, above and below the limit.
duration = pd.Series([90, 104, 61], index=["K", "L", "M"])

print(labels(duration, False).to_dict())
```

Expected output

```text
{'K': '90', 'L': 'edit', 'M': '61'}
```

| Condition | K at 90 | L at 104 | M at 61 |
|---|---|---|---|
| Keep `seconds <= 90` | `"90"` | `"edit"` | `"61"` |
| Reveal all | `"90"` | `"104"` | `"61"` |
| Keep `seconds > 90` | `"edit"` | `"104"` | `"edit"` |

**Can you change just K?** Compare `seconds < 90` with the original
`seconds <= 90`. Only K sits exactly on the limit, so only K changes
from `"90"` to `"edit"`. Reversing the comparison to `>` flipped all
three decisions.

**Verify the source.** Append `print(duration.to_dict())`. The output
`{'K': 90, 'L': 104, 'M': 61}` shows that `astype(str)` created separate text
for display. A callback can reuse the original numbers on every change.

[pandas · Converting a Series with `astype`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.astype.html) · [Conditional replacement with `Series.where`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.where.html)

Counting the original readings gives three measurements. Filtering to
`seconds <= 90` leaves two. The display with `"edit"` still has three
entries because replacing a value keeps its row.

**What if the editor wants only clips that need a cut?** Filter the
original measurements with `duration[duration > 90]`. Only L remains, at 104 seconds.
The briefing needs all three labels. The editing queue needs only L.

(l28-figure)=
## Test the data a figure actually shows

### Predict the trace

A **trace** pairs each horizontal coordinate with the vertical value
at the same position. Look inside the first second of clip K. The
previous table had one row per recording. Now each row describes one
sound measurement **within** that recording. Time starts at zero.
The sound meter reports the level in decibels (dB) above the quiet
tunnel reference.

| Time from start (s) | Level above reference (dB) |
|---:|---:|
| 0 | 4 |
| 1 | 12 |

**Predict the change.** The chart should rise by 12 − 4 = 8 dB over one second.
Reversing just the levels gives the same number of readings and
an 8 dB fall.

Read `for time, value in points` first, as in
{ref}`Lesson 5 on list comprehensions <l05-read-a-comprehension-in-execution-order>`.
Each pass unpacks a time and its sound level. The expression before
`for` chooses which one to keep in each list.

Run the cell with both measurements. Replace `(1, 12)` with `(1, None)`.
Will the length check catch the missing reading?

```{code-cell} python
# Each pair holds a time and a sound level.
name = "reading"
points = [(0, 4), (1, 12)]

# Build the horizontal and vertical coordinates in matching order.
times = [time for time, value in points]
values = [value for time, value in points]

# Check that every time has a corresponding value.
assert len(times) == len(values)

print(name, values)
```

Expected output

```text
reading [4, 12]
```

Both comprehensions visit the same points in the same order. The edited cell
prints `reading [4, None]`. A missing reading still occupies a position,
so both lists have length two.

Restore the original points and insert `values.reverse()` just before the assertion.
The length check passes again, but the reading at time 0 is now 12.
To keep each measurement with its time, reorder whole pairs before
building the two lists.

### Inspect the Plotly graph object in VS Code

Recall {ref}`Lesson 24’s graph objects <l24-customize-one-trace-with-graph-objects>`.
The figure holds the chart. A trace holds a series of marks. In a
scratch notebook with the course kernel, start with 4 dB at time 0
and 12 dB at 1 second. The test uses `zip(trace.x, trace.y, strict=True)`
to pair each time with its plotted level. Converting those pairs to a list
forces Python to check both sequences all the way to the end. If one ends
early, `strict=True` raises `ValueError`.

| Build the figure | Inspect the result |
|---|---|
| `go.Scatter` creates a trace and `fig.add_trace` attaches it. | `fig.data[0]` holds the first trace, including its x and y values. |
| `yaxis_title` sets the vertical title through a layout shortcut. | `fig.layout.yaxis.title.text` gives the displayed text. |

```python
import plotly.graph_objects as go

# Keep the times in seconds and the sound levels in decibels.
name = "reading"
times = [0, 1]
values = [4, 12]

# Draw one series with lines and markers, then label both axes.
fig = go.Figure()
fig.add_trace(go.Scatter(
    x=times, y=values, name=name, mode="lines+markers"
))
fig.update_layout(xaxis_title="Time (s)", yaxis_title="Level (dB)")

# Check the actual trace rather than just the input lists.
trace = fig.data[0]

print(trace.name, list(trace.y))

# Pair coordinates in plotting order and check the displayed units.
assert list(zip(trace.x, trace.y, strict=True)) == [(0, 4), (1, 12)]
assert fig.layout.yaxis.title.text == "Level (dB)"
fig.show()
```

Python output before the figure

```text
reading [4, 12]
```

**Read the plotted pairs.** The line rises from `(0, 4)` to `(1, 12)`.
A plotting mistake can leave the original lists untouched. Read the
values on the figure itself.

| Change | Which check catches it? |
|---|---|
| Use `y=values[::-1]` in `go.Scatter`. | The first assertion sees `(0, 12)` where it expected `(0, 4)`. |
| Restore the values and shorten the y-axis title to `"Level"`. | The pairs pass. The second assertion catches the missing unit. |

Both checks work without a chart window. A shorter list of levels would
stop the strict pairing check before Python reached the title check.

[Plotly · Graph objects and Figure structure](https://plotly.com/python/graph-objects/)

(l28-rehearse-a-control-change)=
### Rehearse a control change

A reviewer chooses a starting time in seconds for a sound trace.
The display should show measurements at or after that time. The two
original points are `(0, 4)` and `(1, 12)`. Sketch the three states
below before connecting any controls.

| Start time | Coordinates at or after the start | Expected display |
|---:|---|---|
| 0 | `(0, 4)` and `(1, 12)` | Two markers joined by a line |
| 2 | None | An explanation that the interval contains no samples |
| 1 | `(1, 12)` | One marker, with the old message gone |

**Why test in this order?** Starting with an empty interval would
never expose a chart left over from a previous request. Finishing
with one point checks whether the empty message disappears too.

**Optional VS Code rehearsal.** Write a function that accepts the
points and start time and returns the corresponding figure.

<figure class="lesson-flow">
<figcaption>Can each request stand on its own?</figcaption>
<ol>
<li><strong>Start at 0</strong><span>Save the figure with both points.</span></li>
<li><strong>Start at 2</strong><span>Check that the empty interval replaces the old chart.</span></li>
<li><strong>Start at 1</strong><span>Expect one marker. Check that the saved first figure still has two.</span></li>
</ol>
</figure>

If the original now shows one marker, the calls may share a figure.
Create a fresh figure per call. Once direct calls work, connect the
start control using the {ref}`Lesson 26 widget example <l26-connect-two-controls-in-vs-code>`.
If the control fails, inspect the parameter name and selected value.

(l28-studio)=
(studio-filter-by-the-state-at-the-other-end)=
## Studio · Filter events by a related airport attribute

**Ungraded studio · Work locally in HW6.** The wind tunnel examples
used clip IDs to check the result of a lookup. Here the ID follows a
flight event. One row describes a scheduled arrival or departure at
a local airport. Two events can share a flight or a support hour.

- **Read** `practice/lesson28.md`.
- **Edit only** `practice/lesson28.py`.
- **Use** the supplied `report.py` even if earlier homework functions are unfinished.

A team flies from Colorado Springs to Texas and back. The Colorado
Springs coordinator needs to see both the send-off and the pickup.
Keep **COS** selected as the local airport and choose **TX** for
the state at the other end. For departures that’s the destination.
For arrivals it’s the origin.

| Flight | Event at COS | State at the other end | Visible at COS with TX selected |
|---|---|---|---|
| COS → Dallas | Departure | Texas | Yes |
| Dallas → COS | Arrival | Texas | Yes |
| Denver → COS | Arrival | Colorado | No |

In the third case, changing TX to All makes the arrival visible again.
The chart, table and headline should all reflect that change.

<figure class="lesson-flow">
<figcaption>Plan the 70-minute studio</figcaption>
<ol>
<li><strong>Trace · 15 min</strong>Predict the event IDs for two selections before running the program.</li>
<li><strong>Implement · 30 min</strong>Check the join, selection and display separately.</li>
<li><strong>Swap seats · 25 min</strong>Test a change, an empty result and a return to the original selection.</li>
</ol>
</figure>

(trace-one-request-15-minutes)=
### Trace one request

Read `refresh` at the bottom of your starter. Its `summarize` parameter
is a function the notebook supplies. The expression `summarize(selected)`
calls it on the rows you choose. Read the calls in order and sketch
what one row represents after each step.

| Stage | What one row means | Evidence to keep |
|---|---|---|
| Read | One arrival or departure at the local airport | Event ID, direction and both clocks |
| Attach state | The same event with the other airport’s state | IDs and order before and after the join |
| Select | One event matching the current controls | The IDs you predicted |
| Summarize | One airport and local support hour | Counts from both directions combined |
| Display | One bar per matching hour | The same selection in the title and headline |

**Before you run code**, use the four invented events in
`practice/lesson28.md`.

1. Write down the IDs for **COS / TX** and **COS / All**.
2. Compare with the practice example. A missing state prevents a definite match to Texas. The event at COS still exists.

**Where is the evidence lost?** The hourly summary keeps airport,
hour and counts. It drops state and event IDs. Two routes can share
one hour, so a count cannot identify the Texas events. For another
example, {ref}`trace a clip through a pipeline <l28-pipeline>`.

(implement-the-change-30-minutes)=
### Implement the change

Save after each task and run its individual check from the HW6 root.
For example, `python check.py --task P28.1` checks the first task.

**Check the join.** Many flights can use the same airport. Two directory
rows for a single airport can duplicate one flight event. Compare the
event IDs before and after attaching the state. If the row count looks
right but the IDs differ, {ref}`trace the matching pairs <l28-join>`.

<p class="l01-practice"><strong>Try P28.1</strong> · In <code>practice/lesson28.md</code>, attach the other airport’s state without dropping an event.</p>

**Check the selection.** All removes the state restriction while keeping
the local airport selection. After an empty selection, the supplied
summary still needs the column names to read the input. Review
{ref}`filtering rows and replacing values <l28-selection>` if the chart
still includes events you meant to exclude.

<p class="l01-practice"><strong>Try P28.2</strong> · In <code>practice/lesson28.md</code>, select events by local airport and the state at the other end.</p>

**Check the display.** An hour with scheduled events and zero affected
events has a bar of height zero. An empty selection has no matching
events at any hour. In this studio the empty display should contain
**no traces**. The Lesson 24 homework required one empty trace.
Review {ref}`the two empty figures in Lesson 24 <l24-decide-what-to-test-when-the-chart-changes>`.
Inspect `len(figure.data)` before trying to read `figure.data[0]`.
See {ref}`how to test a figure <l28-figure>` for a worked comparison.

<p class="l01-practice"><strong>Try P28.3</strong> · In <code>practice/lesson28.md</code>, return the chart and headline for the same selection.</p>

(swap-seats-and-try-to-break-it-25-minutes)=
(swap-seats-and-try-to-break-it)=
### Test the interface with a partner

After the break, open `practice/studio28.ipynb`, select your HW6 kernel
and choose **Restart Kernel and Run All**. Have a partner use the
controls. Keep COS selected for the first four requests.

**Review the claim** using {ref}`the code review from Lesson 27 <l27-review-supplied-code>`.
“The number of bars stayed the same, so the selection failed.”

- **One bar means one hour.** Predict which events belong to it. Check the hour label, count and contributing IDs.
- **Same hours, different count.** Suppose six events at 07:00 are affected, four of them on Texas routes. The bar stays at 07:00 while its height falls from 6 to 4. That change is correct.
- **Same height, different events.** Now try a different hour with four affected Texas events and two on-time Colorado events. Choosing TX leaves the height at 4. The scheduled count falls from 6 to 4. Check the headline as well.

| State | What to inspect |
|---|---|
| All | Record the headline and one hour’s bar height. |
| TX | Trace a departure to Texas and an arrival from Texas, using different hours if needed. |
| TEST | This supplied choice matches no events. Check that the old bars and counts have disappeared. |
| All again | Compare the headline and chosen bar with the first result. |

**Switch airports and repeat a selection.** Trace one event from its
state match to its **support hour**. A cancellation, diversion or delay
of at least 15 minutes counts once per event, even if two conditions apply.

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| The controls are missing. | The notebook may have failed to display the widgets. | Run `request("COS", "TX")` directly. Change the state in that call and compare the table, message and trace values. |
| A join keeps the row count but changes the total. | A lost event and a duplicate can cancel in the count. | Compare how often each event ID occurs before and after the join. |
| Old bars remain after selecting TEST. | The filter kept rows or the display reused an earlier figure. | Inspect the table passed to the figure. If it is empty, check the display. If it contains rows, check the filter. |
| An edit seems to have no effect. | The notebook is using an earlier import. | Save the Python file, restart the kernel and run all cells. Replay the same choices. |

Record one input that would expose the failure again. Run
`python check.py --practice 28` from the HW6 root before leaving the studio.

(l28-pa3-self-check)=
## PA3 review and self-check

Work independently for **28 minutes**. Spend eight minutes on the
recorder trace, twelve on one skill and eight on the workflow.
Make your prediction before reading the reasoning table.

### Trace a small data problem without running it

For this independent rehearsal, use a new wind tunnel recording log.
Each row represents one recording attempt. The code identifies the
**recorder**, so the same code can appear on several attempts.
A second table should assign each recorder to one room. The three
rows for `005` are separate attempts, so a repeated recorder code in
this log is expected. A repeated code in the room table is a problem.

| Recorder | Elapsed seconds |
|---|---:|
| 005 | 6 |
| 005 | 0 |
| 005 | missing |
| 011 | 3 |

Work out the counts and mean for recorder `005` on paper. Then suppose
the room table lists `005` twice and `011` once. Predict both the
number of rows for `005` and the total number of rows after joining
the **original attempts**. Compare your predictions with the trace.

| Step | Check | Result and reasoning |
|---|---|---|
| Read | Preserve `005`. | Read the recorder column as text. An integer would lose the two leading zeros. |
| Summarize | Compare size, count and mean. | All three attempts count toward size. Two have measured times, so the mean is `(6 + 0) / 2 = 3` seconds. |
| Join | Give `005` two room matches. | The three attempts for `005` produce six rows. Recorder `011` adds one more, for seven rows total. The four measured times for `005` still average `(6 + 6 + 0 + 0) / 4 = 3`. |
| Break a tie | Put `011` first in the input. | Both means are 3. If the smaller code must win a tie, `005` should still appear first. Reversing the input tests whether the sort depends on input order. |
| Assign | Attach a returned Series to the table. | pandas matches index labels. A Series indexed by recorder code can have the expected length and still misalign with numbered rows. Check the labels, data type and one known value. |

**Would a total catch a lost recording?** Isolate the second attempt
for `005`. Compare the correct report with one that lost this row.

| Report | Rows | Recorded times | Total seconds |
|---|---:|---:|---:|
| The zero-second attempt is present. | 1 | 1 | 0 |
| The attempt has disappeared. | 0 | 0 | 0 |

Both totals are zero. Checking the row count catches the lost attempt.
If the row remained but the value went missing, the row count would
still be one and the count of recorded times would fall to zero.
Check all three quantities when the distinction changes your decision.

### Pick a skill to rehearse

| Skill | Try it in a scratch file | Revisit |
|---|---|---|
| Summaries | Compute a count and a mean for zero, missing and positive values. | {ref}`Counting rows and readings <l20-count-records-measurements-or-categories>` |
| Joining | Trace one missing key and one repeated key. Check which records survive. | {ref}`Comparing joins <l21-four-joins-on-the-same-inputs>` |
| Validation | Change one field and identify the original record affected. | {ref}`Checking a correction <l22-verify-what-a-correction-is-allowed-to-change>` |
| File handling | Write an empty report and read its column names back. | {ref}`An empty report <l23-distinguish-a-failed-refresh-from-an-empty-report>` |
| Figures | Inspect one trace and both axis labels without displaying the figure. | {ref}`Reading a trace <l24-check-the-figure-itself>` |
| API use | Predict a return type and verify it on the smallest useful example. | {ref}`Reading a signature <l25-read-a-signature-alongside-its-documentation>` |
| Interaction | Select data, select nothing and restore a valid choice. | {ref}`Replaying a request <l26-widget-callback>` |
| Testing | Write a case that fails on the old behavior and passes after the repair. | {ref}`A regression test <l27-protect-the-repair>` |

### Rehearse the workflow

Use the local HW6 root for this rehearsal. Check P28.2 before the
whole studio, then inspect the style and changes in the practice file.

```sh
python check.py --task P28.2
python check.py --practice 28
python -m ruff check practice/lesson28.py
python -m ruff format --check practice/lesson28.py
git diff -- practice/lesson28.py
```

For a quick pytest rehearsal, open a scratch folder in a separate
terminal. Use the {ref}`sound meter chart <l28-figure>` to practice
detecting a missing axis unit.

1. In `test_meter.py`, define `test_axis_unit()`. Inside it, use the
   Plotly example for the two points and figure, omitting `fig.show()`.
   Keep the assertion that reads the vertical axis title.
2. Run `python -m pytest -q test_meter.py`. With the original title
   `"Level (dB)"`, the test should pass.
3. Change only the title in `fig.update_layout` to `"Level"`. Rerun
   the test. The plotted points still match, but the missing unit
   should trigger a failure. Restore the unit and rerun the test.

## Assignments and submission

| Work | Where it belongs | What to do |
|---|---|---|
| HW6 | The submitted commit | HW6 was due **before Lesson 28**. Leave the submission unchanged. |
| Ungraded studio | `practice/lesson28.md`, `practice/lesson28.py` and `practice/studio28.ipynb` | Run `python check.py --practice 28` from the HW6 root. Save locally without pushing. |
| PA3 rehearsal | A scratch folder | Keep your practice separate from the submitted work. No submission is required. |
| PA3 | Assigned assessment repository at **Lesson 29** | Review the [assessment scope and setup](lesson29.ipynb) before the assessment. |

Close the practice files. The supplied Python quick reference for PA3
is `API_REFERENCE.md` in the assessment repository.

**Next lesson** · [Programming Assessment 3](lesson29.ipynb) is individual, Level 0.
The 90 minutes include submission. PEX3 opens after PA3 closes.

(l28-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-28">
<summary><strong>Can you test a filter without checking every reading?</strong><span>Optional · Ungraded · 4 min</span></summary>

Two recorders measure the same three sound levels in a wind tunnel.
Both read 4, 12 and 7 dB in that order. One clock starts at 0 seconds
and the other at 10. To see the same part of the run, move
the {ref}`display start time <l28-rehearse-a-control-change>` forward
by 10 seconds too. The selected sound levels should stay the same.

| Clock | Sample times (s) | Display from (s) | Levels shown (dB) |
|---|---|---:|---|
| Original | 0, 1, 2 | 1 | 12, 7 |
| Shifted | 10, 11, 12 | 11 | 12, 7 |

This is **metamorphic testing**. Change an input in a controlled way,
then check how the two results relate. You can check a recording with
a million samples this way without listing a million expected values.

```{code-cell} python
def levels_from(points, start):
    # Keep sound levels at or after the chosen start time.
    return [level for second, level in points if second >= start]


# Each pair holds (seconds, decibels).
samples = [(0, 4), (1, 12), (2, 7)]
shifted = [(second + 10, level) for second, level in samples]

# Shift the start time with the clock.
original = levels_from(samples, 1)
later = levels_from(shifted, 11)

# Check the relationship and the boundary separately.
print(original, later)
print("Same levels?", original == later)
print("Correct at the boundary?", original == [12, 7])
```

Expected output

```text
[12, 7] [12, 7]
Same levels? True
Correct at the boundary? True
```

The first check tests the effect of changing clocks. The second uses
the rule that a sample **exactly at the start** belongs on the display.

**Try it.** Change `second >= start` to `second > start`.
Which check catches the missing sample?

<details class="beyond-answer">
<summary>Check your prediction</summary>

Both calls return `[7]`. The clocks still agree, so the first check
passes. The second fails because both calls dropped the 12 dB sample
on the boundary. Pair a check across runs with a small example whose
correct answer you can work out independently.

</details>

[Hillel Wayne · Metamorphic Testing](https://www.hillelwayne.com/post/metamorphic-testing/)

</details>
