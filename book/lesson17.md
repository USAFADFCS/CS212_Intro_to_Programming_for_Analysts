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

**Complete the controlled PEX1 code review first.**

:::{admonition} Lesson objectives
:class: learning-objectives

1. Create and inspect pandas Series and DataFrames from common data sources.
2. Select and filter rows and columns using labels, positions, and Boolean conditions.
3. Interpret DataFrame structure, data types, indexes, and missing values.
4. Compare pandas operations with equivalent Python or NumPy approaches.
5. Diagnose common indexing, typing, and selection errors.
:::

(setup-17)=
## Install pandas

After the review, open HW4 in VS Code. Select your course interpreter,
open a new terminal and run these commands. If you installed this version
of NumPy in Lesson 4, pip will reuse it.

The second command runs a short Python program. It imports pandas
under the name `pd` and reads `pd.__version__`. Like a module’s
`__name__`, this is an attribute containing text. You can read it
without calling a method.

```sh
python -m pip install numpy==2.4.6 pandas==2.2.3
python -c "import pandas as pd; print(pd.__version__)"
```

Check for `2.2.3`. The {ref}`Live Code <browser-live>` examples use a
separate browser environment. The first pandas import there may display
a PyArrow warning. Look below it for the table. These exercises run
without installing PyArrow.

## Vocabulary and pandas syntax

| Term | Meaning | Example |
|---|---|---|
| **Series** | A one-dimensional collection of labeled values | A visitor count for each exhibit ID |
| **DataFrame** | A table of rows and columns | Gallery names and visitor counts for the same exhibits |
| **Axis** | One dimension along which to select data | A table has a row axis and a column axis. |
| **Index** | The ordered labels on an axis | The row labels `42, 17, 1` identify exhibits. |
| **Position** | A zero-based offset in the current order | Row position 1 is the second row |
| **Shape** | The size of each dimension | `(3, 2)` means three rows and two columns |
| **Scalar** | A single value | The name `"Glass"` in one cell |
| **dtype** | The data type used to store values in a Series | `float64` stores floating-point numbers. |
| **NaN** | A floating-point value meaning “not a number” | pandas can use `NaN` for an unrecorded count. |
| **Boolean mask** | One true or false decision per item | A flag on every exhibit indicating whether its count is below 10 |
| **Alignment** | Matching values to records by their labels | A selection flag stays with its exhibit ID when rows move. |

### Reading pandas expressions

Page 1 of the {download}`CS 212 pandas reference (PDF) <downloads/pandas-cheat-sheet.pdf>`
shows two ways to reach a light reading. Compare `.loc` for labels with
`.iloc` for positions, then predict what sorting changes.

By convention, `import pandas as pd` gives the pandas module the short
name `pd`. In this table, `exhibits` is a DataFrame with one row per
exhibit. The assignment `counts = exhibits["visitors"]` selects a
Series and gives it the variable name `counts`.

| Expression | What to look for |
|---|---|
| `pd.Series(values, index=ids)` | Pair the first value with the first ID, the second with the second ID and so on. |
| `pd.DataFrame(data)` | Build a table from a dictionary of columns or a sequence of rows. |
| `pd.read_csv(path, index_col="id")` | Read a table and use the ID field to label rows. |
| `exhibits.head()` | Inspect up to five rows. Pass a number to change the preview size. |
| `exhibits.index` and `exhibits.columns` | Read the row and column labels in their current order. |
| `exhibits.shape` and `exhibits.dtypes` | Inspect dimensions and column types. These are attributes, so omit parentheses. |
| `exhibits["visitors"]` | Select the column by its name. |
| `exhibits.loc[rows, cols]` | Select by labels or a labeled Boolean mask. |
| `exhibits.iloc[rows, cols]` | Select by integer positions or a positional Boolean array. |
| `counts.isna()` and `counts.notna()` | The first flags missing entries. The second flags recorded values. |
| `flags.sum()` and `flags.any()` | For Boolean flags, count the true entries or ask whether at least one is true. Both give a single result. |

