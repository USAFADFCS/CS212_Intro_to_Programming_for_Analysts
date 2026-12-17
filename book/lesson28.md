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

**HW6 was due before class.** Work locally in your existing HW6 folder
with `practice/lesson28.md` and `practice/lesson28.py`. Leave the submitted
homework on GitHub unchanged. Use {ref}`Live Code <browser-live>` to test
predictions and VS Code for Plotly, ipywidgets, pytest and the practice
script.

## Vocabulary and review tools

| Term | Meaning | Example |
|---|---|---|
| **Unit of observation** | What one row represents | One clip in a recording log, one series in a limits table. |
| **Key** | A field or combination of fields used to identify a record or make a match | A clip code identifies a recording. Its series code identifies the rule to apply. |
| **Cardinality** | How many rows on one side can match rows on the other | Many clips may belong to one series. |
| **Multiplicity** | How many times an item occurs | A list can have the correct distinct codes and still repeat one of them. |
| **Audit trail** | Evidence explaining how the result was produced | The IDs of rejected clips and the reason for each exclusion. |
| **Callback** | A function called in response to an event | A checkbox changes whether the editor sees exact durations. |
| **Trace** | A plotted data series and the instructions for drawing it | A line showing a reading at each sample time. |
| **Round trip** | Writing data and reading it back | Checking that a CSV preserves the intended columns and codes. |

### Syntax worth checking before a rehearsal

| Expression | How to read the result |
|---|---|
| `len(df)` and `df["seconds"].count()` | The row count minus the number of recorded durations gives the number missing. |
| `s.is_unique` | `False` means a key repeats. A matching observation will pick up every row for that key. |
| `set(ids)` and `Counter(ids)` | A set lists distinct IDs. A `Counter` also records how often each ID occurs. |
| `s.where(mask, replacement)` | The result keeps the index and replaces each value where the mask is false. |
| `fig.data[0].y` | Read the vertical coordinates in the order the first trace will draw them. |
| `fig.layout.yaxis.title.text` | Check the displayed axis title against the quantity and units in the data. |

## Design the handoffs before coding

### Define one decision per stage

A podcast editor receives a log of clips and a table of duration limits
for each series. The editor needs to see which recordings exceed their
limit and which ones still need measurements.

| Clip | Series | Seconds |
|---|---|---:|
| 007 | A | 68 |
| 008 | A | ? |
| 009 | B | 0 |

Series A allows 60 seconds and series B allows 90. A duration of zero
is a recorded value. A question mark indicates a missing measurement.
A clip exactly at the limit is allowed.

Before writing any pandas code, predict the outcome for each clip.
The code `007` needs an edit, `008` needs a measurement and `009` is
within its limit. A report containing only the last clip could give a
misleading impression about the other two. Keep a record of exclusions.

| Stage | Responsibility | Result a caller can inspect |
|---|---|---|
| Read | Preserve codes and recognize missing markers | Three rows and the original clip IDs |
| Validate | Separate invalid and missing durations from usable measurements | Two accepted IDs, one waiting for a measurement |
| Combine | Attach exactly one applicable rule to each accepted clip | Two measured clips with limits in seconds |
| Decide | Compare each duration with its own limit | An edit flag for each measured clip |
| Present | Apply the editor's display preference | A table or figure explaining the selection |

Keep the validation rule in one place. If a display fills the missing
value with zero, it silently changes the editor's decision.

### Preserve information at the first read

:::{admonition} Browser experiment A · Preserve leading zeros
:class: experiment

Predict the IDs, the two counts and the mean. Run the cell, then remove
the `dtype` argument and compare the IDs.
:::

```{code-cell} python
from io import StringIO
import pandas as pd

text = "clip,series,seconds\n007,A,68\n008,A,?\n009,B,0\n"
d = pd.read_csv(StringIO(text), dtype={"clip": str}, na_values=["?"])
print(d["clip"].tolist())
print(d["seconds"].count(), len(d))
print(d["seconds"].mean())
```

Line 5 treats `clip` as text and interprets `?` as missing. Line 6
preserves `['007', '008', '009']`. Line 7 prints `2 3` because there are
two duration measurements and three records. Line 8 averages the two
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

### Test the output at the other end

A second tool imports the editor's CSV. A caller expects exactly two
columns. Predict whether pandas will write the row index as an extra
field in this example.

```{code-cell} python
from io import StringIO
import pandas as pd

d = pd.DataFrame({"team": ["Gold"], "minutes": [17]})
text = d.to_csv(index=False)
print(pd.read_csv(StringIO(text)).columns.tolist())
```

Expected output

```text
['team', 'minutes']
```

Line 5 builds a CSV string. `StringIO` on line 6 makes that string
readable like a file. This lets you test the exported format without
creating or replacing anything on disk.

