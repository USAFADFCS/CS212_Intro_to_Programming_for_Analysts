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
| **Iteration** | One pass through the body of a loop | In `for i in range(3):`, the loop body runs three times, once each with `i` equal to `0`, `1` and `2`. |
| **Iterable** | An object that supplies items to a loop one at a time | A loop over the string `"CAT"` gets `"C"`, then `"A"`, then `"T"`. |
| **Iterator** | An object that remembers which item to give you next | Open a two-line file for reading as `source`. Calling `next(source)` reads the first line. Calling it again reads the second. |
| **State** | The values the program holds at a particular step | A loop starts with `count = 0` and adds 1 per line. After two lines, `count` is `2`. |
| **Truth value** | Whether a value counts as true or false in a condition | In `if name:`, the string `"Jo"` counts as true and the empty string `""` counts as false. |
| **Context manager** | An object that handles setup and cleanup for a `with` block | In `with open("notes.txt") as source:`, Python closes the file automatically when the block ends, even if an error interrupts the read. |
| **Record** | Related values that belong together | The row `Denver,18` records a city and its temperature in degrees Celsius. |
| **Sentinel** | A value that signals the end of the data to process | A temperature logger writes `END` after its last reading. The reader stops when it sees `END`. |
| **Parsing** | Separating a record into fields according to its format | A CSV reader splits `"north, annex",18` into two fields. The quotes keep the first comma inside the place name. |

### Keywords and built-in functions

| Syntax | What it does |
|---|---|
| `for minute in range(3):` | Python takes one number per pass, assigning `0`, `1` and `2` to `minute` in turn. |
| `while fuel > 0:` | Check before each pass. With `fuel = 0`, Python skips the indented block entirely. |
| `continue` | Skip the rest of one pass. In a loop over file lines, `continue` on a blank line lets the loop try the next line. |
| `break` | Leave the innermost loop. If a search finds a match on the first item, `break` skips all remaining items. |
| `return` | Leave the entire function. Inside a search loop, `return 3` ends the call and gives the caller `3`. |
| `with open("temps.txt") as source:` | Use `source` inside the indented block. Python {ref}`closes the file <l03-read-and-close>` on exit, so you can safely reopen it for another task. |
| `import`, `from … import` | After `import math`, call `math.sqrt(25)`. After `from math import sqrt`, call `sqrt(25)`. Both return the square root, `5.0`. |

| Built-in call | What it gives you |
|---|---|
| `range(3)` | A sequence of integers starting at `0` and stopping before `3`. |
| `len([18, 26])` | `2`, the number of items in the list. Square brackets enclose the items. |
| `min(18, 26)`, `max(18, 26)` | The lower reading, `18`, and the higher reading, `26`. |
| `open("temps.txt")` | Opens an existing file for reading as text. A missing file raises `FileNotFoundError`. |
| `next(source)` | If the next line of an open file `source` contains `18` followed by a newline, the call returns `"18\n"`. At the end of the file, it raises `StopIteration`. |
| `next(source, None)` | With `source` open for reading, get one line or `None` at the end. A blank line ending in a newline still gives `"\n"`. |

## Choosing a loop

A weather station has two jobs. **What tells it to stop each one?**

- To take a reading every five minutes, work through the scheduled times.
  A `for` loop takes one item at a time and stops when the items run out.
  In `for minute in range(0, 15, 5):`, `minute` is the **loop variable**
  and `range(0, 15, 5)` is the **iterable** that supplies the times.
- To calibrate a sensor, keep adjusting while the error exceeds 2.
  A `while` loop tests that condition before each adjustment. The number
  of passes depends on how quickly the error falls.

The schedule starts at minute 0 and the sensor starts with an error of
12.0. Predict the first number each loop prints. In the calibration loop,
check which line runs first inside `while`.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Scheduled readings · for
:class-card: comparison-card

```python
# Print the scheduled minutes in five-minute steps.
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
# Halve the error until it is at most 2.
while error > 2:
    error = error / 2
    print(error)
```

**Output** · `6.0`, `3.0`, `1.5`

Each adjustment halves the error. The next test fails at `1.5`.
:::
::::

Both loops happen to run three times. Starting with `error = 2.0`
would skip every adjustment. The schedule would still supply minutes 0, 5 and 10.
You can also use `for` when the number of items is unknown, as you will
when reading a file.

(l03-start-stop-and-step-in-a-range)=
### Start, stop and step in a range

