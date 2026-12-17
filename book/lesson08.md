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

# Lesson 8 · Programming problem-solving studio

:::{admonition} Lesson objectives
:class: learning-objectives

1. Analyze a programming problem to identify requirements, inputs, outputs, constraints, and edge cases.
2. Design a solution using appropriate decomposition, data structures, and control structures.
3. Implement a working Python solution from the design.
4. Test and debug the solution using normal, boundary, and invalid inputs.
5. Evaluate and refine the solution for clarity, modularity, and correctness.
:::

## Vocabulary and built-ins

A catalog file lists one title and section per record. The report
needs one row per section, even when ten titles share that section.
Trace how the data changes from a sequence of records to groups of
titles and finally to rows in a new file.

| Term | Meaning | Example |
|---|---|---|
| **Contract** | What a caller can supply and what the function promises | A valid header with no data yields an empty list. |
| **Record** | Fields that describe one item | A title and its section form one catalog record. |
| **Delimiter** | A character that separates fields | A comma outside quotation marks separates two CSV fields. |
| **Pipeline** | Steps that pass results to one another | Read the file, group its records, then write a report. |
| **Interface** | How one part of a program uses another | A reader returns a list of pairs that a grouping function accepts. |
| **Side effect** | An observable change beyond a return value | Writing a report changes a file on disk. |

### Python tools for working with records

| Expression or keyword | What it does |
|---|---|
| `with open(...) as stream:` | Makes the file available in the block and closes it when the block ends. |
| `next(reader, None)` | Takes one record or returns `None` if the reader is exhausted. |
| `list(reader)` | Collects all the remaining records in order. |
| `mapping.get(key, default)` | Reads the value if present or returns the default. The dictionary stays unchanged. |
| `sorted(mapping)` | Returns a new list of the keys in sorted order. |
| `writer.writerow(fields)` | Writes one CSV record using the supplied fields. |

For practice, open **HW2** in VS Code and edit `practice/lesson08.py`.
The graded file `lesson08.py` is at the top of the repository. The browser
examples use `io.StringIO`, a text stream held in memory. You can run
each cell independently with {ref}`Live Code <browser-live>`.

## From requirements to records

### Specify the input, output and error policy

Start with one record small enough to trace by hand. If its title is
`Cloud, rain` and its section is `Weather`, the record has two fields.
The comma in the title must survive both reading and writing. A test
that checks only the number of records would miss a damaged title.

For each function, separate the facts the caller guarantees from
the conditions the function must check.

| Decision | Example for a catalog reader |
|---|---|
| Input | The caller supplies a path to a text file. |
| Result | Return a list of records in file order. |
| Preservation | Leave the source file unchanged. |
| Guarantee | If the caller guarantees a file exists, the reader can open it directly. |
| Validation | If the reader must reject a missing header, compare the first record with the required field names before processing data. |

### Choose an intermediate representation

An **intermediate value** is the output of one step and the input
to the next. Write down a small example of this value before coding.
If the reader produces a list of pairs but the next function expects a
dictionary, the two functions cannot work together as written.
Separating file access from grouping also lets you test the grouping
step with a small list you create by hand.

::::{grid} 1 1 3 3
:gutter: 2

:::{grid-item-card} Read
File text → raw fields → validated records.

Open and close the file, check the header and convert fields.
:::
:::{grid-item-card} Transform
Records → titles grouped by section.

Group related records and decide how to handle repeats.
:::
:::{grid-item-card} Present
Collection → ordered report rows.

Choose the row order and format the output.
:::
::::

| Stage | One intermediate value | What the value preserves |
|---|---|---|
| Read | `[("Cloud, rain", "Weather")]` | A pair keeps the whole title together with its section. |
| Transform | `{"Weather": ["Cloud, rain"]}` | The section's list can hold more than one title. |
| Present | `Weather,"Cloud, rain"` | Quotes keep the comma inside the title, so a CSV reader finds two fields. |

One record alone can make several designs look correct. A second title
in Weather exposes a difference. A dictionary that stores a single
title per section has room for only the latest assignment. A list
under each key has room for all the titles.

## Reading CSV records

### Commas inside and between fields

