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

**Check 5 comes first.** Close the TeachBook and use the supplied Python quick reference during the check.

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
| **Contract** | Inputs a stage accepts and results it promises | A filter accepts call lengths in seconds and promises to keep only calls over a minute. It must drop 60 and keep 61. |
| **ETL** | Extract data, transform it and load the result into a destination | Read a weather log, convert Celsius to Fahrenheit and store the converted table in a database. |
| **Pipeline** | A sequence of operations whose outputs feed later operations | A reader turns a CSV into a table. A filter keeps overdue loans. A writer saves those rows in a reminder list. |
| **Reproducibility** | The ability to obtain a result again from recorded inputs, rules and environment | A teammate uses the archived rainfall data, script version, settings and package versions to recover the same annual total of 412 mm. |
| **Snapshot** | A report that describes one state of the data | A file listing empty seats at noon still describes noon even after more people book tickets. |
| **Validation** | Test the conditions a stage needs or promises | Before totaling expenses, check that every row has an amount and a currency. |

### Keywords, functions and methods

With `import pandas as pd`, use `pd.read_csv` to create a table and `to_csv` to save a result. Keyword arguments tell pandas how to interpret the fields.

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

(setup-23)=
## Check pandas

These examples use pandas 2.2.3. To check the {ref}`environment you used for notebooks <setup-20>`,
run `python -c "import pandas as pd; print(pd.__version__)"` in its terminal.
For a new environment, see {ref}`the pandas installation steps <setup-17>`.
The examples that write reports use a scratch folder or {ref}`Live Code <browser-live>`.

(can-the-next-shift-rebuild-your-report)=
## Design a reproducible data pipeline

In the simulated satellite exercise from {ref}`Lesson 20 <l20-contact-log>`, Summit records each period of radio contact. Yesterday’s report listed contacts **longer than 70 seconds**. Today the crew wants every contact longer than 60 seconds. Could you find a 67-second contact in yesterday’s report?

The first filter already discarded that contact. A **pipeline** lets the crew repeat the calculation from the original records with a new limit. The pattern below is called **ETL**. Validation can catch mistakes at each handoff.

<figure class="lesson-flow">
<figcaption>ETL · Extract, transform and load</figcaption>
<ol>
<li><strong>Extract</strong><span>Read the raw file. Check for missing columns.</span></li>
<li><strong>Transform</strong><span>Apply the rule to the validated table.</span></li>
<li><strong>Load</strong><span>Verify the output columns, then write the result.</span></li>
</ol>
</figure>

### Design the stages from the data they exchange

