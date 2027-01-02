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

| Term | Meaning | Example |
|---|---|---|
| **Accumulator** | A variable that holds a running result | As you add the values in `[3, 5, 1]`, a running total goes from `0` to `3` to `8` to `9`. |
| **Aggregate** | Combine values into one summary | `sum([4, 9, 6])` gives the total, `19`. |
| **Boolean mask** | One `True` or `False` for each position | For values `[4, 9, 6]`, testing each value `x` with `x > 5` gives the mask `[False, True, True]`. |
| **Filter** | Keep only the items that meet a condition | Keeping values above 5 in `[4, 9, 6]` leaves `[9, 6]`. |
| **Occurrence number** | How many times a particular value has appeared so far | In `["red", "blue", "red"]`, the final `"red"` is the second occurrence. It happens to be the third item in the list. |
| **State** | Information the next iteration needs | A loop saves each temperature as `previous`. When the next reading is 6 °C and `previous` is 9 °C, it can report a drop of 3 °C. |
| **Transform** | Apply a rule to each item | Convert `[1, 3]` minutes to seconds by multiplying each value by 60. The result is `[60, 180]`. |

### Keywords and built-in functions

| Syntax | What it does |
|---|---|
| `for value in [4, 9, 6]:` | Assign `4`, then `9`, then `6` to `value` as the loop runs. |
| `for i, value in enumerate([4, 9]):` | Python supplies the index with each item, starting at zero. The loop unpacks `(0, 4)` and then `(1, 9)` into `i` and `value`, so you need no separate counter. |
| `for name, value in zip(["A", "B"], [4, 9]):` | Python pairs items by position as the loop asks for them, giving `("A", 4)` then `("B", 9)`. By default, `zip` {ref}`stops at the shortest input <l05-detecting-missing-or-misordered-partners>`. |
| `[x for x in [4, 9, 6] if x > 5]` | Read this **list comprehension** from `for`. Take each `x`, test `x > 5` and keep the passing values. The first `x` says what to put in the new list, `[9, 6]`. |
| `value is None` | Test for a missing value. With `value = 0`, the result is `False` because zero is a recorded value. |
| `sum([4, 9, 6])` | Add three readings to get `19`. An empty list gives `0`. |
| `abs(4 - 9)` | Get the size of a difference. The difference is `-5` and its size is `5`. |
| `continue` | In a loop over `[4, 0, 6]`, using `continue` at zero skips the rest of that pass. The next pass starts with `6`. |
| `break` | In a loop over `[4, 0, 6]`, using `break` at zero exits the loop before `6`. It also skips the loop’s `else` block. |
| `else:` aligned with `for` or `while` | Run once if the loop finishes normally. A search over an empty list runs its `else` block immediately. A search that exits with `break` skips it. |

## Loop variables and list items

### Getting the index and the value

Use `enumerate(items)` when you need each item and its position. It
supplies pairs as you ask for them. For a short list you can inspect
the pairs all at once with `list(enumerate(items))`.

A station records one status per minute, starting at minute 0.
If `"stable"` appears twice, how can you tell when the log changed?

```{code-cell} python
labels = ["stable", "drift", "stable"]

# Collect the index and label pairs so you can see every position.
print(list(enumerate(labels)))
```

Expected output

```text
[(0, 'stable'), (1, 'drift'), (2, 'stable')]
```

Minutes 0 and 2 have the same label. Minute 1 marks the drift.
In a loop, `for index, label in enumerate(labels):` unpacks each
pair as it arrives. On the first pass `index` is `0` and `label`
is `"stable"`. The loop can use the label in a comparison and the
index to update the original list.

### Reassigning a name and replacing a list item

The station needs to add 10 to every reading after a calibration check.
If a report already has a reference to the list, will that report see
the correction?

Start with `readings = [4, 9, 6]`. The report uses `alias = readings`,
so **two names refer to one list**. Both `readings[0]` and `alias[0]`
give `4`. The loop uses a third name, `reading`, for one number at a time.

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

