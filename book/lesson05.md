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

# Lesson 5 · Iteration and data-processing patterns

:::{admonition} Lesson objectives
:class: learning-objectives

1. Apply common iteration patterns including filtering, transforming, counting, searching, and aggregating.
2. Use `enumerate`, `zip`, and comprehensions where they improve clarity.
3. Compare loop-based and array-oriented implementations of a data-processing task.
4. Refactor unnecessarily complex or repetitive loops into clearer implementations.
5. Evaluate alternative implementations for correctness, readability, and suitability.
:::

## Vocabulary and built-ins

Suppose a sensor reports the readings `[4, 9, 6]` in order. If you need
the number of readings above 5, the answer is `2`. If you need the
readings themselves, the answer is `[9, 6]`. Decide what one item
contributes to your answer before choosing a loop.

| Term | What the operation keeps | Example |
|---|---|---|
| **Filter** | Items that meet a condition | Readings above 5 give `[9, 6]`. |
| **Transform** | A new value for each item | Adding 10 gives `[14, 19, 16]`. |
| **Count** | How many items meet a condition | Two readings exceed 5. |
| **Aggregate** | A summary of many values | The total of all three readings is `19`. |
| **Search** | A match or its position | The first 9 is at index `1`. |
| **State** | Information needed on the next iteration | When you reach 6, the previous reading was 9. |
| **Accumulator** | A variable that holds a running result | A running total goes from `0` to `4` to `13` to `19`. |

### Keywords and built-in functions

| Syntax | What it does |
|---|---|
| `for value in readings:` | Assign the next reading to `value`. |
| `for i, value in enumerate(readings):` | Unpack each index and its reading. |
| `for a, b in zip(left, right):` | Pair values from corresponding positions. |
| `[x for x in readings if x > 5]` | Build a list of readings above 5. |
| `continue` | Skip the rest of this pass and try the next item or condition test. |
| `break` | Exit the innermost loop and skip its `else` clause. |
| `else:` aligned with `for` or `while` | Run this block once when the loop finishes normally, even after zero passes. |

`enumerate` and `zip` supply their results as the loop asks for them.
The commas in the loop header **unpack** each pair into two names.
The bracketed expression is a **list comprehension**. It builds the
whole result list.

Use {ref}`Live Code <browser-live>` to try the examples. For practice,
open **HW2** in VS Code and edit `practice/lesson05.py`. Use the
environment with {ref}`NumPy from Lesson 4 <setup-04>`.

## Loop variables and list items

### Getting the index and the value

The list below contains `"stable"` twice. A loop over the labels alone
would give you the same value on the first and last passes. Use
`enumerate` to keep each label paired with its position.

```python
labels = ["stable", "drift", "stable"]
for index, label in enumerate(labels):
    print(index, label)
```

On the first pass `enumerate` supplies `(0, "stable")`. Python assigns
`0` to `index` and `"stable"` to `label`. The other pairs are
`(1, "drift")` and `(2, "stable")`. You can use the label directly for
a comparison and the index to locate its position in the original list.

### Reassigning a name and replacing a list item

In the diagram, `readings` and `alias` refer to one list. On the
first pass, the loop assigns `4` to `reading`. Adding 10 produces a new
integer, `14`. The target on the left of `=` determines where Python
stores the result.

<div class="object-visual" role="group" aria-label="Two names refer to one list; the loop variable refers to an element. Rebinding the loop variable does not replace a list slot.">
  <div class="object-labels"><code>readings</code><span>↘</span><code>alias</code><span>↗</span></div>
  <div class="object-list"><span class="visual-caption">one list object</span><div class="slots"><span><small>index 0</small><b>4</b></span><span><small>index 1</small><b>9</b></span><span><small>index 2</small><b>6</b></span></div></div>
  <div class="object-binding"><code>reading</code><span>binds to the current integer</span><strong>4 → 14</strong><span>rebinding this name leaves index 0 alone</span></div>
</div>

:::{admonition} Browser experiment A · Trace the two assignments
:class: experiment

Predict the values printed for both names and the result of
`alias is readings`. Run with `replace_slots = False`, then change
it to `True` and run again.
:::

```{code-cell} python
:tags: [experiment]
readings = [4, 9, 6]
alias = readings
replace_slots = False

for index, reading in enumerate(readings):
    reading = reading + 10
    if replace_slots:
        readings[index] = reading

print("readings:", readings)
print("alias:", alias, "same list:", alias is readings)
```

| After the first pass | `reading` | `readings[0]` | `alias[0]` |
|---|---:|---:|---:|
| `replace_slots = False` | 14 | 4 | 4 |
| `replace_slots = True` | 14 | 14 | 14 |

