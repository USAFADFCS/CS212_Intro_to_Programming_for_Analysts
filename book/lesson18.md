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

## Vocabulary and review tools

| Term | Meaning | Example |
|---|---|---|
| **Adapter** | Code that translates between two interfaces | A sensor reports 1,200 meters. An adapter divides by 1,000 and sends `1.2` to a display that expects kilometers. |
| **Caller** | Code that asks another component for a result | In `print(len("abc"))`, the script asks `len` for the character count. It receives `3` and passes it to `print`. |
| **Contract** | What the caller must provide and what the supplier guarantees | A function promises to return the smallest number in a nonempty list and preserve the list’s order. For `[7, 2]`, check both the result `2` and the unchanged list. |
| **Dependency** | A component another part of the system relies on | A report imports a unit converter. Without that module, the report can’t start. |
| **Diff** | A comparison of two versions | In a Git diff, `-return 0` marks a line that was removed. `+return None` shows the replacement. |
| **Regression test** | An executable example that fails if a defect returns | A name formatter once dropped hyphens. After a repair, keep a test that expects `"Lee-Smith"` to retain its hyphen. |
| **Staging area** | Git’s proposed contents for the next commit | Stage a file with `limit = 10`, then save `limit = 12` without staging again. A plain `git commit` records 10. |
| **Supplier** | A component that provides a service to a caller | When a program calls `sorted([4, 2])`, Python’s `sorted` function supplies the new list `[2, 4]`. |

### Connect Python expressions to the contract

| Expression | What the reviewer can check |
|---|---|
| `value is None` | A missing note (`value = None`) gives `True`. A submitted note with no text (`value = ""`) gives `False`. |
| `start, end = pair` | With `pair = (100, 1850)` in milliseconds, `start` gets `100` and `end` gets `1850`. Reversing the names swaps the times without warning. |
| `min(values, default=None)` | With `values = [32, 16]`, return `16` and preserve the list order. An empty list gives `None`. |
| `help(gap)` | For your function `gap(start, end)`, display the signature and docstring. Look for the units it expects. The call to `help` returns `None`. |
| `except (AttributeError, IndexError) as error:` | After a `try` block, handle either missing methods such as `.sort()` on a tuple or invalid positions such as `[][0]`. Python assigns the exception to `error` in the handler. |
| `assert original == before` | Start with `original = [8, 3]` and save `before = original.copy()`. If a function sorts `original` in place, the comparison fails and raises `AssertionError`. |
| `@dataclass(frozen=True)` | After `from dataclasses import dataclass`, put this above a class with a field `id: int`. Python generates an initializer and blocks later assignment to that field, protecting the ID. |

## Read a diff as a change in behavior

### Start with the behavior the caller needs

A teammate proposes changing the result of `available()` from a list
to a tuple so a display cannot rearrange the rooms by accident. The
planner asks for the route once and gives the same sequence to two
displays. **Check both callers.**

| Display | What must still work? |
|---|---|
| Walking route | Keep the rooms in order `32, 16, 20`, even after the highlight is calculated. |
| Highlight | Select `16`, the smallest room number. |

A **diff** shows the change. Read `-` as a removed line and `+` as an
added line. The new file has just one `return`, the one with the tuple.

```diff
 def available():
-    return [32, 16, 20]
+    return (32, 16, 20)
```

The unchanged line identifies `available` as the function to search
for elsewhere in the project. A caller in another file may be affected
even if it never appears in this diff.

### Choose two versions to compare

A **commit** records a project version with an ID and a message.
`HEAD` names the commit you currently have checked out. The **staging
area** holds the version you have prepared for the next commit. The
**working tree** contains the files you can open and edit. Saving a
file after staging it leaves the staged copy unchanged.

Suppose the room planner sets a limit of 10 in `rooms.py`. You stage
the file, then edit the limit to 12 and save. As in
{ref}`Lesson 1’s Git walkthrough <l01-follow-one-saved-change-through-a-push>`,
the next commit would record 10. Which command would show you the 12
that remains only in the working file?

