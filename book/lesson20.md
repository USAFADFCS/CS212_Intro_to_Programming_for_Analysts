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
| **Aggregation** | A calculation that summarizes several values | Lap times of 62, 58 and 60 seconds give one mean lap time of 60 seconds. |
| **Derived column** | A column calculated from existing data | Subtract the daily low (7 °C) from the high (18 °C) to fill a range column (11 °C). |
| **Group key** | The column or columns that determine which rows belong together | Grouping race results by `"team"` brings Team A’s runners together even if their rows are far apart. |
| **Group transformation** | A group calculation with a result for each original row | A team scores 8 and 12 points in two games. Putting the team total, 20, beside each game lets you calculate its share. |
| **Kernel** | The running process that executes notebook code and holds the current values of variables | Run `x = 2`. Edit it to `x = 5` without running it again. In a second cell, `print(x)` still displays 2. |
| **Notebook** | A document with editable cells for code, results and explanatory notes | Plot two weeks of temperatures in separate cells. Keep both plots visible and write a note identifying which nights fell below freezing. |

### Keywords, functions and methods

Recall {ref}`Lesson 17 <l17-read-a-table-from-csv>`. A **DataFrame** is a table.
Selecting one column gives a **Series** whose **index** keeps the row labels.

| Expression | Example and effect |
|---|---|
| `weather.head(3)` | Returns the first three hourly rows of `weather`. The original DataFrame keeps all 24 hours. |
| `log.info()` | For a two-row log with both times recorded but one missing speed, prints types and nonmissing counts (2 times, 1 speed). Returns `None`. |
| `scores.describe()` | For a DataFrame with one column containing 70 and 90, returns a summary including the mean (80) and maximum (90). |
| `weather["rain_mm"].sum()` | Readings of 3 and 5 in the rainfall column give a total of 8 mm. |
| `weather.groupby("date")` | Two distinct dates in `weather` give a `DataFrameGroupBy` object with two groups. It tracks membership without calculating totals. |

**Grouping and calculating are separate steps.** In
`daily = weather.groupby("date")["rain_mm"]`, the brackets select rainfall
within each date. The assignment displays nothing. Evaluating `daily` in a
notebook shows a `SeriesGroupBy` object, a grouped column ready for calculation.

Choose the operation by asking {ref}`what one result should represent <l20-result-shape>`.

| Expression | Result labels | Example and effect |
|---|---|---|
| `daily.sum()` | Dates | With rainfall grouped by date, Monday’s 3 mm and 5 mm give one total of 8 mm. `daily.agg("sum")` gives the same result. |
| `daily.transform("sum")` | Original row labels | With rainfall grouped by date, Monday’s total of 8 mm appears beside **both** Monday readings (3 mm and 5 mm). |
| `daily.size()` | Dates | For readings grouped by date, one Monday measurement and one gap count as **2 rows**. |
| `daily.count()` | Dates | For readings grouped by date, one Monday measurement and one gap count as **1 measurement**. |

(setup-20)=
## Set up a notebook in VS Code