# Track the index so the loop can write back to the list.
for index, reading in enumerate(readings):
    reading = reading + 10
    # Save the adjusted value only when the switch is on.
    if replace_slots:
        readings[index] = reading

# Compare the values and check whether the names share a list.
print("readings:", readings)
print("alias:", alias, "same list:", alias is readings)
```

Expected output

```text
readings: [4, 9, 6]
alias: [4, 9, 6] same list: True
```

**Line 7 reassigns `reading`.** The next pass replaces that name with
the next item. **Line 10 saves the result** by writing it into the list.

| Setup | Final `readings` | Final `alias` | `alias is readings` |
|---|---|---|---|
| Flag off | `[4, 9, 6]` | `[4, 9, 6]` | `True` |
| Flag on | `[14, 19, 16]` | `[14, 19, 16]` | `True` |
| Flag on, copy on line 2 | `[14, 19, 16]` | `[4, 9, 6]` | `False` |

For the third run, keep `replace_slots = True` and change line 2 to
`alias = readings.copy()`.
The first two runs have two names for one list. The copy has its own
slots. If each slot held a list, the inner lists would still be shared,
as in {ref}`Lesson 4 on shallow copies <l04-which-objects-does-a-copy-share>`.

## Filtering and transforming

### Transforming text without losing the original

String methods such as `text.upper()` and `text.lower()` return new
strings. The original keeps its spelling. A station can use one name
for an uppercase display and a lowercase search key. Here `sep=" / "`
tells `print` to separate the three versions with a slash and spaces.

```{code-cell} python
station = "Pine Ridge"

# Create separate strings for display and lookup.
display = station.upper()
index_key = station.lower()

# Show the original and the two versions side by side.
print(station, display, index_key, sep=" / ")
```

Expected output

```text
Pine Ridge / PINE RIDGE / pine ridge
```

The mixed-case spelling of `station` survives both calls. Try `"Pine  Ridge"` with two spaces.
Changing case preserves both. An exact search for `"pine ridge"` would miss
`"pine  ridge"` because the extra space still matters.

**Which spaces survive?** Set `station = "  Pine  Ridge  "`. There are
two spaces before, between and after the words. Recall
{ref}`Lesson 3 on removing whitespace <l03-remove-whitespace-or-just-the-newline>`.

- `station.strip()` trims the ends and keeps both spaces between words.
- `station.lower()` changes the letters and keeps **all** the spaces.
  Run `print(repr(station.lower()))` to see `'  pine  ridge  '`.

To make a search key, `station.strip().lower()` first removes the
outside spaces, then lowercases the resulting text. The result is
`"pine  ridge"`. Even this combination preserves the two interior spaces.

(l05-read-a-comprehension-in-execution-order)=
### Read a comprehension in execution order

A **list comprehension** builds a new list. The basic form is
`[expression for item in items]`. In `[n * 2 for n in [3, 4]]`,
Python takes each `n` in turn and doubles it, giving `[6, 8]`.

To keep only some items, use `[expression for item in items if condition]`.
Read the `for` clause first, then test the trailing `if`. Only when the
condition is true does Python evaluate the expression at the front
and add its value to the list.

A rain gauge triggers an alert at 10 mm or more in an hour. After four
hours, a technician finds that the gauge overstated each reading by 2 mm.
You need the corrected rainfall for every hour that triggered an alert.
Does the hour logged as `10` belong in the report? Follow that reading
through both versions.

```{code-cell} python
readings = [14, 3, 10, 8]
adjusted = []

# Use a loop to correct only the alert readings.
for reading in readings:
    if reading >= 10:
        adjusted.append(reading - 2)
print(adjusted)

# Use a comprehension with the same selection and correction.
adjusted = [
    reading - 2
    for reading in readings
    if reading >= 10
]
print(adjusted)
```

Expected output

```text
[12, 8]
[12, 8]
```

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

Which readings triggered alerts, and which would have triggered alerts
with the corrected instrument? The code below reports corrected values
for the alerts that actually went out. Predict both printed lists.
Then change the test to `if reading - 2 >= 10` to answer the second question.

```{code-cell} python
readings = [14, 3, 10, 8]

