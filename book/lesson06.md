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
| **Interface** | How a caller uses a function | `elapsed_parts(10, 147)` returns `(2, 17)` for 2 minutes and 17 seconds. |
| **Contract** | What the caller must supply and what the function promises | Given start and end times in whole seconds with `end >= start`, `elapsed_parts` returns whole minutes and 0–59 remaining seconds. |
| **Side effect** | A change visible outside the call | Printing a line or appending to a caller’s list |
| **Scope** | Where Python can look up a name | A parameter belongs to the function’s local scope. |
| **Decomposition** | Dividing work into tasks with distinct responsibilities | Calculate elapsed time, format it, then display it. |
| **Refactoring** | Restructuring code while preserving its behavior | Replace repeated arithmetic with a helper. |
| **Recursion** | Solving a problem by calling the same function on a smaller problem | Search a folder by searching each of its entries. |
| **Stack** | A collection where the last item added is the first one removed (last in, first out) | `pending.append(item)` adds to the top. `pending.pop()` removes the top item. |
| **Call stack** | The stack of active function calls, including callers waiting for results | When `root` is waiting for the search of `flight`, the call for `flight` is above the call for `root`. |
| **Base case** | An input the function can handle without calling itself | Compare a filename directly with the target. |
| **Recursive case** | An input whose answer depends on a call to the same function on a smaller input | Search one subfolder before moving to the next entry. |

### Keywords and built-in functions

| Syntax | Meaning in a function |
|---|---|
| `def` | Defines the function. The parameter list names the inputs each call receives. |
| `return` | Ends the current call and sends a value back to the caller. |
| `None` | Can signal that a result is absent. Python also returns `None` when a function reaches the end without returning a value. |
| `type(node) is str` | Check whether the exact type of this entry is `str`. Even an empty string has that type. |
| `divmod(total, 60)` | Returns the quotient and remainder as a pair of integers when `total` is an integer. |
| `words = heading.split()` | Return a list of words separated by whitespace. |
| `", ".join(names)` | Return a single string with a comma and space between names. |
| `pending.extend(items)` | Add each item to the end of the list. |
| `pending.pop()` | Removes and returns the last item in a nonempty list. |

## Function interfaces

(l06-the-caller-s-view-of-a-function)=
### The caller's view of a function

A timer reports whole minutes and seconds. Its display uses two fields,
but your calculation needs a single duration. Predict what
`travel_seconds(2, 17)` returns.

```python
def travel_seconds(minutes: int, seconds: int) -> int:
    return minutes * 60 + seconds
```

<div class="syntax-strip" role="group" aria-label="Function interface: name, parameter bindings, returned result."><code>def <span class="syntax-result">travel_seconds</span>(<span class="syntax-iterate">minutes, seconds</span>):<br>&nbsp;&nbsp;&nbsp;&nbsp;return <span class="syntax-select">minutes * 60 + seconds</span></code><div class="syntax-key"><span class="syntax-result">one responsibility</span><span class="syntax-iterate">inputs available inside this call</span><span class="syntax-select">value passed back to the caller</span></div></div>

The call converts two minutes to 120 seconds, adds 17 seconds and
returns `137`. To use this function, a caller needs the units, the
order of the arguments and the meaning of the return value. You can
change the calculation inside the function as long as it still meets
that contract.

Suppose the input rules guarantee that `minutes` is nonnegative and
`seconds` is between 0 and 59. Both `travel_seconds(2, 17)` and
`travel_seconds(17, 2)` meet those rules. The second call returns
`1022` because Python treats 17 as minutes. The `int` hints cannot
detect swapped units or enforce a range. Writing
`travel_seconds(minutes=2, seconds=17)` makes the units visible at
the call site.

### Printing a value and returning it

Both programs display `READY`. Predict the value assigned to `result`
in each one, then check which program can use `result + "!"`.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Display as a side effect
:class-card: comparison-card

```python
def announce(label):
    print(label.upper())

result = announce("ready")
# prints READY; result is None
```

The caller sees output but receives no useful value.
:::
:::{grid-item-card} Return data for reuse
:class-card: comparison-card

```python
def uppercase_label(label):
    return label.upper()

result = uppercase_label("ready")
print(result)
```

The caller decides whether to print, save, or combine the result.
:::
::::

