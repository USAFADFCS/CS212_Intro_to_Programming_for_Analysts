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

A timing report turns 137 seconds into `2 min 17 sec`. One function
can split the duration into two numbers. Another can format those
numbers as text. The caller can decide where to display that text.
Separating these jobs lets you change the display format without
rewriting the arithmetic.

| Term | Meaning | Example |
|---|---|---|
| **Interface** | How a caller uses a function | `split_seconds(137)` returns a pair of integers. |
| **Contract** | What the caller must supply and what the function promises | For nonnegative whole seconds, the second part of the pair is between 0 and 59. |
| **Side effect** | A change visible outside the call | Printing a line or appending to a caller’s list |
| **Scope** | Where Python can look up a name | A parameter belongs to the function’s local scope. |
| **Decomposition** | Dividing work into tasks with distinct responsibilities | Split the duration, format it, then display it. |
| **Refactoring** | Restructuring code while preserving its behavior | Replace repeated arithmetic with a helper. |
| **Recursion** | Solving a problem by calling the same function on a smaller problem | Follow a nested list to its first label. |

### Keywords and built-in functions

| Syntax | Meaning in a function |
|---|---|
| `def` | Defines the function. The parameter list names the inputs each call receives. |
| `return` | Ends the current call and sends a value back to the caller. |
| `None` | Can signal that a result is absent. Python also returns `None` when a function reaches the end without returning a value. |
| `isinstance(node, str)` | Returns `True` if `node` is a string, including an empty string. |
| `len(node)` | For a list, counts its immediate elements. A nested list counts as one element. |

Use the rocket menu and choose **Live Code** to edit the examples. Each
cell runs independently. See {ref}`Browser help <browser-live>` for
startup and offline options. In **HW2**, edit `practice/lesson06.py` for
practice. Keep graded work in the separate `lesson06.py` at the root.

## Function interfaces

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
name. Predict the value of `rate` inside `scale` and again after the
call returns.

```{code-cell} python
rate = 7

def scale(value, rate):
    return value * rate

print(scale(3, rate=2))
print(rate)
```

In `scale(3, rate=2)`, the keyword argument gives the local parameter
`rate` the value 2. The body multiplies 3 by 2 and returns `6`. The
last line looks up the global `rate`, which still holds `7`.

Change the call to `scale(3, rate=rate)`. On the right of `=` the caller
looks up its own `rate` and finds 7. On the left, `rate` identifies
the parameter that will receive it. The two lines now display `21`
and `7`.

Calling `scale(3)` raises `TypeError` before the body runs. The function
requires a second argument. Python never fills in a missing argument
by searching for a global name with the same spelling.

### Rebinding a name or mutating an object

When a function starts, each parameter refers to the object supplied
by its caller. An assignment inside the function can make the local
name refer to a different object. **Mutation** changes the object itself.
Every name referring to that object can observe the change.

<div class="object-visual" role="group" aria-label="The caller's width is 8. The function parameter initially refers to 8 and is then rebound to 10. Returning 10 does not rebind the caller's width."><div class="object-labels"><code>caller: width</code><span>→</span><code>local: width</code><span>→</span></div><div class="object-list"><span class="visual-caption">separate name bindings</span><div class="slots"><span><small>caller</small><b>8</b></span><span><small>local after +2</small><b>10</b></span></div></div><div class="object-binding"><code>return width</code><strong>10</strong><span>caller chooses where to store the result</span></div></div>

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

| Call | Returned result | State visible to the caller |
|---|---|---|
| `widen(width)` | `10` | `width` still refers to `8`. |
| `attach_label(labels)` | `2` | `labels` now contains `["draft", "checked"]`. |

Line 5 assigns a new integer to the local name `width`. The caller
prints that integer and keeps its own `width` bound to 8. Line 9
appends to the very list the caller supplied, so both the function
and its caller see the new label.

Try these edits separately.

