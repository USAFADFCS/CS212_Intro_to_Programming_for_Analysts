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
Use the provided Python quick reference. After submitting, reopen
this chapter and your **HW4** folder in VS Code.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Identify common code smells that reduce readability or maintainability.
2. Evaluate software decomposition in terms of cohesion and coupling.
3. Refactor code while preserving its required external behavior.
4. Extract reusable functions, classes, or modules from duplicated or overly complex code.
5. Justify significant refactoring decisions.
:::

## Vocabulary and built-ins

An audio archive stores how long each recording lasts. A file may
contain `143` seconds, the screen may show `2:23` and the monthly
report may use the same 143 seconds in a total. A request to show
`02:23` changes only the display format. Keeping the formatting code
separate lets you add the leading zero without touching the stored
seconds or the monthly total.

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

A **refactor** can move the formatting rule into a function while the
screen still shows `2:23`. Adding the leading zero changes what the user
sees. Treat that as a separate edit so your tests can distinguish a
deliberate change in behavior from an accidental one.

Use {ref}`Live Code <browser-live>` to try the examples independently.
For ungraded work, edit `practice/lesson16.py` in HW4. Keep your tests
as you move from one practice task to the next.

## Recognizing a design problem

### Look for a reason to change

Suppose one function opens an archive file, reads records, calculates
minutes and seconds, formats the duration and prints a report. A change
to any one of these requirements forces you back into the same function.

A useful way to evaluate a design is to imagine a small change. Trace
the files, functions and tests that would need edits.

| Proposed change | Responsibility affected | Behavior to preserve |
|---|---|---|
| A data supplier renames a field. | Extract seconds from a record. | Minute arithmetic and report format |
| The display needs two digits for minutes. | Format a duration as text. | Raw durations and numerical totals |
| The report goes to a file instead of the terminal. | Send the finished text to its destination. | The text itself |

A long function is one clue. A short function can also combine unrelated
decisions. Conversely, several lines that implement one well-defined
calculation may belong together. Look at how the pieces change.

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

The first function has two reasons to change. It knows the archive
keys and the conversion rule. The second concentrates on one operation,
which improves **cohesion**. Removing the field names from that calculation
also reduces its **coupling** to the archive. A stopwatch can use
`duration(65)` in the second version. Using the first would require
building a record just to hold the number.

:::{admonition} Browser experiment A · Change the data shape
:class: experiment

Predict the two pairs. Then create `alternate = {"runtime": 61}`
and add `print(duration(alternate["runtime"]))`. Trace the value passed
to `duration` in each call.
:::

```{code-cell} python
def duration(seconds):
    return divmod(seconds, 60)

row = {"clip": {"sec": 143}}
print(duration(row["clip"]["sec"]))
print(duration(65))
```

Line 5 retrieves `143`, and line 6 supplies `65` directly. The outputs
are `(2, 23)` and `(1, 5)`. The new caller reads the field `"runtime"`
and passes `61`, so the new call produces `(1, 1)`. The calculation
on line 2 stays the same because each caller supplies seconds.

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
point. Extract the arithmetic under a new name. The original function
can delegate the calculation to it.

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

Before moving code, run a small test against the original version.
The test establishes a starting point for the comparison. Confirm that
the observed behavior matches the requirement. If you discover a defect,
decide what the correct result should be and handle the repair separately.

For the public `duration(row)` function, a test can protect both the
return value and the original record.

```python
def test_duration_keeps_record():
    row = {"clip": {"sec": 143}}
    result = duration(row)
    assert result == (2, 23)
    assert row == {"clip": {"sec": 143}}
```

This test would catch a change that removed the field with `pop`.
It would also catch a helper that returned the right two numbers in
the wrong order. Run it again after extracting `minute_parts`.