| Command | Evidence | Use in a review |
|---|---|---|
| `git log --oneline -5` | Recent commit subjects and IDs | Find a recent change to inspect. |
| `git show HEAD` | Latest commit message and patch | Trace a changed return value to its callers. |
| `git diff -- rooms.py` | Unstaged edits to this file | Review local edits still outside the staging area. |
| `git diff --staged` | Changes staged for the next commit | Check which edits the next commit will include. |

In the limit example, `git diff` compares the staged 10 with the saved
12. `git diff --staged` compares the last commit with the staged 10,
so the 12 is absent. The path in the table narrows the first comparison
to `rooms.py`.

Read the two dashes carefully. In `git diff --staged`, the option
`--staged` chooses the comparison. In `git diff -- rooms.py`,
the separate `--` introduces a path. It limits the output to that file.
Combine them as `git diff --staged -- rooms.py` to inspect
only the staged changes to that file.

Here is a sample history from the room planner. Use the IDs from your
own `git log` when inspecting a real repository.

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

A commit at this point would return a tuple while promising a list.
`git diff HEAD` shows both edits together in the working tree. In the
planner project, the author would stage the documentation too and use
`git diff --staged` to verify the combined change.

An empty `git diff` only tells you there are no unstaged changes to
tracked files. Use `git status --short` to check for staged and untracked files.
In the two status columns, the first reports staged changes and the
second reports working-file changes. For the saved docstring and staged
tuple, `MM` means the same file has both kinds of edits. An untracked
file appears as `??`.