A literal split works when the format forbids the delimiter inside a
field. In a comma-separated values (CSV) file, a comma inside a quoted
field belongs to the text. A comma outside the quotes separates fields.
Compare how each method treats the two commas in this line.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Literal delimiter splitting
:class-card: comparison-card
```python
line = '"Cloud, rain",Weather'
fields = line.split(',')
# Three pieces; not two CSV fields.
```
:::
:::{grid-item-card} CSV-aware reading
:class-card: comparison-card
```python
import csv
import io

line = '"Cloud, rain",Weather'
fields = next(csv.reader(
    io.StringIO(line)
))
# Two fields; quoted comma retained.
```
:::
::::

:::{admonition} Browser experiment A · One comma, two roles
:class: experiment

Predict how many fields each method will produce. Run the cell, remove
only the comma inside the title and rerun. Compare the first field
character by character, including any quotation marks.
:::

```{code-cell} python
import csv
import io

text = 'title,section\n"Cloud, rain",Weather\n'
reader = csv.reader(io.StringIO(text))
header = next(reader, None)
rows = list(reader)
print("header:", header)
print("CSV rows:", rows)
print("split pieces:", text.splitlines()[1].split(",") if rows else [])
```

The CSV reader produces `[['Cloud, rain', 'Weather']]`. The outer
list contains one row. The row contains two fields. The title retains
its comma and the quotation marks have served their purpose.

The literal split treats both commas alike and produces three pieces,
`['"Cloud', ' rain"', 'Weather']`. After removing the comma in
the title, both methods produce two fields. The reader's first field
is `'Cloud rain'`, while the split gives `'"Cloud rain"'`. The two
double quotes are still part of the split value.

### Empty input and header-only input

A **header** names the columns. Reading one record moves the reader
forward. For this example, the required header is `label,note`.
Predict the two printed values when that header is the only record.

```{code-cell} python
import csv
import io

reader = csv.reader(io.StringIO("label,note\n"))
header = next(reader, None)
remaining = list(reader)
print("header:", header)
print("data:", remaining)
```

```text
header: ['label', 'note']
data: []
```

The first call consumes the header. The call to `list` then has no
records to collect. Change the input string to `""`, then try
`"note,label\n"`. All three inputs produce the same empty list of
remaining rows. Only one satisfies a requirement for a `label,note`
header in that order.

| Contents | Value of `header` | Interpretation |
|---|---|---|
| Empty file | `None` | The required header is missing. |
| `label,note` | `['label', 'note']` | The header is valid and there are no data rows. |
| `note,label` | `['note', 'label']` | Both names appear, but their positions differ. |

`next(reader, None)` retrieves a record. Your code still needs to compare
it with the required header. Calling `next` a second time would consume
the first data row if one were present.

### Collecting records before the file closes

A CSV reader requests text from the stream each time you ask for a
record. The following fragment assumes you have imported `csv` and
set `filename`. It reads only the header. To collect data rows, add
`rows = list(reader)` after checking the header, still **inside** the
`with` block. After that block, the file is closed. You can process
the saved list, but reading more records from the closed stream raises
`ValueError`.

```python
with open(filename, newline="") as stream:
    reader = csv.reader(stream)
    header = next(reader, None)
    # Check the contract before interpreting later records.
```

<div class="syntax-strip" role="group" aria-label="Context manager anatomy">
<code><span class="syntax-iterate">with open(...)</span> <span class="syntax-result">as stream:</span></code>
<div class="syntax-key"><span class="syntax-iterate">acquire and close the file</span><span class="syntax-result">name used inside the indented block</span></div>
</div>

Use `newline=""` so the CSV module handles line endings. The default
reader returns strings. Before converting a field to a number, check
that the row contains the expected fields.

A file that cannot be opened fails at `open`. A row with too few fields
can still be valid CSV, so the reader may return a short list. Your
program's contract determines which failures to handle. For a required
two-field row, `len(row) != 2` detects the problem before unpacking.