Make one small change, then rerun the tests. If a test fails, you have one edit to investigate. See [SWEBook §15.3 · Refactoring under passing tests](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#153-refactoring-under-green-tests).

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

<p class="l01-practice"><strong>Try P16.1</strong> in <code>practice/lesson16.md</code> to record the original running order and check what happens to the input.</p>

(l16-review-refactoring)=
## Extracting a helper without changing behavior

### Give a rule a name

A clip has a usable caption when its caption field contains at least
one character other than whitespace. A function that answers a yes-or-no
question is a **predicate**. Predict what it will report for a space
and for a word.

```{code-cell} python
def has_caption(row):
    return bool(row["caption"].strip())

rows = [{"caption": " "}, {"caption": "Wind"}]
print([has_caption(row) for row in rows])
```

Expected output

```text
[False, True]
```

On line 2, the lookup retrieves a string. The call to `strip` removes
surrounding whitespace. The resulting empty string becomes `False`.
The comprehension on line 5 records a Boolean for each row.

Remove `.strip()` and predict the new first result. The string `" "`
is nonempty, so the output becomes `[True, True]`. Every caller would
now count whitespace alone as a usable caption.

### Separate field lookup from text validation

The first version of `has_caption` uses the layout of a clip record.
That can be appropriate when the caller wants to ask a question about
a clip. Suppose a second caller already holds the caption as plain text.
Extract the rule both callers need.

```python
def has_text(text: str) -> bool:
    return bool(text.strip())

def has_caption(row) -> bool:
    return has_text(row["caption"])
```

Test `has_text` on `""`, `" "` and `"Wind"` without constructing a record.
Expect `False`, `False` and `True`. Then rerun the original `has_caption`
test. It checks that the public function still accepts a record and
returns the expected result. Inspect the function body to confirm it
calls `has_text`. The original implementation could pass the same tests
while duplicating the rule.

Use these steps to check the extraction as you go.

1. Run a test against the existing public function.
2. Identify the values the calculation reads and the result it produces.
3. Give the calculation a name and test it on small inputs.
4. Replace the original calculation with a call to the helper.
5. Rerun the original test, then inspect the change for duplicated logic.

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

<p class="l01-practice"><strong>Try P16.2</strong> in <code>practice/lesson16.md</code> to isolate one decision and test it with just the values it needs.</p>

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

A recording crew also needs an equipment summary. Predict the value
stored in `lines` just before the final statement.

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

To try the shared module, put the `stamp` definition from experiment C
in `durations.py`. Put the following caller in a second file in the
same scratch folder.

```python
from durations import stamp

print(stamp(68))
```

Running the caller should print only `1:08`. If the individual clips
and total also appear, check whether the demonstration statements
execute when Python imports the module. Keep those statements in the
caller or guard them with `if __name__ == "__main__":`.

[Python · The main guard](https://docs.python.org/3.11/library/__main__.html)

<p class="l01-practice"><strong>Try P16.3</strong> in <code>practice/lesson16.md</code> to reconnect the helper, rerun your original tests and explain one design choice.</p>

## Justifying a refactor

A useful explanation identifies a problem, the change and the evidence
that the change helped. For example, “The duration display rule appeared
in both reports. Both now call `stamp`. Our tests still produce `0:08`
and `2:13`, and a padding change now requires one edit.”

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

Run the checks from the **HW4 root**. For the graded work, run
`python check.py --task 16.2` once before changing the reports so
you can compare the original behavior with the refactored version.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson16.md` and `practice/lesson16.py` | `python check.py --practice 16` |
| Graded homework | `lesson16.md`, `lesson16.py` and `weather_tools.py` | `python check.py --lesson 16` |

Complete the Lesson 16 entry in `DOCUMENTATION.md`. Finish remaining
work outside class, commit, push and verify the files on GitHub.
**HW4 is due before class at Lesson 18.**

**Next lesson** · [DataFrames and selection](lesson17.ipynb) starts with
the **PEX1 code review**. Revisit your submitted code before class.
Be ready to trace intermediate values, explain a rejected input and
describe how a changed requirement could affect a caller.
