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

**HW6 was due before class.** Leave the submitted commit unchanged.
Use your local HW6 folder for the {ref}`travel desk studio <l28-studio>`
with a partner (70 minutes). Then work alone on the
{ref}`PA3 rehearsal <l28-pa3-self-check>` (28 minutes). Keep practice local.

(l28-review-tools)=
## Vocabulary and review tools

| Term | Meaning | Example |
|---|---|---|
| **Unit of observation** | What one row represents | A row can describe one reading or a whole day of readings. |
| **Contract** | What a function accepts and promises to return | A filter keeps the original columns even if no rows qualify. |
| **Schema** | The expected column names and data types | A recorder ID is text so `005` keeps both zeros. |
| **Boundary** | A value at which a decision can change | A reading exactly at the required minimum. |
| **Regression test** | A check for the return of a known defect | Replay the input that exposed a missing row. |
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
The lookup table `rules` gives one rule per group. A Boolean Series
called `mask` holds one decision per row. The list `ids` holds the row IDs.

| Expression | How to read the result |
|---|---|
| `return result` | Give the caller the value of `result`. A function that only prints returns `None`. |
| `assert actual == expected` | For two numbers, fail the test if the values differ. |
| `s.isna()` | Flag each missing entry. A measured zero is present. |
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

- **Original `>=`.** Rows b and c contribute 5 and 8 for a total of 13.
- **Try `>`.** Row b disappears and the total falls to 8. The wrong selection is visible before the addition because you can inspect the IDs.

**Optional reference.** The next four sections follow recordings from a
wind tunnel test. Use them when you need help with a pipeline, a join,
a filter or a chart. The studio links to each example where it applies.

(l28-pipeline)=
## Design the pipeline before coding

### Define one decision per stage

A **pipeline** passes data between stages. In a modular design,
each function makes one decision and returns evidence the next
function can use. A total duration alone cannot tell you which
recording exceeded its limit. See {ref}`Lesson 23’s pipeline trace <l23-trace-one-row-and-one-decision>`.

In a simulated Air Force wind tunnel exercise, cadets record airflow
past a model wing. Which recordings need shortening for playback at
the test review? Which need investigation?

<figure class="lesson-flow">
<figcaption>What does the team need to know about each recording?</figcaption>
<ol>
<li><strong>Identify the clip</strong><span>Each <code>clip</code> ID marks one recording attempt in the log.</span></li>
<li><strong>Find its rule</strong><span>The <code>series</code> code, such as A or B, identifies a limit in a second file.</span></li>
<li><strong>Interpret the duration</strong><span>Zero means no audio. A question mark means the duration is unknown.</span></li>
</ol>
</figure>

**Two meanings of series.** The `series` column holds test codes.
Selecting that column gives you a pandas `Series`.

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

- **Try an exact fit.** Change A’s limit to 68 in the dictionary. Its excess falls to zero and B’s stays the same. The caller chooses the limit, so a new rule changes the table alone. `excess` works with numbers.
- **Try a missing duration.** Clip `008` takes a different path. Validation records its ID and “missing duration” before any arithmetic. Filling the gap with zero would report an empty recording without changing the row count.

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

**Read the three output lines.**

1. **IDs.** Line 3 reads `clip` as text, preserving the leading zeros.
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

**Try** `print(d["seconds"].fillna(0).mean())` at the end of the cell.
The total stays at 68 seconds while the divisor grows from two to three.

**Report the evidence.** “Two of the three clips had recorded
durations. Their mean was 34 seconds.”

Keep the ID and reason for exclusion together. If someone sorts
the log, `008` still needs a measurement even if it moves to row one.

**Separate missing data from bad data.** A later file contains these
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

**Count the clips needing each action.** Return to the original
three recordings.

1. **Find the limit.** Every series here has a known limit. `.map()` attaches it to each row.
2. **Identify missing values.** Pandas stores `None` as `NaN` in this numeric column. Use `.isna()`. The two numeric comparisons both give `False` for `NaN`.
3. **Count the flags.** Each Boolean sum counts the rows that meet its condition.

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

<figure class="lesson-flow">
<figcaption>Check the file that reaches the editor</figcaption>
<ol>
<li><strong>Write · line 5</strong><span>Replace <code>lesson28_export.csv</code>. Use <code>index=False</code> to omit row labels.</span></li>
<li><strong>Read · line 6</strong><span>Reopen the file. The two column names should be <code>clip</code> and <code>seconds</code>.</span></li>
<li><strong>Inspect the text</strong><span>The last two output lines show the header and the original duration in <code>007,68</code>.</span></li>
</ol>
</figure>

