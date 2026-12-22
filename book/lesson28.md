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

## Vocabulary and review tools

| Term | Meaning | Example |
|---|---|---|
| **Unit of observation** | What one row represents | A row can describe one reading or a whole day of readings. |
| **Key** | A field or combination of fields used to identify a record or make a match | An ID identifies a reading. Its group code links it to a rule. |
| **Cardinality** | How many rows on one side can match rows on the other | In a many-to-one lookup, several readings can share one rule. |
| **Multiplicity** | How many times an item occurs | The ID 8 occurs twice in `[8, 3, 8]`. |
| **Filter** | A rule that keeps or removes entire rows | Keep rows with positive values. |
| **Aggregation** | Combining observations into a summary | Calculate one mean for each day. |
| **Audit trail** | Evidence explaining how a result was produced | Keep each excluded record’s ID and the reason for exclusion. |
| **Interface** | What a caller supplies and what it gets back | Pass a table and a minimum value. Get a table of qualifying rows. |
| **Callback** | A function called in response to an event | Selecting a new minimum updates the report. |
| **Trace** | A plotted data series and the instructions for drawing it | One line trace pairs times with readings. |
| **Round trip** | Writing data and reading it back | Check that a CSV preserves the intended columns and codes. |

### Keywords, functions and methods

`if`, `return` and `assert` are Python keywords. A function can use
`if` to choose a result and `return` to pass it to its caller. The
caller can use `assert` in a test to check the result. In the table,
`df` is a DataFrame, `s` is a Series and `fig` is a Plotly figure.

| Expression | How to read the result |
|---|---|
| `df.merge(rules, on="group", how="left")` | Keep each left row and attach every rule matching its group. A repeated key on the right can multiply rows. |
| `df.loc[mask]` | Keep the rows marked true by a Boolean Series. |
| `df.empty` | True if either axis has length zero. A row of missing measurements is still a row. |
| `len(df) - df["value"].count()` | Subtract the number of recorded values from the row count to find how many are missing. |
| `s.is_unique` | `False` means a value repeats. Repeated lookup keys can give one observation several matches. |
| `s.map(limits)` | Look up each value in the dictionary `limits`. Keep the row labels. |
| `set(ids)` and `Counter(ids)` | A set keeps distinct IDs. A `Counter` also records how often each ID occurs. |
| `s.astype(str)` | Convert the values to strings for display and keep their index labels. |
| `s.where(mask, replacement)` | Keep each value where the mask is true and substitute the replacement where it is false. |
| `len(fig.data)` | Count the traces. An empty trace counts as one trace, even with no points. |
| `fig.data[0].x` and `fig.data[0].y` | If a trace exists, inspect the first trace’s horizontal and vertical values in plotting order. |
| `fig.layout.yaxis.title.text` | Check the displayed axis title against the quantity and units in the data. |

**Read a function boundary.** One function selects rows. Its caller
can inspect those rows before calculating a total. With values 2, 5
and 8 and a minimum of 5, predict which labels reach the caller.