Suppose you have a month of temperature readings. While you investigate a cold night,
you can change one plot in a **notebook** and keep a second plot and your notes beside it.
Once you know how to flag a cold night, a **script** can apply the same rule to a new
file every morning. See {ref}`Lesson 1 <l01-books>` and
[CU Boulder’s physics lab guide to notebooks and scripts](https://physicslabs.colorado.edu/courses/python/getting-started/workflows).

<figure class="lesson-flow">
<figcaption>What happens when you open a notebook and run a cell?</figcaption>
<ol>
<li><strong>Notebook file</strong><span>The <code>.ipynb</code> file stores cells and saved output as structured text (JSON).</span></li>
<li><strong>VS Code</strong><span>The Jupyter extension displays code, renders Markdown as formatted notes and sends the selected code to a kernel.</span></li>
<li><strong>Python kernel</strong><span>Python runs the code, remembers variables and sends results back for display below the cell.</span></li>
</ol>
</figure>

Like a browser displaying an HTML page, the editor shows a formatted view of the
[underlying file](https://nbformat.readthedocs.io/en/latest/format_description.html).
A saved plot can appear as soon as you open a notebook, even when no kernel is running.

1. Install Microsoft’s **Jupyter** extension in VS Code. Select the
   {ref}`Python environment you used for pandas <setup-17>` and open a new terminal.
   If this is a new environment, first install NumPy and pandas as shown in Lesson 17.
2. Install the [Jupyter tools](https://pypi.org/project/jupyter/1.1.1/) and the
   course version of **ipykernel**, which runs Python code for Jupyter.

   ```sh
   python -m pip install jupyter==1.1.1 ipykernel==7.4.0
   python -c "import sys, ipykernel, pandas; print(sys.executable)"
   ```

3. Create `scratch.ipynb`. Use **Select Kernel** to choose the Python environment
   matching the path printed above. The [Jupyter extension](https://code.visualstudio.com/docs/datascience/jupyter-notebooks)
   can start or restart that kernel from the notebook toolbar.

Use **Shift+Enter** to run a cell and advance. A Markdown cell displays
formatted text. A code cell runs Python and displays printed output or the
value of its last expression. For setup help, see {ref}`Jupyter in VS Code <local-kernel-setup>`.

(l20-notebook-cells-and-the-state-of-a-program)=
(notebook-cells-and-the-state-of-a-program)=
## Notebook cells and kernel state

Running `python example.py` starts a new Python process that executes the
top-level statements in file order. A notebook lets you run individual cells
in any order. **The kernel remembers the last assignment you ran.**

(l20-notebook-comparison)=
(compare-two-rules-on-the-same-data)=
(share-variables-across-notebook-cells)=
### Predict the result from the run order

Run cells **1 → 2 → 3**. What will cell 2 print on its next run?
Compare the value in memory with the output still on the screen.

<div id="kernel-order" class="kernel-demo" role="group" aria-label="Notebook execution simulator">
<div class="ko-head"><strong>Notebook simulator</strong><span>Independent of Live Code</span></div>
<div class="ko-grid">
<div class="ko-cells">
<div data-cell="1"><span>Cell 1</span><code>x = 2</code><button type="button" aria-label="Run cell 1" hidden>Run</button></div>
<div data-cell="2"><span>Cell 2</span><code>print(x)</code><button type="button" aria-label="Run cell 2" hidden>Run</button></div>
<div data-cell="3"><span>Cell 3</span><code>x = 5</code><button type="button" aria-label="Run cell 3" hidden>Run</button></div>
</div>
<div class="ko-state" hidden>
<span>Kernel memory</span><strong data-memory>x is undefined</strong>
<span>Cell 2 output</span><strong data-output>No output yet</strong>
</div>
</div>
<div class="ko-tools" hidden><span>Run order <b data-order>—</b></span><button type="button" data-restart>Restart kernel</button></div>
<p role="status" hidden></p>
</div>

<details class="kernel-check">
<summary>Check your prediction</summary>

| Cells run in order | What cell 2 displays | Final value of `x` |
|---|---|---|
| 1 → 2 → 3 | `2` | `5` |
| 1 → 2 → 3 → 2 | `5` | `5` |
| 3 → 1 → 2 | `2` | `2` |
| Restart → 2 | `NameError` | Undefined |

Cell 3 changes `x`. Only running cell 2 updates its output.
A restart clears the variables. Running `print(x)` before either assignment
now raises `NameError`.

</details>

(can-a-saved-notebook-show-the-wrong-answer)=
(reproduce-a-result-after-editing-a-cell)=
### Refresh stale output after editing a cell

Put each line in its own code cell in `scratch.ipynb`. Run cells **1 → 2 → 3**.
Edit cell 1 to read `x = 8` and save. Run only cell 2. It prints `5` because
the last assignment Python ran was in cell 3. Run cell 1 and then cell 2
to display `8`.

Before sharing an analysis, **restart the kernel and run all cells from the top**.
This checks whether someone opening the saved notebook can reproduce your
results without knowing which cells you ran earlier.

(read-a-file-and-inspect-the-table)=
## Load and inspect a DataFrame

A DataFrame can come from Python values, a CSV or a database query.
The same analysis works across sources if columns, units and row meanings agree.
See {ref}`the extraction step of a pipeline <l23-sources>`.

(l20-contact-log)=
(read-a-dataframe-expression)=
(create-a-table-and-compare-a-column)=
### Create a DataFrame and derive a Boolean column

`pd.DataFrame(data, index=labels)` takes a dictionary of columns and
a sequence of row labels. Comparing a column with a threshold gives
one Boolean per row. Save those decisions in a new column.

In a satellite exercise, each period of contact is a **run**. A ground station checks incoming
messages (**packets**). The next shift reviews runs with **more than two
rejected packets**.

| Run | Station | Packets received | Packets rejected |
|---|---|---:|---:|
| r4 | Summit | 20 | 2 |
| r5 | Summit | 80 | 4 |
| r6 | Mesa | 10 | 1 |

Use the run ID as the row label. Which count determines the flag?
Each example imports pandas as `pd`.

```{code-cell} python
import pandas as pd

# Use run IDs as row labels so each flag can be traced back.
data = {"rejected": [2, 4, 1]}
runs = pd.DataFrame(data, index=["r4", "r5", "r6"])

# The comparison gives one True or False per run.
runs["recheck"] = runs["rejected"] > 2

print(runs)
```

Expected output

```text
    rejected  recheck
r4         2    False
r5         4     True
r6         1    False
```

Only `r5` needs review. Change `>` to `>=` and `r4` switches to `True`.
If the browser prints a PyArrow warning on the first import, the result appears below it.

(read-the-same-kind-of-table-from-a-file)=
(read-the-satellite-contact-log)=
(inspect-rows-labels-and-types)=
### Load a CSV and choose an index with read_csv()

`pd.read_csv(filename, index_col="id")` reads column names from the header.
For row labels, choose a field that identifies each record even after sorting.

`lesson20_runs.csv` contains the four fields above. Received packets
include those later rejected, so calculating usable packets takes both counts.

Live Code has the CSV. In VS Code, save it beside your scratch notebook.

<details><summary>Preview and download lesson20_runs.csv</summary>

<!-- sample: lesson20_runs.csv -->

</details>

`shape` is an attribute giving the row and column counts. `head(n)`,
`tail(n)` and `sample(n)` are methods that return selected rows.
How many data columns remain when `run` becomes the index?

```{code-cell} python
import pandas as pd

# Read the run column as row labels.
runs = pd.read_csv("lesson20_runs.csv", index_col="run")

# Set random_state to get the same sample on each run.
sample = runs.sample(2, random_state=1)

# Check the shape, then inspect rows from different selections.
print(runs.shape)
print(runs.head(2))
print("Last row", runs.tail(1).index.tolist())
print("Sample", sample.index.tolist())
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

Using `run` as the index leaves **three rows and three columns**.
Omit `index_col` for `(3, 4)` and labels `0, 1, 2`.
The first two rows miss Mesa entirely.

<figure class="lesson-flow">
<figcaption>Read <code>runs.tail(1).index.tolist()</code> from left to right</figcaption>
<ol>
<li><strong><code>runs.tail(1)</code></strong><span>Keep the last row.</span></li>
<li><strong><code>.index</code></strong><span>Take its row label.</span></li>
<li><strong><code>.tolist()</code></strong><span>Return the labels as a Python list.</span></li>
</ol>
</figure>

A fixed `random_state` makes the [sample](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.sample.html)
repeatable on the same input in the same environment.

(check-column-types-and-missing-values)=
### Check types and missing values with info()

Use `frame.info()` to check the whole table. Compare each **Non-Null Count**
with the row count. A shortfall tells you which column needs a closer look.

```{code-cell} python
import pandas as pd

# Use the run IDs to identify rows in the file.
runs = pd.read_csv("lesson20_runs.csv", index_col="run")

# info() prints its own report and returns None.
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

All three columns have three recorded values. Here `object` holds station
names and `int64` holds whole numbers. Memory usage can vary.

[`info()`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.info.html)
prints its report and returns `None`. Assigning `runs = runs.info()`
would lose your reference to the table. Use `runs.dtypes` for types
you can inspect in code.

(summarize-numbers-and-categories)=
(summarize-numbers-and-categories-with-describe)=
### Summarize columns with describe() and value_counts()

[`describe()`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.describe.html)
on a DataFrame returns another DataFrame. Each summary statistic gets
a row. With numbers and text in the input, pandas summarizes the numeric
columns by default.

```{code-cell} python
import pandas as pd

# Load the run log with one row per satellite contact.
runs = pd.read_csv("lesson20_runs.csv", index_col="run")

# describe() returns a table you can save and inspect.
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

For `received`, the middle of 10, 20 and 80 is 20 (median, `50%`).
The large run pulls the mean up to 36.7. The `25%` and `75%` rows give
the other quartiles. `std` is the sample standard deviation.

For text, use `describe()` on one column to find the most common label
or `value_counts()` for every label’s frequency.

```{code-cell} python
import pandas as pd

# Select one column of station names from the run log.
runs = pd.read_csv("lesson20_runs.csv", index_col="run")
stations = runs["station"]

# Compare a summary of the names with a count for each name.
summary = stations.describe()
frequencies = stations.value_counts()

print(summary)
print()
print(frequencies)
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

Both calls return a **Series**. The first indexes statistics.
Three runs (`count`) cover two stations (`unique`). Summit (`top`)
appears twice (`freq`). The second indexes counts by station name.

## Derive a value for each row

(l20-map)=
(calculate-a-column-or-look-up-a-label)=
### Calculate a column or look up values with map()

Use arithmetic to combine columns and [`Series.map(mapping)`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.map.html)
to look up values in a dictionary. For `r5`, `map` looks up `"Summit"`
and keeps `"r5"` as the row label.

Subtract rejected packets from received packets to find the usable count.
Work on `runs.copy()` to preserve the source while you add counts and station codes. The double brackets in `report[["usable", "code"]]`
select a list of columns. Predict both entries for `r5`.

```{code-cell} python
import pandas as pd

# Pair each station name with its short code.
runs = pd.read_csv("lesson20_runs.csv", index_col="run")
codes = {"Summit": "S", "Mesa": "M"}

# Add the new columns to a copy so the log stays intact.
report = runs.copy()
report["usable"] = report["received"] - report["rejected"]

# Look up the code for each station in the dictionary.
report["code"] = report["station"].map(codes)

# Check both the new fields and the original table.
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

Run `r5` contributes 80 − 4 = **76**. Both Summit rows use the same
dictionary entry, `"Summit": "S"`. Remove `"Mesa": "M"` and the last
code becomes `NaN` (missing). The arithmetic still gives 9.

(l20-alignment)=
(align-measurements-by-label)=
### Align Series by index label

As with {ref}`Boolean masks in Lesson 17 <swe-l17>`, pandas matches these
Series by run ID. A plain list supplies only positions. The difference
matters if one column arrives in a different order.

<figure class="lesson-fork">
<figcaption>Reverse the order with <code>[::-1]</code>. What travels with the values?</figcaption>
<div>
<div><strong>Keep the Series</strong><span>The step of −1 starts at the end. Each run ID moves with its count.</span></div>
<div><strong>Call <code>.tolist()</code></strong><span>The reversed values stay in order, but the run IDs disappear.</span></div>
</div>
</figure>

:::{admonition} Browser experiment A · Match values by label or position
:class: experiment

The first value in the reversed Series is 1, labeled `r6`.
Will pandas subtract it from the first row or from `r6`?
:::

```{code-cell} python
import pandas as pd

# Label the packet counts so we can trace individual runs.
data = {
    "received": [20, 80, 10],
    "rejected": [2, 4, 1],
}
runs = pd.DataFrame(data, index=["r4", "r5", "r6"])

# Only the rejection counts arrive in reverse order.
rejected_counts = runs["rejected"][::-1]

# Check which values pandas pairs for subtraction.
runs["usable"] = runs["received"] - rejected_counts

print(runs)
```

Expected output

```text
    received  rejected  usable
r4        20         2      18
r5        80         4      76
r6        10         1       9
```

Now append `.tolist()` to the expression that defines `rejected_counts`.
The list `[1, 4, 2]` loses its run IDs.

| Run | Reversed Series | Reversed list |
|---|---:|---:|
| r4 | 20 − 2 = 18 | 20 − 1 = 19 |
| r5 | 80 − 4 = 76 | 80 − 4 = 76 |
| r6 | 10 − 1 = 9 | 10 − 2 = 8 |
| **Total** | **103** | **103** |

Both versions subtract every rejection once. Checking only the total
misses two incorrect rows. Check at least one ID that changed position.

**Read part of a text column.** The radio log records the start of each
satellite contact as a four-digit clock string. Apply a {ref}`text slice <l04-read-a-code-without-losing-leading-zeros>`
to each string with the `.str` accessor. Keep four-digit times as text
until you separate the hour. Converting `"0710"` to `710` first would
make the first two digits `71`. After slicing, use `.astype(int)` to
convert the digits to numbers for arithmetic.

<figure class="lesson-fork">
<figcaption>What does <code>[:2]</code> select from a Series?</figcaption>
<div>
<div><strong><code>clocks.iloc[:2]</code></strong><span>The first two rows, each with its full time string.</span></div>
<div><strong><code>clocks.str[:2]</code></strong><span>The first two characters of every time.</span></div>
</div>
</figure>

```{code-cell} python
import pandas as pd

# Store times as four digits, with one label per run.
clocks = pd.Series(
    ["0810", "0715", "0645"],
    index=["r4", "r5", "r6"],
)

# Keep leading zeros until the hour is separate.
digits = clocks.str[:2]
hours = digits.astype(int)

# Compare the two-digit text with the numeric hours by run ID.
print(digits.tolist())
print(hours.to_dict())
```

Expected output

```text
['08', '07', '06']
{'r4': 8, 'r5': 7, 'r6': 6}
```

The Series `hours` keeps each hour with its original run ID. The conversion
assumes valid clock strings. A value like `"AB10"` raises `ValueError`.

A travel desk uses the same clock format. Each flight event has a
`SupportTime`, the supplied local time when the desk needs staff.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P20.1</strong></a> · Convert each support time to minutes since midnight. Keep the row labels.</p>

(change-selected-rows-in-one-assignment)=
### Update selected rows with .loc

Use `frame.loc[mask, column] = value` to change only matching rows.
Suppose a technician already flagged `r6` for a radio fault. Add a flag
for every run with more than two rejections while keeping that decision.

```{code-cell} python
import pandas as pd

# Work on a copy so the original counts stay available.
data = {"rejected": [2, 4, 1]}
runs = pd.DataFrame(data, index=["r4", "r5", "r6"])
report = runs.copy()

# A technician already flagged a radio fault.
report["recheck"] = False
report.loc["r6", "recheck"] = True

# Add flags without clearing the technician's decision.
needs_check = report["rejected"] > 2
report.loc[needs_check, "recheck"] = True

# Inspect the flags by run ID and check the original columns.
print(report["recheck"].to_dict())
print(runs.columns.tolist())
```

Expected output

```text
{'r4': False, 'r5': True, 'r6': True}
['rejected']
```

The {ref}`mask <l17-read-row-and-column-selectors-from-left-to-right>`
selects `r5`. The earlier flag on `r6` survives. Replace only
`report.loc[needs_check, "recheck"] = True` with
`report["recheck"] = needs_check`. The flag on `r6` becomes `False`
because this assignment replaces the entire column.

[Select and assign in one step](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/indexing.html).
`report[needs_check]["recheck"] = True` can modify a temporary table.

(l20-review-aggregation)=
(summarize-one-group-at-a-time)=
(group-rows-and-summarize-values)=
## Group rows with groupby()

(l20-follow-a-row-into-a-summary)=
(l20-result-shape)=
(follow-a-row-into-a-summary)=
(choosing-a-result-shape)=
### Choose between aggregate() and transform()

In `frame.groupby(key)[column]`, the key groups rows and the column supplies
values. Choose the calculation by **what one result should represent**.

- **One total per group.** `sum()`, `aggregate("sum")` and `agg("sum")` are equivalent. Use `agg` to name or combine calculations.
- **A group total beside each original row.** Use `transform("sum")`.

`sort=False` keeps stations in order of first appearance.

<div class="syntax-strip" role="group" aria-label="Group by station in order of appearance, select usable packets, then add the counts in each group.">
<code>runs.<span class="syntax-iterate">groupby("station", sort=False)</span><span class="syntax-select">["usable"]</span>.<span class="syntax-result">sum()</span></code>
<div class="syntax-key"><span class="syntax-iterate">Which rows belong together</span><span class="syntax-select">Which values to use</span><span class="syntax-result">What to calculate</span></div>
</div>

`by_station` holds a grouped column (`SeriesGroupBy`). Both calculations
return a Series. `.to_dict()` converts each to a dictionary.
Which dictionary still has a key for `r5`?

```{code-cell} python
import pandas as pd

# Record the station and usable packet count for each run.
data = {
    "station": ["Summit", "Summit", "Mesa"],
    "usable": [18, 76, 9],
}
runs = pd.DataFrame(data, index=["r4", "r5", "r6"])

# Grouping keeps track of the rows without summing them yet.
by_station = runs.groupby("station", sort=False)["usable"]

# Count usable packets across the entire log.
total = runs["usable"].sum()

# Calculate a separate total for each station.
station_totals = by_station.aggregate("sum")

# Place the station total beside each original run.
totals_per_row = by_station.transform("sum")

# Compare one number with the two sets of labeled results.
print(total)
print(station_totals.to_dict())
print(totals_per_row.to_dict())
```

Expected output

```text
103
{'Summit': 94, 'Mesa': 9}
{'r4': 94, 'r5': 94, 'r6': 9}
```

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

The transformed result lets you compare `r5` (76 usable packets)
with Summit’s total (94). Think of a relay team’s time printed on each
runner’s certificate. Adding those times counts the race repeatedly.
Summing the transformed column gives **197** because Summit’s 94
appears twice. The original counts total **103**.

See page 2 of the {download}`CS 212 pandas reference <downloads/pandas-cheat-sheet.pdf>`
and the [pandas grouping guide](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/groupby.html).

(keep-a-group-statistic-on-each-record)=
### Compare each row with its group maximum

Use `transform("max")` to put a group’s highest value beside each member.
Which runs matched their station’s peak?

```{code-cell} python
import pandas as pd

# Label each run so we can check it against the station peak.
data = {
    "station": ["Summit", "Summit", "Mesa"],
    "usable": [18, 76, 9],
}
runs = pd.DataFrame(data, index=["r4", "r5", "r6"])

# Group the usable counts by station before comparing runs.
by_station = runs.groupby("station", sort=False)["usable"]

# Find each station’s maximum and put it beside each run.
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

Compare `usable` with `peak` on each row. Both `r5` and `r6` reached
their station’s maximum.

**Try it.** Replace `by_station.transform("max")` with `by_station.max()`.
What happens to `peak` when pandas assigns the result?

| Expression | Result labels | Values in `peak` for `r4`, `r5`, `r6` |
|---|---|---|
| `by_station.transform("max")` | `r4`, `r5`, `r6` | `76`, `76`, `9` |
| `by_station.max()` | `Summit`, `Mesa` | `NaN`, `NaN`, `NaN` |

The maxima are still 76 and 9. Neither station name matches a run ID,
so {ref}`alignment by label <l20-alignment>` leaves all three entries
missing.

(l20-count-records-measurements-or-categories)=
(count-records-measurements-or-categories)=
(distinguish-rows-measurements-and-distinct-values)=
### Choose between size(), count() and nunique()

These methods act on a **grouped column**, such as `frame.groupby("day")["reading"]`.
Suppose one day has the readings `[8, 8, None]`.

| Method | What it counts | Result |
|---|---|---:|
| `size()` | All rows | 3 |
| `count()` | Nonmissing values | 2 |
| `nunique()` | Different nonmissing values | 1 |

The second 8 is another measurement of the same value.
Replacing `None` with zero would give three measurements and two distinct values.

On a grouped column, call `size()`. On a single Series, read `size` without
parentheses to get its length.

(l20-named-report)=
(build-a-named-aggregation)=
### Name summary columns with agg()

Use [named aggregation](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/groupby.html#named-aggregation)
to calculate several statistics at once. In `output_name=("input_column", operation)`,
you choose the name for each result.

<div class="syntax-strip" role="group" aria-label="Name the result accepted, select the usable column, then sum its values within each group.">
<code><span class="syntax-result">accepted</span>=(<span class="syntax-select">"usable"</span>, <span class="syntax-iterate">"sum"</span>)</code>
<div class="syntax-key"><span class="syntax-result">output name</span><span class="syntax-select">input column</span><span class="syntax-iterate">operation</span></div>
</div>

- **Built-in calculation.** Pass a [pandas aggregation method](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/groupby.html#built-in-aggregation-methods)
  as a string. `"sum"` adds values and `"size"` counts rows.
- **Custom calculation.** Pass a function without quotes. A short
  <a href="lesson14.html#read-a-lambda-as-a-short-function">lambda expression</a>
  fits inside `.agg()` as it did in `sorted()` in Lesson 14.

How much did usable packet counts vary at each station?
`lambda counts: counts.max() - counts.min()` takes one station’s Series
and returns its **range**, the largest count minus the smallest.

```{code-cell} python
import pandas as pd

# Each row represents one satellite contact.
data = {
    "station": ["Summit", "Summit", "Mesa"],
    "usable": [18, 76, 9],
}
runs = pd.DataFrame(data)

# Produce one summary row per station.
report = runs.groupby("station", as_index=False).agg(
    accepted=("usable", "sum"),
    n_runs=("usable", "size"),

    # pandas passes one station's usable counts to the lambda.
    spread=("usable", lambda counts: counts.max() - counts.min()),
)

print(report)
```

Expected output

```text
  station  accepted  n_runs  spread
0    Mesa         9       1       0
1  Summit        94       2      58
```

The DataFrame has one row per station. Summit’s total is 18 + 76 = **94**
and its range is 76 − 18 = **58**. Mesa’s range is 9 − 9 = **0**.
One run tells us nothing about consistency.

**Try it.** Change `[18, 76, 9]` to `[32, 62, 9]`. Summit’s total stays
at 94 while `spread` drops to **30**.

By default, `groupby` sorts station names alphabetically, uses them as
the index and skips missing keys. Use `as_index=False` to keep `station`
as a column or `dropna=False` to include a group for missing keys.

### Check how missing values affect counts

:::{admonition} Browser experiment B · Compare size(), count() and nunique()
:class: experiment

The cell below shows the log **before** the second Summit reading
arrived. The shift is known for every run. Only `r5` lacks a packet count.
Which columns still include that run?
:::

```{code-cell} python
import pandas as pd

# Keep a row even when the packet count is unknown.
data = {
    "station": ["Summit", "Summit", "Mesa"],
    "shift": ["AM", "AM", "PM"],
    "usable": [18, None, 9],
}
runs = pd.DataFrame(data, index=["r4", "r5", "r6"])

# Count runs, recorded measurements and distinct shifts.
report = runs.groupby("station", as_index=False).agg(
    runs=("usable", "size"),
    recorded=("usable", "count"),
    shifts=("shift", "nunique"),
)

# Check the row count using a different column.
rows_by_station = runs.groupby("station")["shift"].size()

print(report)
print(rows_by_station.to_dict())
```

Expected output

```text
  station  runs  recorded  shifts
0    Mesa     1         1       1
1  Summit     2         1       1
{'Mesa': 1, 'Summit': 2}
```

Summit has two runs, one recorded packet count and one distinct shift.
The final printout shows the independent row counts from `size()`.

**Predict one change at a time.** Each edit carries forward in the model.
The Python cell and the CSV stay unchanged.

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

To verify the first change in Python, replace `None` with `0` in the
cell and rerun it. Only Summit’s `recorded` count rises, from 1 to 2.

**What counts as a repeat?** A station records one row per message.
Summit hears satellites A, A and B. Mesa hears B twice. How many
messages and how many distinct satellites does each station report?
A third message from B at Mesa changes just one of those counts.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P20.2</strong></a> · Count events and distinct connecting airports. Predict the effect of a return flight.</p>

(l20-look-up-a-category-that-might-be-absent)=
(look-up-a-category-that-might-be-absent)=
(handle-an-absent-category-with-get)=
### Choose a fallback for missing keys with dict.get()

For a Series of station names, `stations.value_counts()` returns run
counts with station names as index labels. `stations.value_counts().get("Ridge", 0)` returns the
count for Ridge or zero if absent.

If the caller needs a dictionary, `.to_dict()` makes each station a key.
The dictionary supports the same {ref}`lookup with a default <l04-get>`.

```{code-cell} python
import pandas as pd

stations = pd.Series(["Summit", "Summit", "Mesa"])

# Count runs by station and save the counts by name.
counts = stations.value_counts().to_dict()

# Use zero if the requested station is absent.
print(counts)
print(counts.get("Ridge", 0))
```

Expected output

```text
{'Summit': 2, 'Mesa': 1}
0
```

Ridge is absent. Zero makes sense for a complete file.
If Ridge never submitted a log, its count is unknown.
`counts.get("Ridge")` returns `None` for an absent key.

(make-a-tie-rule-explicit)=
(sort-a-summary-and-resolve-ties)=
### Sort by multiple columns and reset the index

In `sort_values`, pair each column with the `ascending` setting in
the same position. For this separate weekly report, rank by run count
from highest to lowest, then by station name from A to Z.

```{code-cell} python
import pandas as pd

# Two stations have the same number of runs.
data = {
    "station": ["Summit", "Mesa", "Ridge"],
    "runs": [7, 7, 3],
}
report = pd.DataFrame(data)

# Break ties in run count by station name.
ordered = report.sort_values(
    ["runs", "station"],
    ascending=[False, True],
)

# Compare the sorted row labels with a fresh index.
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

Mesa wins the alphabetical tie but keeps its original label `1`.
`reset_index(drop=True)` numbers the sorted rows from zero and discards
the old labels. Try [sorting](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.sort_values.html)
with `ascending=[False, False]`. Only the tied stations trade places.

(choose-the-denominator-before-averaging)=
(calculate-and-reuse-group-rates)=
(calculate-and-combine-group-rates)=
(compare-run-averages-with-the-overall-pass-rate)=
(l20-rate-weighting)=
## Compare a mean of rates with a pooled rate

When group sizes differ, decide {ref}`what gets equal weight <l09-denominator>`.

- **Each group.** Average the group rates with `rates.mean()`.
- **Each observation.** Divide total successes by total attempts for a **pooled rate**.

Summit received 18 usable packets out of 20 on `r4` and 76 out of 80
on `r5`. How does the average per run compare with the share of all 100 packets?

```{code-cell} python
import pandas as pd

# Use run IDs to pair each usable count with its total.
usable = pd.Series([18, 76], index=["r4", "r5"])
received = pd.Series([20, 80], index=["r4", "r5"])

# Give each run equal weight.
rates = usable / received
mean_run_rate = rates.mean()

# Give each packet equal weight.
pooled_rate = usable.sum() / received.sum()

# Compare the two individual rates with both overall rates.
print(rates.tolist())
print(mean_run_rate)
print(pooled_rate)
```

Expected output

```text
[0.9, 0.95]
0.925
0.94
```

| Unit given equal weight | Calculation | Result |
|---|---|---:|
| Run | (90% + 95%) ÷ 2 | 92.5% |
| Packet | (18 + 76) ÷ (20 + 80) | 94% |

The mean weights both runs equally. In the pooled rate, `r5` supplies 80%
of packets, pulling the result toward 95%. Equal packet counts would
make the rates agree.

No packets means an undefined rate. A rate of 0% means every packet failed.

## Reuse a groupby() calculation

(reuse-a-calculation-for-different-keys)=
(refactor-repeated-calculations-by-changing-the-group-key)=
(refactor-repeated-calculations-into-a-function)=
### Pass the grouping column as a parameter

When two expressions differ only in the grouping column, make that
column a function parameter. Here `above_limit` records whether a run
exceeded two rejections. Which part of each expression stays the same?

| Group by | Expression |
|---|---|
| Station | `runs.groupby("station")[["received", "usable"]].sum()` |
| Review threshold | `runs.groupby("above_limit")[["received", "usable"]].sum()` |

<figure class="lesson-flow">
<figcaption>Read <code>frame.groupby(key)[["received", "usable"]].sum()</code></figcaption>
<ol>
<li><strong><code>groupby(key)</code></strong><span>Form one group per distinct key.</span></li>
<li><strong><code>[["received", "usable"]]</code></strong><span>Select both count columns. The inner brackets make a list.</span></li>
<li><strong><code>.sum()</code></strong><span>Total each column separately within its group.</span></li>
</ol>
</figure>

:::{admonition} Browser experiment C · Reuse a function with different group keys
:class: experiment

Use one helper for both summaries. First locate the two Summit runs.
If you group by `"above_limit"` instead, which runs will share a row?
:::

```{code-cell} python
import pandas as pd


def packet_totals(frame, key):
    # Sum both counts within the groups the caller chooses.
    return frame.groupby(key)[["received", "usable"]].sum()


# Add the usable count and the review flag for each run.
runs = pd.read_csv("lesson20_runs.csv", index_col="run")
runs["usable"] = runs["received"] - runs["rejected"]
runs["above_limit"] = runs["rejected"] > 2

# Change only the column that defines the groups.
print(packet_totals(runs, "station"))
print(packet_totals(runs, "above_limit"))
```

Expected output

```text
         received  usable
station
Mesa           10       9
Summit        100      94
             received  usable
above_limit
False              30      27
True               80      76
```

Runs `r4` and `r6` at different stations both fall within the limit.
Their `False` row has 20 + 10 received and 18 + 9 usable.
Check that both reports account for 110 received packets.

Change `> 2` to `>= 2`. Run `r4` joins `r5`, bringing the `True` group
to 100 received. Station membership and totals stay fixed.

### Group by two columns

Pass `groupby` a list of column names to keep rows together only
when **all** keys match. To split each station’s counts by the review
threshold, pass the same list to `packet_totals`.

```{code-cell} python
import pandas as pd


def packet_totals(frame, key):
    # Sum both counts for each combination of key values.
    return frame.groupby(key)[["received", "usable"]].sum()


# Use the rejection count to flag runs for review.
runs = pd.read_csv("lesson20_runs.csv", index_col="run")
runs["usable"] = runs["received"] - runs["rejected"]
runs["above_limit"] = runs["rejected"] > 2

# Separate the flagged runs within each station.
totals = packet_totals(runs, ["station", "above_limit"])

# Display both group keys as columns.
print(totals.reset_index())
```

Expected output

```text
  station  above_limit  received  usable
0    Mesa        False        10       9
1  Summit        False        20      18
2  Summit         True        80      76
```

Summit now spans two rows. A second Summit run above the limit would
join the last row. Here `reset_index()` moves the group labels into
columns so you can read both keys beside their totals.

(give-the-caller-enough-information-to-combine-groups)=
(handover-check)=
(keep-counts-for-combining-groups)=
### Preserve totals for pooled rates

Returning [grouped totals](https://learningds.org/ch/06/pandas_aggregating.html)
supports both rates. Summit’s 94% and Mesa’s 90% average to **92%** per
station. Pooling packets gives `(94 + 9) / (100 + 10)`, about **93.6%**.

A third station reports 100%. To update the pooled rate you need its
volume. One success in one attempt carries less weight than 1,000 in 1,000.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P20.3</strong></a> · Pool two days of flights at Colorado Springs. What if one day has no events?</p>

(when-does-the-travel-desk-need-someone)=
(apply-column-operations-and-grouping-to-flight-records)=
## Filter rows and compare group summaries

The [Bureau of Transportation Statistics](https://www.transtats.bts.gov/Fields.asp?gnoyr_VQ=FGJ)
sample covers flights departing March 1–14, 2025. Each row represents
one local event. A Colorado Springs (COS) to Denver (DEN) flight gives
two rows, a departure at COS and an arrival at DEN.

Here staff help travelers 60 minutes before departure or 15 minutes
after arrival. For a `ScheduledTime` of 07:15, `SupportTime` is **06:15**
for a departure and **07:30** for an arrival.

(l20-text-labels)=
(l20-repair-a-selection-from-lesson-17)=
(extract-a-number-from-each-text-label)=
(repair-a-selection-from-lesson-17)=
(slice-clock-strings-and-filter-rows-by-hour)=
### Slice strings with .str and filter rows with .loc

Use `.str[:2]` to read the hour from each four-digit clock string.

Use `frame.loc[mask, column]` to select a column from matching rows.
Combine {ref}`two conditions <l17-combine-conditions-one-row-at-a-time>`
with `&` and put each comparison in parentheses.

Which events need **support at COS in the 07:00 hour**?
Predict the IDs from these illustrative rows, then check which clock
the code uses.

| Event | Scheduled | Support |
|---|---|---|
| A · COS departure | `0810` | `0710` |
| B · COS arrival | `0715` | `0730` |
| C · DEN arrival | `0645` | `0700` |
| D · COS departure | `0750` | `0650` |

```{code-cell} python
import pandas as pd

# Keep both clocks for each arrival or departure.
data = {
    "id": ["A", "B", "C", "D"],
    "Airport": ["COS", "COS", "DEN", "COS"],
    "Direction": ["Departure", "Arrival", "Arrival", "Departure"],
    "ScheduledTime": ["0810", "0715", "0645", "0750"],
    "SupportTime": ["0710", "0730", "0700", "0650"],
}
board = pd.DataFrame(data)

# Read the hour from one clock and check the airport too.
hour = board["ScheduledTime"].str[:2]
chosen = (board["Airport"] == "COS") & (hour == "07")

# Display the matching IDs to check individual events.
selected_ids = board.loc[chosen, "id"]
print(selected_ids.tolist())
```

Expected output

```text
['B', 'D']
```

The code selects **scheduled** hours. Change `"ScheduledTime"` to
`"SupportTime"` in the `hour` assignment. The result becomes `['A', 'B']`.
A needs help at 07:10 and D at 06:50. C is at DEN. Both versions
return two rows, so check the IDs as well as the count.

(count-events-and-distinct-airports)=
### Count rows and distinct values within a group

A local desk can count events with `size()` and distinct destinations or
origins with `nunique()` on the other-airport ID. A single round trip
involves the same two airports in both directions. Grouping by local
airport keeps its arrival and departure together. Adding direction
to the group key separates them.

(count-all-events-or-only-the-marked-ones)=
(choose-the-denominator)=
(compare-counts-and-rates-across-groups)=
### Count Boolean flags and compare group rates

For a Boolean column, `sum()` counts the `True` values. Imagine five
event cards sorted by support hour. Mark a card once if the flight was
cancelled, diverted or at least 15 minutes late.

<figure class="lesson-dots">
<figcaption>Each circle is a scheduled event in its support hour. Filled circles mark interruptions or delays of at least 15 minutes.</figcaption>
<div><strong>07:00</strong><span aria-hidden="true"><i class="marked"></i><i></i><i class="marked"></i><i></i></span><b>2 of 4 · 50%</b></div>
<div><strong>08:00</strong><span aria-hidden="true"><i class="marked"></i></span><b>1 of 1 · 100%</b></div>
</figure>

```{code-cell} python
import pandas as pd

# Record one flag per event, including unaffected events.
data = {
    "hour": [7, 7, 7, 7, 8],
    "dot": [True, False, True, False, True],
}
cards = pd.DataFrame(data)

# Compare all rows with the number of true flags per hour.
flags_by_hour = cards.groupby("hour")["dot"]
all_events = flags_by_hour.size()
affected_events = flags_by_hour.sum()

# Keep hour labels visible beside each count.
print(all_events.to_dict())
print(affected_events.to_dict())
```

Expected output

```text
{7: 4, 8: 1}
{7: 2, 8: 1}
```

The first line counts cards and the second counts dots. At 07:00 there
are more affected events, but at 08:00 a larger share is affected.
That 100% rests on just one event.

Apply the {ref}`same weighting choice <l20-rate-weighting>` to the two hours.
The mean of the hourly rates is (50% + 100%) ÷ 2 = **75%**. The pooled
rate gives each event equal weight, so it is **3 out of 5, or 60%**.

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| A notebook fails after restart | A name came from an earlier session. | Run from the top. Move the missing definition above its first use. |
| A new column is unexpectedly empty | The index holds station names instead of run IDs. | Compare both indexes. Try `transform("sum")` for totals beside each run. |
| The output says `SeriesGroupBy` | You displayed a grouped column before choosing a calculation. | Use `.sum()` for one total per group or `.transform("sum")` for a total beside each original row. |
| A group is missing | Some key values are blank. | Compare the groups with and without `dropna=False`. |
| A total is correct but individual rows are wrong | Converting a Series to a list discarded the labels. | Check a row that moved. Run `r4` should still have 18 usable packets. |

## Practice and preparation

**Ungraded practice.** In HW5, follow `practice/lesson20.md` and edit `practice/lesson20.ipynb`.

**PEX2 checkpoint · Ungraded.** Push Tasks 1–2 and their tests by the start of [Lesson 21](lesson21.ipynb). Show how your catalog finds crews by specialty and how you tested a handoff between flights.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW5 | Follow `lesson20.md`, complete `lesson20.py` and record help in `DOCUMENTATION.md`. | Due before class at Lesson 23 |
| PEX2 | Submit the completed exercise in its own repository. | Due before class at Lesson 23 |

(l20-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-20">
<summary><strong>Calculate running totals by group with cumsum()</strong><span>Optional · Ungraded · 3 min</span></summary>

Two ground stations, Summit and Mesa, each need 90 usable satellite
messages (packets). Each row below records one contact, or **run**.
Summit receives 18 usable packets on its first run and 76 on its second.
Mesa receives 9 on its first run. **Which run first brings a station to 90?**

A **cumulative sum** adds each value to the total so far. Grouping by
station before calling `cumsum()` gives each station its own running
total. Put the rows in time order first. Compare the result with
`transform("sum")`, which repeats each station’s final total on every run.

```{code-cell} python
import pandas as pd

# Keep the runs in the order the station reported them.
data = {
    "station": ["Summit", "Summit", "Mesa"],
    "usable": [18, 76, 9],
}
runs = pd.DataFrame(data, index=["r4", "r5", "r6"])

# Track usable packets separately for each station.
by_station = runs.groupby("station")["usable"]

# Compare the final total with the total known at each run.
final_totals = by_station.transform("sum")
running_totals = by_station.cumsum()

# Inspect the two totals at each run ID.
print(final_totals.to_dict())
print(running_totals.to_dict())
```

Expected output

```text
{'r4': 94, 'r5': 94, 'r6': 9}
{'r4': 18, 'r5': 94, 'r6': 9}
```

Both lines keep the run IDs. The first repeats the **final** total.
The second shows what the team knew **at the end of each run**.
Summit had 18 packets after `r4`. It first reached the target at `r5`
when another 76 brought the total to 94.

**Try it.** Replace `by_station.cumsum()` with `runs["usable"].cumsum()`.
What number appears beside Mesa’s first run, `r6`?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The last value becomes `103`. The new expression keeps one running
total for the entire log, so Mesa’s 9 packets are added to Summit’s 94.
Reading that number as Mesa’s own count would trigger a false alert.

</details>

[pandas · Running totals within groups](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.core.groupby.SeriesGroupBy.cumsum.html)

</details>
