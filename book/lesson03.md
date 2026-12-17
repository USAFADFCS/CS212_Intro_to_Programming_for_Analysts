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

# Lesson 3 · Iteration, file I/O, and functions

:::{admonition} Lesson objectives
:class: learning-objectives

1. Select and implement an appropriate `for` or `while` loop for a stated task.
2. Trace iterative code to determine variable states and program output.
3. Read and write text files using context managers.
4. Use functions to organize file-processing logic into meaningful steps.
5. Parse and process file input to produce a required result.
6. Diagnose common defects involving loops, file processing, and function use.
:::

## Vocabulary and built-ins

A weather station sends one reading every five minutes. As each reading
arrives, the current temperature changes. To report the highest temperature
for the day, the program also needs to remember an earlier value.

| Term | Meaning | Example |
|---|---|---|
| **Iteration** | One pass through a loop body | Process one reading. |
| **State** | Values the program holds at a given step | The highest temperature so far is `21`. |
| **Iterable** | An object that supplies items one at a time | A file supplies lines of text. |
| **Truth value** | How a condition treats a value | An empty string counts as false in an `if` statement. |
| **Record** | Related values that belong together | One row contains a location and its temperature. |
| **Sentinel** | A value that signals the end of the data to process | A line containing `END` marks the end of a recording session. |
| **Parsing** | Separating a record into fields according to its format | Read `"north, annex"` as one location. |

### Keywords and built-in functions

| Keywords | What they do |
|---|---|
| `for … in` | Take one item at a time from an iterable. |
| `while` | Test a condition before each pass. |
| `continue` | Skip the rest of this pass. A `for` loop asks for the next item. A `while` loop checks its condition again. |
| `break` | Leave the innermost loop and resume after it. |
| `return` | Leave the entire function and give control back to its caller. |
| `with … as` | Manage a resource such as a file and give it a name. |
| `import`, `from … import` | Load a module or bring a name from it into your code. |

| Built-in call | What it gives you |
|---|---|
| `range(3)` | A sequence of integers starting at `0` and stopping before `3`. |
| `min(a, b)`, `max(a, b)` | The smaller or larger value. |
| `open("temps.txt")` | A file ready to read as text. |
| `repr(line)` | A string that makes spaces and newline characters easier to see. |
| `next(reader)` | The next record from a CSV reader. |

Use {ref}`Live Code <browser-live>` to change and rerun any of the
browser examples independently. Reopen **HW1** in VS Code for practice.
Edit `practice/lesson03.py` there. The `lesson03.py` file at the root
of the repository holds your graded work.

## Choosing a loop

Use `for` to take each item in turn. Use `while` when a condition tells
you whether to run another iteration. Either loop can run zero times.
Compare the first value each loop prints. The `for` loop prints the
first value from `range`. The `while` loop halves the error before printing it.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Scheduled readings · for
:class-card: comparison-card

```python
for minute in range(0, 15, 5):
    print(minute)
```

**Output** · `0`, `5`, `10`

Start at minute 0. Advance by 5. Stop before minute 15.
:::
:::{grid-item-card} Sensor calibration · while
:class-card: comparison-card

```python
error = 12.0
while error > 2:
    error = error / 2
    print(error)
```

**Output** · `6.0`, `3.0`, `1.5`

Each adjustment halves the error. The next test fails at `1.5`.
:::
::::

### Start, stop and step in a range

Run `print(range.__doc__)` and read the first two lines. In
`range(start, stop[, step])`, the brackets in the documentation mark an
optional argument. Omit the step and Python uses `1`. Supply just the
stop, as in `range(3)`, and the start defaults to `0`.

The station now takes a reading every two minutes. Predict the last
minute the loop will print with a stop value of `8`.

```{code-cell} python
for minute in range(2, 8, 2):
    print(minute)
```

The loop prints `2`, `4` and `6`. The stop is **excluded**. Change the
stop to `9` to include `8`. To move backward, try `range(8, 2, -2)`.
This time the loop supplies `8`, `6` and `4`. A positive step with
the same start and stop would produce no values.