```{code-cell} python
import pandas as pd

def select(frame, minimum):
    mask = frame["value"] >= minimum
    return frame.loc[mask]

data = pd.DataFrame({"value": [2, 5, 8]}, index=["a", "b", "c"])
chosen = select(data, 5)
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

The comparison keeps 5 and 8. The returned table lets the caller
check both the IDs and the sum. Change `>=` to `>`. Row b disappears
and the total falls to 8. The wrong selection is already visible
before the addition. Returning just the sum would hide that evidence.

**In class, start here.** HW6 was due before class. Keep the submitted
commit unchanged. Use your local HW6 folder for two activities.

1. Jump to the {ref}`travel desk studio <l28-studio>`. Spend 70 minutes
   adding a state filter and testing the display with a partner.
2. Switch to the {ref}`independent PA3 rehearsal <l28-pa3-self-check>`
   for 28 minutes. Work alone.

**Optional reference.** The next four sections follow recordings from a
wind tunnel test. Use them when you need help with a pipeline, a join,
a filter or a chart. The studio links to each example where it applies.

(l28-pipeline)=
## Design the pipeline before coding

### Define one decision per stage

A **pipeline** passes data from one processing stage to the next.
A modular design gives each function one decision and makes its
result available to check. Before combining rows, identify the
fields needed for the next decision. A total duration alone cannot
tell you which individual recording exceeded its limit.
See {ref}`Lesson 23’s pipeline trace <l23-trace-one-row-and-one-decision>`.

In a simulated Air Force wind tunnel exercise, a cadet team records
the sound of airflow past a model wing. The team will play short audio
clips during a test review. Each **clip** is one recording attempt.
The test **series** identifies the playback rule for that attempt.
Here the column `series` holds codes such as A and B. A pandas `Series`
is the object you get when you select that column.

The recording log and the playback rules come from different files.
A duration of zero means the recorder captured no audio. A question
mark means the log has no duration for that attempt. The review team
needs to know which clips to shorten and which to investigate.

| `clip` | `series` | `seconds` |
|---|---|---:|
| 007 | A | 68 |
| 008 | A | ? |
| 009 | B | 0 |

| `series` | Playback limit (seconds) |
|---|---:|
| A | 60 |
| B | 90 |

An exact fit is allowed. Compare each recorded duration with its own
limit. Clip `007` needs an excerpt because 68 − 60 = **8 seconds over**.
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

An **interface** specifies the inputs and result at a function
boundary. For a playback review, one function looks up the limit
using a series code. The next computes excess time from two numbers
in seconds. Keep the clip ID at both boundaries so a reviewer can
find the recording. Follow clip `007`, a 68-second recording in
series A, through the two decisions.

<div class="syntax-strip" role="group" aria-label="The reader preserves text ID 007 and series A. A lookup supplies 60 seconds. The comparison finds eight seconds over the limit.">
<code><span class="syntax-iterate">"007", "A", 68</span> → <span class="syntax-result">"007", 68, 60</span> → <span class="syntax-select">"007", 8</span></code>
<div class="syntax-key"><span class="syntax-iterate">ID, series, seconds</span><span class="syntax-result">ID, seconds, limit</span><span class="syntax-select">ID, seconds over</span></div>
</div>

The series is needed until the lookup supplies the limit. For
series A, the limit is 60 seconds. To calculate the amount over
the limit, subtract the limit from the duration and use zero if
the difference is negative. Change only the series to B. The same
68 seconds now fits within 90 seconds, so the excess falls to zero.

```{code-cell} python
def excess(seconds, limit):
    return max(0, seconds - limit)

limits = {"A": 60, "B": 90}
for series in ["A", "B"]:
    limit = limits[series]
    print("007", series, excess(68, limit))
```

Expected output

```text
007 A 8
007 B 0
```

The caller chooses the limit. The function `excess` works with
numbers alone. Change A’s limit to 68 in the dictionary. Its excess
becomes zero, and the calculation for B stays the same. If a later
review allows longer clips, only the rule table needs to change.

Clip `008` takes a different path. Its duration is unknown. Validation
records the ID and reason “missing duration” before any arithmetic.
Filling that field with zero would falsely report an empty recording.
A test of the row count alone would miss the change in meaning.

### Preserve information at the first read

The CSV stores the clip IDs as three characters each. Compare the last
two durations. One is unknown and one is a measured zero.

<!-- sample: lesson28_clips.csv -->

Open the file directly in {ref}`Live Code <browser-live>`. In VS Code,
download the CSV and run the script from its folder.

`dtype={"clip": str}` tells the reader to keep the ID as text.
`na_values=["?"]` gives it an extra marker for a missing value.
By default, `.mean()` skips missing values and includes recorded
zeros. Count the measurements that will contribute before dividing.

:::{admonition} Browser experiment A · Preserve leading zeros
:class: experiment

Predict the IDs, the two counts and the mean. Run the cell, then remove
the `dtype` argument and compare the IDs.
:::

```{code-cell} python
import pandas as pd

