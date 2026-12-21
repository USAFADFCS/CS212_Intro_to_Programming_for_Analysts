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

# Lesson 20 · Transforming and aggregating with pandas

:::{admonition} Lesson objectives
:class: learning-objectives

1. Transform DataFrame columns using appropriate pandas operations.
2. Group and aggregate data to produce meaningful summaries.
3. Apply summary operations to numeric and categorical data.
4. Analyze multi-step transformations to determine intermediate and final results.
5. Refactor repetitive DataFrame operations into clearer, reusable code.
:::

(setup-20)=
## Install ipykernel

The VS Code Jupyter extension opens notebooks. A **kernel** is the
process that runs the Python code in their cells. The `ipykernel`
package lets your Python environment serve as that kernel.

Use your Lesson 17 environment with pandas. If you created a fresh environment for
HW5, run `python -m pip install numpy==2.4.6 pandas==2.2.3` there first.

In a new VS Code terminal with that interpreter selected, run these commands once.

```sh
python -m pip install ipykernel==7.4.0
python -c "import sys, ipykernel, pandas; print(sys.executable)"
```

In HW5's `practice/lesson20.ipynb`, choose **Select Kernel** and match
the path printed above. See {ref}`notebook setup <local-kernel-setup>`
if the environment is missing from the list. The browser's
{ref}`Live Code <browser-live>` cells run separately from this kernel.
If pandas prints a PyArrow warning in the browser, look below it for
the result.

## Vocabulary and pandas syntax

| Term | Meaning | Example |
|---|---|---|
| **Notebook** | A saved sequence of code and text cells | A table of production runs, a calculation and a note interpreting it |
| **Kernel** | The running process that holds your Python objects | A DataFrame created in one cell is available to the next cell you run. |
| **Derived column** | A new measurement calculated from existing data | Usable parts equal parts built minus parts scrapped. |
| **Group key** | One or more values that decide which rows belong together | Group production runs by machine name. |
| **Aggregation** | A calculation that reduces multiple observations to a summary | A single total for all runs at a station |
| **Transformation** | A calculation that produces a value at each original row | Label each package with the heaviest weight on its rack. |
| **Denominator** | The quantity a fraction uses as its reference | Total parts built when calculating the fraction that passed inspection |

### Reading a pandas expression

Read a **method chain** from left to right. Each operation acts on the
object the previous step returned. For example, `runs.groupby("station")`
returns a `GroupBy` object that remembers which runs belong together.
You still need to choose the measurements and what to do with them.

| Syntax | How to read it |
|---|---|
| `report = runs.copy()` | Start a separate table for adding or changing columns. |
| `report["usable"] = counts` | Add or replace a column. A Series supplies values by row label. |
| `report.loc[mask, "recheck"] = True` | Update one column on the rows selected by a Boolean mask. |
| `runs.groupby("station")` | Treat all rows with the same station as a group. |
| `.agg(accepted=("usable", "sum"))` | Name an output column and specify which values to add within each group. |
| `.transform("max")` | Put the group maximum at each member's original row label. |
| `sizes.value_counts()` | Count how often each observed category appears. Missing entries are excluded by default. |
| `report.sort_values("station")` | Return the rows in order by station, retaining their labels. |
| `report.reset_index(drop=True)` | Assign consecutive row labels starting at zero and discard the old labels. |

### Choosing a result shape

A workshop records one row per production run. The DataFrame `runs`
has three rows, two for the Mill and one for the Lathe. The `station`
column names the machine and `usable` counts the parts that passed
inspection. A report can show one total for the workshop, one per
station or a station total beside each run.

| Expression | Meaning of one result | Number of results |
|---|---|---:|
| `runs["usable"].sum()` | The entire workshop | 1 |
| `runs.groupby("station")["usable"].sum()` | A station | 2 |
| `runs.groupby("station")["usable"].transform("sum")` | A run, labeled with its station total | 3 |

Start by completing the phrase **one result per …**. One result per
station calls for an aggregation. One result per run that depends on
other runs at the same station calls for a group transformation.