A method call such as `exhibits.head(2)` takes arguments in parentheses.
The selection `exhibits.iloc[:2]` takes a slice in brackets. Both
return the first two rows. The slice starts at position 0 and stops
before position 2.

## Read the axes before the values

### Count data columns separately from the index

A museum records a visitor count for each exhibit. An exhibit’s ID stays
with it when the report changes order. Its position may change. Here,
exhibit ID 1 identifies Textiles, while position 1 identifies Maps,
the second row.

The exhibit IDs form the index. The position column below helps you
count rows. The DataFrame itself has just two data columns.

| Position | Index label (ID) | Gallery | Visitors |
|---:|---:|---|---:|
| 0 | **42** | Glass | 18 |
| 1 | **17** | Maps | 0 |
| 2 | **1** | Textiles | missing |

The frame's shape is `(3, 2)` because each of the three exhibits has
two data fields, `gallery` and `visitors`. The Maps counter recorded zero.
The Textiles counter went offline. Replacing that missing count with
zero would claim that nobody visited.

If you create this table without specifying an index, pandas labels
the rows `0, 1, 2`. The labels and positions then happen to agree.
Using the exhibit IDs makes the distinction visible.

### Build a labeled column

Start with just the gallery names. Give the Series the exhibit IDs as
its index. The two lists must be the same length. Predict which name
you get by looking up ID 17 and which you get at position 1.

```python
import pandas as pd

names = pd.Series(["Glass", "Maps", "Textiles"], index=[42, 17, 1])
print(names.loc[17])
print(names.iloc[1])
```

Both print `Maps`. The second name in the list received the second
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

The last record
in this file ends in a comma. That leaves the visitor field empty.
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

exhibits = pd.read_csv("lesson17_exhibits.csv", index_col="id")
print(exhibits.head())
print("Shape", exhibits.shape)
print("Column types", exhibits.dtypes.to_dict())
print("Missing counts", exhibits["visitors"].isna().sum())
```

Both runs give shape `(3, 2)`. The `id` field labels the rows, leaving
`gallery` and `visitors` as the two data columns. The call to `to_dict()`
pairs each column name with its data type. Read `dtype('O')` beside
`gallery` as `object`, a storage type that can hold Python strings.

| Last visitor field | Values in `visitors` | dtype | Recorded | Missing |
|---|---|---|---:|---:|
| Empty | `18.0`, `0.0`, `NaN` | `float64` | 2 | 1 |
| `0` | `18`, `0`, `0` | `int64` | 3 | 0 |

With the empty field, pandas uses a floating-point column so it can
store `NaN` alongside the two counts. With three whole numbers, pandas
infers an integer column.

### Trace a chain of pandas operations

Read `exhibits["visitors"].isna().sum()` from left to right. Each
operation acts on the previous result. Break the chain into named
steps when you need to inspect an intermediate value.

| Step in the original run | Result | What the result represents |
|---|---|---|
| `counts = exhibits["visitors"]` | `18.0, 0.0, NaN` | One value per ID, in order 42, 17, 1 |
| `missing = counts.isna()` | `False, False, True` | One flag per ID, with the same labels |
| `missing.sum()` | `1` | One missing count across the whole column |
| `missing.any()` | `True` | At least one count is missing |

In the second run, filling the empty field with zero makes the last
flag `False`. The sum is now `0` and `missing.any()` is `False`.
The length `len(counts)` stays at three, while `counts.count()` rises
from two recorded values to three. This is the same pattern as counting
successful searches in Lesson 14. Each `True` contributes one.

**Before converting a single reading**, test for missing data with
`pd.isna(value)`. A truth test like `if value:` would discard a valid
zero. Equality is unreliable too. For `NaN`, even `value == value` is
`False`.

| Reading | `pd.isna(value)` | What happens with `int(value)`? |
|---|---|---|
| `18.0` or `0.0` | `False` | A recorded whole-number count becomes `18` or `0`. |
| `NaN` | `True` | Conversion raises `ValueError`. |
| `18.7` | `False` | Conversion silently drops the fraction. Check that whole numbers make sense first. |

[pandas · Reading CSV files](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.read_csv.html) · [Testing whether any flag is true](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.any.html)

### Select a column or a table

Append either snippet to experiment A. Both select the same three
gallery names from `exhibits`. The outer brackets tell pandas to make
a selection. In `exhibits["gallery"]`, you supply one label. In
`exhibits[["gallery"]]`, the inner brackets build a list of labels.
Think of `columns = ["gallery"]` followed by `exhibits[columns]`.
Predict what happens to the number of dimensions in each result.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} One Series
:class-card: comparison-card

```python
names = exhibits["gallery"]
print(names.shape)    # (3,)
print(names.index.tolist())
# [42, 17, 1]
```

The result has an index and one dimension. The comma in `(3,)` marks a tuple with one entry.
:::
:::{grid-item-card} One-column DataFrame
:class-card: comparison-card

```python
table = exhibits[["gallery"]]
print(table.shape)    # (3, 1)
print(table.columns.tolist())
# ['gallery']
```

A list of labels keeps the column axis, even with just one column.
:::
::::

The two choices read the same values. Choose a Series to work with one
measurement per row. Choose a DataFrame when a caller needs a table
with named columns, even if only one column remains.

### Build a table from records

When the data is already in Python, match the constructor arguments
to its layout. These two examples build the same table. Predict the
column labels and the shape before moving the IDs into the index.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} A dictionary of columns
:class-card: comparison-card

```python
import pandas as pd