# Apply the alert rule to the original reading.
adjusted = [reading - 2 for reading in readings if reading >= 10]

# Compare the corrected alerts with the raw readings.
print(adjusted)
print(readings)
```

Expected output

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

The hour logged as `10` triggered an alert even though only 8 mm fell.
Both the explicit loop and the original comprehension include that hour.
Rewriting the loop as a comprehension while preserving its behavior is
an example of **refactoring**. Testing the corrected readings answers a
different question. Only the hour with 12 mm would have triggered an alert.

A comprehension works well for one selection rule and one calculation.
An explicit loop gives each step its own line when you need intermediate
results, an early exit or state that changes between items.

### Choosing a value or dropping an item

A second report marks a reading as high when it exceeds 5. An alert
list can omit the lower readings. A timeline needs one label for every
reading so positions stay aligned.

A trailing `if` decides **whether to keep an item**. An
{ref}`inline if/else <l04-conditional>` in the result expression
decides **which value to produce**. Compare the lengths of the two
lists for the same three readings.

```{code-cell} python
readings = [4, 9, 6]

# Keep only readings above the threshold.
high = [x for x in readings if x > 5]

# Choose one label for every reading.
labels = ["high" if x > 5 else "low" for x in readings]

print(high)
print(labels)
```

Expected output

```text
[9, 6]
['low', 'high', 'high']
```

| Input | `4` | `9` | `6` | Result |
|---|---|---|---|---|
| Filter | Skip | Keep | Keep | `[9, 6]` |
| Choose a label | `"low"` | `"high"` | `"high"` | `["low", "high", "high"]` |

Change `5` to `9` in both tests. Nothing is greater than 9, so
`high` is empty. The second comprehension still produces three
labels, all `"low"`. The timeline keeps all three positions.

[Python tutorial · List comprehensions](https://docs.python.org/3.11/tutorial/datastructures.html#list-comprehensions)

(l05-generators)=
### Keep a list or compute a total

A list comprehension saves every result. A **generator expression**
like `(x**2 for x in values)` computes each square on demand.
As the only argument to `sum`, it needs no extra parentheses.

```{code-cell} python
values = [4, 9, 2, 8]

# Save every square.
squares = [x**2 for x in values]
print(squares)

# Add the squares as needed.
print(sum(x**2 for x in values))
```

Expected output

```text
[16, 81, 4, 64]
165
```

Reusing the squares? Keep the list and call `sum(squares)`.
For just the total, skip the intermediate list.

## Counting and searching

(l05-counting-items-and-adding-values)=
### Counting items and adding values

What is the average of the readings above 5? Keep two **accumulators**,
variables that hold running results. Start the sum and count at zero.
Each time you add a qualifying value to the sum, add one to the count.

```{code-cell} python
readings = [4, 9, 6]
sample_count = 0
total_reading = 0

# Count and total the same set of qualifying readings.
for reading in readings:
    if reading > 5:
        sample_count += 1
        total_reading += reading

# Compute the mean only if at least one reading qualified.
if sample_count > 0:
    print(total_reading / sample_count)
else:
    print("No qualifying readings")
```

Expected output

```text
7.5
```

<figure class="lesson-flow">
<figcaption>To average readings above 5, count exactly what you add</figcaption>
<ol>
<li><strong>All readings</strong><span><code>[4, 9, 6]</code> has count 3 and total 19.</span></li>
<li><strong>Apply one rule</strong><span>Only 9 and 6 pass. Put both updates under the same condition.</span></li>
<li><strong>Divide</strong><span>Use their sum and count. <code>15 / 2</code> gives a mean of <code>7.5</code>.</span></li>
</ol>
</figure>

Dividing by 3 would produce `5.0`, below both readings you kept.
Try `[4, 5]`. Neither value exceeds 5, so the count stays zero and the
program prints `No qualifying readings` without attempting division.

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

An **index** counts every position from zero. An **occurrence number**
counts only matching events, starting at one. With `items = ["A", "B", "B"]`,
`items.count("B")` gives the number of matches, `2`. The call
`items.index("B")` gives the position of the first match, `1`. A loop
lets you track later matches as well.

A station log shows three events. Before running the cell, identify the
**index** and **occurrence number** of the final `"stable"`.

```{code-cell} python
labels = ["stable", "drift", "stable"]

