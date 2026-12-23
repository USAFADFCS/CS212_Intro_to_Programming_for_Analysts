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

| Term | Meaning | Example with `[4, 9, 6]` |
|---|---|---|
| **Filter** | Items that meet a condition | Readings above 5 give `[9, 6]`. |
| **Transform** | A new value for each item | Adding 10 gives `[14, 19, 16]`. |
| **Count** | How many items meet a condition | Two readings exceed 5. |
| **Aggregate** | A summary of many values | The total of all three readings is `19`. |
| **Search** | A match or its position | The first 9 is at index `1`. |
| **State** | Information needed on the next iteration | When you reach 6, the previous reading was 9. |
| **Boolean mask** | One `True` or `False` for each position | Checking which readings exceed 5 gives `[False, True, True]`. |
| **Accumulator** | A variable that holds a running result | A running total goes from `0` to `4` to `13` to `19`. |

### Keywords and built-in functions

| Syntax | What it does |
|---|---|
| `for value in readings:` | Assign the next reading to `value`. |
| `for i, value in enumerate(readings):` | Unpack each index and its reading. |
| `for a, b in zip(left, right):` | Pair values from corresponding positions. |
| `[x for x in readings if x > 5]` | Build a list of readings above 5. |
| `value is None` | Check specifically for a missing value. A recorded zero fails this test. |
| `sum(readings)` | Add all the numbers. An empty list gives `0`. |
| `abs(change)` | Find the size of a change regardless of its sign. |
| `continue` | Skip the rest of this pass and try the next item or condition test. |
| `break` | Exit the innermost loop and skip its `else` clause. |
| `else:` aligned with `for` or `while` | Run this block once when a `for` loop runs out of items or a `while` condition becomes false, even if the body ran zero times. A `break` exits the loop early and skips this block. |

`enumerate` and `zip` supply their results as the loop asks for them.
The commas in the loop header **unpack** each pair into two names.
The bracketed expression is a **list comprehension**. It builds the
whole result list.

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

After `alias = readings`, **two names refer to one list**. You can
look up its first item as either `readings[0]` or `alias[0]`. Both lookups
give `4`. Each pass of the loop starts by assigning the current item to a third name, `reading`.

The two runs below start with the same values. On the first pass,
`reading = reading + 10` makes `reading` refer to `14`. The list still
contains `4` at index 0. The run on the right takes one more step.
It writes `14` into the list at that index.

<div class="l04-map pass-demo" data-pass-demo role="group" aria-label="Compare two runs of the loop at the end of each pass">
<div class="l04-operation"><code>readings = [4, 9, 6]
alias = readings</code></div>
<div class="l04-controls" hidden>
<div role="group" aria-label="Show the end of a loop pass"><span>Show</span><button type="button" aria-pressed="true">Pass 1</button><button type="button" aria-pressed="false">Pass 2</button><button type="button" aria-pressed="false">Pass 3</button></div>
</div>
<div class="pass-step"><code>index = 0</code><code>reading = 4 + 10</code><b>reading now holds 14</b></div>
<div class="pass-pair">
<div><strong>Reassign the loop variable</strong><code>reading = reading + 10</code><span>List shared by <code>readings</code> and <code>alias</code></span><div class="pass-values"><b class="selected">4</b><b>9</b><b>6</b></div></div>
<div><strong>Also replace the list item</strong><code>reading = reading + 10
readings[index] = reading</code><span>List shared by <code>readings</code> and <code>alias</code></span><div class="pass-values"><b class="selected">14</b><b>9</b><b>6</b></div></div>
</div>
<div role="status" aria-atomic="true">At index 0, both names still show 4 in the first run. In the second run both show 14.</div>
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

**Line 6 reassigns `reading`.** The next pass replaces that name with
the next item. **Line 8 saves the result** by writing it into the list.

| Setup | Final `readings` | Final `alias` | `alias is readings` |
|---|---|---|---|
| Flag off | `[4, 9, 6]` | `[4, 9, 6]` | `True` |
| Flag on | `[14, 19, 16]` | `[14, 19, 16]` | `True` |
| Flag on, copy on line 2 | `[14, 19, 16]` | `[4, 9, 6]` | `False` |

