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

# Lesson 6 · Function interfaces, decomposition, and recursion

:::{admonition} Lesson objectives
:class: learning-objectives

1. Design functions with focused responsibilities, appropriate parameters, and useful return values.
2. Decompose a nontrivial problem into cooperating functions with clear interfaces.
3. Trace function calls, local/global scope, and the flow of data between functions.
4. Refactor a working program to improve decomposition, reduce duplication, and clarify interfaces.
5. Identify and trace base and recursive cases in a simple recursive function.
6. Compare simple recursive and iterative solutions and identify when recursion is a natural representation.
:::

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Base case** | An input the function can handle without calling itself | A function that counts files in a folder can return `0` immediately for an empty folder. |
| **Call stack** | A record of active function calls, with the most recent call on top | Suppose `report()` calls `total()` to add prices. Python keeps both calls on the {ref}`stack <l06-call-stack>`. When `total()` returns, `report()` resumes where it left off. |
| **Contract** | What the caller must supply and what the function promises | A timer accepts start and end times in seconds, with the end at or after the start. A call with two times of 45 seconds must return `0`. |
| **Decomposition** | Dividing work into tasks with distinct responsibilities | To produce a weather report, one function reads temperatures from a file, a second computes the mean and a third formats it as `"18 °C"`. |
| **Interface** | How a caller uses a function | Python’s `divmod(17, 5)` accepts two numbers and returns the pair `(3, 2)`, the whole quotient and remainder. |
| **Recursion** | Solving a problem by calling the same function on a smaller problem | A countdown function displays `3` and calls itself with `2`. Each call reduces the count by one until a call reaches zero and stops. |
| **Recursive case** | An input whose answer depends on a call to the same function on a smaller input | A sum function can add `[3, 5, 7]` by calling itself on `[5, 7]` and adding `3` to the result. |
| **Refactoring** | Restructuring code while preserving its behavior | Two reports convert seconds to minutes. Move the conversion into one function and check that both reports still show 90 seconds as 1.5 minutes. |
| **Scope** | Where Python can look up a name | Two functions can each have a parameter named `start`. Assigning `start = 0` in one leaves the other function’s `start` alone. |
| **Side effect** | A change visible outside the call | With `tasks = ["read"]`, calling `tasks.append("write")` returns `None`. The list now holds `["read", "write"]`. |

### Keywords and built-in functions

| Syntax | Meaning and effect |
|---|---|
| `def` | The header `def double(n):` names a function and its input. Python runs the indented body when you call the function, giving `n` the value `4` for `double(4)`. |
| `return` | Inside a function, `return 2 * 3` ends the call and sends `6` back to the caller. |
| `None` | A function that only calls `print("OK")` displays `OK`. Python automatically sends `None` back to the caller when the function ends without a `return`. |
| `type(node) is str` | This tests for the exact type `str`. With `node = "map.pdf"` it gives `True`. With `node = ["map.pdf"]` it gives `False` because the object is a list. |
| `divmod(137, 60)` | Convert 137 seconds to `(2, 17)` for 2 whole minutes and 17 remaining seconds. |
| `words = "Trip report".split()` | Split text at whitespace and store the new list `["Trip", "report"]` in `words`. |
| `", ".join(["Chen", "Silva"])` | Put a comma and space between the two names to get `"Chen, Silva"`. |
| `pending.extend(["A", "B"])` | Starting with `pending = []`, add two items to the same list. The call returns `None` and `pending` now holds `["A", "B"]`. |
| `pending.pop()` | With `pending = ["A", "B"]`, remove and return the last item, `"B"`. That leaves `["A"]`. |

## Function interfaces

(l06-the-caller-s-view-of-a-function)=
### The caller's view of a function

A function’s **interface** tells the caller how to supply inputs and
what comes back. Its **contract** also specifies units, valid ranges
and any changes a caller can expect to see.

A timer shows 2 minutes and 17 seconds as `2:17`. To compare that trip
with a 140-second limit, you need both quantities in the same units.
The first argument supplies whole minutes. The second supplies
remaining seconds. Predict what `travel_seconds(2, 17)` returns.

```{code-cell} python
def travel_seconds(minutes: int, seconds: int) -> int:
    # Convert minutes before adding the remaining seconds.
    return minutes * 60 + seconds


print(travel_seconds(2, 17))
```

Expected output

```text
137
```

<div class="syntax-strip" role="group" aria-label="Function interface: name, parameter bindings, returned result."><code>def <span class="syntax-result">travel_seconds</span>(<span class="syntax-iterate">minutes, seconds</span>):<br>&nbsp;&nbsp;&nbsp;&nbsp;return <span class="syntax-select">minutes * 60 + seconds</span></code><div class="syntax-key"><span class="syntax-result">one responsibility</span><span class="syntax-iterate">inputs available inside this call</span><span class="syntax-select">value passed back to the caller</span></div></div>

The calculation can change as long as the contract holds. Suppose
minutes must be nonnegative and seconds must be between 0 and 59.

