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

# Lesson 23 · ETL and reproducible data pipelines

**Complete Check 5 first.** Close the textbook during the check and
use the provided Python quick reference. HW5 and PEX2 were due before
class. Begin **HW6** after the check.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Decompose a data workflow into extract, transform, validate, and output stages.
2. Design and implement a repeatable modular data pipeline.
3. Separate raw data, intermediate products, configuration, and generated output appropriately.
4. Handle expected failures using validation and error handling.
5. Evaluate a data workflow for reproducibility.
:::

(setup-23)=
## Check pandas

Use your Lesson 20 environment for HW6. The checker imports pandas.
If you created a fresh environment, run `python -m pip install numpy==2.4.6 pandas==2.2.3`
in its VS Code terminal before checking Lesson 23.

## Vocabulary and Python syntax

| Term | Meaning | Example |
|---|---|---|
| **Pipeline** | A sequence of operations whose outputs feed later operations | Read a catalog, select long books and write a shelf report. |
| **ETL** | Extract, transform, load | Read a CSV, filter its rows and write the result to a new file. |
| **Extract** | Read a source into a usable representation | Load a CSV while keeping shelf codes as text. |
| **Transform** | Apply a rule to the data | Select works longer than 70 pages. |
| **Load** | Write the result to its destination | Save a report in the reports directory. |
| **Validation** | Test the conditions a stage needs or promises | Require a page count column before filtering. |
| **Configuration** | Values that specify how a particular run should behave | Source path, output directory and page limit |
| **Snapshot** | A report that describes one state of the data | Today's list of books over 70 pages |
| **Path** | A location in the filesystem | `raw/items.csv` names a file inside the `raw` directory. |
| **Reproducibility** | The ability to obtain a result again from the recorded inputs, rules and environment | Rebuild a shelf report starting from the original export. |

### Reading and writing a table

Pass a filename or path to `pd.read_csv` to load a table. Give
`to_csv` a destination to save the result. Keep the two paths
separate so you can rerun the program on the original data.

| Expression | Effect |
|---|---|
| `pd.read_csv(source)` | Read a CSV file into a DataFrame. |
| `dtype={"shelf": str}` | Read identifiers in that column as text. |
| `na_values=["?"]` | Treat a question mark as an additional missing-value marker. |
| `usecols=["shelf", "pages"]` | Select named fields when reading. |
| `for row in d.itertuples(index=False):` | Visit the rows in their current order. Read each field by name, leaving out the row index. |
| `from pathlib import Path` | Import the standard library class for representing file and directory locations. |
| `Path("raw") / "items.csv"` | Join a directory and filename to build a path without opening the file. |
| `pd.to_numeric(values, errors="raise")` | Raise an exception for text that cannot be converted to a number. Already missing entries can stay missing. |
| `report.to_csv(index=False)` | Return CSV text, omitting the pandas index. |
| `report.to_csv(target, index=False)` | Write the CSV file at the supplied path. |

(l23-review-pipeline)=
## Follow a record through the pipeline

A librarian needs a fresh report of items longer than 70 pages
whenever the catalog changes. Shelf labels such as `004` identify
locations, so the leading zeros matter. The symbol `?` marks an unknown
page count. Skip that item. A missing page count **column** would
make the entire source unsuitable.

| Stage | Input | Result to check |
|---|---|---|
| Extract | `raw/items.csv` | The shelf ID `004` still has three characters. |
| Validate | Column names and parsed values | The required fields exist and recorded page counts are numeric. |
| Transform | Records and the limit 70 | A work with 81 pages qualifies. A work with 70 does not. |
| Load | Selected rows and a destination | `reports/large.csv` starts with `shelf,pages`. |

The stages have different failure modes. If the first table already
contains `4` instead of `"004"`, changing the report writer is too late.
Inspect the input and output of the earliest stage that could have
changed the value.

### Trace one row and one decision

Follow these two lines from an export. The report needs a single
header even if every item has an unknown page count.

