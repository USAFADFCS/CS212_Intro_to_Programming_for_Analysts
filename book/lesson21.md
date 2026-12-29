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

**PEX2 checkpoint** · Show where you build the catalog index and where `matching` uses it.
Run the {ref}`Tasks 1–2 checks <l21-checkpoint>` and use `test_resource`
to demonstrate an overlap and an exact handoff. Then switch to HW5.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Identify keys and relationships needed to combine multiple datasets.
2. Combine datasets using merge and join operations.
3. Predict the effect of common join types on the resulting rows.
4. Diagnose duplicate, missing, inconsistent, or incorrectly typed join keys.
5. Select and justify an appropriate data-combination strategy.
:::

(l21-start)=
## Vocabulary and pandas syntax

| Term | Meaning | Example |
|---|---|---|
| **Key** | A field or combination of fields used to identify a record or a match | A race result and a runner’s registration both carry bib number 14. Matching on the number connects the finish time to the runner. |
| **Primary key** | A key that identifies each row uniquely and has no missing values | In an airport directory, each airport has one row with a unique code. The code `"DEN"` identifies Denver’s row. |
| **Foreign key** | A field or combination of fields that refers to a key in another table | In a maintenance log, several repairs can list vehicle ID 42. That ID refers to the unique row for vehicle 42 in the fleet register. |
| **Composite key** | Several fields that identify an item together | A weather station reports once a day. The station ID and date together identify one report, even when several stations report on the same date. |
| **Lookup table** | A table used to retrieve attributes by key | A table of unit codes maps `"kt"` to `"knots"`. A report can use it to print the full unit name. |
| **Cardinality** | How many rows on each side can carry a given key | Three exam scores with student ID 17 match one roster row for student 17. That is a many-to-one relationship. |
| **Concatenation** | Placing tables one after another along an axis | Stack a table of three morning readings above a table of two afternoon readings to get five rows. |
| **Join** | Combining rows according to a matching rule | A flight row gives the destination code `"DEN"`. A directory matches `"DEN"` to Denver. Joining on the code adds Denver to the flight row. |
| **Unmatched row** | A row with no partner on the other side | A race result has bib number 91. If the registration list ends at 90, that result has no matching runner. |
| **Provenance** | Information about where a result came from | A `source_file` column with the value `"march.csv"` tells you which file to inspect if a reading looks unusual. |
| **Normalization** | Giving equivalent values the same representation | If case and outer spaces have no meaning in a product code, `" ab7 ".strip().upper()` produces `"AB7"` for matching. |

### Keywords, functions and methods

| Expression | Example and effect |
|---|---|
| `pd.concat([first, second], ignore_index=True)` | With `import pandas as pd`, stack DataFrames `first` (two rows) and `second` (one row). Pandas aligns columns by name and assigns row labels 0, 1 and 2. |
| `orders.merge(prices, on="id")` | If `orders` has an `id` column with 4 and 7 and `prices` has an `id` column with just 4, `merge` matches the two columns. Its default **inner join** keeps only the order for 4 and adds its price. |
| `roster.set_index("id")` | If DataFrame `roster` has an `id` column containing 4 and 7, this returns a table with 4 and 7 as row labels. The original keeps its `id` column. |
| `orders.join(prices, on="id")` | If the `id` column in `orders` holds 4 and 7, `join` looks for each ID in the **index** of `prices`. Its default **left join** keeps both orders. If only label 4 exists, the price for 7 is missing. |
| `codes.isin(["A", "B"])` | For a Series `codes` containing `"B"` and `"C"`, this returns a Boolean Series with `True` and `False`. Only B is in the list. |
| `levels.map({"H": "High"})` | For a Series `levels` containing `"H"` and `"L"`, pandas returns `"High"` and a missing value. The dictionary has no entry for L. |
| `cities.str.strip()` | For a Series `cities` containing `" Denver "`, this returns a new Series with `"Denver"`. Internal spaces in `"New York"` survive. |
| `ids.duplicated(keep=False)` | For a Series `ids` containing 5, 8 and 5, the result flags both copies of 5 with `[True, False, True]`. |
| `ids.is_unique` | For a Series `ids` containing 5, 8 and 5, this attribute gives a single `False` because 5 repeats. Read it without parentheses. |

Compare {ref}`matching columns <reading-a-merge-call>` with
{ref}`looking up an index label <look-up-a-color-by-index>`. Deciding
which rows to keep is a separate choice from deciding where to find the keys.

**In VS Code** · Open `practice/lesson21.ipynb` in HW5. Restart the
{ref}`kernel you selected in Lesson 20 <setup-20>`.
Use `practice/lesson21.md` for the tasks. Keep the input tables and
join result visible together in the notebook. When a run appears
twice, you can trace its key back to both inputs. If you edit an
input cell, rerun it and the cells that use it to refresh the results.
Save each edited function before checking it in the terminal.