[SWEBook §7.4.1 · Dataflow pipelines](https://www.swebook.org/chapters/07-architectural-patterns/index.html#741-dataflow-pipelines--pipes-and-filters)
describes **pipes and filters**. A *filter* does one job. A *pipe*
carries its result to the next job. In Python, the return value
from one function becomes the argument to the next.

Give each stage a **contract**. For instance, if the reader supplies contact codes and durations in a DataFrame, you can test selection with a two-row table before the next file arrives. Use the {ref}`validation checks from Lesson 22 <l22-review-validation>` to catch a missing column where it first matters.

(l23-review-pipeline)=
## Follow a record through the pipeline

Each row in Summit’s log describes one contact. The crew uses the contact code to retrieve a recording. The code `004` must keep both zeros. A duration of `?` means the station recorded a contact but could not time it.

(l23-trace-one-row-and-one-decision)=
### Trace one row and one decision

Follow two sample rows through the original 70-second rule. A known duration must be a nonnegative whole number of seconds. As in {ref}`Lesson 17 <l17-read-a-table-from-csv>`, pandas can represent a missing number with `NaN`. Here the column becomes floating point, so 81 appears as `81.0`.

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

**Where did a value change?** If the first table already contains `4` instead of `"004"`, the writer cannot recover the original code. Inspect the input and output of the earliest stage that could have changed the value.

**Missing, invalid or absent?** An unknown duration is allowed, but it cannot qualify. A negative duration violates the contract. A missing `seconds` column makes the whole file unusable. In the last two cases, stop before replacing the previous report.

For a second example, see conversion and CSV files on page 3 of the
{download}`CS 212 pandas reference <downloads/pandas-cheat-sheet.pdf>`.

## Extract the right fields and types

(l23-sources)=
### Change the source without rewriting the analysis

A **database query** requests data. In Structured Query Language (SQL), `SELECT` names the fields and `FROM` names the table.

```sql
SELECT contact, seconds FROM contacts
```

<figure class="lesson-fork"><figcaption>Two sources can serve the same function</figcaption><div>
<div><strong>CSV reader</strong>Read the contact code as text. Interpret a question mark in the duration field as a missing measurement.</div>
<div><strong>Database reader</strong>Request the two fields. Preserve the text code and interpret a database <code>NULL</code> as a missing measurement.</div>
</div></figure>

Both readers should return two rows. If the query drops the row with the missing duration, the average stays at 81 but the team loses evidence of an incomplete record. {ref}`Lesson 28 <l28-python>` shows how to submit a query from Python.

(read-the-contract-at-the-door)=
### Define the input schema and missing-value rules

A **schema** specifies the fields a table contains and the type of each field. Two columns can contain only digits and still need different types. You can average durations. You would never average contact codes.

| Question | What the file contract tells you |
|---|---|
| Which fields are required? | A header with `contact,seconds` and no rows describes zero contacts. A missing heading is an error. |
| Which fields identify records? | Use `dtype={"contact": str}` so `004` stays a three-character code. |
| Which spellings mean missing? | This file reserves `?` for an unknown value. `na_values=["?"]` adds it to the default missing markers. |

If another file uses `"NA"` as a real region code, `keep_default_na=False` preserves that spelling. Use `na_values={"seconds": ["?"]}` to recognize `?` only in the duration column.

### Read identifiers as text

<figure class="lesson-flow">
<figcaption>Can you recover a contact ID after inferring the wrong type?</figcaption>
<ol>
<li><strong>Original field</strong><span><code>"004"</code> has three characters.</span></li>
<li><strong>Inferred integer</strong><span><code>4</code> carries no record of the width.</span></li>
<li><strong>Back to text</strong><span><code>"4"</code> cannot tell you how many zeros were lost.</span></li>
</ol>
</figure>

<!-- sample: raw/items.csv -->

In {ref}`Live Code <browser-live>`, run the cell as written. In VS Code,
create a `raw` folder inside your scratch folder. Download `items.csv`
into `raw` and run your script from the scratch folder, one level up.

:::{admonition} Browser experiment A · Read the same file twice
:class: experiment

Predict the IDs from each read. Then remove `na_values=["?"]` from the second call and print `named.dtypes`. Which column changes type?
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

| Observation | Default read | Read with both options |
|---|---|---|
| Contact values | `[4, 12]` | `['004', '012']` |
| Duration values | `['81', '?']` | `[81.0, nan]` |
| Missing duration flags | `[False, False]` | `[False, True]` |

Without `na_values`, `"81"` and `"?"` stay together as text. The column has dtype `object` and both missing flags are false. Comparing this text to the integer 70 raises `TypeError`. The ID column keeps its zeros because `dtype` still applies.

### Read a named subset

Summit recovers the duration for `012` and adds a `note` field. Pass `usecols` to read just the two report columns. `to_dict("records")` returns a list of dictionaries, one per row.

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

Both durations are now integers. Reverse the names in `usecols`. Pandas still returns the fields in **file order**. For a different order, select `contacts[["seconds", "contact"]]` after reading. Requesting a missing field such as `"duration"` raises `ValueError`.

[pandas · Reading CSV files](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.read_csv.html)

**Which order can the next stage rely on?** A supplier may add a column
or move one. The reader can still deliver the same table to the rest of
the program. Compare the field names in the {ref}`CSV header <l03-read-the-header-before-processing-data>` with the columns the next function expects.

| Source header | First data row | Required result for `contact`, then `seconds` |
|---|---|---|
| `contact,seconds` | `004,81` | `"004"` and `81` |
| `seconds,note,contact` | `81,timed,004` | `"004"` and `81` |
| `seconds,note` | `81,timed` | Reject the file. The ID is missing. |

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P23.1</strong></a> · Repair an arrivals reader. Can it find the gate after a column moves and keep the zero in <code>0507</code>?</p>

(l23-pass-one-record-at-a-time-to-another-function)=
### Pass one record at a time to another function

A playback program needs one ID and duration per call. A loop over a DataFrame visits **column names**. Use `itertuples(index=False)` for one named tuple per row, without its index. Read the two fields as `row.contact` and `row.seconds`.

Here `print` shows what the playback program would receive. With row labels 7 and 3, which contact comes first?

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

The second loop visits `004` first because it follows table order. Keep a row loop for a function that needs one record per call. To test every duration at once, `contacts["seconds"] > 70` gives one flag per row.

[pandas · Iterating over rows with named fields](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.itertuples.html)

## Separate policy from file handling

### State the dependencies of a transformation

The selection rule depends on a table and a limit. A global variable can hide either dependency from the caller.

Use the original two contacts, including the unknown duration. Both functions select rows with `.loc` and return a copy. Which call tells you the table and the limit without opening the function?

```{code-cell} python
import pandas as pd

# Use a shared log and cutoff to compare two functions.
contacts = pd.DataFrame({
    "contact": ["004", "012"],
    "seconds": [81, None],
})
cutoff = 70

def select_global():
    # Read the global inputs.
    take = contacts["seconds"] > cutoff

    # Return an independent table.
    return contacts.loc[take].copy()

def select(frame, limit):
    # Use the caller’s inputs.
    take = frame["seconds"] > limit

    # Return an independent table.
    return frame.loc[take].copy()

# Compare selections with the same starting limit.
print(select_global()["contact"].tolist())
selected = select(contacts, 70)
print(selected["contact"].tolist())
```

Expected output

```text
['004']
['004']
```

Set `cutoff = 90`. The first line now prints `[]`. The second still prints `['004']` until you pass 90 to `select`. A test can supply both inputs directly without changing shared state.

(l23-give-each-function-one-reason-to-change)=
### Give each function one reason to change

Apply {ref}`Lesson 16’s refactoring test <l16-review-refactoring>` and [SWEBook’s modularity principle](https://www.swebook.org/chapters/06-design-and-architecture/index.html#621-the-modularity-principle). Where would you make each change, and what should still work?

| Change | Where it belongs | What should still work |
|---|---|---|
| The supplier starts using `"unknown"` for a missing duration. | The reader's missing-value settings | The comparison still handles a missing duration. |
| The operator asks for a 90-second cutoff. | The argument the caller passes | The reader and output layout stay the same. |
| A monthly archive needs another destination. | The path passed to the writer | The same log and limit still select the same contacts. |

**Changing the cutoff and changing the rule are different decisions.** A request for *at least* 70 seconds affects the comparison, its test and the output check. The contact at exactly 70 distinguishes `>` from `>=`.

`seconds.count()` counts known durations. In this numeric column `None` becomes `NaN`, so its comparison with 70 is false. Summing the Boolean flags counts selected contacts.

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

Replay the first change in the code cell by replacing `None` with `70`. Now change `>` to `>=`. Both durations are still known, but the selected count rises from one to two.

### Reject an invalid source before writing

Before filtering, subtract the incoming column names from the required names. If a supplier renames `seconds` to `duration`, the difference is `{"seconds"}`. A nonempty set makes `if missing:` true, so the function can name the missing field.

:::{admonition} Browser experiment B · Distinguish missing fields from empty results
:class: experiment

P lasts 70 seconds and Q lasts 71. Predict which contact passes a strict limit of 70. Change the limit to 71, then rename `"seconds"` to `"duration"` in the sample only. Which run gives you a valid empty report?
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

In the original run, the comparison inside `.loc` selects Q. The list after the comma orders the columns. Q retains row label 1.

| Input | Limit | Result |
|---|---:|---|
| P has 70 seconds, Q has 71 | 70 | One row, Q |
| P has 70 seconds, Q has 71 | 71 | Zero rows with both columns |
| Duration column renamed | 71 | `ValueError` naming the missing field |

(test-a-rule-in-memory)=
### Test the boundary and the empty result

As in {ref}`Lesson 15 <l15-review-tests>`, choose inputs that expose a mistake. Add R with an unknown duration. Check both the selected IDs and the original input. `.equals()` compares the table with a saved copy.

At a limit of 71, no contact qualifies. Without a filename, `.to_csv(index=False)` returns the CSV as text. What should that text contain?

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

# Verify that a valid empty result still tells the reader its fields.
empty = long_contacts(trial, 71)
header = empty.to_csv(index=False).strip()
print(header)
assert header == "contact,seconds"
```

Expected output

```text
['Q']
contact,seconds
```

The assertions are silent when they pass. With `>=` in place of `>`, P also qualifies and the first assertion fails. The test catches the defect without reading a file.

**Test the setting separately from the rule.** Keep the input table
fixed and change only the limit. If a second call returns too few rows,
check whether the first call removed rows from the original table.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P23.2</strong></a> · Select arrivals for one gate in memory. Switch gates using the same table. What stays unchanged when no rows match?</p>

(verify-the-output-when-no-row-qualifies)=
### Check the exported fields

In the contact test above, the filter preserves both column names. `.strip()` removes the final newline for display. Set `index=True` in the last call. The header becomes `,contact,seconds` because pandas adds an unnamed index field. The last assertion catches that extra field. Include an index only if the reader expects it.

[pandas · Writing CSV files](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.to_csv.html)

## Build a repeatable report

(l23-keep-source-configuration-and-output-separate)=
### Keep source, configuration and output separate

Treat the limit as **configuration**. Passing 60 instead of 70 reruns the same code with a new setting. Keep reports outside `raw/` so the next run cannot mistake its own output for another input.

| Location or value | Responsibility | What to keep for a rerun |
|---|---|---|
| `raw/items.csv` | Original input | The exact export or a stable version ID |
| `limit=70` | Selection policy | Threshold, units and whether equality counts |
| `contacts` and `report` in memory | Intermediate tables | How to regenerate them from the source |
| `contacts.py` | Program | The revision and package versions |
| `reports/large.csv` | Generated output | The expected header, order and reference totals |

If the project lists dependencies in `requirements.txt`, run `python -m pip install -r requirements.txt` from its folder. A pinned version such as `pandas==2.2.3` helps a teammate recreate the environment.

### Resolve a path before opening a file

The {ref}`tmp_path fixture in Lesson 15 <l15-read-a-test-that-requests-a-fixture>` supplied a path. To construct your own, import `Path` from `pathlib`. The same operator can do different jobs for different types. This is **operator overloading**. With numbers, `/` divides. With a `Path` on the left, it joins path components.

A **relative path** starts in the process’s working directory. An **absolute path** gives the full location.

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

Print `source.resolve()` to check where Python will look. From a folder named `station` the path ends in `station/raw/items.csv`. Starting in `raw` adds an extra folder, `station/raw/raw/items.csv`. Resolving a path can succeed even if the file is missing.

| Expression | Effect |
|---|---|
| `source: Path` in a signature | The caller should supply a path object. A plain string has no `resolve` method. |
| `source.stem` | Return `"items"`, the filename with its last suffix removed. |
| `Path("reports").mkdir(exist_ok=True)` | Create the folder or accept an existing directory of that name. |

(derive-a-name-from-the-input-path)=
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

Change `"march.csv"` to `"march.final.csv"`. The result is `out/march.final_checked.csv` because `.stem` removes only the last suffix. If two folders supply the same filename, include a source ID to avoid overwriting the other report.

[Python · Working with paths](https://docs.python.org/3.11/library/pathlib.html)

### Run the stages in order

The short examples tested individual steps. Now `contact_report` connects them. Use the original log below. Predict the report at 70 seconds, then find the first line that can replace an existing report.

<!-- sample: raw/items.csv -->

**In VS Code**, save the example as `contacts.py` beside the `raw` folder. Put `items.csv` inside `raw` and run `python contacts.py` from the script’s folder. Live Code already has the input.

To trace the run, start at the {ref}`main guard from Lesson 11 <l11-top-level-statements-and-the-main-guard>` near the bottom. Follow the call to `contact_report` up to its definition.

<figure class="lesson-fork">
<figcaption>Python defines the functions first. Which path runs next?</figcaption>
<div>
<div><strong>Run the file directly</strong><span><code>__name__</code> is <code>"__main__"</code>. Enter the bottom block and call <code>contact_report</code>.</span></div>
<div><strong>Import from a test</strong><span>Skip the guarded block. The saved report stays untouched.</span></div>
</div>
</figure>

| Follow the call | What to check |
|---|---|
| `contact_report` | Compare the resolved paths to prevent writing the report over its source. |
| `read_contacts` | `usecols` catches a missing field while reading. |
| `validate_log` | Convert on a copy. `dropna()` keeps only known durations for the checks. Whole seconds have remainder zero in `known % 1`. |
| `long_contacts` | Keep durations strictly above the limit. |
| `verify_report` | Check column order and use `.any()` to reject even one missing or short duration. |
| `report.to_csv` | This is the first step that replaces the report. |

`target.parent` names the folder containing the report. The caller creates it if needed. Both `pd.read_csv` and `to_csv` accept a `Path` directly. `target.read_text()` returns the saved file as a string. `end=""` avoids an extra newline.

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

The reader preserves `"004"`. The missing time on `012` stays in the validated table but drops out of the selection. This example assumes valid contact IDs.

**What can the verifier miss?** If `long_contacts` used `<` by mistake, it would select no rows. Every reported duration would pass validation because there would be none to check. An independent test expecting `['004']` catches the omission.

(preserve-the-last-good-report)=
(l23-distinguish-a-failed-refresh-from-an-empty-report)=
### Distinguish a failed refresh from an empty report

An unchanged file could mean a successful rerun or a failed one. Record the input version and whether the run succeeded. Try these changes in order, starting with the original program.

<!-- sample: raw/negative.csv -->

Live Code includes both logs. In VS Code, put `negative.csv` beside `items.csv` in `raw`.

| Run | Expected file after the run | Why |
|---|---|---|
| Original log at 70, twice | Header and one `004,81.0` row | The second run replaces the first. |
| Original log at 81 | Header only | Exactly 81 fails the strict comparison. This is a valid empty result. |
| Swap in `negative.csv` at 70 | The previous header remains | The negative duration raises `ValueError` before the write. |

{ref}`Lesson 3 on file modes <l03-choose-the-mode-before-opening-the-file>` explains the risk. Opening the destination in `"w"` mode truncates it immediately. Validate first.

**Check the file after the failure.** In Live Code, comment out the call to `contact_report` and the first `print` inside the main guard. Rerun the cell to read the file without changing it. In VS Code, use the following lines in an interpreter in the script’s folder.

```python
from pathlib import Path

# Inspect the file that survived the failed refresh.
print(Path("reports/large.csv").read_text(), end="")
```

```text
contact,seconds
```

### Handle a failure where a decision is possible

A function can reject the input. Its caller knows whether a person can correct it. In VS Code, set the source in `contacts.py` to `"items.csv"`. Replace the last three lines inside the main guard with this block, indented one level. Python uses the first matching handler. `as exc` gives you the exception to inspect.

```python
# Handle errors here, where the caller can explain the failure.
try:
    contact_report(source, target, limit=70)
except FileNotFoundError as exc:
    print("Missing path", exc.filename)
except ValueError as exc:
    print("Check the log.", exc)
```

Running `python contacts.py` with `items.csv` succeeds silently. With `negative.csv` the caller prints the message from validation.

```text
Check the log. Expected nonnegative whole seconds
```

If you add an `except OSError` handler for other file errors, place it after `FileNotFoundError`. Otherwise it also catches the missing file. In a scheduled job, use `raise` inside the handler to pass the failure to the scheduler. Printing a warning alone can make the run look successful.

Validation protects the previous report from bad inputs. A disk error during writing could still leave a partial file.

(l23-replace-a-snapshot-and-append-to-a-log)=
### Replace a snapshot and append to a log

A **snapshot** describes the current data. A **log** keeps a history. Which one should retain a contact that a later report withdraws?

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

The second `to_csv` replaced the file, removing `012` and correcting `004`. Try changing just the second write. `mode="a"` appends and `header=False` skips the column names. The first write resets the file each time.

| Second write | File after both writes |
|---|---|
| `second.to_csv(target, index=False)` | One header and the latest row, `004,84`. |
| `second.to_csv(target, index=False, mode="a")` | Both reports, including a second header between the data rows. |
| `second.to_csv(target, index=False, mode="a", header=False)` | One header followed by all three data rows. |

Appending suits a history of events. Here it would leave two durations for `004` and keep a withdrawn contact.

A gate display is another snapshot. A blank screen might mean that no
flights are due, or that the refresh erased the last good information.
How could you tell which happened?

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P23.3</strong></a> · Repair the refresh and replay four updates to one board. Compare a rejected file with a valid selection that has no matches.</p>

(transfer-the-pipeline-to-an-arrivals-board)=
## Apply the pipeline to a different CSV schema

### Check what a filter can hide

Suppose a gate display uses a file with three arrivals. The first
and last flights belong to gate A. The middle flight has no gate.
The airport requires a gate for **every** arrival.

| Rows inspected | Gates visible to the validator | Can it detect the missing gate? |
|---|---|---|
| All arrivals | `"A"`, `""`, `"A"` | Yes. The second row fails. |
| Only gate A arrivals | `"A"`, `"A"` | No. The filter has removed the evidence. |

The rule determines which table to check. A check on the displayed
rows can confirm that every visible flight belongs to gate A. It
cannot tell you whether the source was complete.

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

Gate B keeps four digits either way. An afternoon flight alone would miss the defect. Keep the original `"0605"` for grouping and format `06:05` only for display.

### Choose a starting state that exposes a bad write

Begin with a report that contains at least one row. A failed refresh
should preserve it. If you begin with a blank display, a program that
erases the display before checking the input can appear to work.

A **valid** empty result depends on the destination. A text display
with one line per arrival becomes blank. A CSV report with no rows
still needs its column headings.

(trace-a-record-into-the-travel-desk-report)=
### Trace a record into a grouped report

An arrivals board needs the scheduled clock. Staffing depends on when the desk provides support. A COS departure scheduled for `0715` has a supplied `SupportTime` of `0615`. Both are valid times. Which column places the event in the 06:00 staffing group?

<figure class="lesson-flow">
<figcaption>What must survive each handoff?</figcaption>
<ol>
<li><strong>Read</strong><span>Keep both the scheduled clock and the supplied local <code>SupportTime</code>.</span></li>
<li><strong>Validate</strong><span>Reject invalid input before opening yesterday’s report for writing.</span></li>
<li><strong>Summarize</strong><span>Keep one row per airport, direction and local support hour. The group counts must add up to the number of input events.</span></li>
</ol>
</figure>

Use {ref}`Lesson 20’s grouping rule <l20-review-aggregation>` to check that the event contributes to one group. A review list might flag an unexplained missing delay as in {ref}`Lesson 22 <l22-review-validation>`. A report requiring every delay to be accounted for must stop before replacing the old file.

(diagnose-a-pipeline-by-stage)=
## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| Contact IDs lose leading zeros | The reader inferred a numeric type. | Compare `contacts["contact"].tolist()` with the raw IDs immediately after reading. |
| A numeric comparison raises `TypeError` | An unrecognized missing marker left text in the column. | Inspect `contacts.dtypes` and compare the raw marker with `na_values`. |
| An empty report has no header | A newly created empty table lost the column names. | Inspect `report.columns` just before writing. |
| Totals double on a second run | The writer appended rows or the reader included an old report. | Check the write mode and the list of input paths on the second run. |
| A report appears in an unexpected folder | The program resolved a relative path from a different working directory. | Print `Path.cwd()` and `target.resolve()` before writing. |

## Practice and preparation

**After Check 5.** Accept the HW6 invitation and clone the repository. The `README.md` explains how to install packages from `requirements.txt` or add them by lesson.

**Ungraded practice.** In HW6, follow `practice/lesson23.md` and edit `practice/lesson23.py` to build the arrivals pipeline. After P23.3, run `python practice/replay23.py` from the HW6 root to inspect each refresh.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW5 and PEX2 | Submit each in its own repository. | Due before class at Lesson 23 |
| HW6 | Follow `lesson23.md` and complete `lesson23.py` for both directions. Record help in `DOCUMENTATION.md`. | Due before class at Lesson 28 |
| PEX2 code review | Use `DESIGN.md` to trace a flight request and explain which crews remain available for the next call. | Start of [Lesson 25](lesson25.ipynb) |

(l23-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-23">
<summary><strong>Can you average a file too large to fit in memory?</strong><span>Optional · Ungraded · 5 min</span></summary>

A ground station logs the length of every satellite contact in seconds.
How can you find the mean when a year of records will not fit in memory?
**Read a few rows at a time.** Each batch is called a *chunk*. Keep
the total seconds and number of measurements as each chunk arrives.

Test that approach with three contacts lasting **81, 95 and 67 seconds**.
The CSV pairs each contact ID with a duration. Include all three.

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