# Unpack each pair into a position and its status label.
for index, label in enumerate(labels):
    print(index, label)
```

```text
0 stable
1 drift
2 stable
```

The last `"stable"` is at index 2 and is also the second occurrence.

The two numbers happen to agree. Add `labels.insert(0, "drift")`
just after the assignment and rerun the cell. The final `"stable"` moves to index 3 but is still
the second occurrence.

Try `enumerate(labels, start=1)`. After the insertion this numbers the
printed rows from 1 to 4, so the last line reads `4 stable`.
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

```{code-cell} python
readings = [18, 29]
found = False

# Remember whether a match occurs.
for value in readings:
    if value > 25:
        print("High:", value)
        found = True
        break

# Check the flag after the search.
if not found:
    print("No match")

# Stop at the first high reading.
for value in readings:
    if value > 25:
        print("High:", value)
        break
else:
    # The loop ended without a match.
    print("No match")
```

Expected output

```text
High: 29
High: 29
```

In the first search, `found = True` records success and prevents
the message after the loop. In the second search, the match on 29
triggers `break` and skips the loop’s `else`.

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

Trace which values reach the comparison `value > 25` and predict the
two lines of output.

```{code-cell} python
readings = [None, 25, 29, 31]

for value in readings:
    # Skip missing readings before comparing numbers.
    if value is None:
        continue

    # Stop at the first reading above the limit.
    if value > 25:
        print("High:", value)
        break
else:
    # Report a miss only after the loop runs out of readings.
    print("No match")

print("Search complete")
```

Expected output

```text
High: 29
Search complete
```

<figure class="lesson-flow">
<figcaption>Why does the search never reach 31?</figcaption>
<ol>
<li><strong><code>None</code> · Skip</strong><span><code>continue</code> avoids a comparison that would raise <code>TypeError</code>.</span></li>
<li><strong><code>25</code> · Compare</strong><span>Equality fails the strict <code>&gt;</code> test.</span></li>
<li><strong><code>29</code> · Stop</strong><span>Print <code>High: 29</code>. Then <code>break</code> skips the loop’s <code>else</code> and reaches the statement that prints <code>Search complete</code>.</span></li>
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

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P5.1</strong></a> · Find a second match and handle a missing match.</p>

(one-last-attempt-and-the-retry-limit)=
### Distinguish `while` completion from `break`

A `while` loop can finish because its condition becomes false or because
`break` ends the search. An `else` aligned with `while` lets you handle
the first outcome separately.

A station can try to connect three times. In this simulation,
`succeeds_on = 4` means a connection would take one more attempt than
the station allows. A connection on attempt 3 and three failed attempts
both leave `attempts` equal to 3.
Run with `succeeds_on = 3`, then set it to 4. Compare the message
printed in each case. Finally, set `limit = 0` to skip every attempt.

```{code-cell} python
# Choose a retry limit and the attempt that would succeed.
limit = 3
succeeds_on = 3
attempts = 0

# Count each attempt before checking for success.
while attempts < limit:
    attempts += 1
    if attempts == succeeds_on:
        print("Connected")
        break
else:
    # The loop reached its limit without a break.
    print("No connection")

print("Attempts:", attempts)
```

Expected output

```text
Connected
Attempts: 3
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
`previous = status` above the `print` inside the loop and run it again.
Compare the second line across runs. Which version shows the transition
from `"idle"` to `"ready"`?
:::

```{code-cell} python
statuses = ["idle", "ready", "ready", "idle"]
previous = None  # The first status has no predecessor.

# Compare the two states before saving the current one for next time.
for status in statuses:
    print("previous:", previous, "current:", status)
    previous = status
```

Expected output