Change line 5 to `text = d.to_csv()` and print `repr(text)` before
reading it back. The header now begins with a comma. The blank first
name becomes `Unnamed: 0` on import. If the index carried an important
identifier, you would instead give it a name and make it an explicit
column before export.

Try the same round trip with `d.iloc[:0]`. A header-only report can be
read and inspected. A completely blank file gives the reader no schema
to work with.

[pandas · Exporting a DataFrame to CSV](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.to_csv.html)

<p class="l01-practice"><strong>Try P28.1</strong> in <code>practice/lesson28.md</code> to identify rejected measurements and preserve their original IDs.</p>

If the editor sorts the input, `008` still needs a measurement, even if
it moves to the first row. Recording the clip ID and the reason for
exclusion lets someone find that clip in either version of the log.

## Test the relationship between sources

### Trace the matching pairs

An editor gets two rows from a join and expected two. That alone says
little about which recordings survived. Start with clips X and Y in
different series. Both supplied rules accidentally refer to series A.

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

Line 5 uses an inner join by default. The extra match for X and the
lost match for Y cancel in the row count. Line 6 prints `2 2` both times.
Only line 7 changes when you correct the rule for B.

Restore the original rules and add `how="left"` to the merge. X appears
twice, once with each limit. The third row keeps Y with a missing limit,
so you can see which series lacks a rule.

### Compare counts, membership and order

Two reports can have the same length and the same distinct codes even
when one code occurs too often. Compare the frequency of each color.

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

### Guard the handoff on both sides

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

Run the two groups separately with the original data from experiment B.
The first stops at the repeated key A. The second stops when it compares
`["X", "X"]` with `["X", "Y"]`.

Correct the second key to B and change the first limit from 45 to 450.
Rerun the join and both sets of checks. They pass because each clip has
one limit, even though X now has the wrong one. A test that checks X
against its known limit of 45 catches the error.

Use assertions for tests. In an application that receives invalid
files, report the offending series to the person who can fix the input.
Python can skip assertions when run with optimization enabled.

<p class="l01-practice"><strong>Try P28.2</strong> in <code>practice/lesson28.md</code> to attach station-specific limits and check the sample order.</p>

Restore the limit of 45 and reverse the two corrected rules. X should
still get 45 seconds because
it belongs to series A. Code that pairs the first clip with the first
rule now gives X the 90-second limit for series B.

## Adapt an unfamiliar operation

### Filtering rows and replacing values

The editor wants to hide overlong durations behind the word `edit`
while keeping each clip visible. Look at the two calls below. Let `s`
contain durations `[90, 104, 61]` with labels K, L and M.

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

[pandas · Conditional replacement with `Series.where`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.where.html)

<p class="l01-practice"><strong>Try P28.3</strong> in <code>practice/lesson28.md</code> to read a counting method's contract and explain the labels on its result.</p>

Counting the original readings gives three measurements. Filtering to
`seconds <= 90` leaves two. The display with `"edit"` still has three
entries because replacing a value keeps its row.

## Test the data a figure actually shows

### Predict the trace

A sound meter reports readings at times 0 and 1. The line should start
at 4 and end at 12. Reversing those values preserves the average but
reverses the trend.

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

After these direct calls work, connect an ipywidgets slider as in
{ref}`Lesson 26 <l26-review-widgets>`. The widget supplies a number.
The callback obtains a new figure for that number and displays the
result. Keeping the selection and figure construction independent
of the widget lets you investigate a failed case in a script.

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
the room table lists that recorder twice. Compare your predictions with
the first three rows below.

| Step | Check | Result and reasoning |
|---|---|---|
| Read | Preserve `005`. | Read the recorder column as text. An integer would lose the two leading zeros. |
| Summarize | Compare size, count and mean. | All three attempts count toward size. Two have measured times, so the mean is `(6 + 0) / 2 = 3` seconds. |
| Join | Give `005` two room matches. | Three attempts produce six rows. The four measured times average `(6 + 6 + 0 + 0) / 4 = 3`. The row count exposes a duplicate that the mean hides. |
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

In the HW6 root, save the practice file and run one check before the
whole lesson. Inspect the first mismatch and rerun after the repair.

```sh
python check.py --task P28.2
python check.py --practice 28
python -m ruff check practice/lesson28.py
python -m ruff format --check practice/lesson28.py
git diff -- practice/lesson28.py
```

In a scratch folder, write a pytest assertion that exposes a missing
axis unit. Run the test, repair the function, then rerun all tests.
Review how to confirm a remote commit against the saved local version
without making a new HW6 submission.

## Before PA3

Review the [Lesson 29 assessment scope](lesson29.md). Locate the
provided Python quick reference and confirm the interpreter and kernel
you plan to use. Keep today's practice local. **No additional HW6 push
is due.** PEX3 opens after PA3.
