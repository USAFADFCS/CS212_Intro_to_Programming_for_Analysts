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

## Vocabulary and Python syntax

| Term | Meaning | Example |
|---|---|---|
| **Header** | The first record naming the fields in a CSV table | `contact,seconds` names two fields. |
| **Pipeline** | A sequence of operations whose outputs feed later operations | Read a file, select rows and write a report. |
| **ETL** | Extract, transform, load | Three jobs in a pipeline |
| **Extract** | Read a source into a usable representation | Load a CSV while keeping identifiers as text. |
| **Transform** | Apply a rule to the data | Select durations above a limit. |
| **Load** | Write the result to its destination | Save a CSV in the reports directory. |
| **Contract** | Inputs a stage accepts and results it promises | Return qualifying rows in source order. |
| **Validation** | Test the conditions a stage needs or promises | Require a duration column before filtering. |
| **Configuration** | Values that specify how a particular run should behave | Source path, output directory and limit |
| **Snapshot** | A report that describes one state of the data | Today's list of qualifying records |
| **Path** | A location in the filesystem | `raw/items.csv` names a file inside the `raw` directory. |
| **Reproducibility** | The ability to obtain a result again from recorded inputs, rules and environment | Rebuild a report from the original export. |

### Keywords, functions and methods

`import` makes a module or name available. In a call such as
`pd.read_csv(source, dtype=str)`, `source` is a positional argument and
`dtype=str` is a keyword argument. The name `dtype` tells this particular
function what the value `str` controls.

| Expression | Effect |
|---|---|
| `pd.read_csv(source)` | Read a CSV file into a DataFrame. |
| `dtype={"contact": str}` | Read identifiers in that column as text. |
| `keep_default_na=False` | Disable the usual missing markers so text such as `"NA"` can stay literal. |
| `na_values=["?"]` | Treat a question mark as an additional missing-value marker. |
| `usecols=["contact", "seconds"]` | Select named fields when reading. |
| `for row in d.itertuples(index=False):` | Visit the rows in their current order. Read each field by name, leaving out the row index. |
| `from pathlib import Path` | Import the standard library class for representing file and directory locations. |
| `Path("raw") / "items.csv"` | Join a directory and filename to build a path without opening the file. |
| `pd.to_numeric(values, errors="raise")` | Raise an exception for text that cannot be converted to a number. Already missing entries can stay missing. |
| `report.to_csv(index=False)` | Return CSV text, omitting the pandas index. |
| `report.to_csv(target, index=False)` | Write the CSV file at the supplied path. |
| `raise ValueError("Invalid reading")` | Stop the current operation and signal that the input violated a rule. |
| `try` and `except ValueError as exc` | Attempt an operation and handle this kind of failure, with `exc` naming the exception. |

Pass a filename or path to `pd.read_csv` to load a table. Give
`to_csv` a destination to save the result. Keep the two paths
separate so you can rerun the program on the original data.

(setup-23)=
## Check pandas

After Check 5, accept the HW6 invitation, clone the repository and open
its top-level folder in VS Code. Select the {ref}`Python interpreter you used in Lesson 20 <setup-20>`.
In a new terminal, check the version used by the homework checker.

```sh
python -c "import pandas as pd; print(pd.__version__)"
```

Expect `2.2.3`. In a fresh environment, run
`python -m pip install numpy==2.4.6 pandas==2.2.3` and repeat the check.
Run the chapter examples in {ref}`Live Code <browser-live>` or in a
separate scratch folder in VS Code.

## Can the next shift rebuild your report?

A filtered report discards information. If the next shift wants to
lower the cutoff, it needs the original records. A **pipeline** makes
that rerun possible. Keep the raw file, pass the rule into a function
and send the result to a separate destination.

### Design the stages from the data they exchange

