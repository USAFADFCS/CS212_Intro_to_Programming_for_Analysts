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

# Lesson 16 · Design and refactoring

**Complete Check 4 first.** Close the textbook during the check.
Use the provided Python quick reference.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Identify common code smells that reduce readability or maintainability.
2. Evaluate software decomposition in terms of cohesion and coupling.
3. Refactor code while preserving its required external behavior.
4. Extract reusable functions, classes, or modules from duplicated or overly complex code.
5. Justify significant refactoring decisions.
:::

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Code smell** | A clue that a design may make future work harder | Three reports each calculate their own duration label. |
| **Cohesion** | How closely the work inside one component belongs together | A duration formatter handles the minutes, seconds and padding. |
| **Coupling** | What one component needs to know about another | A calculator depends on the archive's nested field names. |
| **Interface** | How a caller uses a component | A function accepts seconds and returns a pair of integers. |
| **Observable behavior** | What a caller can observe, including side effects | A function returns sorted names and leaves the playlist in its original order. |
| **Refactoring** | Improving internal structure while preserving required behavior | Move the common formatting rule into one helper and keep the same report. |
| **Characterization test** | A test that records what existing code does | Check the exact sequence of track names before extracting a helper. |

### Python tools for separating responsibilities

| Expression | What to expect |
|---|---|
| `divmod(143, 60)` | A pair containing the whole quotient and remainder, `(2, 23)`. |
| `minutes, part = pair` | Unpack the two values into names that explain their roles. |
| `f"{part:02d}"` | Format an integer in decimal with at least two digits, using leading zeros if needed. |
| `sorted(names)` | A new list in sorted order. |
| `names.sort()` | Reorder the list in place and return `None`. |
| `names.copy()` | A separate outer list that still references the same elements. |

## Recognizing a design problem

### Look for a reason to change

An audio archive stores a recording’s duration as `143` seconds.
The screen shows `2:23` and the monthly report adds 143 seconds to
its total. Moving the formatting rule into a helper while keeping
`2:23` is a **refactor**. Displaying `02:23` changes what the user
sees. Test those edits separately.

Suppose one function reads the archive, calculates minutes and seconds,
formats the duration and prints a report. Each change below would
require editing that same function.

| Proposed change | Responsibility affected | Behavior to preserve |
|---|---|---|
| A data supplier renames a field. | Extract seconds from a record. | Minute arithmetic and report format |
| The display needs two digits for minutes. | Format a duration as text. | Raw durations and numerical totals |
| The report goes to a file instead of the terminal. | Send the finished text to its destination. | The text itself |

A **code smell** points to a cost worth investigating. A long function
might express one calculation clearly. A stronger clue here is that
a new file layout and a new display convention both require editing
the same function. Separating those decisions lets you check a layout
change without having to inspect the formatting code.

### Choose the input the calculation needs

Start with one record. The archive represents its duration as whole,
nonnegative seconds. The display needs a string.

<div class="syntax-strip" role="group" aria-label="Audio duration pipeline, from input seconds through arithmetic to a display label">
<code><span class="syntax-result">143 seconds</span> → <span class="syntax-iterate">(2, 23)</span> → <span class="syntax-select">"2:23"</span></code>
<div class="syntax-key"><span class="syntax-result">Input data</span><span class="syntax-iterate">Time arithmetic</span><span class="syntax-select">Display convention</span></div>
</div>

The middle pair comes from integer arithmetic. `143 // 60` gives two
whole minutes. `143 % 60` leaves 23 seconds. The built-in `divmod`
returns both results in that order. Check the identity
`2 * 60 + 23 == 143` before considering the display format.

Compare these **alternative interfaces**. They perform the same arithmetic.
A stopwatch already gives you seconds, so trace where you could pass
the number `65` directly.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Coupled to a row layout
:class-card: comparison-card

```python
def duration(row):
    seconds = row["clip"]["sec"]
    return divmod(seconds, 60)
```

A new field layout requires a change to this arithmetic function.
:::
:::{grid-item-card} Caller supplies the value
:class-card: comparison-card

```python
def duration(seconds):
    return divmod(seconds, 60)
```

The caller understands the record. The function understands seconds.
:::
::::

