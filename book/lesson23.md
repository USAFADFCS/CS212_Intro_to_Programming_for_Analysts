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
class. After submitting the check, reopen this chapter and open your
**HW6** repository in VS Code.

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

Open `practice/lesson23.md` and `practice/lesson23.py`. Use a script
to run the same steps from a fresh process. The {ref}`Live Code <browser-live>`
examples keep their data in memory so you can inspect what a file would
contain before writing to disk.

## Vocabulary and Python syntax

| Term | Meaning | Example |
|---|---|---|
| **Pipeline** | A sequence of operations whose outputs feed later operations | Read a catalog, select long works and write a shelf report. |
| **Extract** | Read a source into a usable representation | Load a CSV while keeping shelf codes as text. |
| **Transform** | Apply a rule to the data | Select works longer than 70 pages. |
| **Load** | Write the result to its destination | Save a report in the reports directory. |
| **Validation** | Test the conditions a stage needs or promises | Require a page count column before filtering. |
| **Configuration** | Values that specify how a particular run should behave | Source path, output directory and page limit |
| **Snapshot** | A report that describes one state of the data | Today's complete list of qualifying works |
| **Reproducibility** | The ability to obtain a result again from the recorded inputs, rules and environment | Rebuild a shelf report starting from the original export. |

### Reading and writing a table

**ETL** stands for **extract, transform, load**. A pipeline reads
records from a source, applies rules to them and writes a result.
Validation belongs wherever the next step depends on an assumption.
For example, check that a page count is numeric before comparing it
with a limit.

| Expression | Effect |
|---|---|
| `StringIO(text)` | Create a file-like text stream in memory. |
| `pd.read_csv(source)` | Parse a path or a stream into a DataFrame. |
| `dtype={"shelf": str}` | Read identifiers in that column as text. |
| `na_values=["?"]` | Treat a question mark as an additional missing-value marker. |
| `usecols=["shelf", "pages"]` | Select named fields when reading. |
| `Path("raw") / "items.csv"` | Build a filesystem path without opening the file. |
| `report.to_csv(index=False)` | Return CSV text, omitting the pandas index. |
| `report.to_csv(target, index=False)` | Write the CSV to the supplied path or stream. |

(l23-review-pipeline)=
## Follow a record through the pipeline

A librarian needs a report of items longer than 70 pages. The raw
export uses shelf labels such as `004`. The symbol `?` means that
the page count is unknown. An unknown length cannot qualify for
this report. A missing page count **column** would make the entire
source unsuitable.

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

## Extract the right fields and types

### Read identifiers as text

A parser uses the values it sees to infer types. A digit-only shelf
column can look like a collection of integers. Once the parser replaces
`"004"` with 4, converting it to a string gives `"4"`. The original
width could have been one, three or more characters.

:::{admonition} Browser experiment A · Read the same text twice
:class: experiment

Predict the shelf labels from each read. Remove `na_values=["?"]`
and its preceding comma from the second call. Print `named["pages"]`
and `named.dtypes` to inspect the values and type together.
:::

```{code-cell} python
from io import StringIO
import pandas as pd

text = "shelf,pages\n004,81\n012,?\n"
auto = pd.read_csv(StringIO(text))
named = pd.read_csv(StringIO(text), dtype={"shelf": str}, na_values=["?"])
print(auto["shelf"].tolist(), named["shelf"].tolist())
print(named["pages"].isna().tolist())
```

Line 4 contains a header and two records. Each `\n` ends one line.
Lines 5 and 6 each create a new stream positioned at its beginning.
The two parsers see the same characters but receive different rules.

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

### Rewind a stream before reading it again

An open stream has a position. Reading to the end advances that
position. A second read from the same object can therefore find no
header at all. Construct a fresh `StringIO(text)` or call `seek(0)`
before a second pass over a seekable stream. Run the two snippets in
order with `text` from experiment A.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Inspect a header
:class-card: comparison-card

```python
stream = StringIO(text)
print(stream.readline().strip())
# shelf,pages
```

The next read will start at `004,81`.
:::
:::{grid-item-card} Restart at the beginning
:class-card: comparison-card

```python
stream.seek(0)
table = pd.read_csv(stream)
print(table.columns.tolist())
# ['shelf', 'pages']
```

Rewinding restores the header for the parser. Without `seek(0)`,
the parser would treat `004,81` as the column names and lose that
record from the data.
:::
::::

### Read a named subset

A supply export includes a note. A cost report has no reason to
carry that field. Predict the keys that will appear in the dictionary
and the type of the cost.

```{code-cell} python
from io import StringIO
import pandas as pd

text = "name,cost,note\npen,2,blue\n"
d = pd.read_csv(StringIO(text), usecols=["name", "cost"])
print(d.to_dict("records"))
```

Expected output

```text
[{'name': 'pen', 'cost': 2}]
```

Line 5 gives `read_csv` the two names to keep. The parser reads
`2` as an integer. The output includes no `note` field, even
though the original text still contains `blue`.

Change `usecols` to `["cost", "name"]`. Pandas still reads those
fields in **file order**. If the destination requires a particular
order, select it explicitly after reading with `d[["cost", "name"]]`.
If you ask for `"costs"` instead of `"cost"`, `read_csv` raises
`ValueError` during extraction. The assignment to `d` never completes.

[pandas · Reading CSV files](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.read_csv.html)

<p class="l01-practice"><strong>Try P23.1</strong> in <code>practice/lesson23.md</code> to inspect a photo archive header before processing any records.</p>

## Separate policy from file handling