d = pd.read_csv("lesson28_clips.csv", dtype={"clip": str}, na_values=["?"])
print(d["clip"].tolist())
print(d["seconds"].count(), len(d))
print(d["seconds"].mean())
```

Expected output

```text
['007', '008', '009']
2 3
34.0
```

Line 3 reads `clip` as text and interprets `?` as missing. The IDs
retain their leading zeros. Two of the three records have measured
durations. The mean includes the zero for clip `009`, so the result
is (68 + 0) ÷ 2 = 34 seconds.

Without `dtype`, pandas reads the codes as integers `[7, 8, 9]`.
Converting `7` to text gives `"7"`. The original might have been `7`,
`07` or `007`. Only a separate rule about the width of a code could
tell you how many zeros to add back.

| Change | Result | Which clips contribute to the mean |
|---|---|---|
| Use the original records | `68 / 2 = 34` | Both measured clips, including the one lasting zero seconds |
| Replace missing durations with zero | `68 / 3 ≈ 22.67` | All three clips, with an assumed duration for `008` |
| Drop all zero values as well as missing ones | `68 / 1 = 68` | Only `007`, the one positive measurement |

Try `print(d["seconds"].fillna(0).mean())` at the end of the cell.
The total stays at 68 seconds, but the divisor grows from two to three.
For a report on measured clips, write “Two of the three clips had recorded
durations. Their mean was 34 seconds.”

If the team sorts the log, `008` still needs a measurement, even if
it moves to the first row. Recording the clip ID and the reason for
exclusion lets someone find that clip in either version of the log.

**Separate missing data from bad data.** Suppose a later file contains
the following raw fields. This recorder accepts nonnegative whole
seconds and uses `?` for an unknown duration. Check the spelling and
the range before summarizing.

| ID | Raw field | Decision | Reason |
|---|---|---|---|
| 010 | `?` | Request the duration | The file explicitly marks it missing. |
| 011 | `6O` | Flag the original text | The last character is the letter O. |
| 012 | `-3` | Flag the value | It is a number but a duration cannot be negative. |
| 013 | `0` | Keep the measurement and flag the recording | The recorder measured zero seconds. |

Converting every unreadable field to a missing number would make
`010` and `011` look alike. Keep the original field beside the ID
until the team can tell why it failed validation.

**Count the clips needing each action.** Return to the three original
recordings. Every series here has a known limit. Use `.map()` to
bring the appropriate limit to each row. The duration column
contains numbers and one missing value, written as `None` when
constructing the table. Pandas stores that missing value as `NaN`
in this numeric column. Test for it with `.isna()`. Both comparisons
against `NaN` below give `False`. Each Boolean sum counts the rows
that satisfy one condition.

```{code-cell} python
import pandas as pd

clips = pd.DataFrame({
    "series": ["A", "A", "B"],
    "seconds": [68, None, 0],
}, index=["007", "008", "009"])
limits = clips["series"].map({"A": 60, "B": 90})
seconds = clips["seconds"]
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

Only `008` lacks a measurement. Only `009` has a measured zero.
Only `007` exceeds its playback limit. Because no rule is missing,
the team can interpret every measured duration. A missing rule would
need its own check before the comparison.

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

**Verify the boundary in pandas.** Replace `None` with `60` above,
then change the first `"A"` in the input list to `"B"`. The counts
should be 0 missing, 1 empty and 0 over. Leave the recordings alone
and change `>` to `>=`. The over-limit count rises to 1 because the
new comparison flags the exact fit at `008`. Restore `>` to enforce
the stated rule.

### Test the output at the other end

Return to the original log. Clip `007` lasted 68 seconds, eight
seconds over the limit for series A. The editor wants a file listing
each clip to shorten and its **original duration**. The next tool
expects exactly two columns, `clip` and `seconds`. Will pandas include
the row index as a third field?

```{code-cell} python
import pandas as pd

d = pd.DataFrame({"clip": ["007"], "seconds": [68]})
target = "lesson28_export.csv"
d.to_csv(target, index=False)
print(pd.read_csv(target).columns.tolist())
with open(target) as saved:
    print(saved.read(), end="")
```

Expected output

```text
['clip', 'seconds']
clip,seconds
007,68
```

Line 5 replaces `lesson28_export.csv` each time, omitting the row
index. Line 6 reopens the saved CSV and prints the column names the
next tool would receive. The last two lines show the saved header and
the row for clip `007`. This check inspects only the column names of
the reloaded table. To check the IDs too, pass `dtype={"clip": str}`
to `read_csv` to preserve the zeros.

