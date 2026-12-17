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

**HW4 was due before class.** Keep your submitted version on GitHub.
Use `practice/lesson18.md` and `practice/lesson18.py` in your existing
HW4 folder for local practice. Use {ref}`Live Code <browser-live>` to
test a prediction and the VS Code terminal for pytest and Git.

## Vocabulary and review tools

| Term | Meaning | Example |
|---|---|---|
| **Diff** | A comparison of two versions | One line disappears and a replacement appears below it. |
| **Caller** | Code that asks another component for a result | A planner calls `available()` to get room numbers. |
| **Supplier** | The component that provides that result | `available()` returns a sequence of rooms. |
| **Contract** | What the caller must provide and what the supplier guarantees | The caller may read the room numbers and must preserve their order. |
| **Regression** | Behavior that worked before a change and now fails | Changing a return type breaks an existing caller. |
| **Adapter** | Code that translates between two interfaces | A reader returns milliseconds and a display expects seconds. |
| **Dependency** | A component another part of the system relies on | A report imports a conversion function from a module. |

### Connect Python expressions to the contract

| Expression | What the reviewer can check |
|---|---|
| `value is None` | Distinguishes a missing value from `0` or `""`. |
| `left, right = pair` | Expects exactly two items. Swapping the items can change their meaning without raising an error. |
| `min(values, default=None)` | Returns `None` for an empty input. The caller needs a way to handle that result. |
| `help(function)` | Shows the signature and documentation. Check the units and assumptions against the caller’s code. |
| `assert original == before` | Can detect a change in a list of numbers if `before` is a copy. A second name for the same list hides the change. |

## Read a diff as a change in behavior

### Identify the versions being compared

A planner asks for the smallest available room number. A teammate
changes the supplier to return an immutable tuple. All three numbers
are still there. Both lists and tuples support reading and comparing items.
Only the list supports sorting in place. A caller that sorts its input
will fail even though the room numbers stayed the same.

```diff
 def available():
-    return [32, 16, 20]
+    return (32, 16, 20)
```

| Command | Evidence | Use in a review |
|---|---|---|
| `git log --oneline -5` | Recent commit subjects and IDs | Find a recent change to inspect. |
| `git show HEAD` | Latest commit message and patch | Trace a changed return value to its callers. |
| `git diff -- practice/lesson18.py` | Unstaged edits to this file | Review local edits still outside the staging area. |
| `git diff --staged` | Changes staged for the next commit | Check which edits the next commit will include. |

The minus line is the old return statement. The plus line replaces it.
The unchanged line tells you which function to search for in the rest
of the project. The caller can be in a different file, outside the diff.

Suppose you edit the return statement, stage it, then change the
docstring without staging it. The commands below compare three versions
of the same tracked file.

| Comparison | What you see in this example |
|---|---|
| `git diff` · working files against the staging area | The docstring edit |
| `git diff --staged` · staging area against the last commit | The return statement edit |
| `git diff HEAD` · tracked working files against the last commit | Both edits |

The next commit includes the staged return statement. A blank `git diff`
alone would only tell you there were no unstaged changes to tracked
files. Use `git status --short` to check for staged and untracked files.
In the two status columns, the first reports staged changes and the
second reports working-file changes. An untracked file appears as `??`.

