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

# Lesson 21 · Combining data

**Complete the {ref}`PEX2 checkpoint <l21-checkpoint>` first.**
Then switch to HW5 and start a fresh notebook kernel.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Identify keys and relationships needed to combine multiple datasets.
2. Combine datasets using merge and join operations.
3. Predict the effect of common join types on the resulting rows.
4. Diagnose duplicate, missing, inconsistent, or incorrectly typed join keys.
5. Select and justify an appropriate data-combination strategy.
:::

## Vocabulary and pandas syntax

| Term | Meaning | Example |
|---|---|---|
| **Key** | A field or combination of fields used to identify a record or a match | The station name connects the log and the roster. |
| **Primary key** | A key that identifies each row uniquely and has no missing values | Run `r5` identifies one contact. |
| **Foreign key** | A field or combination of fields that refers to a key in another table | A station in the log should have an entry in the roster. |
| **Composite key** | Several fields that identify an item together | If assignments change each shift, use both shift ID and station. |
| **Lookup table** | A table used to retrieve attributes by key | The roster gives an antenna ID for each station. |
| **Cardinality** | How many rows on each side can carry a given key | Many runs can refer to one station. |
| **Concatenation** | Placing tables one after another along an axis | Stack two batches of runs into one log. |
| **Join** | Combining rows according to a matching rule | Attach an antenna ID to each run by matching station names. |
| **Unmatched row** | A row with no partner on the other side | Mesa appears in the log but has no roster entry. |
| **Provenance** | Information about where a result came from | A match indicator tells which input tables supplied a row. |
| **Normalization** | Giving equivalent values the same representation | Trim spaces around a station code when the file rules ignore them. |

### Keywords, functions and methods

Read `pd` as the name assigned by `import pandas as pd`. Here `runs`
and `roster` are DataFrames. The Series `stations = runs["station"]`
holds one station name per contact. The keyword argument `on="station"`
tells pandas which column to match.

| Expression | What the caller receives |
|---|---|
| `pd.concat([first, second], ignore_index=True)` | Rows from both batches with fresh integer row labels. |
| `runs.merge(roster, on="station")` | By default, one row per matching pair. |
| `roster.set_index("station")` | A DataFrame with station names as row labels. Call this table `keyed`. |
| `runs.join(keyed, on="station")` | By default, every run with any matches from the right table's index. |
| `stations.isin(roster["station"])` | One membership flag per entry in `stations`. |
| `stations.map(lookup)` | One value per entry, retrieved from a dictionary using the entry as its key. |
| `stations.str.strip()` | A new Series with surrounding spaces removed from each string. |
| `stations.duplicated(keep=False)` | A flag on every occurrence of a repeated name. |
| `stations.is_unique` | One Boolean for the entire Series. This attribute needs no parentheses. |

## Choose a way to combine tables

Choose the operation by asking what a row represents. If two
tables describe the same kind of observation using the same fields,
stack the rows with `pd.concat`. To add details from a second table,
use `merge` with a key that identifies the right match.

A **run** is one period of contact with the satellite in
{ref}`Lesson 20’s simulated exercise <l20-contact-log>`. The shift log
records runs. A separate roster lists the receiving antenna assigned
to each ground station for that shift.

The next shift needs to know which antenna received each run and
how many usable packets arrived in all. A **packet** is one message
from the satellite. Two exports contain the runs. A third file lists
antenna assignments. Which file adds **observations** and which adds
**information about existing observations**?

| Batch | `run` | `station` | `usable` packets |
|---|---|---|---:|
| First | r4 | Summit | 18 |
| First | r5 | Summit | 76 |
| Second | r6 | Mesa | 9 |

The second batch adds a contact. Stack it beneath the first. Before
looking up any antennas, establish a check on the finished report.
The three contacts account for 18 + 76 + 9 = **103 usable packets**.
Attaching antenna IDs should leave that total unchanged.

### Stack batches of the same kind of row

Use `pd.concat` to stack a list of tables. The default axis,
`axis=0`, stacks their rows. Columns line up by name, even when the
next batch lists them in a different order.

Both batches start with a row labeled `0`. Predict the row labels
and run IDs in the combined table. The argument `ignore_index=True`
asks pandas to number the result rows from zero. It leaves the IDs
inside those rows alone.

```{code-cell} python
import pandas as pd

first = pd.DataFrame({
    "run": ["r4", "r5"], "station": ["Summit", "Summit"], "usable": [18, 76]
})
second = pd.DataFrame({"station": ["Mesa"], "run": ["r6"], "usable": [9]})
runs = pd.concat([first, second], ignore_index=True)
print(runs)
print(runs["usable"].sum())
```

Expected output

```text
  run station  usable
0  r4  Summit      18
1  r5  Summit      76
2  r6    Mesa       9
103
```

If Live Code shows a PyArrow warning on the first pandas import,
look below it for the printed result.