Change line 5 to `d.to_csv(target)` and rerun. Pandas now writes
the index too. The header begins with a comma because the index has
no name. When pandas reads that file, it names the extra column
`Unnamed: 0`. Compare that name with the actual header `,clip,seconds`.
If the index carries an important identifier, give it
a name and make it an explicit column before export.

Now try `d.iloc[:0].to_csv(target, index=False)` on line 5.
The slice starts at position zero and stops just before position
zero, so it keeps the columns and selects no rows. The file still
has a header and line 6 still finds both
column names. A completely blank file would give the reader no names
to work with.

[pandas · Exporting a DataFrame to CSV](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.to_csv.html)

(l28-join)=
## Test the relationship between sources

### Trace the matching pairs

Use {ref}`Lesson 27’s ID check <l27-follow-an-identifier-through-the-pipeline>`
to compare the IDs before and after the join. A repeated ID can
hide a missing ID when you check only the row count.

With no `how` argument, `merge` performs an **inner join**. Count
one row for every matching pair. A clip with two partners contributes
twice, and a clip with no partner contributes nothing.

For a shorter wind tunnel briefing, the new playback limits are
45 seconds for A and 90 for B. To isolate the join, use just two
test clips, X and Y, one from each series. Both should appear once.
The rule file has a typo. Predict how often each clip ID will appear.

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

clips = pd.DataFrame({"clip": ["X", "Y"], "series": ["A", "B"]})
rules = pd.DataFrame({"series": ["A", "A"], "limit": [45, 90]})
linked = clips.merge(rules, on="series")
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
count. Line 6 prints `2 2` both times.
Only line 7 changes when you correct the rule for B.

Restore the original rules and add `how="left"` to the merge. X appears
twice, once with each limit. The third row keeps Y with a missing limit,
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
example. A separate check is needed to detect an incorrect limit.

### Compare counts, membership and order

The extra X in the previous join hid the loss of Y from a length
check. A set comparison would have caught the missing Y. What if
the same two codes still appear, but one occurs too often?

Use the **series codes** from the original recording log. Clips
`007`, `008` and `009` belong to A, A and B. Compare that sequence
with an export that lists A, B and B. Both have three rows and both
include A and B.

Recall {ref}`the character counts in Lesson 11 <l11-count-in-one-order-and-report-in-another>`.
Here a label plays the role of a character. Counting each code lets you
spot a repeated observation that a set alone would hide.

`Counter` comes from Python’s `collections` module. It builds a
specialized dictionary with one key for each distinct item and its
count as the value. For example, `Counter(a)["A"]` tells you how
often A occurs, regardless of its positions in the list.

```{code-cell} python
from collections import Counter

a = ["A", "A", "B"]
b = ["A", "B", "B"]
print(set(a) == set(b), Counter(a) == Counter(b))
```

Expected output

```text
True False
```

Line 5 first asks whether both reports use the same codes. The sets
contain A and B. `Counter` then compares how often each code occurs.
A occurs twice in `a` but only once in `b`.

Set `b = ["B", "A", "A"]`. Both checks now pass. A direct list
comparison still fails because the first codes differ. Compare lists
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

Two properties determine whether every clip gets exactly one rule.
The rule key must be unique and every observed series must have a
match. Test both properties before joining. Then check the results
to catch a mistake in how the code combined the tables.

Use the clip table `X → A, Y → B` and the original rules `A → 45, A → 90`
from experiment B. Run the inner join. Append one group of tests at
a time so the first failure does not conceal the next one.
For example, `clips["series"].isin(keys)` gives a flag per clip.
Calling `.all()` asks whether every flag is true. For the original
rules the flags are `[True, False]` because B has no match.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Before joining
:class-card: comparison-card

```python
keys = rules["series"]
assert keys.is_unique
assert clips["series"].isin(
    keys
).all()
```

The first assertion raises `AssertionError` because A repeats.
Run the second separately. It fails because B lacks a rule.
:::
:::{grid-item-card} After joining
:class-card: comparison-card

```python
ids = linked["clip"].tolist()
assert ids == clips["clip"].tolist()
assert linked["limit"].notna().all()
```

