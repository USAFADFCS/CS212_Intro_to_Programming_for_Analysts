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

Use pandas to work with labeled rows and columns. In a new VS Code terminal,
run these commands with your course interpreter selected. If you already installed
NumPy in Lesson 4, pip will reuse it.

```sh
python -m pip install numpy==2.4.6 pandas==2.2.3
python -c "import pandas as pd; print(pd.__version__)"
```

Check for `2.2.3`. If the browser displays a PyArrow warning,
look below it for your output.

## Vocabulary and pandas syntax

| Term | Meaning | Example |
|---|---|---|
| **Series** | A one-dimensional collection of values with labels | A visitor count for each exhibit ID |
| **DataFrame** | A table whose columns share a row index | Gallery names and counts for the same exhibits |
| **Index** | The ordered labels along an axis, such as the rows of a table | The row labels `42, 17, 1` |
| **Position** | A zero-based offset in the current order | Row position 1 is the second row |
| **Shape** | The size of each dimension | `(3, 2)` means three rows and two columns |
| **dtype** | The data type used to store values in a Series | `float64` stores floating-point numbers. `NaN` stands for “not a number” and can mark a missing count. |
| **Boolean mask** | A sequence of true or false selection decisions | Keep only exhibits with recorded counts below 10 |

### Reading pandas expressions

The usual import is `import pandas as pd`. The name `pd` refers to the
module. `exhibits` below is a DataFrame with one row per exhibit.
`counts` is its `visitors` column, a Series.

| Expression | What to look for |
|---|---|
| `pd.read_csv(path, index_col="id")` | Read a table and use the ID field to label rows. |
| `exhibits.head()` | Inspect up to five rows. Pass a number to change the preview size. |
| `exhibits.shape` and `exhibits.dtypes` | Inspect dimensions and column types. These are attributes, so omit parentheses. |
| `exhibits["visitors"]` | Select a column by its name. |
| `exhibits.loc[rows, cols]` | Use labels or a Boolean mask. |
| `exhibits.iloc[rows, cols]` | Use integer positions or a positional Boolean array. |
| `counts.isna()` and `counts.notna()` | Identify missing and recorded observations, respectively. |

Notice the punctuation. A method call such as `head(2)` takes arguments
in parentheses. A selection such as `.iloc[:2]` takes selectors in
brackets. Both show the first two rows.

## Read the axes before the values

### Count data columns separately from the index

A museum records a visitor count for each exhibit. An exhibit’s ID stays
with it when the report changes order. Its position may change. Here,
exhibit ID 1 identifies Textiles, while position 1 identifies Maps,
the second row.

The exhibit IDs form the index. Only the last two columns are data.

| Position | Index label (ID) | Gallery | Visitors |
|---:|---:|---|---:|
| 0 | **42** | Glass | 18 |
| 1 | **17** | Maps | 0 |
| 2 | **1** | Textiles | missing |

The frame's shape is `(3, 2)` because each of the three exhibits has
two data fields, `gallery` and `visitors`. The Maps counter recorded zero.
The Textiles counter went offline. Replacing that missing count with
zero would claim that nobody visited.

### Build a labeled column

Start with just the gallery names. Give the Series the exhibit IDs as
its index. Predict which name each lookup returns.

```python
import pandas as pd

names = pd.Series(["Glass", "Maps", "Textiles"], index=[42, 17, 1])
print(names.loc[17])   # Maps
print(names.iloc[1])   # Maps
```

The first lookup follows the label 17. The second counts positions.
Reverse the Series with `names = names.iloc[::-1]`. Both still print
`Maps` because the middle row stayed put. Try moving it to the front
with `names = names.loc[[17, 42, 1]]` instead. Repeat both lookups.
`names.loc[17]` still gives `Maps`. Now `names.iloc[1]` gives `Glass`
because exhibit 42 occupies the second position. To catch a mistaken
positional lookup, move the specific record you want to find.

### Read a table from CSV

`pd.read_csv` takes column names from the header. Set `index_col="id"`
to give the rows the same labels as the Series above. The example
writes three records to `lesson17_exhibits.csv`, then reads that file
into a DataFrame.

:::{admonition} Browser experiment A · Inspect a missing observation
:class: experiment

Predict the shape and the number of missing visitor counts. Then change
`1,Textiles,` to `1,Textiles,0`, rerun and compare how pandas displays
the entire `visitors` column.
:::

```{code-cell} python
import pandas as pd

with open("lesson17_exhibits.csv", "w") as output:
    output.write("id,gallery,visitors\n")
    output.write("42,Glass,18\n")
    output.write("17,Maps,0\n")
    output.write("1,Textiles,\n")

exhibits = pd.read_csv("lesson17_exhibits.csv", index_col="id")
print(exhibits.head())
print("Shape", exhibits.shape)
print("Column types", exhibits.dtypes.to_dict())
print("Missing counts", exhibits["visitors"].isna().sum())
```