<figure id="df-concat" class="df-trace" aria-label="Stack batches by column name">
<figcaption>Trace the identifying fields through the stack</figcaption>
<div class="df-line">
<div class="df-step"><strong>First batch</strong>
<table aria-label="First batch"><thead><tr><th scope="col">Run</th><th scope="col">Station</th></tr></thead>
<tbody><tr class="df-other"><th scope="row">r4</th><td>Summit</td></tr><tr class="df-other"><th scope="row">r5</th><td>Summit</td></tr></tbody></table></div>
<span class="df-arrow" aria-hidden="true">+</span>
<div class="df-step"><strong>Second batch</strong>
<table aria-label="Second batch"><thead><tr><th scope="col">Station</th><th scope="col">Run</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">Mesa</th><td>r6</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">→</span>
<div class="df-step"><strong>Combined</strong>
<table aria-label="Combined"><thead><tr><th scope="col">Index</th><th scope="col">Run</th><th scope="col">Station</th></tr></thead>
<tbody><tr class="df-other"><th scope="row">0</th><td>r4</td><td>Summit</td></tr><tr class="df-other"><th scope="row">1</th><td>r5</td><td>Summit</td></tr><tr class="df-match"><th scope="row">2</th><td>r6</td><td>Mesa</td></tr></tbody></table></div>
</div>
<div class="df-lesson">Trace run r6. The columns change position, but Mesa still belongs under Station.</div>
</figure>

Run `r6` moves from row label 0 to 2 and still accounts for nine
packets. Remove `ignore_index=True`. The labels become `[0, 1, 0]`
because pandas preserves the input labels by default. The packet
total stays at 103. Appending the second batch twice would repeat
`r6` and raise the total to 112 even with fresh row labels. Check
`runs["run"].is_unique` when the report promises one row per run.

If one file spells the column `Station` and another spells it
`station`, stacking gives **two columns** with gaps where a name was
absent. Inspect the headers first. Using `axis=1` would place columns
side by side using row labels. Here the two zeroes refer to different
contacts, so aligning the batches that way would pair unrelated runs.

[pandas · concat](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.concat.html)

### Reading a merge call

The antenna roster adds an attribute to each contact. `merge` finds
rows with equal key values and returns a new table containing fields
from both inputs. Suppose we want to keep every run, even when a
station has no roster entry.

Read the call from left to right. `runs` is the **left** table because
it appears before `.merge`. The first argument, `roster`, is the
**right** table. Reversing the two tables changes which records
`how="left"` promises to keep.

<div class="syntax-strip" role="group" aria-label="Use runs on the left and roster on the right. Match by station and keep every left row.">
<code><span class="syntax-iterate">runs</span>.merge(<span class="syntax-select">roster</span>, on=<span class="syntax-result">"station"</span>, how="left")</code>
<div class="syntax-key"><span class="syntax-iterate">left table</span><span class="syntax-select">right table</span><span class="syntax-result">matching column</span></div>
</div>

| Argument | Decision it controls |
|---|---|
| `on="station"` | Match rows on the named column in both tables. |
| `left_on="site", right_on="station"` | Match keys stored under different names. |
| `how="left"` | Keep unmatched rows from the left in addition to all matched pairs. |
| `validate="many_to_one"` | Require unique keys in the right table. |
| `indicator=True` | Add a `_merge` column recording the origins of each result. |
| `suffixes=("_start", "_end")` | Distinguish overlapping data column names. |

If you omit the keys, a column-based merge can silently use **every**
shared column name as a key. If a new `date` column appears in both
exports, the program might suddenly require both station and date to
agree. Naming the intended key documents the relationship.

When both keys are columns, pandas ignores the original row indexes.
Keep the run ID in a column so you can trace each result back to
a particular contact.

(l21-review-joins)=
## Predict the pairs before merging

### Plan a join from the report requirement

The shift handover needs one line per run, including runs whose
antenna is still unknown. Make four decisions before writing the call.

| Decision | Handover requirement | How to verify it |
|---|---|---|
| Name what one output row represents. | One run, identified by its ID | Check that each original run ID appears once. |
| Choose the field that links the sources. | Station name | Check that names mean the same thing in both files. |
| Specify how many partners are allowed. | A station can have several runs and at most one antenna assignment this shift. | Look for repeated names in the roster. |
| Decide which unmatched records matter. | A run must remain visible even when its station is absent from the roster. | Inspect the IDs on rows with no match. |

A left join keeps each run **at least once**. A unique key on the
right limits each run to **at most one** result. Together they give
one report row per input row. Check the input run IDs for duplicates
as well.

### Identify the key for each table

The primary key of `runs` is `run`. In `roster` the primary key is
`station`. In `runs`, `station` serves as a foreign key, so it can
repeat. This is a **many-to-one** relationship from runs to stations.
Pandas will accept a log that names a station missing from the roster.
The analyst has to spot that gap.

Follow run `r5` from its ID to its station, then to its assigned
antenna. The next experiment constructs both tables.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Log · one row per run
:class-card: comparison-card

| Run | Station | Usable |
|---|---|---:|
| r4 | Summit | 18 |
| r5 | Summit | 76 |
| r6 | Mesa | 9 |

Two contacts used Summit.
:::
:::{grid-item-card} Roster · one row per station
:class-card: comparison-card

| Station | Antenna |
|---|---|
| Summit | A1 |
| Ridge | A2 |

No entry describes Mesa.
:::
::::

Run `r5` points to Summit, which gives A1. Reading across by
**position** would pair the second run with the second roster entry
and credit 76 packets to A2 at Ridge. Reordering either file could
change that answer.

(l21-count-matched-pairs-and-unmatched-rows)=
### Count matched pairs and unmatched rows