Line 6 assigns the new integer to `reading`. The next pass assigns
another item from the list to that same name. Only line 8 writes
the result back to the list. With `replace_slots = False`, both
`readings` and `alias` still show `[4, 9, 6]` at the end of the loop.
With `replace_slots = True`, both show `[14, 19, 16]`.
The identity test `is` gives `True` in both runs because the two names
still refer to the same list.

Keep the flag on. Change line 2 to `alias = readings.copy()`. Now
`alias` keeps `[4, 9, 6]` and the identity test gives `False`.
The copy has its own slots. If each slot held a list, a shallow copy
would still share those inner lists, as in [Lesson 4](lesson04.ipynb).

## Filtering and transforming

### Read a comprehension in execution order

A report keeps readings of at least 10, then subtracts 2 from each
reading it keeps. Follow the input `10` through both versions. Pay
attention to when each version tests the value.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Explicit loop
:class-card: comparison-card

```python
readings = [14, 3, 10, 8]
adjusted = []
for reading in readings:
    if reading >= 10:
        adjusted.append(reading - 2)
```
:::
:::{grid-item-card} List comprehension
:class-card: comparison-card

```python
readings = [14, 3, 10, 8]
adjusted = [
    reading - 2
    for reading in readings
    if reading >= 10
]
```
:::
::::

<div class="syntax-strip" role="group" aria-label="Parts of a list comprehension">
<code>[<span class="syntax-result">reading - 2</span> <span class="syntax-iterate">for reading in readings</span> <span class="syntax-select">if reading &gt;= 10</span>]</code>
<div class="syntax-key"><span class="syntax-result">result expression</span><span class="syntax-iterate">source and binding</span><span class="syntax-select">selection rule</span></div>
</div>

Read the `for` clause first. For each item, evaluate the `if` condition.
Only when it succeeds does Python evaluate the expression at the front.

| Original reading | Passes `reading >= 10` | Result so far |
|---|---|---|
| 14 | Yes | `[12]` |
| 3 | No | `[12]` |
| 10 | Yes | `[12, 8]` |
| 8 | No | `[12, 8]` |

### Applying the threshold before or after adjustment

Predict both printed lists. Check whether building `adjusted` changes
the values in `readings`.

```{code-cell} python
readings = [14, 3, 10, 8]
adjusted = [reading - 2 for reading in readings if reading >= 10]

print(adjusted)
print(readings)
```

The original version prints these two lines.

```text
[12, 8]
[14, 3, 10, 8]
```

The input list stays intact because the comprehension builds a
new list. The 8 in the result comes from the original 10, which
passed the threshold before subtraction. The original 8 failed.

Change only the condition to `if reading - 2 >= 10`. Now the test
applies to the adjusted reading. The input 10 gives 8, which falls
below 10. Only the input 14 qualifies, so the answer becomes `[12]`.

A comprehension works well for one selection rule and one calculation.
An explicit loop gives each step its own line when you need intermediate
results, an early exit or state that changes between items.

