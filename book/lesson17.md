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

# Lesson 17 · pandas DataFrames and selection

**Complete the controlled PEX1 code review first.** Keep the TeachBook and your repository closed during the review.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Create and inspect pandas Series and DataFrames from common data sources.
2. Select and filter rows and columns using labels, positions, and Boolean conditions.
3. Interpret DataFrame structure, data types, indexes, and missing values.
4. Compare pandas operations with equivalent Python or NumPy approaches.
5. Diagnose common indexing, typing, and selection errors.
:::

## Vocabulary and pandas syntax

| Term | Meaning | Example |
|---|---|---|
| **Alignment** | Matching values to records by their labels | Assign a Series with Jo’s 9 and Li’s 7 to a table ordered Li, Jo. Pandas matches the row labels and writes 7 in the first row and 9 in the second. |
| **Axis** | A direction in a table | A temperature table has one row per day and one column per station. Averaging down the rows gives one mean per station. Averaging across the columns gives one per day. |
| **Boolean mask** | One true or false decision per item | For scores `[12, 5]`, the mask for scores below 10 is `[False, True]`. Applying the mask keeps only `5`. |
| **DataFrame** | A table of rows and columns | In a flight table with rows `("DEN", 0)` and `("COS", 15)`, selecting the `"delay"` column gives 0 and 15 minutes in flight order. |
| **dtype** | The data type used to store values in a Series | A pandas Series of whole counts such as `12` and `5` can have the integer dtype `int64`. |
| **Index** | The ordered labels on an axis | If the row labels are `42, 17, 1`, the first row has label `42`. |
| **NaN** | A floating-point value meaning “not a number” | If a rain gauge misses an hour, pandas can store `NaN` for that reading. A measured `0` means no rain fell. |
| **Position** | A zero-based offset in the current order | With row labels `42, 17, 1`, position `1` selects the second row, labeled `17`. |
| **Series** | A one-dimensional collection of labeled values | In a pandas Series with labels `"Mon"` and `"Tue"` and values `[4, 7]`, you can look up Tuesday’s value by its label and get `7`. |
| **Shape** | The size of each dimension | A table of three flights with two columns, departure and arrival, has shape `(3, 2)`. |

### Reading pandas expressions

Page 1 of the {download}`CS 212 pandas reference (PDF) <downloads/pandas-cheat-sheet.pdf>`
shows two ways to reach a light reading. Compare `.loc` for labels with
`.iloc` for positions, then predict what sorting changes.

Python programmers commonly use `import pandas as pd` to give the
package a short name. A method call such as `table.head(2)` uses
parentheses. Selection with `table.iloc[:2]` uses brackets. Both
return the first two rows of a DataFrame called `table`.

| Expression | What to look for |
|---|---|
| `pd.Series([4, 7], index=["A", "B"])` | After `import pandas as pd`, build a Series that pairs label `"A"` with `4` and `"B"` with `7`. |
| `pd.DataFrame({"km": [5]}, index=["A"])` | After `import pandas as pd`, create a one-row table with row label `"A"`, column `"km"` and value `5`. |
| `pd.read_csv("scores.csv", index_col="id")` | Suppose `scores.csv` has header `id,score` and row `42,9`. After `import pandas as pd`, the call creates a DataFrame with row label `42` and one data column, `score`, containing `9`. |
| `df.head(2)` | For a DataFrame `df` with ten rows, return a two-row preview. Omitting the argument returns the first five. |
| `df.index` and `df.columns` | For a DataFrame `df` with row `"Mon"` and column `"rain"`, these attributes give the row labels and column names, respectively. |
| `df.shape` and `df.dtypes` | For a DataFrame `df` with two rows and one integer column, these attributes give `(2, 1)` and a Series listing the column’s integer type. |
| `df["speed"]` | For a DataFrame `df` with one `"speed"` column, select that column as a Series. It keeps the original row labels. |
| `df.loc[7, "city"]` | If row label `7` of a DataFrame `df` has `"Denver"` in column `"city"`, the label lookup returns `"Denver"` regardless of row position. |
| `df.iloc[1, 0]` | In a DataFrame `df` whose first column holds `"A"`, then `"B"`, this returns `"B"`. Counting starts at zero on both axes. |
| `s.isna()` and `s.notna()` | For a Series `s` with `[0, None]`, the two Boolean Series give `[False, True]` for missing values and `[True, False]` for recorded values. |
| `flags.sum()` and `flags.any()` | For a Boolean Series `flags` with `[False, True, True]`, the sum is `2` because each true value counts as one. At least one is true, so `any()` returns `True`. |


(setup-17)=
## Install pandas

In VS Code, select your course interpreter and open a new terminal.
Run the two commands below. If you installed this version
of NumPy in Lesson 4, pip will reuse it.

The first command installs the two libraries for the selected interpreter.
The second runs the Python statements inside the quotes and exits. The
semicolon separates the import from the call to `print`. You can read
`pd.__version__` without parentheses because the module stores the
version as text.

```sh
python -m pip install numpy==2.4.6 pandas==2.2.3
python -c "import pandas as pd; print(pd.__version__)"
```

Check for `2.2.3`. The {ref}`Live Code <browser-live>` examples use a
separate browser environment. The first pandas import there may display
a PyArrow warning. Look below it for the table. These exercises run
without installing PyArrow.

## Read the axes before the values