Line 6 checks column names only. To check the reloaded IDs, pass
`dtype={"clip": str}` to `read_csv` to preserve the zeros.

**Try each change on line 5.**

| Change | Saved header | What the reader sees |
|---|---|---|
| `d.to_csv(target)` | `,clip,seconds` | A leading comma marks the unnamed index. Pandas calls the extra field `Unnamed: 0`. |
| `d.iloc[:0].to_csv(target, index=False)` | `clip,seconds` | The slice stops before position 0. Both columns survive even with no rows. A blank file would lose their names. |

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

**Predict the matches.** The shorter briefing allows 45 seconds for A
and 90 for B. Test clips X and Y should each appear once. The rule
file has a typo. How often will each ID appear?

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

**Before the join**, require a unique rule key and a match for every
observed series. **After the join**, check what the code actually
produced. A correct input file alone cannot guarantee a correct merge.

1. Run experiment B’s inner join with `X → A, Y → B` and `A → 45, A → 90`.
2. Append one group of tests at a time. Run each assertion separately if an earlier failure stops execution.
3. Read `clips["series"].isin(keys)` as one flag per clip. The flags are `[True, False]` because B has no match. `.all()` asks whether every flag is true.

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

**Why did the final assertion pass?** The join returned `["X", "X"]`.
`.notna().all()` checks the limits of the rows that survived.
It never sees the absent Y.

| Edit the rules and rerun | What to expect | What the edit tests |
|---|---|---|
| Correct the second key to B. | Both groups of assertions pass. | Each clip gets one match. |
| Change only 45 to 450. | The assertions still pass. | Check that X received the required **45 seconds**. A present limit can be wrong. |
| Restore 45 and reverse the two corrected rules. | X still needs 45 because it belongs to A. | Position-based pairing would give X the 90 seconds for B. |

Check **both** the number of matches per clip and the actual limit.
Either check alone can send a clip to the wrong editing queue.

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

Compare both on three clips at, above and below the limit, as in
{ref}`Lesson 27 <l27-replace>`.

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

**Which edit changes K?**

- Changing `<=` to `>` reverses which clips display `"edit"`.
- Changing `<=` to `<` affects only K, the exact fit.

**Verify the source.** Append `print(duration.to_dict())`. The output
`{'K': 90, 'L': 104, 'M': 61}` shows that line 4 created separate text
for display. A callback can reuse the original numbers on every change.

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

**Predict the slope.** The chart should rise by 12 − 4 = 8 dB.
Reversing just the levels gives the same number of readings and
an 8 dB fall.

1. Read each comprehension in {ref}`Lesson 5’s reading order for a list comprehension <l05-read-a-comprehension-in-execution-order>`. The loop `for time, value in points` unpacks a pair. The expression before `for` selects one value.
2. Run both readings. Replace `(1, 12)` with `(1, None)`. What does the length check accept?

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
The figure holds the chart. A trace holds a series of marks. In a
scratch notebook with the course kernel, start with 4 dB at time 0
and 12 dB at 1 second.

| Build the figure | Inspect the result |
|---|---|
| `go.Scatter` creates a trace and `fig.add_trace` attaches it. | `fig.data[0]` holds the first trace, including its x and y values. |
| `yaxis_title` sets the vertical title through a layout shortcut. | `fig.layout.yaxis.title.text` gives the displayed text. |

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

**Read the plotted pairs.** The line rises from `(0, 4)` to `(1, 12)`.
A plotting mistake can leave the original lists untouched. Read the
values on the figure itself.

| Change | Which check catches it? |
|---|---|
| Use `y=values[::-1]` in `go.Scatter`. | The first assertion sees `(0, 12)` where it expected `(0, 4)`. |
| Restore the values and shorten the y-axis title to `"Level"`. | The pairs pass. The second assertion catches the missing unit. |

Both checks work without a chart window. With `strict=True`, `zip`
raises `ValueError` if one sequence ends early. Otherwise it could
silently ignore an extra reading.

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
## Studio · Filter by the state at the other end

**Ungraded studio · Work locally in HW6.** Each row describes a scheduled
arrival or departure at a local airport.

- **Read** `practice/lesson28.md`.
- **Edit only** `practice/lesson28.py`.
- **Use** the supplied `report.py` even if earlier homework functions are unfinished.