Each matching pair produces one output row. If a key appears twice
on the left and three times on the right, the join produces 2 × 3 = 6
rows for that key. If a key occurs on only one side, `how` determines
whether the join keeps those unmatched rows.

:::{admonition} Browser experiment A · Change the relationship
:class: experiment

Predict the number of report rows and the sum of usable packets.
Then change `"Ridge"` to `"Summit"` in `roster`. Count the matches
for `r4` and `r5` before rerunning the left join.
:::

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({
    "run": ["r4", "r5", "r6"],
    "station": ["Summit", "Summit", "Mesa"],
    "usable": [18, 76, 9],
})
roster = pd.DataFrame({"station": ["Summit", "Ridge"], "antenna": ["A1", "A2"]})
linked = runs.merge(roster, on="station", how="left")
print(linked)
print(len(linked), linked["usable"].sum())
```

Expected output

```text
  run station  usable antenna
0  r4  Summit      18      A1
1  r5  Summit      76      A1
2  r6    Mesa       9     NaN
3 103
```

Originally, both Summit runs receive A1. The left join keeps `r6`
with a missing antenna, so its nine packets still count. After the
edit, each Summit run has **two** possible antennas. Trace the packet
counts across the pairs.

| Run | Matched to A1 | Matched to A2 | Unmatched | Packets counted |
|---|---:|---:|---:|---:|
| r4 · Summit | 18 | 18 | — | 36 |
| r5 · Summit | 76 | 76 | — | 152 |
| r6 · Mesa | — | — | 9 | 9 |

The last line now prints `5 197`. The join added two copies of
existing measurements, one extra 18 and one extra 76. The satellite
sent no additional packets. Resolve the conflicting assignments
before using the joined table to report a total.

### Ask pandas to check the relationship

Leave Summit repeated in experiment A. Replace the line beginning
`linked =` with this call.

```python
linked = runs.merge(
    roster, on="station", how="left", validate="many_to_one"
)
```

The call stops before either print statement. The final error line is

```text
pandas.errors.MergeError: Merge keys are not unique in right dataset; not a many-to-one merge
```

Restore Ridge and run again. The merge succeeds and the last line
returns to `3 103`, although `r6` still lacks a partner. Validation
checks that a run can match **at most one** roster entry.
Use the match indicator below to check whether every run actually
**has** a partner.

| Expected relationship | Left keys may repeat | Right keys may repeat |
|---|---|---|
| `"one_to_one"` | No | No |
| `"one_to_many"` | No | Yes |
| `"many_to_one"` | Yes | No |
| `"many_to_many"` | Yes | Yes |

The last option leaves both sides unchecked. Use it only when every
pair of rows with the same key represents a meaningful result.

### Match differently named keys

Another station log labels its location `site`. The roster still
uses `station`. Without a `how` argument, `merge` uses an **inner
join**, which keeps only matching pairs. Predict which site survives.
The final `.to_dict("records")` turns each result row into a dictionary.

```{code-cell} python
import pandas as pd