data = {
    "id": [3, 9],
    "wing": ["East", "West"]
}
wings = pd.DataFrame(data)
```

The keys become column labels. The first items in the lists form the first row.
:::
:::{grid-item-card} A list of rows
:class-card: comparison-card

```python
import pandas as pd

records = [
    (3, "East"), (9, "West")
]
wings = pd.DataFrame(
    records,
    columns=["id", "wing"]
)
```

Each tuple forms one row. The names in `columns` match the fields in tuple order.
:::
::::

Both versions start with shape `(2, 2)`. Run these lines after either
version to use the IDs as labels.

```python
wings = wings.set_index("id")
print(wings.index.name, wings.index.tolist())
print(wings.shape, wings.columns.tolist())
```

The output is `id [3, 9]` and then `(2, 1) ['wing']`. The call to
`set_index` returns a new DataFrame. If you omit `wings =`, the name
`wings` still refers to the original two-column table.

(l17-recover-numbers-from-a-text-column)=
### Recover numbers from a text column

A visitor log uses `"?"` to mark a missing duration. The entries in
the log are strings, so a numerical comparison such as `minutes < 10`
would raise `TypeError`. Use `pd.to_numeric` to parse the numbers.
Predict which entries survive conversion and how many observations
remain. Compare `"0"` with `"?"`.

```{code-cell} python
import pandas as pd

minutes = pd.Series(["12", "?", "8", "0"])
numeric = pd.to_numeric(minutes, errors="coerce")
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

On line 4, `errors="coerce"` makes an unparseable entry missing in
the result. The original `minutes` Series still holds the text.
The mask on line 6 marks the position of `"?"` with `True`.
The count on line 7 still includes zero.

Change `"8"` to `"8 min"`. You now have two missing values, although
only one was missing in the source.

Recall {ref}`Lesson 4’s NumPy masks <l04-boolean-masks-and-shared-storage>`.
Each position gets a flag. A pandas Series also keeps a label with
each flag. Apply {ref}`Lesson 14’s distinction between decisions and matches <l14-keep-a-decision-for-every-query-or-keep-only-the-matches>`
to the changed example.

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

<p class="l01-practice"><strong>Try P17.1</strong> · In <code>practice/lesson17.md</code>, pair each exposure time with its photo ID and check the order of the labels.</p>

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

<div class="syntax-strip" role="group" aria-label="Use loc with a row label followed by a column label. The first selects exhibit ID 1 and the second selects the gallery field.">
<code>exhibits.<span class="syntax-iterate">loc</span>[<span class="syntax-result">1</span>, <span class="syntax-select">"gallery"</span>]</code>
<div class="syntax-key"><span class="syntax-iterate">label lookup</span><span class="syntax-result">row selector</span><span class="syntax-select">column selector</span></div>
</div>

