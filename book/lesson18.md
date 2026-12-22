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

# Lesson 18 · Code review, integration, and PA2 preparation

:::{admonition} Lesson objectives
:class: learning-objectives

1. Review unfamiliar code for correctness, readability, modularity, and maintainability.
2. Interpret Git diffs and commit history to understand changes to a codebase.
3. Produce useful documentation for functions, classes, modules, and project usage.
4. Provide and apply justified code-review feedback.
5. Integrate independently developed components and resolve interface or dependency conflicts.
:::

**HW4 was due before class.** Keep Lesson 18 practice local in your
HW4 folder. Leave the submitted version on GitHub unchanged.

## Vocabulary and review tools

| Term | Meaning | Example |
|---|---|---|
| **Diff** | A comparison of two versions | One line disappears and a replacement appears below it. |
| **Commit** | A saved version of the project, with an ID, a message and a link to its history | `git show HEAD` displays the current commit. |
| **Regression test** | An executable example that fails if a defect returns | An assertion checks that a lookup preserves the route. |
| **Caller** | Code that asks another component for a result | A planner calls `available()` to get room numbers. |
| **Supplier** | The component that provides that result | `available()` returns a sequence of rooms. |
| **Contract** | What the caller must provide and what the supplier guarantees | The caller may read the room numbers and must preserve their order. |
| **Regression** | Behavior that worked before a change and now fails | Changing a return type breaks an existing caller. |
| **Adapter** | Code that translates between two interfaces | A clock supplies two timestamps. A display needs one duration. |
| **Dependency** | A component another part of the system relies on | A report imports a conversion function from a module. |

### Connect Python expressions to the contract

| Expression | What the reviewer can check |
|---|---|
| `value is None` | Distinguishes a missing value from `0` or `""`. |
| `left, right = pair` | Expects exactly two items. Swapping the items can change their meaning without raising an error. |
| `min(values, default=None)` | Returns `None` for an empty input. The caller needs a way to handle that result. |
| `help(function)` | Shows the signature and documentation. Check the units and assumptions against the caller’s code. |
| `except (AttributeError, IndexError) as error:` | Handles either listed exception and names the exception object `error` inside the handler. |
| `assert original == before` | Can detect a change in a list of numbers if `before` is a copy. A second name for the same list hides the change. |
| `@dataclass(frozen=True)` | Python generates an initializer from the declared fields. The resulting record rejects reassignment of those fields. |

## Read a diff as a change in behavior

### Start with the behavior the caller needs

A planner has two displays. One lists rooms in walking order. The other
highlights the smallest room number. Both receive the same sequence
from `available()`. The route must stay `32, 16, 20` even after the
second display selects `16`.

A teammate proposes returning the route as a tuple instead of a list.
Review the change by tracing how each display uses that sequence.

A **diff** shows how the file changed. In the example below, `-` marks
a removed line and `+` marks an added line. The unchanged function
header gives you context. The new file contains just one return
statement, the one that returns a tuple.

```diff
 def available():
-    return [32, 16, 20]
+    return (32, 16, 20)
```

The unchanged line identifies `available` as the function to search
for elsewhere in the project. A caller in another file may be affected
even if it never appears in this diff.

### Choose two versions to compare

`HEAD` names the commit you currently have checked out. The **staging
area** holds the version you have prepared for the next commit. The
**working tree** contains the files you can open and edit. Saving a
file after staging it leaves the staged copy unchanged. In
{ref}`Lesson 1’s Git walkthrough <l01-follow-one-saved-change-through-a-push>`, you
staged a limit of 10 and then saved 12. If you commit now, the next
commit records 10. Which command below would show you the 12 that
remains only in the working file?

| Command | Evidence | Use in a review |
|---|---|---|
| `git log --oneline -5` | Recent commit subjects and IDs | Find a recent change to inspect. |
| `git show HEAD` | Latest commit message and patch | Trace a changed return value to its callers. |
| `git diff -- practice/lesson18.py` | Unstaged edits to this file | Review local edits still outside the staging area. |
| `git diff --staged` | Changes staged for the next commit | Check which edits the next commit will include. |