log = pd.DataFrame({"site": ["Mesa", "Summit"]})
roster = pd.DataFrame({"station": ["Summit"], "antenna": ["A1"]})
matched = log.merge(roster, left_on="site", right_on="station")
print(matched.to_dict("records"))
```

Expected output

```text
[{'site': 'Summit', 'station': 'Summit', 'antenna': 'A1'}]
```

Only Summit has a match. Both key columns survive because they have
different names. Add `how="left"` inside `merge(...)`. Mesa now appears
with its original `site` and missing values for `station` and `antenna`.
Keep `site` so the next shift knows which station to investigate.

[Learning Data Science §6.3 · Joins](https://learningds.org/ch/06/pandas_joining.html) ·
[pandas · DataFrame.merge](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.merge.html)

## Choose the records to keep

(l21-four-joins-on-the-same-inputs)=
### Four joins on the same inputs

Return to the three runs from experiment A and the original roster
with Summit and Ridge. Every join includes the two matching pairs
at Summit. Decide whether to keep the unmatched rows on each side.

<figure id="df-joins" class="df-trace" aria-label="Which unmatched row survives?">
<figcaption>Which unmatched row survives?</figcaption>
<div class="df-line">
<div class="df-step"><strong>Inner · matches</strong>
<table aria-label="Inner · matches"><thead><tr><th scope="col">Run</th><th scope="col">Station</th><th scope="col">Antenna</th></tr></thead>
<tbody><tr class="df-other"><th scope="row">r4</th><td>Summit</td><td>A1</td></tr><tr class="df-other"><th scope="row">r5</th><td>Summit</td><td>A1</td></tr></tbody></table></div>
<span class="df-arrow" aria-hidden="true">·</span>
<div class="df-step"><strong>Left · all runs</strong>
<table aria-label="Left · all runs"><thead><tr><th scope="col">Run</th><th scope="col">Station</th><th scope="col">Antenna</th></tr></thead>
<tbody><tr class="df-other"><th scope="row">r4</th><td>Summit</td><td>A1</td></tr><tr class="df-other"><th scope="row">r5</th><td>Summit</td><td>A1</td></tr><tr class="df-match"><th scope="row">r6</th><td>Mesa</td><td>Missing</td></tr></tbody></table></div>
<span class="df-arrow" aria-hidden="true">·</span>
<div class="df-step"><strong>Right · all roster entries</strong>
<table aria-label="Right · all roster entries"><thead><tr><th scope="col">Run</th><th scope="col">Station</th><th scope="col">Antenna</th></tr></thead>
<tbody><tr class="df-other"><th scope="row">r4</th><td>Summit</td><td>A1</td></tr><tr class="df-other"><th scope="row">r5</th><td>Summit</td><td>A1</td></tr><tr class="df-alert"><th scope="row">Missing</th><td>Ridge</td><td>A2</td></tr></tbody></table></div>
</div>
<div class="df-lesson">Both Summit pairs appear every time. An outer join also retains the run at Mesa and the roster entry for Ridge.</div>
</figure>

For a second example, see groups and joins on page 2 of the
{download}`CS 212 pandas reference <downloads/pandas-cheat-sheet.pdf>`.

| Join | Records to include | Summit · matches | Mesa · log only | Ridge · roster only | Rows |
|---|---|---:|---:|---:|---:|
| `inner` | Runs with a roster match | 2 | 0 | 0 | 2 |
| `left` | Every run, with assignments when available | 2 | 1 | 0 | 3 |
| `right` | Every roster entry, with runs when available | 2 | 0 | 1 | 3 |
| `outer` | All runs and all roster entries | 2 | 1 | 1 | 4 |

Both a left join and a right join give three rows. The left join
keeps `r6` from Mesa. The right join drops that run and adds an unused
roster entry for Ridge. A length check alone would miss the substitution.

In experiment A, restore the original roster and change only `how`.
With `how="right"`, Ridge has a missing run ID and packet count.
The sum drops to 94 because it skips the gap and Mesa’s nine packets
are gone. With `how="outer"`, both Ridge and Mesa appear and the sum
returns to 103. Check each row by station because different join types
can put the rows in different orders.

### Distinguish a missing field from a missing record

Suppose the roster has a row for Summit but its antenna ID is
unknown. Filtering for a missing antenna will collect both Summit
and Mesa. The two cases call for different repairs.

Use `indicator=True` to have pandas create a column named `_merge`.
Read `both` as evidence that the key matched, even if a field is
missing. `left_only` and `right_only` tell you which table supplied
an unmatched row. Use {ref}`Lesson 17’s selection rule <l17-read-row-and-column-selectors-from-left-to-right>` with `.loc`.
The first selector picks rows by their `_merge` value and the second
names the column to inspect.

:::{admonition} Browser experiment B · Look for a partner
:class: experiment

Use `_merge` to find the station with a contact and no roster record.
Change `"outer"` to `"inner"` and predict which stations remain in
`audit` and in the final list.
:::

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({"station": ["Summit", "Summit", "Mesa"]})
roster = pd.DataFrame({"station": ["Summit", "Ridge"], "antenna": [None, "A2"]})
audit = runs.merge(roster, on="station", how="outer", indicator=True)
print(audit)
print(audit.loc[audit["_merge"] == "left_only", "station"].tolist())
```

Expected output

```text
  station antenna      _merge
0    Mesa     NaN   left_only
1   Ridge      A2  right_only
2  Summit    None        both
3  Summit    None        both
['Mesa']
```

| Station | `_merge` | Meaning | Action |
|---|---|---|---|
| Summit, twice | `both` | Matching entry with a missing field | Request the antenna ID for the existing entry. |
| Mesa | `left_only` | Run without a roster entry | Check the spelling and locate the missing assignment. |
| Ridge | `right_only` | Assignment without a run | Check whether the shift log is complete. |

Only Mesa has `left_only` in `_merge`. An inner join discards unmatched
rows before the filter runs. Only Summit remains and the filter returns
`[]`. Mesa still needs investigation. Audit a left or outer join when
you need to identify missing roster entries.

If the report needs a common display label for unknown antennas,
`audit["antenna"].fillna("Unknown")` returns a Series with those
gaps filled. Keep `_merge` until you finish diagnosing their causes.