[Git · Compare changes](https://git-scm.com/docs/git-diff) · [Inspect a commit](https://git-scm.com/docs/git-show)

### Trace what the caller actually needs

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
    print(type(error).__name__, error)
print("original", original)
```

The call returns 16. Line 2 sorts the caller's list in place, so the
last print shows `[16, 20, 32]`. If you change line 5 to a tuple, the
method lookup fails on line 2. The exception handler then prints the
error and execution reaches the final line. `min(rooms, default=None)`
returns `16` for either nonempty sequence without reordering it. For
`[]`, the default supplies `None`.

| Input | Original result | What the caller can observe |
|---|---|---|
| `[32, 16, 20]` | `16` | The list changes order. |
| `[16, 20, 32]` | `16` | The list already looked sorted, hiding the mutation. |
| `(32, 16, 20)` | `AttributeError` | Tuples have no `sort` method. |
| `[]` | `IndexError` | There is no first element. |

### Turn an observation into a review comment

“Use `min`” is a suggestion. Give the author a way to see the problem,
a reason for the change and a way to check the repair.

> Calling `first_room((32, 16))` raises `AttributeError` at `rooms.sort()`.
> The planner only needs the smallest number. Use `min` and add a test
> with an unsorted list to verify the caller’s order stays intact.
> Please confirm the empty-room behavior before we change the display.

Here is a regression check for the list case. Before running it, decide
which assertion fails with the original implementation.

```python
rooms = [32, 16, 20]
before = rooms.copy()
assert first_room(rooms) == 16
assert rooms == before
```

The result check passes, but the preservation check fails. Replacing
`rooms.copy()` with `rooms` would let both assertions pass. The two
names would point at the same changed list. After a repair, rerun the
check and include a tuple case to exercise the interface that changed.

[SWEBook §9.3 · Code review](https://www.swebook.org/chapters/09-static-checking/index.html#93-code-reviews-check-intent-and-trust) asks reviewers to check the author’s intent.
The code shows that `None` can represent no available rooms. The user still
needs to decide how the planner should communicate that result. Once the
team agrees on a message, a display test can check its exact wording.

<p class="l01-practice"><strong>Try P18.1</strong> in <code>practice/lesson18.md</code> to explain a broken assumption and capture it in a test before editing the caller.</p>

## Document the contract

### Document units, ordering and special cases

A signature such as `def gap(start: int, end: int) -> int` omits the units,
the order of events, and the convention at equal times. Put the missing
facts where the next caller will find them.

```python
def gap(start: int, end: int) -> int:
    """Return elapsed seconds between ordered timestamps in milliseconds.

    Drop any partial second. Equal timestamps give zero.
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

A docstring is the first statement in the definition it describes.
Run `help(gap)` after defining the function. A caller can read those
guarantees without opening the source file.

[Python · Docstring conventions](https://peps.python.org/pep-0257/)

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
The display still prints two numbers, but each is on the wrong axis.
An example such as `(12, 12)` would hide the change. Choose distinct
values that make the two fields easy to recognize.

### Choose one place to convert units

A timer returns a status flag and a duration in milliseconds. This
display needs fractional seconds. Reusing `gap` would discard part
of the measurement. Convert the duration once, where it crosses
into the display code.

<div class="syntax-strip" role="group" aria-label="The adapter receives a raw value in milliseconds and converts it once before passing seconds to a display function.">
<code><span class="syntax-result">read()</span> → <span class="syntax-iterate">milliseconds / 1000</span> → <span class="syntax-select">display(seconds)</span></code>
<div class="syntax-key"><span class="syntax-result">Supplier</span><span class="syntax-iterate">Adapter owns conversion</span><span class="syntax-select">Caller expects seconds</span></div>
</div>

:::{admonition} Browser experiment B · Interpret a status separately
:class: experiment

The first field identifies a saved or live reading. The second holds
the measured time. Predict each part of the display for `(False, 0)` and
`(True, 1750)`, then add both pairs to the list on line 6.
:::

```{code-cell} python
def describe(sample):
    cached, milliseconds = sample
    source = "saved" if cached else "live"
    return f"{source} {milliseconds / 1000:g} s"

for sample in [(True, 0), (False, 2250)]:
    print(describe(sample))
```

| Input | Status from the first field | Seconds from the second field | Display |
|---|---|---|---|
| `(True, 0)` | saved | 0 | `saved 0 s` |
| `(False, 2250)` | live | 2.25 | `live 2.25 s` |
| `(False, 0)` | live | 0 | `live 0 s` |
| `(True, 1750)` | saved | 1.75 | `saved 1.75 s` |

Line 3 chooses the label. Line 4 converts the measurement and uses
`:g` to omit unnecessary trailing zeros. Discarding false values would
lose a live reading, a zero duration or both.

Before changing a shared supplier, list the other callers. If the
supplier meets its published contract, a local adaptation can fix one
caller without changing what the others receive. After adapting the
caller, review its diff, update its documentation and rerun the
regression along with a previously passing example.

<p class="l01-practice"><strong>Try P18.2</strong> in <code>practice/lesson18.md</code> to adapt a caller and document the meaning of its inputs.</p>

## Follow state through a collection

### Reset state at the start of each group

Start from what the next operation needs. A list retains order and repeated
values. A dictionary associates a key with information you will look up later.
A set records membership. When you keep a running best value, identify the
record that earned it before you move to another record.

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

Suppose each instrument object reports its family through `family()`.
The caller can use `instrument.family()` without knowing whether the
object stores the answer or computes it. If one instrument appears in
two rooms over the course of the day, a log of visits counts two entries.
An inventory of distinct instruments counts one. To produce the inventory,
keep a set of instrument IDs across all rooms.

| Lifetime | Example | Useful check |
|---|---|---|
| One object | An instrument’s service history | Updating one instrument leaves the others unchanged. |
| One group | Families represented in one room | Add an empty room after a busy one. |
| One report | All families in the building | Run the report twice on the same input. |

<p class="l01-practice"><strong>Try P18.3</strong> in <code>practice/lesson18.md</code> to combine results from public methods and check a repeated call.</p>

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
directly. Predict which binding the assignment on line 4 changes.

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

### Keep the winning record with its comparison value

Two paths cover 90 meters in 3 minutes and 120 meters in 6 minutes.
The first covers 30 meters per minute and the second covers 20. Comparing
only the distances would select the slower path. Store the winning path
alongside its speed so you can report which path won.

A third path covers 60 meters in 2 minutes, tying the first at 30 meters
per minute. To keep the first winner, replace the stored path only for a
strictly greater speed. With `>=`, the third path wins the tie.

Starting with the first path leaves nine comparisons for ten paths.
For an empty collection there is no first path. Handle that case before
indexing and return the empty result specified by the contract.

### Pick a skill to rehearse

| Skill | Try it in a scratch file | Revisit |
|---|---|---|
| Modules and names | Import the same function two ways. Rebind one name and predict both calls. | {ref}`Imports <l11-review-imports>` |
| Classes and state | Create two objects and change one. Check both after each method call. | {ref}`Instance state <l12-review-state>` |
| Composition | Trace a container calling its components. Change one component’s result. | {ref}`Composition <l13-review-composition>` |
| Selection and cost | Change the path order and predict the winner under your tie rule. | {ref}`Selection <l14-review-selection>` |
| Tests and debugging | Write an assertion at an exact boundary. Decide whether the code or the expectation needs a repair. | {ref}`Test design <l15-review-tests>` |
| Refactoring | Extract one repeated calculation. Compare the output and the original inputs before and after. | {ref}`Refactoring <l16-review-refactoring>` |
| Integration | Trace a changed return shape from supplier to display. Identify where conversion belongs. | {ref}`Field order and units <l18-review-integration>` |

### Rehearse the workflow

From the HW4 root, run the following commands on your local practice
work. Read a failure from the assertion back to its inputs, correct
one problem, then rerun the failing check and the full set.

```sh
python check.py --task P18.2
python -m pytest -q practice/lesson18.py
python check.py --practice 18
python -m ruff check practice/lesson18.py
python -m ruff format --check practice/lesson18.py
git diff -- practice/lesson18.py
```

Check the commit already submitted for HW4. Keep today's practice local.

## Before PA2

[Lesson 19](lesson19.md) covers the assessment scope and logistics.
**PA2 excludes pandas.** The 90 minutes include committing, pushing
and verifying the submitted version. PEX2 opens after PA2.