The first function reaches the end of its body after printing, so the
caller receives `None`. Adding a string to `None` raises `TypeError`.
The second returns the string `"READY"`. Change its last line to
`print(result + "!")` and the output becomes `READY!`.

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

In `scale(3, rate=2)`, the keyword argument `rate=2` gives a value to
the parameter for this call. Predict the value of `rate` inside `scale`
and again after the call returns.

```{code-cell} python
rate = 7

def scale(value, rate):
    return value * rate

print(scale(3, rate=2))
print(rate)
```

The local `rate` holds 2, so the body multiplies 3 by 2 and returns
`6`. The last line looks up the global `rate`, which still holds `7`.

Change the call to `scale(3, rate=rate)`. On the right of `=` the caller
looks up its own `rate` and finds 7. On the left, `rate` identifies
the parameter that will receive it. The two lines now display `21`
and `7`.

Calling `scale(3)` raises `TypeError` before the body runs. The function
requires a second argument. Python never fills in a missing argument
by searching for a global name with the same spelling.

### Rebinding a name or mutating an object

Recall {ref}`Lesson 4 on aliases <l04-which-list-does-the-assignment-change>`. At the start of a call, the parameter and
the caller’s argument refer to the **same object**. The two names
belong to different scopes. To
predict what the caller will see, look at what the function changes.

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

def widen(width):
    width = width + 2
    return width

def attach_label(labels):
    labels.append("checked")
    return len(labels)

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

**Line 5 changes the local name.** The caller’s `width` and the parameter
`width` both start out referring to the integer `8`. Integers are immutable. The expression
`width + 2` gives a different integer, `10`, and the assignment makes
only the function’s `width` refer to it. Line 12 prints the returned
`10`. It never assigns that result to the caller’s `width`, so line 13
still prints `8`.

**Line 9 changes the shared list.** Python passes a reference to the
caller’s list into `attach_label`. The call to `append` adds `"checked"`
to that list in place. By the time line 10 counts the labels, the
caller’s list already contains both strings. The function returns the
integer `2`, and the caller sees the updated list on line 15.

### Change one line and compare what the caller sees

Replace line 9 with `labels = labels + ["checked"]`. The function
still returns `2`. The last line of output changes.

| Line 9 inside `attach_label` | What happens to the list | Caller prints on line 15 |
|---|---|---|
| `labels.append("checked")` | The two names still refer to the same list. It now has two items. | `caller labels: ['draft', 'checked']` |
| `labels = labels + ["checked"]` | The `+` builds a second list. Only the local name refers to it. | `caller labels: ['draft']` |

Both versions return `2` because `len(labels)` counts the items in the
list that the local name refers to. Looking at the return value alone would miss the
difference. A function’s contract should say whether it changes any
object supplied by its caller.

To make the caller keep the wider value, change line 12 to
`width = widen(width)`. Now the caller reassigns its own name, and
line 13 prints `caller width: 10`.