### State the dependencies of a transformation

A selector needs the data and the limit. It can work with a tiny
table from a test, a chapter example or a full catalog. Compare what
a caller must know to use these two functions.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Hidden inputs
:class-card: comparison-card

```python
def select():
    take = items.pages > cutoff
    return items.loc[take]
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

:::{admonition} Browser experiment B · Distinguish missing fields from empty results
:class: experiment

Predict which shelf appears at a limit of 70. Change the limit to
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

A room planner needs a CSV for rooms seating more than 20. The
only room seats eight. Before running the cell, write down every
character you expect to see after trimming outer whitespace.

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

<p class="l01-practice"><strong>Try P23.2</strong> in <code>practice/lesson23.md</code> to test a caption transformation independently of the files that surround it.</p>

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

A relative path starts at the process's working directory. Inspect
`Path.cwd()` if the same program finds its file in one terminal and
fails in another. `Path("reports").mkdir(exist_ok=True)` creates the
directory if it is missing. Building a path alone writes nothing.

### Run the stages in order

In a scratch folder, create `raw/items.csv` from the text in experiment A.
Use a real line break at each `\n`. Create an empty `reports` directory
alongside `raw`. Save the `long_items` function from experiment B above
this code in `shelves.py`. Run `python shelves.py` from the scratch folder.

The report accepts nonnegative numeric page counts, skips unknown
lengths and keeps qualifying records in source order.

```python
from pathlib import Path
import pandas as pd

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
    shelf_report(source, target, limit=70)
```

The main block supplies two paths and the limit 70. The path check
guards against overwriting the original catalog. `read_catalog` uses
`usecols` to catch a missing field and `pd.to_numeric` to reject
unrecognized text. It also rejects negative counts. The separate
column check in `long_items` protects calls with tables from other
sources.

Open `reports/large.csv`. The header is `shelf,pages` and the single
record is `004,81.0`. The unknown length for shelf 012 became `NaN`
at extraction, so its comparison with 70 was false. The missing
value also explains why pandas stored 81 as a floating-point number.

### Handle a failure where a decision is possible

A transformation can explain a bad input. The caller can decide
whether to request another file, display a diagnostic or stop.
For an interactive run, replace the final call above with this
handling inside the main block.

```python
try:
    shelf_report(source, target, limit=70)
except FileNotFoundError as exc:
    print("Missing path", exc.filename)
except ValueError as exc:
    print("Check the catalog", exc)
```

A missing input file raises `FileNotFoundError`. If the output
directory is missing, pandas can raise the more general `OSError`
when `to_csv` checks the parent directory. The first `except` branch
catches the missing input but misses the broader `OSError`.
To diagnose other file errors, add an
`except OSError as exc` branch after the more specific handler and
print the exception with the intended path.

For an unattended run, let the calling program detect the failure.
Validating before writing protects an existing report from bad
input. A disk error during the write can still leave a partial file.

### Replace a snapshot and append to a log

:::{admonition} Browser experiment C · Write two snapshots
:class: experiment

Count the headers in the output. Delete only the indented line that
creates a fresh stream. Predict how many copies of the header will
appear when you rerun the cell.
:::

```{code-cell} python
from io import StringIO
import pandas as pd

report = pd.DataFrame({"section": ["History"], "volumes": [17]})
stream = StringIO()
for run in range(2):
    stream = StringIO()
    report.to_csv(stream, index=False)
print(stream.getvalue())
```

Each pass normally creates a new destination. The second stream
therefore contains just one header and one record. Without the reset,
the stream's position is already past the first record. The next
write adds a second header and a second record.

| Destination | After an identical second run |
|---|---|
| Fresh in-memory stream per run | One copy of the report |
| Same stream, position left at the end | Two copies including both headers |
| Same file path, default `to_csv` write mode | The latest snapshot replaces the earlier one. |
| File path opened in append mode | Additional records accumulate. Plan explicitly for headers and repeated runs. |

A snapshot describes the current source. A log records events over
time. To test a snapshot writer, use two records on the first run
and one on the second. Read the final report back. Only the second
run's record should remain. An append could leave all three rows.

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

<p class="l01-practice"><strong>Try P23.3</strong> in <code>practice/lesson23.md</code> to rebuild a photo index and check what survives a second run.</p>

## Diagnose a pipeline by stage

| Symptom | First observation to inspect |
|---|---|
| Shelf identifiers lost zeros | The values immediately after parsing |
| A filter rejects a numeric comparison | The column dtype and original missing markers |
| A valid empty report has no header | The columns of the selected frame before serialization |
| Totals double on a second run | Whether the output is appended or read back as a source |
| A report appears in an unexpected folder | The working directory and the resolved destination path |

Use the smallest input that reaches the suspected stage. A two-row
DataFrame can test the comparison at 70 and 71 without reading a file.
To reproduce a lost leading zero, pass CSV text containing `004` through
the parser with `StringIO`. To check whether a second run replaces an
existing file, write twice to the same path in a scratch directory
and read the final file back.

## Assignments and submission

Save `practice/lesson23.py` and run `python check.py --practice 23`
from the HW6 root. Start **HW6 Lesson 23** in `lesson23.md` and
`lesson23.py`. Run `python check.py --lesson 23`, update
`DOCUMENTATION.md`, commit and push. Complete unfinished work
outside class. HW6 is due **before Lesson 28**.

[Lesson 24](lesson24.ipynb) introduces **Plotly Express** in a
Jupyter notebook. The **PEX2 code review is at Lesson 25**.