<div class="syntax-strip" role="group" aria-label="First use station to form groups, then select the usable parts column, then add the counts within each group.">
<code>runs.<span class="syntax-iterate">groupby("station")</span><span class="syntax-select">["usable"]</span>.<span class="syntax-result">sum()</span></code>
<div class="syntax-key"><span class="syntax-iterate">Which rows belong together</span><span class="syntax-select">Which values to use</span><span class="syntax-result">What to calculate</span></div>
</div>

The brackets select a column within the groups. The last call does
the arithmetic. To total two columns, use `[["built", "usable"]]`.
The inner brackets make a Python list of names. The outer brackets
pass that list to pandas to select both columns.

## Notebook cells and the state of a program

A notebook saves cells in page order. The kernel stores the values
created by the cells you actually run, in **execution order**. Running
a cell near the bottom first can leave it without the inputs defined
above it. **Shift+Enter** runs the current cell and selects the next
one. A final expression displays its value, so putting a DataFrame on
the last line displays a table.

For the first Mill run, the machine built 20 parts and scrapped 2.
Try these statements as two cells in a scratch notebook.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} First cell · Create the inputs
:class-card: comparison-card

```python
built = 20
scrap = 2
```

Run this cell to bind the two names.
:::
:::{grid-item-card} Second cell · Use the inputs
:class-card: comparison-card

```python
usable = built - scrap
usable
```

Running this cell displays `18`.
:::
::::

Change `scrap = 2` to `scrap = 5` in the first cell. Follow the actions
in the table **in order**. Before each action, predict the value of
`scrap` in memory and the number displayed under the second cell.

| Action after the edit | `scrap` in memory | Result visible under the second cell |
|---|---:|---:|
| Save the file | 2 | 18 |
| Run only the second cell | 2 | 18 |
| Run only the first cell | 5 | 18 |
| Run the second cell again | 5 | 15 |

Saving changes the text on disk. Running the first cell assigns the
new value to `scrap`, but `usable` still holds the earlier result, 18.
The second cell has to run again to subtract 5 from 20. The same rule
applies to functions. After editing a function, run the cell that
defines it and then the cells that call it.

**Restart the kernel** to clear the old names. Run only the second
cell. It now raises `NameError` at `built` because a fresh kernel has
never executed the first assignment. Select **Run All** to recreate
the names in page order. The second cell displays `15`. A saved
output can still show a result from an earlier run, so check the
notebook this way before relying on it. The HW5 checker also runs
the saved code in a fresh process.