## Choose a way to combine tables

**What does the next file add?**

| If it adds… | Use | Check |
| --- | --- | --- |
| More observations with the same fields | `pd.concat` | Do the rows stack under the right headers? |
| Details about an existing observation | `merge` | Which key identifies the match? |

In {ref}`Lesson 20’s simulated exercise <l20-contact-log>`, a **run**
is one period of contact with the satellite. A **packet** is one message.

Two files list runs. A third lists the antenna assigned to each station
for that shift. To report the antenna for each run and the total usable
packets, which files should you stack first?

| Batch | `run` | `station` | `usable` packets |
|---|---|---|---:|
| First | r4 | Summit | 18 |
| First | r5 | Summit | 76 |
| Second | r6 | Mesa | 9 |

The second batch adds a contact. Stack it beneath the first. Before
looking up the antennas, calculate the total you expect to see in the
finished report.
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

# Each batch records one contact per row.
first = pd.DataFrame({
    "run": ["r4", "r5"],
    "station": ["Summit", "Summit"],
    "usable": [18, 76],
})

# The second batch lists the same fields in a different order.
second = pd.DataFrame({
    "station": ["Mesa"],
    "run": ["r6"],
    "usable": [9],
})

# Align the two batches by column name.
runs = pd.concat([first, second], ignore_index=True)

# Check the combined rows and the total packet count.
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

Run `r6` moves from row label 0 to 2. It still contributes nine packets.

| Try or inspect | What changes? |
| --- | --- |
| Remove `ignore_index=True` | Original labels `[0, 1, 0]` return. The total stays **103**. |
| Append the second batch twice | `r6` repeats. The total reaches **112** even with fresh labels. |
| Spell one header `Station` and one `station` | Two columns appear with gaps. Inspect the headers first. |
| Use `axis=1` | Columns align by row label. The two zeroes belong to different runs. |

**Check the run IDs.** If you stack `[first, second, second]` with
`ignore_index=True`, row labels 2 and 3 both refer to `r6`.
`runs["run"].is_unique` changes from `True` to `False`. A single
missing ID can still pass that check. In `runs["run"].notna().all()`,
`.notna()` marks each ID that is present and `.all()` requires every
flag to be true.

[pandas · concat](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.concat.html)

(reading-a-merge-call)=
### Read the inputs and result of merge()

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
| `left_on="site", right_on="station"` | If the log calls the station column `site`, use these two arguments in place of `on`. |
| `how="left"` | Keep unmatched rows from the left in addition to all matched pairs. |
| `validate="many_to_one"` | Require unique keys in the right table. |
| `indicator=True` | Add a `_merge` column recording the origins of each result. |
| `suffixes=("_start", "_end")` | If both files include `volts` as a measurement, label the two readings `volts_start` and `volts_end`. |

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
one report row per input row. The roster could still omit a station.
That would leave a gap in the antenna column.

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
Run the cell to check both predictions. Then change `"Ridge"` to
`"Summit"` in `roster`. Count the matches for `r4` and `r5` before
rerunning the left join.
:::

```{code-cell} python
import pandas as pd

# Each run has a station name and a usable packet count.
runs = pd.DataFrame({
    "run": ["r4", "r5", "r6"],
    "station": ["Summit", "Summit", "Mesa"],
    "usable": [18, 76, 9],
})

# The roster lists the antenna assigned to each station.
roster = pd.DataFrame({
    "station": ["Summit", "Ridge"],
    "antenna": ["A1", "A2"],
})

# Keep every run, including those without a roster match.
linked = runs.merge(roster, on="station", how="left")

# Check for changed row counts and totals after the join.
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

The last line now prints `5 197`. Four Summit pairs plus one
unmatched Mesa run give five rows. The report counts an extra
18 packets from `r4` and an extra 76 from `r5`. The satellite
sent no additional packets. Resolve the conflicting assignments
before using the joined table to report a total.

### Ask pandas to check the relationship

With Summit listed twice, how can you stop a report from counting
the same packets twice? Set `validate="many_to_one"` to let several
runs share a station but require a unique station on the roster.
The `except` block displays a failed check. The `else` block prints
the number of rows and the packet total only if the merge succeeds.

```{code-cell} python
import pandas as pd

# Each run has a station name and a usable packet count.
runs = pd.DataFrame({
    "run": ["r4", "r5", "r6"],
    "station": ["Summit", "Summit", "Mesa"],
    "usable": [18, 76, 9],
})

# Two antennas now claim the same station.
roster = pd.DataFrame({
    "station": ["Summit", "Summit"],
    "antenna": ["A1", "A2"],
})