- Replace `print("returned width:", widen(width))` with
  `width = widen(width)`. The caller now saves the return value.
  The next line displays `caller width: 10`.
- Restore the cell and change `labels.append("checked")` to
  `labels = labels + ["checked"]`. The `+` builds a new list. The
  local name `labels` now refers to that two-item list, so the function
  still returns 2. The caller's `labels` still refers to the original
  list containing only `"draft"`.

[Python tutorial · Scopes and namespaces](https://docs.python.org/3.11/tutorial/classes.html#python-scopes-and-namespaces)

<p class="l01-practice"><strong>Try P6.1</strong> in <code>practice/lesson06.md</code> to return formatted text using a width supplied by the caller.</p>

## Decomposition and refactoring

### Return a pair and unpack it

An event log stores the total duration in seconds. The display needs
whole minutes and leftover seconds. Predict the quotient and remainder
when Python divides 137 by 60.

```{code-cell} python
def split_seconds(total):
    return total // 60, total % 60

minutes, seconds = split_seconds(137)
print(minutes, seconds)
```

The quotient `137 // 60` gives 2 full minutes. The remainder `137 % 60`
gives 17 seconds. The comma in the `return` statement groups the two
numbers into one **tuple**. Line 4 unpacks that tuple in order, so
`minutes` is 2 and `seconds` is 17. The last line prints `2 17`.

Try `split_seconds(60)` and `split_seconds(0)`. Both inputs are exact
multiples of 60, so both remainders are zero. The pairs are `(1, 0)`
and `(0, 0)`.

Two conditions together check the conversion.

1. `minutes * 60 + seconds` must reproduce the original duration.
   For 137, both `(2, 17)` and `(1, 77)` pass this check.
2. The leftover seconds must satisfy `0 <= seconds < 60`. This rules
   out `(1, 77)` because 77 seconds contains another whole minute.

[Python tutorial · Tuples and unpacking](https://docs.python.org/3.11/tutorial/datastructures.html#tuples-and-sequences)

### Extract the repeated work

Consider a report that displays the durations of two events. Look for
the calculation and formatting rules that the two lines share.

```python
first = 137
second = 60
print(f"{first // 60} min {first % 60} sec")
print(f"{second // 60} min {second % 60} sec")
```

If the display changes to `2:17`, both lines need editing. Separate
the arithmetic from the text so each rule has one place to change.

| Function | Receives | Returns or displays |
|---|---|---|
| `split_seconds` | Total seconds | A pair of integers such as `(2, 17)` |
| `duration_text` | Total seconds | A string such as `"2 min 17 sec"` |
| Caller | The formatted string | Displays it or saves it to the report |

:::{admonition} Browser experiment B · Follow a result through calls
:class: experiment

Predict both outputs for 137 seconds. Count how often `split_seconds`
runs, including calls made by another function. Change `total` to 60,
then 0. Compare the returned pair with the formatted text in each run.
:::

```{code-cell} python
def split_seconds(total):
    return total // 60, total % 60

def duration_text(total):
    minutes, seconds = split_seconds(total)
    return f"{minutes} min {seconds} sec"

total = 137
print("helper result:", split_seconds(total))
try:
    print("composed result:", duration_text(total))
except TypeError as error:
    print("Caller could not unpack the helper result:", type(error).__name__)
```

The example calls `split_seconds` twice. Line 9 calls it directly to
show the pair. Line 11 calls `duration_text`, which needs its own pair.
Follow that second path in execution order.

| Line | What happens for 137 seconds |
|---|---|
| 11 | The caller asks `duration_text` for text. |
| 5 | `duration_text` calls `split_seconds` and waits for the pair. |
| 2 | `split_seconds` returns `(2, 17)` to the waiting call. |
| 5 | `duration_text` binds its local `minutes` to 2 and `seconds` to 17. |
| 6 | The call returns `"2 min 17 sec"`. |
| 11 | The caller displays `composed result: 2 min 17 sec`. |

For 60 seconds, the helper returns `(1, 0)` and the formatter returns
`"1 min 0 sec"`. For 0 seconds, they return `(0, 0)` and `"0 min 0 sec"`.

Restore `total = 137` and change line 2 to `print(total // 60, total % 60)`.
The helper now prints `2 17` each time it runs. The first call also
produces `helper result: None` because the helper has no `return`.
In the second call, line 5 tries to unpack `None` into two names.
Python raises `TypeError` and the `except` block reports the failure.
[Lesson 7](lesson07.ipynb) explains how that handler works. Restore
the `return` before continuing.

### Check the refactor

Replace the two original report lines with `print(duration_text(first))`
and `print(duration_text(second))` in a script containing the helper
definitions. Keep `first = 137` and `second = 60`. Check that the
new version still displays `2 min 17 sec` and `1 min 0 sec`.

Changing the **format** is a separate step. Try returning
`f"{minutes}:{seconds:02d}"` from `duration_text`. The format code
`02d` displays an integer in at least two positions with leading zeros
when needed. For 60 seconds, `duration_text` now returns `"1:00"`.
The tests for `split_seconds` still apply because the arithmetic and
the pair `(1, 0)` stay the same.

<p class="l01-practice"><strong>Try P6.2</strong> in <code>practice/lesson06.md</code> to compose a display card from the line helper you wrote in P6.1.</p>

## Recursion and base cases

### Recognize a smaller problem

A **tree** can represent the sections of a document. In this example
a **node** is either a string or a list of nodes. A string is a
**leaf**, a label with no children. The elements directly inside a list
are its **children**. Children of the same parent are **siblings**.

```text
outer list
├── nested list
│   ├── nested list
│   │   └── "appendix"
│   └── "notes"
└── "cover"
```

Follow the first child at every level until you reach a label or run
out of children. A **base case** returns a result without another
call. A **recursive case** calls the same function on a smaller input.

| Current node | Action | Reason |
|---|---|---|
| A string | Return the string. | The search reached a label. |
| An empty list | Return `None`. | There is no first child. |
| A nonempty list | Return the result of searching `node[0]`. | The first child is one level closer to the end of this path. |

For a finite tree, each move down a level leaves fewer levels to
explore. This progress is what makes the recursion reach a base case.

### Trace the calls and returns

:::{admonition} Browser experiment C · A smaller problem at each call
:class: experiment

Predict the number and order of the `visit:` lines. Count a visit
only when the function receives a node as its argument. A printed
list can contain many labels.
:::

```{code-cell} python
def first_branch_label(node):
    print("visit:", node)
    if isinstance(node, str):
        return node
    if not node:
        return None
    return first_branch_label(node[0])

tree = [[["appendix"], "notes"], "cover"]
print("result:", first_branch_label(tree))
```

| Call | Local `node` | Next action |
|---|---|---|
| 1 | Whole outer list | Wait for call 2. |
| 2 | `[["appendix"], "notes"]` | Wait for call 3. |
| 3 | `["appendix"]` | Wait for call 4. |
| 4 | `"appendix"` | Return the label. |

Each call has its own **frame**, a record of its local names and where
execution should resume. The four `visit:` lines appear in order
1 → 2 → 3 → 4. Only `"appendix"` receives a call of its own among
the three labels. The other labels, `"notes"` and `"cover"`, appear in
the printed lists but lie off the first-child path.

Call 4 returns `"appendix"` to call 3. Each waiting call returns the
same string to its own caller, in order 3 → 2 → 1. The final line
displays `result: appendix`.

Replace `return first_branch_label(node[0])` with just
`first_branch_label(node[0])`. The visits stay the same. The leaf
returns its string, but the waiting call discards it and reaches the
end of its body. The outermost caller now receives `None`.

### Stopping at an empty first branch

Both trees below contain `"cover"`. Predict whether either call will
reach that label.

```{code-cell} python
def first_branch_label(node):
    if isinstance(node, str):
        return node
    if not node:
        return None
    return first_branch_label(node[0])

print(first_branch_label([[["appendix"]], "cover"]))
print(first_branch_label([[], "cover"]))
```

The first call prints `appendix`. The second follows the first child
to `[]`, hits the empty-list base case and returns `None`. A request
for the **first available label anywhere** would require a different
search that could continue to the next sibling.

Change the first child in the second call from `[]` to `""`. The output
is now a blank line. Use `print(repr(first_branch_label(["", "cover"])))`
to see the empty string as `''`. The string check must come first
because both `""` and `[]` have a false truth value.

## Iteration or recursion

### Follow a single path

These implementations follow the same path through the tree. Compare
what changes after one step.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Loop · Update the current node
:class-card: comparison-card

```python
def first_branch_label(node):
    while isinstance(node, list):
        if not node:
            return None
        node = node[0]
    return node
```

One frame keeps the current node.
:::
:::{grid-item-card} Recursion · Enter a new call
:class-card: comparison-card

```python
def first_branch_label(node):
    if isinstance(node, str):
        return node
    if not node:
        return None
    return first_branch_label(node[0])
```

Each new frame holds its own node while its caller waits.
:::
::::

For a single path the loop can replace `node` at each step. It needs
only the current node. Recursion keeps a separate frame for each
waiting call. A sufficiently deep chain can exceed Python’s recursion
limit and raise `RecursionError` even when each step moves closer to a
leaf.

### Visit every branch

Now suppose a report needs **all** labels in document order. After
visiting `"appendix"`, the program must remember where to resume
so it can visit `"notes"` and then `"cover"`. One way to keep track is
to loop over the children of a list and handle each child with a
recursive call. Each waiting call remembers its place in its own loop.

```text
handle a leaf directly
for each child of a container:
    ask the same question of that child
combine the child answers
return the container's answer
```

In the diagram, the first nested list contributes `"appendix"` and
`"notes"` in order. The outer list adds `"cover"` last. An empty list
contributes no labels.

Move `"cover"` to the front of the outer list. Visiting every branch
now gives `"cover"`, `"appendix"`, `"notes"` in that order. The path to
`"appendix"` still passes through three lists. Reordering siblings
changes which branch you visit first while leaving the depth of each
branch unchanged.

[Python · RecursionError](https://docs.python.org/3.11/library/exceptions.html#RecursionError)

<p class="l01-practice"><strong>Try P6.3</strong> in <code>practice/lesson06.md</code> to trace the deepest path through nested containers.</p>

## Troubleshooting

| Symptom | What to inspect |
|---|---|
| The right value prints but the caller receives `None`. | Trace the return path. Look for a call that prints or discards a result instead of returning it. |
| A helper works only after another cell runs. | Look for an input read from a global name. Supply it as a parameter. |
| The caller’s list changes unexpectedly. | Inspect names pointing to the same list before the first mutation. |
| Unpacking fails. | Inspect the helper’s actual result, its type and the number of values. |
| Recursion repeats the same input. | Check which child the next call receives and whether a base case can handle it. |
| A recursive result omits later siblings. | Check whether the function returns from inside a loop before the remaining children run. |

## Assignments and submission

Save your work and run checks from the **HW2 root**.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson06.md` and `practice/lesson06.py` | `python check.py --practice 6` |
| Graded homework | `lesson06.md` and `lesson06.py` | `python check.py --lesson 6` |

Record any assistance under **Lesson 6** in `DOCUMENTATION.md`.
Review your edits, commit and push. **HW2 is due before class at Lesson 9**.

**Next lesson** · [Debugging and explicit error policies](lesson07.ipynb)
begins with **Check 2** on material through Lesson 6. Bring the
provided Python quick reference.