[SWEBook §7.4.1 · Dataflow pipelines](https://www.swebook.org/chapters/07-architectural-patterns/index.html#741-dataflow-pipelines--pipes-and-filters)
describes the **pipes and filters** pattern. A *filter* does one job,
such as validating a table or computing a total. A *pipe* carries the
result to the next stage. In this small Python version we pass a return
value as the next function's argument. Each stage can be tested with
a small example of the data it expects.

**Raw file → extract → validate → transform → verify → write**

Read the arrows as handoffs. Decide what each one carries. ETL names
the three main jobs. Extract the source, transform the data and load
the result at its destination. Put checks on both sides of the
transformation. Checking the input catches a missing column. Checking
the output catches a column lost during selection.

Suppose `read_data(source)` returns a DataFrame. In
`rows = read_data(source)`, `rows` names that intermediate table.
A second call, `select(rows, limit)`, can work with a table from a
file **or** one you make in a test. Both tables must provide the
columns and types the selection function expects.

(l23-review-pipeline)=
## Follow a record through the pipeline

Return to the simulated satellite exercise from {ref}`Lesson 20 <l20-contact-log>`.
Summit now exports one row per **contact**, the time a station and
satellite are in communication. The next shift wants the recordings
from contacts **longer than 70 seconds** for analysis. This threshold
is a rule for the exercise.

| `contact` | `seconds` | What the operator recorded |
|---|---:|---|
| `004` | 81 | A timed contact |
| `012` | `?` | A contact with no recorded duration |

Use `004` to find the recording. Both leading zeros matter. Keep
the unknown duration in the raw log, then omit that row from the report.
If the **column** is missing, stop. The source cannot answer the question.

Suppose a later export also contains a 67-second contact. It disappears
from a report filtered above 70. To lower the limit to 60, which file
must the next shift read again?

| Stage | Input | Result to check |
|---|---|---|
| Extract | `raw/items.csv` | The contact ID `004` still has three characters. |
| Validate | Extracted log | The required fields exist and each known duration is a nonnegative whole number. |
| Transform | Records and the limit 70 | 81 seconds qualifies. Exactly 70 falls outside the selection. |
| Verify | Proposed report | Columns are in order. Every row has a recorded duration above the limit. |
| Load | Selected rows and a destination | `reports/large.csv` starts with `contact,seconds`. |

The stages have different failure modes. If the first table already
contains `4` instead of `"004"`, changing the report writer is too late.
Inspect the input and output of the earliest stage that could have
changed the value.

(l23-trace-one-row-and-one-decision)=
### Trace one row and one decision

Recall {ref}`Lesson 17 on reading a CSV <l17-read-a-table-from-csv>`. Here we tell
pandas that `?` means a missing value. In this example it stores the
durations as floating-point numbers so it can represent a missing
entry with `NaN`. That is why a duration of 81 seconds appears as `81.0`.

Follow these two lines from an export. The report needs a single
header even if every contact has an unknown duration.

<figure id="df-pipe" class="df-trace" aria-label="Follow each contact code into the report">
<figcaption>Follow each contact code into the report</figcaption>
<div class="df-line">
<div class="df-step"><strong>CSV fields</strong>
<table aria-label="CSV fields"><thead><tr><th scope="col">Contact</th><th scope="col">Seconds</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">004</th><td>81</td></tr><tr class="df-other"><th scope="row">012</th><td>?</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">→</span>
<div class="df-step"><strong>After reading</strong>
<table aria-label="After reading"><thead><tr><th scope="col">Contact</th><th scope="col">Seconds</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">&quot;004&quot;</th><td>81.0</td></tr><tr class="df-other"><th scope="row">&quot;012&quot;</th><td>NaN</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">→</span>
<div class="df-step"><strong>Over 70 seconds</strong>
<table aria-label="Over 70 seconds"><thead><tr><th scope="col">Contact</th><th scope="col">Decision</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">004</th><td>Write 81.0</td></tr><tr class="df-other"><th scope="row">012</th><td>Skip</td></tr></tbody></table></div>
</div>
<div class="df-lesson">The saved file has the header <code>contact,seconds</code> and one data row, <code>004,81.0</code>. The text code still has both leading zeros.</div>
</figure>

For a second example, see conversion and CSV files on page 3 of the
{download}`CS 212 pandas reference <downloads/pandas-cheat-sheet.pdf>`.

Now replace `?` with `-2`. A filter alone would quietly drop the
second row again. A validation step has a different job. A negative
duration violates the log's rules, so this time the program
must stop before publishing **any** rows. The analyst can still
use the previous report while the source is corrected.

## Extract the right fields and types

### Read the contract at the door

A file’s **contract** specifies its fields and how to interpret them.
Before choosing the arguments to `pd.read_csv`, use the log
to answer three questions.

1. **Which fields are required?** The report needs the contact code and
   duration. A file containing only those headings has zero contacts.
   A file missing one of the headings cannot support the report.
2. **Which values are labels?** A person looks up a contact by code.
   Losing the first two characters of `"004"` would change the label.
3. **Which spellings mean missing?** This export permits the usual
   pandas missing markers and adds `"?"` for unknown durations.
   Another source might use the literal code `"NA"` for a region.
   In that case, switch off the default markers with
   `keep_default_na=False` and specify any exceptions explicitly.

The arguments act at the point where text becomes a table. Once a
parser has collapsed two spellings to the same value, a later stage
cannot reliably reconstruct the original spelling.

### Read identifiers as text

A parser uses the values it sees to infer types. A digit-only contact
column can look like a collection of integers. Once the parser replaces
`"004"` with 4, converting it to a string gives `"4"`. The original
width could have been one, three or more characters.

Two options in `pd.read_csv` act at different levels. In
`dtype={"contact": str}`, the dictionary maps a **column name** to a
type. The value `str` is the type itself. In `na_values=["?"]`, the
list supplies extra **field values** that mean missing across the file.
Here `"?"` is reserved for that purpose.

<!-- sample: raw/items.csv -->

In {ref}`Live Code <browser-live>`, run the cell as written. In VS Code,
create a `raw` folder inside your scratch folder. Download `items.csv`
into `raw` and run your script from the scratch folder, one level up.

:::{admonition} Browser experiment A · Read the same file twice
:class: experiment

Predict the contact labels from each read. Remove `na_values=["?"]`
and its preceding comma from the second call. Print `named["seconds"]`
and `named.dtypes` to inspect the values and type together.
:::

```{code-cell} python
import pandas as pd

source = "raw/items.csv"
auto = pd.read_csv(source)
named = pd.read_csv(source, dtype={"contact": str}, na_values=["?"])
print(auto["contact"].tolist(), named["contact"].tolist())
print(named["seconds"].isna().tolist())
```

Expected output

```text
[4, 12] ['004', '012']
[False, True]
```

If Live Code shows a PyArrow warning on the first pandas import,
look below it for the printed result.

Both calls to `pd.read_csv` open the file from the beginning. Line 4
lets pandas infer the types. Line 5 tells pandas how to interpret
the contact codes and the question mark.

| Observation | Default read | Read with both options |
|---|---|---|
| Contact values | `[4, 12]` | `['004', '012']` |
| Duration values | `['81', '?']` | `[81.0, nan]` |
| Missing duration flags | `[False, False]` | `[False, True]` |

Removing only `na_values` leaves the contact codes intact. Pandas
now reads `"?"` as text and keeps `"81"` as text in the same column.
In the course version of pandas, `seconds` has dtype `object`.
Comparing `named["seconds"] > 70` raises `TypeError` because the
operation compares strings with an integer. Check for unexpected
text immediately after extraction so you can identify the offending
field before filtering any rows.

### Read a named subset

Summit supplies a second export. The operator recovered the missing
time for contact `012` and added a `note` column. The report still
needs only the original two fields. Use `usecols` to select them
while reading. With `to_dict("records")`, pandas returns a list of
dictionaries, one per row. Predict the keys in each dictionary.

<!-- sample: lesson23_supplies.csv -->

For VS Code, put this download beside your script. Keep the original
`raw/items.csv` unchanged for the full pipeline.

```{code-cell} python
import pandas as pd

contacts = pd.read_csv(
    "lesson23_supplies.csv",
    usecols=["contact", "seconds"],
    dtype={"contact": str},
)
print(contacts.to_dict("records"))
```

Expected output

```text
[{'contact': '004', 'seconds': 81}, {'contact': '012', 'seconds': 95}]
```

Each ID keeps its leading zeros. Both times are known, so pandas
reads the durations as integers. The notes remain in the source file.

Change `usecols` to `["seconds", "contact"]`. Pandas still reads those
fields in **file order**. If a destination requires a different order,
select it explicitly after reading with `contacts[["seconds", "contact"]]`.
If you ask for `"duration"` in place of `"seconds"`, `read_csv` raises
`ValueError` during extraction.

[pandas · Reading CSV files](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.read_csv.html)

(l23-pass-one-record-at-a-time-to-another-function)=
### Pass one record at a time to another function

The operator wants to queue one recording at a time using its ID
and duration. A plain `for` loop over a DataFrame visits its **column
names**. To get the records, use `itertuples`. It produces one named
tuple per row, so you can read each field by its column name.

Use the two records from the second export. Give them row labels 7 and 3
to distinguish a row label from its position and its contact ID.

```{code-cell} python
import pandas as pd

contacts = pd.DataFrame({"contact": ["004", "012"], "seconds": [81, 95]}, index=[7, 3])
for column in contacts:
    print(column)
for row in contacts.itertuples(index=False):
    print(row.contact, row.seconds)
```

Expected output

```text
contact
seconds
004 81
012 95
```

The first loop prints the two column names. The second prints the
two ID and duration pairs. To include the row label, remove
`index=False` and print `row.Index, row.contact, row.seconds`. The
first line of that loop becomes `7 004 81`. It describes contact
`004` at position zero with row label 7.

Use a column operation to test every duration against a limit.
Reach for a row loop when another function needs one recording at a
time.

[pandas · Iterating over rows with named fields](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.itertuples.html)

## Separate policy from file handling

### State the dependencies of a transformation

Switch back to the original log, where `012` still has an unknown
duration. Once the log is a DataFrame, the selection
depends on two inputs, the table and the duration limit. Both versions
below use `.loc[take]` to keep rows where the condition is true, then
`.copy()` to give the caller an independent table. Compare what you
can tell from each function's parameters. Start with this table.
Try each definition separately, since the second replaces the first.

```python
import pandas as pd

contacts = pd.DataFrame({"contact": ["004", "012"], "seconds": [81, None]})
cutoff = 70
```

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Hidden inputs
:class-card: comparison-card

```python
def select():
    take = contacts["seconds"] > cutoff
    return contacts.loc[take].copy()

print(select()["contact"].tolist())
```

Python output

```text
['004']
```

The call `select()` looks the same even if another part of the
program has changed `contacts` or `cutoff`. A test must set both global
variables before calling the function.
:::
:::{grid-item-card} Explicit inputs
:class-card: comparison-card

```python
def select(frame, limit):
    take = frame["seconds"] > limit
    return frame.loc[take].copy()

selected = select(contacts, 70)
print(selected["contact"].tolist())
```

Python output

```text
['004']
```

Change just the call to `select(contacts, 90)`. The result is now
`[]`. You can test both limits without editing a global variable.
:::
::::

(l23-give-each-function-one-reason-to-change)=
### Give each function one reason to change

In {ref}`Lesson 16 on extracting a helper <l16-review-refactoring>`,
you checked that a change in structure preserved the result. Here
the same technique gives you a way to test a rule without a file.

Use [SWEBook §6.2.1 · Modularity](https://www.swebook.org/chapters/06-design-and-architecture/index.html#621-the-modularity-principle)
to decide where to put a change. Hide the CSV settings in the reader.
Give one function the comparison rule. Keep the output filename in
the caller. Then ask what a proposed change would force you to edit.

| Change | Where it belongs | What should still work |
|---|---|---|
| The supplier starts using `"unknown"` for a missing duration. | The reader's missing-value settings | The comparison still handles a missing duration. |
| The operator asks for a 90-second cutoff. | The argument the caller passes | The reader and output layout stay the same. |
| A monthly archive needs another destination. | The path passed to the writer | The same log and limit still select the same contacts. |

A request to include contacts lasting **at least** 70 seconds affects
the comparison, the boundary test and the output check. Test exactly
70 seconds. A 71-second contact passes both versions.

**Trace the threshold.** Read `seconds.count()` as the number of known
durations. The comparison `seconds > 70` gives a Boolean for each row.
Here `None` becomes `NaN` in a numeric column and its comparison is
false. Calling `.sum()` on these flags counts each true result once.

```{code-cell} python
import pandas as pd

log = pd.DataFrame({"contact": ["004", "012"], "seconds": [81, None]})
seconds = log["seconds"]
print("Known", seconds.count())
print("Selected", (seconds > 70).sum())
```

Expected output

```text
Known 1
Selected 1
```

One contact has a known duration and it qualifies. Predict what happens
as the operator corrects the log. The exercise shows `?` for `None`.

<div id="contact-limit" class="predict-change" data-context="Contact log" role="group" aria-label="Contact log prediction">
<div class="predict-source">
<strong data-question>Which count changes?</strong>
<table data-inputs aria-label="Contact log">
<thead><tr><th scope="col">contact</th><th scope="col">seconds</th></tr></thead>
<tbody>
<tr><th scope="row">004</th><td>81</td></tr>
<tr><th scope="row">012</th><td>?</td></tr>
</tbody>
</table>
<table data-measures aria-label="Starting results">
<thead><tr><th scope="col">Result</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>Known</code></th><td><code>seconds.count()</code></td><td>1</td></tr>
<tr><th scope="row"><code>Selected</code></th><td><code>(seconds &gt; 70).sum()</code></td><td>1</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="012" data-column="seconds" data-value="70" data-after="2 1">
<strong>Enter 70 seconds for 012.</strong>
<span>Both times are known. Exactly 70 fails the strict comparison, so 004 is still the only selection.</span>
</li>
<li data-row="012" data-column="seconds" data-value="71" data-after="2 2">
<strong>Correct 012 from 70 to 71 seconds.</strong>
<span>Now both contacts exceed 70. The correction changes which recordings qualify while both durations remain known.</span>
</li>
<li data-row="004" data-column="seconds" data-value="64" data-after="2 1">
<strong>Correct 004 from 81 to 64 seconds.</strong>
<span>Only 012 qualifies. Both rows still have a recorded duration.</span>
</li>
<li data-row="004" data-column="seconds" data-value="?" data-after="1 1">
<strong>Withdraw the unverified time for 004.</strong>
<span>Only one time is known. Removing the 64 cannot change the selection because 004 was already below the limit.</span>
</li>
</ol>
</div>
</div>

Check the first edit by replacing `None` with `70` in the cell.
Then change `>` to `>=`. Which count can change when the policy changes
but the data stays fixed?

### Reject an invalid source before writing

`required - available` is a **set difference** when both operands are
sets. Here it leaves the required column names absent from the input.
The test `if missing:` uses Python’s truth rule for sets. An empty
set is false. Even one missing name makes the set true.

Use two **test contacts** for the next three examples. P lasts 70
seconds and Q lasts 71. These test values sit on either side of the
decision and leave the station files untouched.

:::{admonition} Browser experiment B · Distinguish missing fields from empty results
:class: experiment

The next version, `long_contacts`, also checks the column names before
filtering. Predict which contact appears at a limit of 70. Change the limit to
71 and inspect the result's columns. Then rename `"seconds"` to
`"duration"` in `sample` only and compare what happens.
:::

```{code-cell} python
import pandas as pd

def long_contacts(frame, limit):
    missing = {"contact", "seconds"} - set(frame.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    return frame.loc[frame["seconds"] > limit, ["contact", "seconds"]]

sample = pd.DataFrame({"contact": ["P", "Q"], "seconds": [70, 71]})
print(long_contacts(sample, 70))
```

Expected output

```text
  contact  seconds
1       Q       71
```

Line 4 finds the required names absent from the table. If any are
missing, line 6 raises an exception before the comparison. Otherwise
line 7 applies the limit and chooses the output columns in order.

| Input | Limit | Result |
|---|---:|---|
| P has 70 seconds, Q has 71 | 70 | One row, Q |
| P has 70 seconds, Q has 71 | 71 | Zero rows with both columns |
| Duration column renamed | 71 | `ValueError` naming the missing field |

The writer can save either of the first two results. At 71, the
comparison `71 > 71` is false, so the correct report has a header
and no records. When `seconds` is absent, the program cannot determine
which contacts qualify. Stop before replacing an existing report.

### Test a rule in memory

Recall {ref}`Lesson 15 on writing a test <l15-review-tests>`. Add
contact R with no recorded duration to P and Q. A strict limit of
70 should still admit only Q. The first
`assert` checks the selected IDs. The second uses `.equals()` to
compare the original table with a copy saved before the call.

```{code-cell} python
import pandas as pd

def long_contacts(frame, limit):
    missing = {"contact", "seconds"} - set(frame.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    return frame.loc[frame["seconds"] > limit, ["contact", "seconds"]]

trial = pd.DataFrame({"contact": ["P", "Q", "R"], "seconds": [70, 71, None]})
before = trial.copy()
result = long_contacts(trial, 70)
assert result["contact"].tolist() == ["Q"]
assert trial.equals(before)
print(result["contact"].tolist())
```

Expected output

```text
['Q']
```

Passing assertions print nothing. The last line shows which ID survived.
Change `>` to `>=`. The first assertion fails because P now qualifies
as well. You found the defect without opening a file.

### Verify the output when no row qualifies

Even when the filter keeps zero contacts, preserve the column names.
Calling `.to_csv(index=False)` without a destination returns CSV text.
Use `.strip()` to remove surrounding whitespace for display. What remains
if you use the two measured contacts P and Q with the cutoff at 71?

```{code-cell} python
import pandas as pd

d = pd.DataFrame({"contact": ["P", "Q"], "seconds": [70, 71]})
print(d.loc[d["seconds"] > 71].to_csv(index=False).strip())
```

Expected output

```text
contact,seconds
```

On line 4, the comparison produces a false flag for each row.
The selection still has its two columns. With no destination argument,
`.to_csv(index=False)` returns text. The header survives, and
`.strip()` removes the trailing line ending for display.

Replace `71` on line 4 with `70` to include Q. The data line is now
`Q,71`. With `index=True`, the header becomes `,contact,seconds` and the
record becomes `1,Q,71`. A reader expecting two fields would now
receive three. Use `index=False` for this report. If an index holds
an ID that belongs in the output, give the field a name and include
it in the agreed column list.

[pandas · Writing CSV files](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.to_csv.html)

## Build a repeatable report

(l23-keep-source-configuration-and-output-separate)=
### Keep source, configuration and output separate

Keep the original log in `raw/`. Choose the limit at the call site
and use a different directory for generated reports. That separation
also keeps a program scanning the input directory from treating a
previous report as a new source.

| Location or value | Responsibility | What to keep for a rerun |
|---|---|---|
| `raw/items.csv` | Original input | The exact export or a stable version ID |
| `limit=70` | Selection policy | Threshold, units and whether equality counts |
| `contacts` and `report` in memory | Intermediate tables | How to regenerate them from the source |
| `contacts.py` | Program | The revision and package versions |
| `reports/large.csv` | Generated output | The expected header, order and reference totals |

A **dependency** is software your program needs. A project can record
a dependency in `requirements.txt`. An entry like `pandas==2.2.3`
**pins** a specific version. When a project supplies that file, a teammate
can run `python -m pip install -r requirements.txt` in its folder. The
`-r` option tells pip to read the list. **HW6 uses the lesson setup
commands above.** You do not need to create a requirements file.

Matching package versions alone cannot reproduce a report. If one
analyst uses a limit of 70 and another uses 81, the 81-second contact
appears only in the first report. Save the settings alongside the
source version so a teammate can repeat the same comparison.

### Resolve a path before opening a file

In {ref}`Lesson 15’s file test <l15-read-a-test-that-requests-a-fixture>`, the `tmp_path` fixture supplied a path. To choose one
yourself, import `Path` from `pathlib`. A **relative path** starts at
the process's working directory, which can differ from the folder
containing the script. An **absolute path** gives the full location.

Python lets a type define what an operator does. This is called
**operator overloading**. With numbers, `/` divides. With a `Path` on
the left, `/` joins path components. `Path("raw") / "items.csv"`
describes the location without reading the file. `Path.cwd()` gives
the working directory, and `source.resolve()` shows the full path
Python will use from there. Use `.as_posix()` to display a path with
forward slashes on any platform.

```{code-cell} python
from pathlib import Path

source = Path("raw") / "items.csv"
print(source.as_posix())
print(source.resolve() == Path.cwd() / "raw" / "items.csv")
```

Expected output

```text
raw/items.csv
True
```

The first line shows the relative location with forward slashes.
The second checks whether Python resolved it from the working directory.
Try `print(Path.cwd())` and `print(source.resolve())` to see both paths
on your machine. From a folder named `station`, the latter ends in
`station/raw/items.csv`. Move into `raw` and repeat the same expression.
It now ends in `station/raw/raw/items.csv`. By default, `resolve()` can
show that location even when the file is missing.

| Expression | Effect |
|---|---|
| `source: Path` in a signature | The caller should supply a path object. A plain string has no `resolve` method. |
| `source.stem` | Return `"items"`, the filename with its last suffix removed. |
| `Path("reports").mkdir(exist_ok=True)` | Create the folder or accept an existing directory of that name. |

`open`, `pd.read_csv` and `to_csv` all accept a path directly.
Constructing the path itself creates neither a file nor a directory.

### Run the stages in order

Run the entire pipeline here, even if you skipped experiment B.
The contact log is the same one you read in experiment A. Predict which
rows pass a strict limit of 70 seconds and when the report first changes.

<!-- sample: raw/items.csv -->

For VS Code, save the cell as `contacts.py` in a scratch folder with
`items.csv` inside its `raw` subfolder. Run `python contacts.py` from the
scratch folder. The script creates `reports` if needed and replaces
`reports/large.csv` only after validation.

Read the script in execution order. Python defines the functions
first. When you run the file directly, `__name__` is `"__main__"`, so
Python enters the block at the bottom. `target.parent` gives the
`reports` directory and `.mkdir(exist_ok=True)` makes sure it exists.
Then follow the call to `contact_report` back up to its definition.
Importing the file from a test skips this block and leaves the report
untouched.

See {ref}`Lesson 11 on the main guard <l11-top-level-statements-and-the-main-guard>`
if you need to trace those two paths. At the end of the script,
`target.read_text()` reads the saved file as one string. The argument
`end=""` keeps `print` from adding another newline.

The reader returns a table. `validate_log` returns a checked copy
with numeric durations. The remainder `seconds % 1` is zero for a
whole number. Test it only for recorded entries. `verify_report` raises
an exception on a broken output rule and otherwise returns `None`.
For a Series of Boolean flags, `.any()` asks whether at least one
flag is true. Each validation check needs a single yes-or-no answer.
Only the final call to `to_csv` changes the report file.

```{code-cell} python
from pathlib import Path
import pandas as pd

def read_contacts(source):
    return pd.read_csv(
        source, usecols=["contact", "seconds"], dtype={"contact": str},
        na_values=["?"]
    )

def validate_log(frame):
    checked = frame.copy()
    seconds = pd.to_numeric(checked["seconds"], errors="raise")
    known = seconds.dropna()
    if (known < 0).any() or (known % 1 != 0).any():
        raise ValueError("Expected nonnegative whole seconds")
    checked["seconds"] = seconds
    return checked

def long_contacts(frame, limit):
    missing = {"contact", "seconds"} - set(frame.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    return frame.loc[frame["seconds"] > limit, ["contact", "seconds"]]

def verify_report(report, limit):
    if list(report.columns) != ["contact", "seconds"]:
        raise ValueError("Unexpected report columns")
    seconds = report["seconds"]
    if seconds.isna().any() or (seconds <= limit).any():
        raise ValueError("Unexpected duration in report")

def contact_report(source, target, limit):
    if source.resolve() == target.resolve():
        raise ValueError("Choose a separate report path")
    raw = read_contacts(source)
    contacts = validate_log(raw)
    report = long_contacts(contacts, limit)
    verify_report(report, limit)
    report.to_csv(target, index=False)

if __name__ == "__main__":
    source = Path("raw") / "items.csv"
    target = Path("reports") / "large.csv"
    target.parent.mkdir(exist_ok=True)
    contact_report(source, target, limit=70)
    print("Saved in reports/large.csv:")
    print(target.read_text(), end="")
```

Expected output

```text
Saved in reports/large.csv:
contact,seconds
004,81.0
```

`pd.to_numeric` with `errors="raise"` rejects a word such as `"long"`.
An existing `NaN` survives conversion. For `[81.0, NaN]`, `known`
contains just `81.0`. Neither test finds a violation. The checked
table still holds both records. Only the temporary Series used for
validation dropped the missing entry. Changing `?` to `-2` stops the
run because the recorded value fails the lower bound.

Each `.any()` returns one truth value. Python's `or` can therefore
combine the two checks. For a fractional duration like `4.5`, the
first check is false but the second finds a remainder of `0.5`.
A contact code is assumed to be supplied and valid in this example.
If that promise changes, add a contact check to the input validation.

The main block supplies two paths and the limit 70. Follow the call
to `contact_report` in execution order.

| Statement in the function | Effect on this run | Reason the run could stop here |
|---|---|---|
| `source.resolve() == target.resolve()` | The contact log and report paths are different. | Both paths identify the same resolved name. |
| `raw = read_contacts(source)` | Read both records from the CSV once. | A required column is missing. |
| `contacts = validate_log(raw)` | Check the one known duration. | A known duration is invalid. |
| `report = long_contacts(contacts, limit)` | Select contact `"004"` in memory. | A caller passed a table without the expected columns. |
| `verify_report(report, limit)` | Check the header and the selected durations. | A selected duration is missing or too small. |
| `report.to_csv(target, index=False)` | Open the destination for the first time and write the report. | The output directory is missing or inaccessible. |

The output check can catch a short contact mistakenly included in the
report. It would also accept a table containing the right columns
and **no rows**, even if one contact should have qualified. Check for
lost contacts with a small case whose full result you know by hand.

The last line of code reads the finished report. The unknown duration
for contact 012 became `NaN` at extraction, so its comparison with 70
was false. The missing value also explains why pandas stored 81 as a
floating-point number.

**Repeat the same run.** With the same file, limit and software
versions, the header and data line should be identical. Read the file
back and check that contact `004` still appears once.

**Try two changes.** Change only `limit=70` to `limit=81`. The new file
contains just the header because the comparison is strict. Now inspect
a second log with an invalid duration.

<!-- sample: raw/negative.csv -->

In VS Code, download `negative.csv` into `raw`. Restore the limit to 70
and replace `"items.csv"` with `"negative.csv"` in the main block.
This run raises `ValueError` before the writer opens. Inspect the
previous report in the **same session**. Paste the following two lines
in a new cell or run them separately in your Python interpreter.

```python
from pathlib import Path
print(Path("reports/large.csv").read_text(), end="")
```

After the failed run you should still see the header from the successful
run at 81.

```text
contact,seconds
```

Restore `"items.csv"` and `limit=70` before continuing.

### Handle a failure where a decision is possible

A transformation can explain a bad input. The caller can decide
whether to request another file, display a diagnostic or stop.
For an interactive run, replace the `contact_report(...)` call and the
two print statements in the main block with this handling, indented
under the main guard.

Python checks the `except` clauses in order and runs the first one
that matches. A handler for `OSError` would also catch its more
specific type `FileNotFoundError`. Inside the handler, `as exc` gives
you the exception object so you can inspect what failed.

```python
try:
    contact_report(source, target, limit=70)
except FileNotFoundError as exc:
    print("Missing path", exc.filename)
except ValueError as exc:
    print("Check the log.", exc)
```

With `raw/negative.csv` the handler prints the following diagnostic.

```text
Check the log. Expected nonnegative whole seconds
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

(l23-replace-a-snapshot-and-append-to-a-log)=
### Replace a snapshot and append to a log

A snapshot describes the current source. A log records events over
time. If the station runs the same contact report twice, its snapshot
should still list each qualifying contact only once.

:::{admonition} Browser experiment C · Write two snapshots
:class: experiment

The first report uses the second export from Summit. It lists
`004` at 81 seconds and `012` at 95. A later report corrects `004`
to 84 seconds and withdraws `012` for review.
Predict which rows will be present after both writes to the same file.
:::

```{code-cell} python
import pandas as pd

first = pd.DataFrame({"contact": ["004", "012"], "seconds": [81, 95]})
second = pd.DataFrame({"contact": ["004"], "seconds": [84]})
target = "lesson23_report.csv"

first.to_csv(target, index=False)
second.to_csv(target, index=False)

with open(target) as source:
    print(source.read(), end="")
```

Expected output

```text
contact,seconds
004,84
```

By default, each call to `to_csv` replaces the file. Contact `012` was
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
For this snapshot, appending would leave two durations for contact
`004` and keep the outdated row for `012`.

### Preserve the last good report

What if the next export fails validation? Finish the input checks
and build the new summary **before** replacing the last good report.

Review {ref}`Lesson 3 on file modes <l03-choose-the-mode-before-opening-the-file>`.
Opening a file in `"w"` mode truncates it immediately. A program that
opens the contact report and then discovers a missing column can leave
an empty file even if it never reaches the first write. Open the
destination only after the input, transformation and output checks
succeed.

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

(l23-distinguish-a-failed-refresh-from-an-empty-report)=
### Distinguish a failed refresh from an empty report

A reader sees yesterday’s two contacts after today's import failed. The
file exists, but the reader cannot tell whether it is current. Record
the input version and whether the refresh succeeded. On a successful
run with no qualifying contacts, the new report contains its header and
zero rows. On a failed run, surface the error and label any retained
file as the last successful result. Those two conditions call for
different actions even if neither produces a new qualifying contact.

## Diagnose a pipeline by stage

| Symptom | Likely cause and a check |
|---|---|
| Contact identifiers lost zeros | The parser inferred numbers. Inspect `contacts["contact"].tolist()` immediately after reading. |
| A numeric comparison raises `TypeError` | A text marker may have survived parsing. Compare `contacts.dtypes` and the original spelling of each missing marker. |
| An empty report has no header | A new empty frame can lose its columns. Inspect `report.columns` just before writing. |
| Totals double on a second run | Check for append mode. If the writer replaces the file, check whether the reader also includes old reports. |
| A report appears in an unexpected folder | A relative path depends on the working directory. Print `Path.cwd()` and `target.resolve()`. |

Use the smallest input that reaches the suspected stage. A two-row
DataFrame can test the comparison at 70 and 71 without reading a file.
To reproduce a lost leading zero, save a contact code such as `004` in
a small CSV file and inspect it immediately after `pd.read_csv`.
To test replacement, write two different reports to the same path
in a scratch directory and read the final file back.

## Transfer the pipeline to an arrivals board

The same pipeline now feeds an airport arrivals board. Where the
contact log preserved the zeros in `004`, the board must preserve the
zero in a **scheduled** arrival time such as `0605`. Work in
`practice/lesson23.py` inside HW6. Use a scratch file to test each step independently.

### Inspect the first record

In a function signature, `path: Path` tells you the caller supplies a
file location. You can pass it directly to `open`. Review
{ref}`Lesson 3 on reading a CSV header <l03-read-the-header-before-processing-data>`
for the step that turns the first record into a list of fields.

For the practice arrivals board, the order of the two header fields
matters. With Python’s `csv.reader`, the records `gate,time` and
`"gate","time"` yield the same pair of names. Comparing the raw lines
would reject the quoted version. An empty file has no first record.
A file containing just a header has one record and no arrivals.

<p class="l01-practice"><strong>Try P23.1</strong> · In <code>practice/lesson23.md</code>, check the header on an arrivals file.</p>

### Preserve the original clock

A clock such as
`"0605"` has four characters. Predict which characters will survive
a conversion to an integer and back to text.

```{code-cell} python
import pandas as pd

sample = pd.DataFrame({"gate": ["A", "B"], "time": ["0605", "1540"]})
print(sample["time"].str[:2].tolist())
numbers = sample["time"].astype(int)
print(numbers.astype(str).str[:2].tolist())
```

Expected output

```text
['06', '15']
['60', '15']
```

The slice `.str[:2]` keeps the first two characters of each string.
For gate A it reads `"06"`. The call `.astype(int)` converts `"0605"`
to the number `605`. Turning that number back into text gives `"605"`,
so the same slice now reads `"60"`. Gate B keeps its four digits in
both runs. Testing only an afternoon flight would hide the problem.

Move a clock formatter to a separate function. It should work with
`"0605"` whether the value came from a CSV or a test. A change to the
display, such as adding a colon between hours and minutes, should leave
the file reader and hourly aggregation alone.

If the board needs a different separator, a test can pass the same
four characters directly to the formatter and check the returned text.
This test can run even when the file is unavailable.

<p class="l01-practice"><strong>Try P23.2</strong> · In <code>practice/lesson23.md</code>, format an arrival time without opening a file.</p>

### Test the second refresh

If validation raises `ValueError` before the writer opens the file,
yesterday’s valid report stays on disk. A successful run with zero arrivals
is different. Leaving yesterday’s flights on the board would be wrong.
The practice board contains only display lines, so an empty arrival list
produces an empty file. The homework CSV must still carry its header.

<p class="l01-practice"><strong>Try P23.3</strong> · In <code>practice/lesson23.md</code>, write the arrival board twice and inspect the second result.</p>

### Trace a record into the travel desk report

The practice board displayed scheduled arrivals. The HW6 report
counts **both arrivals and departures by support hour**. The source
covers reported departure dates March 15–21. The supplied `SupportTime` is
the local clock when the desk expects to help. The scheduled clock
remains in the extract so you can check the timing assumption.
The supplied `report.py` summarizes valid rows by airport, direction and
support hour. You can use it independently of HW5. The next analyst
should be able to rebuild the report from the raw file without opening
your notebook. Recall {ref}`Lesson 20 on grouping <l20-review-aggregation>`.
Each distinct combination of airport, direction and support hour
identifies one row in the summary.

Recall {ref}`Lesson 22 on validation <l22-review-validation>`. HW5 flagged
an uninterrupted event with a missing delay for review. In HW6 the
supplied summary rejects that input. If the program opens yesterday’s
report in write mode before it checks the delay, it erases the last
valid report. Validate the input before opening the destination.

In `read_csv`, `dtype` governs the types and `keep_default_na`
governs recognition of common missing markers. Choose both from the
file contract. Compare the text received by your reader with the
source before you apply any clock checks.

## Assignments and submission

Use the HW6 root for both commands. Open the instructions in the `.md`
file, edit the matching `.py` file and save before checking. The practice
board displays scheduled arrivals. The graded report groups **both**
directions by local **support** hour.

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Ungraded practice | `practice/lesson23.md` and `practice/lesson23.py` | `python check.py --practice 23` |
| Homework | `lesson23.md` and `lesson23.py` | `python check.py --lesson 23` |

For the graded work, use the preview call in `lesson23.md`. Run it
twice with the same source. Compare the column order, rows and values
with `data/hourly.csv`. Damage a required header in a **copy** of the
input and repeat the run. The preview should survive unchanged.
Keep the supplied files in `data/` intact and leave `preview.csv` out
of your submission.

Record any help in `DOCUMENTATION.md`, or write `None` for this lesson.
Commit and push your graded work. **HW6 is due before class at Lesson 28.**
Submit Lessons 23–27 together as described in the HW6 README.

[Lesson 24](lesson24.ipynb) uses the supplied summary even if your
export is unfinished. A single COS hour can have one row per direction.
Check the full grouping key before calling two rows duplicates.
The **PEX2 code review is at Lesson 25**.