Try the third row by changing line 2 to `alias = readings.copy()`.
The first two runs have two names for one list. The copy has its own
slots. If each slot held a list, the inner lists would still be shared,
as in {ref}`Lesson 4 on shallow copies <l04-which-objects-does-a-copy-share>`.

## Filtering and transforming

### Transforming text without losing the original

A display uses capital letters for station names. An index uses
lowercase letters. The two versions can come from the same string.

```{code-cell} python
station = "Pine Ridge"
display = station.upper()
index_key = station.lower()
print(station, display, index_key, sep=" / ")
```

The output is `Pine Ridge / PINE RIDGE / pine ridge`. The keyword
argument `sep` puts `" / "` between values. Each method returns a string
and leaves `station` unchanged. Try `"Pine  Ridge"` with two spaces.
Changing case preserves both.

**Which spaces survive?** Set `station = "  Pine  Ridge  "`. There are
two spaces before, between and after the words. Recall
{ref}`Lesson 3 on removing whitespace <l03-remove-whitespace-or-just-the-newline>`.

- `station.strip()` trims the ends and keeps both spaces between words.
- `station.lower()` changes the letters and keeps **all** the spaces.
  Run `print(repr(station.lower()))` to see the spaces inside the quotes.

(l05-read-a-comprehension-in-execution-order)=
### Read a comprehension in execution order

A report keeps readings of at least 10, then subtracts 2 from each
reading it keeps. Follow the input `10` through both versions. Pay
attention to when each version tests the value.

A **list comprehension** builds a new list by spelling out what to
produce for each item. Read the `for` clause first to find the next
item, then check the trailing `if`. When the condition is true, Python
evaluates the expression at the front and adds its value to the list.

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

The comprehension creates a new list. The input stays intact.
**Where does the 8 in the result come from?** Follow the input 10
through both conditions. The original 8 fails both.

| Condition to try | What happens to 10? | Result |
|---|---|---|
| `if reading >= 10` | 10 passes, then subtracting 2 gives 8. | `[12, 8]` |
| `if reading - 2 >= 10` | The adjusted value 8 fails. Only 14 qualifies. | `[12]` |

A comprehension works well for one selection rule and one calculation.
An explicit loop gives each step its own line when you need intermediate
results, an early exit or state that changes between items.

### Choosing a value or dropping an item

A trailing `if` decides **whether to keep an item**. An
{ref}`inline if/else <l04-conditional>` in the result expression
decides **which value to produce**. Compare the lengths of the two
lists for the same three readings.

```{code-cell} python
readings = [4, 9, 6]
high = [x for x in readings if x > 5]
labels = ["high" if x > 5 else "low" for x in readings]
print(high)
print(labels)
```

| Input | `4` | `9` | `6` | Result |
|---|---|---|---|---|
| Filter | Skip | Keep | Keep | `[9, 6]` |
| Choose a label | `"low"` | `"high"` | `"high"` | `["low", "high", "high"]` |

Change `5` to `9` in both tests. Nothing is greater than 9, so
`high` is empty. The second comprehension still produces three
labels, all `"low"`.