```text
previous: None current: idle
previous: idle current: ready
previous: ready current: ready
previous: ready current: idle
```

Each row shows the values at the `print` call in the original loop.

| Pass | `previous` | `status` | Observation |
|---|---|---|---|
| 1 | `None` | `"idle"` | No earlier status to compare |
| 2 | `"idle"` | `"ready"` | Became ready |
| 3 | `"ready"` | `"ready"` | Stayed ready |
| 4 | `"ready"` | `"idle"` | Left the ready state |

The first status has no predecessor. At the start of each later pass,
`previous` must still hold the prior status. That’s why the second line
pairs `"idle"` with `"ready"`.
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

A station wants the longest uninterrupted run of readings **above 5**.
Start both lengths at zero. Each high reading adds one to the current
length. A reading of 5 or less resets that length to zero. After each
reading, keep the greater of the current length and the previous best.
Predict what happens at the third and final readings.

| Reading number | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|---:|
| Reading | 7 | 9 | 5 | 6 | 8 | 7 |
| Current length | 1 | 2 | 0 | 1 | 2 | 3 |
| Best length | 1 | 2 | 2 | 2 | 2 | 3 |

**Test both ends of a run.**

- **Reading 3** · The value 5 fails `> 5`, resetting the current length to
  zero. The best stays at 2. Using `>= 5` would join the two runs and
  produce a best length of 6.
- **Reading 6** · The current length reaches 3 just as the input ends.
  Waiting for a break before updating the best would miss this record.

**Who reached the best score first?** A maximum alone no longer answers
the question. Four athletes compete in order.
The first athlete to reach the highest score wins a tie. If you kept
only `max(scores)`, you’d know the winning score but lose track of who
earned it first. Keep the score **and its position**.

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

# Start with an actual competitor in the lead.
best_score = scores[0]
best_index = 0

# Track the score and its position together as the lead changes.
for index in range(1, len(scores)):
    if scores[index] > best_score:
        best_score = scores[index]
        best_index = index

# Use the winning index to retrieve the corresponding name.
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

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P5.2</strong></a> · Identify upward crossings of a threshold.</p>

## Pairing records

### Pairing values with a shared index or with `zip`

Let `names = ["north", "south"]` and `readings = [12, 9]`. The values
at index 0 describe one station. The values at index 1 describe the
other. Both loops rely on this shared ordering.

```{code-cell} python
names = ["north", "south"]
readings = [12, 9]

# Use one index for both lists.
for index in range(len(names)):
    print(names[index], readings[index])

# Take one item from each list.
for name, reading in zip(names, readings):
    print(name, reading)
```

Expected output

```text
north 12
south 9
north 12
south 9
```

The first loop uses two indexed lookups per pass, one for each list.
In the second loop,
`zip` supplies the pairs `("north", 12)` and `("south", 9)`. The loop
header unpacks each pair, so the body can use both values directly.
Prefer `zip` when you need just the paired values. An index is useful
when you also need to look up a neighboring reading.

If the position also belongs in the report, combine the tools with
`for index, (name, reading) in enumerate(zip(names, readings)):`.
The outer pair holds an index and a second pair. The inner pair holds
the station name and its reading. On pass two, `(1, ("south", 9))`
assigns `1` to `index`, `"south"` to `name` and `9` to `reading`.

(l05-detecting-missing-or-misordered-partners)=
### Detecting missing or misordered partners

By default `zip` stops when the shortest input runs out. Use
`zip(first, second, strict=True)` to raise `ValueError` if one input ends
before the other. Both forms rely on the order of the items.

A station log gives the duration of each activity. Convert minutes
to seconds. Predict which duration belongs to `"sample"`.