Read the two dashes carefully. In `git diff --staged`, the option
`--staged` chooses the comparison. In `git diff -- practice/lesson18.py`,
the separate `--` introduces a path. It limits the output to that file.
Combine them as `git diff --staged -- practice/lesson18.py` to inspect
only the staged changes to that file.

For example, suppose the last two lines of history you inspect are

```text
a47f118 Return an immutable room route
8b6ed04 Show the lowest room number on the planner
```

The newer commit appears first. In this example, `git show a47f118`
reveals the tuple change. The older message suggests another place to
look. Inspect `git show 8b6ed04` to find the display code, then check
how that caller uses the route **today**. An earlier commit explains
where to look. A test on the current code tells you whether it works.

### Predict what will be committed

Go back to the moment before committing the tuple change. You edited
the return statement, staged it, then updated the docstring and saved
the file. Select a command to see which two versions it compares.

<div class="l04-map b2-lab b2-code-buttons" data-diff-demo role="group" aria-label="Compare Git versions of the same file">
<div class="l04-controls" hidden>
<div role="group" aria-label="Choose a Git command"><button type="button">git diff</button><button type="button">git diff --staged</button><button type="button">git diff HEAD</button></div>
</div>
<div class="b2-stages">
<div><strong>HEAD</strong><span>Original docstring</span><span>Returns a list</span><b>Outside comparison</b></div>
<div><strong>Staging area</strong><span>Original docstring</span><span>Returns a tuple</span><b>From</b></div>
<div><strong>Working tree</strong><span>Updated docstring</span><span>Returns a tuple</span><b>To</b></div>
</div>
<div class="b2-patch" aria-label="Changed lines from the selected comparison">
<code data-minus data-edit="doc">-    """Return a list of rooms."""</code>
<code data-minus data-edit="return" hidden>-    return [32, 16, 20]</code>
<code data-plus data-edit="doc">+    """Return a tuple of rooms."""</code>
<code data-plus data-edit="return" hidden>+    return (32, 16, 20)</code>
</div>
<div role="status" aria-atomic="true">Only the docstring differs between the staging area and the working tree.</div>
</div>

The staged code returns a tuple, but its docstring still promises a list.
Stage the documentation change too if both edits belong in the next
commit. Verify the combined change with `git diff --staged`.

An empty `git diff` only tells you there are no unstaged changes to
tracked files. Use `git status --short` to check for staged and untracked files.
In the two status columns, the first reports staged changes and the
second reports working-file changes. An untracked file appears as `??`.