**Predict the effect of a roster change.** Keep the log fixed at
two Summit runs and one Mesa run. Return to the original antenna
IDs. Count all rows in a left join with `len(linked)`. The comparison
`linked["_merge"] == "left_only"` marks just the runs without a
partner. Calling `.sum()` on those flags counts each `True` once.

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({"station": ["Summit", "Summit", "Mesa"]})
roster = pd.DataFrame({
    "antenna": ["A1", "A2"],
    "station": ["Summit", "Ridge"],
})
linked = runs.merge(roster, on="station", how="left", indicator=True)
missing = linked["_merge"] == "left_only"
print(len(linked), missing.sum())
```

Expected output

```text
3 1
```

The left join keeps Mesa even though it has no match. That gives
three rows and one unmatched run. Predict which count changes each
time the roster changes. Each edit carries forward in this model,
independently of the Live Code cell.

<div id="antenna-roster" class="predict-change" data-context="Antenna roster" role="group" aria-label="Predict the effect of changing the antenna roster">
<div class="predict-source">
<strong data-question>Which count changes for two Summit runs and one Mesa run?</strong>
<table data-inputs aria-label="Antenna assignments for one shift">
<thead><tr><th scope="col">antenna</th><th scope="col">station</th></tr></thead>
<tbody>
<tr><th scope="row">A1</th><td>Summit</td></tr>
<tr><th scope="row">A2</th><td>Ridge</td></tr>
</tbody>
</table>
<table data-measures aria-label="Starting left join counts">
<thead><tr><th scope="col">Count</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>Report rows</code></th><td><code>len(linked)</code></td><td>3</td></tr>
<tr><th scope="row"><code>Unmatched runs</code></th><td><code>missing.sum()</code></td><td>1</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="A2" data-column="station" data-value="Mesa" data-after="3 0">
<strong>Change A2’s station from Ridge to Mesa.</strong>
<span>Mesa gains its first match, so unmatched runs fall from 1 to 0. The left join already kept the Mesa run, leaving 3 rows.</span>
</li>
<li data-add='["A3","Summit"]' data-after="5 0">
<strong>Add antenna A3 at Summit.</strong>
<span>Each Summit run now matches A1 and A3. Four Summit pairs plus the Mesa pair raise the row count from 3 to 5. Every run still has a partner.</span>
</li>
<li data-row="A2" data-column="station" data-value="Ridge" data-after="5 1">
<strong>Change A2’s station from Mesa back to Ridge.</strong>
<span>Mesa loses its only match, raising unmatched runs from 0 to 1. Its row stays in the left join alongside the four Summit pairs.</span>
</li>
<li data-row="A3" data-column="station" data-value="Valley" data-after="3 1">
<strong>Change A3’s station from Summit to Valley.</strong>
<span>Only A1 remains at Summit. Each Summit run loses one extra match, so report rows fall from 5 to 3. Valley has no runs, and Mesa still lacks a match.</span>
</li>
</ol>
</div>
</div>

**Check it in pandas.** In the cell above, replace `"Ridge"` with
`"Mesa"`. Rerun, then append `"A3"` and `"Summit"` to the two roster
lists and run again. Compare the results with the first two predictions.
Try adding `validate="many_to_one"` to the last merge. The repeated
Summit key raises `MergeError` even though every run has a partner.

### Retrieve a field or ask about membership

If each run needs an antenna and both tables use ordinary columns,
use `merge`. If the roster already uses station names as row labels,
`join` can use its index directly. If you only need to know which
stations appear, `isin` produces one Boolean per run. For a single
translation from a dictionary, `map` keeps the run row labels as in
{ref}`Lesson 20 on deriving labels <l20-map>`.

`roster.set_index("station")` returns a new table with Summit and
Ridge as its row labels. In `runs.join(keyed, on="station")`, `on`
names the **left column** whose values pandas looks up in the
**right index**. Omitting `on` would match the indexes of both
tables. The row numbers of the runs cannot match station names.

Predict what each of the last three calls returns for `r6`. The first
looks for an antenna, the second checks whether a station exists and
the third uses a dictionary.

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({
    "run": ["r4", "r5", "r6"], "station": ["Summit", "Summit", "Mesa"]
})
roster = pd.DataFrame({"station": ["Summit", "Ridge"], "antenna": ["A1", "A2"]})
keyed = roster.set_index("station")
linked = runs.join(keyed, on="station", validate="many_to_one")
lookup = keyed["antenna"].to_dict()
print(linked["antenna"].tolist())
print(runs["station"].isin(roster["station"]).tolist())
print(runs["station"].map(lookup).tolist())
```

Expected output

```text
['A1', 'A1', nan]
[True, True, False]
['A1', 'A1', nan]
```

The default `join` keeps all left rows, including `r6`. A default
`merge` would keep only matched pairs. The missing value, printed
as `nan`, marks the unknown antenna. The dictionary also lacks Mesa.
Change Ridge to Mesa in the roster. Both antenna lists now end with A2
and all three membership flags are true.

Now change Ridge to Summit in the original roster. Validation rejects
the repeated station before the dictionary is built. A dictionary
holds one answer per key, so converting an ambiguous lookup directly
to a dictionary would hide the disagreement. Membership alone would
still be true for both Summit runs.

[pandas · DataFrame.join](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.join.html)

### Look up a color by index

The same three runs have receiver status codes. In run order
`r4`, `r5`, `r6` they are `R`, `W`, `R`. The station display shows
green for ready (`R`) and amber for waiting (`W`) at the start of each run. For one field like this,
`join` can use a named Series as the right table. Trace the second
status code to its matching index label in `lights`.

```{code-cell} python
import pandas as pd

codes = pd.DataFrame({"status": ["R", "W", "R"]})
lights = pd.Series(["green", "amber"], index=["R", "W"], name="color")
print(codes.join(lights, on="status")["color"].tolist())
```

Expected output

```text
['green', 'amber', 'green']
```

Run `r5` has status W, the index label for `"amber"`. The Series
name `"color"` becomes the new column name. Both R rows receive
`"green"`.

Append `"X"` to the status list. The default left join keeps four
rows and shows a missing color for X. With `how="inner"`, only the
three rows with known colors remain. A display that must account for
every run should keep the unknown status visible.

### Look up one value in a dictionary

Recall {ref}`Lesson 4 on dictionary lookups <l04-get>`. A dictionary
stores one value per key. For a small set of known status codes,
use the Series method `map`. Rebuild the original three rows so
the two approaches use identical input.

```python
import pandas as pd

codes = pd.DataFrame({"status": ["R", "W", "R"]})
lookup = {"R": "green", "W": "amber"}
colors = codes["status"].map(lookup)
print(colors.to_dict())
```

Python output