```{code-cell} python
activities = ["warmup", "sample"]
minutes = [2, 5]

# Match each activity to its duration and convert minutes to seconds.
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
hide the fact that two durations traded places. If you need to sort the
activities, keep the name and duration together as a pair. Sorting one
list alone can attach a duration to the wrong activity.

[Python · zip](https://docs.python.org/3.11/library/functions.html#zip)

(lists-and-numpy-arrays)=
## Comparing a loop with NumPy

(count-extra-seats-where-they-are-needed)=
### Sum only the values selected by a mask

Recall {ref}`Lesson 4 on array comparisons <l04-boolean-masks-and-shared-storage>`.
Use a **Boolean mask** as an index to keep only the values you want
to add. After `import numpy as np`, set `gaps = np.array([3, 0, -3, 2])`
and `over = gaps > 0`. Then `gaps[over]` selects `3` and `2` in order. The result
is a shorter array.

Four classes meet in separate rooms at the same time. Each class
must stay in its assigned room. Calculate how many extra seats to
bring in. The existing seats are fixed, so an empty seat in room C cannot help
anyone in room A.

| Room | A | B | C | D |
|---|---:|---:|---:|---:|
| People | 23 | 16 | 12 | 19 |
| Seats | 20 | 16 | 15 | 17 |
| People minus seats | 3 | 0 | −3 | 2 |
| Needs more seats | True | False | False | True |

Adding **all** four differences gives 2 because C’s spare seats
cancel A’s shortage. Only rooms with positive gaps need extra seats.

In both lists, position 0 describes A, position 1 describes B, and so on.

<figure class="lesson-flow">
<figcaption>Follow the rooms in order</figcaption>
<ol>
<li><strong>Subtract</strong><span>People minus seats gives <code>[3, 0, -3, 2]</code>.</span></li>
<li><strong>Select</strong><span>Keep positive gaps. A needs 3 and D needs 2.</span></li>
<li><strong>Total</strong><span><code>3 + 2</code> gives 5 extra seats.</span></li>
</ol>
</figure>

Trace the running total. Which rooms leave it unchanged? Compare the
final total with the sum from the NumPy array.

```{code-cell} python
import numpy as np

people = [23, 16, 12, 19]
seats = [20, 16, 15, 17]

total = 0
# Add only positive shortages.
for count, limit in zip(people, seats):
    gap = count - limit
    if gap > 0:
        total += gap
    print(total)

counts = np.array(people)
limits = np.array(seats)
# Find the gap for every room.
gaps = counts - limits

# Select and sum positive gaps.
over = gaps > 0
extra = gaps[over]
total = extra.sum()
print("Array total:", total)
```

Expected output

```text
3
3
3
5
Array total: 5
```

The loop uses `if` to decide whether to add each difference. The total
stays at 3 for B and C, then rises to 5 for D.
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

Run the cell to compare the loop and NumPy totals. Replace `> 0` with
`>= 0` in **both** tests. Predict what changes in the mask, the selected
values and the totals, then rerun the cell.
:::

```{code-cell} python
import numpy as np

# Each index refers to the same room in both lists.
people = [23, 16, 12, 19]
seats = [20, 16, 15, 17]

# Count each shortage as you visit its room.
loop_total = 0
for count, limit in zip(people, seats):
    gap = count - limit
    if gap > 0:
        loop_total += gap

# Select all shortages before adding them.
counts = np.array(people)
limits = np.array(seats)

# Subtract room by room and use the mask to select positive gaps.
gaps = counts - limits
over = gaps > 0
extra = gaps[over]

# Check which rooms contributed before comparing the sums.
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
For the third run, use `> 0` in both tests and set `people = [20, 16, 12, 17]`.

| Run | Mask | Selected gaps | Both totals |
|---|---|---|---|
| Original | `[True, False, False, True]` | `[3, 2]` | 5 |
| Include equality | `[True, True, False, True]` | `[3, 0, 2]` | 5 |
| New counts, strict test | `[False, False, False, False]` | `[]` | 0 |

Room B has exactly enough seats. Including B adds zero to the total,
so the total alone can’t tell you that the mask flagged the wrong room.
With the new counts, no room needs extra seats. The loop keeps its
starting value and NumPy sums the empty selection to zero.

- **Loop** · Use when a decision depends on earlier results or the search can stop early.
- **Array** · Use when each room is independent and you want to inspect the differences together.

Both versions require the two inputs to describe the same rooms in the same order.