| Raw CSV line | After extraction | Decision at 70 pages | Written record |
|---|---|---|---|
| `004,81` | Shelf `"004"`, pages `81.0` | `81.0 > 70` is true. | `004,81.0` |
| `012,?` | Shelf `"012"`, pages `NaN` | There is no known length to compare. | No record |

Now replace `?` with `-2`. A filter alone would quietly drop the
second row again. A validation step has a different job. A negative
page count violates the catalog's rules, so this time the program
must stop before publishing **any** rows. The librarian can still
use the previous report while the source is corrected.

## Extract the right fields and types

### Read identifiers as text

A parser uses the values it sees to infer types. A digit-only shelf
column can look like a collection of integers. Once the parser replaces
`"004"` with 4, converting it to a string gives `"4"`. The original
width could have been one, three or more characters.

Two options in `pd.read_csv` act at different levels. In
`dtype={"shelf": str}`, the dictionary maps a **column name** to a
type. The value `str` is the type itself. In `na_values=["?"]`, the
list supplies extra **field values** that mean missing across the file.
Here `"?"` is reserved for that purpose.

<!-- sample: raw/items.csv -->

In {ref}`Live Code <browser-live>`, run the cell as written. In VS Code,
create a `raw` folder inside your scratch folder. Download `items.csv`
into `raw` and run your script from the scratch folder, one level up.

:::{admonition} Browser experiment A · Read the same file twice
:class: experiment

Predict the shelf labels from each read. Remove `na_values=["?"]`
and its preceding comma from the second call. Print `named["pages"]`
and `named.dtypes` to inspect the values and type together.
:::

```{code-cell} python
import pandas as pd

source = "raw/items.csv"
auto = pd.read_csv(source)
named = pd.read_csv(source, dtype={"shelf": str}, na_values=["?"])
print(auto["shelf"].tolist(), named["shelf"].tolist())
print(named["pages"].isna().tolist())
```

Both calls to `pd.read_csv` open the file from the beginning. Line 4
lets pandas infer the types. Line 5 tells pandas how to interpret
the shelf codes and the question mark.

| Observation | Default read | Read with both options |
|---|---|---|
| Shelf values | `[4, 12]` | `['004', '012']` |
| Page values | `['81', '?']` | `[81.0, nan]` |
| Missing page flags | `[False, False]` | `[False, True]` |

Removing only `na_values` leaves the shelf codes intact. Pandas
now reads `"?"` as text and keeps `"81"` as text in the same column.
In the course version of pandas, `pages` has dtype `object`.
Comparing `named["pages"] > 70` raises `TypeError` because the
operation compares strings with an integer. Check for unexpected
text immediately after extraction so you can identify the offending
field before filtering any rows.

### Read a named subset

A supply export includes a note. A cost report has no reason to
carry that field. Predict the keys that will appear in the dictionary
and the type of the cost.

<!-- sample: lesson23_supplies.csv -->

For VS Code, put this download beside your script. This example uses a
filename without the `raw/` prefix.

```{code-cell} python
import pandas as pd

d = pd.read_csv("lesson23_supplies.csv", usecols=["name", "cost"])
print(d.to_dict("records"))
```

Expected output

```text
[{'name': 'pen', 'cost': 2}]
```

Line 3 gives `read_csv` the two names to keep. The parser reads
`2` as an integer. The output includes no `note` field, even
though the original text still contains `blue`.

Change `usecols` to `["cost", "name"]`. Pandas still reads those
fields in **file order**. If the destination requires a particular
order, select it explicitly after reading with `d[["cost", "name"]]`.
If you ask for `"costs"` instead of `"cost"`, `read_csv` raises
`ValueError` during extraction. The assignment to `d` never completes.

[pandas · Reading CSV files](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.read_csv.html)

### Pass one record at a time to another function

Suppose a label printer expects the name and cost of one item at a
time. A plain `for` loop over a DataFrame visits its **column names**.
To feed the printer, use `itertuples`. It produces one named tuple
per row. A named tuple lets you read a field by its column name.

