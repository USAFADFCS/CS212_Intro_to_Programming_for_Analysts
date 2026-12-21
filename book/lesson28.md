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

**HW6 was due before class.** Work in your local HW6 practice folder.
There is no new submission.

## Vocabulary and review tools

| Term | Meaning | Example |
|---|---|---|
| **Unit of observation** | What one row represents | One clip per row in a recording log. |
| **Key** | A field or combination of fields used to identify a record or make a match | A recording ID identifies a clip. A series ID links the clip to its podcast. |
| **Cardinality** | How many rows on one side can match rows on the other | Many clips may share one podcast series ID. |
| **Multiplicity** | How many times an item occurs | A list can have the correct distinct codes and still repeat one of them. |
| **Audit trail** | Evidence explaining how the result was produced | The IDs of rejected clips and the reason for each exclusion. |
| **Callback** | A function called in response to an event | Checking a box calls a function that displays clip lengths. |
| **Trace** | A plotted data series and the instructions for drawing it | A line showing a reading at each sample time. |
| **Round trip** | Writing data and reading it back | Checking that a CSV preserves the intended columns and codes. |

### Syntax worth checking before a rehearsal

| Expression | How to read the result |
|---|---|
| `len(df)` and `df["seconds"].count()` | The row count minus the number of recorded durations gives the number missing. |
| `s.is_unique` | `False` means a key repeats. A matching observation will pick up every row for that key. |
| `set(ids)` and `Counter(ids)` | A set lists distinct IDs. A `Counter` also records how often each ID occurs. |
| `s.astype(str)` | Convert the values to strings for display and retain their index labels. |
| `s.where(mask, replacement)` | The result keeps the index and replaces each value where the mask is false. |
| `fig.data[0].y` | Read the vertical coordinates in the order the first trace will draw them. |
| `fig.layout.yaxis.title.text` | Check the displayed axis title against the quantity and units in the data. |

## Design the pipeline before coding

### Define one decision per stage

A podcast editor compares each clip in a recording log with the
duration limit for its series. Series A allows 60 seconds and series B
allows 90. A clip exactly at the limit is allowed. A duration of zero
is a recorded value. A question mark means the measurement is missing.
Predict which clips need an edit or a measurement.

| Clip | Series | Seconds |
|---|---|---:|
| 007 | A | 68 |
| 008 | A | ? |
| 009 | B | 0 |

Clip `007` runs 8 seconds over its limit and needs an edit. Clip
`008` needs a measurement. Clip `009` is within its limit. A report
showing only the last clip would hide the other two decisions. Keep
a record of exclusions.

| Stage | Responsibility | Result a caller can inspect |
|---|---|---|
| Read | Preserve codes and recognize missing markers | Three rows and the original clip IDs |
| Validate | Separate invalid and missing durations from usable measurements | Two accepted IDs, one waiting for a measurement |
| Combine | Attach exactly one applicable rule to each accepted clip | Two measured clips with limits in seconds |
| Decide | Compare each duration with its own limit | An edit flag for each measured clip |
| Present | Apply the editor's display preference | A table or figure explaining the selection |

### Trace one record across the functions

Write down what the next function needs before choosing what to
return. For example, a duration on its own cannot tell the editor
which limit applies. Follow clip `007` through the proposed interfaces.

<div class="syntax-strip" role="group" aria-label="The reader preserves text ID 007 and series A. A lookup supplies 60 seconds. The comparison finds eight seconds over the limit.">
<code><span class="syntax-iterate">"007", "A", 68</span> → <span class="syntax-result">"007", 68, 60</span> → <span class="syntax-select">"007", 8</span></code>
<div class="syntax-key"><span class="syntax-iterate">ID, series, seconds</span><span class="syntax-result">ID, seconds, limit</span><span class="syntax-select">ID, seconds over</span></div>
</div>

The series is needed until the lookup supplies the limit. The ID must
survive every step so the editor can find the recording. Change only
the series to B. The same 68 seconds now fits within the 90-second
limit, so the excess is zero.

Clip `008` takes a different path. Validation records its ID and the
reason “missing duration.” If the display fills that field with zero
before validation, the clip appears ready to publish. A test that
checks only the number of rows would miss that change in meaning.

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

Line 3 reads `clip` as text and interprets `?` as missing. Line 4
prints `['007', '008', '009']`. Line 5 prints `2 3` because there are
two duration measurements and three records. Line 6 averages the two
measured durations, giving 34.0 seconds.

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

If the editor sorts the log, `008` still needs a measurement, even if
it moves to the first row. Recording the clip ID and the reason for
exclusion lets someone find that clip in either version of the log.

### Test the output at the other end

An export can also introduce an unwanted field. To isolate that
possibility, use a small report of minutes by team. The next tool
expects exactly two columns, `team` and `minutes`. Predict whether
pandas will write the row index as an extra field.