Both `.loc` and `.iloc` take rows first and columns second. A colon
alone selects the entire axis. For example, `exhibits.loc[:, "gallery"]`
selects the gallery column for every row. In the original exhibit table,
ID 1 and position 1 identify different rows.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Look up labels with loc
:class-card: comparison-card

```python
exhibits.loc[1, "gallery"]
# 'Textiles'

exhibits.loc[42:17, "gallery"]
# Glass, Maps
```

The label slice includes both endpoints in the current index order.
:::
:::{grid-item-card} Count positions with iloc
:class-card: comparison-card

```python
exhibits.iloc[1, 0]
# 'Maps'

exhibits.iloc[0:2, 0]
# Glass, Maps
```

Positions start at zero and exclude the slice stop, as in Python lists.
:::
::::

The IDs are ordered `[42, 17, 1]`. **Two paths reach the same first two rows.**

- **Labels** · `42:17` starts at ID 42 and includes ID 17. Those IDs
  are adjacent in the table.
- **Positions** · `0:2` takes positions 0 and 1. It stops before 2.

Each example above returns a Series with the original IDs. Use
`exhibits.iloc[:2]` to keep both data columns.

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

exhibits = pd.DataFrame(
    {"gallery": ["Glass", "Maps", "Textiles"], "visitors": [18, 0, None]},
    index=[42, 17, 1],
)
order = [42, 17, 1]
report = exhibits.loc[order]
print(report)
print("ID 1", report.loc[1, "gallery"])
print("Second row", report.iloc[1, 0])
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
A list of labels keeps the axis, even if the list contains just one
label. A slice also keeps the axis. Apply the rule to the row and
column separately for two seating zones labeled `"N"` and `"S"`.

```{code-cell} python
import pandas as pd

zones = pd.DataFrame({"floor": [2, 1], "seats": [8, 12]}, index=["N", "S"])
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

| Line | Selector | Result |
|---|---|---|
| 4 | One row label and one column label | The scalar `12` |
| 5 | One row label | A Series indexed by `floor` and `seats` |
| 6 | A list containing one row label | A frame with one row and both columns |

**Try `zones.loc[["S", "N", "S"], ["seats"]]`.** The row selector
sets the order and repeats `"S"`. Predict what changing the brackets
around the column name will do.

- **`["seats"]`** keeps a one-column DataFrame of shape `(3, 1)`.
- **`"seats"`** returns a Series of shape `(3,)`.

**Check that labels are unique.** A table can contain repeated labels.
In the original `zones`, `zones.index.is_unique` is `True`. After the
selection above, the result has two rows labeled `"S"`. Looking up
`"S"` in that result finds both rows. A single label can now return a
table because it identifies more than one record.

[pandas · Selecting a subset](https://pandas.pydata.org/pandas-docs/version/2.2.3/getting_started/intro_tutorials/03_subset_data.html) · [Duplicate labels](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/duplicates.html)

<p class="l01-practice"><strong>Try P17.2</strong> · In <code>practice/lesson17.md</code>, check the shape and label order of a contact sheet with a repeated photo.</p>

## Make a decision for each row

### Build a mask from a comparison

A curator needs the galleries with a **recorded visitor count below
10**. Break the rule into conditions you can inspect separately.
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

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Python list and NumPy
:class-card: comparison-card

```python
import numpy as np

counts = [18, 0, 7]
print([n < 10 for n in counts])
a = np.array(counts)
print((a < 10).tolist())
```

Both give `[False, True, True]`. Each flag corresponds to a position.
:::
:::{grid-item-card} pandas Series
:class-card: comparison-card

```python
import pandas as pd