```{code-cell} python
import pandas as pd

items = pd.DataFrame({"name": ["pen", "pad"], "cost": [2, 5]}, index=[7, 3])
for column in items:
    print(column)
for row in items.itertuples(index=False):
    print(row.name, row.cost)
```

| Loop | First line printed | Second line printed |
|---|---|---|
| `for column in items` | `name` | `cost` |
| `for row in items.itertuples(index=False)` | `pen 2` | `pad 5` |

To include the row label, remove `index=False` and print
`row.Index, row.name, row.cost`. The first line of that loop becomes
`7 pen 2`. The index identifies the record even though its position
in the table is zero. Use a column operation for a calculation such
as doubling every cost. Reach for a row loop when the next operation
needs a single record or depends on earlier rows.

[pandas · Iterating over rows with named fields](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.itertuples.html)

<p class="l01-practice"><strong>Try P23.1</strong> · In <code>practice/lesson23.md</code>, check a photo archive header before reading its records.</p>

## Separate policy from file handling

### State the dependencies of a transformation

Return to the library's page limit. Once the catalog is in a DataFrame,
the decision to include a work depends only on its page count and the
limit. Compare how a caller supplies those inputs in the two versions
of `select`.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Hidden inputs
:class-card: comparison-card

```python
def select():
    take = items["pages"] > cutoff
    return items.loc[take].copy()
```

The call `select()` looks the same even if another part of the
program has changed `items` or `cutoff`. A test must set both global
variables before calling the function.
:::
:::{grid-item-card} Explicit inputs
:class-card: comparison-card

```python
def select(frame, limit):
    take = frame["pages"] > limit
    return frame.loc[take].copy()
```

The two calls `select(sample, 70)` and `select(sample, 90)` use the
same table with different limits. The copy lets the caller edit the
selected rows independently of `sample`.
:::
::::

### Reject an invalid source before writing

`required - available` is a **set difference** when both operands are
sets. Here it leaves the required column names absent from the input.
The test `if missing:` uses Python’s truth rule for sets. An empty
set is false. Even one missing name makes the set true.

:::{admonition} Browser experiment B · Distinguish missing fields from empty results
:class: experiment

The next version, `long_items`, also checks the column names before
filtering. Predict which shelf appears at a limit of 70. Change the limit to
82 and inspect the result's columns. Then rename `"pages"` to
`"length"` in `sample` only and compare what happens.
:::

```{code-cell} python
import pandas as pd

def long_items(frame, limit):
    missing = {"shelf", "pages"} - set(frame.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    return frame.loc[frame["pages"] > limit, ["shelf", "pages"]]

sample = pd.DataFrame({"shelf": ["H", "J"], "pages": [64, 82]})
print(long_items(sample, 70))
```

Line 4 finds the required names absent from the table. If any are
missing, line 6 raises an exception before the comparison. Otherwise
line 7 applies the limit and chooses the output columns in order.

| Input | Limit | Result |
|---|---:|---|
| H has 64 pages, J has 82 | 70 | One row, J |
| H has 64 pages, J has 82 | 82 | Zero rows with both columns |
| Page column renamed | 82 | `ValueError` naming the missing field |

The writer can save either of the first two results. At 82, the
comparison `82 > 82` is false, so the correct report has a header
and no records. When `pages` is absent, the program cannot determine
which items qualify. Stop before replacing an existing report.

### Verify the output when no row qualifies

An empty selection still needs a readable CSV header. A room planner
needs a report for rooms seating more than 20 people. The only room
seats eight. Predict what remains after trimming outer whitespace.

```{code-cell} python
import pandas as pd

d = pd.DataFrame({"room": ["N"], "seats": [8]})
print(d.loc[d["seats"] > 20].to_csv(index=False).strip())
```

Expected output

```text
room,seats
```

On line 4, the comparison produces a false flag for the only row.
The selection still has its two columns. With no destination argument,
`.to_csv(index=False)` returns text. The header survives, and
`.strip()` removes the trailing line ending for display.