[Python tutorial · List comprehensions](https://docs.python.org/3.11/tutorial/datastructures.html#list-comprehensions)

## Counting and searching

(l05-counting-items-and-adding-values)=
### Counting items and adding values

Initialize `sample_count` and `total_reading` to zero before the loop.
Inside the loop, compare these updates.

```python
sample_count += 1         # one more record
total_reading += reading  # this record's contribution
```

<figure class="lesson-flow">
<figcaption>To average readings above 5, count exactly what you add</figcaption>
<ol>
<li><strong>All readings</strong><span><code>[4, 9, 6]</code> has count 3 and total 19.</span></li>
<li><strong>Apply one rule</strong><span>Only 9 and 6 pass. Put both updates under the same condition.</span></li>
<li><strong>Divide</strong><span>Use their sum and count. <code>15 / 2</code> gives a mean of <code>7.5</code>.</span></li>
</ol>
</figure>

Dividing by 3 counts a reading you excluded from the total.
**If none qualify**, handle that case before dividing.

**Choose a starting value for the operation.**

- **Sum** · Start at zero.
- **Maximum** · Start with an actual reading when the input is nonempty.
  For `[-4, -9, -6]`, starting at zero would keep a value the sensor never
  reported. The greatest reading is −4. Decide separately what an empty
  input should return.

### Summarizing an existing list

A loop can update a total as readings arrive. When the complete
list is available, these built-ins can summarize it directly.

| Expression | `values = [4, 9, 6]` | `values = []` |
|---|---|---|
| `len(values)` | `3` | `0` |
| `sum(values)` | `19` | `0` |
| `min(values)` | `4` | Raises `ValueError` |
| `max(values)` | `9` | Raises `ValueError` |

`max(4, 9)` compares two arguments. `max(values)` compares the
items in one iterable. For an empty list there is no largest item.
If the required result is `None` for that case, use
`max(values, default=None)`. A list containing only `0` still gives `0`.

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

(l05-reporting-a-failed-search-once)=
### Reporting a failed search once

A station reports the **first reading above 25**. The program should
print `No match` only after checking every reading. With `[18, 29]`,
18 fails the test, but the search can still succeed on the next pass.
The first version uses a Boolean variable called a **flag** to
remember whether it found a match. The second uses a **loop `else`**.
The indentation ties this `else` to `for`. It runs once if the loop
runs out of items. A `break` skips it, even on the last item.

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
right, the match on 29 triggers `break`.

The **indentation** of `else` determines when the message appears.
Aligned with `if`, the `else` would report a failure for 18 before
checking 29. Aligned with `for`, it runs once when the loop runs out
of items without finding a match.

### Skipping missing readings during a search

The station uses `None` for a missing reading. Zero is a real
temperature. Use `value is None` to test for the missing reading and
`value is not None` to test for a recorded one.

| `value` | `not value` | `value is None` | Keep the reading? |
|---|---|---|---|
| `None` | `True` | `True` | No |
| `0` | `True` | `False` | Yes |
| `25` | `False` | `False` | Yes |

Trace which values reach the comparison on line 5 and predict the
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

<figure class="lesson-flow">
<figcaption>Why does the search never reach 31?</figcaption>
<ol>
<li><strong><code>None</code> · Skip</strong><span><code>continue</code> avoids a comparison that would raise <code>TypeError</code>.</span></li>
<li><strong><code>25</code> · Compare</strong><span>Equality fails the strict <code>&gt;</code> test.</span></li>
<li><strong><code>29</code> · Stop</strong><span>Print <code>High: 29</code>. Then <code>break</code> jumps to line 10, which prints <code>Search complete</code>.</span></li>
</ol>
</figure>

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

<p class="l01-practice"><strong>Try P5.1</strong> · In <code>practice/lesson05.md</code>, find a second match or exhaust the list.</p>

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

(l05-current-and-best-values)=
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

**Test both ends of a run.**

- **Reading 3** · The current length resets to zero. The best stays at 2.
- **Reading 6** · The current length reaches 3 just as the input ends.
  Waiting for a break before updating the best would miss this record.

**Who reached the best score first?** Four athletes compete in order.
The first athlete to reach the highest score wins a tie. You need
the score **and its position**.

| Index | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| `athletes` | Kim | Patel | Jones | Ruiz |
| `scores` | 17 | 21 | 18 | 21 |

Each column pairs a name with its score. `athletes[2]` is Jones and
`scores[2]` is 18. The lists have at least one entry. Start with the first
athlete in the lead, then compare from index 1. Predict the winner.

```{code-cell} python
athletes = ["Kim", "Patel", "Jones", "Ruiz"]
scores = [17, 21, 18, 21]
best_score = scores[0]
best_index = 0

for index in range(1, len(scores)):
    if scores[index] > best_score:
        best_score = scores[index]
        best_index = index

print(best_index, athletes[best_index], best_score)
```

Expected output

```text
1 Patel 21
```

Patel takes the lead at index 1. Ruiz ties that score at index 3.
The strict comparison leaves the earlier position in place. Predict
which parts of the output will change if you replace `>` with `>=`,
then try it. The result becomes `3 Ruiz 21`. A check on the score
alone would miss the change in the winner.

<p class="l01-practice"><strong>Try P5.2</strong> · In <code>practice/lesson05.md</code>, detect crossings of a threshold.</p>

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

(l05-detecting-missing-or-misordered-partners)=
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

Both `"sample"` and 5 occupy index 1. The second pass converts 5 minutes
to `5 * 60`, or 300 seconds. Now try two ways to break the pairing. Compare
the original call with `zip(activities, minutes, strict=True)`.

| `minutes` | Original call | With `strict=True` |
|---|---|---|
| `[2]` | Prints `warmup 120` and stops when one list ends. | Prints the first pair, then raises `ValueError`. |
| `[5, 2]` | Prints `warmup 300` and `sample 120`. | Prints the same two lines. The lengths match. |

The earlier indexed loop would raise `IndexError` if its second list
ran out first. **Check order as well as length.** Equal lengths can
hide the fact that two durations traded places.

[Python · zip](https://docs.python.org/3.11/library/functions.html#zip)

(lists-and-numpy-arrays)=
## Comparing a loop with NumPy

### Count extra seats where they are needed

Four classes meet in separate rooms at the same time. Each class
must stay in its assigned room. Calculate how many extra seats to
bring in. An empty seat in room C cannot help anyone in room A.

| Room | A | B | C | D |
|---|---:|---:|---:|---:|
| People | 23 | 16 | 12 | 19 |
| Seats | 20 | 16 | 15 | 17 |
| People minus seats | 3 | 0 | −3 | 2 |
| Needs more seats | True | False | False | True |

Adding **all** four differences gives 2 because C’s spare seats
cancel A’s shortage. Only rooms with positive gaps need extra seats.

Both versions pair `people = [23, 16, 12, 19]` with `seats = [20, 16, 15, 17]`.
Position 0 describes A, position 1 describes B, and so on.
In the array version, `np` is the usual alias for NumPy.

<figure class="lesson-flow">
<figcaption>Follow the rooms in order</figcaption>
<ol>
<li><strong>Subtract</strong><span>People minus seats gives <code>[3, 0, -3, 2]</code>.</span></li>
<li><strong>Select</strong><span>Keep positive gaps. A needs 3 and D needs 2.</span></li>
<li><strong>Total</strong><span><code>3 + 2</code> gives 5 extra seats.</span></li>
</ol>
</figure>

Recall {ref}`Lesson 4 on array comparisons <l04-boolean-masks-and-shared-storage>`.
Use the **Boolean mask** as an index. `gaps[over]` keeps each value whose
flag is `True`, in the original order. The result can be shorter than the input.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Loop · decide one room at a time
:class-card: comparison-card

```python
total = 0
for count, limit in zip(people, seats):
    gap = count - limit
    if gap > 0:
        total += gap
```
:::
:::{grid-item-card} NumPy · select with a Boolean mask
:class-card: comparison-card

```python
counts = np.array(people)
limits = np.array(seats)
gaps = counts - limits
over = gaps > 0
extra = gaps[over]
total = extra.sum()
```
:::
::::

The loop uses `if` to decide whether to add each difference.
NumPy subtracts the two arrays **element by element**. For room C,
the subtraction at index 2 gives `12 - 15`, or `-3`.

| Expression | Values | What one position represents |
|---|---|---|
| `gaps` | `[3, 0, -3, 2]` | One difference per room |
| `over` | `[True, False, False, True]` | One decision per room |
| `gaps[over]` | `[3, 2]` | The shortage in one over-capacity room |

The second value in `extra` comes from D, at index 3 in `gaps`.
Keep the mask if you need to know **which** rooms are over capacity.
Use `extra.sum()` for the combined shortage. This array method
plays the same role as `sum(values)` on a list. Combining many
values into one result this way is called a **reduction**.

:::{admonition} Browser experiment C · Check the two totals
:class: experiment

Run both versions. Then replace `> 0` with `>= 0` in **both** tests.
Predict what changes in the mask, the selected values and the totals.
:::

```{code-cell} python
import numpy as np

people = [23, 16, 12, 19]
seats = [20, 16, 15, 17]

loop_total = 0
for count, limit in zip(people, seats):
    gap = count - limit
    if gap > 0:
        loop_total += gap

counts = np.array(people)
limits = np.array(seats)
gaps = counts - limits
over = gaps > 0
extra = gaps[over]
print("Over capacity:", over.tolist())
print("Selected gaps:", extra.tolist())
print("Totals:", loop_total, extra.sum())
```

```text
Over capacity: [True, False, False, True]
Selected gaps: [3, 2]
Totals: 5 5
```

**Check more than the total.** With `>= 0`, room B also qualifies.
Then restore `> 0` and change `people` to `[20, 16, 12, 17]`.

| Run | Mask | Selected gaps | Both totals |
|---|---|---|---|
| Original | `[True, False, False, True]` | `[3, 2]` | 5 |
| Include equality | `[True, True, False, True]` | `[3, 0, 2]` | 5 |
| New counts, strict test | `[False, False, False, False]` | `[]` | 0 |

The extra zero hides a change in the room list. With no rooms over capacity,
the loop keeps its starting value and NumPy sums the empty selection to zero.

- **Loop** · Use when a decision depends on earlier results or the search can stop early.
- **Array** · Use when each room is independent and you want to inspect the differences together.

Both versions require the two inputs to describe the same rooms in the same order.

### Magnitude and direction

Room A has a gap of `3` and room C has a gap of `-3`. They differ
from capacity by the same amount, in opposite directions. Restore
the original inputs and append `print(abs(gaps).tolist())` to
experiment C. Python applies `abs` to each array element, giving
`[3, 0, 3, 2]`.

Use the signed values to decide where to add seats. Taking the
absolute value first would make three **spare** seats look like a
shortage of three.

[NumPy · Boolean indexing](https://numpy.org/doc/2.4/user/basics.indexing.html#boolean-array-indexing)
· [NumPy · Summing array elements](https://numpy.org/doc/2.4/reference/generated/numpy.sum.html)

<p class="l01-practice"><strong>Try P5.3</strong> · In <code>practice/lesson05.md</code>, compare a loop and an array calculation.</p>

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

When comparing two ways to solve a problem, try the same inputs on
both. Include an empty collection if the input rules allow one, a
value exactly at the boundary and a match in the last position. Check that the input stays
unchanged if the caller needs to reuse it. Choose the version whose
updates and result you can explain most easily.

## Assignments and submission

| Work in HW2 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson05.md` and `practice/lesson05.py` | `python check.py --practice 5` |
| Homework | `lesson05.md` and `lesson05.py` | `python check.py --lesson 5` |

**HW2 is due before class at Lesson 9.**

**Next lesson** · [Function design, decomposition and recursion](lesson06.ipynb).
**Check 2 is at Lesson 7.**

(l05-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-05">
<summary><strong>How can zip turn a list of records into columns?</strong><span>Optional · Ungraded · 3 min</span></summary>

The station report now arrives as pairs. You need the names for
labels and the readings for a calculation. Turning rows into columns
is called **transposing**. {ref}`Lesson 4’s optional example <l04-beyond>`
uses a NumPy array. Here you have ordinary Python tuples.

In a call, `*observations` **unpacks** the list. The call
`zip(*observations)` passes the three tuples as separate arguments,
just as if you had typed `zip(("north", 12), ("south", 9), ("east", 15))`.
Then `zip` groups the first items together, the second items together
and so on. `list` collects those groups so you can inspect them.

```{code-cell} python
observations = [("north", 12), ("south", 9), ("east", 15)]
columns = list(zip(*observations))
print(columns)
```

Expected output

```text
[('north', 'south', 'east'), (12, 9, 15)]
```

Follow `"south"` and `9`. They occupied one row and now both sit
in the second position of their respective columns. With exactly two
columns, `stations, readings = columns` gives each column a useful name.
You can also write `stations, readings = zip(*observations)` to unpack
the two columns directly. Now `max(readings)` returns `15`.

**Try it.** Replace `("south", 9)` with `("south",)`. The comma makes a one-item tuple. How many columns will survive?

<details class="beyond-answer">
<summary>Check your prediction</summary>

Only one. The output is `[('north', 'south', 'east')]`.
The shortest row has just one item, so `zip` ends before it can form
a column of measurements. To catch a missing field, try
`list(zip(*observations, strict=True))`. As `list` requests the
next group, Python raises `ValueError` for unequal lengths. See
{ref}`checking paired inputs <l05-detecting-missing-or-misordered-partners>`.

</details>

[Python · Pairing and unpairing with zip](https://docs.python.org/3.11/library/functions.html#zip)

</details>