counts = pd.Series(
    [18, 0, 7], index=[42, 17, 1]
)
print((counts < 10).to_dict())
```

The decision keeps its ID, giving `{42: False, 17: True, 1: True}`.
:::
::::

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

When writing the comparisons directly, group each one in parentheses,
as in `(counts >= 5) & (counts < 10)`. Otherwise Python evaluates `&`
before the comparisons. Python's `and` and `or` require a single truth
value from the first Series. A Series can hold both true and false
flags, so pandas raises `ValueError`.

:::{admonition} Browser experiment C · Check the boundary
:class: experiment

In this table the Textiles count is missing again. A fourth gallery
has exactly 10 visitors. Predict its flag, then change `<` to `<=`.
Compare the selected IDs. Finally, restore `<` and try
`keep = counts.isna() | (counts < 10)` to include missing reports.
:::

```{code-cell} python
import pandas as pd

exhibits = pd.DataFrame(
    {"gallery": ["Glass", "Maps", "Textiles", "Prints"],
     "visitors": [18, 0, None, 10]},
    index=[42, 17, 1, 26],
)
counts = exhibits["visitors"]
keep = counts.notna() & (counts < 10)
print("Decisions", keep.to_dict())
print(exhibits.loc[keep])
```

The list on line 5 uses Python's `None` for the unrecorded count.
In this numeric column pandas represents it as `NaN`. On line 9,
`counts.notna()` rejects that row. At Maps the recorded zero passes
both conditions.

**Keep the flags or apply them?** Line 10 shows all four decisions,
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
qualifies through `isna()` and Maps qualifies through `< 10`. Restoring
the strict comparison excludes Prints. The visitor counts stay intact.

**Are you checking the values or the index?**

- **Values.** Try `print(exhibits["gallery"].isin(["Glass", "Maps"]))`
  at the end of experiment C. Glass and Maps each get `True`. Adding
  `"Prints"` includes ID 26 too. Repeating a name still gives each row
  only one flag.
- **Index.** Python’s `in` checks a Series’ index labels.
  `"Glass" in exhibits["gallery"]` is `False` because the index holds
  exhibit IDs.

<p class="l01-practice"><strong>Try P17.3</strong> · In <code>practice/lesson17.md</code>, keep a review decision for every photo, including those that need no action.</p>

(swe-l17)=
### Keep a mask aligned when rows move

The museum sends exhibits with fees below 7 to a reviewer.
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
flags in their original order.

```{code-cell} python
import pandas as pd

fees = pd.Series([8, 4, 6], index=["A", "B", "C"])
low = fees < 7
reordered = fees.iloc[::-1]
by_id = reordered.loc[low].index.tolist()
by_position = reordered.iloc[low.to_numpy()].index.tolist()

for selected in [by_id, by_position]:
    print(selected, len(selected) == 2, set(selected) == {"B", "C"})