| Call | Calculation in seconds | Result |
|---|---|---|
| `travel_seconds(2, 17)` | `120 + 17` | `137` |
| `travel_seconds(17, 2)` | `1020 + 2` | `1022` |

Both calls satisfy the input rules. The `int` hints cannot detect swapped
units or enforce a range. Make the units visible at the call site with
`travel_seconds(minutes=2, seconds=17)`. The correct duration is three
seconds under the limit. The swapped arguments would report a trip well
over the limit even though both arguments are valid integers.

The contract also tells you when a caller has supplied invalid data.
`travel_seconds(1, 75)` computes `135`, but 75 lies outside the seconds
field’s range. This implementation assumes its caller checks that range.

### Printing a value and returning it

One function prints `READY` and the other returns it. Predict the
value assigned to `result` after each call. Which value can you
combine with `"!"`?

```{code-cell} python
def announce(label):
    # Display the uppercase text.
    print(label.upper())


def uppercase_label(label):
    # Return the uppercase text.
    return label.upper()


# Inspect the value each call sends back.
result = announce("ready")
print("First return:", result)
result = uppercase_label("ready")
print("Second return:", result)
```

Expected output

```text
READY
First return: None
Second return: READY
```

The first function reaches the end of its body after printing, so the
caller receives `None`. Adding a string to `None` raises `TypeError`.
The second returns the string `"READY"`. Change the last line to
`print(result + "!")` and the last line of output becomes `READY!`.

When a function returns data, one caller can display the value and
another can save it to a file. Include printing in a function’s
contract when displaying the result is part of its job.