[Python · CSV readers](https://docs.python.org/3.11/library/csv.html#csv.reader)
· [Reading the next item](https://docs.python.org/3.11/library/functions.html#next)
· [In-memory text streams](https://docs.python.org/3.11/library/io.html#io.StringIO)

<p class="l01-practice"><strong>Try P8.1</strong> in <code>practice/lesson08.md</code> to distinguish valid catalog records from invalid input.</p>

## Repeated keys and shared lists

### Replacement and accumulation

A maintenance log already shows four hours for `"repair"`. A second
entry says three hours. If that entry is a **new estimate**, it
replaces the four. If it records **additional work**, it brings the
total to seven. The meaning of the stored number determines the update.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Replace a value
:class-card: comparison-card
```python
latest[key] = amount
```
Only the new value survives for that key.
:::
:::{grid-item-card} Accumulate a contribution
:class-card: comparison-card
```python
totals[key] = (
    totals.get(key, 0) + amount
)
```
The old total contributes to the new total.
:::
::::

:::{admonition} Browser experiment B · Compare replacement and accumulation
:class: experiment

Predict the value of `"repair"` in all three dictionaries. Run the
cell, then change `amount` to zero. Compare the new value with the
original four hours in each dictionary.
:::

```{code-cell} python
original = {"repair": 4}
key = "repair"
amount = 3
replaced = original.copy()
accumulated = original.copy()
replaced[key] = amount
accumulated[key] = accumulated.get(key, 0) + amount
print("replaced:", replaced)
print("accumulated:", accumulated)
print("original:", original)
```

| Step for key `"repair"` | Replacement | Accumulation |
|---|---:|---:|
| Existing value | 4 | 4 |
| After a contribution of 3 | 3 | 7 |
| Starting again at 4 with a contribution of 0 | 0 | 4 |

Both assignments target copies, so `original` still holds 4. Replacing
an estimate with 0 changes it to 0. Adding zero hours leaves the
running total at 4.

Keep `amount = 0` and change `key` to `"inspection"`. Both copies now
have a new entry, `"inspection": 0`. On line 7, `get` returns the
default 0 for the missing key. The assignment stores the result of
`0 + 0`. The new key records an observation of zero hours, while the
original dictionary has no entry for inspection.

### When a key needs more than one value

A single number suits a running total. To retain a sequence of titles,
give each section a list. Predict whether adding a title to Weather
will change Planning.

```{code-cell} python
sections = {"Planning": ["Map"]}
sections["Weather"] = []
sections["Weather"].append("Cloud chart")
print(sections)
```

```text
{'Planning': ['Map'], 'Weather': ['Cloud chart']}
```

Line 2 creates a list for Weather. Line 3 appends to that list
and leaves Planning unchanged. Replace line 2 with
`sections["Weather"] = sections["Planning"]`. Both keys now refer to
the same list. Both display `['Map', 'Cloud chart']`, and
`sections["Planning"] is sections["Weather"]` gives `True`.

Restore line 2 and compare the lists again. The identity test now
gives `False`. Each section has its own list. The timing of list
creation matters too. Replacing a section's list with an empty list
on every visit discards the earlier entries for that section. Even
if you append the new title correctly, only the last title survives.

[Python · Dictionary operations](https://docs.python.org/3.11/library/stdtypes.html#dict.get)

<p class="l01-practice"><strong>Try P8.2</strong> in <code>practice/lesson08.md</code> to keep each section’s titles in encounter order.</p>

## Connecting functions

### Following a nested call from the inside out

In `frame(shorten(label, width))`, Python must finish `shorten`
before it can pass the result to `frame`. Both helpers return strings.
Reversing their order still produces a string, so a type check alone
cannot tell you whether the width limit applies to the right text.

:::{admonition} Browser experiment C · Composition order matters
:class: experiment

Trace the string that each call passes to `shorten`. Predict the
two printed results at width 4. Then change `width` to 2 and check
whether both angle brackets survive.
:::

```{code-cell} python
def shorten(text, width):
    return text[:width]

def frame(text):
    return "<" + text + ">"

label = "catalog"
width = 4
print("shorten then frame:", frame(shorten(label, width)))
print("frame then shorten:", shorten(frame(label), width))
```

| Order at width 4 | Intermediate string | Final string |
|---|---|---|
| Shorten, then frame | `"cata"` | `"<cata>"` |
| Frame, then shorten | `"<catalog>"` | `"<cat"` |

At width 2, shortening `"catalog"` keeps `"ca"`. Framing that result
gives `"<ca>"`. Reversing the calls makes the opening bracket part
of the text being shortened. The first two characters of `"<catalog>"`
are `"<c"`. To limit the label itself and keep both brackets, call
`frame` last.

For a longer pipeline, assign each intermediate result to a name
such as `records`, `sections` or `report_rows`. Set a breakpoint
between stages to verify the **type** and **meaning** of each value.
A `(section, title)` pair and a `(title, section)` pair both contain
two strings, but grouping on the wrong field changes the report.

## Writing a CSV report

### Let the CSV writer quote fields

A note contains a comma. The writer receives the label and note
as separate fields. Predict where the writer will place quotes
to preserve those two fields in a text file.

```{code-cell} python
import csv
import io

buffer = io.StringIO()
writer = csv.writer(buffer, lineterminator="\n")
writer.writerow(["label", "note"])
writer.writerow(["A", "wet, windy"])
print(buffer.getvalue(), end="")
```

```text
label,note
A,"wet, windy"
```

The writer receives two strings on line 7 and encloses the second in
quotes because it contains a comma. `buffer.getvalue()` retrieves the
text written so far. The explicit line terminator puts each record
on a separate line in this preview.

Change `"wet, windy"` to `"wet and windy"` and rerun. With no comma
in the note, the writer omits the quotes. To check the result, add
`print(list(csv.reader(io.StringIO(buffer.getvalue()))))`. The
original data row comes back as `['A', 'wet, windy']`. The modified
row comes back as `['A', 'wet and windy']`. Both have two fields.

### Ordering and preserving data

Two different ordering rules can apply to one report. If the section
names must appear alphabetically, `sorted(sections)` gives you a new list
of keys in that order. Each section’s titles can still appear in the
order you encountered them. Sorting those titles would change the report.

Opening an existing file with `"w"` immediately clears its contents.
If a bad source must leave the previous report intact, finish reading
and validating **before** you open the destination. That order protects
against input errors. A failure during the write itself is a separate
case. Use `newline=""` on the destination and let `csv.writer` handle
the quoting.

[Python · CSV writers](https://docs.python.org/3.11/library/csv.html#csv.writer)
· [Sorting a collection](https://docs.python.org/3.11/library/functions.html#sorted)

<p class="l01-practice"><strong>Try P8.3</strong> in <code>practice/lesson08.md</code> to connect the helpers and inspect the written index.</p>

## Testing and troubleshooting

Check the returned value **and** the file. A correct row count can
hide the wrong titles or a misplaced header. Test three cases on
disposable files.

- **Ordinary data.** Use two titles in the same section, one with
  a comma. Read the report back as CSV. Check the fields,
  their order and the number of rows.
- **Header only.** Confirm the reader accepts the header and reports
  no data. Check the required output for an empty collection separately.
- **Rejected input.** Put a recognizable line in the destination first.
  If validation must preserve an existing file, check that the line
  is still there after the rejection.

| Symptom | First thing to inspect |
|---|---|
| A title spreads across several columns | Compare the original line with the fields produced by the reader. |
| The first item is missing | Count the records consumed before the data loop starts. |
| Every section contains the same titles | Check whether two keys refer to the same list. |
| Only the final title survives | Check when the list is created and when it is extended. |
| The old report disappears after a bad input | Find where the destination first opens in write mode. |

After a repair, run the failing input and an earlier successful input.
If two helpers both interpret the header, choose one to handle that
decision and let the next work with validated records. Rerun your tests
to make sure the change preserved the behavior.

## Assignments and submission

Save your edits and run the checks from the **HW2 root**.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson08.md` and `practice/lesson08.py` | `python check.py --practice 8` |
| Graded homework | `lesson08.md` and `lesson08.py` | `python check.py --lesson 8` |

Complete the Lesson 8 entry in `DOCUMENTATION.md` and review the earlier
entries. Run `python check.py` for the full homework. Commit and push
your work, then verify the files and commit on GitHub. **HW2 is due
before class at Lesson 9.**

**Next lesson** · [Testing fundamentals and PA1 preparation](lesson09.ipynb).
Keep your HW2 clone for local practice. PA1 follows at Lesson 10.