### Count data columns separately from the index

A curator wants to follow up on exhibits with fewer than ten visitors.
Two mistakes would send the curator to the wrong gallery. A broken
counter could look like a count of zero, or a change in report order
could move a count away from its exhibit name.

Keep each gallery name and count together in one DataFrame row.
Use the exhibit ID as the row label so the curator can find that
gallery even after sorting.

The exhibit IDs form the index. The position column below helps you
count rows. The DataFrame itself has just two data columns.

| Position | Index label (ID) | Gallery | Visitors |
|---:|---:|---|---:|
| 0 | **42** | Glass | 18 |
| 1 | **17** | Maps | 0 |
| 2 | **1** | Textiles | missing |

ID 1 identifies Textiles. Position 1 identifies Maps, the second row.
The frame’s shape is `(3, 2)` because each of the three exhibits has
two data fields, `gallery` and `visitors`. The Maps counter recorded zero.
The Textiles counter went offline. Replacing that missing count with
zero would claim that nobody visited. Only Maps belongs on the curator’s
list so far. Textiles needs a counter check.

Use `pd.DataFrame(data, index=ids)` to build the gallery table.
Each list in `data` supplies one column. The first entry in every
list belongs to the first ID. Use `None` for the missing report.

Read `exhibits["visitors"]` as “select one column.” That gives a Series
with an exhibit ID beside each count. Its `.isna()` method marks
missing values. The final `flags.tolist()` keeps just the flags in
row order, leaving the IDs out of the printed list.

```{code-cell} python
import pandas as pd

# Keep the IDs, visitor counts and gallery names in matching order.
ids = [42, 17, 1]
values = [18, 0, None]
data = {"gallery": ["Glass", "Maps", "Textiles"], "visitors": values}

# Use the IDs as row labels instead of numbering rows from zero.
exhibits = pd.DataFrame(data, index=ids)

# Mark each missing value in the visitor column.
counts = exhibits["visitors"]
flags = counts.isna()

# Compare the flags with the original rows.
print(exhibits)
print(flags.tolist())
```

Expected output

```text
     gallery  visitors
42     Glass      18.0
17      Maps       0.0
1   Textiles       NaN
[False, False, True]
```

Only the last flag is `True`. Textiles has a missing count (`NaN`).
The middle flag is `False` because zero is a recorded value.

If you create this table without specifying an index, pandas labels
the rows `0, 1, 2`. The labels and positions then happen to agree.
Using the exhibit IDs makes the distinction visible.

### Build a labeled column

Start with just the gallery names. Give the Series the exhibit IDs as
its index. The two lists must be the same length. Use `names.loc[label]`
to look up an ID and `names.iloc[position]` to count from zero.
Predict which name you get for ID 17 and which you get at position 1.

```{code-cell} python
import pandas as pd

# Pair each gallery name with its own ID.
names = pd.Series(["Glass", "Maps", "Textiles"], index=[42, 17, 1])

# Compare a label lookup with a position lookup.
print(names.loc[17])
print(names.iloc[1])
```

Expected output

```text
Maps
Maps
```

Both lookups select the second name because it received the second
label, 17. Change only the first lookup to `names.loc[1]`. It now
prints `Textiles` because 1 labels the third gallery. The second
lookup still prints `Maps`.

Compare `names.index.tolist()` with `names.tolist()`. The first gives
the labels `[42, 17, 1]`. The second gives only the values
`["Glass", "Maps", "Textiles"]`. A plain list of names loses the
information needed to look up a gallery by ID.

