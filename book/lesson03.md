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

| Term | Meaning | Example |
|---|---|---|
| **Iteration** | One pass through the body of a loop | In `for i in range(3):`, the first iteration uses `i = 0`, the second `i = 1` and the third `i = 2`. |
| **Iterable** | An object that supplies items to a loop one at a time | `range(3)` supplies integers. An open text file supplies lines. |
| **Iterator** | An object that remembers which item to give you next | Each call to `next(source)` on an open text file reads one more line. |
| **State** | The values the program holds at a particular step | After two passes through a counting loop, `count` has changed from `0` to `2`. |
| **Truth value** | Whether a value counts as true or false in a condition | An empty string counts as false. |
| **Context manager** | An object that handles entry into and exit from a `with` block | In `with open("temps.txt") as source:`, the file closes when the block ends. |
| **Record** | Related values that belong together | One row contains a location and its temperature. |
| **Sentinel** | A value that signals the end of the data to process | A line containing `END` marks the end of a recording session. |
| **Parsing** | Separating a record into fields according to its format | In a CSV record, the quotes around `"north, annex"` keep the comma inside one field. |

### Keywords and built-in functions

| Keywords | What they do |
|---|---|
| `for ... in <iterable>:` | Replace `...` with a loop variable. On each pass, Python assigns the next item from the iterable to that variable. |
| `while` | Test a condition before each pass. |
| `continue` | Skip the rest of this pass. A `for` loop asks for the next item. A `while` loop checks its condition again. |
| `break` | Leave the innermost loop and resume after it. |
| `return` | Leave the entire function and give control back to its caller. |
| `with ... as ...:` | Enter a context manager. The name after `as` receives the value it provides. The manager handles cleanup when the block ends. |
| `import`, `from … import` | Load a module or bring a name from it into your code. |

| Built-in call | What it gives you |
|---|---|
| `range(3)` | A sequence of integers starting at `0` and stopping before `3`. |
| `len(lines)` | The number of items in the saved list of lines. |
| `min(a, b)`, `max(a, b)` | The smaller or larger value. |
| `open("temps.txt")` | A file ready to read as text. |
| `next(reader)` | The next record, or a `StopIteration` exception if there is none. |
| `next(reader, None)` | The next record, or `None` if the reader has reached the end. |

## Choosing a loop

In `for minute in range(0, 15, 5):`, `minute` is the **loop variable**
and `range(0, 15, 5)` is the **iterable**. A weather station takes a
reading every five minutes. The loop runs once at each scheduled time.

During calibration, the station keeps adjusting its sensor until the
error falls to 2 or less. A `while` loop tests the error before each
adjustment. If the first test is false, the loop runs zero times.

Compare the first value each loop prints. The `for` loop prints the
first minute from `range`. The `while` loop halves the error before
printing it.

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

(l03-start-stop-and-step-in-a-range)=
### Start, stop and step in a range

Run `help(range)` and find the two forms of `range` near the top. In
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

The loop uses **augmented assignment** to update a running value.
For these integers, `count += 1` means `count = count + 1`. Read the
old count, add one and assign the result back to `count`. Similarly,
`wait *= 2` doubles a numeric wait time.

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

**Check each row.** The count increases every pass. The peak changes
only if the next reading exceeds the highest reading so far.

- **Reset the peak** · Move `peak = 18` inside the loop just before `max`.
  The final pass now compares 18 with 19 and reports 19. The reset discarded 21.
- **Track the minimum** · Start with `low = 18` before the loop and use
  `low = min(low, temp)` inside it. The first update lowers `low` to 16.
  Neither 21 nor 19 changes it.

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

| Loop | Waits in minutes | Elapsed minutes |
|---|---|---|
| Original order | 1, 2, 4, 8 | 15 |
| Swap lines 5 and 6 | 2, 4, 8, 16 | 30 |
| Zero attempts | None | 0 |

With zero attempts the range is empty. The final `print` still displays
`Elapsed: 0` because line 1 initialized `minute` before the loop.

Suppose another part of the program needs two numbers after the
retries finish. How many minutes have passed, and how long should
the station wait before trying again? Use {ref}`Lesson 2’s tuple return <l02-return-a-mean-and-a-label-together>`
to send both values back. Predict the pair for zero retries first.