# Require at most one roster entry for each station.
try:
    linked = runs.merge(
        roster,
        on="station",
        how="left",
        validate="many_to_one",
    )
except pd.errors.MergeError as error:
    print("MergeError:", error)
else:
    print(len(linked), linked["usable"].sum())
```

Expected output

```text
MergeError: Merge keys are not unique in right dataset; not a many-to-one merge
```

Pandas rejects the duplicate station before a total can be reported.
Change the second `"Summit"` in **`roster`** to `"Ridge"` and rerun.
You now get `3 103`, although `r6` still lacks a partner. Validation
checks that a run can match **at most one** roster entry.
Use the match indicator below to check whether every run actually
**has** a partner.

| Expected relationship | Left keys may repeat | Right keys may repeat |
|---|---|---|
| `"one_to_one"` | No | No |
| `"one_to_many"` | No | Yes |
| `"many_to_one"` | Yes | No |
| `"many_to_many"` | Yes | Yes |

Use these strings as values of `validate`. The last option leaves both sides unchecked. Use it only when every
pair of rows with the same key represents a meaningful result.

### Match differently named keys

Another station log labels its location `site`. The roster still
uses `station`. Without a `how` argument, `merge` uses an **inner
join**, which keeps only matching pairs. Predict which site survives.
The final `.to_dict("records")` turns each result row into a dictionary.

```{code-cell} python
import pandas as pd

# The same location is called site in the log and station on the roster.
log = pd.DataFrame({"site": ["Mesa", "Summit"]})
roster = pd.DataFrame({
    "station": ["Summit"],
    "antenna": ["A1"],
})

# Tell pandas which column to match on each side.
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

**Same length, different stations.** In experiment A, use the roster
`["Summit", "Ridge"]`. Try each `how` value below and compare the
station names. The row order can change.

| `how` | What happens to Mesa and Ridge? | Packet total |
| --- | --- | --- |
| `"left"` | Keep Mesa’s `r6`. Three rows. | 103 |
| `"right"` | Replace `r6` with unused Ridge. Still three rows. | 94 |
| `"outer"` | Keep both Mesa and Ridge. | 103 |

Ridge has no run ID or packet count. The sum skips that gap. Losing Mesa costs nine packets.

### Distinguish a missing field from a missing record

Suppose a new roster leaves Summit’s antenna blank and still omits
Mesa. A filter for missing antennas would collect all three runs.
Which station needs a new roster entry? `indicator=True` adds a
`_merge` column showing which tables contributed to each row.

| `_merge` | What matched? |
| --- | --- |
| `both` | The key matched. A field can still be missing. |
| `left_only` | Only the run supplied the key. |
| `right_only` | Only the roster supplied the key. |

Apply {ref}`Lesson 17’s selection rule <l17-read-row-and-column-selectors-from-left-to-right>`. In `.loc`, choose rows by `_merge` first, then the column to inspect.

:::{admonition} Browser experiment B · Look for a partner
:class: experiment

Use `_merge` to find the station with a contact and no roster record.
Change `"outer"` to `"inner"` and predict which stations remain in
`audit` and in the final list.
:::

```{code-cell} python
import pandas as pd

# The log can contain several runs for one station.
runs = pd.DataFrame({
    "station": ["Summit", "Summit", "Mesa"],
})

# A station may be listed even if its antenna is unknown.
roster = pd.DataFrame({
    "station": ["Summit", "Ridge"],
    "antenna": [None, "A2"],
})

# Track which tables contributed each row.
audit = runs.merge(roster, on="station", how="outer", indicator=True)

# Select runs with no matching station on the right.
no_partner = audit["_merge"] == "left_only"
unmatched = audit.loc[no_partner, "station"]

print(audit)
print(unmatched.tolist())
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

<figure class="lesson-flow">
<figcaption>Why can an empty result hide a missing station?</figcaption>
<ol>
<li><strong>Outer join</strong><span>Mesa appears as <code>left_only</code> and Ridge as <code>right_only</code>.</span></li>
<li><strong>Switch to inner</strong><span>Only the two Summit rows remain. Both have <code>_merge</code> equal to <code>both</code>.</span></li>
<li><strong>Filter <code>left_only</code></strong><span>The result is <code>[]</code>. Mesa still needs investigation.</span></li>
</ol>
</figure>

In the outer join, `None` came from the blank field in Summit’s
roster entry. Pandas supplied `NaN` for Mesa because no roster row
matched. The Series method `fillna` supplies a replacement for each
missing value. Calling `audit["antenna"].fillna("Unknown")` returns a
column with the same label for both gaps. Keep `_merge` so you can tell
which repair each station needs.

**Predict the effect of a roster change.** The next cell uses two
Summit runs, one Mesa run and the original antenna IDs, A1 and A2.
`len(linked)` counts all rows in the left join. The comparison
`linked["_merge"] == "left_only"` marks just the runs without a
partner. Calling `.sum()` on those flags counts each `True` once.

```{code-cell} python
import pandas as pd