### Magnitude and direction

A positive gap means a shortage and a negative gap means spare seats.
In experiment C, set `people = [23, 16, 12, 19]` to compare the two.
Room A has a gap of `3` and room C has a gap of `-3`.
They differ from capacity by the same amount, in opposite directions.
Add `print(abs(gaps).tolist())` at the end of the cell and run it.
Python applies `abs` to each element, giving `[3, 0, 3, 2]`.

Use the signed values to decide where to add seats. Taking the
absolute value first would make three **spare** seats look like a
shortage of three. Adding the magnitudes would request eight extra
seats when five would cover both shortages.

[NumPy · Boolean indexing](https://numpy.org/doc/2.4/user/basics.indexing.html#boolean-array-indexing)
· [NumPy · Summing array elements](https://numpy.org/doc/2.4/reference/generated/numpy.sum.html)

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P5.3</strong></a> · Compare a loop and an array calculation.</p>

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| The list stays unchanged. | Only the loop variable was reassigned. | Compare `reading` and `readings[index]` after one pass. |
| A search stops after one item. | A no-match return sits inside the loop. | Put the only match last. Does the search reach it? |
| A failure prints before a match. | `else` belongs to the inner `if`. | Check its alignment with `for` or `while`. Try a match on the last pass. |
| A history ends at the first match. | An early exit cuts the scan short. | Trace two matches. Look for `break` or `return` after the first. |
| Every comparison sees identical values. | The update overwrites `previous` too soon. | Pause before the comparison as the status changes from `"idle"` to `"ready"`. Inspect both names. |
| The last run is missing. | The best length updates only when a run ends. | End the input with the longest run. Inspect the best length after the final item. |
| A paired report loses rows. | `zip` stops at the shorter input. | Compare lengths. Try `strict=True` and separately verify the order. |
| Results look alike but the checker disagrees. | The result type or dimensions differ. | Inspect `type(result)`. For arrays, compare `.shape` and `.dtype` too. |

When comparing two ways to solve a problem, try the same inputs on
both. Include an empty collection if the input rules allow one, a
value exactly at the boundary and a match in the last position. Check that the input stays
unchanged if the caller needs to reuse it. Choose the version whose
updates and result you can explain most easily.

## Practice and preparation

**Ungraded practice.** In HW2, follow `practice/lesson05.md` and edit `practice/lesson05.py`.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW2 | Follow `lesson05.md` and complete `lesson05.py`. | Due before class at Lesson 9 |
| Check 2 | Review material through Lesson 6 using the provided Python quick reference. | Start of [Lesson 7](lesson07.ipynb) |

(l05-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-05">
<summary><strong>How can zip turn a list of records into columns?</strong><span>Optional · Ungraded · 3 min</span></summary>

Three weather stations report temperatures in °C. Each row is a tuple
such as `("north", 12)`. To label a plot you need the station names.
To find the highest temperature you need the numbers. How can you
turn a list of pairs into two columns?

Turning rows into columns is called **transposing**. Python’s built-in
`zip` can do this with ordinary tuples.

In a call, `*observations` **unpacks** the list. The call
`zip(*observations)` passes the three tuples as separate arguments,
just as if you had typed `zip(("north", 12), ("south", 9), ("east", 15))`.
Then `zip` groups the first items together, the second items together
and so on. `list` collects those groups so you can inspect them.

```{code-cell} python
# Each row pairs one station with its reading.
observations = [("north", 12), ("south", 9), ("east", 15)]

# The * passes each row to zip separately to build columns.
columns = list(zip(*observations))
print(columns)
```

Expected output

```text
[('north', 'south', 'east'), (12, 9, 15)]
```

Follow `"south"` and `9`. They started together in the second row.
Now `columns[0][1]` is `"south"` and `columns[1][1]` is `9`. The shared
index `1` still ties the station to its reading. With exactly two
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

{ref}`Compare a NumPy transpose <l04-beyond>` · [Python · Pairing and unpairing with zip](https://docs.python.org/3.11/library/functions.html#zip)

</details>