The Colorado Springs (COS) coordinator supports both legs of a trip
to Texas. Hold the local desk at **COS**. Select **TX** for the
state at the other end, whether the team is arriving or departing.

| Flight | Event at COS | State at the other end | Visible at COS with TX selected |
|---|---|---|---|
| COS → Dallas | Departure | Texas | Yes |
| Dallas → COS | Arrival | Texas | Yes |
| Denver → COS | Arrival | Colorado | No |

In the third case, changing TX to All makes the arrival visible again.
The chart, table and headline should all reflect that change.

**Studio plan** · Trace one request for 15 minutes, implement the change
for 30 minutes, then swap seats and test for 25 minutes.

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
### Swap seats and try to break it

After the break, open `practice/studio28.ipynb`, select your HW6 kernel
and choose **Restart Kernel and Run All**. Have a partner use the
controls. Keep COS selected for the first four requests.

**Review the claim** using {ref}`the code review from Lesson 27 <l27-review-supplied-code>`.
“The number of bars stayed the same, so the selection failed.”

- **One bar means one hour.** Predict which events belong to it. Check the hour label, count and contributing IDs.
- **Same hours, different count.** A change from 6 to 4 refutes the claim even if the number of bars stays fixed.
- **Same count, different IDs.** Two groups of six can still contain different events.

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

| Studio symptom | What to check |
|---|---|
| The controls are missing. | Run the cell containing `request("COS", "TX")`. Change the state in that call and compare the table, message and trace values. |
| A join keeps the row count but changes the total. | A lost event and a duplicate can cancel in the count. Compare how often each ID occurs on either side of the join. |
| Old bars remain after selecting TEST. | Inspect the table sent to the figure. An empty table with old bars points to a display problem. A table with rows points to an earlier stage. |
| An edit seems to have no effect. | Save the Python file, restart the kernel and run all cells. Replay the same choices. |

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

**Would a total catch a lost recording?** Isolate the second attempt
for `005`. Compare the correct report with one that lost this row.

| Report | Rows | Recorded times | Total seconds |
|---|---:|---:|---:|
| The zero-second attempt is present. | 1 | 1 | 0 |
| The attempt has disappeared. | 0 | 0 | 0 |

Both totals are zero. Checking the row count catches the lost attempt.
If the row remained but the value went missing, the row count would
still be one and the count of recorded times would fall to zero.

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
| PA3 | Assigned assessment repository at **Lesson 29** | Review the [assessment scope and setup](lesson29.md) before the assessment. |

Close the practice files. The supplied Python quick reference for PA3
is `API_REFERENCE.md` in the assessment repository.

**Next lesson** · [Programming Assessment 3](lesson29.md) is individual, Level 0.
The 90 minutes include submission. PEX3 opens after PA3 closes.

(l28-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-28">
<summary><strong>How many warnings did the wind tunnel team record?</strong><span>Optional · Ungraded · 4 min</span></summary>

A second reviewer adds warning labels to the
{ref}`wind tunnel recordings <l28-pipeline>`. Clip `007` ran long
and has background noise. Clip `008` lacks a duration. A new clip,
`010`, has no warnings. Each clip starts with one **list** of labels.

`.explode("warning")` gives each list item a row and repeats the clip
ID beside it. An empty list leaves one row with a missing value.
`ignore_index=True` gives the result fresh row numbers.

**Predict** the number of rows, recorded warnings and distinct clips.
Will all three counts agree?

```{code-cell} python
import pandas as pd

clips = pd.DataFrame({
    "clip": ["007", "008", "010"],
    "warning": [["long", "noise"], ["untimed"], []],
})
rows = clips.explode("warning", ignore_index=True)
print(rows.to_string(index=False))
print("Rows", len(rows))
print("Warnings", rows["warning"].count())
print("Clips", rows["clip"].nunique())
```

Expected output

```text
clip warning
 007    long
 007   noise
 008 untimed
 010     NaN
Rows 4
Warnings 3
Clips 3
```

The first two rows refer to **one clip**. The last row preserves
`010` without adding a warning. Recall the
{ref}`three counting questions <l20-count-records-measurements-or-categories>`.
Here `count()` skips the missing value, while `nunique()` counts
`007` only once.

**Try it.** Replace the empty list `[]` with `["noise"]`. Which
count changes?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The result becomes **4 rows, 4 warnings, 3 clips**. Clip `010`
already had a row. A label now occupies the empty cell. The two
`"noise"` entries describe separate recordings, so both warnings count.

</details>

[pandas · DataFrame.explode](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.explode.html)

</details>