```{code-cell} python
def retry_times(attempts: int) -> tuple[int, int]:
    minute = 0
    wait = 1
    for retry in range(attempts):
        minute += wait
        wait *= 2
    return minute, wait


print(retry_times(0))
print(retry_times(3))
```

Expected output

```text
(0, 1)
(7, 8)
```

The `return` lines up with `for`. After three passes, the waits
of 1, 2 and 4 minutes total 7. The **next** wait has doubled to 8.

**Indent `return` one level further.** Predict both calls, then try it.

| Attempts | `return` after the loop | `return` inside the loop |
|---|---|---|
| 0 | `(0, 1)` · The starting values survive. | `None` · Python never reaches `return`. |
| 3 | `(7, 8)` · All three waits count. | `(1, 2)` · The function exits on the first pass. |

Line up `return` with `for` again before moving on.

Here both updates happen on every pass. When only one action is
allowed per pass, revisit {ref}`Lesson 2 on choosing one branch <l02-independent-decisions-and-mutually-exclusive-branches>`.
A second independent `if` can see a value changed by the first.

<p class="l01-practice"><strong>Try P3.1</strong> · In <code>practice/lesson03.md</code>, trace a countdown one tick at a time.</p>

## Reading and filtering text

### Read the lines and close the file

A weather station sent five lines. Turn **Mark spaces** off. Lines 2
and 3 both look blank. Turn it back on to see the three spaces on
line 3. Each dot marks one space in the preview only. In the last
column, `\n` marks a newline. Which line ends without one?

<!-- sample: temps.txt -->

**In the browser**, choose {ref}`Live Code <browser-live>` from the rocket
menu and run the cell below. Python opens the sample files directly from
this lesson. You can start at any file example without running earlier cells.

**In VS Code**, download the file above and run your script from the
folder containing it. Use a fresh practice folder because later examples
create or replace output files.