Replace `20` with `7` to include the room. The data line is now
`N,8`. With `index=True`, the header becomes `,room,seats` and the
record becomes `0,N,8`. A reader expecting two fields would now
receive three. Use `index=False` for this report. If an index holds
an ID that belongs in the output, give the field a name and include
it in the agreed column list.

[pandas · Writing CSV files](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.to_csv.html)

<p class="l01-practice"><strong>Try P23.2</strong> · In <code>practice/lesson23.md</code>, normalize captions independently of the file reader.</p>

## Build a repeatable report

### Keep source, configuration and output separate

Keep the original catalog in `raw/`. Choose the limit at the call site
and use a different directory for generated reports. That separation
also keeps a program scanning the input directory from treating a
previous report as a new source.

| Location or value | Responsibility | What to keep for a rerun |
|---|---|---|
| `raw/items.csv` | Original input | The exact export or a stable version ID |
| `limit=70` | Selection policy | Threshold, units and whether equality counts |
| `shelves.py` | Program | The revision and package versions |
| `reports/large.csv` | Generated output | The expected header, order and reference totals |

### Resolve a path before opening a file

In Lesson 15, the `tmp_path` fixture supplied a path. To choose one
yourself, import `Path` from `pathlib`. A **relative path** starts at
the process's working directory, which can differ from the folder
containing the script. An **absolute path** gives the full location.

Python lets a type define what an operator does. This is called
**operator overloading**. With numbers, `/` divides. With a `Path` on
the left, `/` joins path components. `Path("raw") / "items.csv"`
describes the location without reading the file. `Path.cwd()` gives
the working directory, and `source.resolve()` shows the full path
Python will use from there.

```{code-cell} python
from pathlib import Path

source = Path("raw") / "items.csv"
print(Path.cwd())
print(source.resolve())
```

In Live Code, look at the end of the second path. It adds `raw/items.csv`
to the working directory on the first line. Your VS Code path will
start differently. From a folder named `library`, the second path ends in
`library/raw/items.csv`. Move into `raw` and run the same code again.
Now it ends in `library/raw/raw/items.csv`. The expression has not
changed. The starting directory has. By default, `resolve()` can show
that absolute location even when the file is missing.

| Expression | Effect |
|---|---|
| `source: Path` in a signature | The caller should supply a path object. A plain string has no `resolve` method. |
| `source.stem` | Return `"items"`, the filename with its last suffix removed. |
| `Path("reports").mkdir(exist_ok=True)` | Create the folder or accept an existing directory of that name. |

`open`, `pd.read_csv` and `to_csv` all accept a path directly.
Constructing the path itself creates neither a file nor a directory.

### Run the stages in order

Run the entire pipeline here, even if you skipped experiment B.
The catalog is the same one you read in experiment A. Predict which
rows pass a strict limit of 70 pages and when the report first changes.

<!-- sample: raw/items.csv -->

For VS Code, save the cell as `shelves.py` in a scratch folder with
`items.csv` inside its `raw` subfolder. Run `python shelves.py` from the
scratch folder. The script creates `reports` if needed and replaces
`reports/large.csv` only after validation.

Read the script in execution order. Python defines the three functions
first. When you run the file directly, `__name__` is `"__main__"`, so
Python enters the block at the bottom. `target.parent` gives the
`reports` directory and `.mkdir(exist_ok=True)` makes sure it exists.
Then follow the call to `shelf_report` back up to its definition.
Importing the file from a test skips this block and leaves the report
untouched.

```{code-cell} python
from pathlib import Path
import pandas as pd

def long_items(frame, limit):
    missing = {"shelf", "pages"} - set(frame.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    return frame.loc[frame["pages"] > limit, ["shelf", "pages"]]

def read_catalog(source):
    items = pd.read_csv(
        source, usecols=["shelf", "pages"], dtype={"shelf": str},
        na_values=["?"]
    )
    pages = pd.to_numeric(items["pages"], errors="raise")
    if (pages < 0).any():
        raise ValueError("Page counts must be nonnegative")
    items["pages"] = pages
    return items

def shelf_report(source, target, limit):
    if source.resolve() == target.resolve():
        raise ValueError("Choose a separate report path")
    items = read_catalog(source)
    report = long_items(items, limit)
    report.to_csv(target, index=False)

if __name__ == "__main__":
    source = Path("raw") / "items.csv"
    target = Path("reports") / "large.csv"
    target.parent.mkdir(exist_ok=True)
    shelf_report(source, target, limit=70)
    print("Saved in reports/large.csv:")
    print(target.read_text(), end="")
```

