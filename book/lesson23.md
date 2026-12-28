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
| **Header** | The first record naming the fields in a CSV table | In a CSV file, the first line `station,seconds` names the two columns that follow. |
| **Pipeline** | A sequence of operations whose outputs feed later operations | A reader turns a CSV into a table. A filter keeps overdue loans. A writer saves those rows in a reminder list. |
| **ETL** | Extract data, transform it and load the result into a destination | Read a weather log, convert Celsius to Fahrenheit and store the converted table in a database. |
| **Extract** | Read a source into a usable representation | A CSV reader loads the ID `"007"` as text so the two leading zeros survive. |
| **Transform** | Apply a rule to the data | Convert a call length of 90 seconds to 1.5 minutes before including it in a report. |
| **Load** | Write the result to its destination | A program saves the ten fastest race times to `results.csv` so another analyst can open them. |
| **Contract** | Inputs a stage accepts and results it promises | A filter accepts call lengths in seconds and promises to keep only calls over a minute. It must drop 60 and keep 61. |
| **Validation** | Test the conditions a stage needs or promises | Before totaling expenses, check that every row has an amount and a currency. |
| **Configuration** | Values that specify how a particular run should behave | Changing `minimum_score` from 70 to 75 raises a passing threshold without rewriting the comparison. |
| **Snapshot** | A report that describes one state of the data | A file listing empty seats at noon still describes noon even after more people book tickets. |
| **Path** | A location in the filesystem | `raw/items.csv` names a file inside the `raw` directory. |
| **Reproducibility** | The ability to obtain a result again from recorded inputs, rules and environment | A teammate uses the archived rainfall data, script version, settings and package versions to recover the same annual total of 412 mm. |

### Keywords, functions and methods

Use `import pandas as pd` for the pandas examples. In
`pd.read_csv("log.csv", dtype={"id": str})`, the first argument
identifies the file. A **keyword argument** names a setting. The
dictionary passed to `dtype` pairs a column name, `"id"`, with the
type to use when reading it, `str`.

| Expression or option | Example and effect |
|---|---|
| `pd.read_csv("log.csv")` | With `import pandas as pd`, a CSV containing a header and two records becomes a DataFrame with two rows. By default pandas uses the header as column names. |
| `dtype={"id": str}` | Pass this option to pandas’ `read_csv` to keep `"004"` as text in the `id` column. Automatic {ref}`type detection <read-the-contract-at-the-door>` can drop both zeros. |
| `keep_default_na=False` | In pandas’ `read_csv`, disable the built-in list of missing markers to preserve `"NA"` as a region code. |
| `na_values=["?"]` | In pandas’ `read_csv`, treat `"?"` as an extra missing marker. A recorded zero stays zero. |
| `usecols=["id", "seconds"]` | In pandas’ `read_csv`, read only the `id` and `seconds` columns from a file that also contains a `notes` column. |
| `for row in calls.itertuples(index=False):` | For a DataFrame `calls` with columns `id` and `seconds`, each `row` is a tuple whose fields you can read by name. For a 90-second call, `row.seconds` gives 90. The option `index=False` omits the row label. |
| `from pathlib import Path` | Import Python’s path class so `Path("report.csv").name` gives the filename `"report.csv"` even before the file exists. |
| `Path("raw") / "items.csv"` | After `from pathlib import Path`, Python uses `/` to combine the folder and filename into a path appropriate to your operating system. This creates no file. |
| `pd.to_numeric(values, errors="raise")` | With `import pandas as pd`, convert Series `values` containing `"6"` and `"six"`. Pandas raises `ValueError` for `"six"`. An already missing value can stay missing. |
| `report.to_csv(index=False)` | If DataFrame `report` has a column `id` and one value 7, the call returns CSV text with header `id` and data line `7`. It omits the row index. |
| `report.to_csv("out.csv", index=False)` | For a DataFrame `report` of daily totals, pandas writes the header and totals to `out.csv`, omits the row index and returns `None`. By default it replaces the file on a second run. |
| `raise ValueError("Invalid reading")` | Inside a function that accepts only positive readings, run this statement for −1. Python stops the normal calculation and signals the error to the nearest matching handler. |
| `try` and `except ValueError as exc` | If `int("abc")` fails inside a `try` block, the matching `except ValueError as exc:` block runs. Inside it, `str(exc)` gives the error message. |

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

(can-the-next-shift-rebuild-your-report)=
## Design a reproducible data pipeline

A reproducible report starts with the original records and a sequence
of operations another person can repeat. Keep the checks from
Lesson 22 in that sequence. A new file can contain new errors even
when its columns have the same names.

Suppose the next shift lowers a duration limit. The current report
already excludes shorter contacts. To recover them, the analyst needs
the original log and a way to rerun the selection with a new limit.

### Design the stages from the data they exchange