[Git · Compare changes](https://git-scm.com/docs/git-diff) · [Inspect a commit](https://git-scm.com/docs/git-show) · [Read the history](https://git-scm.com/docs/git-log)

### Trace what the caller actually needs

The highlight display passes the result of `available()` to
`first_room`. The name is ambiguous. The first room on the route
is 32, but the display must highlight 16, the lowest room number.
Compare the two implementations on the original list and the proposed
tuple. Trace both the answer and the sequence left for the other display.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Caller assumes a list
:class-card: comparison-card

```python
def first_room(rooms):
    rooms.sort()
    return rooms[0]
```

Requires a mutable object and also changes the order seen by another caller.
:::
:::{grid-item-card} Caller needs a minimum
:class-card: comparison-card

```python
def first_room(rooms):
    return min(rooms, default=None)
```

Works with either sequence. Returning `None` for an empty input needs agreement with the caller.
:::
::::

:::{admonition} Browser experiment A · Inspect two observers
:class: experiment

Predict the value of `original` after the call. Try the tuple from the diff.
Then replace the two lines in the function with `return min(rooms, default=None)`.
Check the smallest value, the order of the original list and the result for `[]`.
:::

```{code-cell} python
def first_room(rooms):
    rooms.sort()
    return rooms[0]

original = [32, 16, 20]
try:
    print("answer", first_room(original))
except (AttributeError, IndexError) as error:
    print(type(error), error)
print("original", original)
```

The call returns 16. Line 2 sorts the caller's list in place, so the
last print shows `[16, 20, 32]`. If you change line 5 to a tuple, the
method lookup fails on line 2. The handler prints the exception type
and message, then execution reaches the final line. The tuple still
contains the original route. `min(rooms, default=None)`
returns `16` for either nonempty sequence without reordering it. For
`[]`, the default supplies `None`.

| Input | Original result | What the caller can observe |
|---|---|---|
| `[32, 16, 20]` | `16` | The list changes order. |
| `[16, 20, 32]` | `16` | The list already looked sorted, hiding the mutation. |
| `(32, 16, 20)` | `AttributeError` | Tuples have no `sort` method. |
| `[]` | `IndexError` | There is no first element. |

(swe-l18)=
### Turn an observation into a review comment

A reviewer who checks only the changed line sees three correct room
numbers. Following the result to both displays reveals two problems.
The original caller rearranges the route. The proposed tuple exposes
that assumption by raising an exception.

[SWEBook §9.3 · Code review](https://www.swebook.org/chapters/09-static-checking/index.html#93-code-reviews-check-intent-and-trust)
suggests reviewing the intent of a change and the evidence that it
works. Separate the defect you can reproduce from any requirement
that still needs a decision.

| Review step | Evidence for this change |
|---|---|
| Identify the intent | Protect the walking order while highlighting the smallest room. |
| Find the affected caller | `first_room` uses `.sort()`. The tuple has no such method. |
| Reproduce the problem | Use the same unsorted numbers as a list and as a tuple. A sorted list hides the side effect. |
| Resolve an open case | The original caller fails on an empty list. The planner needs a rule for a day with no rooms. |

A useful comment names the location, gives a reproducible input, explains
the impact and suggests a change the author can verify. Mark a readability
suggestion separately so the author can prioritize the failure.

> **Correctness.** `first_room((32, 16, 20))` now fails at `rooms.sort()`.
> The highlight display cannot open. Please select the minimum without
> reordering the route and test both a tuple and an unsorted list.
> Please confirm the intended display for an empty route.

> **Naming.** `lowest_room_number` would explain why the highlight is 16
> when the route starts at 32. If we rename the helper, we need to update
> every caller. We can make that change separately.

### Verify the repair against the agreed behavior

The planner confirms that an empty route should show `No rooms`.
The selection function returns `None` for that case. The display chooses
the wording. Try the repair with an unsorted list, a tuple and an empty
route. Each check covers a different way the change could fail.

```{code-cell} python
def first_room(rooms):
    return min(rooms, default=None)

def highlight(rooms):
    number = first_room(rooms)
    if number is None:
        return "No rooms"
    return f"Room {number}"

route = [32, 16, 20]
before = route.copy()
assert first_room(route) == 16
assert route == before
assert highlight((32, 16, 20)) == "Room 16"
assert first_room([]) is None
assert highlight([]) == "No rooms"
print(route, highlight(route), highlight([]))
```

The final line prints `[32, 16, 20] Room 16 No rooms`. The assertions
stay silent when they pass. The copy on line 11 preserves the original
order even if `first_room` changes the list. With `before = route`, both
names would refer to the same list and the order check would miss a sort.

Change line 2 to `return min(rooms)`. The list and tuple checks still
pass. The first empty input now raises `ValueError` before the display
can choose its message. Restore `default=None` and rerun the whole cell.
Use {ref}`Lesson 15’s regression testing strategy <l15-keep-the-failing-case-as-a-regression-test>`.
Keep the empty route case to catch a future edit that drops the default even if every
nonempty route still works.

Close the review with evidence. An author could reply, “The helper now
uses `min`. The tuple test returns 16, the list keeps its original order,
and the empty route displays `No rooms`. I kept the existing function
name so the other callers still work.” A reviewer can check each claim
by reading the new diff and rerunning the tests.

<p class="l01-practice"><strong>Try P18.1</strong> · In <code>practice/lesson18.md</code>, review the changed interface and run a regression test before editing the caller.</p>

## Document the contract

### Document units, ordering and special cases

The room display needed an explicit rule for an empty route. Timing
code needs equally precise rules for units and rounding. The signature
`def gap(start: int, end: int) -> int` tells a caller to use integers.
The hints do not check the types, units or order at runtime. The
**docstring**, the first statement inside this function, tells callers
what those integers mean. Its first line summarizes the result. The
paragraph after the blank line states the caller’s obligation and the
rounding rule.

```python
def gap(start: int, end: int) -> int:
    """Return the number of whole seconds between two timestamps.

    Supply milliseconds with start <= end. Drop any partial second.
    Equal timestamps give zero.
    """
    return (end - start) // 1000
```

For `gap(100, 1850)`, the difference is 1,750 milliseconds. The
documented answer is one whole second. A caller expecting fractional
seconds would need a different contract. Both `gap(500, 500)` and
`gap(500, 1499)` return `0`. The first gap is zero milliseconds. The
second is 999 milliseconds. Discarding partial seconds makes those
gaps indistinguishable to a caller that sees only the result.

| Where to document | What the reader needs | Example |
|---|---|---|
| Function docstring | Units, preconditions, output and special cases | “Drop any partial second. Equal timestamps give zero.” |
| Class docstring | What an instance represents and owns | “A schedule copies the supplied room list at creation.” |
| Module docstring | Which responsibility belongs here | “Convert raw clock readings to elapsed times.” |
| Project README | How to run a useful check and recognize success | “Run `python -m pytest -q` from the repository root. Every timing test should pass.” |

Run `help(gap)` after defining the function. A caller can read those
guarantees without opening the source file. Reversing the arguments
in `gap(100, 1850)` gives `-2` because floor division rounds down.
The call violates the stated precondition. If callers need a specific
exception for reversed times, agree on that rule and test it explicitly.

[Python tutorial · Documentation strings](https://docs.python.org/3.11/tutorial/controlflow.html#documentation-strings) · [Docstring conventions](https://peps.python.org/pep-0257/)

### Missing and empty can have different meanings

An operator can submit an empty message. A missing report has no message
at all. Predict which input reaches `len`.

```{code-cell} python
def note_text(message):
    if message is None:
        return "unavailable"
    return f"{len(message)} characters"

print(note_text(""))
print(note_text(None))
```

Expected output

```text
0 characters
unavailable
```

Both `""` and `None` are false in a condition. Replace the test on
line 2 with `if not message:` and run it again. The empty report is
now mislabeled as unavailable. An assertion about the result for an
empty string exposes the change. A test using only `None` would pass
both versions.

(l18-review-integration)=
## Integrate two interfaces

(l18-read-a-supplied-record-class)=
### Read a supplied record class

**Optional reading.** Some interfaces return a record with named
fields. A **data class** can save the author from writing a repetitive
initializer. The {ref}`decorator syntax from Lesson 15 <l15-decorators>`
also applies to a class. Python passes the newly defined class to the
decorator, which adds methods such as `__init__`.

Read `stop: str` and `minute: int` as field declarations. The generated
initializer accepts the values in that order. The decorator also adds
`__eq__`, the dunder method Python calls for `==`. For two `StopTime`
objects it compares the corresponding fields. Recall
{ref}`Lesson 12’s identity check <l12-distinguish-equal-attributes-from-object-identity>`.
Can two separate records with matching values pass `==`? What about `is`?

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class StopTime:
    stop: str
    minute: int

arrival = StopTime("Oak", 12)
print(arrival.stop, arrival.minute)
print(arrival == StopTime("Oak", 12))
```

The generated `__init__` takes the fields in declaration order. The
first line of output is `Oak 12`. The second is `True` because the two
records have the same class and equal field values. Replacing `==` with
`is` gives `False` because the two calls created separate objects.

The `frozen=True` option prevents assignment to a field after construction.
Trying `arrival.minute = 15` raises `FrozenInstanceError`. To represent
a later arrival, create a new record. If a field holds a list, freezing
the record still allows changes to the contents of that list.

You may also see `from __future__ import annotations` at the start of
a Python 3.11 file. It postpones evaluation of the type hints. A method
can mention `list[StopTime]` in a hint even when the file defines
`StopTime` farther down. A call to `StopTime("Oak", 12)` still requires
the class to exist when the call runs.

[Python · Data classes](https://docs.python.org/3.11/library/dataclasses.html) · [Postponed annotations](https://docs.python.org/3.11/library/__future__.html)

### Agree on field order

A service returns a latitude followed by a longitude. The display
prints longitude first. Match each position in the returned pair to
its name before tracing the two print calls.

```{code-cell} python
def coordinates():
    return (38, -104)

latitude, longitude = coordinates()
print("east-west", longitude)
print("north-south", latitude)
```

Expected output

```text
east-west -104
north-south 38
```

Line 4 assigns names by position. Swap the names on the left side.
The display prints `east-west 38` and `north-south -104`. Each number
is on the wrong axis.
An example such as `(12, 12)` would hide the change. Choose distinct
values that make the two fields easy to recognize.

### Translate a change at one boundary

A stopwatch display used to receive the duration of a lap in seconds.
The new clock supplies a dictionary with two timestamps in milliseconds.
A second caller uses those timestamps to plot the start and finish.
Changing the clock to return just a duration would break that caller.

Use this process when two components work independently but fail together.

| Step | Apply it to the stopwatch |
|---|---|
| 1. Write down the two contracts. | The clock returns `start_ms` and `end_ms`. The display takes a single number of seconds, including fractional seconds. |
| 2. Trace a case that would reveal a mismatch. | For a start of 1,250 ms and a finish of 4,000 ms, the lap lasted 2,750 ms. Showing the finish time would give 4 seconds. |
| 3. Choose who should translate. | Leave the clock available to both callers. Put the adapter between the clock and this display. |
| 4. Check each side and the connection. | Verify the duration, the display text and the effect on the clock record. Include a lap that starts after time zero. |

<div class="syntax-strip" role="group" aria-label="Two timestamps go to elapsed_seconds which sends 2.75 seconds to display.">
<code><span class="syntax-result">1250 ms, 4000 ms</span> → <span class="syntax-iterate">(4000 - 1250) / 1000</span> → <span class="syntax-select">"2.75 s"</span></code>
<div class="syntax-key"><span class="syntax-result">Clock record</span><span class="syntax-iterate">Adapter computes seconds</span><span class="syntax-select">Display formats text</span></div>
</div>

In `f"{seconds:.2f} s"`, the `f` after the 2 requests fixed-point
formatting. The `.2` requests two digits after the decimal point.
For `seconds = 2.756`, the displayed text is `"2.76 s"` and the
variable still holds `2.756`. The adapter keeps the fractional part.
Reusing `gap` here would lose it.

:::{admonition} Browser experiment B · Separate calculation from display
:class: experiment

Predict both lines. Change `/` to `//` in the adapter. Identify which
lap exposes the lost precision and which one still looks right.
:::

```{code-cell} python
def elapsed_seconds(lap):
    return (lap["end_ms"] - lap["start_ms"]) / 1000

def display(seconds):
    return f"{seconds:.2f} s"

laps = [
    {"start_ms": 0, "end_ms": 3000},
    {"start_ms": 1250, "end_ms": 4000},
]
for lap in laps:
    print(display(elapsed_seconds(lap)))
```

| Lap | Correct display | With floor division | With only the finish time divided by 1,000 |
|---|---|---|---|
| First | `3.00 s` | `3.00 s` | `3.00 s` |
| Second | `2.75 s` | `2.00 s` | `4.00 s` |

The first lap starts at zero and ends on a whole second. Both mistakes
survive that test. The second lap separates the two failures. A result
of `2.00 s` points to discarded precision. A result of `4.00 s` points
to the missing subtraction.

After restoring `/`, add these checks at the end of the cell. A failure
in the first assertion narrows the search to the adapter. If the first
passes and the second fails, inspect the formatting. The last check
protects the record that the other caller still needs.

```python
lap = laps[1]
before = lap.copy()
seconds = elapsed_seconds(lap)
assert seconds == 2.75
assert display(seconds) == "2.75 s"
assert lap == before
```

Here `2.75` is exactly representable as a binary fraction. For a
calculation subject to floating-point roundoff, use the approximate
comparison from {ref}`Lesson 15’s measurement example <l15-comparing-a-measured-value>`.

### Diagnose a dependency conflict

Suppose a teammate gets `KeyError: 'start_ms'` before any arithmetic
runs. Inspect the record at the call site. A record with keys `"start"`
and `"finish"` describes a different interface. Compare the versions
of the files that produce and consume it. If they belong to different
revisions, use the matching versions and rerun the same input. If both
formats must remain supported, document how to identify each format
and translate it in one place. Guessing a missing start time of zero
would silently report `4.00 s` for the second lap.

A missing import occurs earlier. For example, if the terminal can import
pytest but the VS Code test runner cannot, run
`python -c "import sys; print(sys.executable)"` in the terminal.
Compare the printed interpreter path with the one selected in VS Code.
After selecting the intended environment, open a new terminal there
and run `python -m pytest --version` to check the dependency.

<p class="l01-practice"><strong>Try P18.2</strong> · In <code>practice/lesson18.md</code>, adapt the caller, document its contract and rerun the test from P18.1.</p>

## Follow state through a collection

### Reset state at the start of each group

A music building keeps a list of instrument names for each room. Two
oboes in one room count as one kind of instrument. An oboe in another
room counts toward that room’s total too. A set removes duplicate names,
but where you create it determines which rooms share the count.

In {ref}`Lesson 14’s nested loops <l14-count-the-total-work-across-nested-loops>`, the
outer loop chose a route and the inner loop visited its rides. Here
the outer loop chooses a room and the inner loop visits its instruments.
An empty room still gets an outer pass. Which steps should run even
when there are no instruments to visit?

:::{admonition} Browser experiment C · Compare a shared set with a set per room
:class: experiment

Suppose we want the number of distinct instruments **in each room**.
Predict both counts. Move `seen = set()` inside the outer loop, then try
adding an empty room. Compare the membership of `seen` after each pass.
:::

```{code-cell} python
rooms = [["oboe", "oboe", "flute"], ["oboe", "harp"]]
seen = set()
for instruments in rooms:
    for instrument in instruments:
        seen.add(instrument)
    print(len(seen))
```

The original set survives both passes through the outer loop. To
compare the two policies, trace the membership after each room.

| Room | One set for the building | A fresh set for this room |
|---|---|---|
| First | oboe, flute → 2 | oboe, flute → 2 |
| Second | oboe, flute, harp → 3 | oboe, harp → 2 |
| Empty room added at the end | oboe, flute, harp → 3 | no instruments → 0 |

Move line 2 immediately inside the outer loop. Now even an empty
room starts with a fresh set. If you reset it inside the inner loop
instead, you lose earlier instruments in the same room.

### Choose how long each value must last

Now suppose each room holds instrument objects instead of strings.
To count families, add the result of `instrument.family()` to the set.
An oboe and a flute now contribute one family, woodwinds. The caller
can use the result whether the instrument stores it or computes it. A set created for each room counts families
per room. A set created once for the report counts families across the
building.

| Lifetime | Example | Useful check |
|---|---|---|
| One object | An instrument’s service history | Updating one instrument leaves the others unchanged. |
| One group | Families represented in one room | Add an empty room after a busy one. |
| One report | All families in the building | Run the report twice on the same input. |

<p class="l01-practice"><strong>Try P18.3</strong> · In <code>practice/lesson18.md</code>, use the supplied public method to produce a report and verify that a second run agrees.</p>

## Troubleshooting

| Symptom | First check |
|---|---|
| The expected change is missing from `git diff`. | Inspect the staged diff and `git status --short`. |
| The result is right, but an input changed. | Keep an independent copy before the call and compare afterward. |
| All the types match, yet the displayed values are wrong. | Trace field order, units and conversion at each call. |
| A test passes before the repair. | Check that its input distinguishes old behavior from the new requirement. |
| Results grow on a second call. | Locate mutable state that outlives the report. |
| An import works in the terminal but fails under pytest. | Check the selected interpreter and run `python -m pytest` from the repository root. |

(l18-pa2-self-check)=
## PA2 review and self-check

Use the {ref}`provided Python quick reference <course-syntax>` and a
blank scratch file. Predict each result on paper before checking it.
If a prediction fails, find the first line where the actual state
differs from the one you expected.

### Trace a reassigned name to the object it now identifies

One file imports a module under an alias and also imports a function
directly. The function `math.ceil` rounds up to the nearest integer.
Predict which binding the assignment on line 4 changes.

```{code-cell} python
import math as numbers
from math import ceil

ceil = 20
print(ceil)
print(numbers.ceil(4.2))
```

Expected output

```text
20
5
```

Line 4 rebinds the local name `ceil` to an integer. The module still
owns the function, so `numbers.ceil(4.2)` still returns `5`. Adding
`print(ceil(4.2))` raises `TypeError` because the integer `20` cannot
be called. Rename the integer to `limit` and update its print statement.
Then `ceil(4.2)` and `numbers.ceil(4.2)` both call the imported function.

### Use an input that separates two implementations

A room displays “full” when attendance **reaches** its capacity.
Two implementations use `attendance > capacity` and
`attendance >= capacity`. With capacity 30, both agree at 29 and
31. At 30, only the second meets the requirement. A test suite with
examples on both sides can still miss the boundary itself.

For a method that also changes state, verify the return value and
the next observable state. If a request should be rejected, compare
the state before and after it. Include a second object to expose
accidental sharing.

### Keep a candidate with its comparison value

A crew wants a replacement panel as close as possible to 50 cm wide.
Keep the first candidate in a tie. On each row, compute the absolute
difference from 50, then decide whether to replace the best panel
seen so far. Predict which of the last two panels wins.

| Panel | Width | Difference from 50 | Best after this panel |
|---|---:|---:|---|
| A | 42 cm | 8 cm | A, the first candidate |
| B | 53 cm | 3 cm | B, a closer fit |
| C | 47 cm | 3 cm | B, the first equally close fit |

Comparing widths alone would select A if you minimized width. Comparing
signed differences would also pick A because `-8` is less than `-3`.
Use `abs(width - 50)` for closeness. Replace the best candidate only for
a **smaller** difference. Using `<=` would give C the tie.

There are two comparisons after choosing the first of three panels.
Ten panels would need nine. An empty collection has no first candidate,
so handle that case before indexing. Check the caller’s contract for
the required result.

### Pick a skill to rehearse

| Skill | Try it in a scratch file | Revisit |
|---|---|---|
| Modules and names | Import the same function two ways. Rebind one name and predict both calls. | {ref}`Two ways to import <l11-compare-qualified-and-direct-imports>` |
| Classes and state | Create two objects and change one. Check both after each method call. | {ref}`Checking state <l12-test-both-the-result-and-the-state>` and {ref}`independent queues <l15-check-that-each-printer-owns-its-queue>` |
| Composition | Trace a container calling its components. Change one component’s result. | {ref}`Replacing a tile <l13-test-a-replacement-through-the-caller>` |
| Selection and cost | Swap panels B and C. Predict which panel wins the tie and count the comparisons. | {ref}`Choosing a trip <l14-keep-a-candidate-and-its-score-together>` |
| Tests and debugging | Pick one case from each input group, then check the boundary. Trace a failure to the code or the expectation. | {ref}`Boundary cases <swe-l15>` |
| Refactoring | Extract one repeated calculation. Compare the output and the original inputs before and after. | {ref}`Testing both callers <l16-protect-both-callers-before-extracting-a-predicate>` |
| Integration | Trace a changed return shape from supplier to display. Identify where conversion belongs. | {ref}`Field order and units <l18-review-integration>` |

### Rehearse the workflow

From the HW4 root, check one task, run your regression and check the
whole lesson. Pytest discovers the test you wrote in `practice/lesson18.py`.
The practice checker also exercises your report. Keep these edits local.

```sh
python check.py --task P18.2
python -m pytest -q practice/lesson18.py
python check.py --practice 18
python -m ruff check practice/lesson18.py
python -m ruff format --check practice/lesson18.py
git diff -- practice/lesson18.py
```

If the regression passes immediately, check whether the input would
also pass with the old caller. If it fails, compare the expected result
with the written contract before changing the code. After a repair, run
both the failing test and the full set. Inspect the diff for unrelated edits.

## Before PA2

[Lesson 19](lesson19.md) covers the assessment scope and logistics.
**PA2 excludes pandas.** The 90 minutes include committing, pushing
and verifying the submitted version. PEX2 opens after PA2.