`pd.to_numeric` with `errors="raise"` rejects a word such as `"long"`.
An existing `NaN` survives conversion. For `[81.0, NaN]`, `pages < 0` gives two false
flags, so `.any()` is false. Changing the second value to `-2`
changes that flag to true and stops the run.

The main block supplies two paths and the limit 70. Follow the call
to `shelf_report` in execution order.

| Statement in the function | Effect on this run | Reason the run could stop here |
|---|---|---|
| `source.resolve() == target.resolve()` | The catalog and report paths are different. | Both paths identify the same resolved name. |
| `items = read_catalog(source)` | Read the CSV once and validate both records. | A required column is missing or a recorded length is invalid. |
| `report = long_items(items, limit)` | Select shelf `"004"` from the table in memory. | A caller supplied a table without the expected columns. |
| `report.to_csv(target, index=False)` | Open the destination for the first time and write the report. | The output directory is missing or the file is locked. |

The source reader validates its own file. The column check in
`long_items` also protects a caller that built a table another way.

**Expected `reports/large.csv` at 70 pages**

```text
shelf,pages
004,81.0
```

The last line of code reads the finished report. The unknown length
for shelf 012 became `NaN` at extraction, so its comparison with 70
was false. The missing
value also explains why pandas stored 81 as a floating-point number.

**Try two reruns.** Change only `limit=70` to `limit=81`. The new file
contains just the header because the comparison is strict. Now inspect
a second catalog with an invalid page count.

<!-- sample: raw/negative.csv -->

In VS Code, download `negative.csv` into `raw`. Restore the limit to 70
and replace `"items.csv"` with `"negative.csv"` in the main block.
This run raises `ValueError` before the writer opens. The previous
header-only report survives. To check it, run the next cell in the
same session, then restore `"items.csv"` in the main program.

```{code-cell} python
from pathlib import Path

report = Path("reports") / "large.csv"
if report.exists():
    print(report.read_text(), end="")
else:
    print("Run the shelf report above to create reports/large.csv.")
```

If you start with this check, it tells you how to create the file.
After the failed run, it prints just `shelf,pages`.

### Handle a failure where a decision is possible

A transformation can explain a bad input. The caller can decide
whether to request another file, display a diagnostic or stop.
For an interactive run, replace the `shelf_report(...)` call and the
two print statements in the main block with this handling, indented
under the main guard.

Python checks the `except` clauses in order and runs the first one
that matches. A handler for `OSError` would also catch its more
specific type `FileNotFoundError`. Inside the handler, `as exc` gives
you the exception object so you can inspect what failed.

```python
try:
    shelf_report(source, target, limit=70)
except FileNotFoundError as exc:
    print("Missing path", exc.filename)
except ValueError as exc:
    print("Check the catalog", exc)
```

A missing input file raises `FileNotFoundError`. The attribute
`exc.filename` identifies the missing path. If the output directory
is missing, pandas can raise the more general `OSError`
when `to_csv` checks the parent directory. The first `except` branch
catches the missing input but misses the broader `OSError`.
To diagnose other file errors, add an
`except OSError as exc` branch after the more specific handler and
print the exception with the intended path.

For an unattended run, let the calling program detect the failure.
Validating before writing protects an existing report from bad
input. A disk error during the write can still leave a partial file.

### Replace a snapshot and append to a log

A snapshot describes the current source. A log records events over
time. If the library runs the same shelf report twice, its snapshot
should still list each qualifying item only once.

:::{admonition} Browser experiment C · Write two snapshots
:class: experiment

The first report lists two shelves. The second lists only one.
Predict which rows will be present after both writes to the same file.
:::