[Python tutorial · The range function](https://docs.python.org/3.11/tutorial/controlflow.html#the-range-function)

### A `while` loop tests its condition before each pass

During calibration, the error starts at 8.0 and each adjustment halves
it. Predict which value appears after the last `Before` and which one
appears after `After`.

```{code-cell} python
error = 8.0
while error > 2:
    print("Before:", error)
    error = error / 2
print("After:", error)
```

Before **each** pass, Python checks `error > 2`. The first two tests
succeed, so line 3 displays `8.0` and `4.0`. After the second adjustment,
`2.0 > 2` is false. Execution resumes at the unindented line 5.

Start at `2.0`. The only output is `After: 2.0`. Change the comparison
to `>=` and keep the same start. Now `2.0 >= 2` allows one adjustment,
so the output is `Before: 2.0` followed by `After: 1.0`. The update on
line 4 makes the next comparison false. Without that update, a loop
that starts above the threshold would keep printing the same error.

## Tracing loop state

### Initialize the count and the running maximum

The station has already reported 18°C. Three more readings arrive in
a tuple. The initial reading counts, so the first row of the trace starts
at 1. Since 18°C is the only reading so far, it is also the initial peak.

```python
peak = 18
count = 1
for temp in (16, 21, 19):
    count += 1
    peak = max(peak, temp)
```

| After reading | Count | Highest so far |
|---|---|---|
| Initial `18` | 1 | 18 |
| `16` | 2 | 18 |
| `21` | 3 | 21 |
| `19` | 4 | 21 |

For these integers, `count += 1` means `count = count + 1`. The count
changes on every pass. The peak changes only when the new reading
exceeds the previous peak. After every pass, `peak` must be the highest
reading seen so far. This is a useful check on each row of the trace.

Move `peak = 18` inside the loop, just before the call to `max`.
On the last pass the program compares 18 with 19. It reports 19
because it discarded 21. For a running minimum, start with `low = 18`
before the loop and use `low = min(low, temp)` inside it. The first
update lowers `low` to 16. Neither 21 nor 19 changes that result.

### Update order determines the retry time

After a failed upload, the station waits **1 minute** to try again.
Each failed retry doubles the next wait. Start with `minute = 0` and
`wait = 1`. The line `wait *= 2` doubles `wait`. Choose **Start**,
then step through the retries. Watch which value advances the clock.

<div class="l03-retry" data-retry-trace role="group" aria-label="Compare updating the clock before and after doubling the wait">
<div class="l03-actions" role="group" aria-label="Show the state after a retry" hidden>
<button type="button">Start</button><button type="button">Retry 1</button><button type="button">Retry 2</button><button type="button">Retry 3</button>
</div>
<div class="l03-pair">
<div><strong>Advance the clock first</strong>
<pre><code><span>minute += wait</span>
<span>wait *= 2</span></code></pre>
<div class="l03-times">Retry minutes <b>1 → 3 → 7</b></div>
<div class="l03-calc">3 + 4 = 7 minutes elapsed</div></div>
<div><strong>Double the wait first</strong>
<pre><code><span>wait *= 2</span>
<span>minute += wait</span></code></pre>
<div class="l03-times">Retry minutes <b>2 → 6 → 14</b></div>
<div class="l03-calc">6 + 8 = 14 minutes elapsed</div></div>
</div>
<p role="status">Both versions end with <code>wait = 8</code>. Only the left version uses the original one-minute wait.</p>
</div>

On the left, the first retry uses the original one-minute wait.
On the right, the clock advances by two minutes on the very first retry.
Both programs finish the third step with the same `wait`. To catch this
mistake, compare elapsed minutes at each step.

:::{admonition} Browser experiment A · Change the order
:class: experiment

Predict the minute of the **fourth** retry. Run the cell, swap the two
updates and run it again. Compare the time of the first retry with the
one-minute rule. Set `attempts = 0` and trace the final `print`.
:::

```{code-cell} python
:tags: [experiment]
minute = 0
wait = 1
attempts = 4
for retry in range(1, attempts + 1):
    minute += wait
    wait *= 2
    print("Retry", retry, "at minute", minute)
print("Elapsed:", minute)
```

The original loop advances by 1, 2, 4 and 8 minutes, reaching minute 15.
Swapping lines 5 and 6 advances by 2, 4, 8 and 16 minutes, reaching
minute 30. With zero attempts the range is empty. The final `print`
still runs and displays `Elapsed: 0` because line 1 initialized `minute`
before the loop.

<p class="l01-practice"><strong>Try P3.1</strong> in <code>practice/lesson03.md</code> to trace a countdown one tick at a time.</p>

## Reading and filtering text

### Read the lines and close the file

For a small file, read the lines into memory and close the file before
processing them. `readlines()` returns a **list**, an ordered collection
of values. Here each value is a string containing one line of text.
For a file named `temps.txt` in your working directory, use this pattern.

```python
with open("temps.txt") as source:
    lines = source.readlines()

for line in lines:
    print(repr(line))
```

| File state | What happens |
|---|---|
| **Open** · inside `with` | `source` refers to the open file. `readlines()` reads its contents. |
| **Closed** · after `with` | The loop uses `lines`. You can loop over this list again. |

The file is a **context manager**. Python closes it when execution leaves
the `with` block, even if an error occurs. At line 4, `source.closed` is
`True` and the list remains available. For a file too large to hold in
memory, {ref}`stream one line at a time <l03-streaming>`.

**File encoding.** These examples use only ASCII characters.
In Python 3.11, the default text encoding can vary by computer. For UTF-8
files, add `encoding="utf-8"` to `open()` so names like `Montréal` read
correctly on Windows too.

### Blank lines and trailing newlines

The station recorded three temperatures. `print(lines)` reveals a blank
line and a line of spaces between the first two readings.

```text
[' 18 \n', '\n', '   \n', '0\n', '26']
```

`readlines()` keeps the newline (`\n`) when one is present. Compare these files.

| File contents | `source.readlines()` | Lines |
|---|---|---|
| `""` | `[]` | 0 |
| `"\n"` | `['\n']` | 1 |
| `"26"` | `['26']` | 1 |
| `"26\n"` | `['26\n']` | 1 |
| `"26\n\n"` | `['26\n', '\n']` | 2 |

A final newline ends the current line. Adding `\n` after `26` changes
the last string to `'26\n'` and leaves the count at five. To add a
blank line after that reading, end the file with `26\n\n`.

### Remove whitespace or just the newline

Call a **method** on an object using a dot, as in `line.strip()`.
Both methods below return new text. The original `line` stays the same.

| `line` | `line.strip()` | `line.rstrip("\n")` |
|---|---|---|
| `" 18 \n"` | `"18"` | `" 18 "` |
| `"\n"` | `""` | `""` |
| `"   \n"` | `""` | `"   "` |
| `"A  B\n"` | `"A  B"` | `"A  B"` |

`strip()` removes whitespace from both ends. `rstrip("\n")` removes
only trailing newline characters. Both preserve interior spaces.

**Use the saved lines after closing the file.** `StringIO` lets you use text
in memory like an open file. Predict the first two lines of output
and count the readings that will reach `float`.

```{code-cell} python
from io import StringIO

with StringIO(" 7 \n\n   \n0\n-2") as source:
    lines = source.readlines()

print("File closed?", source.closed)
print(lines)
for line in lines:
    text = line.strip()
    if text:
        print(float(text))
```

The first line confirms the file is closed. The next shows five strings.
The loop prints just `7.0`, `0.0` and `-2.0`. On lines 9–10 the program
cleans each string before deciding whether to convert it.

Replace `line.strip()` with `line.rstrip("\n")`. The third string still
contains spaces after the newline is gone. The condition succeeds, but
`float("   ")` raises `ValueError`. Restore `strip()` before rerunning.

### Implicit Boolean evaluation

An `if` statement tests the **truth value** of an expression implicitly.
`bool(value)` lets you see that decision. Empty strings count as false,
and every nonempty string counts as true.

| `line` | `text = line.strip()` | `bool(line)` | `bool(text)` |
|---|---|---|---|
| `"18\n"` | `"18"` | `True` | `True` |
| `"\n"` | `""` | `True` | `False` |
| `"   \n"` | `""` | `True` | `False` |
| `"0\n"` | `"0"` | `True` | `True` |
| `""` | `""` | `False` | `False` |

| Explicit comparison | Implicit test |
|---|---|
| `if text != "":` | `if text:` |

For the string `text`, the two tests above make the same decision.
Predict what happens to a single space, the digit zero and the word
“False” before running the next example. `repr` shows the quotes around
strings.

```{code-cell} python
for value in ("", " ", "0", 0, "True", True, "False", False):
    print(repr(value), "->", bool(value))
```

A space is a character, so `" "` evaluates to `True` until you strip it.
Both `"True"` and `"False"` also evaluate to `True` because each string
has characters. The Boolean `False` evaluates to `False`. If a file uses
the words `"True"` and `"False"` to record a flag, try replacing
`bool(value)` with `value == "True"`. Only the exact string matches.

**Text and numbers use different rules.** The string `"0"` contains
one character, so `if "0":` enters the branch. The number `0` is
false in a condition, as is `0.0`. A temperature of zero is a valid
measurement. If you convert the text first and then test the number,
you lose that measurement. Test the stripped text for missing input
before converting it.

[Python · Truth value testing](https://docs.python.org/3.11/library/stdtypes.html#truth-value-testing)

### Keep a valid zero reading

:::{admonition} Browser experiment B · Separate blank lines from zeros
:class: experiment

Predict the output, then run the cell. `if text:` and `if line.strip():`
test the same string here.

1. Replace `if text:` with `if line:` and locate the first failed conversion.
2. Try `if text and float(text):` and compare the readings with the original run.
3. Restore `if text:` and add a newline after `26`. Compare the printed values.
:::

```{code-cell} python
:tags: [experiment]
from io import StringIO

with StringIO(" 18 \n\n   \n0\n26") as source:
    lines = source.readlines()

for line in lines:
    text = line.strip()
    if text:
        print(float(text))
```

The original prints `18.0`, `0.0` and `26.0`. With `if line:`, even the
second line `"\n"` passes the test because the newline is a character.
The program then tries `float("")` on the stripped text and raises `ValueError`.
The second variation skips the empty strings but also discards the
valid reading `0.0`. Decide whether text is present **before** converting
it to a number. A final newline has no effect on the cleaned values.

(l03-loop-control)=
### Loop control with continue, break and return

The station leaves a blank line when a sensor misses a reading. Skip that
line and keep looking for data. When the station writes `END`, the recording
session is over. Stop the report there, even if another session follows
in the same file.

Trace the messages for the blank line and `END`. Predict where control
resumes after each one, including whether the loop reaches `42`.

```{code-cell} python
from io import StringIO

def show_readings(lines):
    for line in lines:
        text = line.strip()
        print("Visit", repr(text))
        if not text:
            continue
        if text == "END":
            break
        print("Reading", float(text))
    print("Processing complete")

with StringIO("18\n\n0\n26\nEND\n42") as source:
    lines = source.readlines()

show_readings(lines)
print("Back in caller")
```

| Stripped text | What happens after `Visit` | Where execution goes next |
|---|---|---|
| `"18"` | Line 11 prints `Reading 18.0`. | Line 4 requests the next item. |
| `""` | Line 8 executes `continue`. | Line 4 requests the next item. |
| `"0"` | Line 11 prints `Reading 0.0`. | Line 4 requests the next item. |
| `"26"` | Line 11 prints `Reading 26.0`. | Line 4 requests the next item. |
| `"END"` | Line 10 executes `break`. | Line 12 prints `Processing complete`. |

`readlines()` saved all six lines. The loop visits only five, converts three
and leaves `"42"` untouched. The caller prints `Back in caller` on line 18.

**Change one decision at a time.** Replace `break` on line 10 with
`continue`. The loop now visits `"42"`. Replace it with `return` instead.
The caller still runs line 18, but the function skips line 12. Restore
`break`, then remove lines 7–8. Now the blank line reaches line 11 as
`""`. The call to `float("")` raises `ValueError` before the program
can read the next temperature.

### Keep a `while` loop moving after `continue`

The station pauses for maintenance at minute 2. The clock needs to
advance even on a minute when the station skips its report.

```python
minute = 0
while minute < 4:
    minute += 1
    if minute == 2:
        continue
    print(minute)
```

The output is `1`, `3` and `4`. At minute 2, `continue` returns to the
condition on line 2. The next pass advances the clock to minute 3.
Trace on paper what would happen if you moved the update just before
`print(minute)`. At minute 2, every pass would skip the update and test `2 < 4`
again. Check that every path through a `while` loop can make progress or exit.

[Python tutorial · Loop control](https://docs.python.org/3.11/tutorial/controlflow.html#break-and-continue-statements-and-else-clauses-on-loops)

(l03-streaming)=
### Streaming a large file

When a file is too large to store all its lines, keep it open while
you process one line at a time. This is **streaming**. A file acts as
an **iterator** that remembers where to read next. This small example
uses `StringIO` to show how the position changes. Trace the first
`next` call and the lines left for the loop.

```{code-cell} python
from io import StringIO

with StringIO("east\n\nwest") as source:
    print(repr(next(source)))
    for line in source:
        print(repr(line))
    print(next(source, None))
```

The first call reads `'east\n'`. The loop picks up at `'\n'` and
then reads `'west'`. The iterator is now **exhausted**. Another loop
over the same open file at this position reads nothing.
`next(source, None)` returns the fallback value `None`. A fresh loop over a saved list of lines starts with the first item.

Try `print(next.__doc__)`. In `next(iterator[, default])`, the default
is optional. Remove `, None` from the final call. With no lines left
and no default, `next` raises `StopIteration`.

[Python tutorial · Reading and writing files](https://docs.python.org/3.11/tutorial/inputoutput.html#reading-and-writing-files)

## Writing files with functions

### Choose the mode before opening the file

| Mode | What happens when you open the file |
|---|---|
| `"r"` (default) | Read an existing file. |
| `"w"` | Create a file or erase its previous contents. |
| `"a"` | Create a file or add to the end of the existing text. |

Opening an existing destination in `"w"` mode clears its contents
immediately. Prepare the output lines first. `append()` adds one item
to the end of a list. The **f-string** inserts each temperature at `{temp}`.

```python
report = []
for temp in (18, 0, 26):
    report.append(f"{temp} C\n")

with open("report.txt", "w") as output:
    output.writelines(report)
```

`write()` takes one string. `writelines()` writes the strings in order.
Neither adds a newline. Without `\n` the three results would appear on
one line as `18 C0 C26 C`.

### Write, close and reopen a file

This example uses a temporary folder so you can run it repeatedly.
Follow the indentation to see where the writer closes and the reader
opens. Use the newline characters to predict the number of lines.

```{code-cell} python
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory() as folder:
    path = Path(folder) / "status.txt"
    with open(path, "w") as output:
        output.write("started\n")
        output.write("finished\n")
    with open(path) as source:
        lines = source.readlines()
    print(lines)
```

The reader sees `['started\n', 'finished\n']`. The two `write` calls
produce the same file as `output.writelines(["started\n", "finished\n"])`.
Remove the first `\n` and run it again. You’ll now read a single line,
`'startedfinished\n'`.

`TemporaryDirectory` removes this example’s files on exit. A file you
write in your HW1 folder stays there after you close it.

### Write converted values and return a count

Put the arithmetic in a small function that you can check without any
files. For example, `fahrenheit(0.0)` should give `32.0`. In the same
script, define `convert_file` to manage the input, collect the results
and write the report. Predict the output of `convert_file("c.txt", "f.txt")`
when one of three input lines is blank.

```python
def fahrenheit(c: float) -> float:
    return c * 9 / 5 + 32
```

```python
def convert_file(src: str, dst: str) -> int:
    with open(src) as source:
        lines = source.readlines()

    results = []
    for line in lines:
        text = line.strip()
        if text:
            value = fahrenheit(float(text))
            results.append(f"{value}\n")

    with open(dst, "w") as output:
        output.writelines(results)
    return len(results)
```

| File or result | Value |
|---|---|
| Input · `c.txt` | `"0\n\n20\n"` |
| Output · `f.txt` | `"32.0\n68.0\n"` |
| Returned count | `2` |

The destination file and the return value are separate results. The
file records each conversion. The caller gets `len(results)`, the
number actually written. Returning `len(lines)` would count blank
input lines too. For an empty source, the writer still creates an
empty file and the function returns zero.

<p class="l01-practice"><strong>Try P3.2</strong> in <code>practice/lesson03.md</code> to skip blank notes with <code>continue</code> and compare the rewritten file with the returned counts.</p>

## Parsing CSV records

### Commas inside quoted fields

In a comma-separated values (CSV) file, a quoted location can contain
a comma. After `import csv`, compare the two ways to read the same row.
`[row]` gives the reader a list containing one line.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Split at every comma
:class-card: comparison-card

```python
row = '"north, annex",12.5'
fields = row.split(",")
print(fields)
```

**Three pieces**  
`['"north', ' annex"', '12.5']`
:::
:::{grid-item-card} Read one CSV record
:class-card: comparison-card

```python
row = '"north, annex",12.5'
reader = csv.reader([row])
print(next(reader))
```

**Two fields**  
`['north, annex', '12.5']`
:::
::::

`csv.reader` keeps the first comma inside the location. The second comma
separates the two fields. Both fields are strings, so convert the
temperature before doing arithmetic.

### Read the header before processing data

The first row of `stations.csv` contains the column names
`location,celsius`. A row such as `south,9.0` follows.

```python
import csv

with open("stations.csv", newline="") as source:
    lines = source.readlines()

reader = csv.reader(lines)
header = next(reader)
for location, text in reader:
    print(location, float(text))
```

- `newline=""` lets the CSV reader handle line endings.
- `next(reader)` consumes one record. It treats the header like any other row.
- `for location, text in reader` **unpacks** the two fields into names.

Without `header = next(reader)` the first pass would try to convert
`'celsius'` to a number. The example assumes a header is present.
For a completely empty file, `next(reader, None)` returns `None`
when there is no row to read. It cannot tell whether a nonempty first
row contains column names. Check the names if the format requires them.

:::{admonition} Browser experiment C · Convert a CSV field to a number
:class: experiment

Run the cell, then change `12.5` to `12` in the data. Compare the
field before and after `float`. Put another comma inside the quoted
location and check whether the reader still returns two fields.
:::

```{code-cell} python
:tags: [experiment]
import csv
from io import StringIO

data = 'location,celsius\n"north, annex",12.5\nsouth,9.0\n'
with StringIO(data, newline="") as source:
    lines = source.readlines()

reader = csv.reader(lines)
header = next(reader)
for location, text in reader:
    print(location, repr(text), "->", float(text))
```

In the edited row, `repr(text)` displays `'12'` and `float(text)` gives
`12.0`. A second comma inside the quotes still leaves two fields.
The reader handles the row structure. Your code decides which fields
represent numbers.

### Convert a field after parsing it

A parts file stores lengths in meters. Predict how the reader treats
the quoted part name. Follow `length_text` from the second field
through the conversion to centimeters.

```{code-cell} python
import csv
from io import StringIO

with StringIO('code,length\n"part, A",2.5\n', newline="") as source:
    lines = source.readlines()

reader = csv.reader(lines)
next(reader)
for code, length_text in reader:
    length = float(length_text)
    print(code, length * 100)
```

The program prints `part, A 250.0`. The name keeps its comma. The
second field starts as `"2.5"`. Converting it to `2.5` makes `* 100`
multiply the length instead of repeating the text 100 times.
Change `2.5` to `0.75` and the length becomes `75.0` centimeters.
If you skip the call to `float`, multiplying a string by an integer
repeats the text. A unit conversion needs a numeric operand.

[Python · CSV readers](https://docs.python.org/3.11/library/csv.html#csv.reader)

## Troubleshooting

A function returns `3` for three readings, but the output file
contains only the last one. Inspect where the writer opens before
changing the calculation.

| Symptom | What to check |
|---|---|
| Only the last line appears | Open the destination once. Each new open in `"w"` mode erases earlier output. |
| Only the first line appears | A `return` inside the loop ends the function. Return the count after the loop. |
| A blank line causes `ValueError` | Strip whitespace and skip empty strings before calling `float`. |
| Readings of 0°C disappear | Check the stripped text. Testing the converted number rejects `0.0`. |
| A `while` loop never stops | Trace the path through `continue`. Move a skipped counter update ahead of it. |
| The wrong file changes | Inspect the working directory and resolve both relative paths from it. |

A single nonzero reading can pass even when the program overwrites each
previous result or drops every zero. Test multiple readings, a blank line,
a zero and an empty file to distinguish those failures.

## Assignments and submission

Run the checks from the **HW1 root** after saving your edits.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson03.md` and `practice/lesson03.py` | `python check.py --practice 3` |
| Graded homework | `lesson03.md` and `lesson03.py` | `python check.py --lesson 3` |

For HW1 Task 3.2, track the number of balances written as you trace a
blank line, a zero and an `END` marker. Compare your trace with the task’s
file and return requirements.

Run `python check.py` for all three graded lessons. Record assistance
under **Lesson 3** in `DOCUMENTATION.md`. Review your changes, commit,
push and verify the latest commit on GitHub.

**Next lesson** · [Structures, copies and NumPy arrays](lesson04.ipynb).
**HW1 is due before class at Lesson 4**. Check 1 covers Lessons 1–3.
Open **HW2** after the check.