The first function needs both the archive keys and the conversion
rule. The second has higher **cohesion** because all its work concerns
seconds. It also has less **coupling** to the archive. A stopwatch can
call `duration(65)` directly. With the first version, the caller would
have to build a record just to pass the number. [SWEBook §6.2.2](https://www.swebook.org/chapters/06-design-and-architecture/index.html#622-coupling-and-cohesion)
describes how the data passed to a function determines what it needs
to know about its caller.

:::{admonition} Browser experiment A · Change the data shape
:class: experiment

Two suppliers report the same duration. Predict the output of both
calls. Then change only the second record's `143` to `61`.
:::

```{code-cell} python
def duration(seconds):
    return divmod(seconds, 60)

row = {"clip": {"sec": 143}}
alternate = {"runtime": 143}
print(duration(row["clip"]["sec"]))
print(duration(alternate["runtime"]))
```

Both calls print `(2, 23)`. Lines 6 and 7 use different keys, but the
function receives the integer `143` both times. After the edit, only
the second call changes. Its `61` seconds give one minute and one
second, `(1, 1)`. The calculation still knows nothing about either
record layout.

| Seconds | Pair | Meaning of the result |
|---:|---|---|
| 59 | `(0, 59)` | No full minute yet |
| 60 | `(1, 0)` | The minute advances and the remainder resets |
| 61 | `(1, 1)` | The first second of the next minute |

Try `print(duration(row))` in the cell. The call raises `TypeError`
because `divmod` cannot divide a dictionary by 60. Any existing caller that passed the whole record
would encounter that failure if the new version replaced the old one
without another change.

[Python · divmod](https://docs.python.org/3.11/library/functions.html#divmod)

### Preserve a public interface

If another program already calls `duration(row)`, keep that entry
point. The design below shows the intended result. The original
function still accepts a record and delegates the arithmetic to a
new helper, `minute_parts`.

```python
def minute_parts(seconds: int) -> tuple[int, int]:
    return divmod(seconds, 60)

def duration(row):
    seconds = row["clip"]["sec"]
    return minute_parts(seconds)
```

Existing callers still pass a record. A stopwatch can call
`minute_parts(65)` directly. If the archive later renames `"sec"`,
only the record lookup has to change. The two functions still depend
on a common decision about the units. A value in milliseconds would
need conversion before the new helper receives it.

## Recording behavior before an edit

### Check the return value and the input record

Start with the original `duration(row)` from the **Coupled to a row
layout** panel. Before introducing `minute_parts`, check that the
function returns the right pair and leaves the caller’s record intact.
If the original fails either requirement, handle that repair separately.

```python
def test_duration_keeps_record():
    row = {"clip": {"sec": 143}}
    result = duration(row)
    assert result == (2, 23)
    assert row == {"clip": {"sec": 143}}
```

A **characterization test** records what the code does now. Run it
against the original `duration(row)` to establish a baseline. Add `minute_parts` and rerun the
test. Then replace the arithmetic in `duration` with the helper call
and test again. [SWEBook §15.3](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#153-refactoring-under-green-tests)
calls this refactoring under *green* tests. Green means the tests pass
before you take the next small step.

Suppose the new lookup uses `row["clip"].pop("sec")`. The helper still
receives `143`, so the first assertion passes. The second fails because
the caller now holds `{"clip": {}}`. The last edit changed the input
record even though the arithmetic stayed correct.

### Keep the shape of the result

A playlist editor appends a new name to the list it receives. Another
developer proposes returning a tuple with the same entries. Predict
which comparison succeeds.

```{code-cell} python
a = ["alto", "bass"]
b = tuple(a)
print(a == b)
print(list(b) == a)
```

Expected output

```text
False
True
```

The list and tuple differ even though they contain the same strings
in the same order. Converting the tuple on line 4 constructs a list
for that comparison. The value held by `b` is still a tuple.

Add `a.append("tenor")` and print both variables. The list gains a
third entry and the tuple stays the same. Calling `b.append("tenor")`
raises `AttributeError` because tuples have no `append` method. A caller
that appends a name needs a list. Converting every result to a list
before comparing it in a test would hide this change in the interface.

Order and duplicates also matter. Converting `["alto", "bass", "alto"]`
to a set loses both the original order and the second occurrence.
Use an expected sequence when a sequence is part of the promise.

<p class="l01-practice"><strong>Try P16.1</strong> · Capture the original running order.</p>

(l16-review-refactoring)=
## Extracting a helper without changing behavior

(swe-l16)=
### Give a rule a name

A caption must contain at least one character other than whitespace.
The archive checks a record with `has_caption`. An editor previews
plain text and shows a placeholder for unusable captions. A usable
caption should appear exactly as typed, including any surrounding spaces.

```python
def has_caption(row):
    return bool(row["caption"].strip())

def preview(text):
    if text.strip():
        return text
    return "No caption"
```

The two functions return different types, but both use `strip` to
decide whether the caption counts. That duplicated decision is the
**code smell**. Changing only the archive's rule could leave the editor
showing a caption that the archive rejects.

### Separate field lookup from text validation

A **predicate** returns a Boolean. Extract just the shared decision into
the predicate `has_text`. Keep the record lookup in `has_caption` and
the choice of display text in `preview`.

Predict both results for `" "` and `" Wind "`. Then remove only
`.strip()` from line 2 and compare the output.

```{code-cell} python
def has_text(text: str) -> bool:
    return bool(text.strip())

def has_caption(row) -> bool:
    return has_text(row["caption"])

def preview(text):
    if has_text(text):
        return text
    return "No caption"

for text in [" ", " Wind "]:
    print(has_caption({"caption": text}), repr(preview(text)))
```

Expected output before the edit

```text
False 'No caption'
True ' Wind '
```

Line 2 turns the lone space into an empty string, which evaluates to
`False`. For the second input, `strip` produces `"Wind"` for the check.
Line 9 returns the original string. The quotes from `repr` make both
spaces visible. Removing `.strip()` changes the first line to `True ' '`
because a single space is a nonempty string. The second line stays
the same. Both callers now agree on the wrong rule for a blank caption.

Restore `.strip()` before testing the extraction. Start with the original
`has_caption` and `preview` under **Give a rule a name**. These tests
call only the public functions, so they work before `has_text` exists.

```python
def test_blank_caption():
    assert has_caption({"caption": " "}) is False
    assert preview(" ") == "No caption"

def test_preview_keeps_spacing():
    assert preview(" Wind ") == " Wind "
```

First route `has_caption` through the helper and rerun the tests.
Then route `preview` through it and rerun them. The second test catches
a tempting extra change, returning `text.strip()` from `preview`. That
would turn `" Wind "` into `"Wind"` and silently change the display.

### Equal return values can hide a side effect

A display function promises to return a sorted list of track names
while preserving the original playlist. The following revision is
short and uses the same ordering rule. Check the returned list and the
original playlist separately.

:::{admonition} Browser experiment B · Same value, different effect
:class: experiment

Predict the lists held by `a` and `b` after the first print. Run the
cell and compare each one with its starting order. Then try names
that are already sorted.
:::

```{code-cell} python
def display(names):
    return sorted(names)

def revision(names):
    names.sort()
    return names

a = ["Solo", "Chorus", "Intro"]
b = a.copy()
print("returns equal?", display(a) == revision(b))
print("inputs", a, b)
```

Line 9 gives `b` its own list so that one call cannot change the
other call's input. Line 10 prints `returns equal? True`. To interpret
the second print, trace what each function does to the list it receives.

| Observation | `display(a)` | `revision(b)` |
|---|---|---|
| Returned names | Chorus, Intro, Solo | Chorus, Intro, Solo |
| Original list after the call | Solo, Chorus, Intro | Chorus, Intro, Solo |
| Returned list and input are the same object | No | Yes |

The call on line 5 changes `b` in place. Line 6 returns that same
list. If the input already begins in sorted order, comparing its
contents before and after reveals no difference. Use a deliberately
unsorted example to make the effect visible.

Store `result = revision(b)` and append another track to `result`.
The track appears in `b` as well because both names refer to one list.
With `result = display(a)`, adding a track to `result` leaves `a` alone.

[Python · sorted](https://docs.python.org/3.11/library/functions.html#sorted)
· [Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

<p class="l01-practice"><strong>Try P16.2</strong> · Test one decision in isolation.</p>

## Sharing a rule across callers

### Separate calculation from presentation

A clip list shows a duration beside every title and a total at the
bottom. Keep durations numeric while you calculate the total. Apply
the same formatting rule at each place that needs a display string.

:::{admonition} Browser experiment C · A shared display rule
:class: experiment

Predict the label for eight seconds. Trace the total before formatting.
Replace the colon **between** the two fields on line 3 with a dash
and count how many labels change.
:::

```{code-cell} python
def stamp(seconds):
    minutes, part = divmod(seconds, 60)
    return f"{minutes}:{part:02d}"

clips = [61, 64, 8]
print([stamp(n) for n in clips])
print("Total", stamp(sum(clips)))
```

| Call | Minutes and seconds | Returned string |
|---|---|---|
| `stamp(61)` | `(1, 1)` | `"1:01"` |
| `stamp(64)` | `(1, 4)` | `"1:04"` |
| `stamp(8)` | `(0, 8)` | `"0:08"` |
| `stamp(sum(clips))` | `(2, 13)` | `"2:13"` |

Line 6 formats each clip separately. Line 7 adds the original values
to get `133`, then formats that number once. All four labels use line 3,
so changing the separator produces `1-01`, `1-04`, `0-08` and `2-13`.

In `f"{minutes}:{part:02d}"`, the first colon sits **outside** the braces.
It appears in the string. The second colon introduces the **format specifier**
for `part`. The `0` requests leading zeros, `2` sets the minimum field
width and `d` selects a decimal integer.

Try `stamp(68)` with and without `:02d`. The same duration displays as
`"1:08"` or `"1:8"`. Padding only the seconds is a display convention.
If the archive requires two digits for minutes as well, edit the minutes
field in the formatter to `{minutes:02d}`. With the original separator,
68 seconds now displays as `"01:08"`. The addition on line 7 stays the same.

[Python · Format specifications](https://docs.python.org/3.11/library/string.html#format-specification-mini-language)

### Let the caller choose the destination

Like `stamp`, a formatter for the recording crew’s equipment should
return a string. The caller needs to combine several items on one line
before printing. Predict the strings stored in `lines` just before the
final statement.

```{code-cell} python
def line(label, count):
    return f"{label} × {count}"

lines = [line("mic", 2), line("stand", 1)]
print(" | ".join(lines))
```

Expected output

```text
mic × 2 | stand × 1
```

Each call to `line` returns a string. The list holds `["mic × 2", "stand × 1"]`.
On line 5, `join` places the separator between those strings. Only the last
line decides to print the result.

Replace the helper's `return` with a call to `print`. Each item appears
on screen as the list is built, but the helper now returns `None`.
The final `join` raises `TypeError` because the list contains two
`None` values. A helper that returns text gives its caller the option
to print it, save it or compare it with an expected string.

### Choose a function, class or module for the responsibility

| Situation | Design choice | Reason |
|---|---|---|
| One calculation needs a clear name. | Extract a function such as `minute_parts`. | Its inputs and return value describe the operation. |
| Several operations maintain the same changing state. | Consider a class for a playlist and its editing operations. | One object can protect the rules for its own track list. |
| Separate reports use the same formatting convention. | Place `stamp` in a shared `durations.py` module. | Each report imports the same function when it needs a label. |
| Two displays only happen to look alike today. | Keep the rules separate until you know they should change together. | A clip length may exceed 59 minutes. A clock reading has a different meaning. |

To try the shared module, put the **original** `stamp` from experiment C
in `durations.py`, with a colon and no leading zero on the minutes.
Put the following caller in a second file in the same scratch folder.

```python
from durations import stamp

print(stamp(68))
```

Running the caller should print only `1:08`. If the individual clips
and total also appear, check whether the demonstration statements
execute when Python imports the module. Keep those statements in the
caller or guard them with `if __name__ == "__main__":`.

[Python · The main guard](https://docs.python.org/3.11/library/__main__.html)

<p class="l01-practice"><strong>Try P16.3</strong> · Check the refactored behavior.</p>

## Justifying a refactor

Name the change that was costly, explain the decision and give evidence.
For the archive, “The clip list and total must use the same time format.
Both now call `stamp`. The formatter adds one function to follow, but a
padding change needs one edit. We still get `0:08` for the shortest clip
and `2:13` for the total of 133 seconds.”

Run `git diff` to inspect the actual changes. A passing test can verify
the output even when the old logic still appears in two places. A short
diff can show a new helper even when no caller uses it. Look at both.

## Troubleshooting

| Symptom | What to inspect |
|---|---|
| Existing callers fail despite a passing helper test | Compare parameter order, units and field names at the call site. |
| Returned values look right but later steps fail | Check the type, order, duplicates and any change to the input. |
| A helper receives a growing list of unrelated arguments | Identify which decision needs each value. Consider separating the decisions. |
| A supposedly shared calculation still has two implementations | Find each original expression and check where the new helper is called. |
| Importing the helper prints a demonstration | Move executable statements inside a main guard or into the caller. |

## Assignments and submission

Keep your practice tests across all three tasks. For the graded work,
run `python check.py --task 16.2` before changing the reports to
capture the original behavior.

| Work in HW4 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson16.md` and `practice/lesson16.py` | `python check.py --practice 16` |
| Homework | `lesson16.md`, `lesson16.py` and `weather_tools.py` | `python check.py --lesson 16` |

**HW4 is due before class at Lesson 18.**

**Next lesson** · [DataFrames and selection](lesson17.ipynb) starts with
the **PEX1 code review**. Revisit your submitted code before class.
Be ready to trace intermediate values, explain a rejected input and
describe how a changed requirement could affect a caller.
