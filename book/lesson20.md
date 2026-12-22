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

<div class="l01-plan">
<ol class="l01-blocks" role="list" aria-label="Course overview">
<li><span>Block 1</span> Programming foundations <small>Lessons 1–10</small></li>
<li><span>Block 2</span> Software development <small>Lessons 11–19</small></li>
<li aria-current="step"><span>Block 3</span> Programming with data <small>Lessons 20–29</small></li>
<li><span>Block 4</span> Analytical applications <small>Lessons 30–38</small></li>
<li><span>Block 5</span> Final project <small>Lessons 39–41</small></li>
</ol>
</div>

:::{admonition} Lesson objectives
:class: learning-objectives

1. Transform DataFrame columns using appropriate pandas operations.
2. Group and aggregate data to produce meaningful summaries.
3. Apply summary operations to numeric and categorical data.
4. Analyze multi-step transformations to determine intermediate and final results.
5. Refactor repetitive DataFrame operations into clearer, reusable code.
:::

## Vocabulary and pandas syntax

| Term | Meaning | Example |
|---|---|---|
| **Notebook** | A file with editable cells of code and explanatory text | One cell creates a table. Another displays two rows. |
| **Kernel** | The process that runs code and remembers Python objects | A variable exists after you run the cell that assigns it. |
| **DataFrame** | A table with labeled rows and columns | Three rows and two data columns give a shape of `(3, 2)`. |
| **Index** | The labels that identify rows | Row `"b"` keeps its label when you sort the table. |
| **Series** | A sequence of values with an index | A single column selected by name keeps the row labels. |
| **Derived column** | A column calculated from existing values | Subtract a fee from each total. |
| **Group key** | The field or fields that decide which rows belong together | Group by date to collect all observations from the same day. |
| **Aggregate** | Reduce a set of values to a summary | A daily sum gives one result per date. |
| **Transform** | Return one result for each input row | Attach the daily sum to each observation from that day. |
| **Denominator** | The quantity you divide by to express a fraction | For a fraction of trials, divide the number of successes by the number of trials. |

### Keywords, functions and methods

Read `pd` as the name assigned by `import pandas as pd`. In this
reference, `frame` is a DataFrame with a text column called `group`
and a numeric column called `value`. The filename `"data.csv"` stands
for the file you want to open. A **method** takes parentheses,
as in `frame.head()`. An **attribute** such as `frame.shape` gives
you a value directly.

| Expression | How to read it |
|---|---|
| `pd.read_csv("data.csv", index_col="id")` | Read a CSV and use the `id` field as row labels. |
| `frame.shape`, `frame.columns`, `frame.dtypes` | Inspect dimensions, column names and data types. |
| `frame.head(2)`, `frame.tail(2)`, `frame.sample(2)` | Preview the first two, last two or two randomly chosen rows. |
| `frame.info()` | Print the structure of the table and the counts of nonmissing entries for a small table. |
| `frame.describe()` | Return summary statistics for the numeric columns. |
| `frame["group"].value_counts()` | Count the occurrences of each recorded label. |
| `frame.copy()` | Make a separate table before changing values. |
| `frame["group"].map({"A": 1, "B": 2})` | Look up a replacement for each label and keep the index. |
| `frame.loc[frame["value"] > 0, "group"]` | Select the group labels on rows with positive values. |
| `frame.sort_values("value")` | Return the rows in increasing order of value. |
| `frame.reset_index(drop=True)` | Replace the old index with row numbers starting at zero. |

For the next four entries, `grouped = frame.groupby("group")["value"]`
collects the values by group label. The method you call on `grouped`
determines what pandas calculates.

| Expression | What you get |
|---|---|
| `grouped.size()` | Number of rows in each group |
| `grouped.count()`, `grouped.nunique()` | Number of recorded values or distinct recorded values in each group |
| `grouped.aggregate("sum")` or `grouped.agg("sum")` | One sum for each group |
| `grouped.transform("sum")` | A sum beside each original row, using that row’s group |

(setup-20)=
## Install ipykernel

Accept the Classroom50 invitation, clone HW5 and open its folder
in VS Code. Install Microsoft’s **Jupyter** extension if it is missing.
The extension displays the notebook. The Python package `ipykernel`
lets your selected environment run the code. With the extension in
place, you can run notebooks in VS Code without installing the full
`jupyter` package. Choose the same environment for the terminal and
notebook so both can import the packages you install.

Use your {ref}`Lesson 17 environment with pandas <setup-17>`. If you created a fresh environment for
HW5, run `python -m pip install numpy==2.4.6 pandas==2.2.3` there first.

In a new VS Code terminal with that interpreter selected, run these commands once.

```sh
python -m pip install ipykernel==7.4.0
python -c "import sys, ipykernel, pandas; print(sys.executable)"
```

The second command imports both packages and prints the path to the
Python interpreter that found them. In HW5’s `practice/lesson20.ipynb`,
choose **Select Kernel** and match that path. See {ref}`notebook setup <local-kernel-setup>`
if the environment is missing from the list. The browser's
{ref}`Live Code <browser-live>` cells run separately from this kernel.

(l20-notebook-cells-and-the-state-of-a-program)=
## Notebook cells and the state of a program

A notebook saves cells in page order. The kernel stores the values
created by the cells you actually run, in **execution order**. Running
a cell near the bottom first can leave it without the inputs defined
above it. **Shift+Enter** runs the current cell and selects the next
one. A final expression displays its value, so putting a DataFrame on
the last line displays a table.

Use a scratch notebook to track a single subtraction. Enter these
two cells, then run the first and the second in that order.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} First cell · Create the inputs
:class-card: comparison-card

```python
total = 20
excluded = 2
```

Run this cell to bind the two names.
:::
:::{grid-item-card} Second cell · Use the inputs
:class-card: comparison-card

```python
remaining = total - excluded
remaining
```

Output

```text
18
```
:::
::::

Change `excluded = 2` to `excluded = 5` in the first cell. Follow the actions
in the table **in order**. Before each action, predict the value of
`excluded` in memory and the number displayed under the second cell.

| Action after the edit | `excluded` in memory | Result visible under the second cell |
|---|---:|---:|
| Save the file | 2 | 18 |
| Run only the second cell | 2 | 18 |
| Run only the first cell | 5 | 18 |
| Run the second cell again | 5 | 15 |

Saving changes the text on disk. Running the first cell assigns the
new value to `excluded`, but `remaining` still holds the earlier result, 18.
The second cell has to run again to subtract 5 from 20. The same rule
applies to functions. After editing a function, run the cell that
defines it and then the cells that call it.