```text
{0: 'green', 1: 'amber', 2: 'green'}
```

The lookup uses **status codes** as keys, but the result retains the
**row labels** from the original Series. Remove W from the dictionary.
Row 1 now holds a missing value and the two R rows are unchanged. Use
a table join when several different records must survive a match.

[pandas · Merging and joining tables](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/merging.html)

## Check the identity behind a key

### Make all parts of the key agree

Suppose Summit changes antennas between two shifts. The morning
run used A1 and the evening run used A2. A **composite key** is a
list of columns whose values must all agree. Here the two shifts
occur on one day. For a longer report, include the date or use a
shift ID that already identifies the day.

Run this setup before trying the two alternatives. Predict how many
antennas each run will receive.

```python
import pandas as pd

runs = pd.DataFrame({
    "run": ["r7", "r8"], "shift": ["AM", "PM"], "station": ["Summit", "Summit"]
})
roster = pd.DataFrame({
    "shift": ["AM", "PM"], "station": ["Summit", "Summit"], "antenna": ["A1", "A2"]
})
```

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} A partial key
:class-card: comparison-card

```python
result = runs.merge(
    roster, on="station"
)
print(result[["run", "antenna"]])
```

Python output

```text
  run antenna
0  r7      A1
1  r7      A2
2  r8      A1
3  r8      A2
```

Both runs match both antennas. Two rows describe the wrong shift.
:::
:::{grid-item-card} A composite key
:class-card: comparison-card

```python
key = ["shift", "station"]
result = runs.merge(
    roster, on=key
)
print(result[["run", "antenna"]])
```

Python output

```text
  run antenna
0  r7      A1
1  r8      A2
```

Only `r7` matches A1. Only `r8` matches A2. The shift and station must both agree.
:::
::::

Inspect `.dtypes` and sample values on both sides before matching.
Suppose one table uses text `"07"` while another stores the integer
`7`. A merge can reject those types, and converting `7` to text gives
`"7"`. The string `"07"` may represent a distinct code from `"7"`. Parsing
both as numbers destroys that distinction. Check whether case and
spaces matter before **normalizing** text, which means giving
equivalent spellings a common form.

### Inspect a match on missing keys

Two missing station names cannot establish that a run belongs to
a particular antenna. Pandas can still pair missing keys. In this
damaged export, predict which antenna `r6` will receive.

```python
import pandas as pd

runs = pd.DataFrame({"run": ["r4", "r6"], "station": ["Summit", None]})
roster = pd.DataFrame({"station": ["Summit", None], "antenna": ["A1", "A2"]})
print(runs.merge(roster, on="station", how="left", indicator=True))
```

Python output

```text
  run station antenna _merge
0  r4  Summit      A1   both
1  r6    None      A2   both
```

Run `r6` appears to use A2 solely because both station names were
missing. Even a uniqueness check would pass. Each roster key appears
once. The primary key still fails its requirement for a known value.

If only a known station can supply an antenna, replace the right
table in the call with `roster.loc[roster["station"].notna()]`.
Here `.notna()` returns one flag per row, true when the key is present.
The `.loc` selection keeps just those roster rows. Keep the left join.
Run `r6` stays in the report with a missing antenna and `"left_only"`.
Keep the excluded roster entry for investigation.

(l21-check-uniqueness-after-cleaning)=
### Check uniqueness after cleaning

`" K".strip()` acts on one string. To apply a string method to every
text entry in a Series, use its **string accessor** `.str`. Each call
returns a Series that retains the index. For example, if the station directory
ignores case, `codes.str.strip().str.upper()` applies two operations.
The second `.str` gives access to string methods on the first result.

| Input | After `.str.strip()` | After the additional `.str.upper()` |
|---|---|---|
| `" k "` | `"k"` | `"K"` |
| `"K"` | `"K"` | `"K"` |
| `"  "` | `""` | `""` |
| Missing | Missing | Missing |

The last two rows still differ. An empty string is a text value and
passes `.notna()`. Decide which codes the station directory accepts before using
them as keys. The following experiment changes whitespace only.

A second file uses a short station code that can be reassigned
each year. Each pair of year and code should appear once.
Here `key` names those two columns. In `duplicated(subset=key, keep=False)`,
`subset` tells pandas which columns to compare. The call
`sites.set_index(key)` creates a table whose row labels are pairs
of year and code. Its `index.is_unique` tells you whether each pair
occurs at most once.

:::{admonition} Browser experiment C · Normalize, then audit
:class: experiment

Compare the duplicate flags with and without the call to `str.strip()`.
Restore the call and change the second year to 2024. Predict which
rows still share a key.
:::

```{code-cell} python
import pandas as pd

sites = pd.DataFrame({"year": [2025, 2025, 2023], "code": [" K", "K ", "K"]})
sites["code"] = sites["code"].str.strip()
key = ["year", "code"]
print(sites.duplicated(subset=key, keep=False).tolist())
print(sites.set_index(key).index.is_unique)
```

Expected output

```text
[True, True, False]
False
```

Line 4 removes surrounding whitespace. Line 6 uses `keep=False` to
mark **every row** belonging to a repeated pair. Line 7 asks whether
the resulting two-part index is unique.

| Input | Repeated pairs by row | `index.is_unique` |
|---|---|---|
| Skip trimming | `[False, False, False]` | True |
| Trim codes, keep both 2025 rows | `[True, True, False]` | False |
| Trim codes, use three different years | `[False, False, False]` | True |