[VS Code · Jupyter notebooks](https://code.visualstudio.com/docs/datascience/jupyter-notebooks)

## Derive a value for each row

### Align measurements by label

A workshop records a run ID, the station that produced the parts and
two counts. For run `r4`, 20 built minus 2 scrapped leaves 18 usable.

| Run ID | Station | Built | Scrapped | Usable |
|---|---|---:|---:|---:|
| r4 | Mill | 20 | 2 | 18 |
| r5 | Mill | 80 | 4 | 76 |
| r6 | Lathe | 10 | 1 | 9 |

When two Series have unique indexes, pandas pairs values by their
**index labels** during subtraction. Assigning that Series to a column
also aligns it with the target frame. A missing partner can introduce
a missing value even when both original columns contain numbers.

The slice `[::-1]` takes all the entries with a step of −1, starting
at the end. A reversed Series carries its labels along. Calling
`.tolist()` keeps the values in that order and discards the labels.

:::{admonition} Browser experiment A · Reverse one Series
:class: experiment

Trace the first scrap count on line 5 back to its run ID. Compare
the result for `r4` with and without `[::-1]`. Then replace line 5
with `scrap = runs["scrap"][::-1].tolist()` and predict the effect
of losing the labels.
:::

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({"built": [20, 80, 10], "scrap": [2, 4, 1]},
                    index=["r4", "r5", "r6"])
scrap = runs["scrap"][::-1]
runs["usable"] = runs["built"] - scrap
print(runs)
```

Reversing the Series moves 1 to the front, still labeled `r6`.
Line 6 pairs the 20 parts built at `r4` with the 2 scrapped at `r4`
wherever that 2 appears in the Series. Removing `[::-1]` leaves
all three answers unchanged.

The list `[1, 4, 2]` has no run IDs. Pandas now subtracts by position,
so the first row gets the scrap count from `r6`. The total stays 103
because the same three scrap counts are subtracted exactly once.
Checking only the total would miss the two incorrect rows.

| Run | By label | By position after reversal |
|---|---:|---:|
| r4 | 20 − 2 = 18 | 20 − 1 = 19 |
| r5 | 80 − 4 = 76 | 80 − 4 = 76 |
| r6 | 10 − 1 = 9 | 10 − 2 = 8 |
| **Total** | **103** | **103** |

When the original measurements must stay available for comparison,
create a separate result. Restore the labeled Series on line 5 of
experiment A. Replace lines 6 and 7 with the code below and rerun the
whole example to start with the original two columns.

```python
report = runs.copy()
report["usable"] = report["built"] - scrap
print(runs.columns.tolist())    # ['built', 'scrap']
print(report.columns.tolist())  # ['built', 'scrap', 'usable']
```

### Change selected rows in one assignment

Suppose the workshop labels a run for a second inspection whenever
more than two parts were scrapped. Start with the `report` from
the preceding example. Predict the IDs that will receive `True`.

```python
report["recheck"] = False
many = report["scrap"] > 2
report.loc[many, "recheck"] = True
print(report["recheck"].to_dict())
```

Line 1 gives the same initial value to every row. Line 2 produces one
flag per row. On the left of `=`, `.loc` tells pandas **where to write**.
Only `r5` has more than two scrapped parts, so the result is
`{'r4': False, 'r5': True, 'r6': False}`. Changing `>` to `>=` also
flags `r4`. The original `runs` still has only its two input columns.

For this Boolean rule, `report["recheck"] = many` gives the same flags.
If a supervisor has already marked some runs for review, skip line 1
and use line 3 to flag the additional runs. Any existing decisions
outside the selection survive. Keep both selectors in a single
`.loc` operation. Writing `report[many]["recheck"] = True` can update
a temporary table and leave `report` unchanged.

[pandas · Selecting and assigning values](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/indexing.html)

<p class="l01-practice"><strong>Try P20.1</strong> · In <code>practice/lesson20.md</code>, calculate a signed margin for each game.</p>

### Keep a group statistic on each record

A row can also depend on other rows in its group. On a load sheet,
each package needs the maximum weight on its rack beside its own weight.
Use `groupby` to gather packages by rack and `transform` to return the
maximum to each package row. In `.transform("max")`, the string
`"max"` tells pandas which calculation to run on each group. Predict
how many rows receive rack a's maximum.

```{code-cell} python
import pandas as pd

d = pd.DataFrame({"rack": ["a", "a", "b"], "kg": [4, 9, 6]})
print(d.groupby("rack")["kg"].transform("max").tolist())
```

Expected output

```text
[9, 9, 6]
```

On line 4, grouping by `"rack"` places 4 and 9 together. Their maximum
is 9. Both original rows receive 9. Rack b has just one package.

| Operation on `d.groupby("rack")["kg"]` | Values | Index |
|---|---|---|
| `.max()` | `[9, 6]` | Rack names a, b |
| `.transform("max")` | `[9, 9, 6]` | Row labels 0, 1, 2 |

Try replacing `.transform("max")` with `.max()` and inspect the
index before calling `.tolist()`. Assigning the two rack-indexed
values directly to `d["peak"]` would leave all three rows missing.
None of the integer row labels matches a rack name.

Change the last rack label from `"b"` to `"a"`. A single maximum of 9
now describes the whole rack. The transformed list is `[9, 9, 9]`.
The number of groups changed, but the three packages still need three
results.

(l20-review-aggregation)=
## Summarize one group at a time

### Build a named aggregation

Return to the workshop table with a `station` column. This report
needs one row per station, so combine the Mill's two runs into one
row and keep one row for the Lathe. The `accepted` column totals the
usable parts for each station.

Read `accepted=("usable", "sum")` as a keyword argument to `.agg()`.
Pandas uses the keyword as the new column name. The tuple pairs an
input column with an operation. If you save the result as `report`,
read the totals with `report["accepted"]`.

<div class="syntax-strip" role="group" aria-label="Group by station, calculate the sum of usable values, name the result accepted.">
<code>runs.groupby(<span class="syntax-iterate">"station"</span>, as_index=False).agg(<span class="syntax-result">accepted</span>=(<span class="syntax-select">"usable"</span>, "sum"))</code>
<div class="syntax-key"><span class="syntax-iterate">group key</span><span class="syntax-result">output name</span><span class="syntax-select">input column</span></div>
</div>

With `as_index=False`, `station` remains a column. The default places
it in the result index.

| Station | Usable counts | `accepted` | Number of runs |
|---|---|---:|---:|
| Lathe | 9 | 9 | 1 |
| Mill | 18, 76 | 94 | 2 |

Pandas normally sorts these string group keys. Use `sort=False` in
`groupby` when first appearance should determine group order. If rows
with missing group keys matter, decide whether to retain them with
`dropna=False`. By default they disappear from the grouping.

### Count records, measurements or categories

Choose the operation before writing the aggregation. Suppose a group
has three readings, `[8, 8, None]`.

| Operation in `.agg` | Equivalent method on the grouped column | What it counts | Result |
|---|---|---|---:|
| `"size"` | `.size()` | All rows | 3 |
| `"count"` | `.count()` | Nonmissing readings | 2 |
| `"nunique"` | `.nunique()` | Distinct nonmissing readings | 1 |

The quotes matter. In `.agg`, the string names an operation for pandas
to apply. In `.count()`, the parentheses call the method directly.

:::{admonition} Browser experiment B · Count runs or readings
:class: experiment

Suppose the inspector has yet to record the second Mill run's usable
count. Predict which column changes when you record `0` in place of
`None`. Then keep the zero and change the second Mill shift to `"PM"`.
:::

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({"station": ["Mill", "Mill", "Lathe"],
                     "shift": ["AM", "AM", "PM"], "usable": [18, None, 9]})
print(runs.groupby("station", as_index=False).agg(
    runs=("usable", "size"), recorded=("usable", "count"),
    shifts=("shift", "nunique")))
print(runs.groupby("station")["shift"].size().to_dict())
```

Lines 5–7 count different things. `size` counts every row, including
an incomplete inspection. `count` counts recorded measurements, so
zero counts as a reading. `nunique` counts distinct shift names,
so two inspections on the AM shift contribute just one shift.

Isolate the **two Mill rows**. Keep the first run fixed and change the
second. Follow the column named below each operation. For example, a
missing value in `usable` leaves the shift name available to count.

<div class="l04-map b2-lab" data-mill-counts role="group" aria-label="How the second Mill run affects three different counts">
<div class="l04-controls" hidden>
<div role="group" aria-label="Second Mill run"><span>Run 2</span><button type="button">Missing · AM</button><button type="button">0 · AM</button><button type="button">0 · PM</button><button type="button">Missing · PM</button></div>
</div>
<table aria-label="Source rows for the Mill group">
<thead><tr><th scope="col">Run</th><th scope="col">Station</th><th scope="col">Shift</th><th scope="col">Usable parts</th></tr></thead>
<tbody><tr><th scope="row">1</th><td>Mill</td><td>AM</td><td>18</td></tr>
<tr data-match="id"><th scope="row">2</th><td>Mill</td><td data-shift>AM</td><td data-reading>Missing</td></tr></tbody>
</table>
<div class="b2-stages">
<div><code>size</code><small>Rows in group</small><strong data-total>2</strong></div>
<div><code>count</code><small>Recorded usable values</small><strong data-total>1</strong></div>
<div><code>nunique</code><small>Distinct shifts</small><strong data-total>1</strong></div>
</div>
<div role="status" aria-live="polite">The second run has no recorded count. Both runs took place on the same shift.</div>
</div>

Changing the missing reading to zero raises `count` from 1 to 2.
Then changing the shift to PM raises `nunique` from 1 to 2.
With a missing reading on the PM shift, the three results are 2, 1
and 2. Every version still contains two Mill runs.

Line 8 produces `{'Lathe': 1, 'Mill': 2}`. The default grouped
index becomes the dictionary keys. A list would preserve the counts
but lose their association with stations.

### Look up a category that might be absent

A storeroom counts uniforms in stock by size. Predict whether asking
for `"XL"` adds an entry, raises an error or returns a value.

```{code-cell} python
import pandas as pd

sizes = pd.Series(["S", "M", "S", "L"])
print(sizes.value_counts().to_dict().get("XL", 0))
```

Expected output

```text
0
```

On line 4, `value_counts()` creates a Series with the observed sizes
as labels. The dictionary holds `{'S': 2, 'M': 1, 'L': 1}`.
The call `.get("XL", 0)` supplies a fallback for a
missing key without adding the key.

With `.get("S", 0)`, the stored count of 2 wins over the fallback.
For an absent size, choose the fallback to match the evidence. In a
complete inventory, zero means no XL uniforms are in stock. If a shipment
still needs counting, `.get("XL", None)` leaves the count unknown.

[Learning Data Science §6.2 · Aggregation](https://learningds.org/ch/06/pandas_aggregating.html) ·
[pandas · Grouping, aggregation and transformation](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/groupby.html)

<p class="l01-practice"><strong>Try P20.2</strong> · In <code>practice/lesson20.md</code>, count outcomes across a season.</p>

## Choose the denominator before averaging

### Compare run averages with the overall pass rate

Return to the complete workshop data. The Mill produced 18 usable
parts out of 20, then 76 out of 80. If
every run gets equal weight, a part from the smaller run contributes
more to the result. Compute the two rates before choosing which to report.

```python
import pandas as pd

usable = pd.Series([18, 76])
built = pd.Series([20, 80])
```

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Average the two run rates
:class-card: comparison-card

```python
rates = usable / built
rates.mean()
```

(90% + 95%) ÷ 2 = **92.5%**. Each run contributes half of the
average, even though the second run produced four times as many parts.
:::
:::{grid-item-card} Combine the parts first
:class-card: comparison-card

```python
usable.sum() / built.sum()
```

94 ÷ 100 = **94%**. Each part has the same weight. The larger run
accounts for 80 of the 100 parts, so the result is closer to 95%.
:::
::::

As a check, change the second run to 19 usable parts out of 20 by
changing both Series. The two rates stay at 90% and 95%. The combined
rate becomes 37 ÷ 40 = 92.5%. The two calculations now agree because
both runs contain the same number of parts.

For a station with zero production, there are no parts on which to
estimate a fraction. Decide whether to leave that rate missing or
flag the station for review. A rate of zero would mean something
different. It would say that parts were built and none passed.

### Reuse a calculation for different keys

The function below uses two lists for different jobs. In `groupby(key)`,
a list like `["station", "shift"]` means rows belong together only when
**both** labels agree. In `[["built", "usable"]]`, the list selects the
two measurements to add within each group.

:::{admonition} Browser experiment C · Change the group key
:class: experiment

The data below contain complete counts and every group has a positive
total built. Identify the rows contributing to the Mill rate. Change the last
argument to `"shift"` and trace the two runs contributing to AM.
Use `["station", "shift"]` to group by the pair.
:::

```{code-cell} python
import pandas as pd

def yield_by(frame, key):
    totals = frame.groupby(key)[["built", "usable"]].sum()
    return totals["usable"] / totals["built"]

runs = pd.DataFrame({"station": ["Mill", "Mill", "Lathe"],
                     "shift": ["AM", "PM", "AM"],
                     "built": [20, 80, 10], "usable": [18, 76, 9]})
print(yield_by(runs, "station"))
```

Line 4 groups and sums the two count columns together. Line 5 divides
the paired totals in the same groups. Only the caller chooses the key,
so a change to the rate calculation belongs in one function.

| Grouping | First result to check | Numerator | Denominator | Rate |
|---|---|---:|---:|---:|
| Station | Mill | 18 + 76 | 20 + 80 | 94% |
| Shift | AM | 18 + 9 | 20 + 10 | 90% |
| Shift | PM | 76 | 80 | 95% |
| Station and shift | Mill, AM | 18 | 20 | 90% |

Insert `print(totals)` just before the return. Grouping by station
shows 100 built at the Mill but loses the split between the 20 built
in the morning and the 80 built in the afternoon. Grouping by station
and shift preserves those counts here because each pair occurs once.
If the Mill had two morning runs, they would still combine. Keep the
original table to inspect individual runs.

### Make a tie rule explicit

Once a summary has one row per group, the report still needs an
ordering rule. Here, `n` counts observations for each name. Rank the
names by decreasing count, then alphabetically within a tie. Predict
which of the two rows with count 7 comes first.

```{code-cell} python
import pandas as pd

d = pd.DataFrame({"name": ["Z", "A", "Q"], "n": [7, 7, 3]})
ordered = d.sort_values(["n", "name"], ascending=[False, True])
print(ordered["name"].tolist())
```

Expected output

```text
['A', 'Z', 'Q']
```

On line 4, `False` applies to `"n"` and `True` applies to `"name"`.
The second key decides between A and Z. Try `ascending=[False, False]`
to get `['Z', 'A', 'Q']`. Only the tie changes. Q still has the smallest
count, so it stays last.

Sorting changes the order while retaining the original row labels.
Print `ordered.index.tolist()` for the original example to see
`[1, 0, 2]`. If a caller expects labels starting at zero in the new
order, use `ordered.reset_index(drop=True)`. The argument `drop=True`
prevents the old row labels from becoming a new column.

[pandas · Sorting by one or more columns](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.sort_values.html)

<p class="l01-practice"><strong>Try P20.3</strong> · In <code>practice/lesson20.md</code>, compare team totals by venue.</p>

### Give the caller enough information to combine groups

A lab reports 9 successes in 10 trials on Monday and 1 in 2 on Tuesday.
The unweighted mean of the daily rates is 70%. The fraction of trials
that succeeded is 10 out of 12, about 83%. Neither arithmetic step is
wrong. The first gives each **day** equal weight, the second each **trial**.

If a weekly report needs both, a helper that returns just the daily
percentages has discarded the denominators. Returning the counts with
each group lets the caller decide which comparison it needs. This is
one reason to decide what a row represents before choosing the columns
in a [grouped summary](https://learningds.org/ch/06/pandas_aggregating.html).

## Troubleshooting

| Symptom | Inspect | Next step |
|---|---|---|
| A notebook works until restart | Where each name was last assigned | Run all cells in page order starting from a fresh kernel. |
| New column contains unexpected missing values | The indexes on both sides of the assignment | Decide which labels should match before reordering or discarding them. |
| A group label has disappeared | The result index and the source's missing keys | Keep the key as a column or decide how to group missing keys. |
| A count is lower than the row count | Missing measurements or repeated categories | Check which of `size`, `count` and `nunique` answers the question. |
| A total seems right but individual rows look wrong | Two rows whose order changed | Compare by the original run ID. |

## Assignments and submission

| Work in HW5 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson20.md` and `practice/lesson20.ipynb` | `python check.py --practice 20` |
| Homework | `lesson20.md` and `lesson20.py` | `python check.py --lesson 20` |

**HW5 is due before Lesson 23.**

[Lesson 21](lesson21.ipynb) covers matching records across tables
and includes the **PEX2 checkpoint**.