# Use one row per run, allowing repeated stations.
runs = pd.DataFrame({
    "station": ["Summit", "Summit", "Mesa"],
})

# The roster links station names to antenna IDs.
roster = pd.DataFrame({
    "antenna": ["A1", "A2"],
    "station": ["Summit", "Ridge"],
})

# Ask pandas to mark the source of each row in _merge.
linked = runs.merge(roster, on="station", how="left", indicator=True)
missing = linked["_merge"] == "left_only"

# Compare the number of rows with the number lacking a match.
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
`"Mesa"`. Rerun, then append `"A3"` to the `antenna` list and
`"Summit"` to the `station` list in `roster`. Run again and compare
the results with the first two predictions.
Try adding `validate="many_to_one"` to the last merge. The repeated
Summit key raises `MergeError` even though every run has a partner.

### Retrieve a field or ask about membership

| Question | Tool | What it uses |
| --- | --- | --- |
| Which antenna was assigned to each run? | `merge` | Station columns in the log and roster |
| How can I add the antenna if the roster uses stations as row labels? | `join` | The log’s station column and the roster index |
| Does this station appear? | `isin` | A collection of names, returning one Boolean per run |
| What label goes with this key? | `map` | A dictionary, keeping the original row labels |

Recall {ref}`Lesson 20 on deriving labels <l20-map>`. Here
`roster.set_index("station")` returns a new table called `keyed` in
the example below. Its row labels are Summit and Ridge. Selecting
`keyed["antenna"]` and calling `.to_dict()` pairs each row label
with its antenna, giving `{"Summit": "A1", "Ridge": "A2"}`.

<figure class="lesson-flow">
<figcaption>Follow <code>runs.join(keyed, on="station")</code></figcaption>
<ol>
<li><strong>Left column</strong><span>Read the name in <code>runs["station"]</code>.</span></li>
<li><strong>Right index</strong><span>Find the same name among the row labels of <code>keyed</code>.</span></li>
<li><strong>New column</strong><span>Attach that row’s antenna to the run.</span></li>
</ol>
</figure>

Without `on`, `join` compares the two indexes. The log’s row labels
are `0`, `1` and `2`. None matches `Summit` or `Ridge`, so every
antenna would be missing. `on="station"` tells pandas where to find
the names on the left.

Run `r6` took place at Mesa. Predict the last entry of each printed
list. The first list comes from the join, the second tests membership
with `isin` and the third looks up each station in the dictionary.

```{code-cell} python
import pandas as pd

# Keep the run IDs as we look up each station.
runs = pd.DataFrame({
    "run": ["r4", "r5", "r6"],
    "station": ["Summit", "Summit", "Mesa"],
})

# The roster maps station names to antennas.
roster = pd.DataFrame({
    "station": ["Summit", "Ridge"],
    "antenna": ["A1", "A2"],
})

# Use the station names as row labels on the right.
keyed = roster.set_index("station")
linked = runs.join(keyed, on="station", validate="many_to_one")

# Check for a match and look up its antenna separately.
lookup = keyed["antenna"].to_dict()
listed = runs["station"].isin(roster["station"])
assigned = runs["station"].map(lookup)

# Compare the join, the membership flags and the lookup.
print(linked["antenna"].tolist())
print(listed.tolist())
print(assigned.tolist())
```

Expected output

```text
['A1', 'A1', nan]
[True, True, False]
['A1', 'A1', nan]
```

By default, `join` keeps every left row. A default `merge` keeps matched
pairs. Here Mesa’s unknown antenna prints as `nan` and the dictionary
also lacks Mesa.

**Need just one column?** If the station index is unique, you can pass
the indexed Series directly to `map`. In
`runs["station"].map(keyed["antenna"])`, each station name selects
its antenna by index label. This gives the same three values as the
dictionary lookup and saves the conversion to a dictionary.

| Change Ridge in the original roster to… | Prediction to check |
| --- | --- |
| Mesa | Both antenna lists end in A2. All three membership flags are true. |
| Summit | Validation rejects the repeated station before the dictionary is built. |

With Summit listed twice, the code stops before it prints any lists.
If you checked `isin` alone, both Summit runs would still show `True`.
A dictionary can hold only one value for `"Summit"`. Converting the
roster to a dictionary before checking it would hide the conflict.

[pandas · DataFrame.join](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.join.html)

(look-up-a-color-by-index)=
### Match a column to an index with join()