[SWEBook §7.4.1 · Dataflow pipelines](https://www.swebook.org/chapters/07-architectural-patterns/index.html#741-dataflow-pipelines--pipes-and-filters)
describes **pipes and filters**. A *filter* does one job. A *pipe*
carries its result to the next job. In Python, the return value
from one function becomes the argument to the next.

<figure class="lesson-flow">
<figcaption>ETL · Extract, transform and load</figcaption>
<ol>
<li><strong>Extract</strong><span>Read the raw file. Check for missing columns.</span></li>
<li><strong>Transform</strong><span>Apply the rule to the validated table.</span></li>
<li><strong>Load</strong><span>Verify the output columns, then write the result.</span></li>
</ol>
</figure>

**Why check both ends?** Suppose the report has IDs but no durations.
If the input lacks `seconds`, ask the station for a new export. If the
input has `seconds` and the output lacks it, check which columns the
selection step kept.

**What does the next function need?** Once the reader returns a
DataFrame, the function that selects rows needs only a table and a
limit. You can give it a tiny test table with the same columns and
types, even if the next export has yet to arrive.

(l23-review-pipeline)=
## Follow a record through the pipeline

Return to the simulated satellite exercise from {ref}`Lesson 20 <l20-contact-log>`.
Summit now exports one row per **contact**, the time a station and
satellite are in communication. The next shift wants a list of IDs
and durations so it can retrieve recordings of contacts **longer
than 70 seconds**. This threshold is a rule for the exercise.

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

Start with `raw/items.csv`. Rerunning a filter on `reports/large.csv`
would never recover the 67-second contact. Follow the two original
records through these stages.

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
identify the previous report as the last successful run while the
source is corrected.

## Extract the right fields and types

(read-the-contract-at-the-door)=
### Define the input schema and missing-value rules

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
   For that file, use `keep_default_na=False` to preserve `"NA"`.
   If only the `seconds` column uses `"?"` for missing data, add
   `na_values={"seconds": ["?"]}`. The dictionary limits that rule to
   one column.

The arguments act at the point where text becomes a table. Once a
parser has collapsed two spellings to the same value, a later stage
cannot reliably reconstruct the original spelling.

### Read identifiers as text

<figure class="lesson-flow">
<figcaption>Can you recover a contact ID after inferring the wrong type?</figcaption>
<ol>
<li><strong>Original field</strong><span><code>"004"</code> has three characters.</span></li>
<li><strong>Inferred integer</strong><span><code>4</code> carries no record of the width.</span></li>
<li><strong>Back to text</strong><span><code>"4"</code> cannot tell you how many zeros were lost.</span></li>
</ol>
</figure>

| `pd.read_csv` option | Acts on | Decision |
| --- | --- | --- |
| `dtype={"contact": str}` | Column name | Read `contact` as text from the start. `str` is the type itself. |
| `na_values=["?"]` | Field values | Recognize `?` as an extra missing marker across this file. The source reserves it for that purpose. |

<!-- sample: raw/items.csv -->

In {ref}`Live Code <browser-live>`, run the cell as written. In VS Code,
create a `raw` folder inside your scratch folder. Download `items.csv`
into `raw` and run your script from the scratch folder, one level up.

:::{admonition} Browser experiment A · Read the same file twice
:class: experiment

Predict the contact labels from each read, then run the cell. Remove
`, na_values=["?"]` from the second call. Add `print(named["seconds"])`
and `print(named.dtypes)` at the end. Rerun and compare the missing
flags with the original output. Which type does `seconds` have now?
:::

```{code-cell} python
import pandas as pd

# Start with the types pandas infers from the file.
source = "raw/items.csv"
auto = pd.read_csv(source)

# Preserve ID text and recognize the log’s missing marker.
named = pd.read_csv(source, dtype={"contact": str}, na_values=["?"])

# Compare the IDs and inspect which durations are missing.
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

Both calls start at the beginning of the same file. In `auto`,
pandas reads the IDs as integers, turning `004` into `4`. In `named`,
`dtype` preserves the three-character ID and `na_values` gives `?`
a special meaning. The second printed list checks the durations in
`named`, one flag per contact.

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
duration for contact `012` and added a `note` column. The report still
needs only the original two fields. Use `usecols` to select them
while reading. With `to_dict("records")`, pandas returns a list of
dictionaries, one per row. Predict the keys in each dictionary.

<!-- sample: lesson23_supplies.csv -->

For VS Code, put this download beside your script. Keep the original
`raw/items.csv` unchanged for the full pipeline.

```{code-cell} python
import pandas as pd

# Load just the two named columns and preserve ID spelling.
contacts = pd.read_csv(
    "lesson23_supplies.csv",
    usecols=["contact", "seconds"],
    dtype={"contact": str},
)

# Show each row as a dictionary of column names and values.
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

A playback program accepts one recording ID and duration at a time.
How do you send it the two records in the order they arrived? A plain
`for` loop over a DataFrame visits its **column names**.
`contacts.itertuples(index=False)` gives you one named tuple per row.
Inside the loop, `row.contact` retrieves the recording ID and
`row.seconds` retrieves its duration. The option `index=False` leaves
the row label out of the tuple.

Use `print` as a stand-in for the playback program so you can see
exactly what each call receives. The two export rows have labels 7
and 3 in this example. Predict which ID the second loop sends first.

```{code-cell} python
import pandas as pd

# Give each contact a row label separate from its ID.
contacts_data = {
    "contact": ["004", "012"],
    "seconds": [81, 95],
}
contacts = pd.DataFrame(contacts_data, index=[7, 3])

# Iteration over the table yields column names.
for column in contacts:
    print(column)

# Request one record at a time, with fields accessible by name.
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

The first loop prints the two column names. The second visits `004`
before `012` because `004` appears first in the table. The loop never
sorts the row labels 7 and 3. To include the row label, remove
`index=False` and print `row.Index, row.contact, row.seconds`. The
first line of that loop becomes `7 004 81`. It describes contact
`004` at position zero with row label 7.

To test every duration against a limit, `contacts["seconds"] > 70`
gives one flag per row in a single expression. Use a row loop when
another function needs one recording at a time.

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

# Use a shared log and cutoff to compare two functions.
contacts = pd.DataFrame({
    "contact": ["004", "012"],
    "seconds": [81, None],
})
cutoff = 70
```

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Hidden inputs
:class-card: comparison-card

```python
def select():
    # Read the global inputs.
    take = contacts["seconds"] > cutoff

    # Return an independent table.
    return contacts.loc[take].copy()

print(select()["contact"].tolist())
```

Python output

```text
['004']
```

Set `cutoff = 90` before the print statement and the same call,
`select()`, gives an empty selection. To reproduce that result, a test
must set both global variables, `contacts` and `cutoff`.
:::
:::{grid-item-card} Explicit inputs
:class-card: comparison-card

```python
def select(frame, limit):
    # Use the caller’s inputs.
    take = frame["seconds"] > limit

    # Return an independent table.
    return frame.loc[take].copy()

selected = select(contacts, 70)

print(selected["contact"].tolist())
```

Python output

```text
['004']
```

Change just the call to `select(contacts, 90)`. The result is now
`[]` because the only recorded duration, 81 seconds, falls below
90. You can test both limits without editing a global variable.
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

# One contact has no recorded duration.
log = pd.DataFrame({
    "contact": ["004", "012"],
    "seconds": [81, None],
})

# Select the duration column for both counts.
seconds = log["seconds"]

# Count all measurements, then count those above the limit.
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

In the cell above, replace `None` with `70` and run it to check the
first prediction. Keep both durations fixed. Which count will change
if you replace `>` with `>=` in the last line?

`Known` stays at 2 because both contacts still have durations.
`Selected` rises from 1 to 2 because contact `012` meets the new
inclusive limit.

### Reject an invalid source before writing

Suppose a supplier renames `seconds` to `duration`. The required names
are `{"contact", "seconds"}` and `set(frame.columns)` gives the names
that arrived, `{"contact", "duration"}`. Subtracting the second set
from the first leaves `{"seconds"}`. This **set difference** tells
the operator exactly which field is missing. In `if missing:` an
empty set is false and a set containing even one name is true.

Use two **test contacts** for the next three examples. P lasts 70
seconds and Q lasts 71. P tests equality. Q tests the first whole
second above the limit. You can try both without editing the station files.

:::{admonition} Browser experiment B · Distinguish missing fields from empty results
:class: experiment

The function `long_contacts` checks the column names before filtering.
Predict which contact passes the strict limit of 70, then run the cell.
In the last line, change `long_contacts(sample, 70)` to
`long_contacts(sample, 71)` and inspect the column names in the result.
Then rename `"seconds"` to `"duration"` in `sample` only. How does the
result differ from an empty table?
:::

```{code-cell} python
import pandas as pd

def long_contacts(frame, limit):
    # Check for missing columns before filtering.
    missing = {"contact", "seconds"} - set(frame.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")

    # Keep the requested fields for qualifying rows.
    return frame.loc[frame["seconds"] > limit, ["contact", "seconds"]]

# Try a duration at the limit and one just beyond it.
sample = pd.DataFrame({
    "contact": ["P", "Q"],
    "seconds": [70, 71],
})

print(long_contacts(sample, 70))
```

Expected output

```text
  contact  seconds
1       Q       71
```

With both required fields present, `missing` is empty, so Python
reaches the return statement. In `.loc`, the comparison before the
comma keeps Q because 71 exceeds 70. The list after the comma puts
`contact` first and `seconds` second. Q retains its original row label 1.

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

Recall {ref}`Lesson 15 on writing a test <l15-review-tests>`. The
test below adds contact R with no recorded duration. A strict limit
of 70 should still admit only Q. The first
`assert` checks the selected IDs. The second uses `.equals()` to
compare the original table with a copy saved before the call.

```{code-cell} python
import pandas as pd

def long_contacts(frame, limit):
    # Check the column names before comparing durations.
    missing = {"contact", "seconds"} - set(frame.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")

    # Keep the requested fields for qualifying rows.
    return frame.loc[frame["seconds"] > limit, ["contact", "seconds"]]

# Test the boundary and a missing duration in memory.
trial = pd.DataFrame({
    "contact": ["P", "Q", "R"],
    "seconds": [70, 71, None],
})

# Save the original table to detect accidental edits.
before = trial.copy()

result = long_contacts(trial, 70)

# Check both the output and the original input.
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

# Compare the two durations with a strict cutoff.
contacts = pd.DataFrame({
    "contact": ["P", "Q"],
    "seconds": [70, 71],
})

# Select contacts strictly longer than 71 seconds.
selected = contacts.loc[contacts["seconds"] > 71]

# Omitting the filename returns CSV text in memory.
report = selected.to_csv(index=False)

print(report.strip())
```

Expected output

```text
contact,seconds
```

Neither P nor Q lasts longer than 71 seconds. The row filter leaves
the two column names in place, so the CSV still has a header.
`.strip()` removes the final newline for display.

| Change in order | Header | Data line |
| --- | --- | --- |
| Original limit 71 | `contact,seconds` | None |
| Change `> 71` to `> 70` in `selected` | `contact,seconds` | `Q,71` |
| Also use `index=True` | `,contact,seconds` | `1,Q,71` |

**Count fields before exporting.** The reader expects two. Keep
`index=False` here. If an index is a required ID, name it and include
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

A dependency is a package the program needs. Pinning a version
such as `pandas==2.2.3` helps the next analyst recreate the environment.
For HW6, use the setup commands above. You do not need to create
`requirements.txt`.

In a project that supplies `requirements.txt`, you can install the
listed packages with `python -m pip install -r requirements.txt`.
Run that command from the folder containing the file. The `-r` option
tells pip where to find the list.

### Resolve a path before opening a file

In {ref}`Lesson 15’s file test <l15-read-a-test-that-requests-a-fixture>`, the `tmp_path` fixture supplied a path. To choose one
yourself, import `Path` from `pathlib`. A **relative path** starts at
the process's working directory, which can differ from the folder
containing the script. An **absolute path** gives the full location.

**Operator overloading** lets a type define what an operator does.
With numbers, `/` divides. With a `Path` on the left, it joins
path components.

<figure class="lesson-flow">
<figcaption>Find the file without reading it</figcaption>
<ol>
<li><strong><code>Path.cwd()</code></strong><span>Check where the process started looking.</span></li>
<li><strong><code>Path("raw") / "items.csv"</code></strong><span>Build a relative path and call it <code>source</code>.</span></li>
<li><strong><code>source.resolve()</code></strong><span>Inspect the full path from that working directory.</span></li>
</ol>
</figure>

Use `.as_posix()` to display a path with forward slashes on any platform.

```{code-cell} python
from pathlib import Path

# Combine the folder and filename without opening the file.
source = Path("raw") / "items.csv"

# Compare the relative path with its full location.
print(source.as_posix())
print(source.resolve() == Path.cwd() / "raw" / "items.csv")
```

Expected output

```text
raw/items.csv
True
```

The first line shows the relative path with forward slashes.
The second compares two ways to locate the file. Here, resolving
the relative path gives the same result as starting at `Path.cwd()`
and adding `raw` and `items.csv`.
Add `print(Path.cwd())` and `print(source.resolve())` to see both
paths. Live Code shows paths inside the browser’s file system. In VS Code,
running the script from a folder named `station` gives a path ending in
`station/raw/items.csv`. Running it from the `raw` subfolder would point
to `station/raw/raw/items.csv`. By default, `resolve()` can show that
location even when the file is missing.

| Expression | Effect |
|---|---|
| `source: Path` in a signature | The caller should supply a path object. A plain string has no `resolve` method. |
| `source.stem` | Return `"items"`, the filename with its last suffix removed. |
| `Path("reports").mkdir(exist_ok=True)` | Create the folder or accept an existing directory of that name. |

`open`, `pd.read_csv` and `to_csv` all accept a path directly.
Constructing the path itself creates neither a file nor a directory.

### Run the stages in order

Put the checks and the selection together. The contact log from
experiment A has `004` at 81 seconds and `012` with no duration.
Predict which rows pass a strict limit of 70 seconds. Then find
the first line that can change an existing report.

<!-- sample: raw/items.csv -->

**Run in VS Code** · In a scratch folder, save the cell as `contacts.py`
and put `items.csv` in the `raw` subfolder. Run `python contacts.py`
from the scratch folder. The script creates `reports` if necessary
and replaces `reports/large.csv` only after validation.

<figure class="lesson-fork">
<figcaption>Python defines the functions first. Which path runs next?</figcaption>
<div>
<div><strong>Run the file directly</strong><span><code>__name__</code> is <code>"__main__"</code>. Enter the bottom block and call <code>contact_report</code>.</span></div>
<div><strong>Import from a test</strong><span>Skip the guarded block. The saved report stays untouched.</span></div>
</div>
</figure>

Review {ref}`Lesson 11 on the main guard <l11-top-level-statements-and-the-main-guard>`.
When reading the script, follow the call back up to its definition.

| Look for | Job |
| --- | --- |
| `target.parent.mkdir(exist_ok=True)` | Make sure the `reports` directory exists. |
| `read_contacts` | `usecols` requests both required fields. A missing column stops the read before validation. |
| `validate_log` | Return a copy with numeric durations. Check `seconds % 1` only on recorded entries. Whole seconds leave zero remainder. |
| `long_contacts` | Keep the two report columns for contacts strictly above the limit. |
| `verify_report` | Check the column order. Use `.any()` to reject the report if even one selected duration is missing or too short. |
| `to_csv` | Only this final write changes the report file. |
| `target.read_text()` | Read the saved file as one string. `end=""` avoids printing an extra newline. |

```{code-cell} python
from pathlib import Path
import pandas as pd

def read_contacts(source):
    # Read only the required fields and preserve ID text.
    return pd.read_csv(
        source,
        usecols=["contact", "seconds"],
        dtype={"contact": str},
        na_values=["?"],
    )

def validate_log(frame):
    # Convert the durations on a copy of the source table.
    checked = frame.copy()
    seconds = pd.to_numeric(checked["seconds"], errors="raise")

    # Check recorded values while leaving missing rows in place.
    known = seconds.dropna()
    if (known < 0).any() or (known % 1 != 0).any():
        raise ValueError("Expected nonnegative whole seconds")

    # Keep the numeric column in the validated copy.
    checked["seconds"] = seconds
    return checked

def long_contacts(frame, limit):
    # Require both fields even when the log is empty.
    missing = {"contact", "seconds"} - set(frame.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")

    # Select qualifying rows and put the columns in report order.
    return frame.loc[frame["seconds"] > limit, ["contact", "seconds"]]

def verify_report(report, limit):
    # Verify the exact column names and their order.
    if list(report.columns) != ["contact", "seconds"]:
        raise ValueError("Unexpected report columns")

    # Every reported contact must have a qualifying duration.
    seconds = report["seconds"]
    if seconds.isna().any() or (seconds <= limit).any():
        raise ValueError("Unexpected duration in report")

def contact_report(source, target, limit):
    # Check that the output path will not overwrite the input.
    if source.resolve() == target.resolve():
        raise ValueError("Choose a separate report path")

    # Pass each stage’s result to the next stage in memory.
    raw = read_contacts(source)
    contacts = validate_log(raw)
    report = long_contacts(contacts, limit)

    # Check the result before replacing any file.
    verify_report(report, limit)
    report.to_csv(target, index=False)

# Run the example only when Python executes this file directly.
if __name__ == "__main__":
    source = Path("raw") / "items.csv"
    target = Path("reports") / "large.csv"

    # Create the output folder if it does not yet exist.
    target.parent.mkdir(exist_ok=True)

    # Build the report and display the saved file.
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

**Follow one duration through validation.** For contact `004`,
`81.0 < 0` is false and `81.0 % 1` leaves a remainder of zero.
Contact `012` stays in `checked`, but `seconds.dropna()` leaves it
out of `known`. Each `.any()` asks whether any recorded duration
breaks one rule. Python’s `or` stops the run if either answer is true.

| Input | Where does it stop? |
| --- | --- |
| `"long"` | Conversion rejects the word. |
| `[81.0, NaN]` | Passes. `known` holds only `81.0`, while the checked table retains both rows. |
| Replace `?` with `-2` | The lower bound rejects the negative duration. |
| `4.5` | Nonnegative, but the remainder is 0.5. The whole-second check fails. |

This example assumes valid contact codes. Add an input check if that promise changes.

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

**What can the verifier miss?** It rejects a short contact included
by mistake. It would accept an empty table with the correct columns
even if a contact should have qualified. For example, replace `>`
with `<` in `long_contacts` for the original log. Neither `81.0` nor
`NaN` is below 70, so the result has zero rows. There is no duration
for `verify_report` to reject. A test expecting `['004']` would
catch the omission. To test the intended rule, use `>` in `long_contacts`
and run the program with `limit=70`. Then try these checks **in order**.

| Test | What should you see? |
| --- | --- |
| Read the original report | `004,81.0`. The missing duration on 012 became `NaN`, which fails the comparison with 70 and explains the floating-point column. |
| Rerun with identical inputs, settings and software | Same header and data. Check that `004` still appears once. |
| Change only `limit=70` to `limit=81` | Header only. Exactly 81 fails the strict comparison. |

Now inspect a second log with an invalid duration.

<!-- sample: raw/negative.csv -->

Live Code has both logs. In VS Code, download `negative.csv` into
`raw`. Start with the header-only report from the last test. Change
only `"items.csv"` to `"negative.csv"` in the main block and run again.
The negative duration causes `validate_log` to raise `ValueError`
before the program opens the report for writing.

**Did the failed run change the file?** Check the saved report in
the same environment where you ran the program.

- **Live Code** · Under the main guard, temporarily comment out the call to `contact_report` and the line that prints `"Saved in reports/large.csv:"`. Rerun the cell. The last line reads the existing report without writing a new one.
- **VS Code** · Run these lines in a Python interpreter opened in the same scratch folder.

```python
from pathlib import Path

# Inspect the file that survived the failed refresh.
print(Path("reports/large.csv").read_text(), end="")
```

The CSV should still contain only the header from the successful run
at 81.

```text
contact,seconds
```

### Handle a failure where a decision is possible

A transformation can explain a bad input. The caller can decide
whether to request another file, display a diagnostic or stop.
To test a successful run first, set the source filename to `"items.csv"`.
Replace the last three lines of the main block (the call and both print
statements) with the code below. Indent the entire block one level
under the main guard. The new call uses a limit of 70 seconds.

Python checks the `except` clauses in order and runs the first one
that matches. A handler for `OSError` would also catch its more
specific type `FileNotFoundError`. Inside the handler, `as exc` gives
you the exception object so you can inspect what failed.

```python
# Handle errors here, where the caller can explain the failure.
try:
    contact_report(source, target, limit=70)
except FileNotFoundError as exc:
    print("Missing path", exc.filename)
except ValueError as exc:
    print("Check the log.", exc)
```

With `raw/items.csv` the call succeeds silently because you removed
the print statements. Change the source filename to `"negative.csv"`
again. The handler now prints this diagnostic.

```text
Check the log. Expected nonnegative whole seconds
```

| Failure | Handler | What to report |
| --- | --- | --- |
| Input file missing | `FileNotFoundError` | `exc.filename` identifies the missing path. |
| Output parent missing | `OSError` can come from `to_csv`. | Add `except OSError as exc` after the specific handler. Print the intended path and exception. |

A person at the terminal can respond to the diagnostic. If a scheduled
job runs this script, printing a message and finishing normally can
make the job look successful. Let the exception reach the caller, or
use `raise` inside the handler after printing the message. Validation
protects the old report from bad inputs. A disk error during the write
can still leave a partial file.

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

# The same contact appears in two successive exports.
first = pd.DataFrame({
    "contact": ["004", "012"],
    "seconds": [81, 95],
})
second = pd.DataFrame({"contact": ["004"], "seconds": [84]})

# Write both exports to one destination in sequence.
target = "lesson23_report.csv"

first.to_csv(target, index=False)

# Use the same path for the next export.
second.to_csv(target, index=False)

# Read the saved report. Python closes the file after the block.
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

Try the two alternatives below for the second write only.
`mode="a"` appends text to the file and `header=False` skips the
column names. Each time you rerun the cell, the first write restores
the same starting file.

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

# Reuse the input name without its folder or extension.
source = Path("incoming") / "march.csv"
result = Path("out") / f"{source.stem}_checked.csv"

print(result.as_posix())
```

Expected output

```text
out/march_checked.csv
```

The `/` operator joins path components. `source.stem`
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

Yesterday’s report listed two contacts. Today the operator sees those
same two rows. Did the station send the same data again, or did today’s
import fail? Record the input version and whether each run succeeded.
If today’s log is valid and no contacts qualify, replace yesterday’s
rows with a header alone. If validation fails, report the error and
identify the retained file as yesterday’s result.

(transfer-the-pipeline-to-an-arrivals-board)=
## Apply the pipeline to a different CSV schema

The same pipeline now feeds an airport arrivals board. Where the
contact log preserved the zeros in `004`, the board must preserve the
zero in a **scheduled** arrival time such as `0605`. Work in
`practice/lesson23.py` inside HW6. Use a scratch file to test each step independently.

### Inspect the first record

In a function signature, `path: Path` tells you the caller supplies a
file location. You can pass it directly to `open`. Review
{ref}`Lesson 3 on reading a CSV header <l03-read-the-header-before-processing-data>`
for the step that turns the first record into a list of fields.

| First record | What `csv.reader` delivers |
| --- | --- |
| `gate,time` or `"gate","time"` | Same ordered fields. Comparing raw text would reject valid quotes. |
| Empty file | No first record. |
| Header only | One record and no arrivals. |

For the practice board, check the two parsed field names in order.
`time,gate` would contain the same two names, yet a reader expecting
the gate first would put the clock where the gate belongs.

<p class="l01-practice"><strong>Try P23.1</strong> · In <code>practice/lesson23.md</code>, check the header on an arrivals file.</p>

### Preserve the original clock

Gate A expects an arrival at 06:05, stored as `"0605"`. The slice
`.str[:2]` takes the first two characters of each clock string.
Predict the hour that slice will return if you first convert the
clock to an integer with `.astype(int)` and back to text with `.astype(str)`.

```{code-cell} python
import pandas as pd

# Read each time as four digits so an early hour keeps its zero.
sample = pd.DataFrame({
    "gate": ["A", "B"],
    "time": ["0605", "1540"],
})

# Extract the hour from the original text.
print(sample["time"].str[:2].tolist())

# Casting to an integer drops the leading zero.
numbers = sample["time"].astype(int)

# Convert back to text and check the first two characters.
rebuilt = numbers.astype(str)

print(rebuilt.str[:2].tolist())
```

Expected output

```text
['06', '15']
['60', '15']
```

<figure class="lesson-fork">
<figcaption>Gate A · Extract the hour from <code>"0605"</code></figcaption>
<div>
<div><strong>Keep the text</strong><span><code>.str[:2]</code> takes the first two characters → <code>"06"</code>.</span></div>
<div><strong>Cast to an integer first</strong><span><code>.astype(int)</code> gives 605. Back as <code>"605"</code>, the slice gives <code>"60"</code>.</span></div>
</div>
</figure>

Gate B keeps four digits either way. Testing only an afternoon flight
would hide the defect.

**Separate display from storage.** A display might show `06:05` while
the source still contains `"0605"`. Give the formatter the original
four characters in a test. You can change the separator and check the
text without opening a file or changing how the report groups hours.

<p class="l01-practice"><strong>Try P23.2</strong> · In <code>practice/lesson23.md</code>, format an arrival time without opening a file.</p>

### Test the second refresh

If validation raises `ValueError` before the writer opens the file,
yesterday’s valid report stays on disk. A successful run with zero arrivals
is different. Leaving yesterday’s flights on the board would be wrong.
The practice board contains only display lines, so an empty arrival list
produces an empty file. The homework CSV must still carry its header.

<p class="l01-practice"><strong>Try P23.3</strong> · In <code>practice/lesson23.md</code>, write the arrival board twice and inspect the second result.</p>

(trace-a-record-into-the-travel-desk-report)=
### Trace a record into a grouped report

**From the arrivals board to HW6** · The practice board displayed
scheduled arrivals. HW6 counts **arrivals and departures by support
hour** for reported departure dates March 15–21.

Follow one scheduled departure from COS at `0715`. Under the Lesson 20
rule, the desk helps one hour earlier. The supplied `SupportTime`
is `0615`, so the departure contributes to the 06:00 hour. Slicing
the scheduled clock instead would send it to 07:00 even though both
clock fields passed validation.

<figure class="lesson-flow">
<figcaption>What must survive each handoff?</figcaption>
<ol>
<li><strong>Read</strong><span>Keep both the scheduled clock and the supplied local <code>SupportTime</code>.</span></li>
<li><strong>Validate</strong><span>Reject invalid input before opening yesterday’s report for writing.</span></li>
<li><strong>Summarize</strong><span>The supplied <code>report.py</code> produces one row per airport, direction and support hour.</span></li>
</ol>
</figure>

- **Read the contract.** In `read_csv`, `dtype` governs types and `keep_default_na` controls common missing markers. Compare the text to the source before checking the clocks. The scheduled clock lets you check when the desk expects to help.
- **Watch the policy change.** In {ref}`Lesson 22 <l22-review-validation>`, HW5 flagged an uninterrupted event with a missing delay for review. HW6 rejects that input. Opening the output too early erases the last valid report.
- **Check the grouping.** Recall {ref}`Lesson 20 on grouping <l20-review-aggregation>`. The next analyst should be able to rebuild from the raw file without HW5 or your notebook.

(diagnose-a-pipeline-by-stage)=
## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| Contact IDs lose leading zeros | The reader inferred a numeric type. | Compare `contacts["contact"].tolist()` with the raw IDs immediately after reading. |
| A numeric comparison raises `TypeError` | An unrecognized missing marker left text in the column. | Inspect `contacts.dtypes` and compare the raw marker with `na_values`. |
| An empty report has no header | A newly created empty table lost the column names. | Inspect `report.columns` just before writing. |
| Totals double on a second run | The writer appended rows or the reader included an old report. | Check the write mode and the list of input paths on the second run. |
| A report appears in an unexpected folder | The program resolved a relative path from a different working directory. | Print `Path.cwd()` and `target.resolve()` before writing. |

Use the smallest input that reaches the suspected stage. A two-row
DataFrame can test the comparison at 70 and 71 without reading a file.
To reproduce a lost leading zero, save a contact code such as `004` in
a small CSV file and inspect it immediately after `pd.read_csv`.
To test replacement, write two different reports to the same path
in a scratch directory and read the final file back.

## Assignments and submission

Use the HW6 root for both commands. Open the instructions in the `.md`
file, edit the matching `.py` file and save before checking. The practice
board displays scheduled arrivals. The graded report groups **both**
directions by local **support** hour.

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Ungraded practice | `practice/lesson23.md` and `practice/lesson23.py` | `python check.py --practice 23` |
| Homework | `lesson23.md` and `lesson23.py` | `python check.py --lesson 23` |

**Check the graded preview** using the call in `lesson23.md`.

1. Run twice on the same source. Compare column order, rows and values with `data/hourly.csv`.
2. Damage a required header in a **copy**. Run again. The existing preview should stay unchanged.
3. Keep the supplied `data/` files intact. Leave `preview.csv` out of your submission.

Record any help in `DOCUMENTATION.md`, or write `None` for this lesson.
Commit and push your graded work. **HW6 is due before class at Lesson 28.**
Submit Lessons 23–27 together as described in the HW6 README.

The **PEX2 code review** takes place in Lesson 25. Reopen your submitted
version while preparing. Pick a call from one of your tests. Predict
the result and what the next call should observe, then trace the code
you actually submitted. If the two disagree, locate the first decision
that explains the difference.

**Next lesson** · [Visualization as software output](lesson24.ipynb) uses the supplied summary even
if your export is unfinished. One COS hour can have a row for each
direction. A chart with one bar per hour needs a decision about how
to show those two rows.

(l23-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-23">
<summary><strong>Can you average a file too large to fit in memory?</strong><span>Optional · Ungraded · 5 min</span></summary>

Summit’s {ref}`contact log <l23-review-pipeline>` now includes the
recovered time for `012` and another contact, `017`. The team wants
the mean duration of **all three contacts**, including the short one.
Use this small file to test a method for a much larger export.

<details><summary>Preview and download lesson23_batch.csv</summary>

<!-- sample: lesson23_batch.csv -->

</details>

{ref}`Live Code <browser-live>` has the file. In VS Code, download it
into your scratch folder and run the example there.

With `chunksize=2`, `pd.read_csv` gives you a reader. Each pass
through the loop gets a DataFrame with **up to two rows**. The
`with` statement closes the reader when you finish. Keep two totals
as you go and let each batch replace the previous one.

| Batch | Durations in seconds | Batch mean |
|---|---|---:|
| 1 | 81, 95 | 88 |
| 2 | 67 | 67 |

Averaging 88 and 67 gives **77.5 seconds**. Predict whether averaging
the three individual contacts will give the same answer.

```{code-cell} python
import pandas as pd

# Start one total and one measurement count for the whole file.
total = 0
count = 0

# Leaving the with block closes the CSV reader.
with pd.read_csv(
    "lesson23_batch.csv", chunksize=2, dtype={"contact": str}
) as batches:
    for batch in batches:
        seconds = batch["seconds"]

        # Keep running totals across batch boundaries.
        total += seconds.sum()
        count += seconds.count()
        print(batch["contact"].tolist(), total, count)

# Compute the overall mean only if a measurement was recorded.
if count > 0:
    print("Mean seconds", total / count)
```

Expected output

```text
['004', '012'] 176 2
['017'] 243 3
Mean seconds 81.0
```

The first batch contributes 81 + 95 = 176 seconds and two measured
durations. The next adds 67 seconds and one duration. Dividing
243 by 3 gives each contact one third of the weight. Averaging
the two batch means gave the 67-second contact half the weight
just because it was alone in the last batch. The `if count > 0`
check avoids dividing by zero if no durations were recorded.

**Try it.** Change `chunksize=2` to `chunksize=1`. Which lines change?
Should the mean depend on how much memory you have?

<details class="beyond-answer">
<summary>Check your prediction</summary>

You now see three batches. The first two end in `81 1` and `176 2`.
The third ends in `243 3`, so the mean remains **81.0 seconds**.
Try a different batch size when testing a pipeline. A change in the
answer can reveal that a calculation depends on where the file was split.

</details>

[pandas · Reading CSV files in chunks](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.read_csv.html)

</details>