```{code-cell} python
import pandas as pd

d = pd.DataFrame({"team": ["Gold"], "minutes": [17]})
target = "lesson28_minutes.csv"
d.to_csv(target, index=False)
print(pd.read_csv(target).columns.tolist())
with open(target) as saved:
    print(saved.read(), end="")
```

The cell replaces `lesson28_minutes.csv` each time. The first line
below shows what pandas calls the columns. The next two lines are
the contents of the saved file with the original code.

```text
['team', 'minutes']
team,minutes
Gold,17
```

Line 5 saves the report without the row index. Line 6 reopens the
saved CSV and prints the column names the next tool would receive.

Change line 5 to `d.to_csv(target)` and rerun. Pandas now writes
the index too. The header begins with a comma because the index has
no name. When pandas reads that file, it names the extra column
`Unnamed: 0`. Compare that name with the actual header `,team,minutes`.
If the index carries an important identifier, give it
a name and make it an explicit column before export.

Now try `d.iloc[:0].to_csv(target, index=False)` on line 5.
The slice starts at position zero and stops just before position
zero, so it keeps the columns and selects no rows. The file still
has a header and line 6 still finds both
column names. A completely blank file would give the reader no names
to work with.

[pandas · Exporting a DataFrame to CSV](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.to_csv.html)

<p class="l01-practice"><strong>Try P28.1</strong> · In <code>practice/lesson28.md</code>, trace which sample IDs need another measurement.</p>

## Test the relationship between sources

### Trace the matching pairs

Return to the podcast editor. To test the join in isolation, use
two sample clips, X in series A and Y in series B. In this test the
limits should be 45 seconds for A and 90 for B. Both rules accidentally
name series A.

With no `how` argument, `merge` performs an **inner join**. Count
one row for every matching pair. A clip with two partners contributes
twice, and a clip with no partner contributes nothing.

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

Start with the two rules from experiment B. Compare three outcomes
for the same clips. Follow the series key across each row, then check
whether the **sequence of clip IDs** survived the join.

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

A set comparison would catch the loss of clip Y. It can miss a change
in how often a code occurs. In these two lists of color codes, compare
the distinct colors with the number of times each color appears.

`Counter` comes from Python’s `collections` module. It builds a
specialized dictionary with one key for each distinct item and its
count as the value. For example, `Counter(a)["red"]` tells you how
often red occurs, regardless of its positions in the list.

```{code-cell} python
from collections import Counter

a = ["red", "red", "blue"]
b = ["red", "blue", "blue"]
print(set(a) == set(b), Counter(a) == Counter(b))
```

Expected output

```text
True False
```

Line 5 first asks whether both reports use the same codes. The sets
contain red and blue. `Counter` then compares how often each code occurs.
Red occurs twice in `a` but only once in `b`.

Set `b = ["blue", "red", "red"]`. Both checks now pass. A direct list
comparison still fails because the first colors differ. Compare lists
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

Restore the original clip and rule tables from experiment B and run
the inner join. Test the rule keys separately from the output IDs.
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

Each key has at most one rule. Every observed series must have a match.
:::
:::{grid-item-card} After joining
:class-card: comparison-card

```python
ids = linked["clip"].tolist()
assert ids == clips["clip"].tolist()
assert linked["limit"].notna().all()
```

The caller gets the original IDs in order and a limit for each row.
:::
::::

With the original inner join, the first group stops at the repeated
key A. The second stops when it compares `["X", "X"]` with `["X", "Y"]`.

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

<p class="l01-practice"><strong>Try P28.2</strong> · In <code>practice/lesson28.md</code>, match water samples to station limits and check the original sample order.</p>

## Keep calculations separate from display text

### Filtering rows and replacing values

For three clips in series B, the limit is 90 seconds. The editor
wants to display `"edit"` in place of an overlong duration while
keeping every clip visible. Start with the distinction between
selection and replacement from {ref}`Lesson 27 <l27-review-tests>`.
Use the same input for both choices.

```python
import pandas as pd

s = pd.Series([90, 104, 61], index=["K", "L", "M"])
```

The condition `s <= 90` produces `[True, False, True]` in label order.
To display words and numbers together, `s.astype(str)` makes a text
Series with the same labels and the values `["90", "104", "61"]`.
Keep `s` for the numeric comparison.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Filter observations
:class-card: comparison-card

```python
visible = s[s <= 90]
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
```

All three labels remain. The middle entry becomes `"edit"`.
:::
::::

`Series.where(condition, other)` keeps the original value at each true
position and substitutes `other` at each false one. In the second call,
the comparison uses numbers and the replacement uses a Series of text.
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

| Condition | K at 90 | L at 104 | M at 61 |
|---|---|---|---|
| Keep `seconds <= 90` | `"90"` | `"edit"` | `"61"` |
| Reveal all | `"90"` | `"104"` | `"61"` |
| Keep `seconds > 90` | `"edit"` | `"104"` | `"edit"` |