The first run shows shape `(3, 2)` and one missing visitor count.
Pandas infers `float64` for `visitors`
and displays `18.0`, `0.0` and `NaN`. Use `.isna()` for a missing
value because even `NaN` compared with itself fails an equality test.

With the original data, `len(exhibits)` counts three rows while
`exhibits["visitors"].count()` counts two observations. Entering zero
for Textiles gives three observations and zero missing counts. The
shape stays `(3, 2)`, and pandas now infers an integer column displaying
`18`, `0` and `0`. Only the last entry in the CSV changed.

### Select a column or a table

Append either snippet to experiment A. Both select the same three
gallery names from `exhibits`. Predict the shape with one pair of
brackets and then with two.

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

A single column label selects one dimension.
:::
:::{grid-item-card} One-column DataFrame
:class-card: comparison-card

```python
table = exhibits[["gallery"]]
print(table.shape)    # (3, 1)
print(table.columns.tolist())
# ['gallery']
```

A list of column labels keeps both dimensions.
:::
::::

### Build a table from records

If `labels` and `counts` are equal-length lists of gallery names and
visitor counts, `pd.DataFrame({"gallery": labels, "visitors": counts})`
builds a table with one column for each list.

You can also supply rows. Here each tuple holds an ID followed by a wing
name. Give those fields column names, then use `.set_index("id")` to
move the IDs into the index.

```python
records = [(3, "East"), (9, "West")]
wings = pd.DataFrame(records, columns=["id", "wing"]).set_index("id")
print(wings.index.name, wings.shape)  # id (2, 1)
```

The two IDs still label the rows. Only `wing` remains a data column.

### Recover numbers from a text column

A visitor log uses `"?"` to mark a missing duration. Predict which
values survive numeric conversion and how many observations remain.
Pay particular attention to the difference between `"0"` and `"?"`.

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

On line 4, `errors="coerce"` converts unparseable entries into missing
values. The mask on line 6 locates the one lost entry. The count on
line 7 still includes zero.

Change `"8"` to `"8 min"`. You now have two missing values, although
only one was missing in the source. Inspect `minutes[numeric.isna()]`
to recover both `"?"` and `"8 min"`. The first marks an unknown
duration. The second records a number with a unit, so it may be
recoverable once you verify the expected unit.

[pandas · Missing data](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/missing_data.html) · [Converting to numbers](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.to_numeric.html)

<p class="l01-practice"><strong>Try P17.1</strong> · Match exposure times to photo IDs.</p>

## Choose an ID or a position

### Read row and column selectors from left to right

<div class="syntax-strip" role="group" aria-label="Use loc with a row label followed by a column label. The first selects exhibit ID 1 and the second selects the gallery field.">
<code>exhibits.<span class="syntax-iterate">loc</span>[<span class="syntax-result">1</span>, <span class="syntax-select">"gallery"</span>]</code>
<div class="syntax-key"><span class="syntax-iterate">label lookup</span><span class="syntax-result">row selector</span><span class="syntax-select">column selector</span></div>
</div>

Both `.loc` and `.iloc` take rows first and columns second. A colon alone selects the
entire axis. In the original exhibit table, the integer `1` is both a valid
label and a valid position.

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

An absent label can raise `KeyError`. A single position past the last row
raises `IndexError`. A lookup that succeeds but returns the wrong gallery
can be harder to detect. Inspect `report.index` before trusting the result.

| Row order | `.loc[1, "gallery"]` | `.iloc[1, 0]` |
|---|---|---|
| `[42, 17, 1]` | Textiles | Maps |
| `[17, 42, 1]` | Textiles | Glass |
| `[1, 42, 17]` | Textiles | Glass |

Label 1 follows Textiles through all three orders. The position lookup
changes from Maps to Glass when Glass moves into second place. The
last two runs agree because both keep Glass there. Swapping just the
outer rows cannot reveal a dependence on the middle position.

### Predict the shape of a selection

Two seating zones have labels `"N"` and `"S"`. Predict how many axes
survive each selection before reading the output.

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
| 4 | One row label and one column label | The single seat count `12` |
| 5 | One row label | A Series indexed by `floor` and `seats` |
| 6 | A list containing one row label | A frame with one row and both columns |

Try `zones.loc[["S", "N", "S"], ["seats"]]`. The row selector controls
the order and can repeat a label. The column selector keeps one column.
The resulting shape is `(3, 1)`. Selecting only `"seats"` as a string
would give a Series instead.