Use `open()` to read a file in the current working directory. The file
object acts as a [context manager](https://docs.python.org/3.11/glossary.html#term-context-manager).
A **method** is a function you call on an object. In `source.readlines()`,
the dot selects the method and `()` calls it.

<figure class="lesson-flow">
<figcaption>What survives the end of a <code>with</code> block?</figcaption>
<ol>
<li><strong>Open</strong><span>Inside the block, <code>source</code> names the open file.</span></li>
<li><strong>Read</strong><span><code>source.readlines()</code> returns a list, an ordered collection with one string per remaining line.</span></li>
<li><strong>Leave the block</strong><span>Python closes the file even if a read failed. Any list you already read stays available.</span></li>
</ol>
</figure>

Check the indentation of the `for` loop. Will the file still be open
when the loop starts?

```{code-cell} python
with open("temps.txt") as source:
    lines = source.readlines()

for line in lines:
    print(line, end="")

print()
print(lines)
```

Line 2 reads the file. By line 4 the file is closed. The loop reads
from `lines`, so it can run again without reopening the file.

By default, `print()` adds one newline at the end of each call. Here
the keyword argument `end=""` lets each line supply its own line ending.
The last line of the file ends immediately after `26`, so the empty
`print()` moves the list to a new line. Compare the second and third
strings in the list. The quotes show where each string starts and ends.

| To read the remaining text… | Use | Result for a file containing `"A\nB"` |
|---|---|---|
| As one string | `source.read()` | `"A\nB"` |
| As a list of lines | `source.readlines()` | `["A\n", "B"]` |

Each row assumes a freshly opened file. Either call advances the
file to the end.

### Blank lines and trailing newlines

Each `\n` represents one newline character. For `temps.txt`, the final
`print(lines)` displays the following list.

```text
[' 18 \n', '\n', '   \n', '0\n', '26']
```

The list has **five strings**. The first four end in `\n`. The second
contains only a newline, and the third contains three spaces and a
newline. The fifth contains `26` because the file ends immediately
after the digit `6`.

| Text in the file | Result of `source.readlines()` | Why |
|---|---|---|
| `""` | `[]` | The file is empty. |
| `"\n"` | `['\n']` | One blank line contains a newline. |
| `"26"` | `['26']` | The end of the file finishes the line. |
| `"26\n"` | `['26\n']` | The newline is part of the first line. |
| `"26\n\n"` | `['26\n', '\n']` | The second newline is a blank line of its own. |

A trailing newline stays with the line it ends. `readlines()` adds no
extra empty string at the end of the file.

For a large file, {ref}`stream one line at a time <l03-streaming>` to limit memory use.

(l03-remove-whitespace-or-just-the-newline)=
### Remove whitespace or just the newline

The string methods below return new text. The original `line` stays the same.

| `line` | `line.strip()` | `line.rstrip("\n")` |
|---|---|---|
| `" 18 \n"` | `"18"` | `" 18 "` |
| `"\n"` | `""` | `""` |
| `"   \n"` | `""` | `"   "` |
| `"A  B\n"` | `"A  B"` | `"A  B"` |

`strip()` removes whitespace from both ends. `rstrip("\n")` removes
only trailing newline characters. Both preserve interior spaces.

For a numeric reading, use `strip()` so a line of spaces becomes `""`.
For text where indentation matters, `rstrip("\n")` preserves those spaces.

(l03-implicit-boolean-evaluation)=
### Implicit Boolean evaluation

In {ref}`Lesson 2 on Boolean conditions <l02-from-a-comparison-to-a-decision>`, a comparison supplied the decision.
An `if` statement can also test the **truth value** of a string directly.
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

For the string `text`, the two tests make the same decision. Python
checks whether a string contains any characters. Even a single space
counts until you strip it.

**A Boolean and its spelling have different types.** Compare the
truth value of each word with the result of testing its spelling.

```{code-cell} python
for word in ("true", "false", "True", "False"):
    print(word, bool(word), word == "true")

print("Boolean False:", bool(False))
```

| Value of `word` | `bool(word)` | `word == "true"` |
|---|---|---|
| `"true"` | `True` | `True` |
| `"false"` | `True` | `False` |
| `"True"` | `True` | `False` |
| `"False"` | `True` | `False` |

Both `bool("true")` and `bool("false")` return `True` because both
strings contain characters. `bool(False)` returns `False`.
If a file guarantees the lowercase words `"true"` and `"false"`, use
`word == "true"` on the stripped text to read the flag.

**Text and numbers use different rules.** The string `"0"` contains
one character, so `if "0":` enters the branch. The number `0` is
false in a condition, as is `0.0`. A temperature of zero is a valid
measurement. If you convert the text first and then test the number,
you lose that measurement. Test the stripped text for missing input
before converting it.

[Python · Truth value testing](https://docs.python.org/3.11/library/stdtypes.html#truth-value-testing)

(l03-keep-a-valid-zero-reading)=
### Keep a valid zero reading

<details><summary>Inspect the five lines in temps.txt</summary>

<!-- sample: temps.txt -->

</details>

:::{admonition} Browser experiment B · Separate blank lines from zeros
:class: experiment

Each run reads `temps.txt` from the beginning. Predict which lines
reach `float()` and whether zero survives.

1. Run the cell with `if text:`.
2. Replace the condition with `if line:`. Locate the first failed conversion.
3. Try `if text and float(text):`. Identify the missing reading.
:::

```{code-cell} python
:tags: [experiment]
with open("temps.txt") as source:
    lines = source.readlines()

for line in lines:
    text = line.strip()
    if text:
        print(float(text))
```

| Condition | What happens on a blank line? | What happens to `"0"`? |
|---|---|---|
| `if text:` | The stripped string is empty. Skip it. | The nonempty string passes. Print `0.0`. |
| `if line:` | The newline in `"\n"` counts as a character. `float("")` raises `ValueError`. | This run stops on line 2 of the file before reaching zero. |
| `if text and float(text):` | Short-circuit evaluation skips the conversion. | The conversion works, but `0.0` makes the condition false. |

**Keep the zero.** Testing only the stripped string with `if text:` or
`if line.strip():` prints `18.0`, `0.0` and `26.0`.

(l03-loop-control)=
### Loop control with continue, break and return

The station leaves a blank line when a sensor misses a reading. Skip that
line and keep looking for data. When the station writes `END`, the recording
session is over. Stop the report there, even if another session follows
in the same file.

The list contains the six strings that `readlines()` would return.
The brackets in each `Visit` message make an empty string easy to
spot. Trace the blank line and `END` to predict whether the loop
reaches `42`.

```{code-cell} python
def show_readings(lines):
    for line in lines:
        text = line.strip()
        print(f"Visit [{text}]")
        if not text:
            continue  # Skip the blank line and keep reading.
        if text == "END":
            break     # Stop at the end of this session.
        print("Reading", float(text))
    print("Processing complete")


lines = ["18\n", "\n", "0\n", "26\n", "END\n", "42"]
show_readings(lines)
print("Back in caller")
```

| Message | What happens next | Where execution resumes |
|---|---|---|
| `Visit [18]` | Line 9 prints `Reading 18.0`. | Line 2 gets the next item. |
| `Visit []` | Line 6 executes `continue`. | Line 2 gets the next item. |
| `Visit [0]` | Line 9 prints `Reading 0.0`. | Line 2 gets the next item. |
| `Visit [26]` | Line 9 prints `Reading 26.0`. | Line 2 gets the next item. |
| `Visit [END]` | Line 8 executes `break`. | Line 10 prints `Processing complete`. |

The loop visits five strings and converts three. It never visits `"42"`. The caller prints `Back in caller` on line 15.

**Change the statement on line 8.** Replace `break` and its comment
with `continue`. The loop now visits `"42"`. Try `return` instead.
The function exits immediately, skipping `Processing complete`.
The caller still prints `Back in caller`.

| Statement | What ends | Next step in this function |
|---|---|---|
| `continue` | This iteration | Request another line. |
| `break` | The loop | Print `Processing complete`. |
| `return` | The function call | Resume in the caller. |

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

For a large file, iterate over the file itself. This is **streaming**.
The loop processes one line at a time, so it can start work without
first building a list of every line. Keep the loop **inside** the
`with` block because each iteration needs the open file.

<details><summary>Inspect the five lines in temps.txt</summary>

<!-- sample: temps.txt -->

</details>

```{code-cell} python
with open("temps.txt") as source:
    for line in source:
        text = line.strip()
        if text:
            print(float(text))
```

For the five lines in `temps.txt`, both approaches print `18.0`, `0.0`
and `26.0`. What can you read a second time?

- **Saved list** · Another loop can start at the first item.
- **Open file** · The file acts as an **iterator** that remembers where to read next.

<figure class="lesson-flow">
<figcaption>Trace the file position through <code>next(source).strip()</code></figcaption>
<ol>
<li><strong>Read</strong><span><code>next(source)</code> takes one line and advances the file position.</span></li>
<li><strong>Trim</strong><span><code>strip()</code> removes whitespace at the ends of the string you just read.</span></li>
<li><strong>Continue</strong><span>A loop over the same file begins at the next line.</span></li>
</ol>
</figure>

**In VS Code, use an empty practice folder.** The first two lines of
code create `regions.txt`. Opening a file in `"w"` mode replaces its
contents. Which of these three lines will the `for` loop read first?

```text
east

west
```

```{code-cell} python
with open("regions.txt", "w") as output:
    output.write("east\n\nwest")

with open("regions.txt") as source:
    print("First:", next(source).strip())
    for line in source:
        print(f"Next: [{line.strip()}]")
    print(next(source, None))
```

| Operation | Output | Position afterward |
|---|---|---|
| `next(source)` on line 5 | `First: east` | At the blank line |
| First pass through the loop | `Next: []` | At `west` |
| Second pass through the loop | `Next: [west]` | End of file |
| `next(source, None)` on line 8 | `None` | Still at the end |

The loop picks up where `next(source)` left off. At the end, the
iterator is **exhausted**. A second loop over `source` in the same
block would run zero times. A new `open()` starts at the beginning.

Try `help(next)`. In `next(iterator[, default])`, the default is optional.
Remove `, None` from the final call. With no lines left and no default,
`next` raises `StopIteration`.

[Python tutorial · File methods](https://docs.python.org/3.11/tutorial/inputoutput.html#methods-of-file-objects)

## Writing files with functions

(l03-choose-the-mode-before-opening-the-file)=
### Choose the mode before opening the file

| Mode | What happens when you open the file |
|---|---|
| `"r"` (default) | Read an existing file. |
| `"w"` | Create a file or erase its previous contents. |
| `"a"` | Create a file or add to the end of the existing text. |

The examples use plain ASCII text. For a file saved as UTF-8, add
`encoding="utf-8"` to `open()` when reading or writing it. Python
3.11’s default text encoding can vary by computer.

Prepare the output lines before opening the destination in `"w"` mode.
Start with an empty list `[]`. Each pass through the loop creates one
string and calls `report.append(...)` to add it to the end of the list.

```{code-cell} python
report = []
for temp in (18, 0, 26):
    report.append(f"{temp} C\n")

with open("report.txt", "w") as output:
    output.writelines(report)

with open("report.txt") as source:
    print(source.read(), end="")
```

**Expected `report.txt` with the original code**

```text
18 C
0 C
26 C
```

| After processing | Contents of `report` | `len(report)` |
|---|---|---:|
| No readings yet | `[]` | 0 |
| `18` | `["18 C\n"]` | 1 |
| `0` | `["18 C\n", "0 C\n"]` | 2 |
| `26` | `["18 C\n", "0 C\n", "26 C\n"]` | 3 |

**Where does the result go?** `text = line.strip()` saves the string
that the method returns. `report.append(text)` changes the list itself
and returns `None`. Writing `report = report.append(text)` would leave
`report` referring to `None`.

`write()` takes one string. `writelines()` writes the strings in order.
Neither adds a newline. Without `\n` the three results would appear on
one line as `18 C0 C26 C`.

### Write, close and reopen a file

The first `with` block writes two messages to `status.txt`. The
second opens the same file for reading. Follow the indentation to
find where each file closes.

```{code-cell} python
with open("status.txt", "w") as output:
    output.write("started\n")
    output.write("finished\n")

with open("status.txt") as source:
    lines = source.readlines()

print(lines)
```

**Expected `status.txt` with the original code**

```text
started
finished
```

The writer closes before the reader opens. `readlines()` returns
`['started\n', 'finished\n']`. The two `write` calls would give the same
result as `output.writelines(["started\n", "finished\n"])`.

Remove the first `\n` and run the example again. The list now contains
only `'startedfinished\n'`. The two calls to `write` produced one line
because only the second call supplied a newline.

### Write converted values and return a count

Put the arithmetic in a small function that you can check without any
files. For example, `fahrenheit(0.0)` should give `32.0`. In the same
script, define `convert_file` to manage the input, collect the results
and write the report. Predict two results separately. Which values
will appear in `f.txt`? What count will the function return?

<!-- sample: c.txt -->

Live Code supplies `c.txt`. The cell replaces `f.txt` each time it runs,
then reopens the file so you can check what was actually saved.

```{code-cell} python
def fahrenheit(c: float) -> float:
    return c * 9 / 5 + 32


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


count = convert_file("c.txt", "f.txt")
print("Returned count:", count)
with open("f.txt") as source:
    print("Saved in f.txt:")
    print(source.read(), end="")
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

<p class="l01-practice"><strong>Try P3.2</strong> · In <code>practice/lesson03.md</code>, skip blank notes and verify the rewritten file.</p>

## Parsing CSV records

(l03-commas-inside-quoted-fields)=
### Commas inside quoted fields

In a comma-separated values (CSV) file, a quoted location can contain
a comma. The string method `row.split(",")` splits the text at every
comma and returns a list. It treats quotation marks as ordinary
characters. The standard library’s `csv.reader` recognizes quoted fields.
It accepts an iterable of strings. Here `[row]` is a list of one line.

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
import csv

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

(l03-read-the-header-before-processing-data)=
### Read the header before processing data

Compare the two commas on line 2 of `stations.csv`. The first belongs to
the location. The second separates the location from the temperature.
Line 1 holds the column names. Which lines should reach `float()`?

A CSV reader is an **iterator**. Each call to `next(reader)` takes
one row and advances the reader. The loop continues from that position.
Read `for location, text in reader:` as two steps per pass. Python
gets one row, then **unpacks** it, assigning the first field to
`location` and the second to `text`. Each row must supply exactly two
fields for that assignment.

<!-- sample: stations.csv -->

Run the cell directly in {ref}`Live Code <browser-live>`, or download
`stations.csv` and run your script from the same folder in VS Code.

```{code-cell} python
import csv

with open("stations.csv", newline="") as source:
    lines = source.readlines()

reader = csv.reader(lines)
header = next(reader)
for location, text in reader:
    print(location, float(text))
```

Only lines 2 and 3 reach the loop. The first location still contains
its comma.

```text
north, annex 12.5
south 9.0
```

The `newline=""` argument lets the CSV reader handle line endings.
The reader treats the header like any other row.

<figure class="lesson-flow">
<figcaption>Follow the first two rows</figcaption>
<ol>
<li><strong>Take the header</strong><span><code>next(reader)</code> consumes the names. Otherwise the first conversion would try <code>float("celsius")</code>.</span></li>
<li><strong>Unpack the next row</strong><span><code>location</code> gets <code>"north, annex"</code> and <code>text</code> gets <code>"12.5"</code>.</span></li>
<li><strong>Convert one field</strong><span><code>float(text)</code> produces the number <code>12.5</code>. The comma stays in the location.</span></li>
</ol>
</figure>

**What if there is no header?** `next(reader, None)` returns `None` for an
empty file. A nonempty first row could still contain data. Check the
column names if the format requires them.

### Convert a field after parsing it

:::{admonition} Browser experiment C · Convert a CSV field to a number
:class: experiment

This cell gives you an editable copy of the lines from `stations.csv`.
Your edits leave the file unchanged. Change `12.5` to `12` and compare
the text with the converted value. Then change the location to
`"north, annex, gate"`. Predict how many fields the reader will find.
:::

```{code-cell} python
:tags: [experiment]
import csv

lines = [
    "location,celsius\n",
    '"north, annex",12.5\n',
    "south,9.0\n",
]
reader = csv.reader(lines)
header = next(reader)
for location, text in reader:
    print(location, text, type(text), "->", float(text))
```

Compare the first data row after each edit.

| Change | First line printed |
|---|---|
| Change `12.5` to `12` | `north, annex 12 <class 'str'> -> 12.0` |
| Also add `, gate` inside the quotes | `north, annex, gate 12 <class 'str'> -> 12.0` |

Both versions have two fields. The quotes keep all the location text
together. Even when every character in the second field is a digit,
the field is a string until `float` converts it to a number.

A parts catalog uses the same two-field format. This time the second
field is a length in meters. Convert it to centimeters.

```{code-cell} python
import csv

lines = ["code,length\n", '"part, A",2.5\n']
reader = csv.reader(lines)
next(reader)
for code, length_text in reader:
    length = float(length_text)
    print(code, length * 100)
```

The program prints `part, A 250.0`. Change `2.5` to `0.75` and the length
becomes `75.0` centimeters. Multiplying `length_text` by 100 would
repeat the string 100 times. Converting it first gives a numeric product.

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
| `FileNotFoundError` for a sample | In Live Code, check the spelling against the preview. In VS Code, download the sample and run your script from the folder containing it. |
| The wrong file changes | Inspect the working directory and resolve both relative paths from it. |

A single nonzero reading can pass even when the program overwrites each
previous result or drops every zero. Test multiple readings, a blank line,
a zero and an empty file to distinguish those failures.

## Assignments and submission

| Work in HW1 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson03.md` and `practice/lesson03.py` | `python check.py --practice 3` |
| Homework | `lesson03.md` and `lesson03.py` | `python check.py --lesson 3` |
| Full homework | All graded lessons | `python check.py` |

**Next lesson** · [Structures, copies and NumPy arrays](lesson04.ipynb).
**HW1 is due before class at Lesson 4**. Check 1 covers Lessons 1–3.
Open **HW2** after the check.

(l03-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-03">
<summary><strong>Is the setting empty or is the separator missing?</strong><span>Optional · Ungraded · 3 min</span></summary>

Each line in a settings file should contain a name, an equals sign and
a value. A blank value is allowed. A line with no equals sign needs review.
How can you tell those two cases apart?

`text.partition("=")` splits at the **first** equals sign. It always
returns three strings in order — the text before the match, the separator
itself and the text after it. If there is no match, the first part
holds the entire line and the last two are empty. The quotes in each printed group let you
see an empty string as `''`.

```{code-cell} python
for line in ["altitude=35000", "mode=", "mode", "note=A=B"]:
    print(line.partition("="))
```

Expected output

```text
('altitude', '=', '35000')
('mode', '=', '')
('mode', '', '')
('note', '=', 'A=B')
```

Look at the middle string. Only the third line lacks the separator.
On the last line the second equals sign belongs to the note. This
pattern works for a simple setting with one delimiter rule. Keep using
a CSV reader when quotes can protect a delimiter inside a field.

**Try it.** Replace `"mode="` with `"=auto"`. Which part of the result is empty?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The result is `('', '=', 'auto')`. The name is missing even though
the separator is present. Finding a delimiter only settles one question
about the line.

</details>

[Python · str.partition](https://docs.python.org/3.11/library/stdtypes.html#str.partition)

</details>