Run `help(range)` and find the two forms of `range` near the top. In
`range(start, stop[, step])`, the brackets in the documentation mark an
optional argument. Omit the step and Python uses `1`. Supply just the
stop, as in `range(3)`, and the start defaults to `0`.

The station now takes a reading every two minutes. Predict the last
minute the loop will print with a stop value of `8`.

```{code-cell} python
# Advance in steps of two, stopping before the upper limit.
for minute in range(2, 8, 2):
    print(minute)
```

Expected output

```text
2
4
6
```

The step after `6` would reach the stop, which is **excluded**. Change the
stop to `9` to include `8`. To move backward, try `range(8, 2, -2)`.
This time the loop supplies `8`, `6` and `4`. Try `range(8, 2, 2)`.
The loop runs zero times because a positive step would take you farther
from the stop.

[Python tutorial · The range function](https://docs.python.org/3.11/tutorial/controlflow.html#the-range-function)

### A `while` loop tests its condition before each pass

During calibration, the error starts at 8.0 and each adjustment halves
it. Predict which value appears after the last `Before` and which one
appears after `After`.

```{code-cell} python
error = 8.0

# Inspect the error before each adjustment.
while error > 2:
    print("Before:", error)
    error = error / 2

# Check the error after the loop stops.
print("After:", error)
```

Expected output

```text
Before: 8.0
Before: 4.0
After: 2.0
```

Before **each** pass, Python checks `error > 2`. The first two tests
succeed, so the loop displays `8.0` and `4.0`. After the second adjustment,
`2.0 > 2` is false. Python leaves the loop and runs the unindented `print`.

Start at `2.0`. The only output is `After: 2.0`. Change the comparison
to `>=` and keep the same start. Now `2.0 >= 2` allows one adjustment,
so the output is `Before: 2.0` followed by `After: 1.0`. Halving `error`
makes the next comparison false. Without that update, a loop
that starts above the threshold would keep printing the same error.

## Tracing loop state

### Initialize the count and the running maximum

The station needs the number of readings and the highest temperature for
a report. It has already reported 18°C. Three more readings arrive in
a tuple. The initial reading counts, so the first row of the trace starts
at 1. Since 18°C is the only reading so far, it is also the initial peak.

The loop uses **augmented assignment** to update a running value.
For these integers, `count += 1` means `count = count + 1`. Read the
old count, add one and assign the result back to `count`. Similarly,
`wait *= 2` doubles a numeric wait time.

```python
# Start the running maximum with a real temperature.
peak = 18
count = 1

# Update both values for every remaining reading.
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
only if the next reading exceeds the highest reading so far. Initializing
`peak` with a real reading also works on a freezing day. A peak starting
at `0` would stay there for readings of `-8` and `-3`, inventing a
temperature the station never recorded.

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

On the left, the first retry happens at minute 1. The next wait is two
minutes, so the second retry happens at minute 3. On the right, the very
first wait has already doubled. The third retry happens at minute 14
instead of minute 7. Checking only `wait` would miss the mistake because
both versions end with `wait = 8`.

:::{admonition} Browser experiment A · Change the order
:class: experiment

Predict the minute of the **fourth** retry. Run the cell, then swap
`minute += wait` and `wait *= 2` and run it again. Which order gives
a one-minute wait before the first retry? Set `attempts = 0` and
predict what the final `print` will show when the loop never runs.
:::

```{code-cell} python
:tags: [experiment]
minute = 0
wait = 1
attempts = 4

# Number the retries from 1 through the allowed number of attempts.
for retry in range(1, attempts + 1):
    # Track the elapsed time and the length of the next wait.
    minute += wait
    wait *= 2
    print("Retry", retry, "at minute", minute)

# Report the elapsed time even if there were no retries.
print("Elapsed:", minute)
```

Expected output

```text
Retry 1 at minute 1
Retry 2 at minute 3
Retry 3 at minute 7
Retry 4 at minute 15
Elapsed: 15
```

| Loop | Waits in minutes | Elapsed minutes |
|---|---|---|
| Original order | 1, 2, 4, 8 | 15 |
| Double `wait` before advancing `minute` | 2, 4, 8, 16 | 30 |
| Zero attempts | None | 0 |

The original loop counts retries from `1` to `attempts` by setting the
excluded stop to `attempts + 1`. With zero attempts the range is empty.
The final `print` still displays `Elapsed: 0` because line 1 initialized
`minute` before the loop.

Suppose another part of the program needs two numbers after the
retries finish. How many minutes have passed, and how long should
the station wait before trying again? Use {ref}`Lesson 2’s tuple return <l02-return-a-mean-and-a-label-together>`
to send both values back. Predict the pair for zero retries first.

```{code-cell} python
def retry_times(attempts: int) -> tuple[int, int]:
    # Start the clock at zero with a one-minute wait.
    minute = 0
    wait = 1

    # Add the current delay and prepare the next one.
    for retry in range(attempts):
        minute += wait
        wait *= 2

    # Give the caller the elapsed time and next wait together.
    return minute, wait


# Compare no retries with three retries.
print(retry_times(0))
print(retry_times(3))
```

Expected output

```text
(0, 1)
(7, 8)
```

`range(attempts)` works here because the function needs one pass per
retry and never displays the retry number. The `return` lines up with
`for`. After three passes, the waits of 1, 2 and 4 minutes total 7.
The **next** wait has doubled to 8.

**Move `return minute, wait` inside the loop.** Line it up with `wait *= 2`.
Predict the result of each call, then run the cell.

| Attempts | `return` after the loop | `return` inside the loop |
|---|---|---|
| 0 | `(0, 1)` · The starting values survive. | `None` · Python never reaches `return`. |
| 3 | `(7, 8)` · All three waits count. | `(1, 2)` · The function exits on the first pass. |

An update can even change which branch runs. Suppose `wait` starts at
`1`. An `if wait == 1:` branch doubles it to `2`. A separate `if wait == 2:`
could now double it again on the same pass. To choose just one action,
use {ref}`a single decision with elif <l02-independent-decisions-and-mutually-exclusive-branches>`.

<p class="l01-practice"><strong>Try P3.1</strong> · In <code>practice/lesson03.md</code>, trace a countdown one tick at a time.</p>

## Reading and filtering text

(l03-read-and-close)=
### Read the lines and close the file

The station saved its readings to `temps.txt`. You need to distinguish
a missed reading from a genuine 0°C before calculating a peak or a count.
Start by inspecting the five lines exactly as Python will read them.
Turn **Mark spaces** off. Lines 2 and 3 both look blank. Turn it back on to see the three spaces on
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

By default, `print()` adds one newline at the end of each call. Here
the keyword argument `end=""` lets each line supply its own line ending.

Check the indentation of the `for` loop. Will the file still be open
when the loop starts?

```{code-cell} python
# Read the lines into a list. Python closes the file on exit.
with open("temps.txt") as source:
    lines = source.readlines()

# Display the saved lines without adding extra line breaks.
for line in lines:
    print(line, end="")

# Start a new line even if the file ended without a newline.
print()
print(lines)
```

Last line of output · the list of strings

```text
[' 18 \n', '\n', '   \n', '0\n', '26']
```

`readlines()` reads the file. By the time the loop starts, the file is closed. The loop reads
from `lines`, so it can run again without reopening the file.

The file ends immediately after `26`. With `end=""`, the loop leaves
the cursor just after those digits. The empty `print()` moves the list
to a new line.

Replace `print(line, end="")` with `print(line)` and run the cell again.
Each of the first four strings already ends with a newline. Adding
another makes it look as if more readings were missing. Compare the
second and third strings in the list to see what the file actually
contains.

| To read the remaining text… | Use | Result for a file containing `"A\nB"` |
|---|---|---|
| As one string | `source.read()` | `"A\nB"` |
| As a list of lines | `source.readlines()` | `["A\n", "B"]` |

Each row assumes a freshly opened file. Either call advances the
file to the end.

### Blank lines and trailing newlines

Look at the list printed above. Each `\n` represents one newline character.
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
# Compare the truth of each string with an exact text match.
for word in ("true", "false", "True", "False"):
    print(word, bool(word), word == "true")

# Check the Boolean value itself for comparison.
print("Boolean False:", bool(False))
```

Expected output

```text
true True True
false True False
True True False
False True False
Boolean False: False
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
# Save each line, including any spaces and newline.
with open("temps.txt") as source:
    lines = source.readlines()

# Remove surrounding whitespace from each line.
for line in lines:
    text = line.strip()
    # Check the text before converting it to a number.
    if text:
        print(float(text))
```

Expected output

```text
18.0
0.0
26.0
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

Here the file has six lines. The list at the bottom of the cell stands
in for `readlines()` so you can edit the sample directly.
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
show_readings(lines)  # Trace which lines reach the conversion.
print("Back in caller")
```

Expected output

```text
Visit [18]
Reading 18.0
Visit []
Visit [0]
Reading 0.0
Visit [26]
Reading 26.0
Visit [END]
Processing complete
Back in caller
```

| Message | What happens next | Where execution resumes |
|---|---|---|
| `Visit [18]` | Line 9 prints `Reading 18.0`. | Line 2 gets the next item. |
| `Visit []` | Line 6 executes `continue`. | Line 2 gets the next item. |
| `Visit [0]` | Line 9 prints `Reading 0.0`. | Line 2 gets the next item. |
| `Visit [26]` | Line 9 prints `Reading 26.0`. | Line 2 gets the next item. |
| `Visit [END]` | Line 8 executes `break`. | Line 10 prints `Processing complete`. |

At `END`, the loop has visited five strings and converted three. The
`break` skips `"42"` and takes you to line 10, still inside the function.
After `Processing complete`, the caller prints `Back in caller` on line 15.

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
    # Advance the clock even on a maintenance minute.
    minute += 1
    if minute == 2:
        # Skip only this minute’s report.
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
# Read one line per pass while the file is open.
with open("temps.txt") as source:
    for line in source:
        text = line.strip()
        # Convert only lines that contain a value.
        if text:
            print(float(text))
```

Expected output

```text
18.0
0.0
26.0
```

For the five lines in `temps.txt`, both the loop over the saved list and
this streaming loop print `18.0`, `0.0` and `26.0`. What can you read
a second time?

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

You may want to read the first line separately, for example to check a
header. The regions example below shows where the loop starts after a
call to `next()`. Watch for the blank line. It still counts as an item.

**In VS Code, use an empty practice folder.** The first `with` block
creates `regions.txt`. Opening a file in `"w"` mode replaces its
contents. Which of these three lines will the `for` loop read first?

```text
east

west
```

```{code-cell} python
# Write two names separated by a blank line.
with open("regions.txt", "w") as output:
    output.write("east\n\nwest")

# Read one line directly, then loop over the same file.
with open("regions.txt") as source:
    print("First:", next(source).strip())
    for line in source:
        print(f"Next: [{line.strip()}]")
    # Check for another line using None as the default.
    print(next(source, None))
```

Expected output

```text
First: east
Next: []
Next: [west]
None
```

| Operation | Output | Position afterward |
|---|---|---|
| `next(source)` | `First: east` | At the blank line |
| First pass through the loop | `Next: []` | At `west` |
| Second pass through the loop | `Next: [west]` | End of file |
| `next(source, None)` | `None` | Still at the end |

The loop picks up where `next(source)` left off. At the end, the
iterator is **exhausted**. A second loop over `source` in the same
block would run zero times. A new `open()` starts at the beginning.

The signature `next(iterator[, default])` in `help(next)` shows that the
default is optional. Change the last line to `print(next(source))` and
run the cell again. With no lines left and no default, `next` raises
`StopIteration`.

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

A report should contain the current batch of readings once, even when
you rerun the script. Choose `"w"` for that report. Choose `"a"` for a
log that should retain earlier batches. Running this example twice with
`"w"` leaves three lines. Changing to `"a"` for a third run would add
the same readings again, leaving six.

Prepare the output lines before opening the destination in `"w"` mode.
That keeps the old report intact if preparing a line fails.
Start with an empty list `[]`. Each pass through the loop creates one
string and calls `report.append(...)` to add it to the end of the list.

```{code-cell} python
# Prepare one output line per temperature, including its newline.
report = []
for temp in (18, 0, 26):
    report.append(f"{temp} C\n")

# Write the strings in order, then let Python close the file.
with open("report.txt", "w") as output:
    output.writelines(report)

# Reopen the file to check the saved report.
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

**Why is there no `=` in the `report.append(...)` statement?** On the first pass,
`report.append("18 C\n")` adds a string to the list and returns `None`.
If you assigned the result back to `report`, the next pass would try to
call `append` on `None`. Compare that with `text = line.strip()` in the
reading example. There you need the assignment to keep the new string.

`write()` takes one string. `writelines()` writes the strings in order.
Neither adds a newline. Without `\n` the three results would appear on
one line as `18 C0 C26 C`.

### Write, close and reopen a file

The first `with` block writes two messages to `status.txt`. The
second opens the same file for reading. Follow the indentation to
find where each file closes.

```{code-cell} python
# Supply the line breaks when writing the messages.
with open("status.txt", "w") as output:
    output.write("started\n")
    output.write("finished\n")

# After the writer closes, reopen the file and collect its lines.
with open("status.txt") as source:
    lines = source.readlines()

# Display the list so the newline characters are visible.
print(lines)
```

Expected output

```text
['started\n', 'finished\n']
```

**Expected `status.txt` with the original code**

```text
started
finished
```

The writer closes before the reader opens. The two `write` calls would give the same
result as `output.writelines(["started\n", "finished\n"])`.

Remove the first `\n` and run the example again. The list now contains
only `'startedfinished\n'`. The two calls to `write` produced one line
because only the second call supplied a newline.

### Write converted values and return a count

Put the arithmetic in a small function that you can check without any
files. For example, `fahrenheit(0.0)` should give `32.0`. In the same
script, `convert_file` reads Celsius temperatures from a source file
(`src`) and writes Fahrenheit temperatures to a destination file (`dst`).
Predict two results separately. Which values will appear in `f.txt`?
What count will the function return?

<!-- sample: c.txt -->

Live Code supplies `c.txt`. The cell replaces `f.txt` each time it runs,
then reopens the file so you can check what was actually saved.

```{code-cell} python
def fahrenheit(c: float) -> float:
    # Convert a Celsius reading to degrees Fahrenheit.
    return c * 9 / 5 + 32


def convert_file(src: str, dst: str) -> int:
    # Read the source before opening any file for writing.
    with open(src) as source:
        lines = source.readlines()

    # Keep one converted line per nonblank reading.
    results = []
    for line in lines:
        text = line.strip()
        if text:
            value = fahrenheit(float(text))
            results.append(f"{value}\n")

    # Open the destination only after all conversions succeed.
    with open(dst, "w") as output:
        output.writelines(results)

    # Return the number of readings written.
    return len(results)


# Compare the returned count with the saved temperatures.
count = convert_file("c.txt", "f.txt")
print("Returned count:", count)
with open("f.txt") as source:
    print("Saved in f.txt:")
    print(source.read(), end="")
```

Expected output

```text
Returned count: 2
Saved in f.txt:
32.0
68.0
```

| File or result | Value |
|---|---|
| Input · `c.txt` | `"0\n\n20\n"` |
| Output · `f.txt` | `"32.0\n68.0\n"` |
| Returned count | `2` |

Trace the first line. `"0"` passes the nonempty text test. Conversion
gives `0.0`, so `fahrenheit` computes `0.0 * 9 / 5 + 32`, and the first
string added to `results` is `"32.0\n"`. The blank line adds nothing.
The last reading contributes `"68.0\n"`.

The destination file and the return value are separate results. The
file records each conversion. The caller gets `len(results)`, the
number actually written. Returning `len(lines)` would count blank
input lines too. For an empty source, the writer still creates an
empty file and the function returns zero.

<p class="l01-practice"><strong>Try P3.2</strong> · In <code>practice/lesson03.md</code>, skip blank notes and verify the rewritten file.</p>

## Parsing CSV records

(l03-commas-inside-quoted-fields)=
### Commas inside quoted fields

The station named *north, annex* reports 12.5°C. That’s two fields,
even though you’ll see two commas in the row. In a comma-separated
values (CSV) file, double quotes mark where the location starts and
ends. The outer single quotes in the Python examples enclose the whole
row. The string method `row.split(",")` splits the text at every
comma and returns a list. It treats quotation marks as ordinary
characters.

Use `import csv` to load Python’s CSV module. Its `reader` function
recognizes quoted fields. In `reader = csv.reader([row])`, `[row]`
is a list containing one line of text. The function returns an
iterator, so `next(reader)` gives you the first parsed record.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Split at every comma
:class-card: comparison-card

```python
row = '"north, annex",12.5'
# Split at each comma and inspect the resulting fields.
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
# Let the CSV reader interpret the quotation marks.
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

The `newline=""` argument lets the CSV reader handle line endings.
Here `readlines()` saves the three lines so we can parse them after
the file closes. For a single pass over a large CSV, use
`reader = csv.reader(source)` and keep both `next(reader)` and the loop
inside the `with` block. That way the reader can request each line
as it needs it.

Run the cell directly in {ref}`Live Code <browser-live>`, or download
`stations.csv` and run your script from the same folder in VS Code.

```{code-cell} python
import csv

# Let the CSV parser handle line endings.
with open("stations.csv", newline="") as source:
    lines = source.readlines()

# Read the column names separately from the measurements.
reader = csv.reader(lines)
header = next(reader)

# Unpack each data row and convert the temperature to a number.
for location, text in reader:
    print(location, float(text))
```

Expected output

```text
north, annex 12.5
south 9.0
```

Only lines 2 and 3 reach the loop. The first location still contains
its comma. The reader treats the header like any other row, so the
program needs to consume it before the first conversion.

<figure class="lesson-flow">
<figcaption>Follow the first two rows</figcaption>
<ol>
<li><strong>Take the header</strong><span><code>next(reader)</code> consumes the names. Otherwise the first conversion would try <code>float("celsius")</code>.</span></li>
<li><strong>Unpack the next row</strong><span><code>location</code> gets <code>"north, annex"</code> and <code>text</code> gets <code>"12.5"</code>.</span></li>
<li><strong>Convert one field</strong><span><code>float(text)</code> produces the number <code>12.5</code>. The comma stays in the location.</span></li>
</ol>
</figure>

**What if there is no header?** A CSV reader has no special rule for a
header. If the first row contains `"north, annex",12.5`, assigning it to
`header` silently leaves only `south` for the loop. For a file without
column names, start the loop immediately. If a header is required, compare
the first row with `["location", "celsius"]` before processing the rest.
`next(reader, None)` handles an empty file by returning `None`. It cannot
tell whether a nonempty row contains names or measurements.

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

# Model the CSV file with one string per line.
lines = [
    "location,celsius\n",
    '"north, annex",12.5\n',
    "south,9.0\n",
]

# Read the header separately so the loop starts with the data.
reader = csv.reader(lines)
header = next(reader)

# Compare each field’s original type with its numeric conversion.
for location, text in reader:
    print(location, text, type(text), "->", float(text))
```

Expected output

```text
north, annex 12.5 <class 'str'> -> 12.5
south 9.0 <class 'str'> -> 9.0
```

The digits look the same on both sides of the arrow. Only the value on
the right is ready for arithmetic. Compare the first
data row after each edit.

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

# Skip the header so only data rows reach the conversion.
reader = csv.reader(lines)
next(reader)

# Read the length in meters and report it in centimeters.
for code, length_text in reader:
    length = float(length_text)
    print(code, length * 100)
```

Expected output

```text
part, A 250.0
```

The original 2.5 meters give 250 centimeters. Change `2.5` to `0.75` and the length
becomes `75.0` centimeters. Multiplying `length_text` by 100 would
repeat the string 100 times. Converting it first gives a numeric product.

[Python · CSV readers](https://docs.python.org/3.11/library/csv.html#csv.reader)

## Troubleshooting

A function returns `3` for three readings, but the output file
contains only the last one. Inspect where the writer opens before
changing the calculation.

| Symptom | Likely cause | How to check |
|---|---|---|
| Only the last line appears. | Opening in `"w"` mode on every pass erases earlier output. | Trace two readings. Count how often the destination opens. |
| Only the first line appears. | A `return` ends the call inside the loop. | Check its indentation and trace whether a second reading is processed. |
| A blank line causes `ValueError`. | Whitespace reaches `float`. | Inspect `repr(line.strip())` before conversion. A blank becomes `''`. |
| Readings of 0°C disappear. | A condition tests the converted number. | Compare `bool("0")` with `bool(0.0)`. Check which value the condition uses. |
| A `while` loop never stops. | `continue` skips an update. | Trace the counter across two passes through that branch. |
| `FileNotFoundError` for a sample | The filename or working folder differs. | In Live Code, compare the name with the preview. In VS Code, download the sample and run from its folder. |
| The wrong file changes. | A relative path points to another copy. | Resolve both paths from the working directory before writing again. |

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

`line.partition("=")` splits at the **first** equals sign. It always
returns three strings in order — the text before the match, the separator
itself and the text after it. If there is no match, the first part
holds the entire line and the last two are empty. The quotes in each printed group let you
see an empty string as `''`.

```{code-cell} python
# Compare a missing separator with an empty value.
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
the separator is present. To accept `mode=` but reject both `mode` and
`=auto`, check for a nonempty name and a nonempty separator. The value
can stay empty.

</details>

[Python · str.partition](https://docs.python.org/3.11/library/stdtypes.html#str.partition)

</details>