[pandas · Series and DataFrames](https://pandas.pydata.org/pandas-docs/version/2.2.3/getting_started/intro_tutorials/01_table_oriented.html)

(l17-read-a-table-from-csv)=
### Read a table from CSV

In {ref}`Lesson 3 <l03-read-the-header-before-processing-data>`, you took the header
from `csv.reader` with `next` and converted individual fields in a loop.
Here `pd.read_csv` uses the header for column names and infers a type
for each column.

The last record in this file ends in a comma. That leaves the visitor field empty.
Compare the last two records. The Maps gallery reported zero visitors.
The Textiles gallery sent no count. The preview shows each CSV field
as text, before pandas chooses column types.

<!-- sample: lesson17_exhibits.csv -->

<details><summary>Compare the second file, with a recorded zero for Textiles</summary>

<!-- sample: lesson17_zero.csv -->

</details>

**Choose where to run.** {ref}`Live Code <browser-live>` can open
either file directly. In VS Code, download both files and run your script
from their folder. If a PyArrow warning appears on the first import,
look below it for the table and counts.

<figure class="lesson-flow">
<figcaption>First inspection of a CSV file</figcaption>
<ol>
<li><strong>Identify the rows</strong><span>Read the header. <code>index_col="id"</code> uses exhibit IDs as row labels.</span></li>
<li><strong>Check dimensions</strong><span>Compare the preview from <code>head()</code> with <code>shape</code> for the entire table.</span></li>
<li><strong>Inspect the data</strong><span>Read <code>dtypes</code> and count missing entries. A blank can change a column’s type.</span></li>
</ol>
</figure>

The Series `exhibits.dtypes` pairs each column name with a data
type. Calling `.to_dict()` on it makes those pairs easy to inspect
as a Python dictionary.

**What does `exhibits["visitors"].isna().sum()` count?** The brackets
select visitor counts. Then `isna()` turns each count into a missing-value
flag. The final `sum()` counts true flags, so the result measures
missing entries.

:::{admonition} Browser experiment A · Inspect a missing observation
:class: experiment

Predict the shape and the number of missing visitor counts. Run the
cell. Then change only the filename to `"lesson17_zero.csv"` and rerun.
Compare the shape, missing count and type of the `visitors` column.
:::

```{code-cell} python
import pandas as pd

# Ask pandas to take row labels from the id field.
exhibits = pd.read_csv("lesson17_exhibits.csv", index_col="id")

# Compare the preview with the dimensions of the full table.
print(exhibits.head())
print("Shape", exhibits.shape)

# Check the whole table, even when the preview is short.
print("Column types", exhibits.dtypes.to_dict())
print("Missing counts", exhibits["visitors"].isna().sum())
```

Expected output

```text
     gallery  visitors
id
42     Glass      18.0
17      Maps       0.0
1   Textiles       NaN
Shape (3, 2)
Column types {'gallery': dtype('O'), 'visitors': dtype('float64')}
Missing counts 1
```

Both runs give shape `(3, 2)`. The `id` field labels the rows, leaving
`gallery` and `visitors` as the two data columns. Read `dtype('O')` beside
`gallery` as `object`, a storage type that can hold Python strings.

| Last visitor field | Values in `visitors` | dtype | Recorded | Missing |
|---|---|---|---:|---:|
| Empty | `18.0`, `0.0`, `NaN` | `float64` | 2 | 1 |
| `0` | `18`, `0`, `0` | `int64` | 3 | 0 |

With the empty field, pandas uses a floating-point column so it can
store `NaN` alongside the two counts. With three whole numbers, pandas
infers an integer column. In that second file both Maps and Textiles
qualify for the visit review. Treat the two files as different reports.
A blank alone gives you no reason to enter a zero.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P17.1</strong></a> · Pair each exposure time with its photo ID. Swap the first two pairs. Which lookup still finds the same photo?</p>

### Trace a chain of pandas operations

Back in the gallery table, read `exhibits["visitors"].isna().sum()` from left to right. Each
operation acts on the previous result. Break the chain into named
steps when you need to inspect an intermediate value.

| Step in the original run | Result | What the result represents |
|---|---|---|
| `counts = exhibits["visitors"]` | `18.0, 0.0, NaN` | One value per ID, in order 42, 17, 1 |
| `missing = counts.isna()` | `False, False, True` | One flag per ID, with the same labels |
| `missing.sum()` | `1` | One missing count across the whole column |
| `missing.any()` | `True` | At least one count is missing |

In `lesson17_zero.csv`, the recorded zero makes the last
flag `False`. The sum is now `0` and `missing.any()` is `False`.
The length `len(counts)` stays at three, while `counts.count()` rises
from two recorded values to three. Compare the two operations carefully.
`counts.count()` counts recorded measurements, including zero.
`missing.sum()` counts `True` flags, just as in Lesson 14’s search
example. Here each `True` means one measurement is absent.

**Before converting a single reading**, test for missing data with
`pd.isna(value)`. A truth test like `if value:` would discard a valid
zero. With the floating-point values in this file it would also keep
`NaN`, since `bool(float("nan"))` is `True`. Equality is unreliable
too. For `NaN`, even `value == value` is `False`.

| Reading | `pd.isna(value)` | What happens with `int(value)`? |
|---|---|---|
| `18.0` or `0.0` | `False` | A recorded whole-number count becomes `18` or `0`. |
| `NaN` | `True` | Conversion raises `ValueError`. |
| `18.7` | `False` | Conversion silently drops the fraction. Check that whole numbers make sense first. |

[pandas · Reading CSV files](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.read_csv.html) · [Testing whether any flag is true](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.any.html)

### Select a column or a table

Both expressions select the same three
gallery names from `exhibits`. The outer brackets tell pandas to make
a selection. In `exhibits["gallery"]`, you supply one label. In
`exhibits[["gallery"]]`, the inner brackets build a list of labels.
Think of `columns = ["gallery"]` followed by `exhibits[columns]`.
Predict what happens to the number of dimensions in each result.

```{code-cell} python
import pandas as pd

# Keep the IDs, visitor counts and gallery names in matching order.
ids = [42, 17, 1]
values = [18, 0, None]
data = {"gallery": ["Glass", "Maps", "Textiles"], "visitors": values}

# Use the IDs as row labels instead of numbering rows from zero.
exhibits = pd.DataFrame(data, index=ids)

# A single label selects a Series.
names = exhibits["gallery"]
print(names.shape)
print(names.index.tolist())

# A list of labels keeps the column axis.
table = exhibits[["gallery"]]
print(table.shape)
print(table.columns.tolist())
```

Expected output

```text
(3,)
[42, 17, 1]
(3, 1)
['gallery']
```

The comma in `(3,)` marks a tuple with one entry. The second shape, `(3, 1)`, gives both the row count and the column count.

The two selections contain the same names. Which one can you pass to
a function that reads `table.columns`? The DataFrame keeps the column
label `"gallery"` on its own axis. A Series has only the row axis, so
`names.columns` would raise `AttributeError`.

### Build a table from records

When the data is already in Python, match the constructor arguments
to its layout. These two examples build the same table. Predict the
column labels and the shape before moving the IDs into the index.

```{code-cell} python
import pandas as pd

# Supply one list per column.
data = {
    "id": [3, 9],
    "wing": ["East", "West"]
}
wings = pd.DataFrame(data)
print(wings)

# Supply one tuple per row.
records = [
    (3, "East"), (9, "West")
]

# Name the fields in order.
wings = pd.DataFrame(
    records,
    columns=["id", "wing"]
)
print(wings)
```

Expected output

```text
   id  wing
0   3  East
1   9  West
   id  wing
0   3  East
1   9  West
```

The dictionary keys become column labels. The first item in each list contributes to the first row. In the second version each tuple supplies a whole row, so `columns` names the fields in tuple order.

Both versions start with shape `(2, 2)`. The call `wings.set_index("id")`
returns a new table with the IDs as row labels. Predict how many data
columns remain.

```{code-cell} python
import pandas as pd

# Supply one list per column.
data = {
    "id": [3, 9],
    "wing": ["East", "West"]
}
wings = pd.DataFrame(data)

# Move the IDs out of the data columns and into the row labels.
wings = wings.set_index("id")
print(wings.index.name, wings.index.tolist())
print(wings.shape, wings.columns.tolist())
```

Expected output

```text
id [3, 9]
(2, 1) ['wing']
```

The IDs now label the two rows, leaving `wing` as the only data
column. If you omit `wings =`, the name
`wings` still refers to the original two-column table.

(l17-recover-numbers-from-a-text-column)=
### Recover numbers from a text column

The museum also logs the length of individual visits in minutes. A
visitor log uses `"?"` to mark a missing duration. The entries in
the log are strings, so a numerical comparison such as `minutes < 10`
would raise `TypeError`. Use `pd.to_numeric` to parse the numbers.
Predict which entries survive conversion and how many observations
remain. Compare `"0"` with `"?"`.

```{code-cell} python
import pandas as pd

minutes = pd.Series(["12", "?", "8", "0"])

# Mark text that cannot become a number as missing.
numeric = pd.to_numeric(minutes, errors="coerce")

# Compare the converted values, missing flags and recorded count.
print(numeric.tolist())
print(numeric.isna().tolist())
print(numeric.count())
```

Expected output

```text
[12.0, nan, 8.0, 0.0]
[False, True, False, False]
3
```

The argument `errors="coerce"` makes an unparseable entry missing in
the result. The original `minutes` Series still holds the text.
The mask from `numeric.isna()` marks the position of `"?"` with `True`.
The result of `numeric.count()` still includes zero.

Change `"8"` to `"8 min"`. The final count drops from 3 to 2.
You now have two missing values, although only one was missing in the
source. To find out why, inspect the original strings before doing any
calculations with the converted numbers.

Recall {ref}`Lesson 4’s NumPy masks <l04-boolean-masks-and-shared-storage>`.
Each position gets a flag. A pandas Series also keeps a label with
each flag. To recover the source of a missing number, use
`minutes.loc[mask]`. This selects the original text at each label
whose flag is `True`. Compare {ref}`decisions and matches <l14-keep-a-decision-for-every-query-or-keep-only-the-matches>`
after changing `"8"` to `"8 min"`.

| Expression | What you get |
|---|---|
| `numeric.isna()` | Four decisions in order, `False`, `True`, `True`, `False`. |
| `minutes.loc[numeric.isna()]` | The original text at the two labels marked `True`, `"?"` and `"8 min"`. |

Read the second expression from the inside out. Build the mask from
the converted numbers, then use `.loc` to retrieve the original text
at each matching label. The `"?"` marks an unknown duration. The text
`"8 min"` records a number with a unit, so it may be
recoverable once you verify the expected unit.

[pandas · Missing data](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/missing_data.html) · [Converting to numbers](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.to_numeric.html)

## Choose an ID or a position

### Plan a selection

Start with a request in plain language. “Find the gallery for exhibit 1”
and “report the second gallery” both involve the integer 1, but only
the first answer should stay the same when rows move.

| Decision | Find the gallery for exhibit 1 | Report the second gallery |
|---|---|---|
| Identify the row | ID 1 is a label. Use `.loc`. | The second row is at position 1. Use `.iloc`. |
| Identify the column | Its label is `"gallery"`. | It is the first data column, at position 0. |
| Predict the result | One name, independent of row order | One name, dependent on row order |
| Check the choice | Move exhibit 1 and look it up again. | Move a different gallery into the second row. |

For a request based on a condition such as “fewer than 10 visitors,”
you need one decision per row. A Boolean mask supplies those decisions.

(l17-read-row-and-column-selectors-from-left-to-right)=
### Read row and column selectors from left to right

The table has IDs `[42, 17, 1]` and columns `gallery` and `visitors`. Find the gallery for exhibit 1.

<div class="syntax-strip" role="group" aria-label="Use loc with a row label followed by a column label. The first selects exhibit ID 1 and the second selects the gallery field.">
<code>exhibits.<span class="syntax-iterate">loc</span>[<span class="syntax-result">1</span>, <span class="syntax-select">"gallery"</span>]</code>
<div class="syntax-key"><span class="syntax-iterate">label lookup</span><span class="syntax-result">row selector</span><span class="syntax-select">column selector</span></div>
</div>

Both `.loc` and `.iloc` take rows first and columns second. A colon
alone selects the entire axis. For example, `exhibits.loc[:, "gallery"]`
selects the gallery column for every row. In the original exhibit table,
ID 1 and position 1 identify different rows.

```{code-cell} python
import pandas as pd

# Keep the IDs, visitor counts and gallery names in matching order.
ids = [42, 17, 1]
values = [18, 0, None]
data = {"gallery": ["Glass", "Maps", "Textiles"], "visitors": values}

# Use the IDs as row labels instead of numbering rows from zero.
exhibits = pd.DataFrame(data, index=ids)

# Select by label.
print(exhibits.loc[1, "gallery"])

# Include both endpoint labels.
part = exhibits.loc[42:17, "gallery"]
print(part.tolist())

# Count positions from zero.
print(exhibits.iloc[1, 0])

# Stop before position 2.
part = exhibits.iloc[0:2, 0]
print(part.tolist())
```

Expected output

```text
Textiles
['Glass', 'Maps']
Maps
['Glass', 'Maps']
```

The IDs are ordered `[42, 17, 1]`. **Two paths reach the same first two rows.**

- **Labels** · `42:17` starts at ID 42 and includes ID 17. Those IDs
  are adjacent in the table.
- **Positions** · `0:2` takes positions 0 and 1. It stops before 2.

Each **slice** above stores a Series with the original IDs in `part`.
`part.tolist()` returns just its values as a Python list. The
single-cell lookups return individual strings. Use `exhibits.iloc[:2]`
to keep both data columns in a DataFrame.

**Change the order below.** `report = exhibits.loc[order]` selects all
columns in the requested row order and leaves `exhibits` unchanged.
Track the **ID** and **position** markers separately. Find the order in
which both lookups select the same gallery. Data columns start at zero.
Row labels sit outside those columns.

<div class="l04-map b2-lab b2-code-buttons" data-gallery-demo role="group" aria-label="Compare selection by exhibit ID with selection by row position">
<div class="l04-controls" hidden>
<div role="group" aria-label="Choose report row order"><button type="button">[42, 17, 1]</button><button type="button">[17, 42, 1]</button><button type="button">[1, 42, 17]</button><button type="button">[42, 1, 17]</button></div>
</div>
<table aria-label="Same galleries in a different row order">
<thead><tr><th scope="col">Position</th><th scope="col">ID</th><th scope="col">gallery (0)</th><th scope="col">visitors (1)</th><th scope="col">Selected by</th></tr></thead>
<tbody>
<tr><th scope="row">0</th><td>42</td><td>Glass</td><td>18</td><td>—</td></tr>
<tr><th scope="row">1</th><td>17</td><td>Maps</td><td>0</td><td>Position</td></tr>
<tr><th scope="row">2</th><td>1</td><td>Textiles</td><td>NaN</td><td>ID</td></tr>
</tbody>
</table>
<div class="b2-pair">
<div><code>report.loc[1, "gallery"]</code><strong data-loc>Textiles</strong></div>
<div><code>report.iloc[1, 0]</code><strong data-iloc>Maps</strong></div>
</div>
<div role="status" aria-atomic="true">ID 1 is at position 2. Position 1 holds Maps, the exhibit with ID 17.</div>
</div>

:::{admonition} Browser experiment B · Move the records
:class: experiment

Predict both gallery names. Change `order` to `[17, 42, 1]` and then
`[1, 42, 17]`. For each order, trace exhibit ID 1 and the second row
separately.
:::

```{code-cell} python
import pandas as pd

# Pair each row with a distinct exhibit ID.
exhibits = pd.DataFrame(
    {
        "gallery": ["Glass", "Maps", "Textiles"],
        "visitors": [18, 0, None],
    },
    index=[42, 17, 1],
)

# Choose the order of the rows by exhibit ID.
order = [42, 17, 1]
report = exhibits.loc[order]

# Compare label 1 with position 1 in the same table.
print(report)
print("ID 1", report.loc[1, "gallery"])
print("Second row", report.iloc[1, 0])
```

Expected output

```text
     gallery  visitors
42     Glass      18.0
17      Maps       0.0
1   Textiles       NaN
ID 1 Textiles
Second row Maps
```

The list `order` controls which exhibit occupies each position. Both
lookups succeed in each run. Check the names against the request.

| Row order | `.loc[1, "gallery"]` | `.iloc[1, 0]` |
|---|---|---|
| `[42, 17, 1]` | Textiles | Maps |
| `[17, 42, 1]` | Textiles | Glass |
| `[1, 42, 17]` | Textiles | Glass |

Label 1 follows Textiles through all three orders. The position lookup
changes from Maps to Glass when Glass moves into second place. The
last two runs agree because both keep Glass there. Swapping just the
outer rows cannot reveal a dependence on the middle position.

There is also a case that can hide the mistake. For `order = [42, 1, 17]`,
both lookups give `Textiles`. A test using only this order would pass
even if you used `.iloc` to answer the ID question. Include an order
where the target label and position differ.

(l17-predict-the-shape-of-a-selection)=
### Predict the shape of a selection

For unique labels, a single label removes that axis from the result.
A list of labels or a slice keeps the axis even if it selects just one
row or one column. Suppose a museum event planner
needs the number of seats in zone S for a calculation, then a one-row
table for a report. Apply the rule separately to the row selector and
the column selector.

```{code-cell} python
import pandas as pd

# Give each zone its own floor and seat count.
zones = pd.DataFrame(
    {"floor": [2, 1], "seats": [8, 12]},
    index=["N", "S"],
)

# Compare a single cell with two ways to select a row.
print(zones.loc["S", "seats"])
print(zones.loc["S"].shape)
print(zones.loc[["S"]].shape)
```

Expected output

```text
12
(2,)
(1, 2)
```

| Expression | Selector | Result |
|---|---|---|
| `zones.loc["S", "seats"]` | One row label and one column label | A **scalar** (one value), `12` |
| `zones.loc["S"]` | One row label | A Series indexed by `floor` and `seats` |
| `zones.loc[["S"]]` | A list containing one row label | A frame with one row and both columns |

**Compare two shapes.** Add `print(zones.loc[["S", "N", "S"], ["seats"]].shape)`
to the cell. The row selector sets the order and repeats `"S"`. Predict the
new shape if you replace `["seats"]` with `"seats"`, then try the change.

- **`["seats"]`** keeps a one-column DataFrame of shape `(3, 1)`.
- **`"seats"`** returns a Series of shape `(3,)`.

Both selections contain 12, 8 and 12 seats in that order. Adding the
selected values would give 32 seats. The two zones together
hold just 20. The extra 12 came from selecting zone S a second time.

**Check that labels are unique.** A table can contain repeated labels.
In the original `zones`, `zones.index.is_unique` is `True`. After the
selection `report = zones.loc[["S", "N", "S"], ["seats"]]`,
`report.index.is_unique` is `False`. The single label in `report.loc["S"]`
selects both S rows, so the result is a DataFrame of shape `(2, 1)`.

[pandas · Selecting a subset](https://pandas.pydata.org/pandas-docs/version/2.2.3/getting_started/intro_tutorials/03_subset_data.html) · [Duplicate labels](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/duplicates.html)

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P17.2</strong></a> · Check the shape and label order of a contact sheet with a repeated photo.</p>

## Make a decision for each row

### Build a mask from a comparison

Return to the curator’s request for galleries with a **recorded visitor
count below 10**. Break the rule into conditions you can inspect separately.
The first checks whether the counter reported a value. The second
compares that value to 10. A row must satisfy both.

| Gallery and count | Count is present | Count is below 10 | Keep row |
|---|---|---|---|
| Glass · 18 | True | False | No |
| Maps · 0 | True | True | Yes |
| Textiles · `NaN` | False | False | No |

First isolate the comparison. Suppose the Textiles counter now reports
7 visitors so all three counts are available. Compare how a Python list,
a NumPy array and a pandas Series represent the same decisions.

```{code-cell} python
import numpy as np
import pandas as pd

# Check one item at a time.
counts = [18, 0, 7]
print([n < 10 for n in counts])

# Compare the entire array.
a = np.array(counts)
print((a < 10).tolist())

# Label counts by exhibit ID.
counts = pd.Series(
    counts, index=[42, 17, 1]
)

# Show each ID with its flag.
print((counts < 10).to_dict())
```

Expected output

```text
[False, True, True]
[False, True, True]
{42: False, 17: True, 1: True}
```

The list and array give a flag for each position. The Series keeps the ID beside each flag.

(l17-combine-conditions-one-row-at-a-time)=
### Combine conditions one row at a time

For the pandas Series `counts`, let `present = counts.notna()` and
`small = counts < 10`. Both results are Series of flags indexed by
exhibit ID. These operators combine or reverse the flags for each ID.

| Expression | Keep a row when |
|---|---|
| `present & small` | Both flags are true. |
| <code>present &#124; small</code> | At least one flag is true. |
| `~present` | The count is missing. The `~` operator reverses each flag. |

Suppose the curator wants to see only galleries with 5 through 9 visitors.
For a Series containing `[18, 0, 7]`, `(counts >= 5) & (counts < 10)`
gives `[False, False, True]`. Only the 7 at Textiles meets both conditions.
Group each comparison in parentheses so Python evaluates it before `&`. Python's `and` and `or` require a single truth
value from the first Series. A Series can hold both true and false
flags, so pandas raises `ValueError`.

:::{admonition} Browser experiment C · Check the boundary
:class: experiment

In this table the Textiles count is missing again. A fourth gallery
has exactly 10 visitors. Predict its flag, then change `<` to `<=`.
Compare the selected IDs. For a third run, replace the entire `keep`
assignment with `keep = counts.isna() | (counts < 10)`. Which IDs now
appear on the follow-up list?
:::

```{code-cell} python
import pandas as pd

# Include both a missing report and a reading at the cutoff.
exhibits = pd.DataFrame(
    {
        "gallery": ["Glass", "Maps", "Textiles", "Prints"],
        "visitors": [18, 0, None, 10],
    },
    index=[42, 17, 1, 26],
)

# Require a recorded count below the cutoff.
counts = exhibits["visitors"]
keep = counts.notna() & (counts < 10)

# Inspect the decisions before examining the selected rows.
print("Decisions", keep.to_dict())
print(exhibits.loc[keep])
```

Expected output

```text
Decisions {42: False, 17: True, 1: False, 26: False}
   gallery  visitors
17    Maps       0.0
```

The `"visitors"` list uses Python’s `None` for the unrecorded count.
In this numeric column pandas represents it as `NaN`.
`counts.notna()` rejects that row. At Maps the recorded zero passes
both conditions. In this `float64` column, `NaN < 10` also gives
`False`. Writing `notna()` makes the requirement for a recorded
count explicit.

**Keep the flags or apply them?** `keep.to_dict()` shows all four decisions,
`{42: False, 17: True, 1: False, 26: False}`.

<figure class="lesson-flow">
<figcaption>Track the shape through the selection</figcaption>
<ol>
<li><strong><code>keep</code></strong><span>Shape <code>(4,)</code>. One flag for each exhibit.</span></li>
<li><strong><code>exhibits.loc[keep]</code></strong><span>Shape <code>(1, 2)</code>. ID 17 keeps both <code>gallery</code> and <code>visitors</code>.</span></li>
<li><strong>Change <code>&lt;</code> to <code>&lt;=</code></strong><span>Shape <code>(2, 2)</code>. The Prints row joins Maps.</span></li>
</ol>
</figure>

| Policy | Selected IDs | Reason |
|---|---|---|
| Recorded count below 10 | `[17]` | Zero is a valid observation. |
| Recorded count at most 10 | `[17, 26]` | Prints now meets the boundary. |
| Missing count or recorded count below 10 | `[17, 1]` | The new rule includes missing reports. |

The third policy uses `|`, so either condition can admit a row. Textiles
qualifies through `isna()` and Maps qualifies through `< 10`. This is a
list for follow-up. Calling it a list of low visitor counts would
misrepresent the missing reading. The visitor counts stay intact.

**Are you checking the values or the index?**

- **Values.** Try `print(exhibits["gallery"].isin(["Glass", "Maps"]))`
  at the end of experiment C. Glass and Maps each get `True`. Adding
  `"Prints"` includes ID 26 too. Repeating a name still gives each row
  only one flag.
- **Index.** Python’s `in` checks a Series’ index labels.
  `"Glass" in exhibits["gallery"]` is `False` because the index holds
  exhibit IDs.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P17.3</strong></a> · Keep one review decision for every photo, including those needing no action.</p>

(swe-l17)=
### Keep a mask aligned when rows move

The museum also reviews exhibits with admission fees below 7 dollars.
Suppose one employee flags the exhibits and another reverses the report
order before applying the flags.
**Reordering the display must preserve which IDs qualify.**
Counting the selected rows could miss a swap.

<figure class="lesson-flow">
<figcaption>Trace the labels before running the selection</figcaption>
<ol>
<li><strong>Read the fees</strong><span>A costs 8, B costs 4 and C costs 6. B and C qualify.</span></li>
<li><strong>Mark fees below 7</strong><span>A gets <code>False</code>. B and C each get <code>True</code>.</span></li>
<li><strong>Reverse the rows</strong><span><code>fees.iloc[::-1]</code> steps backward by one. Each fee travels with its ID.</span></li>
</ol>
</figure>

Predict the new order of the qualifying IDs. The first selection keeps
the labels on the mask. The second uses `to_numpy()` to keep only the
flags in their original order. Both expressions end with `.index.tolist()`
to recover the selected IDs as a Python list. Check both its length
and which IDs it contains.

```{code-cell} python
import pandas as pd

# Mark low fees before changing the order of the rows.
fees = pd.Series([8, 4, 6], index=["A", "B", "C"])
low = fees < 7

# Reverse the order while keeping each fee with its label.
reordered = fees.iloc[::-1]

# Apply the original mask in two ways after the order changes.
by_id = reordered.loc[low].index.tolist()
by_position = reordered.iloc[low.to_numpy()].index.tolist()

# Check both the number and the identities of the selected items.
for selected in [by_id, by_position]:
    print(selected, len(selected) == 2, set(selected) == {"B", "C"})
```

Expected output

```text
['C', 'B'] True True
['B', 'A'] True False
```

| Selection | IDs displayed | Two rows | Correct IDs |
|---|---|---|---|
| `by_id` | `['C', 'B']` | `True` | `True` |
| `by_position` | `['B', 'A']` | `True` | `False` |

Both methods return two IDs, yet only the first keeps B and C.
Trace which of the three original flags each record receives.

| Position after reversal | ID and fee | Flag matched by ID | Original flag at this position |
|---|---|---|---|
| 0 | C, 6 | True | False, previously A |
| 1 | B, 4 | True | True, previously B |
| 2 | A, 8 | False | True, previously C |

`.loc` **aligns** the mask with the reordered Series by
matching each decision to its ID. `.iloc` uses a positional
array of flags. The original flag for C at position 2 now admits A,
even though A's fee is 8. At position 0, A’s old `False` drops C.
Losing one exhibit and gaining another leaves the row count unchanged.

**Check each promise separately.** Verify which exhibits qualify, then check their display order.

```{code-cell} python
import pandas as pd

# Mark low fees before changing the order of the rows.
fees = pd.Series([8, 4, 6], index=["A", "B", "C"])
low = fees < 7

# Reverse the order while keeping each fee with its label.
reordered = fees.iloc[::-1]

# Apply the labeled mask after the order changes.
by_id = reordered.loc[low].index.tolist()

# Check the selected IDs first and their order second.
assert set(by_id) == {"B", "C"}
assert by_id == ["C", "B"]
print("Both checks passed:", by_id)
```

Expected output

```text
Both checks passed: ['C', 'B']
```

The first assertion checks membership, ignoring order and repetitions. The
second also checks the order and number of entries. Sorting the IDs
alphabetically would pass the first check and fail the second.

[SWEBook §10.1.4 · Test oracles](https://www.swebook.org/chapters/10-testing/index.html#1014-test-oracles-evaluating-the-response-to-a-test)
describes testing a property that should survive a change to the input.
Here, reordering rows may change the order of the result while preserving
which exhibits qualify.

**Try a different order.** Replace `reordered = fees.iloc[::-1]` with
`reordered = fees.iloc[[1, 2, 0]]`. The display now reads B, C, A.

| Step | Labeled mask | Positional flags | Selected by position |
|---|---|---|---|
| Keep the original mask | B, C | `[False, True, True]` | C, A |
| Add `low = reordered < 7` after reordering | B, C | `[True, True, False]` | B, C |

The membership assertion still passes. The order assertion now fails
because C no longer comes before B. Change it to expect
`["B", "C"]` to reflect the new display order. Rebuilding the flags
after moving the rows brings positions and labels back into agreement.
In {ref}`Lesson 20 <l20-result-shape>`, the same rule for matching labels
will determine which calculated values go into each row.

[pandas · Selecting with a labeled mask](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.loc.html) · [Indexing and selection](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/indexing.html)

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| `KeyError` at `exhibits.loc["17"]` | The label is an integer or the IDs are still a data column. | Inspect `exhibits.index.tolist()`. Use `.loc[17]` for the integer ID. |
| `IndexError` at `exhibits.iloc[3]` | A three-row table ends at position 2. | Inspect `exhibits.shape` after filtering. A slice such as `.iloc[:4]` returns the available rows. |
| A Series appears where a table was expected | A single label removed an axis. | Use `exhibits[["gallery"]]` and check for shape `(3, 1)` in experiment A. |
| A numeric comparison raises `TypeError` | Text remains in a measurement column. | Check the column’s `dtype` and the original entries that become missing after conversion. |
| A truth value is ambiguous | An `if`, `and` or `or` tried to evaluate a Series as one decision. | Combine row decisions with `&` or <code>&#124;</code>. To test whether any row passes, use `if keep.any():`. |
| A mask selects the wrong IDs | The rows moved after a positional mask was created. | Compare the selected IDs with `.loc` using the labeled mask. Rebuild positional flags after reordering. |

**Distinguish empty input from an empty result.** For a Boolean Series
`keep`, `len(keep)` counts the decisions and `keep.sum()` counts the
rows selected. Three `False` values give 3 decisions and 0 selections.
An empty mask gives 0 for both. The first result shows that three
rows were checked and none qualified.

## Practice and preparation

**Ungraded practice.** In HW4, follow `practice/lesson17.md` and edit `practice/lesson17.py`.

**PA2 preparation.** In Lesson 18, review Python modules, objects, algorithms, testing and refactoring. PA2 excludes pandas.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW4 | Follow `lesson17.md` and complete `lesson17.py`. Check Lessons 14–17 together and submit them with `DOCUMENTATION.md`. Keep the clone for Lesson 18. | Due before class at [Lesson 18](lesson18.ipynb) |

(l17-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-17">
<summary><strong>Which rows changed if the total stayed the same?</strong><span>Optional · Ungraded · 3 min</span></summary>

A museum records visitor counts by gallery ID. A technician discovers
that two counters were connected to the wrong galleries. The posted
and corrected reports both total 18 visits. How can the curator check
that the right galleries received the corrections?

| Gallery ID | Gallery | Posted count | Corrected count |
|---|---|---:|---:|
| 42 | Glass | 18 | 0 |
| 17 | Maps | 0 | 18 |
| 1 | Textiles | Offline | Offline |

`posted.compare(revised)` places the old and new values side by side.
The two DataFrames must have identical row labels and column names in
the same order. Set `result_names` to name the two sides. By default,
the result shows only rows and columns that contain a difference.

Create `revised` as a copy so `posted` keeps the original counts.
In `revised.loc[42, "visitors"] = 0`, `42` is a gallery ID and
`"visitors"` is the column to update. `None` marks an offline counter.

```{code-cell} python
import pandas as pd

# Keep the missing reading for Textiles.
posted = pd.DataFrame(
    {"visitors": [18, 0, None]},
    index=[42, 17, 1],
)
revised = posted.copy()

# Correct the two counts by exhibit ID.
revised.loc[42, "visitors"] = 0
revised.loc[17, "visitors"] = 18

# Label both sides of the comparison.
changes = posted.compare(
    revised, result_names=("posted", "revised")
)
print(changes)
```

Expected output

```text
   visitors
     posted revised
42     18.0     0.0
17      0.0    18.0
```

Read across row `42`. The posted count was 18 and the revised count is
zero. The 18 visits now appear on row `17`. ID `1` is absent from the
comparison because the reading is missing in both versions.

**Try it.** Suppose the technician wants the second row, position 1,
and enters 1 as the ID.
Change `revised.loc[17, "visitors"]` to `revised.loc[1, "visitors"]`.
The total still comes to 18. Which row exposes the mistake?

<details class="beyond-answer">
<summary>Check your prediction</summary>

ID `1` now shows `NaN` under `posted` and `18.0` under `revised`.
The correction assigned visitors to the gallery with a broken counter.
ID `17` disappears from the comparison because Maps still has zero
in both reports. Position 1 is the second row, whose label is `17`.

</details>

[pandas · DataFrame.compare](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.compare.html)

</details>