[Git · Compare changes](https://git-scm.com/docs/git-diff) · [Inspect a commit](https://git-scm.com/docs/git-show) · [Read the history](https://git-scm.com/docs/git-log)

(trace-what-the-caller-actually-needs)=
### Check return values and side effects across callers

The highlight display passes the result of `available()` to
`first_room`. The name is ambiguous. The first room on the route
is 32, but the display must highlight 16, the lowest room number.
Compare two ways to find the smallest room. Trace both the answer and the sequence left for the other display.

```{code-cell} python
def first_by_sort(rooms):
    # Move the minimum to the front.
    rooms.sort()
    return rooms[0]


def first_room(rooms):
    # Find the minimum if present.
    return min(rooms, default=None)


# Give each function a fresh list in walking order.
for choose in [first_by_sort, first_room]:
    route = [32, 16, 20]
    answer = choose(route)
    print(answer, route)
```

Expected output

```text
16 [16, 20, 32]
16 [32, 16, 20]
```

Both functions find 16. Sorting changes the list shared with the walking display. Taking the minimum preserves the route. The caller must also agree on what `None` means for an empty route.

In the experiment, `except (AttributeError, IndexError) as error:`
lets one handler catch either exception. The parentheses group the two
types. Python assigns the exception that actually occurred to `error`,
so the program can show the cause and still print the caller’s data.

:::{admonition} Browser experiment A · Inspect two observers
:class: experiment

Here `first_room` starts with the sorting implementation. Predict the value of `original` after the call. Run the cell with the
list shown, then set `original` to `(32, 16, 20)` and finally to `[]`.
Replace the body of `first_room` with `return min(rooms, default=None)`.
Compare both versions on all three inputs. Which one preserves the list’s order?
:::

```{code-cell} python
def first_room(rooms):
    # Sort the rooms before selecting the first entry.
    rooms.sort()
    return rooms[0]


original = [32, 16, 20]

# Record either the returned room or the error a caller sees.
try:
    print("answer", first_room(original))
except (AttributeError, IndexError) as error:
    print(type(error), error)

# Inspect the caller’s data even if the function raised an exception.
print("original", original)
```

Expected output

```text
answer 16
original [16, 20, 32]
```

The highlight is correct, but the walking directions have changed.
`rooms.sort()` rearranges the caller’s list. The last print
shows `[16, 20, 32]`, so the route now starts at room 16 instead of 32.
If you set `original = (32, 16, 20)`, looking up `sort` on the tuple
fails. The handler prints the exception type
and message, then execution reaches the final line. The tuple still
contains the original route. If you use `[]`, sorting succeeds but
`rooms[0]` raises `IndexError` because the list has no first room.

With the replacement, `min(rooms, default=None)`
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
With a list, the highlight calculation changes the walking order. With
a tuple, `rooms.sort()` raises `AttributeError` before the display can
show a room number.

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
    # Use None to represent an empty route.
    return min(rooms, default=None)


def highlight(rooms):
    number = first_room(rooms)

    # Handle the empty route before formatting a number.
    if number is None:
        return "No rooms"
    return f"Room {number}"


route = [32, 16, 20]

# Save the starting order to detect a side effect.
before = route.copy()

# Check the helper and its caller separately.
assert first_room(route) == 16
assert route == before
assert highlight((32, 16, 20)) == "Room 16"

# Exercise both paths for an empty input.
assert first_room([]) is None
assert highlight([]) == "No rooms"

print(route, highlight(route), highlight([]))
```

Expected output

```text
[32, 16, 20] Room 16 No rooms
```

The assertions stay silent when they pass. Match each part of the
printed line to the promise it checks.

| Result | What protects it? |
|---|---|
| `[32, 16, 20]` | `before = route.copy()` preserves the old order. With `before = route`, both names would follow the same sort. |
| `Room 16` | The helper selects the minimum. The display adds the word `Room`. Check the tuple caller too. |
| `No rooms` | An empty input returns `None` and the display chooses a message. |

1. **Drop the default.** Change the body of `first_room` to `return min(rooms)`. The
   nonempty list and tuple checks pass. The first empty input raises
   `ValueError` before the display can choose its message.
2. **Restore `default=None` and rerun the whole cell.** Use
   {ref}`Lesson 15’s regression testing strategy <l15-keep-the-failing-case-as-a-regression-test>`.
   Keep the empty case to catch an edit that drops the default.

**Close the review with evidence.** Here is one possible reply.

> The helper now uses `min`. For the tuple it returns 16. The list keeps its
> original order, and the empty route displays `No rooms`. I kept the
> existing function name so the other callers still work.

A reviewer can verify each claim by reading the new diff and rerunning
the tests.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P18.1</strong></a> · Write and run a regression test for the changed interface before editing the caller.</p>

## Document the contract

### Document units, ordering and special cases

Document any decision that a caller could get wrong even when the
argument types are correct. A room display needs a rule for an empty
route. A timing function needs units and a rounding rule.

The signature `def gap(start: int, end: int) -> int` tells a caller to use integers.
The hints do not check the types, units or order at runtime. The
**docstring**, the first statement inside this function, tells callers
what those integers mean. Its first line summarizes the result. The
paragraph after the blank line states the caller’s obligation and the
rounding rule.

```{code-cell} python
def gap(start: int, end: int) -> int:
    """Return the number of whole seconds between two timestamps.

    Supply milliseconds with start <= end. Drop any partial second.
    Equal timestamps give zero.
    """
    # Convert the elapsed milliseconds to completed seconds.
    return (end - start) // 1000


# Compare a partial second with an interval of exactly zero.
print(gap(100, 1850))
print(gap(500, 500))
print(gap(500, 1499))
```

Expected output

```text
1
0
0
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
guarantees without opening the source file. Now try `gap(1850, 100)`.
The end precedes the start. Floor division gives `-2` because it rounds
`-1.75` down. The docstring requires `start <= end`, so callers can’t
rely on that result. If callers need a specific exception for reversed
times, agree on that rule and test it explicitly.

[Python tutorial · Documentation strings](https://docs.python.org/3.11/tutorial/controlflow.html#documentation-strings) · [Docstring conventions](https://peps.python.org/pep-0257/)

### Missing and empty can have different meanings

A truth test can collapse two valid states into one. If `None`
means “missing,” check `message is None` to distinguish that case
from a supplied value such as an empty string.

In the room planner, one display shows an operator’s note. An empty note means the
operator submitted a report without comments. `None` means the report
has yet to arrive. Collapsing those states could prompt an unnecessary
reminder. Predict which input reaches `len`.

```{code-cell} python
def note_text(message):
    # Handle a missing message before counting characters.
    if message is None:
        return "unavailable"
    return f"{len(message)} characters"


# Contrast an empty message with a missing one.
print(note_text(""))
print(note_text(None))
```

Expected output

```text
0 characters
unavailable
```

Both `""` and `None` are false in a condition. Replace `if message is None:`
with `if not message:` and run it again. The empty report is
now mislabeled as unavailable. The check
`assert note_text("") == "0 characters"` catches the mistake.
A test using only `None` would pass both versions.

(l18-review-integration)=
## Integrate two interfaces

(l18-read-a-supplied-record-class)=
(read-a-supplied-record-class)=
### Read fields and compare data class instances

**Optional reading.** A caller unpacking a pair must remember which
value comes first. A **data class** gives those values names. In the
bus timetable, for example, `arrival.minute` identifies the time without
requiring the display to know its position in a record. The {ref}`decorator syntax from Lesson 15 <l15-decorators>`
also works on a class. Here `@dataclass(frozen=True)` supplies
a decorator that takes the newly defined class and adds common methods.

<figure class="lesson-flow">
<figcaption>From field declarations to a comparison</figcaption>
<ol>
<li><strong>Declare fields</strong><span><code>stop: str</code> comes first, then <code>minute: int</code>.</span></li>
<li><strong>Create a record</strong><span>The generated <code>__init__</code> accepts a stop name followed by a minute.</span></li>
<li><strong>Compare records</strong><span>For two <code>StopTime</code> objects, <code>__eq__</code> compares the corresponding fields.</span></li>
</ol>
</figure>

Python calls the dunder method `__eq__` for `==`. Recall
{ref}`Lesson 12’s identity check <l12-distinguish-equal-attributes-from-object-identity>`.
Can two separate records with matching values pass `==`? What about `is`?

```{code-cell} python
from dataclasses import dataclass


# Generate an initializer and prevent reassignment of the fields.
@dataclass(frozen=True)
class StopTime:
    stop: str
    minute: int


arrival = StopTime("Oak", 12)

# Read the fields and compare two separately created arrivals.
print(arrival.stop, arrival.minute)
print(arrival == StopTime("Oak", 12))
```

Expected output

```text
Oak 12
True
```

| What you check | Result | Why |
|---|---|---|
| Print the two fields | `Oak 12` | The initializer took the values in declaration order. |
| Compare with `==` | `True` | The two records share a class and have equal field values. |
| Replace `==` with `is` | `False` | The two calls created separate objects. |

**What does `frozen=True` protect?** After construction,
`arrival.minute = 15` raises `FrozenInstanceError`. To record a later
arrival, create a new record such as `StopTime("Oak", 15)`. If a field
contains a list, its contents can still change.

**What can wait until later?** In a Python 3.11 file beginning with
`from __future__ import annotations`, Python postpones evaluation of type hints.

- A **hint** such as `list[StopTime]` can mention a class defined
  farther down the file.
- A **call** such as `StopTime("Oak", 12)` needs that class to exist
  when the call runs.

[Python · Data classes](https://docs.python.org/3.11/library/dataclasses.html) · [Postponed annotations](https://docs.python.org/3.11/library/__future__.html)

### Agree on field order

Sometimes the supplier already has a fixed interface. A map service
returns a pair containing latitude followed by longitude. The display
prints longitude first. Match each position in the returned pair to
its name before tracing the two print calls.

```{code-cell} python
def coordinates():
    # Supply the two coordinates in latitude, longitude order.
    return (38, -104)


# Match the returned positions with the caller's names.
latitude, longitude = coordinates()

print("east-west", longitude)
print("north-south", latitude)
```

Expected output

```text
east-west -104
north-south 38
```

`latitude, longitude = coordinates()` assigns names by position. Swap the names on the left side.
The display prints `east-west 38` and `north-south -104`. Each number
is on the wrong axis. Python accepts the assignment because there are
still two values for two names. A latitude of −104 degrees is impossible,
which gives the reviewer a second way to spot this swap.
An example such as `(12, 12)` would hide the change. Choose distinct
values that make the two fields easy to recognize.

(translate-a-change-at-one-boundary)=
### Adapt field names and units at an interface

A stopwatch display used to receive the duration of a lap in seconds.
The new clock supplies a dictionary with two timestamps in milliseconds.
A second caller uses those timestamps to plot the start and finish.
Changing the clock to return just a duration would break that caller.

An **adapter** translates between the two interfaces. Only this code
needs to know both how the clock reports time and what the display expects. Work through one
lap before choosing the conversion.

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
    # Subtract in milliseconds, then convert the difference to seconds.
    return (lap["end_ms"] - lap["start_ms"]) / 1000


def display(seconds):
    # Round only the displayed text to two decimal places.
    return f"{seconds:.2f} s"


laps = [
    {"start_ms": 0, "end_ms": 3000},
    {"start_ms": 1250, "end_ms": 4000},
]

# Pass the converted time to the display for each lap.
for lap in laps:
    print(display(elapsed_seconds(lap)))
```

Expected output

```text
3.00 s
2.75 s
```

| Lap | Correct display | With floor division | With only the finish time divided by 1,000 |
|---|---|---|---|
| First | `3.00 s` | `3.00 s` | `3.00 s` |
| Second | `2.75 s` | `2.00 s` | `4.00 s` |

The first lap starts at zero, so its finish time equals its duration.
Its length is also a whole number of seconds. This one input hides
both mistakes. The second lap separates the two failures. A result
of `2.00 s` points to discarded precision. A result of `4.00 s` points
to the missing subtraction.

Check the second lap with `/` so the adapter keeps fractional seconds.
Save the original record before the adapter can change it.

```{code-cell} python
def elapsed_seconds(lap):
    # Subtract in milliseconds, then convert the difference to seconds.
    return (lap["end_ms"] - lap["start_ms"]) / 1000


def display(seconds):
    # Round only the displayed text to two decimal places.
    return f"{seconds:.2f} s"


laps = [
    {"start_ms": 0, "end_ms": 3000},
    {"start_ms": 1250, "end_ms": 4000},
]

lap = laps[1]

# Keep a copy of the original timing record.
before = lap.copy()
seconds = elapsed_seconds(lap)

# Check the number, the formatted result and the input record.
assert seconds == 2.75
assert display(seconds) == "2.75 s"
assert lap == before
print(display(seconds), "record unchanged")
```

Expected output

```text
2.75 s record unchanged
```

A failure in the first assertion narrows the search to the adapter. If the first passes and the second fails, inspect the formatting. The last check protects the record that the other caller still needs.

Here `2.75` is exactly representable as a binary fraction. For a
calculation subject to floating-point roundoff, use the approximate
comparison from {ref}`Lesson 15’s measurement example <l15-comparing-a-measured-value>`.

### Diagnose a dependency conflict

**The record arrives, then `KeyError: 'end_ms'` stops the calculation.**
Use the cell that prints `2.75 s record unchanged`. In its `laps` list,
replace the second record with `{"start": 1250, "finish": 4000}`.
Rerun that cell. Python looks up `lap["end_ms"]` first. It never reaches
the subtraction or display.
Renaming only `"finish"` to `"end_ms"` exposes a second missing key,
`"start_ms"`. The two versions disagree on both field names.

<figure class="lesson-flow">
<figcaption>Find where the record changed</figcaption>
<ol>
<li><strong>Inspect the caller</strong><span>Which keys arrived at the point of the failed lookup?</span></li>
<li><strong>Compare revisions</strong><span>Check the files that produced and consumed the record.</span></li>
<li><strong>Retest the same lap</strong><span>Use matching versions and check the same input again.</span></li>
</ol>
</figure>

If the supplier confirms the times are in milliseconds, try
`{"start_ms": 1250, "end_ms": 4000}` for the second lap.
The adapter should again give `2.75` seconds. If both
formats must work, document how to recognize each and translate in
one place. Guessing a missing start time of zero would
silently report `4.00 s` for the second lap.

**The import fails before any record arrives.** If the terminal can
import pytest and the VS Code test runner cannot, check the interpreter.

1. Run `python -c "import sys; print(sys.executable)"` in the terminal.
2. Compare the printed path with the interpreter selected in VS Code.
3. Select the intended environment, open a new terminal there and
   run `python -m pytest --version`.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P18.2</strong></a> · Adapt the caller, document its contract and rerun the regression test.</p>

## Follow state through a collection

### Reset state at the start of each group

An inventory report can give a plausible count for the first room and
the wrong count for every room after it. To review a report, trace what
survives the move from one group to the next.

A music building keeps a list of instrument names for each room.
Two oboes in one room count as one kind of instrument. An oboe in a
second room counts toward that room’s total too. **Where should you
create the set that removes duplicates?**

Compare {ref}`Lesson 14’s nested loops <l14-count-the-total-work-across-nested-loops>`
with this report.

| Loop | Trip planner | Music building |
|---|---|---|
| Outer | Choose a route. | Choose a room, even an empty one. |
| Inner | Visit the rides on this route. | Visit the instruments in this room. |

Even an empty room needs a count. Create its empty set and print the
count in the outer loop. Only the step that adds an instrument needs
to wait for the inner loop.

:::{admonition} Browser experiment C · Compare a shared set with a set per room
:class: experiment

Suppose we want the number of distinct instruments **in each room**.
Predict both counts. Add `[]` as the last item in `rooms` and run the
cell. Then move `seen = set()` to the first line inside the outer loop
and rerun. Which room counts change?
:::

```{code-cell} python
rooms = [["oboe", "oboe", "flute"], ["oboe", "harp"]]

# Track the names encountered while visiting the rooms.
seen = set()

# Inspect the size of the set after each room.
for instruments in rooms:
    for instrument in instruments:
        seen.add(instrument)
    print(len(seen))
```

Expected output

```text
2
3
```

The second room has just two kinds of instrument. Why did the code
print `3`? Its set still contains the flute from the first room.
Compare the membership of the set after each room.

| Room | One set for the building | A fresh set for this room |
|---|---|---|
| First | oboe, flute → 2 | oboe, flute → 2 |
| Second | oboe, flute, harp → 3 | oboe, harp → 2 |
| Empty room added at the end | oboe, flute, harp → 3 | no instruments → 0 |

With `seen = set()` inside the outer loop, even an empty room starts
with a fresh set. If you reset it inside the inner loop
instead, you lose earlier instruments in the same room. The first two
counts would both be 1. The empty room would also print 1, inherited
from the last nonempty room, because its inner loop never runs.

### Choose how long each value must last

Now suppose each room holds instrument objects instead of strings.
To count families, add the result of `instrument.family()` to the set.
Both an oboe and a flute return `"woodwinds"`. The harp returns
`"strings"`. The first room has one family and the second has two.
Only two families occur in the whole building.
Adding the room totals would count woodwinds twice.

| Lifetime | Example | Useful check |
|---|---|---|
| One object | An instrument’s service history | Updating one instrument leaves the others unchanged. |
| One group | Families represented in one room | Add an empty room after a busy one. |
| One report | All families in the building | Run the report twice on the same input. |

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P18.3</strong></a> · Use a public method to total playing time by band and verify that a second run agrees.</p>

(l18-pa2-self-check)=
## PA2 review and self-check

Use the {ref}`provided Python quick reference <course-syntax>` and a
blank scratch file. Predict each result on paper before checking it.
If a prediction fails, find the first line where the actual state
differs from the one you expected.

### Trace a reassigned name to the object it now identifies

One file imports a module under an alias and also imports a function
directly. The function `math.ceil` returns the smallest integer greater
than or equal to its input.
Predict which binding `ceil = 20` changes.

```{code-cell} python
# Bind a module alias and a local function name.
import math as numbers
from math import ceil

# Give the local name a new value.
ceil = 20

# Compare the local value with a call through the module.
print(ceil)
print(numbers.ceil(4.2))
```

Expected output

```text
20
5
```

The assignment rebinds the local name `ceil` to an integer. The module still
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

Now suppose a room accepts reservations up to capacity. Start at 29
and reserve one seat. The request should succeed and leave attendance
at 30. A second request should fail and leave that count at 30. Check
a second room too, since a shared counter could change both rooms.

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
a **smaller** difference. Using `<=` would give C the tie. Swap B and C
in the input and keep the strict comparison. Now C arrives first and
wins, with the same 3 cm difference.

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

Suppose a room with 30 seats still displays “open” at 30 attendees.
Use that exact input to check the repair. Both the original and fixed
versions may already display “full” at 31.

| Step | Evidence to look for |
|---|---|
| Run the test on the original code. | A failure should point to the behavior that needs to change. If the test passes, check whether both versions give the same answer for that input. |
| Run the same test after the edit. | At 30 attendees, the test now passes because the display reads “full.” Verify the original capacity stays at 30. |
| Run all tests and inspect the diff. | Existing behavior still works. Every changed line serves the repair or its documentation. |

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| `git diff` omits an expected change | The change is staged or the file is untracked. | Check `git diff --staged` and `git status --short`. Look for `??` beside a new file. |
| The answer is right but the input changed | A method reordered the caller’s list in place. | Save `before = route.copy()`. Compare `route` with `before` after the call. |
| The types match but the display is wrong | The components disagree on field order or units. | Trace a lap from 1,250 to 4,000 ms. Check that the adapter returns 2.75 seconds. |
| A test passes before the repair | The input hides the defect. | Predict both versions on the same case. Try a lap starting after zero and lasting a fractional number of seconds. |
| Counts grow on a second call | A mutable collection survives between reports. | Run the report twice on the same data. Check where the collection is initialized. |
| An import works in the terminal but fails under pytest | The test runner uses a different interpreter or working directory. | Compare interpreter paths. Run `python -m pytest` from the repository root. |

## Practice and preparation

**Ungraded practice.** In your existing HW4 clone, follow `practice/lesson18.md` and edit only `practice/lesson18.py`. Keep these edits local.

**After PA2 closes.** Open the PEX2 repository and read its `README.md`.

(before-pa2)=
## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW4 | Submit the graded work for Lessons 14–17. | Due before class at Lesson 18 |
| PA2 | Read the [scope and submission instructions](lesson19.ipynb). PA2 excludes pandas. The 90 minutes include committing, pushing and verifying the submission. | Lesson 19 |

(l18-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-18">
<summary><strong>Can a docstring tell you when its example is wrong?</strong><span>Optional · Ungraded · 5 min</span></summary>

A teammate reviewing lap times needs to know whether a helper returns
whole seconds or fractional seconds. A lap of 2,750 milliseconds
distinguishes those contracts. Dividing by 1,000 should give 2.75 seconds
when the caller needs fractional seconds.

Python’s `doctest` module can run examples inside a **docstring**,
the string at the start of a function that describes what it does.
In the string below, `>>>` marks the expression to try. The next
line is the expected display. `run_docstring_examples` checks just
the named function. `globals()` supplies the names in this session
so the example can call `seconds`. `verbose=True` shows the comparison.

```{code-cell} python
import doctest


def seconds(ms):
    """Convert a lap time from milliseconds to seconds.

    >>> seconds(2750)
    2.75
    """
    # Convert milliseconds to seconds using ordinary division.
    return ms / 1000


# Run the example from the docstring and report the comparison.
doctest.run_docstring_examples(
    seconds, globals(), name="seconds", verbose=True
)
```

Expected output

```text
Finding tests in seconds
Trying:
    seconds(2750)
Expecting:
    2.75
ok
```

The final `ok` means `seconds(2750)` produced the expected text, `2.75`.
A code review must still check the stated units and the requirement.
Use short, repeatable examples here. Keep a larger collection of
boundary cases in your test suite.

**Try it.** Change only the division operator from `/` to `//`. What difference will the reviewer see?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The check expects `2.75` and gets `2`. Floor division discarded
the fractional part. Choosing 2,750 ms lets the reviewer see lost
time. At 3,000 ms the numerical values would agree even though the
display would change from `3.0` to `3`. Doctest compares text too.

</details>

[Python · Testing examples with doctest](https://docs.python.org/3.11/library/doctest.html#doctest.run_docstring_examples)

</details>