[Python tutorial · List comprehensions](https://docs.python.org/3.11/tutorial/datastructures.html#list-comprehensions)

## Counting and searching

### Counting items and adding values

Initialize `sample_count` and `total_reading` to zero before the loop.
Inside the loop, compare these updates.

```python
sample_count += 1         # one more record
total_reading += reading  # this record's contribution
```

For `[4, 9, 6]` the count grows by one each time, reaching 3. The total
grows by the value of each reading, reaching 19. To summarize only
the readings above 5, put **both** updates under the same condition.
The qualifying readings are 9 and 6. Their sum is 15 and their count
is 2, so their mean is `15 / 2`, or 7.5. Dividing by 3 would include
a reading in the count that you excluded from the total. If no readings
qualify, handle that case before dividing by the count.

Zero works as a starting sum. It can fail as a starting maximum.
For `[-4, -9, -6]` the greatest reading is −4. A maximum that starts at
zero would keep zero, a value the sensor never reported. When the input
is guaranteed nonempty, start with an actual reading. Otherwise, first
decide what the function should return for an empty input.

### Position and occurrence number

A station log shows three events. Before running the cell, identify the
**index** and **occurrence number** of the final `"stable"`.

```{code-cell} python
labels = ["stable", "drift", "stable"]

for index, label in enumerate(labels):
    print(index, label)
```

```text
0 stable
1 drift
2 stable
```

That last label is at index 2 and is also the second occurrence.
The two numbers happen to agree. Insert another `"drift"` at the front
of the list and rerun. The final `"stable"` moves to index 3 but is still
the second occurrence.

Try `enumerate(labels, start=1)`. This numbers the printed rows from 1.
It leaves the list unchanged. To use a number as a Python list index,
keep the default start of 0.

[Python · enumerate](https://docs.python.org/3.11/library/functions.html#enumerate)

(l05-loop-else)=
## How a loop ends

### Reporting a failed search once

A station reports the **first reading above 25**. The program should
print `No match` only after checking every reading. With `[18, 29]`,
18 fails the test, but the search can still succeed on the next pass.
Compare how each version records success.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} With a Boolean flag
:class-card: comparison-card

```python
readings = [18, 29]
found = False
for value in readings:
    if value > 25:
        print("High:", value)
        found = True
        break
if not found:
    print("No match")
```
:::
:::{grid-item-card} With an else on the loop
:class-card: comparison-card

```python
readings = [18, 29]
for value in readings:
    if value > 25:
        print("High:", value)
        break
else:
    print("No match")
```
:::
::::

Both versions print only `High: 29`. On the left, `found = True`
records success and prevents the message after the loop. On the
right, `break` skips the loop's `else` even on the last item.

The **indentation** of `else` determines when the message appears.
Aligned with `if`, the `else` would report a failure for 18 before
checking 29. Aligned with `for`, it runs once when the loop runs out
of items without finding a match.

### Skipping missing readings during a search

The station now uses `None` for a missing reading. Trace which values
in `[None, 25, 29, 31]` reach the comparison on line 5 and predict the
two lines of output.

```{code-cell} python
readings = [None, 25, 29, 31]
for value in readings:
    if value is None:
        continue
    if value > 25:
        print("High:", value)
        break
else:
    print("No match")
print("Search complete")
```

On the first pass, `continue` skips the comparison with `None`,
which would raise `TypeError`. On the second pass, 25 equals the limit
and fails the strict `>` test. On the third pass, the program prints
`High: 29`. The `break` jumps to line 10, which prints `Search complete`.
Python never reaches 31.

| Try these readings | How the loop ends | Runs the loop's `else` |
|---|---|---|
| `[25, 29]` | The last reading triggers `break`. | No |
| `[25, None]` | The last `continue` requests another item and there are none left. | Yes |
| `[]` | There is no first item. | Yes |

An empty log, a log of missing readings and a log of valid readings
all at or below 25 produce the same message, `No match`. To distinguish
no observations from no high readings, count valid readings as you
search. A count of zero means there was no measurement to compare.

Inside a function, `return` ends the entire call. Use it when the caller
can have the result immediately. Use `break` when the function still has
work to do after the loop. Revisit {ref}`skipping a record and stopping a loop <l03-loop-control>`.

<p class="l01-practice"><strong>Try P5.1</strong> in <code>practice/lesson05.md</code> to distinguish finding a second match from exhausting the list.</p>

### One last attempt and the retry limit

A station has three attempts to connect. The variable `succeeds_on`
sets the number of the first successful attempt. Both a connection
on attempt 3 and three failed attempts leave `attempts` equal to 3.
Run with `succeeds_on = 3`, then set it to 4. Compare the message
printed in each case. Finally, set `limit = 0` to skip every attempt.

```{code-cell} python
limit = 3
succeeds_on = 3
attempts = 0
while attempts < limit:
    attempts += 1
    if attempts == succeeds_on:
        print("Connected")
        break
else:
    print("No connection")
print("Attempts:", attempts)
```

| Settings | How the loop ends | First line printed | Final line printed |
|---|---|---|---|
| `limit = 3`, `succeeds_on = 3` | Attempt 3 succeeds and `break` skips the `else`. | `Connected` | `Attempts: 3` |
| `limit = 3`, `succeeds_on = 4` | After three failures the condition `3 < 3` is false. | `No connection` | `Attempts: 3` |
| `limit = 0` | The initial condition `0 < 0` is false. The body never runs. | `No connection` | `Attempts: 0` |

For either kind of loop, **the reason the loop stops determines
whether its `else` runs**. Exhausting the items or reaching a false
condition runs the `else`, even after zero passes. A `break`, a
`return` from the function or an exception that leaves the loop
bypasses it. A `continue` starts the next step of the loop, so the
eventual stopping condition still matters.

[Python tutorial · Loop control and loop else](https://docs.python.org/3.11/tutorial/controlflow.html#break-and-continue-statements-and-else-clauses-on-loops)

## State across iterations

### Compare first, then update

A report asks when the station **became ready**. To detect a change,
compare each new status with the one immediately before it. Two
consecutive `"ready"` entries describe one continuous period of
readiness.

:::{admonition} Browser experiment B · Preserve the previous status
:class: experiment

Predict the first two lines of output. Run the cell, then move
`previous = status` above the `print` inside the loop. Compare the
second line across runs, then restore the original order.
:::

```{code-cell} python
statuses = ["idle", "ready", "ready", "idle"]
previous = None

for status in statuses:
    print("previous:", previous, "current:", status)
    previous = status
```

Each row below shows the values when line 5 runs in the original program.

| Pass | `previous` | `status` | Observation |
|---|---|---|---|
| 1 | `None` | `"idle"` | No earlier status to compare |
| 2 | `"idle"` | `"ready"` | Became ready |
| 3 | `"ready"` | `"ready"` | Stayed ready |
| 4 | `"ready"` | `"idle"` | Left the ready state |

At the start of each pass, `previous` must still hold the prior status.
In the original loop, the second line pairs `"idle"` with `"ready"`.
Moving the assignment above the print pairs `"ready"` with itself
because the assignment has already overwritten `"idle"`. That change
makes the second and third passes look identical.

If a log starts with `"ready"`, the first entry tells you the station's
status but gives no evidence of when it changed. To identify a change
during this log, look for an earlier recorded status followed by a
different one.

### Current and best values

When a loop tracks several results, give each variable a precise
meaning **after processing one item**. Use that meaning to decide
when each variable should change.

| State | Meaning after processing an item | Typical update |
|---|---|---|
| Count | Number of qualifying items seen | Increase by one when the rule matches |
| Total | Combined contribution of processed items | Add the current contribution |
| Previous | Item immediately before the next iteration | Replace after using the old value |
| Current run | Length of the uninterrupted run ending here | Grow or reset when its condition changes |
| Best so far | Greatest candidate seen through this item | Keep the greater of the old best and the new candidate |

A sensor counts consecutive readings above a threshold. A reading at
or below that threshold resets the current length to zero. After each
reading, compare the new length with the previous best.

| Reading number | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|---:|
| Current length | 1 | 2 | 0 | 1 | 2 | 3 |
| Best length | 1 | 2 | 2 | 2 | 2 | 3 |

At reading 3 the current run ends, but the earlier run of length 2 still
matters. At reading 6 the current run sets a new record. If you wait for
a break in the run before checking the best length, the report can miss
the final record. Cover both a reset and a run that reaches the end when
you test a loop.

<p class="l01-practice"><strong>Try P5.2</strong> in <code>practice/lesson05.md</code> to distinguish a change across a threshold from a reading that stays high.</p>

## Pairing records

### Pairing values with a shared index or with `zip`

Let `names = ["north", "south"]` and `readings = [12, 9]`. The values
at index 0 describe one station. The values at index 1 describe the
other. Both loops rely on this shared ordering.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Repeated indexing
:class-card: comparison-card

```python
for index in range(len(names)):
    print(
        names[index],
        readings[index]
    )
```
:::
:::{grid-item-card} Paired iteration
:class-card: comparison-card

```python
for name, reading in zip(
    names, readings
):
    print(name, reading)
```
:::
::::

Both versions print `north 12` and `south 9`. The first loop uses
two indexed lookups per pass, one for each list. In the second loop,
`zip` supplies the pairs `("north", 12)` and `("south", 9)`. The loop
header unpacks each pair, so the body can use both values directly.

If the position also belongs in the report, combine the tools with
`for index, (name, reading) in enumerate(zip(names, readings)):`.
The outer pair holds an index and a second pair. The inner pair holds
the station name and its reading.

### Detecting missing or misordered partners

The next report converts the duration of each activity from minutes
to seconds. Predict which duration belongs to `"sample"`.

```{code-cell} python
activities = ["warmup", "sample"]
minutes = [2, 5]

for activity, duration in zip(activities, minutes):
    print(activity, duration * 60)
```

```text
warmup 120
sample 300
```

Both `"sample"` and 5 occupy index 1. The second pass converts
5 minutes to `5 * 60`, or 300 seconds.

Change `minutes` to `[2]`. The second line disappears because `zip`
stops as soon as one input ends. The indexed loop above would raise
`IndexError` if its second list ran out first.

If each activity must have a duration, try
`zip(activities, minutes, strict=True)` with the shortened list.
The loop prints the first pair, then raises `ValueError` when it
discovers the mismatch. Set `minutes` to `[5, 2]`. Even with
`strict=True`, the loop now prints `warmup 300` and `sample 120`.
Checking the lengths cannot detect that the durations have traded
places.

[Python · zip](https://docs.python.org/3.11/library/functions.html#zip)

## Lists and NumPy arrays

### Repetition and scaling

A Python list and a one-dimensional NumPy array can display the same
numbers. The type determines what `*` does. Predict the length of each
result for three input values.

:::{admonition} Browser experiment C · Compare operations
:class: experiment

Run the cell and compare values and types. Replace `-2` with `0`
and check the middle value of the mask. Restore `-2`, then multiply
both the list and the array by 3 on lines 5 and 6. Compare the lengths
of the two results.
:::

```{code-cell} python
import numpy as np

values = [3, -2, 5]
array = np.array(values)
print("list * 2:", values * 2)
print("array * 2:", array * 2)
print("array > 0:", array > 0)
print("result types:", type(values * 2).__name__, type(array * 2).__name__)
```

| Expression | Original result | Type |
|---|---|---|
| `values * 2` | `[3, -2, 5, 3, -2, 5]` | `list` |
| `array * 2` | `[6, -4, 10]` | `ndarray` of integers |
| `array > 0` | `[True, False, True]` | `ndarray` of Booleans |

List multiplication repeats the sequence. NumPy multiplies each
element and keeps the shape. The comparison also produces one
Boolean per element.

- Replacing −2 with zero leaves the middle flag `False` because zero
  fails `0 > 0`. With zero still in the array, `array >= 0` gives three
  `True` values.
- With the original data and a multiplier of 3, the list contains
  three copies of the original three values, for a length of 9.
  The array contains just three values, `[9, -6, 15]`. The printed
  labels still say `* 2` unless you edit the quoted text too.

### Comparing two implementations

A program already uses Python lists. You want to compare its results
with a version that uses arrays. Predict what changing the array results
to lists will do to their lengths.

```{code-cell} python
import numpy as np

values = [3, -2, 5]
array = np.array(values)

print(values * 2)
print((array * 2).tolist())
print((array > 0).tolist())
```

```text
[3, -2, 5, 3, -2, 5]
[6, -4, 10]
[True, False, True]
```

`.tolist()` converts the array values into a Python list. It preserves
the three positions. Conversion takes place **after** the calculation,
so it cannot make scaling and repetition equivalent.

Replace `print(values * 2)` with `print([x * 2 for x in values])`.
Now the first two lines agree. In the list version, `x` is a number,
so multiplication scales one value at a time. Compare the original
result types as well as their contents when the caller expects a
particular type.

[NumPy · Basic operations](https://numpy.org/doc/2.4/user/quickstart.html#basic-operations)
· [NumPy · Converting an array to a list](https://numpy.org/doc/2.4/reference/generated/numpy.ndarray.tolist.html)

<p class="l01-practice"><strong>Try P5.3</strong> in <code>practice/lesson05.md</code> to compare a loop and an array calculation on paired measurements.</p>

## Troubleshooting

| Symptom | What to inspect |
|---|---|
| The loop runs but the list looks unchanged. | Check whether you reassigned the loop variable or actually replaced a list item. |
| A search stops after one item. | Trace a case where the first match comes late. Check whether the no-match return runs inside the loop. |
| A search prints a failure before it finds a match. | Check that the `else` lines up with the loop. Try a match on the last item. |
| A history ends at the first event of interest. | A first-match search can stop early. A complete history needs a full pass, so check where the loop exits. |
| Every comparison sees two identical values. | Pause before the comparison. Check whether the assignment to `previous` runs before you use the old value. |
| The last result is missing. | Try a single item and an uninterrupted final run. Check when you record the result. |
| A paired report has fewer rows than expected. | Compare lengths and confirm the ordering of the records before using `zip`. |
| Two results look alike but the checker disagrees. | Inspect the type of each result and, for arrays, its shape and element type. |

When refactoring, try the same inputs on both versions. Include an
empty collection if the contract allows one, a value exactly at the
boundary and a match in the last position. Check that the input stays
unchanged if the caller needs to reuse it. Choose the version whose
updates and result you can explain most easily.

## Assignments and submission

Run the checks from the **HW2 root** after saving your files.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson05.md` and `practice/lesson05.py` | `python check.py --practice 5` |
| Graded homework | `lesson05.md` and `lesson05.py` | `python check.py --lesson 5` |

Record assistance in `DOCUMENTATION.md`. Review, commit and push your
changes. **HW2 is due before class at Lesson 9.**

**Next lesson** · [Function design, decomposition and recursion](lesson06.ipynb).
Keep using HW2. **Check 2 is at Lesson 7.**