```{code-cell} python
import pandas as pd

first = pd.DataFrame({"shelf": ["004", "012"], "pages": [81, 95]})
second = pd.DataFrame({"shelf": ["004"], "pages": [84]})
target = "lesson23_report.csv"

first.to_csv(target, index=False)
second.to_csv(target, index=False)

with open(target) as source:
    print(source.read(), end="")
```

**Expected `lesson23_report.csv` after both writes**

```text
shelf,pages
004,84
```

By default, each call to `to_csv` replaces the file. Shelf `012` was
in the first report only. Its absence from the final file confirms
that the second write replaced the entire snapshot.

Change only the second write on line 8. The first write resets the
example each time you run it.

| Second write | File after both writes |
|---|---|
| `second.to_csv(target, index=False)` | One header and the latest row, `004,84`. |
| `second.to_csv(target, index=False, mode="a")` | Both reports, including a second header between the data rows. |
| `second.to_csv(target, index=False, mode="a", header=False)` | One header followed by all three data rows. |

Appending can make sense for a log when each row records a new event.
For this snapshot, appending would leave two page counts for shelf
`004` and keep the outdated row for `012`.

### Derive a name from the input path

A monthly job should preserve the source name in a separate directory.
Predict how much of `march.csv` survives in the generated path.

```{code-cell} python
from pathlib import Path

source = Path("incoming") / "march.csv"
result = Path("out") / f"{source.stem}_checked.csv"
print(result.as_posix())
```

Expected output

```text
out/march_checked.csv
```

The `/` operator joins path components. On line 4, `source.stem`
gives `"march"`. The call to `.as_posix()` displays forward slashes
consistently. It creates no files.

With `"march.final.csv"`, the result is `out/march.final_checked.csv`.
The stem retains `.final` because only the last suffix is removed.
Two sources named `march.csv` in different directories would produce
the same output path. Writing the second report could overwrite the
first. Preserve a source folder name or add a unique source ID to
distinguish them.

[Python · Working with paths](https://docs.python.org/3.11/library/pathlib.html)

<p class="l01-practice"><strong>Try P23.3</strong> · In <code>practice/lesson23.md</code>, rebuild a photo index and check the file after a second run.</p>

### Distinguish a failed refresh from an empty report

A reader sees yesterday’s two books after today's import failed. The
file exists, but the reader cannot tell whether it is current. Record
the input version and whether the refresh succeeded. On a successful
run with no qualifying books, the new report contains its header and
zero rows. On a failed run, surface the error and label any retained
file as the last successful result. Those two conditions call for
different actions even if neither produces a new qualifying book.

## Diagnose a pipeline by stage

| Symptom | Likely cause and a check |
|---|---|
| Shelf identifiers lost zeros | The parser inferred numbers. Inspect `items["shelf"].tolist()` immediately after reading. |
| A numeric comparison raises `TypeError` | A text marker may have survived parsing. Compare `items.dtypes` and the original spelling of each missing marker. |
| An empty report has no header | A new empty frame can lose its columns. Inspect `report.columns` just before writing. |
| Totals double on a second run | Check for append mode. If the writer replaces the file, check whether the reader also includes old reports. |
| A report appears in an unexpected folder | A relative path depends on the working directory. Print `Path.cwd()` and `target.resolve()`. |

Use the smallest input that reaches the suspected stage. A two-row
DataFrame can test the comparison at 70 and 71 without reading a file.
To reproduce a lost leading zero, save a shelf code such as `004` in
a small CSV file and inspect it immediately after `pd.read_csv`.
To test replacement, write two different reports to the same path
in a scratch directory and read the final file back.

## Assignments and submission

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson23.md` and `practice/lesson23.py` | `python check.py --practice 23` |
| Homework | `lesson23.md` and `lesson23.py` | `python check.py --lesson 23` |

**HW6 is due before Lesson 28.**

[Lesson 24](lesson24.ipynb) introduces **Plotly Express** in a
Jupyter notebook. The **PEX2 code review is at Lesson 25**.