The new condition reverses the meaning of the action. K is especially
useful because it lies exactly at the boundary. If a developer
accidentally changed `<=` to `<`, only K would change.

Line 4 gives the display its own text values. Append
`print(duration.to_dict())` to confirm the measured durations remain
numeric. A callback can use the same source to produce a new result
every time the user changes a control.

[pandas · Converting a Series with `astype`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.astype.html) · [Conditional replacement with `Series.where`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.where.html)

Counting the original readings gives three measurements. Filtering to
`seconds <= 90` leaves two. The display with `"edit"` still has three
entries because replacing a value keeps its row.

<p class="l01-practice"><strong>Try P28.3</strong> · In <code>practice/lesson28.md</code>, interpret which stations appear in a frequency table and what each count represents.</p>

## Test the data a figure actually shows

### Predict the trace

A sound meter records a level of 4 decibels (dB) at 0 seconds
and 12 dB at 1 second. A line chart should show an increase.
Reversing the readings preserves the average but reverses the trend.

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

In a scratch notebook using the course kernel, copy the original browser
cell above and run it. In a second cell, use the same names to create
and inspect the figure.

`go.Scatter` builds a single trace that `fig.add_trace` attaches to
the figure. Read `fig.data[0]` to inspect that trace. Plotly accepts
`yaxis_title` as a shortcut when updating the layout. To read the
result back, follow the objects in `fig.layout.yaxis.title.text`.

```python
import plotly.graph_objects as go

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

The printed result should match the browser's `reading [4, 12]`. This
time line 9 reads the values on the figure itself. A mistake when
constructing the trace can leave the original lists unchanged.
Line 10 pairs the actual coordinates and checks each pair against a
hand-calculated result. `strict=True` also flags a length mismatch.

Try `y=values[::-1]` on line 5. The assertion on line 10 fails because
the first pair is now `(0, 12)`. Restore the values and change the y-axis
unit on line 7. The pairs pass, but line 11 catches the incorrect title.
Both checks work without opening a chart window.

[Plotly · Graph objects and Figure structure](https://plotly.com/python/graph-objects/)

### Rehearse a control change

A listener chooses a starting time. A display should show only the
remaining part of the recording. Sketch the three states below before
connecting any controls.

| Start time | Coordinates at or after the start | Expected display |
|---:|---|---|
| 0 | `(0, 4)` and `(1, 12)` | Two markers joined by a line |
| 2 | None | An explanation that the interval contains no samples |
| 1 | `(1, 12)` | One marker, with the old message gone |

In VS Code, write a function that accepts the points and start time
and returns the corresponding figure. Call it with `0`, `2` and `1` in
that order. Keep the first figure and inspect it after the last call.
It should still contain both points. If it now shows just one, the
function may be modifying a shared figure. Create a fresh figure inside
each call so each result keeps its own data.

After these direct calls work, connect the callback to a slider.
In the {ref}`Lesson 26 decorator example <l26-decorators>`, a Boolean
default produces a checkbox. This time, configure the decorator
with a tuple of three integers for the slider’s minimum, maximum and
step. Use the same name for the control and the function parameter so
the widget knows where to send the selected time.

Run `from ipywidgets import interact` and put
`@interact(start=(0, 2, 1))` above `def preview(start):`. The slider
can supply 0, 1 or 2. Have `preview` display the figure returned by
the function you tested. If a direct call works but the slider does not, inspect
the parameter name and value reaching the callback.

(l28-pa3-self-check)=
## PA3 review and self-check

### Trace a small data problem without running it

A recorder writes one row per attempt. The codes are identifiers.
A separate table assigns each recorder to one room.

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
| Summaries | Compute a count and a mean for zero, missing and positive values. | {ref}`Aggregation <l20-review-aggregation>` |
| Joining | Trace one missing key and one repeated key. Check which records survive. | {ref}`Combining sources <l21-review-joins>` |
| Validation | Change one field and identify the original record affected. | {ref}`Validation <l22-review-validation>` |
| File handling | Write an empty report and read its column names back. | {ref}`Pipelines <l23-review-pipeline>` |
| Figures | Inspect one trace and both axis labels without displaying the figure. | {ref}`Charts <l24-review-charts>` |
| API use | Predict a return type and verify it on the smallest useful example. | {ref}`Interfaces <l25-review-apis>` |
| Interaction | Select data, select nothing and restore a valid choice. | {ref}`Widgets <l26-review-widgets>` |
| Testing | Write a case that fails on the old behavior and passes after the repair. | {ref}`Regression tests <l27-review-tests>` |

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

In a scratch folder, write a pytest assertion that exposes a missing
axis unit. Run the test, repair the function, then rerun all tests.
If changing the title fails to trigger the test, check whether your
assertion reads the figure's axis title or a separate string.

## Before PA3

Review the [Lesson 29 assessment scope](lesson29.md). The provided
Python quick reference for PA3 is `API_REFERENCE.md` in the assessment
repository. PEX3 opens after PA3.