The ID assertion raises `AssertionError`. Both rows do have
a limit, so the final assertion passes when run separately.
:::
::::

The join produced `["X", "X"]` instead of `["X", "Y"]`. Calling
`.notna().all()` on the limits cannot detect the absent clip. It
checks only the values in rows the join actually returned.

Correct the second key to B. Rerun the join and check that both groups
pass. Now change only the first limit from 45 to 450 and rerun.
The checks still pass because each clip has one limit, even though X
now has the wrong one. A test that compares X's limit with 45 catches
the error.

Use assertions for tests. In an application that receives invalid
files, report the offending series to the person who can fix the input.
Python can skip assertions when run with optimization enabled.

Restore the limit of 45 and reverse the two corrected rules. X should
still get 45 seconds because it belongs to series A. Code that pairs
the first clip with the first rule now gives X the 90-second limit
for series B.

For the playback report, check both the number of matches per clip
and the actual limit from the rule file. A report can pass either
check alone and still send a clip to the wrong editing queue.

(l28-selection)=
## Keep calculations separate from display text

### Filtering rows and replacing values

A **filter** removes rows that fail a condition. **Replacement**
changes values at those positions while keeping the rows. In both
briefings, series B allows up to 90 seconds per clip. Focus on three
series B recordings that test the boundary, one at the limit, one
over and one under. The team wants to display `"edit"` in place of
an overlong duration while keeping every clip visible. Which
operation meets that need?
Compare both on the same recordings, as in {ref}`Lesson 27 <l27-replace>`.

| Clip | K | L | M |
|---|---:|---:|---:|
| Duration (seconds) | 90 | 104 | 61 |

In a scratch cell, construct a numeric Series and inspect it as a
dictionary. The clip IDs become keys.

```python
import pandas as pd

s = pd.Series([90, 104, 61], index=["K", "L", "M"])
print(s.to_dict())
```

Python output

```text
{'K': 90, 'L': 104, 'M': 61}
```

Read `s.index` as the labels of the three entries. The optional
`s.name` identifies the measurement for the whole Series. For example,
adding `name="seconds"` to the constructor changes `s.name` from
`None` to `"seconds"` and leaves K, L and M in place. Two entries
can share a label. A dictionary has just one value per key, so a
dictionary preview can hide a repeat. Review {ref}`Lesson 17 on repeated labels <l17-predict-the-shape-of-a-selection>`.

The condition `s <= 90` produces `[True, False, True]` in label order.
To display words and numbers together, `s.astype(str)` makes a text
Series with the same labels and the values `["90", "104", "61"]`.
Keep `s` for the numeric comparison. Read `.where(condition, other)`
as keeping the original value at each true position and substituting
`other` at each false one.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Filter observations
:class-card: comparison-card

```python
visible = s[s <= 90]
print(visible.to_dict())
```

```text
{'K': 90, 'M': 61}
```

K and M remain. The result no longer has an entry for L.
:::
:::{grid-item-card} Replace selected values
:class-card: comparison-card

```python
view = s.astype(str)
visible = view.where(
    s <= 90, "edit"
)
print(visible.to_dict())
```

```text
{'K': '90', 'L': 'edit', 'M': '61'}
```

All three labels remain. The middle entry becomes `"edit"`.
:::
::::

Use replacement for the briefing display. The comparison uses
numbers and the replacement uses a Series of text.
Comparing the text directly would put `"104"` before `"90"` because
Python compares `"1"` with `"9"` before looking at any other digit. Test the
numeric duration before formatting it for display.

:::{admonition} Browser experiment C · Keep the labels visible
:class: experiment

Predict the dictionary when `reveal` is false and again when it is true.
Then set `reveal` back to `False`, change the condition to `seconds > 90`
and compare the clips labeled `"edit"`.
:::