```

| Selection | IDs displayed | Two rows | Correct IDs |
|---|---|---|---|
| `by_id` | `['C', 'B']` | `True` | `True` |
| `by_position` | `['B', 'A']` | `True` | `False` |

The two methods start from the same three flags. Trace which flag
each record receives when the order changes.

| Position after reversal | ID and fee | Flag matched by ID | Original flag at this position |
|---|---|---|---|
| 0 | C, 6 | True | False, previously A |
| 1 | B, 4 | True | True, previously B |
| 2 | A, 8 | False | True, previously C |

On line 6, `.loc` **aligns** the mask with the reordered Series by
matching each decision to its ID. On line 7, `.iloc` uses a positional
array of flags. The original flag for C at position 2 now admits A,
even though A's fee is 8.

**Check each promise separately.** For this reversed display, append
two assertions. Both pass.

```python
assert set(by_id) == {"B", "C"}
assert by_id == ["C", "B"]
```

The first checks membership, ignoring order and repetitions. The
second also checks the order and number of entries. Sorting the IDs
alphabetically would pass the first check and fail the second.

[SWEBook §10.1.4 · Test oracles](https://www.swebook.org/chapters/10-testing/index.html#1014-test-oracles-evaluating-the-response-to-a-test)
describes testing a property that should survive a change to the input.
Here, reordering rows may change the order of the result while preserving
which exhibits qualify.

**Try a different order.** Change line 5 to
`reordered = fees.iloc[[1, 2, 0]]`. The display now reads B, C, A.

| Step | Labeled mask | Positional flags | Selected by position |
|---|---|---|---|
| Keep the original mask | B, C | `[False, True, True]` | C, A |
| Add `low = reordered < 7` just after line 5 | B, C | `[True, True, False]` | B, C |

The first assertion still passes. Change the second to expect
`["B", "C"]` to reflect the new display order. Rebuilding the flags
after moving the rows brings positions and labels back into agreement.

[pandas · Selecting with a labeled mask](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.loc.html) · [Indexing and selection](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/indexing.html)

## Troubleshooting

| Symptom | Likely cause | Check or repair |
|---|---|---|
| `KeyError` at `exhibits.loc["17"]` | The label is an integer or the IDs are still a data column. | Inspect `exhibits.index.tolist()`. Use `.loc[17]` for the integer ID. |
| `IndexError` at `exhibits.iloc[3]` | A three-row table ends at position 2. | Inspect `exhibits.shape` after filtering. A slice such as `.iloc[:4]` returns the available rows. |
| A Series appears where a table was expected | A single label removed an axis. | Use `exhibits[["gallery"]]` and check for shape `(3, 1)` in experiment A. |
| A numeric comparison raises `TypeError` | Text remains in a measurement column. | Check the column’s `dtype` and the original entries that become missing after conversion. |
| A truth value is ambiguous | An `if`, `and` or `or` tried to evaluate a Series as one decision. | Combine row decisions with `&` or <code>&#124;</code>. To test whether any row passes, use `if keep.any():`. |
| A mask selects the wrong IDs | The rows moved after a positional mask was created. | Keep the labels on the mask with `.loc` or rebuild it in the current order. |

**Distinguish empty input from an empty result.** For a Boolean Series
`keep`, `len(keep)` counts the decisions and `keep.sum()` counts the
rows selected. Three `False` values give 3 decisions and 0 selections.
An empty mask gives 0 for both. The first result shows that three
rows were checked and none qualified.

## Assignments and submission

| Work in HW4 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson17.md` and `practice/lesson17.py` | `python check.py --practice 17` |
| Homework | `lesson17.md` and `lesson17.py` | `python check.py --lesson 17` |
| Full homework | All graded lessons | `python check.py` |

**HW4 is due before class at Lesson 18.**

[Lesson 18](lesson18.ipynb) covers code review, integration and PA2
preparation. **PA2 excludes pandas.** In [Lesson 20](lesson20.ipynb),
you will use label alignment again to calculate new columns.

(l17-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-17">
<summary><strong>Where did the exhibit ID go?</strong><span>Optional · Ungraded · 3 min</span></summary>

A label printer expects a dictionary for each gallery with two
keys, `"id"` and `"gallery"`. Start with two rows from the
{ref}`exhibit table <l17-read-a-table-from-csv>`. The ID labels
each row so you can look it up easily.

If Live Code displays a PyArrow warning on the first import, the
example still runs. Look below the warning for the dictionaries.

`.to_dict("records")` creates a list with one dictionary per row.
**Column names** become keys. An index label lives outside those
columns. `.reset_index()` moves the index into a column in a new
table and supplies a fresh row index.

```{code-cell} python
import pandas as pd

exhibits = pd.DataFrame({
    "id": [42, 17],
    "gallery": ["Glass", "Maps"]
}).set_index("id")

plain = exhibits.to_dict("records")
labels = exhibits.reset_index().to_dict("records")
print(plain[1])
print(labels[1])
```

Expected output

```text
{'gallery': 'Maps'}
{'id': 17, 'gallery': 'Maps'}
```

`labels[1]` means the second dictionary in a Python list.
The value `17` inside that dictionary is the permanent exhibit ID.
Use records when passing rows to code that expects dictionaries.
Keep the DataFrame when you still need to select or compare columns.

**Try it.** Change `reset_index()` to `reset_index(drop=True)`. Will the printer receive ID 17?

<details class="beyond-answer">
<summary>Check your prediction</summary>

No. The second line now matches the first. `drop=True` discards
the old index when it creates the new one. The original `exhibits`
still has its index, so you can repeat the export without dropping it.

</details>

[pandas · DataFrame.to_dict](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_dict.html)

</details>