[pandas · Indexing and selecting data](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/indexing.html)

<p class="l01-practice"><strong>Try P17.2</strong> · Check the shape of a contact sheet.</p>

## Make a decision for each row

### Build and combine masks

A curator wants visitor counts **below 10** for galleries that reported data.
A **Boolean mask** records one selection decision per row.

| Gallery | Count is present | Count is below 10 | Keep row |
|---|---|---|---|
| Glass | True | False | No |
| Maps | True | True | Yes |
| Textiles | False | False for `NaN` | No |

For the list, array and Series below, suppose the Textiles counter now reports
7 visitors. Compare how Python, NumPy and pandas represent the same
three decisions.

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

Use `&` for both conditions, `|` for either, and `~` to invert the mask.
Parenthesize each comparison. Python's `and` and `or` try to reduce an
entire Series to one truth value, which is ambiguous.

:::{admonition} Browser experiment C · Check the boundary
:class: experiment

A fourth gallery has exactly 10 visitors. Predict its flag, then change
`<` to `<=`. Compare the selected IDs. Finally, restore `<` and try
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
print(exhibits.loc[keep, ["gallery", "visitors"]])
```

Read the two conditions on line 9 separately. The left side asks if a
count exists, and the right side checks its value. A row needs two
true answers to pass. Line 11 uses the mask to select rows and a
list of names to select columns.

| Policy | Selected IDs | Reason |
|---|---|---|
| Recorded count below 10 | `[17]` | Zero is a valid observation. |
| Recorded count at most 10 | `[17, 26]` | Prints now meets the boundary. |
| Missing count or recorded count below 10 | `[17, 1]` | The missing Textiles report now warrants a visit. |

The third policy uses `|`, so either condition can admit a row. Textiles
qualifies through `isna()` and Maps qualifies through `< 10`. Restoring
the strict comparison excludes Prints. The visitor counts stay intact.

To ask whether each value belongs to a collection, use `.isin()`. Try
`print(exhibits["gallery"].isin(["Glass", "Maps"]))` at the end of experiment C.
Glass and Maps receive `True`. Adding `"Prints"` to the list of names
makes ID 26 a match too. The visitor counts play no role in this test.

(swe-l17)=
### Keep a mask aligned when rows move

The museum also checks admission fees. It sends the IDs of exhibits
with fees below 7 to a reviewer. The display may reorder the rows.
The **same IDs** must still qualify in the new display order. A check that only counts the selected
rows could miss a swap.

Read the three fees first. B and C qualify. Predict the order of those
IDs after the reversal, then compare the two selection methods.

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

Line 6 matches each decision to its ID. Line 7 drops the labels with
`.to_numpy()`, so the flag for C now admits A even though its fee is 8.

**Check each promise separately.** Comparing sets ignores order. It
checks membership because these IDs are unique. Comparing `by_id`
with `["C", "B"]` also checks the display order for this particular run.
If a caller sorted those IDs alphabetically, the set check would still
pass and the order check would fail.

[SWEBook §10.1.4 · Test oracles](https://www.swebook.org/chapters/10-testing/index.html#1014-test-oracles-evaluating-the-response-to-a-test)
describes testing a property that should survive a change to the input.
Here, reordering rows may change the order of the result while preserving
which exhibits qualify.

Change line 5 to `reordered = fees.iloc[[1, 2, 0]]`. The new order is
B, C, A. The labeled mask selects B and C. The old positional mask
`[False, True, True]` instead selects C and A.

Add `low = reordered < 7` just after line 5. This rebuilds the flags
as `[True, True, False]` in the new order. Both selections now return
B and C because the positions and labels describe the same rows again.

<p class="l01-practice"><strong>Try P17.3</strong> · Select photos for review.</p>

## Troubleshooting

| Symptom | What to inspect | What to try |
|---|---|---|
| `KeyError` for a known ID | `exhibits.index` and the type of each label | Check whether the ID was read as a number or a string. |
| `IndexError` with `.iloc` | The number of rows after filtering | Check that the requested position still exists. |
| Expected a frame but received a Series | Whether the selector is a single label | Use a list of labels to preserve the axis. |
| A numeric comparison fails | `.dtypes` and the original text | Find units or placeholders before converting. |
| Ambiguous truth value | A Series used as the condition of an `if` or with `and` | Combine row decisions with `&` or `\|`. For one decision, ask `.any()` or `.all()`. |
| A mask selects the wrong rows | Its index and the frame’s current order | Keep the labels or rebuild the mask after reordering. |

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
preparation. **PA2 excludes pandas.** You will use it again in Lesson 20.