```{code-cell} python
import pandas as pd

def labels(seconds, reveal):
    view = seconds.astype(str)
    if not reveal:
        view = view.where(seconds <= 90, "edit")
    return view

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

The new condition reverses the meaning of the action. K is especially
useful because it lies exactly at the boundary. If a developer
accidentally changed `<=` to `<`, only K would change.

Line 4 gives the display its own text values. Append
`print(duration.to_dict())`. The result `{'K': 90, 'L': 104, 'M': 61}`
confirms the measured durations remain numeric. A callback can use the
same source to produce a new result every time a control changes.

[pandas · Converting a Series with `astype`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.astype.html) · [Conditional replacement with `Series.where`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.where.html)

Counting the original readings gives three measurements. Filtering to
`seconds <= 90` leaves two. The display with `"edit"` still has three
entries because replacing a value keeps its row.

If the editor needs a shorter list of clips to cut, which operation
would remove the two clips that already fit?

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

The chart should rise by 12 − 4 = 8 dB. Reversing the two levels
keeps the same number of readings and produces a fall of 8 dB.

Each reading is a pair of time and level. Use {ref}`Lesson 5’s reading order for a list comprehension <l05-read-a-comprehension-in-execution-order>`.
In each list below,
`for time, value in points` unpacks one pair at a time. The expression
before `for` chooses which of the two values to keep.

Run the cell with both readings, then replace `(1, 12)` with `(1, None)`.
Watch what the length check accepts.

```{code-cell} python
name = "reading"
points = [(0, 4), (1, 12)]
times = [time for time, value in points]
values = [value for time, value in points]
assert len(times) == len(values)
print(name, values)
```

Expected output

```text
reading [4, 12]
```

Lines 3 and 4 visit the same points in the same order. The edited cell
prints `reading [4, None]`. A missing reading still occupies a position,
so both lists have length two.

Restore the original points and reverse only `values` before line 5.
The length check passes again, but the reading at time 0 is now 12.
To keep each measurement with its time, reorder whole pairs before
building the two lists.

### Inspect the Plotly graph object in VS Code

Recall {ref}`Lesson 24’s graph objects <l24-customize-one-trace-with-graph-objects>`.
A figure holds the chart. A trace holds a series of marks, including
the x and y values you will check against the original pairs.

Use a scratch notebook with the course kernel. Start with two sound
levels, 4 dB at time 0 and 12 dB at time 1 second. The example below
builds the figure directly from these pairs.

`go.Scatter` builds a single trace that `fig.add_trace` attaches to
the figure. Read `fig.data[0]` to inspect that trace. Plotly accepts
`yaxis_title` as a shortcut when updating the layout. To read the
result back, follow the objects in `fig.layout.yaxis.title.text`.

```python
import plotly.graph_objects as go