[Python tutorial · Defining functions](https://docs.python.org/3.11/tutorial/controlflow.html#defining-functions)

## Scope and shared objects

### Local parameters and global names

A **global** name belongs to a module. A **local** name belongs to a
function call. A local parameter can have the same spelling as a global
name. Within the function, Python finds the local parameter first.
This is called **shadowing**. The global name keeps its own value.

A timer normally counts seven seconds per tick. During a trial it counts
two seconds per tick. You need to convert three ticks to seconds for this
trial and keep the usual rate for later.

In `scale(3, rate=2)`, the keyword argument `rate=2` gives a value to
the parameter for this call. Predict the value of `rate` inside `scale`
and again after the call returns.

```{code-cell} python
# The global rate belongs to the module.
rate = 7


def scale(value, rate):
    # Use the rate supplied by this call.
    return value * rate


# Compare the product with the global rate after the call.
print(scale(3, rate=2))
print(rate)
```

Expected output

```text
6
7
```

**Try one call at a time.** Replace `scale(3, rate=2)` inside the first
`print` with each call below. Each run starts with the global `rate` set to 7.

| Call | Local `rate` | What you see |
|---|---|---|
| `scale(3, rate=2)` | `2` | `6` from the call, then `7` from the global name |
| `scale(3, rate=rate)` | `7` | `21` from the call, then `7` again |
| `scale(3)` | Missing | `TypeError` before the body runs |

In `rate=rate`, read the right side first. The caller finds `7` under
the global name `rate`. The left side names the parameter, so this call
works just like `scale(3, rate=7)`.
Python never fills in a missing argument just because a global name matches.

### Rebinding a name or mutating an object

Recall {ref}`Lesson 4 on aliases <l04-which-list-does-the-assignment-change>`. At the start of a call, the parameter and
the caller’s argument refer to the **same object**. The two names
belong to different scopes. To predict what the caller will see, look
at what the function changes.

- **Rebinding** assigns a different object to a local name. The caller
  still has its own name for the original object.
- **Mutation** changes the object itself. Anyone who still has a
  reference to that object can see the change.

:::{admonition} Browser experiment A · Return values and shared objects
:class: experiment

Predict all four lines. For each call, track the value sent to `print`
and the state of the caller's original object after the call.
:::

```{code-cell} python
width = 8
labels = ["draft"]

# Calculate a new width and return it.
def widen(width):
    width = width + 2
    return width

# Update the labels and return their count.
def attach_label(labels):
    labels.append("checked")
    return len(labels)

# Compare each return value with the caller’s data.
print("returned width:", widen(width))
print("caller width:", width)
print("returned count:", attach_label(labels))
print("caller labels:", labels)
```

```text
returned width: 10
caller width: 8
returned count: 2
caller labels: ['draft', 'checked']
```

**Separate the returned value from the caller’s state.**

| Follow the call | `widen(width)` | `attach_label(labels)` |
|---|---|---|
| At entry | Both names refer to the integer `8`. | Both names refer to the list `["draft"]`. |
| Inside | Line 6 rebinds the local name to `10`. Integers are immutable. | Line 11 appends `"checked"` to the shared list in place. |
| Return | Line 15 prints the returned `10`. | Line 12 counts both labels and returns `2`. |
| Afterward | Line 16 prints `8`. The caller never assigned the returned result to its own `width`. | Line 18 shows the caller’s list already contains both strings. |

(change-one-line-and-compare-what-the-caller-sees)=
### Compare list mutation with assignment to a parameter

Replace line 11 with `labels = labels + ["checked"]`. The function
still returns `2`. The last line of output changes.

| Line 11 inside `attach_label` | What happens to the list | Caller prints on line 18 |
|---|---|---|
| `labels.append("checked")` | The two names still refer to the same list. It now has two items. | `caller labels: ['draft', 'checked']` |
| `labels = labels + ["checked"]` | The `+` builds a second list. Only the local name refers to it. | `caller labels: ['draft']` |

Both versions return `2` because `len(labels)` counts the items in the
list that the local name refers to. Looking at the return value alone would miss the
difference. A function’s contract should say whether it changes any
object supplied by its caller.

What if the caller uses the same list twice? Use `labels.append("checked")`
on line 11 and add `print(attach_label(labels), labels)` at the end of
the cell. The second call
starts with two labels. It returns `3` and the list now contains
`['draft', 'checked', 'checked']`. With the `+` version each call would
start with `['draft']` and return `2`.

To make the caller keep the wider value, change line 15 to
`width = widen(width)`. Now the caller reassigns its own name, and
line 16 prints `caller width: 10`.

[Python tutorial · Scopes and namespaces](https://docs.python.org/3.11/tutorial/classes.html#python-scopes-and-namespaces)

(passing-text-between-helpers)=
### Choosing between `split` and `join`

Start with the type of result the caller needs. A helper that separates a
heading into words can return a list for a word counter. A helper that
formats a byline needs to return a single string.

**From a string to a list.** `text.split()` gives a list of words.
A headline can have extra spaces for alignment. Those spaces should add nothing to the word count.

```{code-cell} python
heading = "  Wind   and  Rain "

# Split at runs of whitespace and drop leading and trailing spaces.
words = heading.split()

# Check which words were kept before using their count.
print(words)
print(len(words))
```

Expected output

```text
['Wind', 'and', 'Rain']
3
```

All three words survive the extra spaces. With no argument, `split()`
treats a run of whitespace as one separator and ignores whitespace at
the ends. Try a heading with only spaces. It
prints `[]` and `0` because no words remain.

**From a list to a string.** A report has a list of authors. To print
a byline, put the separator to the left of the dot and pass the list
of strings to `join`.

```{code-cell} python
names = ["Chen", "Silva", "Reed"]

# Put a comma and space between consecutive names.
byline = ", ".join(names)
print(byline)
```

Expected output

```text
Chen, Silva, Reed
```

Three names need two separators. The last name has no trailing comma.
With only `["Chen"]`, the result is `"Chen"`. With `[]`, the result
is `""`.

**When empty fields matter.** Giving `split` an explicit separator
changes how it handles adjacent separators. In a row of instrument
data, two commas in a row can mark a missing field.

| Expression | Result | Why |
|---|---|---|
| `"N   E".split()` | `["N", "E"]` | Repeated whitespace separates two words. |
| `"N,,E".split(",")` | `["N", "", "E"]` | The two commas enclose an empty field. |
| `"".split()` | `[]` | There are no words. |
| `"".split(",")` | `[""]` | There is one empty field. |

Use an explicit separator when empty fields carry meaning. For a CSV
file that allows quoted commas, use {ref}`the CSV reader from Lesson 3 <l03-commas-inside-quoted-fields>`.

**When the width matters**, spaces count as characters. A display has
room for exactly three characters.
Recall {ref}`Lesson 4 on text slices <l04-selecting-one-item-or-a-slice>`. A slice can
shorten a long code. The string method `.ljust(3)` adds spaces on the
right until a short code reaches three characters.

| Original code | First three characters | Padded to a minimum width of three |
|---|---|---|
| `"AB"` | `"AB"[:3]` gives `"AB"` | `"AB".ljust(3)` gives `"AB "` |
| `"WXYZ"` | `"WXYZ"[:3]` gives `"WXY"` | `"WXYZ".ljust(3)` gives `"WXYZ"` |

Each operation starts with the original code. With `·` marking a
space, the padded result in the first row reads `"AB·"`. Python
stores a space there. Slicing alone leaves `"AB"` one character short.
Padding alone leaves `"WXYZ"` one character too long. When you check a
fixed-width field, check `len(field)` and use `repr(field)` to inspect
trailing spaces.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P6.1</strong></a> · Format a line of text to a specified width.</p>

## Decomposition and refactoring

### Find the repeated work in a script

A stopwatch records the start and end of each event in whole seconds
since the timer started. A report displays each duration in minutes
and seconds. The first event begins at 10 and ends at 147. The
second begins at 200 and ends at 260. Predict both durations. One
includes a partial minute and one lasts a whole number of minutes.

```{code-cell} python
# Convert elapsed seconds into whole minutes and remaining seconds.
start, end = 10, 147
total = end - start
minutes = total // 60
seconds = total % 60
print(f"{minutes} min {seconds} sec")

# Repeat the calculation for a second interval.
start, end = 200, 260
total = end - start
minutes = total // 60
seconds = total % 60
print(f"{minutes} min {seconds} sec")
```

```text
2 min 17 sec
1 min 0 sec
```

The first event lasts `147 - 10 = 137` seconds. Two whole minutes
account for 120 seconds, leaving 17. The second lasts exactly
60 seconds, so the remaining seconds field must be zero.

Only the input times change. The script repeats the subtraction, the
conversion and the format. A third event would require another copy of
all four lines. If the report switches to a clock display such as
`2:17`, it would be easy to update one copy and miss another.

Use these two output lines to check each revision. **Refactoring** changes how the
program is organized while preserving what its callers observe. For
this script, both lines should stay exactly the same after each step.
Changing the display comes later.

(l06-extract-one-reusable-function)=
### Extract one reusable function

Turn the values that vary into **parameters**. Give the repeated work
a name that describes what the caller gets. Here `duration_text` returns
a string, so the caller decides where to display it.

```{code-cell} python
def duration_text(start: int, end: int) -> str:
    # Split the elapsed time into whole minutes and the leftover seconds.
    total = end - start
    minutes = total // 60
    seconds = total % 60

    # Build one string for the caller to display.
    return f"{minutes} min {seconds} sec"


# Reuse the same calculation for both intervals.
print(duration_text(10, 147))
print(duration_text(200, 260))
```

Expected output

```text
2 min 17 sec
1 min 0 sec
```

The two calls produce the original two lines. Add
`print(duration_text(300, 363))`. The new event lasts 63 seconds, so the
third line reads `1 min 3 sec`. Adding an event now takes one call.
The conversion and formatting rules each appear once.

(l06-separate-the-calculation-from-the-display)=
### Separate the calculation from the display

**Decomposition** gives each part of a problem a focused job. A
function that calculates numbers can serve several callers if it lets
each one choose how to display the results.

The same timer also drives a scoreboard with **two numeric fields**.
It needs the integers `2` and `17` for the first event. Asking it to
pull numbers back out of `"2 min 17 sec"` would make the scoreboard
depend on the report’s wording.

| Function | Input | What its caller receives for `(10, 147)` |
|---|---|---|
| `elapsed_parts` | Start and end times in seconds | The pair `(2, 17)` for the scoreboard or formatter |
| `duration_text` | The same two times | The report string `"2 min 17 sec"` |

Both functions assume whole-second readings with `0 <= start <= end`.
The helper uses `divmod(total, 60)` from {ref}`Lesson 2 on division and remainder <l02-division-floor-division-and-remainder>`.
It returns the same two integers as `total // 60` and `total % 60`,
in that order, as a single tuple.

:::{admonition} Browser experiment B · Follow the return values
:class: experiment

Run the two report calls. Compare the output with the original script.
Then add `print(elapsed_parts(10, 147))` to inspect what the scoreboard
would receive.
:::

```{code-cell} python
def elapsed_parts(start: int, end: int) -> tuple[int, int]:
    total = end - start
    return divmod(total, 60)  # Whole minutes and leftover seconds.

# Unpack the pair and format both numbers for display.
def duration_text(start: int, end: int) -> str:
    minutes, seconds = elapsed_parts(start, end)
    return f"{minutes} min {seconds} sec"

# Use the same formatter for both intervals.
print(duration_text(10, 147))
print(duration_text(200, 260))
```

Expected output

```text
2 min 17 sec
1 min 0 sec
```

The report format survives the change. The extra call you add prints
the unformatted pair `(2, 17)`. Follow the first report call in execution order.

| Line | What happens |
|---|---|
| 11 | Python needs the result of `duration_text(10, 147)` before it can print. |
| 7 | `duration_text` calls `elapsed_parts(10, 147)` and waits for the pair. |
| 2–3 | The helper computes `147 - 10`, then returns `divmod(137, 60)`, which is `(2, 17)`. |
| 7 | Execution resumes here. Tuple unpacking assigns `2` to `minutes` and `17` to `seconds`. |
| 8 | The formatter returns `"2 min 17 sec"`. |
| 11 | The outer `print` displays the returned string. |

### Change one requirement after checking the refactor

The report now needs a clock display. The colon between the two
fields in the f-string appears on the clock face. The colon inside
`{seconds:02d}` starts a **format specification**. Here `d` displays
a decimal integer, `2` sets a minimum width of two characters and
`0` fills an empty space on the left with a zero. Only the `return`
line in `duration_text` changes. Predict how the new format displays
an interval of exactly one minute.

```{code-cell} python
def elapsed_parts(start: int, end: int) -> tuple[int, int]:
    total = end - start
    return divmod(total, 60)  # Whole minutes and leftover seconds.

# Unpack the pair and format both numbers for display.
def duration_text(start: int, end: int) -> str:
    minutes, seconds = elapsed_parts(start, end)
    return f"{minutes}:{seconds:02d}"

# Use the same formatter for both intervals.
print(duration_text(10, 147))
print(duration_text(200, 260))
```

Expected output

```text
2:17
1:00
```

**What changed for each caller?**

| Elapsed time | Report text | Scoreboard still receives |
|---|---|---|
| 137 seconds | `2:17` | `(2, 17)` |
| 60 seconds | `1:00` | `(1, 0)` |

The formatter displays zero seconds as `00`. At the boundary,
`elapsed_parts(60, 60)` returns `(0, 0)` because no time elapsed.
Calling `duration_text(60, 60)` now gives `"0:00"`.

**Check two rules for any valid input.**

1. The pair must reconstruct `end - start`. Both `2 * 60 + 17` and
   `1 * 60 + 77` give 137 seconds.
2. Seconds must be between 0 and 59. Only `(2, 17)` passes this check.

`duration_text` gave you one place to change the report’s wording.
Separating out `elapsed_parts` let the scoreboard reuse the arithmetic.
If you only needed the text report, the first function might have been enough.

[SWEBook · Refactoring in small steps](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#153-refactoring-under-green-tests)
· [SWEBook · Coupling and cohesion](https://www.swebook.org/chapters/06-design-and-architecture/index.html#622-coupling-and-cohesion)
· [Python · Tuple unpacking](https://docs.python.org/3.11/tutorial/datastructures.html#tuples-and-sequences)

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P6.2</strong></a> · Build a display card using your line formatter.</p>

## Recursion and base cases

### Represent folders and files with lists and strings

Decomposition can give two functions different jobs, such as calculating
a duration and formatting it. **Recursion** is useful when a smaller
part of the problem needs the **same** operation. For example, searching
a folder may require searching a folder inside it.

A search needs to determine whether a folder contains a file named
`"brief.txt"`, either directly or inside any subfolder. The number of
levels can vary. A loop over just the top folder would miss files
farther down.

The example uses exactly two built-in types. Each `str` represents
one file and each `list` represents a folder. Its items are the
entries directly inside that folder. The names `archive`, `flight`,
`empty` and `root` let us refer to those lists in Python.

```{code-cell} python
# Build the innermost folder first, then place it inside its parent.
archive = ["log.csv"]
flight = ["map.pdf", archive]
empty = []
root = [flight, empty, "brief.txt"]
print(root)
```

Expected output

```text
[['map.pdf', ['log.csv']], [], 'brief.txt']
```

This arrangement is a **tree**. The top folder, `root`, has three
**children**. Its first two children are lists and its third is a
string. Each folder or file is a **node**. A file is a **leaf** because
there is nothing inside it to search. The empty folder also has no
children.

```text
root                         list with three entries
├── flight                   list with two entries
│   ├── "map.pdf"            string
│   └── archive              list with one entry
│       └── "log.csv"        string
├── empty                    empty list
└── "brief.txt"              string
```

The expression `root[0][1][0]` reaches `"log.csv"`. The first index
selects `flight`, the second selects `archive`, and the last selects
the file. Try `"log.csv" in root`. It gives `False` because membership
checks the three direct entries. The name is inside `archive`, two
folders deeper. A search function needs to find it without knowing
that path in advance.

### Decide when to stop and when to search a smaller part

Give `contains_file(node, target)` one job. Return `True` if the
target filename occurs anywhere in `node`. Otherwise return `False`.
The same question makes sense for the whole tree, a subfolder or
a single file.

| Input to this call | Decision | Why |
|---|---|---|
| A string such as `"map.pdf"` | **Base case.** Return `node == target`. | One comparison settles the question for this file. |
| An empty list `[]` | **Base case.** Return `False`. | There are no entries to search. |
| A list with entries | **Recursive case.** Call `contains_file` on each child until one returns `True` or all have returned `False`. | Each child represents a smaller part of the same search. |

A **base case** answers the question for the current call without
calling the function again. A **recursive case** uses the answers
from smaller calls. Each step down this finite tree removes a level
from the path still to explore. A file or an empty folder always
ends that path.

### Search every branch until a match

The example accepts only plain strings and lists, so `type(node) is str`
identifies a file. For a search that should accept subclasses of `str`
too, use `isinstance(node, str)`. Compare the two checks in
{ref}`Lesson 2 <l02-read-a-function-s-documentation-with-help>`.

A **frame** holds the local names for one function call. When
`contains_file` calls itself, Python pauses the current call and
starts a new one. The two calls can use the same name for different objects.

<figure class="lesson-flow">
<figcaption>Follow <code>if contains_file(child, target):</code></figcaption>
<ol>
<li><strong>Parent waits</strong><span>In the waiting call, <code>node</code> still refers to <code>root</code>.</span></li>
<li><strong>Child searches</strong><span>In the new call, <code>node</code> refers to <code>flight</code>. This call returns a Boolean.</span></li>
<li><strong>Parent resumes</strong><span>The waiting call uses the returned Boolean as its <code>if</code> condition.</span></li>
</ol>
</figure>

:::{admonition} Browser experiment C · Find a file in a later branch
:class: experiment

Run the search for `"brief.txt"`. Then change only `target` to
`"log.csv"` and finally to `"lost.txt"`. Predict which entries Python
can skip once a call succeeds.
:::

```{code-cell} python
def contains_file(node, target):
    if type(node) is str:  # Compare a filename directly.
        return node == target
    if not node:  # An empty folder contains no matches.
        return False
    # Search inside each child folder or compare a single filename.
    for child in node:
        if contains_file(child, target):
            return True
    return False


# Nest the archive inside the flight folder.
archive = ["log.csv"]
flight = ["map.pdf", archive]
empty = []
root = [flight, empty, "brief.txt"]

# Start the search at the top folder.
target = "brief.txt"
print(contains_file(root, target))
```

Expected output

```text
True
```

The first match is in the top folder. Searching for `"log.csv"` also prints
`True`, this time before the search reaches `empty` or `"brief.txt"`.
Searching for `"lost.txt"` prints `False` only after visiting every entry.
Lines 2–5 handle the two base cases. The string check comes first so
Python compares a filename as a whole. By line 4, `node` must be a
list, so `if not node:` asks whether the folder is empty. Only folders
with at least one entry reach the loop.

**Line 8 is the recursive call.** The search of `root` pauses while
a new call searches `flight`. If `flight` returns `False`, the loop in
`root` moves to `empty` and then to `"brief.txt"`.

**Line 9 can return early.** One match proves the file exists.
A failed search of one child only rules out that child. Line 10
returns `False` after the loop has checked every child.

### Why the loop checks the result before returning

Imagine searching `flight` for `"log.csv"`. The first child is
`"map.pdf"`. The second is `archive`, which contains `"log.csv"`.
The first comparison returns `False` in both versions below.

```{code-cell} python
def contains_file(node, target):
    if type(node) is str:  # Compare a filename directly.
        return node == target
    if not node:  # An empty folder contains no matches.
        return False
    # Search inside each child folder or compare a single filename.
    for child in node:
        if contains_file(child, target):
            return True
    return False


def first_only(node, target):
    if type(node) is str:  # Compare a filename directly.
        return node == target
    if not node:  # An empty folder contains no matches.
        return False
    # Defect: the first answer ends the search, even on a miss.
    for child in node:
        return first_only(child, target)


# Build the innermost folder first, then place it inside its parent.
archive = ["log.csv"]
flight = ["map.pdf", archive]
empty = []
root = [flight, empty, "brief.txt"]

# Compare both searches for the file inside the archive.
target = "log.csv"
print(contains_file(root, target))
print(first_only(root, target))
```

Expected output

```text
True
False
```

In `contains_file`, the first `False` skips the body of the `if`.
The loop tries `archive`, finds `"log.csv"` and returns **`True`**.
In `first_only`, `return` sends **`False`** straight back to the
caller. The search of `flight` ends before it checks `archive`.

In a folder with only one child, such as `archive`, the child's
answer is enough. With several children, **one match proves presence,
but one miss cannot prove absence**.

Change `target` to `"map.pdf"`, then to `"brief.txt"`. Which
file can both versions find?

| Target in `root` | Check each child until a match | Return the first child's result |
|---|---|---|
| `"map.pdf"` | `True` | `True` |
| `"log.csv"` | `True` | `False` |
| `"brief.txt"` | `True` | `False` |

The second version follows only the first child **at every level**.
It searches `root`, then `flight`, then `"map.pdf"` and stops.
Moving the final `return False` inside the loop in `contains_file`
would cause the same early exit on a miss.

(l06-call-stack)=
### Trace the calls and returns

A **stack** follows a **last in, first out** rule. Python uses a **call stack**
to remember unfinished work. Even recursive calls to the same function
have their own local variables and their own places in the loop.

- **Push** · Calling a function adds a frame on top. It records local variables
  and where execution can resume.
- **Pop** · Returning removes that frame and resumes the caller below it.

The interactive trace below uses the original loop that checks each child
until it finds a match. **Choose `brief.txt`.** Read the stack from left to
right with the top on the right.

1. **Step 3** · `root` waits for `flight`, which waits for `"map.pdf"`.
2. **Step 4** · The file comparison returns `False`. Its frame leaves the
   stack, so `flight` can continue with `archive`. The tree still shows
   the result of the completed call.

<div class="l04-map file-search" data-file-search role="group" aria-label="Step through a recursive file search">
<div class="l04-controls" hidden>
<div role="group" aria-label="Target filename"><span>Find</span><button type="button" data-target="brief.txt" aria-pressed="true">brief.txt</button><button type="button" data-target="log.csv" aria-pressed="false">log.csv</button><button type="button" data-target="lost.txt" aria-pressed="false">lost.txt</button></div>
<div role="group" aria-label="Trace navigation"><button type="button" data-move="start">Restart</button><button type="button" data-move="prev">Previous</button><button type="button" data-move="next">Next step</button><button type="button" data-move="last">Finish</button><b data-step></b></div>
</div>
<div class="l04-operation"><code>contains_file(root, "brief.txt")</code></div>
<div class="search-stack" hidden><strong>Call stack</strong><ol aria-label="Active calls from the bottom of the stack to the top"></ol></div>
<ul class="search-tree" aria-label="Folder tree and call results">
<li><div><code>root</code><span>Folder</span><b>True</b></div>
<ul>
<li><div><code>flight</code><span>Folder</span><b>False</b></div>
<ul>
<li><div><code>"map.pdf"</code><span>File</span><b>False</b></div></li>
<li><div><code>archive</code><span>Folder</span><b>False</b></div>
<ul><li><div><code>"log.csv"</code><span>File</span><b>False</b></div></li></ul>
</li>
</ul>
</li>
<li><div><code>empty</code><span>Empty folder</span><b>False</b></div></li>
<li><div><code>"brief.txt"</code><span>File</span><b>True</b></div></li>
</ul>
</li>
</ul>
<div role="status" aria-atomic="true">The first two folders return False. The final filename matches, so the search of root returns True.</div>
</div>

| Target | Files compared, in order | What happens next |
|---|---|---|
| `"brief.txt"` | `"map.pdf"`, `"log.csv"`, `"brief.txt"` | The last file matches. The call for `root` returns `True`. |
| `"log.csv"` | `"map.pdf"`, `"log.csv"` | `archive`, `flight` and `root` each return `True` in that order. Python skips `empty` and `"brief.txt"`. |
| `"lost.txt"` | `"map.pdf"`, `"log.csv"`, `"brief.txt"` | Every file comparison fails. The loop in `root` finishes and returns `False`. |

## Iteration or recursion

### Keep track of unfinished work with a list

A loop can do the same search without making recursive calls. It needs
a place to save work that would otherwise stay in the waiting frames.
Here the list `pending` acts as an **explicit stack**. It holds the
entries still to visit.

Both stacks follow the same last-in, first-out rule. What they store
differs. When the search reaches `"map.pdf"`, the call stack tells us
**who is waiting**. The explicit stack tells us **what to visit next**.

| At the moment `"map.pdf"` is checked | Bottom to top | What happens after a miss |
|---|---|---|
| Python’s search frames | `root`, `flight`, `"map.pdf"` | The file call returns. The loop in `flight` resumes with `archive`. |
| The loop’s `pending` list | `"brief.txt"`, `empty`, `archive` | The loop pops `archive` next. It has already popped `"map.pdf"`. |

Use the right end of a Python list as the top of the stack.
`pending.pop()` removes and returns the last entry. To add work,
decide whether you have one entry or several. Start each row below
with `pending = []` and `node = ["a.txt", "b.txt"]`.

| Operation | New contents of `pending` | What the next `pop()` returns |
|---|---|---|
| `pending.append(node)` | `[["a.txt", "b.txt"]]` | The entire folder |
| `pending.extend(node)` | `["a.txt", "b.txt"]` | `"b.txt"` |
| `pending.extend(node[::-1])` | `["b.txt", "a.txt"]` | `"a.txt"` |

The search needs to visit each child separately. The slice `node[::-1]`
reads the children from last to first. After `extend` adds them in that
order, `"a.txt"` sits at the right end, ready for the next `pop()`.
The loop condition `while pending:` keeps the search going as long as
there’s at least one entry left.

```{code-cell} python
def contains_file_loop(root, target):
    # Start with one folder waiting to be searched.
    pending = [root]
    while pending:
        # Take the most recently added entry.
        node = pending.pop()
        if type(node) is str:
            if node == target:
                return True
        else:
            # Push children in reverse so the leftmost comes off first.
            pending.extend(node[::-1])
    # The stack is empty and no file matched.
    return False


# Place the archive inside the flight folder and start at the root.
archive = ["log.csv"]
flight = ["map.pdf", archive]
empty = []
root = [flight, empty, "brief.txt"]

# Check whether the target is anywhere in the folder tree.
print(contains_file_loop(root, "brief.txt"))
```

Expected output

```text
True
```

The loop finds the same file as the recursive function. How does it
remember where to look next? Read each row from left to right. The item on the **right** will be checked next.

| Point in the loop | `pending` with folder names shown | Next item |
|---|---|---|
| Before the first pass | `[root]` | `root` |
| After opening `root` | `["brief.txt", empty, flight]` | `flight` |
| After opening `flight` | `["brief.txt", empty, archive, "map.pdf"]` | `"map.pdf"` |
| After checking `"map.pdf"` | `["brief.txt", empty, archive]` | `archive` |

To see which files the loop checks, add `print(node)` just above
`if node == target:` at the same indentation. Run the cell. It prints
`map.pdf`, `log.csv` and `brief.txt` before `True`.

Now change `pending.extend(node[::-1])` to `pending.extend(node)` and
run it again. Only `brief.txt` appears before `True`. It was the last
item added when the loop opened `root`, so the first file checked is
already a match.

### Choose a way to keep track of the search

| Folder structure | Where unfinished work lives | What to consider |
|---|---|---|
| Flat list | A loop over the names | Each item is a file. |
| Nested folders, recursive search | One frame per active call | Each folder asks its children the same question. Very deep chains can reach Python’s recursion limit even with correct base cases. |
| Nested folders, iterative search | An explicit `pending` stack | One loop can inspect pending entries without making a call for each level. |

Both approaches to nested folders need memory for unfinished work.

**When may the search stop?** One match proves presence. A result that
depends on every branch needs the remaining children too. Trace each
question through `root` in order, starting with `flight`, then `empty`,
then `"brief.txt"`.

| Question | What the waiting call learns | Result for `root` |
|---|---|---|
| Is `"map.pdf"` present? | `flight` reports a match. The search can stop. | `True` |
| How many files are there? | `flight` contains two files, `empty` contains zero and `"brief.txt"` adds one. | 3 files |
| What is the longest path to a file? | The path to `"log.csv"` goes through `root`, `flight` and `archive`. The path to `"brief.txt"` goes through `root` alone. | 3 folders |

**Two answers of 3, with different units.** Each child returns one
answer to its parent.

- **File count** · `root` adds `2 + 0 + 1`. Each branch can contribute,
  as in {ref}`Lesson 5 on accumulating a total <l05-counting-items-and-adding-values>`.
- **Longest path** · `flight` reports two folders and `root` adds one
  for itself. The empty folder has no path to a file. Revisit
  {ref}`Lesson 5 on keeping the best value <l05-current-and-best-values>`
  and ask which result survives when a shorter path comes next.

Add `"notes.txt"` directly inside `root`. The count increases to 4.
The longest path still passes through 3 folders because the new file’s
path passes through only `root`.

[Python · Lists as stacks](https://docs.python.org/3.11/tutorial/datastructures.html#using-lists-as-stacks)
· [Python · RecursionError](https://docs.python.org/3.11/library/exceptions.html#RecursionError)

An empty folder has no path to a file. In the next exercise you count
nested lists, so even an empty list contributes one level.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P6.3</strong></a> · Trace and repair the depth calculation.</p>

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| The right value prints but the caller receives `None`. | A helper displays or discards the result. | Follow the failing path to its `return`. Inspect what reaches the caller. |
| Running another cell changes a helper’s result. | The helper reads a global name. | Inspect that name before and after the cell. Retry with the same arguments. |
| The caller’s list changes unexpectedly. | A parameter refers to the same list. | Pause at the first mutation. Inspect the list in both call frames. |
| Unpacking fails. | The helper returned `None` or the wrong number of items. | Save the result in one name. Inspect its type and compare its items with the target names. |
| Recursion repeats the same input. | The recursive call searches the same folder again. | In `contains_file`, compare the argument with `node` and `child`. Is the next problem smaller? |
| A search misses later folders. | The first unsuccessful child ends the search. | Check the indentation of `return False`. Try a match in the second folder. |

## Practice and preparation

**Ungraded practice.** In HW2, follow `practice/lesson06.md` and edit `practice/lesson06.py`.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW2 | Follow `lesson06.md` and complete `lesson06.py`. | Due before class at Lesson 9 |
| Check 2 | Review material through Lesson 6 using the provided Python quick reference. | Start of [Lesson 7](lesson07.ipynb) |

(l06-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-06">
<summary><strong>How does a function accept a changing number of arguments?</strong><span>Optional · Ungraded · 5 min</span></summary>

A weather station reports temperatures in °C. One message contains
two readings, 12 and 9. Another contains five. The sender can also attach
labels such as `site="Mesa"` or `shift="day"`. How can one function
accept a varying number of readings and labels?

Python uses stars to **collect** arguments in a function definition and
to **unpack** collections in a call. A positional argument supplies a
value by order. A keyword argument supplies a name and value.

| Syntax | In a function definition | In a call |
|---|---|---|
| `*args` | Collect extra positional arguments into a tuple. | Pass each item as a positional argument. |
| `**kwargs` | Collect extra keyword arguments into a dictionary. | Pass each key and value as a named argument. |

`args` and `kwargs` are conventional names. The stars do the work,
so you can choose names that describe the data. Here `*readings`
and `**labels` take those roles.

```{code-cell} python
# Python packs extra values into a tuple and named ones into a dict.
def record(*readings, **labels):
    print(readings, labels)

# Pass the readings individually and name the site.
record(12, 9, site="Mesa")

# Supply the same arguments from existing collections.
values = [12, 9]
tags = {"site": "Mesa"}
record(*values, **tags)
```

Expected output

```text
(12, 9) {'site': 'Mesa'}
(12, 9) {'site': 'Mesa'}
```

In the last call, `*values` supplies `12` and `9` separately, and
`**tags` supplies `site="Mesa"`. The keys must be strings. Once the
call reaches `record`, `*readings` collects the two numbers into a tuple
and `**labels` collects the keyword argument into a dictionary.

**Try it.** Remove just the star from `*values` in the last call. How many positional arguments reach `record`?

<details class="beyond-answer">
<summary>Check your prediction</summary>

One. The last line becomes `([12, 9],) {'site': 'Mesa'}`.
The list travels as a single argument inside a one-item tuple.
Use this flexibility for genuinely variable inputs. If every call
requires `site`, name it explicitly in the definition so Python can
catch a typo such as `siet=`.

</details>

{ref}`Compare unpacking into zip <l05-beyond>` · [Python · Arbitrary argument lists](https://docs.python.org/3.11/tutorial/controlflow.html#arbitrary-argument-lists)

</details>