[Python tutorial · Scopes and namespaces](https://docs.python.org/3.11/tutorial/classes.html#python-scopes-and-namespaces)

(passing-text-between-helpers)=
### Choosing between `split` and `join`

Start with the type of result the caller needs. A word counter needs a
list of words. A report heading needs a single string.

**From a string to a list.** A headline can have extra spaces for
alignment. Those spaces should add nothing to the word count.

```{code-cell} python
heading = "  Wind   and  Rain "
words = heading.split()
print(words)
print(len(words))
```

Line 3 prints `['Wind', 'and', 'Rain']` and line 4 prints `3`. With no
argument, `split()` treats a run of whitespace as one separator and
ignores whitespace at the ends. Try a heading with only spaces. It
contains zero words.

**From a list to a string.** A report has a list of authors. To print
a byline, put the separator to the left of the dot and pass the list
of strings to `join`.

```{code-cell} python
names = ["Chen", "Silva", "Reed"]
byline = ", ".join(names)
print(byline)
```

The result is `Chen, Silva, Reed`. Three names need two separators.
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
three spaces for a code. Recall {ref}`Lesson 4 on text slices <l04-selecting-one-item-or-a-slice>`. A slice can
shorten a long code. The string method `.ljust(3)` adds spaces on the
right until a short code reaches three characters.

| Original code | First three characters | Padded to a minimum width of three |
|---|---|---|
| `"AB"` | `"AB"[:3]` gives `"AB"` | `"AB".ljust(3)` gives `"AB "` |
| `"WXYZ"` | `"WXYZ"[:3]` gives `"WXY"` | `"WXYZ".ljust(3)` gives `"WXYZ"` |

Each operation starts with the original code. With `·` marking a
space, the padded result in the first row reads `"AB·"`. Python
stores a space there. Which operation alone could leave the field too short?
Which could leave it too long?

<p class="l01-practice"><strong>Try P6.1</strong> · In <code>practice/lesson06.md</code>, format text to a specified width.</p>

## Decomposition and refactoring

### Find the repeated work in a script

A stopwatch records the start and end of each event in whole seconds
since the timer started. A report displays each duration in minutes
and seconds. The first event begins at 10 and ends at 147. The
second begins at 200 and ends at 260.

```{code-cell} python
start, end = 10, 147
total = end - start
minutes = total // 60
seconds = total % 60
print(f"{minutes} min {seconds} sec")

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
    total = end - start
    minutes = total // 60
    seconds = total % 60
    return f"{minutes} min {seconds} sec"

print(duration_text(10, 147))
print(duration_text(200, 260))
```

The two calls produce the original two lines. Add
`print(duration_text(300, 363))`. The new event lasts 63 seconds, so the
third line reads `1 min 3 sec`. Adding an event now takes one call.
The conversion and formatting rules each appear once.

(l06-separate-the-calculation-from-the-display)=
### Separate the calculation from the display

The same timer also drives a scoreboard with **two numeric fields**.
It needs the integers `2` and `17` for the first event. Asking it to
pull numbers back out of `"2 min 17 sec"` would make the scoreboard
depend on the report’s wording.

**Decomposition** means giving each part of the problem a focused
job. The calculation can serve both the scoreboard and the report
if it returns the two numbers before anyone formats them.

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
    return divmod(total, 60)

def duration_text(start: int, end: int) -> str:
    minutes, seconds = elapsed_parts(start, end)
    return f"{minutes} min {seconds} sec"

print(duration_text(10, 147))
print(duration_text(200, 260))
```

The report still displays `2 min 17 sec` and `1 min 0 sec`. The added
call prints `(2, 17)`. Follow the first report call in execution order.

| Line | What happens |
|---|---|
| 9 | Python needs the result of `duration_text(10, 147)` before it can print. |
| 6 | `duration_text` calls `elapsed_parts(10, 147)` and waits for the pair. |
| 2–3 | The helper computes `147 - 10`, then returns `divmod(137, 60)`, which is `(2, 17)`. |
| 6 | Execution resumes here. Tuple unpacking assigns `2` to `minutes` and `17` to `seconds`. |
| 7 | The formatter returns `"2 min 17 sec"`. |
| 9 | The outer `print` displays the returned string. |

### Change one requirement after checking the refactor

The report now needs a clock display. The colon between the two
fields in the f-string appears on the clock face. The colon inside
`{seconds:02d}` starts a **format specification**. Here `d` displays
a decimal integer, `2` sets a minimum width of two characters and
`0` fills an empty space on the left with a zero. Change only line 7.

```python
    return f"{minutes}:{seconds:02d}"
```

The report now prints `2:17` and `1:00`. The second duration has zero
seconds, so the formatter displays `00`.
The scoreboard still receives `(2, 17)` and `(1, 0)` from `elapsed_parts`.

For a boundary check, try `elapsed_parts(60, 60)`. No time elapsed,
so the pair is `(0, 0)`. For any valid input, the minutes and seconds
must reconstruct `end - start` and the seconds must be between 0 and
59. Both `(2, 17)` and `(1, 77)` add up to 137 seconds, but only the
first pair satisfies both rules.

The first extraction removed duplication. The second gave two
callers access to the same calculation. If the report were the only
caller and it always needed text, the one-function version might be
enough.

[SWEBook · Refactoring in small steps](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#153-refactoring-under-green-tests)
· [SWEBook · Coupling and cohesion](https://www.swebook.org/chapters/06-design-and-architecture/index.html#622-coupling-and-cohesion)
· [Python · Tuple unpacking](https://docs.python.org/3.11/tutorial/datastructures.html#tuples-and-sequences)

<p class="l01-practice"><strong>Try P6.2</strong> · In <code>practice/lesson06.md</code>, build a display card with your line helper.</p>

## Recursion and base cases

### Represent folders and files with lists and strings

A search needs to determine whether a folder contains a file named
`"brief.txt"`, either directly or inside any subfolder. The number of
levels can vary. A loop over just the top folder would miss files
farther down.

The example uses exactly two built-in types. Each `str` represents
one file and each `list` represents a folder. Its items are the
entries directly inside that folder. The names `archive`, `flight`,
`empty` and `root` let us refer to those lists in Python.

```python
archive = ["log.csv"]
flight = ["map.pdf", archive]
empty = []
root = [flight, empty, "brief.txt"]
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
the file. A search function must find a file without knowing its path
in advance.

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

When `contains_file` calls itself, Python pauses the current call
and starts a new one. Each call has its own **frame** with its own
local names. When the search of `root` pauses to search `flight`,
the name `node` refers to `root` in the waiting frame and `flight`
in the new frame.

Read `if contains_file(child, target):` in two steps. Wait for the
child call to return a Boolean, then use that Boolean as the condition
in the waiting call.

:::{admonition} Browser experiment C · Find a file in a later branch
:class: experiment

Run the search for `"brief.txt"`. Then change only `target` to
`"log.csv"` and finally to `"lost.txt"`. Predict which entries Python
can skip once a call succeeds.
:::

```{code-cell} python
def contains_file(node, target):
    if type(node) is str:
        return node == target
    if not node:
        return False

    for child in node:
        if contains_file(child, target):
            return True
    return False

archive = ["log.csv"]
flight = ["map.pdf", archive]
empty = []
root = [flight, empty, "brief.txt"]
target = "brief.txt"
print(contains_file(root, target))
```

The first run prints `True`. Lines 2–5 handle the two base cases.
The string check comes first so a filename is compared as a whole.
Only lists reach the loop.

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

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Search every child until a match
:class-card: comparison-card

```python
for child in node:
    if contains_file(child, target):
        return True
return False
```

`False` skips the body of the `if`. The loop tries `archive`,
finds `"log.csv"` and returns **`True`**.
:::
:::{grid-item-card} Stop after the first child
:class-card: comparison-card

```python
for child in node:
    return contains_file(child, target)
```

`return` sends **`False`** straight back to the caller. The
search of `flight` is over. It never checks `archive`.
:::
::::

In a folder with only one child, such as `archive`, the child's
answer is enough. With several children, **one match proves presence,
but one miss cannot prove absence**.

Run the original search with `target = "map.pdf"`, then with
`target = "log.csv"`. Now replace lines 7–10 with the two lines
from the second version, keeping the `for` indented inside the
function. Repeat both searches.

| Target in `root` | Check each child until a match | Return the first child's result |
|---|---|---|
| `"map.pdf"` | `True` | `True` |
| `"log.csv"` | `True` | `False` |
| `"brief.txt"` | `True` | `False` |

The second version follows only the first child **at every level**.
It searches `root`, then `flight`, then `"map.pdf"` and stops.
Moving line 10 inside the original loop would cause the same early
exit on a miss. Restore the original loop for the trace.

(l06-call-stack)=
### Trace the calls and returns

A **stack** is a standard data structure with a **last in, first out**
rule. Adding an item to the top is a *push*. Removing the top item
is a *pop*. The most recently added item comes off first.

Python uses a **call stack** to remember unfinished work. Each call
pushes a **frame** containing its local variables and the place where
execution can resume. When the call returns, Python pops its frame
and resumes the caller immediately below it. Recursive calls to the
same function each have their own frame and their own place in the loop.

Read the call stack from left to right. The rightmost frame is on top.
Choose `brief.txt` and advance to step 3. The stack shows the search
of `root` waiting for `flight`, which is waiting for `"map.pdf"`.
At step 4 the file comparison returns `False`. Its frame leaves the
stack, so `flight` can continue with `archive`. The tree keeps the
result of each completed call visible.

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

The search needs to visit each child separately. Reversing the order
before `extend` puts the first child on top, ready for the next pass.

```{code-cell} python
def contains_file_loop(root, target):
    pending = [root]
    while pending:
        node = pending.pop()
        if type(node) is str:
            if node == target:
                return True
        else:
            pending.extend(node[::-1])
    return False

archive = ["log.csv"]
flight = ["map.pdf", archive]
empty = []
root = [flight, empty, "brief.txt"]
print(contains_file_loop(root, "brief.txt"))
```

The loop prints `True`. Read each row from left to right. The item on
the **right** will be checked next.

| Point in the loop | `pending` with folder names shown | Next item |
|---|---|---|
| Before the first pass | `[root]` | `root` |
| After opening `root` | `["brief.txt", empty, flight]` | `flight` |
| After opening `flight` | `["brief.txt", empty, archive, "map.pdf"]` | `"map.pdf"` |
| After checking `"map.pdf"` | `["brief.txt", empty, archive]` | `archive` |

Remove `[::-1]` on line 9. Now `"brief.txt"` is the last item added
when the loop opens `root`, so the first file it checks is already a
match. The order changed, but both versions correctly report that the
file exists.

### Choose a way to keep track of the search

For a flat list of filenames, a simple loop is enough. For nested
folders, some readers find recursion intuitive because searching a
folder means doing the same search on its children. Others find it
easier to follow one loop and inspect `pending` than to keep track of
several calls that are paused at the same line.

An explicit stack also lets the loop search a very deep folder chain
without making a new Python call for each level. The recursive version
can hit Python’s recursion limit even with correct base cases. Both
approaches need memory for unfinished work.

The search can stop at the first match. A calculation that needs
information from every branch must finish checking the remaining
children before returning its answer.

Trace three questions through the same `root` folder. Follow the
children in order, starting with `flight`, then `empty`, then `"brief.txt"`.

| Question | What the waiting call learns | Result for `root` |
|---|---|---|
| Is `"map.pdf"` present? | `flight` reports a match. The search can stop. | `True` |
| How many files are there? | `flight` contains two files, `empty` contains zero and `"brief.txt"` adds one. | 3 files |
| What is the longest path to a file? | The path to `"log.csv"` goes through `root`, `flight` and `archive`. The path to `"brief.txt"` goes through `root` alone. | 3 folders |

Each call returns one answer to the folder that asked. For the file
count, `root` combines the answers as `2 + 0 + 1`. For the longest
path, `flight` reports two folders on its deepest path to a file.
The waiting call adds one for `root` itself. The empty folder has
no path to a file.

Both calculations give 3. Imagine adding a file directly inside
`root`. Only the file count increases. As in
{ref}`Lesson 5 on accumulating a total <l05-counting-items-and-adding-values>`, each branch can contribute to
the count. For a longest path, revisit {ref}`Lesson 5 on keeping the best value <l05-current-and-best-values>`
and ask which result survives when a shorter path comes next.

[Python · Lists as stacks](https://docs.python.org/3.11/tutorial/datastructures.html#using-lists-as-stacks)
· [Python · RecursionError](https://docs.python.org/3.11/library/exceptions.html#RecursionError)

<p class="l01-practice"><strong>Try P6.3</strong> · In <code>practice/lesson06.md</code>, trace the deepest path through nested containers.</p>

## Troubleshooting

| Symptom | What to inspect |
|---|---|
| The right value prints but the caller receives `None`. | Trace the return path. Look for a call that prints or discards a result instead of returning it. |
| A helper works only after another cell runs. | Look for an input read from a global name. Supply it as a parameter. |
| The caller’s list changes unexpectedly. | Inspect names pointing to the same list before the first mutation. |
| Unpacking fails. | Inspect the helper’s actual result, its type and the number of values. |
| Recursion repeats the same input. | Check that line 8 passes `child` to the next call. Passing `node` would search the same folder again. |
| A search misses files in later folders. | Check the indentation of `return False`. A failed child should leave the loop free to check the next entry. |

## Assignments and submission

| Work in HW2 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson06.md` and `practice/lesson06.py` | `python check.py --practice 6` |
| Homework | `lesson06.md` and `lesson06.py` | `python check.py --lesson 6` |

**HW2 is due before class at Lesson 9.**

**Next lesson** · [Debugging and explicit error policies](lesson07.ipynb)
begins with **Check 2** on material through Lesson 6. Bring the
provided Python quick reference.