Trimming turns both 2025 codes into `"K"`, leaving two distinct keys
among three rows. Changing the second year to 2024 gives three distinct
keys even though all three codes are the same.

Inspect the marked records before deleting any. The export could
contain a transmission error, two conflicting descriptions or two
legitimate records requiring a third key field.

Compare `sites.duplicated(subset=key, keep=False)` with
`sites.drop_duplicates(subset=key, keep="first")` on the original
trimmed example. The first call returns three flags. The second
returns a table with rows 0 and 2. The `subset` gives the columns
to compare. Keeping the first occurrence discards row 1, even if the
two records disagree in another column. Use this only when there
is a reason to keep that particular row.

[pandas · Working with text data](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/text.html)
· [pandas · Detecting duplicate rows](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.duplicated.html)

### Keep two measurements with the same name

For run `r5`, Summit also recorded the satellite’s battery voltage.
The first log gives 14 volts at the start of the contact. The second
gives 11 volts at the end. Both tables have `run` and `volts`.
Match the run ID and use `suffixes` to identify which reading came
from which table. Predict the change in volts.

```{code-cell} python
import pandas as pd

first = pd.DataFrame({"run": ["r5"], "volts": [14]})
last = pd.DataFrame({"run": ["r5"], "volts": [11]})
pair = first.merge(last, on="run", suffixes=("_start", "_end"))
print(pair)
print((pair["volts_end"] - pair["volts_start"]).tolist())
```

Expected output

```text
  run  volts_start  volts_end
0  r5           14         11
[-3]
```

The matching `run` appears once. The first suffix, `"_start"`,
identifies the left table's reading of 14 V. The second, `"_end"`,
identifies the right table's reading of 11 V. The change is
11 − 14 = −3 V, a drop of three volts.

Try `print(first.merge(last))`. With the key omitted, pandas matches
on both shared column names. Run `r5` has different voltages, so the
result is empty. In a larger table, only unchanged measurements would
match. That would hide every change in voltage.

### Check coverage separately from uniqueness

Return to the {ref}`original runs and roster <l21-count-matched-pairs-and-unmatched-rows>`.
The station names Summit and Ridge each occur once in the roster,
so `validate="many_to_one"` passes. **Coverage** asks whether every
run found an assignment. Inspect `_merge` in the left join. The
`left_only` row for Mesa reveals the gap even though three runs went
in and three rows came out. The [pandas merge contract](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.merge.html)
lists the distinct guarantees of `validate` and `indicator`.

## Which airport supplies the state?

**Apply the lookup to HW5.** In the contact log, each run named a station
and the antenna roster supplied its assignment. At the travel desk,
each flight event names an airport at the other end of the trip and
the airport directory supplies its state. In both reports, the lookup
should preserve the original number of observations.

The Colorado Springs (COS) desk needs to identify trips involving Texas. For a departure
to Dallas, Texas is the destination. For an arrival from Dallas, Texas
is the origin. Looking only at the destination would lose the inbound
part of the trip. Looking up COS would give Colorado for every row.

| Local airport | Direction | Route | Airport to look up |
|---|---|---|---|
| COS | Departure | COS → Dallas | Dallas |
| COS | Arrival | Dallas → COS | Dallas |

The prepared `OtherAirportID` always identifies the far end. In HW5,
`data/airports.csv` is a **lookup**, a table that translates a key into
attributes. Many events may refer to the same airport. Each airport ID
should identify just one lookup row. This is a **many-to-one** relationship.

In {ref}`Lesson 20 on grouping <l20-review-aggregation>`, several events
contributed to one hourly total. Two flights in the same hour can
serve different states. Match each event to the directory while you
still have its `OtherAirportID`. The total alone cannot tell you
how many trips involved Texas.

An event has two identifiers with different jobs. `row_id` tells you
which arrival or departure you are following. `OtherAirportID` tells
you where to look for a label. If the same airport appears in ten
events, ten rows can legitimately carry that airport ID. Repeating
the same ID in the directory would make the label ambiguous.

Open `practice/lesson21.ipynb` in HW5 with the {ref}`kernel you selected in Lesson 20 <setup-20>`.
Use `practice/lesson21.md` for the tasks. Save each edited function
before checking it in the terminal.

### Count matches before combining tables

For a small test of the airport directory, use `key` for the
other airport’s ID. Events A and B share key `"1"`. The directory
lists two states for that key and has no entry for C’s key `"9"`.
A left merge keeps every row from the first table, filling a missing match
with a missing value. It produces a separate row for **each** match.
Predict the ordered event IDs before running it.

```{code-cell} python
import pandas as pd

board = pd.DataFrame({"event": ["A", "B", "C"], "key": ["1", "1", "9"]})
lookup = pd.DataFrame({"key": ["1", "1"], "state": ["TX", "CO"]})
joined = board.merge(lookup, how="left", on="key", indicator=True)
print(joined["event"].tolist())
print(joined["_merge"].tolist())
```

Expected output

```text
['A', 'A', 'B', 'B', 'C']
['both', 'both', 'both', 'both', 'left_only']
```

A gets two candidate states. B gets the same two. C contributes one row.
With `indicator=True`, pandas marks matched pairs `both` and unmatched
board rows `left_only`. The repeated IDs reveal exactly which events
would be counted twice in a summary.