name = "reading"
times = [0, 1]
values = [4, 12]
fig = go.Figure()
fig.add_trace(go.Scatter(
    x=times, y=values, name=name, mode="lines+markers"
))
fig.update_layout(xaxis_title="Time (s)", yaxis_title="Level (dB)")
trace = fig.data[0]
print(trace.name, list(trace.y))
assert list(zip(trace.x, trace.y, strict=True)) == [(0, 4), (1, 12)]
assert fig.layout.yaxis.title.text == "Level (dB)"
fig.show()
```

Python output before the figure

```text
reading [4, 12]
```

The markers at `(0, 4)` and `(1, 12)` are joined by an upward line.
The print reads the values on the figure itself. A mistake when
constructing the trace can leave the original lists unchanged.
The first assertion pairs the plotted coordinates and checks each
pair against the hand prediction. With `strict=True`, `zip` raises
`ValueError` if one sequence ends before the other. Without that
argument, an extra reading at the end could go unnoticed.

Try `y=values[::-1]` in `go.Scatter`. The first assertion fails because
the first pair is now `(0, 12)`. Restore the values and change the
y-axis title to `"Level"`. The pairs pass, but the second assertion
catches the missing unit. Both checks work without opening a chart
window.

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

To try this optional example in VS Code, write a function that accepts
the points and start time and returns the corresponding figure. Call it with `0`, `2` and `1` in
that order. Keep the first figure and inspect it after the last call.
It should still contain both points. If it now shows just one, the
function may be modifying a shared figure. Create a fresh figure inside
each call so each result keeps its own data.

After these direct calls work, use the
{ref}`Lesson 26 widget example <l26-connect-two-controls-in-vs-code>` to connect the
start value to a control. Inspect the parameter name and selected
value if a direct call works and the control does not.

(l28-studio)=
## Studio · Filter by the state at the other end

**This studio is ungraded.** Use the travel desk data from HW6.
Here each row represents a scheduled arrival or departure at an
airport. Work locally in your existing HW6 folder.
Open `practice/lesson28.md` and edit only `practice/lesson28.py`.
The supplied `report.py` works even if your earlier homework functions
are unfinished.

The coordinator at Colorado Springs (COS) needs to support a team on
both legs of a trip to Texas. At COS, a trip **to** Texas is a departure
and a trip **from** Texas is an arrival. In both cases, Texas is the
state at the other end. Keep the local desk separate from the state
being selected.

| Flight | Event at COS | State at the other end | Visible at COS with TX selected |
|---|---|---|---|
| COS → Dallas | Departure | Texas | Yes |
| Dallas → COS | Arrival | Texas | Yes |
| Denver → COS | Arrival | Colorado | No |

In the third case, changing TX to All makes the arrival visible again.
The chart, table and headline should all reflect that change.

### Trace one request · 15 minutes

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

Use the four invented events in `practice/lesson28.md`. Before running
any code, write down the IDs you expect for **COS / TX** and **COS / All**.
Compare with the practice example. A missing state prevents a definite
match to Texas. It does not erase an event at COS.

The hourly summary retains the airport, hour and counts. It drops
the state and event IDs. Two routes can contribute to one hour, so
the count alone cannot tell you which events involved Texas.
For a second example, {ref}`trace a clip through a pipeline <l28-pipeline>`.

### Implement the change · 30 minutes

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

### Swap seats and try to break it · 25 minutes

After the break, open `practice/studio28.ipynb`, select your HW6 kernel
and choose **Restart Kernel and Run All**. Have a partner use the
controls. Keep COS selected for the first four requests.

Use {ref}`the code review from Lesson 27 <l27-review-supplied-code>`.
Suppose a colleague says “The number of bars stayed the same, so the
selection failed.” Before judging the claim, agree on what a bar
represents. Two requests can keep the same hours and change the events
within them. Predict the membership of one hour, then check its label,
count and contributing event IDs. A count changing from 6 to 4 at the
same hour would refute the claim, even with the same number of bars.
If both counts are 6, the event IDs can still differ.

| State | What to inspect |
|---|---|
| All | Record the headline and one hour’s bar height. |
| TX | Trace a departure to Texas and an arrival from Texas, using different hours if needed. |
| TEST | This supplied choice matches no events. Check that the old bars and counts have disappeared. |
| All again | Compare the headline and chosen bar with the first result. |

Switch airports and repeat a selection. To explain a bar, follow a
contributing event from its state match to its **support hour**.
A cancellation, diversion or delay of at least 15 minutes counts once
for that event, even if two conditions apply.

If the controls do not appear, rerun the notebook cell containing
`request("COS", "TX")` with a different state. The printed table,
message and trace values let you check the same behavior directly.
For a mismatch, find the first wrong table. Save any repair in the
Python file, restart the kernel and replay the same sequence. Write
down one input that would expose the fault if it returned.
Run `python check.py --practice 28` from the HW6 root.

(l28-pa3-self-check)=
## PA3 review and self-check

Work independently for **28 minutes**. Spend eight minutes on the
recorder trace, twelve on one skill and eight on the workflow.
Make your prediction before reading the reasoning table.

### Trace a small data problem without running it

For this independent rehearsal, use a new wind tunnel recording log.
Each row represents one recording attempt. The code identifies the
**recorder**, so the same code can appear on several attempts.
A second table should assign each recorder to one room.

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
| Ungraded studio | `practice/lesson28.md` and `practice/lesson28.py` | Run `python check.py --practice 28` from the HW6 root. Save locally without pushing. |
| PA3 rehearsal | A scratch folder | Keep your practice separate from the submitted work. No submission is required. |
| PA3 | Assigned assessment repository at **Lesson 29** | Review the [assessment scope and setup](lesson29.md) before the assessment. |

Use the last four minutes to close the practice files and confirm where
to find the provided Python quick reference, `API_REFERENCE.md`, in the
PA3 repository. PA3 is individual, Level 0. Its 90 minutes include
submission. PEX3 opens after PA3.