The same three runs have receiver status codes. In run order
`r4`, `r5`, `r6` they are `R`, `W`, `R`. The station display shows
green for ready (`R`) and amber for waiting (`W`) at the start of each run. For one field like this,
`join` can use a named Series as the right table. Trace the second
status code to its matching index label in `lights`.

```{code-cell} python
import pandas as pd

# Each row of the log carries a status code.
codes = pd.DataFrame({"status": ["R", "W", "R"]})

# Use codes as index labels and name the new column color.
lights = pd.Series(["green", "amber"], index=["R", "W"], name="color")

# Match the status column to the Series index.
linked = codes.join(lights, on="status")

print(linked["color"].tolist())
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

```{code-cell} python
import pandas as pd

# Several rows can share the same status code.
codes = pd.DataFrame({"status": ["R", "W", "R"]})
lookup = {"R": "green", "W": "amber"}

# Map each code to a color while keeping the original row ID.
colors = codes["status"].map(lookup)

print(colors.to_dict())
```

Expected output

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

Predict how many antennas each run will receive if you match by
station alone. How does adding the shift to the key change the result?

```{code-cell} python
import pandas as pd

# Record two runs at one station on different shifts.
runs = pd.DataFrame({
    "run": ["r7", "r8"],
    "shift": ["AM", "PM"],
    "station": ["Summit", "Summit"],
})

# The antenna assignment can change between shifts.
roster = pd.DataFrame({
    "shift": ["AM", "PM"],
    "station": ["Summit", "Summit"],
    "antenna": ["A1", "A2"],
})

# Match by station alone.
partial = runs.merge(roster, on="station")
print(partial[["run", "antenna"]])

# Require both fields to match.
key = ["shift", "station"]
exact = runs.merge(roster, on=key)
print(exact[["run", "antenna"]])
```

Expected output

```text
  run antenna
0  r7      A1
1  r7      A2
2  r8      A1
3  r8      A2
  run antenna
0  r7      A1
1  r8      A2
```

- **Partial key.** The station alone pairs `r7` with the evening antenna A2 and `r8` with the morning antenna A1 as well as their correct antennas.
- **Composite key.** With `on=key`, a row must agree on both columns. The pair `("AM", "Summit")` gives `r7` just one match, A1. The evening run `r8` gets A2.

### Check how each file stores a key

Even the right fields can fail to match. Suppose the log stores a
station code as text and the roster stores it as a number. Inspect
`.dtypes` and a sample value from each side. Check whether
the directory treats leading zeros as part of a station’s identity.

| Inputs | Possible consequence |
| --- | --- |
| Text `"07"` and integer `7` | The merge can reject incompatible types. |
| Convert `7` to text | `"7"` still differs from `"07"`. |
| Convert both to numbers | Both become `7`. Distinct codes could collapse into one. |

If `07` and `7` identify different stations, a numeric import has
already lost information. Read the original text codes again with
`pd.read_csv` and `dtype={"code": "string"}` for a column named
`code`. Padding every `7` with a zero would guess which station it was.

### Inspect a match on missing keys

Two missing station names cannot establish that a run belongs to
a particular antenna. Pandas can still pair missing keys. In this
damaged export, predict which antenna `r6` will receive.

```{code-cell} python
import pandas as pd

# One run has no station name.
runs = pd.DataFrame({
    "run": ["r4", "r6"],
    "station": ["Summit", None],
})

# One antenna also has an unknown station.
roster = pd.DataFrame({
    "station": ["Summit", None],
    "antenna": ["A1", "A2"],
})

# Use the match indicator to inspect the two missing keys.
linked = runs.merge(roster, on="station", how="left", indicator=True)

print(linked)
```

Expected output

```text
  run station antenna _merge
0  r4  Summit      A1   both
1  r6    None      A2   both
```

**Can you trust the match for `r6`?** Each roster key appears once.
Run `r6` gets A2 solely because both station names are missing.
Even `_merge` says `both`. That flag records the match pandas made.
You still have to decide whether the match makes sense.

1. Use `roster["station"].notna()` to flag known keys.
2. Use `roster.loc[roster["station"].notna()]` as the right table. Save the excluded entry for investigation.
3. Keep the left join. Check that `r6` remains with a missing antenna and `"left_only"`.

(l21-check-uniqueness-after-cleaning)=
### Check uniqueness after cleaning

`" K".strip()` acts on one string. To apply a string method to every
text entry in a Series, use its **string accessor** `.str`. Each call
returns a Series that retains the index. For example, suppose `codes` is a Series of station codes
and the directory ignores surrounding spaces and letter case.
In `codes.str.strip().str.upper()`, the first call trims each code.
The second `.str` lets you convert the trimmed codes to uppercase.

| Input | After `.str.strip()` | After the additional `.str.upper()` |
|---|---|---|
| `" k "` | `"k"` | `"K"` |
| `"K"` | `"K"` | `"K"` |
| `"  "` | `""` | `""` |
| Missing | Missing | Missing |

The last two rows still differ. An empty string is a text value and
passes `.notna()`. Decide which codes the station directory accepts before using
them as keys.

A second file uses a short station code that can be reassigned
each year. Each pair of year and code should appear once.
Here `key` names those two columns. In `duplicated(subset=key, keep=False)`,
`subset` tells pandas which columns to compare. The call
`sites.set_index(key)` creates a table whose row labels are pairs
of year and code. Its `index.is_unique` tells you whether each pair
occurs at most once.

:::{admonition} Browser experiment C · Normalize, then audit
:class: experiment

Run the cell, then comment out the line that trims the codes and
compare the duplicate flags. To test the year separately, uncomment
that line and change the second `2025` to `2024`. Predict which rows
still share a key.
:::

```{code-cell} python
import pandas as pd