Change the lookup keys from `["1", "1"]` to `["1", "2"]` and
predict the new length. A and B now have just one match each.
C still has none. The left join returns `['A', 'B', 'C']` with
`['both', 'both', 'left_only']` in `_merge`. That is **two matched
pairs** and **three output rows**. The row retained for C explains
the difference.

<p class="l01-practice"><strong>Try P21.1</strong> · In <code>practice/lesson21.md</code>, predict how many pairs a repeated key will make.</p>

### A blank state can mean two things

Go back to the airport board with A, B and C. Keep the corrected
lookup keys `["1", "2"]` and change the states to `[None, "CO"]`.
Add `print(joined)` below the merge. All three state entries now look
missing. Which airport ID needs a new directory entry?

| Event | Lookup key | `_merge` | What needs attention |
|---|---|---|---|
| A | `"1"` | `both` | The existing entry lacks its state. |
| B | `"1"` | `both` | The same entry affects a second event. |
| C | `"9"` | `left_only` | No directory entry has key `"9"`. |

Only C has no match. Changing the missing state to `"TX"` repairs both
A and B, but C still needs a directory entry. A test for blank states
alone would give all three events the same diagnosis.

<p class="l01-practice"><strong>Try P21.2</strong> · In <code>practice/lesson21.md</code>, identify the events whose other-airport keys are missing from the lookup.</p>

### Decide when to stop

Restore the original airport board and the two lookup rows for
key `"1"`. Change `how="left"` to `how="inner"`. The two matches
each for A and B remain. C disappears, leaving `['A', 'A', 'B', 'B']`.
The total alone cannot tell you which operation changed the result.

A second test can expose an error that a total would hide. Give
A, B and C the keys `"1"`, `"2"` and `"9"`. Suppose the directory lists
`"1"` twice and `"2"` once. A matches twice, B once and C never. The inner join gives `['A', 'A', 'B']`. Its length is
exactly three, yet the report would count A twice and omit C. Check
each event ID against the input as well as comparing row counts.

For the original board with keys `"1"` and `"9"`, suppose a corrected
directory now contains one row for each key. When a replacement
arrives, check uniqueness again and compare the two versions.

| Change in the directory | Effect on a board using keys 1 and 9 |
|---|---|
| The label for 1 changes | Each event using 1 receives the new label. |
| The entry for 9 disappears | Events using 9 lose their match. |
| A new key 8 appears | No event currently uses 8, so the board is unchanged. |

Repeating a key that no event uses would leave this board unchanged.
It still violates the directory's promise to supply a single
answer per key. A later event could expose the defect.

When comparing the labels themselves, a changed label needs two
observations for the same key. A removed or newly added key has
only one side of that comparison. Trace the keys in the directory
first, then consider the events that might use them.

<p class="l01-practice"><strong>Try P21.3</strong> · In <code>practice/lesson21.md</code>, compare the two lookup versions and explain which events change.</p>

## Troubleshooting

| Symptom | Inspect | Next step |
|---|---|---|
| More rows than expected | Repeated keys in each input | Count the pairs for one key and validate the intended relationship. |
| Too few matches | Key fields, dtypes and raw text | Specify the key explicitly. Use `repr` to expose trailing spaces. |
| Missing information after a merge | `_merge` from an outer audit | Distinguish an unmatched row from a matched row with a missing attribute. |
| Valid keys vanish after cleaning | The mapping from original to standardized values | Check for collisions in the new key. |
| Unexpected row order | The join type and original identifiers | Retain a stable row ID or original position before combining tables. |

## Assignments and submission

(l21-checkpoint)=
### PEX2 checkpoint at the start of class

Show the pushed commit for Tasks 1–2. In `matching`, point to the
catalog index and explain how it helps find equipment. From the PEX2
root, run the catalog checks and your resource test.

```sh
python check.py --task 1
python check.py --student-tests --task 1
python check.py --student-tests --task 2
```

Explain how `test_resource` distinguishes an overlap from an exact
handoff. The scheduler can still be unfinished.

### HW5 after the checkpoint

Restart the practice kernel, run all cells and save. For
graded work, open `lesson21.md` beside `lesson21.py`. Check for
ambiguous directory keys, attach the other airport’s labels and
report missing matches. Try the damaged directory described in the
instructions. Run the commands below from the HW5 root.

| Work in HW5 | Files | Check from the repository root |
|---|---|---|
| Ungraded practice | `practice/lesson21.md` and `practice/lesson21.ipynb` | `python check.py --practice 21` |
| Homework | `lesson21.md` and `lesson21.py` | `python check.py --lesson 21` |
| Try it on the supplied events | `brief.py` | `python brief.py 21` |

Commit and push the graded changes. Record outside help in `DOCUMENTATION.md`.

### Before the next lesson

In PEX2, aim to finish both parts
of Task 3 by [Lesson 22](lesson22.ipynb). Once Task 3B works and you
have designed your own priority test, you can run `python replay.py`
from the PEX2 root. Send-offs and pickups create camera requests.
Compare the outcome for a single request across the two policies. A
gain for one team can offset a loss for another in the total. This
replay is optional and adds no submission.

**HW5 and PEX2 are due in separate repositories before class at
Lesson 23**, which begins with Check 5.