**Restart the kernel** to clear the old names. Run only the second
cell. It now raises `NameError` at `total` because a fresh kernel has
never executed the first assignment. Select **Run All** to recreate
the names in page order. The second cell displays `15`. A saved
output can still show a result from an earlier run, so check the
notebook this way before relying on it. The HW5 checker also runs
the saved code in a fresh process.

[VS Code · Jupyter notebooks](https://code.visualstudio.com/docs/datascience/jupyter-notebooks)

## Read a file and inspect the table

Before calculating a result, identify **what one row represents**,
**what labels that row** and **which columns contain measurements**.
The index matters because pandas uses those labels to match values
when you combine columns.

### Read a DataFrame expression

Start with a table of three labeled rows. The dictionary keys name
the columns. The list after `index=` gives the row labels. Selecting
one column with `frame["value"]` gives a Series. Adding 1 to that
Series increases each entry. Assigning the result to a new column
keeps each answer on the row with the matching label.

```{code-cell} python
import pandas as pd

frame = pd.DataFrame({
    "group": ["A", "A", "B"],
    "value": [2, 5, 8],
}, index=["a", "b", "c"])

frame["next"] = frame["value"] + 1
print(frame)
```

Expected output

```text
  group  value  next
a     A      2     3
b     A      5     6
c     B      8     9
```

Row `"b"` has value 5, so its new entry is 6. Two rows share group
`"A"`, but their index labels `"a"` and `"b"` identify different
observations. The calculation still gives one answer per row.
If the first import in Live Code shows a PyArrow warning, look below
it for the result.

{ref}`Lesson 17 on reading a CSV <l17-read-a-table-from-csv>` showed
another way to create a DataFrame. In `pd.read_csv("data.csv", index_col="id")`,
the header supplies the column names. The **keyword argument**
`index_col="id"` tells pandas to use the `id` field for row labels.
The remaining fields become data columns. Use the filename and ID
field from the file you are reading.

(l20-contact-log)=
### Read the satellite contact log

Your cadet team is preparing a shift handover in a simulated Air
Force satellite exercise. Two fictional ground stations, Summit and
Mesa, receive **telemetry** from a satellite. Each **packet** is one
message carrying measurements such as battery voltage. A **run** is
one period of contact between the satellite and a station.

| `run` | `station` | `received` | `rejected` |
|---|---|---:|---:|
| r4 | Summit | 20 | 2 |
| r5 | Summit | 80 | 4 |
| r6 | Mesa | 10 | 1 |

Each row records one run. The station checks every packet, so
`received` **includes** the packets in `rejected`. The next shift
needs a total of usable packets for each station and a flag on any
run with more than two rejections.

Start with `r5`. Summit received 80 packets and rejected 4. That
leaves 76 usable packets, and the run needs review. Use those two
facts to check your code as you build the report.

{ref}`Live Code <browser-live>` already has `lesson20_runs.csv`. For
VS Code, open the file preview below and download the CSV into the
same folder as your scratch notebook.

<details><summary>Preview and download lesson20_runs.csv</summary>

<!-- sample: lesson20_runs.csv -->

</details>

### Inspect rows, labels and types

The file has four lines, including the header, and four fields on
each line. Predict `runs.shape` after `index_col="run"` turns the
run IDs into row labels. The first number counts rows and the second
counts data columns.

`head(n)` and `tail(n)` return up to `n` rows from either end.
`sample(n)` draws `n` random rows without replacement by default.
Set `random_state` to an integer to repeat the draw on the same input
in the same environment. In a chain such as `runs.tail(1).index.tolist()`,
`tail(1)` selects the last row, `.index` gets its label and `.tolist()`
returns the labels as a Python list.

```{code-cell} python
import pandas as pd

runs = pd.read_csv("lesson20_runs.csv", index_col="run")
print(runs.shape)
print(runs.head(2))
print("Last row", runs.tail(1).index.tolist())
print("Sample", runs.sample(2, random_state=1).index.tolist())
```

Output in Live Code

```text
(3, 3)
    station  received  rejected
run
r4   Summit        20         2
r5   Summit        80         4
Last row ['r6']
Sample ['r4', 'r6']
```

The header supplies the column names. The `run` field supplies
the index. That leaves **three rows and three data columns**.
The first two rows both belong to Summit. The last row, `r6`,
reveals Mesa. The sample happens to include one row from each
station. All three methods leave the original table in place.

Remove `index_col="run"` and rerun the cell. The shape becomes
`(3, 4)`. The run IDs now occupy a fourth data column, and the
index is `0, 1, 2`. The file still describes the same three contacts.

### Check column types and missing values

Use `info()` to check the structure of the **whole** table. A column
can look complete in the first two rows and still have a missing
value in the third. Compare each column’s **Non-Null Count** with
the number of rows. Then check the type shown under **Dtype**.

```{code-cell} python
import pandas as pd

runs = pd.read_csv("lesson20_runs.csv", index_col="run")
runs.info()
```

Output in Live Code

```text
<class 'pandas.core.frame.DataFrame'>
Index: 3 entries, r4 to r6
Data columns (total 3 columns):
 #   Column    Non-Null Count  Dtype
---  ------    --------------  -----
 0   station   3 non-null      object
 1   received  3 non-null      int64
 2   rejected  3 non-null      int64
dtypes: int64(2), object(1)
memory usage: 72.0+ bytes
```

All three columns have three recorded values. Here `object` holds
the station names and `int64` holds the whole-number counts. Your
computer may report a different memory usage. The row count,
column names and types are the checks that matter here.

`info()` **prints** the report and returns `None`. Writing
`runs = runs.info()` would replace the table with `None`. Reload the
CSV to recover it. To use the column types in your own code, read
`runs.dtypes`.

### Summarize numbers and categories

**How large were the counts?** With both numbers and text in this
table, `describe()` summarizes the numeric columns by default.
It **returns a DataFrame**, so you can save that result and inspect
it again. Predict the middle and largest values in `received` from
the three counts 20, 80 and 10.

```{code-cell} python
import pandas as pd

runs = pd.read_csv("lesson20_runs.csv", index_col="run")
stats = runs.describe()
print(stats)
```

Expected output

```text
        received  rejected
count   3.000000  3.000000
mean   36.666667  2.333333
std    37.859389  1.527525
min    10.000000  1.000000
25%    15.000000  1.500000
50%    20.000000  2.000000
75%    50.000000  3.000000
max    80.000000  4.000000
```

Read down the `received` column. The `count` is 3. Sorting the
three counts gives 10, 20, 80, so the median (`50%`) is 20.
The maximum (`max`) is 80. The summary omits the run IDs. To find
which contact recorded 80, look back at the input table.

`mean` is the arithmetic average and `std` is the sample standard
deviation, a measure of spread. The `25%` and `75%` rows mark the
lower and upper quartiles. They can fall between observed values.

**Which labels occur most often?** Select the text column before
calling `describe()` to summarize categories. For the count of
**each** label, use `value_counts()`. Both calls below act on the
same Series, `stations`.

```{code-cell} python
import pandas as pd

runs = pd.read_csv("lesson20_runs.csv", index_col="run")
stations = runs["station"]
print(stations.describe())
print()
print(stations.value_counts())
```

Expected output

```text
count          3
unique         2
top       Summit
freq           2
Name: station, dtype: object

station
Summit    2
Mesa      1
Name: count, dtype: int64
```

The first result has three recorded names (`count`), two distinct
names (`unique`) and a most frequent name (`top`) of Summit, which
occurs twice (`freq`). The second result gives the count for both
stations. The labels are now station names. Each number counts
runs at that station.

The three methods answer different questions. Use `info()` to check
the table's structure, `describe()` to summarize a column and
`value_counts()` to count occurrences of each label.

[pandas · info](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.info.html) ·
[pandas · describe](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.describe.html) ·
[pandas · sample](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.sample.html)

## Derive a value for each row

(l20-map)=
### Calculate a column or look up a label

In the scratch notebook, `total - excluded` subtracted two numbers.
Pandas can subtract two columns in one expression. With a DataFrame
named `runs`, `runs["received"] - runs["rejected"]` returns a Series
with one difference per run ID. Assign that Series to a new column
to keep the result alongside the inputs.

To derive a label instead, use `Series.map`. A dictionary supplies a
replacement for each input value. Both calculations return new Series.
Writing to a column changes its DataFrame, so start with `runs.copy()`
to preserve the input. Read `report[["usable", "code"]]` as selecting
a list of two columns from that copy.

Predict the row labeled `r5`. Summit received 80 packets and rejected
4. What usable count and station code should appear together?

```{code-cell} python
import pandas as pd

runs = pd.read_csv("lesson20_runs.csv", index_col="run")
report = runs.copy()
codes = {"Summit": "S", "Mesa": "M"}
report["usable"] = report["received"] - report["rejected"]
report["code"] = report["station"].map(codes)
print(report[["usable", "code"]])
print("Original columns", runs.columns.tolist())
```

Output in Live Code

```text
     usable code
run
r4       18    S
r5       76    S
r6        9    M
Original columns ['station', 'received', 'rejected']
```

For `r5`, subtracting 4 from 80 gives 76. Both Summit rows use the
same dictionary entry, `"Summit": "S"`. The final line lists the
columns of the original table. Only the copy has `usable` and `code`.

Remove `"Mesa": "M"` from `codes`. The final row now has a missing code (`NaN`) because
`map` could find no value for Mesa. All three usable counts survive.

[pandas · Series.map](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.map.html)

### Align measurements by label

This experiment rebuilds the two count columns with the same run IDs.
Compare the expected values with the result after reversing just one Series.

| Run ID | Station | Received | Rejected | Usable |
|---|---|---:|---:|---:|
| r4 | Summit | 20 | 2 | 18 |
| r5 | Summit | 80 | 4 | 76 |
| r6 | Mesa | 10 | 1 | 9 |

In {ref}`Lesson 17 on mask alignment <swe-l17>`, a flag stayed with its
row label when rows moved. Measurements follow the same rule.
When two Series have unique indexes, pandas pairs values by their
**index labels** during subtraction. Assigning that Series to a column
also aligns it with the target frame. A missing partner can introduce
a missing value even when both original columns contain numbers.

The slice `[::-1]` takes all the entries with a step of −1, starting
at the end. A reversed Series carries its labels along. Calling
`.tolist()` keeps the values in that order and discards the labels.

:::{admonition} Browser experiment A · Reverse one Series
:class: experiment

Trace the first rejection count on line 5 back to its run ID. Compare
the result for `r4` with and without `[::-1]`. Then replace line 5
with `rejected = runs["rejected"][::-1].tolist()` and predict the effect
of losing the labels.
:::

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({"received": [20, 80, 10], "rejected": [2, 4, 1]},
                    index=["r4", "r5", "r6"])
rejected = runs["rejected"][::-1]
runs["usable"] = runs["received"] - rejected
print(runs)
```

Expected output

```text
    received  rejected  usable
r4        20         2      18
r5        80         4      76
r6        10         1       9
```

Reversing the Series moves 1 to the front, still labeled `r6`.
Line 6 pairs the 20 packets received on `r4` with the 2 rejected on
`r4` wherever that 2 appears in the Series. Removing `[::-1]` leaves
all three answers unchanged.

The list `[1, 4, 2]` has no run IDs. Pandas now subtracts by position,
so the first row gets the rejection count from `r6`. The total stays 103
because the same three rejection counts are subtracted exactly once.
Checking only the total would miss the two incorrect rows.

| Run | By label | By position after reversal |
|---|---:|---:|
| r4 | 20 − 2 = 18 | 20 − 1 = 19 |
| r5 | 80 − 4 = 76 | 80 − 4 = 76 |
| r6 | 10 − 1 = 9 | 10 − 2 = 8 |
| **Total** | **103** | **103** |

### Change selected rows in one assignment

For this exercise, the shift lead asks you to flag any run with
**more than two rejected packets** for a log review. The rejection
counts are 2 for `r4`, 4 for `r5` and 1 for `r6`. Which run qualifies?
Keep the original log in `runs` and put the flags in a copy called
`report`.

Recall {ref}`Lesson 17 on row and column selectors <l17-read-row-and-column-selectors-from-left-to-right>`.
In `.loc[rows, column]`, a Boolean Series selects the rows to change.
Start every flag at `False` and set just the selected flags to `True`.
Use `.to_dict()` to show each run ID beside its flag.

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({"rejected": [2, 4, 1]}, index=["r4", "r5", "r6"])
report = runs.copy()
report["recheck"] = False
needs_check = report["rejected"] > 2
report.loc[needs_check, "recheck"] = True
print(report["recheck"].to_dict())
print(runs.columns.tolist())
```

Expected output

```text
{'r4': False, 'r5': True, 'r6': False}
['rejected']
```

`needs_check` is a Boolean Series with one decision per run. The
expression `report.loc[needs_check, "recheck"]` selects the rows where
that decision is true and the column to update. Only `r5` qualifies.
The original table still has just one column, `rejected`.

Change `> 2` to `>= 2`. Now `r4` also qualifies because exactly two
packets were rejected. Restore `> 2` and replace `report = runs.copy()`
with `report = runs`. The flags stay the same, but the second print
becomes `['rejected', 'recheck']`. Both names now refer to the same table.

For a fresh report, `report["recheck"] = needs_check` would set every
flag at once. If the shift lead has already marked some runs, use
`report.loc[needs_check, "recheck"] = True` on the existing report
to preserve those decisions. Writing `report[needs_check]["recheck"] = True`
can update a temporary table and leave the report unchanged.

[pandas · Selecting and assigning values](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/indexing.html)

### Extract a number from each text label

Recall {ref}`Lesson 4 on text slices <l04-read-a-code-without-losing-leading-zeros>`.
On one string, `"08S"[:2]` keeps the first two characters. On a
Series named `tags`, `tags.iloc[:2]` would take the first two **rows**.
Use `tags.str[:2]` to take the first two **characters of each string**.

Suppose the team labels each contact with a two-digit start hour followed by a station
code. For example, `"08S"` means the contact at Summit began during
the 08:00 hour. The `.str` **accessor** applies a string operation to
each tag. The call `.astype(int)` then converts the hours to integers
for arithmetic.

```{code-cell} python
import pandas as pd

tags = pd.Series(["08S", "11M"], index=["r4", "r6"])
digits = tags.str[:2]
print(digits.tolist())
print(digits.astype(int).to_dict())
```

Expected output

```text
['08', '11']
{'r4': 8, 'r6': 11}
```

The first line keeps the leading zero in `"08"`. The second pairs
each run ID with its hour as an integer. Keep the strings when the
original spelling matters. Changing the slice to `[:1]` gives integers
0 and 1 because only the first digit remains. A tag such as `"ABM"` would
make `astype(int)` raise `ValueError`. This rule assumes valid tags.

(l20-review-aggregation)=
## Summarize one group at a time

A **group key** tells pandas which rows belong together. A **grouped
column** associates the values from one column with those groups.
Decide whether your result should contain one entry per group or
one entry per original row before choosing a calculation.

(l20-follow-a-row-into-a-summary)=
### Follow a row into a summary

Summit logged 18 usable packets on run `r4` and 76 on `r5`.
Mesa logged 9 on `r6`. The shift lead needs one total per station
for the handover. An analyst checking the log wants the station
total **beside each run** to see how much each contact contributed.

Both need the same addition. Summit’s total is 18 + 76 = 94.
Should 94 appear once or twice? Think of posting one team score on a
scoreboard, then writing that score on each team member’s card.

- **Aggregate** to get one value per group. Summit has one entry.
- **Transform** to put a value back at every input label. Both Summit
  runs get an entry.

Follow `r5` from the first table to each possible result.

<figure id="df-groups" class="df-trace" aria-label="Two ways to report usable packets by station">
<figcaption>Two ways to report usable packets by station</figcaption>
<div class="df-line">
<div class="df-step"><strong>1 · Usable packets</strong>
<table aria-label="1 · Usable packets"><thead><tr><th scope="col">Run</th><th scope="col">Station</th><th scope="col">Packets</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">r4</th><td>Summit</td><td>18</td></tr><tr class="df-match"><th scope="row">r5</th><td>Summit</td><td>76</td></tr><tr class="df-other"><th scope="row">r6</th><td>Mesa</td><td>9</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">→</span>
<div class="df-step"><strong>2 · Aggregate</strong>
<table aria-label="2 · Aggregate"><thead><tr><th scope="col">Station</th><th scope="col">Sum</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">Summit</th><td>94</td></tr><tr class="df-other"><th scope="row">Mesa</th><td>9</td></tr></tbody></table></div>
<span class="df-arrow" aria-hidden="true">or</span>
<div class="df-step"><strong>3 · Transform</strong>
<table aria-label="3 · Transform"><thead><tr><th scope="col">Run</th><th scope="col">Sum</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">r4</th><td>94</td></tr><tr class="df-match"><th scope="row">r5</th><td>94</td></tr><tr class="df-other"><th scope="row">r6</th><td>9</td></tr></tbody></table></div>
</div>
<div class="df-lesson">Both operations start from the three runs. Follow Summit to one station total or back to two separate run labels.</div>
</figure>

Run `r5` contributed 76 of Summit’s 94 usable packets. In the station
report, Summit appears once. In the run report, `r5` keeps its label
and gets the same 94 as `r4`. Adding that last column counts Summit
twice and gives 197. For the handover, add the three original counts
or the two station totals. Both give **103 usable packets**.

For a second example, see groups and joins on page 2 of the
{download}`CS 212 pandas reference <downloads/pandas-cheat-sheet.pdf>`.

(l20-result-shape)=
### Choosing a result shape

**What should one answer describe?** Choose the entire log, a ground
station or an individual run. All three calls use the same usable
packet counts. Predict which result will carry a label for `r5`.

Read the **method chain** that defines `by_station` from left to right.
Each step uses the result of the previous one.

1. `runs.groupby("station", sort=False)` collects rows by station in
   order of first appearance.
2. `["usable"]` selects the packet counts within those groups. We
   call this `GroupBy` object `by_station`. It remembers which counts
   belong together. No sums have been calculated yet.
3. `aggregate("sum")` adds the counts once per station.
   `transform("sum")` puts that sum beside each original run.
   The final `.to_dict()` shows the labels paired with their values.

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({
    "station": ["Summit", "Summit", "Mesa"],
    "usable": [18, 76, 9],
}, index=["r4", "r5", "r6"])

by_station = runs.groupby("station", sort=False)["usable"]
print(runs["usable"].sum())
print(by_station.aggregate("sum").to_dict())
print(by_station.transform("sum").to_dict())
```

Expected output

```text
103
{'Summit': 94, 'Mesa': 9}
{'r4': 94, 'r5': 94, 'r6': 9}
```

| Expression | One result per | What labels the result? |
|---|---|---|
| `runs["usable"].sum()` | Log · 1 value | No index. This is a single number. |
| `by_station.aggregate("sum")` | Station · 2 values | Station names |
| `by_station.transform("sum")` | Run · 3 values | Original run IDs |

Only `transform` gives a result labeled `"r5"`. Its value is 94,
Summit’s total across both runs. Run `r5` contributed 76 of those 94.
If you need a column you can attach to the original rows, choose
the result whose labels are run IDs.

**Read the station total as a single expression.** In the cell,
`by_station` saves the grouped column so you can reuse it. You can
also write the grouping, column selection and calculation together.

<div class="syntax-strip" role="group" aria-label="Group by station in order of appearance, select usable packets, then add the counts in each group.">
<code>runs.<span class="syntax-iterate">groupby("station", sort=False)</span><span class="syntax-select">["usable"]</span>.<span class="syntax-result">sum()</span></code>
<div class="syntax-key"><span class="syntax-iterate">Which rows belong together</span><span class="syntax-select">Which values to use</span><span class="syntax-result">What to calculate</span></div>
</div>

Try replacing `by_station.aggregate("sum")` with `by_station.agg("sum")`
or `by_station.sum()`. All three give the same station totals.
Now remove `sort=False` from the grouping line. Pandas sorts the
station names, so Mesa appears first in the station report. The
transformed values stay in the original run order.

### Keep a group statistic on each record

Which run had the most usable packets **at its own station**?
Summit logged 18 and 76 usable packets. Mesa logged 9.
Predict which number should appear beside `r4` as the highest
count for its station.

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({
    "station": ["Summit", "Summit", "Mesa"],
    "usable": [18, 76, 9],
}, index=["r4", "r5", "r6"])

by_station = runs.groupby("station", sort=False)["usable"]
runs["peak"] = by_station.transform("max")
print(runs)
```

Expected output

```text
   station  usable  peak
r4  Summit      18    76
r5  Summit      76    76
r6    Mesa       9     9
```

Summit’s maximum is 76. Both Summit runs receive it because
`transform("max")` returns a value for each run ID. Compare
`usable` with `peak` on the same row. Runs `r5` and `r6` reached
their stations’ maxima.

Replace `by_station.transform("max")` with `by_station.max()`.
All three entries in `peak` become missing. To see why, add
`print(by_station.max().to_dict())`. It prints
`{'Summit': 76, 'Mesa': 9}`. Pandas matches labels when assigning
a Series to a column, and neither station name matches a run ID.
Restore `transform("max")` to get the run labels back.

[pandas · SeriesGroupBy.aggregate](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.core.groupby.SeriesGroupBy.aggregate.html)

(l20-named-report)=
### Build a named aggregation

The next shift wants a table with one row per ground station. How
many packets passed the check? How many runs contributed to that
total? Summit logged 18 and 76 usable packets in two runs. Mesa
logged 9 in one run.

A **named aggregation** specifies an output column, its input and
the operation in one keyword argument to `.agg()`. Setting
`as_index=False` in `groupby` keeps the group key in an ordinary
column. That makes the station name easy to include in a report.

Read `accepted=("usable", "sum")` as an instruction to create a
column called `accepted`. The tuple gives the source column first
and the operation second. For `n_runs`, use `"size"` to count rows.
Both calculations use the same groups.

<div class="syntax-strip" role="group" aria-label="Group by station, calculate the sum of usable values, name the result accepted.">
<code>runs.groupby(<span class="syntax-iterate">"station"</span>, as_index=False).agg(<span class="syntax-result">accepted</span>=(<span class="syntax-select">"usable"</span>, "sum"))</code>
<div class="syntax-key"><span class="syntax-iterate">group key</span><span class="syntax-result">output name</span><span class="syntax-select">input column</span></div>
</div>

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({
    "station": ["Summit", "Summit", "Mesa"],
    "usable": [18, 76, 9],
})
report = runs.groupby("station", as_index=False).agg(
    accepted=("usable", "sum"),
    n_runs=("usable", "size"),
)
print(report)
```

Expected output

```text
  station  accepted  n_runs
0    Mesa         9       1
1  Summit        94       2
```

Check the Summit row by hand. Its two runs contribute 18 + 76 = 94
usable packets. The default sort places Mesa first. With
`as_index=False`, `station` remains a column and 0 and 1 are the
row labels. Remove `as_index=False` and rerun. The station names
become the row labels. Both counts stay the same.

If a station name is missing, pandas normally leaves that run out
of the groups. Use `dropna=False` in `groupby` when the report should
include a group for runs with no recorded station.

(l20-count-records-measurements-or-categories)=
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

For this experiment, both Summit contacts took place on the AM
shift. The second contact’s usable count is still missing. Predict
the three counts for Summit before you run the cell. Which column
does each operation use?
:::

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({
    "station": ["Summit", "Summit", "Mesa"],
    "shift": ["AM", "AM", "PM"],
    "usable": [18, None, 9],
}, index=["r4", "r5", "r6"])
report = runs.groupby("station", as_index=False).agg(
    runs=("usable", "size"),
    recorded=("usable", "count"),
    shifts=("shift", "nunique"),
)
print(report)
print(runs.groupby("station")["shift"].size().to_dict())
```

Expected output

```text
  station  runs  recorded  shifts
0    Mesa     1         1       1
1  Summit     2         1       1
{'Mesa': 1, 'Summit': 2}
```

Read the Summit row from left to right. Both runs appear in the log,
so `runs` is 2. Only `r4` has a measurement, so `recorded` is 1. Both
contacts took place on the AM shift, so `shifts` is also 1. The final
dictionary checks the row counts using `.size()` directly.

**Predict the next Summit report.** Start with the two Summit rows.
Each change carries forward. Predict which output changes and explain
why. You can check your prediction or reveal the result directly.
This model is separate from the Live Code cell.

<div id="summit-counts" class="predict-change" data-context="Summit" role="group" aria-label="Summit report predictions">
<div class="predict-source">
<strong data-question>Which report column changes?</strong>
<table data-inputs aria-label="Summit input rows">
<thead><tr><th scope="col">Run</th><th scope="col">shift</th><th scope="col">usable</th></tr></thead>
<tbody>
<tr><th scope="row">r4</th><td>AM</td><td>18</td></tr>
<tr><th scope="row">r5</th><td>AM</td><td>None</td></tr>
</tbody>
</table>
<table data-measures aria-label="Starting results for Summit">
<thead><tr><th scope="col">Report column</th><th scope="col">Input and operation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>runs</code></th><td><code>("usable", "size")</code></td><td>2</td></tr>
<tr><th scope="row"><code>recorded</code></th><td><code>("usable", "count")</code></td><td>1</td></tr>
<tr><th scope="row"><code>shifts</code></th><td><code>("shift", "nunique")</code></td><td>1</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="r5" data-column="usable" data-value="0" data-after="2 2 1">
<strong>Record zero usable packets for r5.</strong>
<span>Zero is a recorded measurement. Both runs now have a value in <code>usable</code>, so <code>recorded</code> rises from 1 to 2.</span>
</li>
<li data-row="r5" data-column="shift" data-value="PM" data-after="2 2 2">
<strong>Move r5 to the PM shift.</strong>
<span>The two runs now span AM and PM. Counting distinct labels raises <code>shifts</code> from 1 to 2. Both packet counts stay the same.</span>
</li>
<li data-row="r5" data-column="usable" data-value="None" data-after="2 1 2">
<strong>Mark the packet count for r5 as missing.</strong>
<span>Only <code>r4</code> has a measurement, so <code>recorded</code> falls from 2 to 1. The <code>r5</code> row and its PM label still count.</span>
</li>
<li data-add='["r7","PM","None"]' data-after="3 1 2">
<strong>Add a PM run with no packet count yet.</strong>
<span>The new row raises <code>runs</code> from 2 to 3. It adds no measurement, and PM is already in the log.</span>
</li>
</ol>
</div>
</div>

**Check it in pandas.** In the original cell above, replace `None`
with `0` and rerun. Compare the Summit row with the first change.
Then change only the second `"AM"` to `"PM"` and rerun. Mesa’s row
should be identical in all three reports. If it changes, check which
list entry you edited.

(l20-look-up-a-category-that-might-be-absent)=
### Look up a category that might be absent

A report may need a category even when no row has that label.
Recall that `value_counts()` only includes labels present in the
data. Suppose the shift lead asks for the number of runs at a third
station, Ridge. Converting the counts to a dictionary lets you use
`.get(key, default)` to choose a fallback for an absent key.

```{code-cell} python
import pandas as pd

stations = pd.Series(["Summit", "Summit", "Mesa"])
counts = stations.value_counts().to_dict()
print(counts)
print(counts.get("Ridge", 0))
```

Expected output

```text
{'Summit': 2, 'Mesa': 1}
0
```

The dictionary has two keys. `.get("Ridge", 0)` returns the fallback
without adding a key. Try `.get("Summit", 0)`. The recorded count
of 2 takes precedence over the fallback.

Zero is appropriate if the file covers **every** station on this
shift. If you have only the Summit and Mesa logs, Ridge’s count
is unknown. Choose `.get("Ridge", None)` to preserve that distinction.

[Learning Data Science §6.2 · Aggregation](https://learningds.org/ch/06/pandas_aggregating.html) ·
[pandas · Grouping, aggregation and transformation](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/groupby.html)

### Make a tie rule explicit

A report can be correct and still change its row order when two
groups tie. Use `sort_values` with two column names to make the
tie rule explicit. The first column decides the primary order. The
second breaks ties. Each item in `ascending` controls the column
in the same position. Sorting keeps each row’s original label.
Use `reset_index(drop=True)` to number the rows again from zero.

In this separate test, two stations logged seven runs. Sort the
counts from largest to smallest, then the tied station names from
A to Z. Predict which tied station appears first.

```{code-cell} python
import pandas as pd

report = pd.DataFrame({
    "station": ["Summit", "Mesa", "Ridge"],
    "runs": [7, 7, 3],
})
ordered = report.sort_values(["runs", "station"], ascending=[False, True])
print(ordered)
print()
print(ordered.reset_index(drop=True))
```

Expected output

```text
  station  runs
1    Mesa     7
0  Summit     7
2   Ridge     3

  station  runs
0    Mesa     7
1  Summit     7
2   Ridge     3
```

`False` puts the highest count first. `True` places Mesa before
Summit within the tie. Try `ascending=[False, False]`. Only the tied
stations switch places. Ridge still has the smallest count.

Read the left edge of the first table. Mesa moved to the top but
kept label 1. After `reset_index(drop=True)` its label is 0. The
argument `drop=True` discards the previous labels.

[pandas · Sorting by one or more columns](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.sort_values.html)

## Choose the denominator before averaging

### Compare run averages with the overall pass rate

For **Summit alone**, 18 of 20 received packets passed the quality
check on `r4` and 76 of 80 passed on `r5`. The **pass rate** here is
the fraction of received packets that were usable.

Dividing two Series pairs the numbers by label, just as subtraction
did. Both Series below use row labels 0 and 1. The method `.mean()`
adds the recorded rates and divides by their count.

The shift lead asks what fraction of Summit’s packets the team can use.
Should each **run** get one vote, or should each **packet** get one
vote? Predict which answer will be closer to the larger run's 95%.

```{code-cell} python
import pandas as pd

usable = pd.Series([18, 76])
received = pd.Series([20, 80])
rates = usable / received
print(rates.tolist())
print(rates.mean())
print(usable.sum() / received.sum())
```

Expected output

```text
[0.9, 0.95]
0.925
0.94
```

| Question | Calculation | Result |
|---|---|---|
| What was the mean of the two run rates? | `rates.mean()` gives each run half the weight. | (90% + 95%) ÷ 2 = **92.5%** |
| What fraction of Summit’s received packets passed? | `usable.sum() / received.sum()` counts every received packet once. | 94 ÷ 100 = **94%** |

For the handover, report **94 usable packets out of 100 received at
Summit**. The log does not say how many packets the satellite sent,
so it cannot tell us what fraction reached the station.

**Why flag the better run?** Summit rejected 4 packets on `r5` and 2
on `r4`. The review rule flags `r5` because 4 exceeds the limit of 2.
Yet `r5` also had the higher pass rate. Rejecting 4 of 80 leaves 95%
usable, while rejecting 2 of 20 leaves 90%. The review rule uses a
count. The rate also accounts for how many packets arrived.

The second run accounts for 80 of the 100 packets, so the pooled
result is closer to 95%. Change the second entry of `usable` to 19
and the second entry of `received` to 20. The two run rates stay at
90% and 95%. The pooled rate becomes 37 ÷ 40 = 92.5%. The two
answers now agree because the runs have the same size.

If a station receives no packets, the denominator is zero. Leave the
rate missing or flag it for review. A rate of 0% would mean the station
received some packets and rejected every one.

### Reuse a calculation for different keys

If the shift lead asks for the same usable fraction by station and by
shift, put the calculation in one function. The argument `key`
selects the column that determines the groups.

Read `frame.groupby(key)[["received", "usable"]].sum()` in three
steps. Form the groups, select **both** count columns, then add
each column separately. The inner brackets make a list of column
names. The outer brackets select them from the grouped table.
Dividing the resulting totals gives each packet equal weight.

:::{admonition} Browser experiment C · Change the group key
:class: experiment

Return to the complete log. For this example, the first Summit run
and the Mesa run took place on the AM shift. The other Summit run
took place on the PM shift. Every run received at least one packet.
Identify the rows contributing to Summit’s rate. Change the last argument to `"shift"`
and trace the two runs contributing to AM.
:::

```{code-cell} python
import pandas as pd

def usable_fraction_by(frame, key):
    totals = frame.groupby(key)[["received", "usable"]].sum()
    return totals["usable"] / totals["received"]

runs = pd.DataFrame({"station": ["Summit", "Summit", "Mesa"],
                     "shift": ["AM", "PM", "AM"],
                     "received": [20, 80, 10], "usable": [18, 76, 9]})
print(usable_fraction_by(runs, "station"))
```

Expected output

```text
station
Mesa      0.90
Summit    0.94
dtype: float64
```

Line 4 groups and sums the two count columns together. Line 5 divides
the paired totals in the same groups. Only the caller chooses the key,
so a change to the rate calculation belongs in one function.

| Group key | Group | Usable | Received | Result |
|---|---|---:|---:|---:|
| `"station"` | Summit | 18 + 76 | 20 + 80 | 94% |
| `"shift"` | AM | 18 + 9 | 20 + 10 | 90% |
| `"shift"` | PM | 76 | 80 | 95% |

### Group by two columns

Summit received 100 packets in total. How many arrived during
the AM shift? The station summary has already combined both shifts.
Start again from the individual rows. Pass a list of names to
`groupby` to put two rows together only when **both** keys match.

```{code-cell} python
import pandas as pd

runs = pd.DataFrame({
    "station": ["Summit", "Summit", "Mesa"],
    "shift": ["AM", "PM", "AM"],
    "received": [20, 80, 10],
    "usable": [18, 76, 9],
})
keys = ["station", "shift"]
totals = runs.groupby(keys, as_index=False)[["received", "usable"]].sum()
print(totals)
```

Expected output

```text
  station shift  received  usable
0    Mesa    AM        10       9
1  Summit    AM        20      18
2  Summit    PM        80      76
```

Summit received 20 packets in the morning and 80 in the afternoon.
Try `keys = ["station"]`. The two Summit rows combine into one
and the shift labels disappear. Even with both keys, two morning
runs at Summit would share a single row. Keep the source log when
you need individual runs.

### Give the caller enough information to combine groups

A helper that returns only percentages loses information. Summit
reported 94% and Mesa reported 90%. Their mean is 92%, which weights
the **stations** equally. To give each **packet** equal weight, the
caller needs both counts for each station.

| Station | Usable | Received | Fraction usable |
|---|---:|---:|---:|
| Summit | 94 | 100 | 94% |
| Mesa | 9 | 10 | 90% |
| Both | 103 | 110 | 103 ÷ 110 ≈ 93.6% |

If the next caller needs both answers, return the grouped counts
and calculate the rates from them. The caller can then combine
groups without guessing their sizes. Decide what a row represents
before choosing the columns in a
[grouped summary](https://learningds.org/ch/06/pandas_aggregating.html).

## When does the travel desk need someone?

**Apply the same counting decisions to HW5.** In the satellite log
one row represented a contact. You grouped contacts by station, then
decided whether to weight each run or each packet equally. The travel
desk needs a similar decision about flights and hours. Start by
identifying one row and the time that belongs with it.

A cadet arriving at Colorado Springs (`COS`) needs a pickup. Another
cadet is leaving COS and needs help before check-in. Their flights both
show **07:15** on the airport board. Would you send the same driver to
meet both at 07:15?

| At the local airport | Scheduled time | When the exercise assumes help is needed | Support hour |
|---|---|---|---:|
| Departure | 07:15 | 06:15, one hour before departure | 6 |
| Arrival | 07:15 | 07:30, 15 minutes after arrival | 7 |

One row in your file represents **one scheduled arrival or departure at
one local airport**. We call that an event. A flight from COS to Denver
(`DEN`) creates a departure at COS and an arrival at DEN. Each desk has
a separate job. A flight from Dallas to COS contributes only an arrival
because the file covers just the two Colorado airports. In the 07:15
example, a driver arriving at 07:15 would already be an hour late for
the departure and fifteen minutes early for the pickup.

The [Bureau of Transportation Statistics](https://www.transtats.bts.gov/Fields.asp?gnoyr_VQ=FGJ)
supplied the March 2025 records. The office, timing rules and measure of
need are classroom assumptions. The exercise uses records whose reported departure
date (`FlightDate`) is March 1–14, including flights that arrive overnight.

- `ScheduledTime` is the scheduled clock at this end of the trip.
  `SupportTime` is already calculated for you, including midnight wrap.
  An arrival at 23:55 has a support time of 00:10. We compare recurring
  hours of the day, so you need no date or time-zone calculations.
- `Interrupted` is 1 for a cancellation or diversion. `Delay` is the
  recorded departure delay on a departure row and the arrival delay on
  an arrival row, in minutes. The same trip can have different delays.
- Count an event as **affected** once if interrupted or at least 15 minutes
  late. An interrupted event still counts when its delay is blank. The
  count estimates occasions for support. An event may involve many travelers.

(l20-repair-a-selection-from-lesson-17)=
### Repair a selection from Lesson 17

In {ref}`Lesson 17 on combining conditions <l17-combine-conditions-one-row-at-a-time>`,
each row received a single `True` or `False`. Here, a row must match both
the airport and the hour. Choosing the wrong clock changes which rows
pass, even if the comparison itself is correct.

The coordinator asks which events need **support** at COS between 07:00
and 07:59. Read the four invented records first. Which two IDs would
you circle? A colleague's mask tests both the airport and an hour.

| ID | Airport | Direction | Scheduled | Support |
|---|---|---|---|---|
| A | COS | Departure | `0810` | `0710` |
| B | COS | Arrival | `0715` | `0730` |
| C | DEN | Arrival | `0645` | `0700` |
| D | COS | Departure | `0750` | `0650` |

The clock fields are **four-character strings**. As with the contact
tags, `.str[:2]` takes the first two characters of every string.
For example, `"0810"[:2]` gives `"08"`. The expression `.iloc[:2]`
would select two rows. Read `&` as “both conditions hold on this
row.” Compare the column used by the code with the question the
coordinator asked.

```{code-cell} python
import pandas as pd

board = pd.DataFrame({
    "id": ["A", "B", "C", "D"],
    "Airport": ["COS", "COS", "DEN", "COS"],
    "Direction": ["Departure", "Arrival", "Arrival", "Departure"],
    "ScheduledTime": ["0810", "0715", "0645", "0750"],
    "SupportTime": ["0710", "0730", "0700", "0650"],
})
hour = board["ScheduledTime"].str[:2]
chosen = (board["Airport"] == "COS") & (hour == "07")
print(board.loc[chosen, "id"].tolist())
```

Expected output

```text
['B', 'D']
```

The code looks up **scheduled** hours. B and D are scheduled in the
07:00 hour at COS. Replace `"ScheduledTime"` with `"SupportTime"` in
the line that creates `hour`. Predict which ID leaves the result and
which takes its place. Then rerun the cell.

| ID | Scheduled | Support | Included after the change? |
|---|---|---|---|
| A | 08:10 | 07:10 | Yes. The departure needs help an hour early. |
| B | 07:15 | 07:30 | Yes. Both times fall in the same hour. |
| C | 06:45 | 07:00 | No. This is the DEN desk. |
| D | 07:50 | 06:50 | No. Support falls in the previous hour. |

The corrected result is `['A', 'B']`. Both runs return two rows, so
checking the length alone misses the error. Preserve the clock as text
until you have separated its parts. Converting `"0710"` to `710` first
would lose the leading zero and make the first two digits `71`.

In VS Code return to `practice/lesson20.ipynb`. For each practice task,
read its instructions, edit the function cell, uncomment its trial call,
run the cells in order and save before checking.

<p class="l01-practice"><strong>Try P20.1</strong> · In <code>practice/lesson20.md</code>, turn support clock text into minutes since midnight.</p>

### Count all events or only the marked ones

Keep the support clock. Now use a **new sample of five events** at
one airport. Put each event card in a tray marked with its support
hour. A dot marks an affected event. In the table,
`dot` holds 1 for a marked card and 0 for any other card. Grouping forms the trays.
Predict the counts for the 07:00 tray under `size` and `sum`.

```{code-cell} python
import pandas as pd

cards = pd.DataFrame({"hour": [7, 7, 7, 7, 8], "dot": [1, 0, 1, 0, 1]})
trays = cards.groupby("hour")["dot"]
print(trays.size().to_dict())
print(trays.sum().to_dict())
```

Expected output

```text
{7: 4, 8: 1}
{7: 2, 8: 1}
```

The first dictionary counts **all cards**. The second counts only
**marked cards** because each marked card contributes 1 and every other
card contributes 0. The 07:00 tray contains four cards, two marked.

Change the last hour from 8 to 7. The only tray now holds five cards
and three dots. Change the last dot from 1 to 0 as well. The card
still occupies a place, so the tray holds five cards and two dots.
There is no 08:00 entry because no card belongs there.

If the desk needs separate counts by airport and direction, a label
of `7` alone mixes several groups. A tray marked **COS, Arrival, 7**
holds pickups, while **COS, Departure, 7** holds departures needing
support during that same hour.
A report for all directions combined would use a different key.

At the COS desk, a departure to Denver and an arrival from Denver
supply two event records. Both name the same airport at the other end.
Counting distinct airports answers a different question from counting
events. For either count, first identify the records in the group.

<p class="l01-practice"><strong>Try P20.2</strong> · In <code>practice/lesson20.md</code>, compare the number of events with the number of different airports at the other end.</p>

### Choose the denominator

In {ref}`Lesson 9 on choosing a denominator <l09-denominator>`, the
question determined which uploads counted as attempts. Restore the
original five cards before comparing these rates. Four belong to the 07:00 support hour and two of
those are affected. The single card at 08:00 is affected. The desk
can ask two questions about these same events.

| Support hour | Scheduled events | Affected events | Fraction affected |
|---|---:|---:|---:|
| 07:00 | 4 | 2 | 2/4 = 50% |
| 08:00 | 1 | 1 | 1/1 = 100% |

**Which hour had more affected events?** At 07:00, two events were
affected, twice as many as at 08:00. **Which had the higher rate?**
At 08:00, every event was affected. That conclusion rests on one event.

For an event picked at random from all five cards, each card has equal
weight. Three of five cards have dots, so the pooled rate is **60%**.
Averaging 50% and 100% gives **75%** because each hour receives equal
weight. That calculation gives the single 08:00 card as much influence
as all four cards from 07:00 combined.

<p class="l01-practice"><strong>Try P20.3</strong> · In <code>practice/lesson20.md</code>, compare two ways to summarize the share of COS events involving Denver in either direction.</p>

## Troubleshooting

| Symptom | Inspect | Next step |
|---|---|---|
| A notebook works until restart | Where each name was last assigned | Run all cells in page order starting from a fresh kernel. |
| New column contains unexpected missing values | The indexes on both sides of the assignment | Decide which labels should match before reordering or discarding them. |
| A group label has disappeared | The result index and the source's missing keys | Keep the key as a column or decide how to group missing keys. |
| A count is lower than the row count | Missing measurements or repeated categories | Check which of `size`, `count` and `nunique` answers the question. |
| A total seems right but individual rows look wrong | Two rows whose order changed | Compare by the original run ID. |

## Assignments and submission

In HW5, restart the practice kernel, run all cells and save the
notebook. Then open the graded `lesson20.py` beside `lesson20.md`.
Trace one event through the flag, hourly totals and rate before running
the supplied report. Save your files and run the checks from the HW5 root.

| Work in HW5 | Files | Check from the repository root |
|---|---|---|
| Ungraded practice | `practice/lesson20.md` and `practice/lesson20.ipynb` | `python check.py --practice 20` |
| Homework | `lesson20.md` and `lesson20.py` | `python check.py --lesson 20` |
| Try it on the supplied events | `brief.py` | `python brief.py 20` |

Commit and push your graded work. Record outside help in `DOCUMENTATION.md`.

For the **PEX2 checkpoint** in [Lesson 21](lesson21.ipynb), switch to the
PEX2 repository. Push Tasks 1–2 and be ready to show the catalog index
and tests for overlapping and back-to-back reservations. HW5 and PEX2
are due in separate repositories **before class at Lesson 23**.