# The same code may recur in different years.
sites = pd.DataFrame({
    "year": [2025, 2025, 2023],
    "code": [" K", "K ", "K"],
})

# Check the keys as they will appear after cleaning.
sites["code"] = sites["code"].str.strip()
key = ["year", "code"]

# Flag every repeated pair and check the index as a whole.
repeats = sites.duplicated(subset=key, keep=False)
keyed = sites.set_index(key)

print(repeats.tolist())
print(keyed.index.is_unique)
```

Expected output

```text
[True, True, False]
False
```

After `.str.strip()`, the first two rows both have the key
`(2025, "K")`. The option `keep=False` flags **both** rows, including
the first occurrence. The last row also has code `"K"`, but its year
is 2023, so its flag is `False`.

| Input | Repeated pairs by row | `index.is_unique` |
|---|---|---|
| Skip trimming | `[False, False, False]` | True |
| Trim codes, keep both 2025 rows | `[True, True, False]` | False |
| Trim codes, use three different years | `[False, False, False]` | True |

The last printed value answers a question about the whole table.
One repeated pair makes `index.is_unique` false. Changing the second
year to 2024 makes all three pairs unique even though every code is `"K"`.

**Inspect before deleting.** The rows might reflect a transmission
error, conflicting descriptions or a key that needs a third field.
In both calls `subset=key` names the columns to compare.

| On the original trimmed example | Result |
| --- | --- |
| `sites.duplicated(subset=key, keep=False)` | Three flags. Both copies of the repeated key are marked. |
| `sites.drop_duplicates(subset=key, keep="first")` | Rows 0 and 2. Row 1 disappears even if another field disagrees. |

Keep the first occurrence only when the requirement tells you why that row wins.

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

# Compare the first and last measurements for one run.
first = pd.DataFrame({"run": ["r5"], "volts": [14]})
last = pd.DataFrame({"run": ["r5"], "volts": [11]})

# Name each voltage by the time it was measured.
pair = first.merge(last, on="run", suffixes=("_start", "_end"))

# Use the suffixes to subtract the earlier reading.
change = pair["volts_end"] - pair["volts_start"]

print(pair)
print(change.tolist())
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
Use `validate="many_to_one"` and `indicator=True` together in that
left join. Summit and Ridge each occur once in the
roster, so validation passes. **Coverage** asks whether every run
found a roster row. Inspect `_merge`. The `left_only` row for Mesa
reveals the gap even though three runs went in and three rows came out.
The [pandas merge contract](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.merge.html)
lists the distinct guarantees of `validate` and `indicator`.

(which-airport-supplies-the-state)=
## Choose the lookup key for each row

A unique match can still answer the wrong question. When a row
contains two airport codes, decide which one should supply the state
before you join it to a directory. Keep every event, including one
whose airport is missing from the directory.

The Colorado Springs (COS) desk wants trips involving Texas. Looking
up COS always gives Colorado. Looking up only the destination misses
inbound trips. Which airport matters in both directions?

| Local airport | Direction | Route | Airport to look up |
|---|---|---|---|
| COS | Departure | COS → Dallas | Dallas |
| COS | Arrival | Dallas → COS | Dallas |

In HW5, `data/airports.csv` is a **lookup** that translates keys into
attributes. Many events can share an airport, but an airport ID should
identify just one directory row. That is a **many-to-one** relationship.

| Field | Question | What can repeat? |
| --- | --- | --- |
| `row_id` | Which event am I tracking? | Each arrival or departure needs its own ID. |
| `OtherAirportID` | Which airport is at the far end? | Ten events may share an airport ID. Repeating it in the directory makes the label ambiguous. |

<figure class="lesson-flow">
<figcaption>Follow a Dallas arrival at COS</figcaption>
<ol>
<li><strong>Event</strong><span>The far end is the origin, Dallas.</span></li>
<li><strong>Lookup</strong><span>The directory supplies Texas.</span></li>
<li><strong>Hourly report</strong><span>This event can now count toward Texas trips.</span></li>
</ol>
</figure>

**Why look up the state first?** In {ref}`Lesson 20 on grouping <l20-review-aggregation>`,
one hourly total combined several events. Two flights in that hour can
serve different states. The total alone loses that distinction.

### Count matches before combining tables

For a small test of the airport directory, use `key` for the
other airport’s ID. Events A and B share key `"1"`. The directory
lists two states for that key and has no entry for C’s key `"9"`.
A left merge keeps every row from the first table, filling a missing match
with a missing value. It produces a separate row for **each** match.
Predict the ordered event IDs before running it.

```{code-cell} python
import pandas as pd

# Keep event IDs so repeated matches are visible.
board = pd.DataFrame({
    "event": ["A", "B", "C"],
    "key": ["1", "1", "9"],
})

# One lookup key appears with two different states.
lookup = pd.DataFrame({
    "key": ["1", "1"],
    "state": ["TX", "CO"],
})

# Retain every event and record how each row matched.
joined = board.merge(lookup, how="left", on="key", indicator=True)

# Check both event identity and the source of each row.
print(joined["event"].tolist())
print(joined["_merge"].tolist())
```

Expected output

```text
['A', 'A', 'B', 'B', 'C']
['both', 'both', 'both', 'both', 'left_only']
```

**Change only the lookup keys** from `["1", "1"]` to `["1", "2"]`.
Predict the new length before rerunning.

| Key list | Matched pairs (`both`) | Unmatched (`left_only`) | Output IDs |
| --- | --- | --- | --- |
| `["1", "1"]` | A twice, B twice | C | A, A, B, B, C |
| `["1", "2"]` | A once, B once | C | A, B, C |

With the corrected keys, both A and B match Texas. Event C has no
match, yet the left join keeps it. That gives **two matches and three
rows**. The directory’s Colorado entry has no event, so it adds no row.

<p class="l01-practice"><strong>Try P21.1</strong> · In <code>practice/lesson21.md</code>, predict how many pairs a repeated key will make.</p>

(a-blank-state-can-mean-two-things)=
### Distinguish missing attributes from unmatched keys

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

In the same cell, keep the board keys `["1", "1", "9"]`. Set the
lookup keys to `["1", "1"]` so A and B each have two matches again.
Change `how="left"` to `how="inner"`. C disappears. The ID list is
`['A', 'A', 'B', 'B']`. Four rows for three events reveal the
problem immediately.

Now change B’s key to `"2"` in `board`. Add a third row to `lookup`
by appending `"2"` to the key list and `"CO"` to the state list.
Predict the length of the inner join and which event IDs it contains.

<figure class="lesson-flow">
<figcaption>Can three input rows and three output rows hide an error?</figcaption>
<ol>
<li><strong>Board keys</strong><span>A → 1, B → 2, C → 9. These keys are strings.</span></li>
<li><strong>Directory matches</strong><span>Two for 1, one for 2, none for 9.</span></li>
<li><strong>Inner join</strong><span>A, A, B. The extra A hides the missing C.</span></li>
</ol>
</figure>

A still has two matches, B now has one and C still has none. The
length looks right. Compare event IDs with the input and stop before
reporting totals if an event repeats or disappears.

For the original board with keys `"1"` and `"9"`, suppose a corrected
directory now contains one row for each key. When a replacement
arrives, check uniqueness again and compare the two versions.

| Change in the directory | Effect on a board using keys 1 and 9 |
|---|---|
| The label for 1 changes | Each event using 1 receives the new label. |
| The entry for 9 disappears | Events using 9 lose their match. |
| A new key 8 appears | No event currently uses 8, so the board is unchanged. |

Repeating an unused key such as `"8"` would leave this board unchanged
in an unchecked merge. `validate="many_to_one"` would stop the merge
because it checks the entire directory. A later event could use `"8"`.

Compare the directories by airport ID first. If ID `"1"` appears
in both versions, you can compare the two state labels and see
whether events A and B need updating. If `"9"` disappears, event C
has lost its lookup. There is no new state label to compare.

<p class="l01-practice"><strong>Try P21.3</strong> · In <code>practice/lesson21.md</code>, compare the two lookup versions and explain which events change.</p>

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| More rows than expected | A key matches several rows in the other table. | Count each side’s rows for one repeated key. Compare the number of pairs with the intended relationship. |
| Too few matches | The tables store the key differently or the merge used an extra shared column. | Check `on=` and both key types. Use `repr` on a missed key to expose spaces. |
| A field is missing after a left join | The key has no partner or the matching record lacks that field. | Merge with `indicator=True`. Compare `left_only` with `both` for the affected rows. |
| Distinct keys disappear after cleaning | Trimming spaces made two codes identical. | Compare the original spellings for each repeated cleaned key. |
| Unexpected row order | The join type or a sort changed the sequence. | Keep the original row IDs. Compare their order before and after the merge. |

## Assignments and submission

(l21-checkpoint)=
### PEX2 checkpoint at the start of class

Show the pushed commit for Tasks 1–2. Point to the lines that build
your index and the lines that use it. If the desk adds 500 radios,
what work changes when someone asks for cameras?

From the PEX2 folder, run your own tests, then the supplied examples
for each task. Point to the rule each of your assertions checks.

```sh
python check.py --student-tests --task 1
python check.py --task 1
python check.py --student-tests --task 2
python check.py --task 2
```

Use `test_catalog` to explain which mistake a lookup could make.
Then show the two calls in `test_resource` that distinguish an overlap
from an exact handoff. Your `scheduler.py` can still be empty.

**After the checkpoint** · Switch to HW5 and {ref}`start the lesson <l21-start>`.

(hw5-after-the-checkpoint)=
### HW5 after practice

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

**PEX2 target** · Aim to finish both parts of Task 3 by Lesson 22.
Before you write `by_finish`, record which teams you expect to get
equipment under each policy in Question 3 of `DESIGN.md`. Then implement
the method and use `test_priority` to check your earliest-finish prediction.

**Optional replay** · After running your priority test, try `python replay.py`
from the PEX2 root. No submission is added.

Send-offs and pickups create camera requests. Compare **one request**
across the two policies. The total can hide a gain for one team and a
loss for another.

**HW5 and PEX2 are due in separate repositories before class at
Lesson 23**, which begins with Check 5.

**Next lesson** · [Data quality and validation](lesson22.ipynb) asks which values you can
correct, which you should flag and which should stop the report.

(l21-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-21">
<summary><strong>Which calibration was in effect?</strong><span>Optional · Ungraded · 4 min</span></summary>

Summit checks its antenna three times. Each check produces a new
**calibration**, a setting that corrects the measurements. A contact
starts at minute 7. The check at minute 8 is closer than the one at
minute 2. Could the station have used it yet?

| Minutes since the shift began | 2 | 8 | 18 |
|---|---:|---:|---:|
| Calibration issued | A | B | C |

An exact join would miss minute 7. A **backward time join** looks for
the latest check **at or before** the contact. A **tolerance** sets
the maximum age you will accept. Here a setting exactly five minutes
old still counts.

**Move the contact** from 7 to 8. Then leave it at 8 and reduce the
maximum age to zero. Which setting still qualifies? The blue point
marks the contact. A filled circle on the lower line marks a match.
The time window extends **back** from the contact.

<div class="algorithm-trace" data-trace="calibration" role="group" aria-label="Match a contact to an earlier antenna calibration">
<p>At minute 7, A is five minutes old. B is still in the future. At minute 8, B is exactly on time and works even with a maximum age of zero.</p>
</div>

**Try the same rule in pandas.** `pd.merge_asof` finds one check for
each contact, if a check qualifies. Both tables must be sorted by
`minute` from earliest to latest, as they are here. With
`direction="backward"`, pandas starts at the contact time and looks
back for the latest check. With `tolerance=5`, a check more than five
minutes old is too old to use.

```{code-cell} python
import pandas as pd

# List contact times and calibration times in ascending order.
contacts = pd.DataFrame({"minute": [7, 8, 24]})

checks = pd.DataFrame({
    "minute": [2, 8, 18],
    "setting": ["A", "B", "C"],
})

# A later calibration cannot apply to an earlier contact.
matched = pd.merge_asof(
    contacts, checks,
    on="minute",
    direction="backward",
    tolerance=5,
)

# Label any gaps where no calibration met the time rule.
print(matched["setting"].fillna("no match").tolist())
```

Expected output

```text
['A', 'B', 'no match']
```

At minute 7 the latest available check was A at minute 2. Its age
is exactly five minutes, so it qualifies. At minute 8 the station
can use B immediately. At minute 24, C is six minutes old. The row
stays in the result with a missing setting, which `fillna` displays
as `"no match"`.

**Try it.** Change `tolerance` to `0` in the cell. Predict all three
results, then check each minute in the diagram.

<details class="beyond-answer">
<summary>Check your prediction</summary>

`['no match', 'B', 'no match']`. Only minute 8 coincides with a check.
A zero tolerance requires an exact time match. With a tolerance of 6,
the last contact would receive C.

</details>

[pandas · merge_asof](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.merge_asof.html)

</details>
