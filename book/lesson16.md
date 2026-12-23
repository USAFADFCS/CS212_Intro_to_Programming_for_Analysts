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
| **Code smell** | A visible clue that a design may be hard to change | Three reports each implement the same rule for formatting a duration. |
| **Cohesion** | How closely the work inside one component belongs together | A duration formatter handles the minutes, seconds and padding. |
| **Coupling** | What one component needs to know about another | A calculator depends on the archive's nested field names. |
| **Interface** | How a caller uses a component | A function accepts seconds and returns a pair of integers. |
| **Wrapper** | A function that keeps an existing interface and delegates work | `duration(row)` reads a field and calls `minute_parts(seconds)`. |
| **Predicate** | A function that returns `True` or `False` | `has_text(" ")` returns `False` because the string contains only whitespace. |
| **Side effect** | An observable action beyond the return value | Sorting the caller’s playlist in place changes its running order. |
| **Observable behavior** | What a caller can observe, including side effects | A function returns sorted names and leaves the playlist in its original order. |
| **Refactoring** | Improving internal structure while preserving required behavior | Move the common formatting rule into one helper and keep the same report. |
| **Characterization test** | A test that records what existing code does | Check the exact sequence of track names before extracting a helper. |

### Python syntax for durations, strings and lists

| Expression | What to expect |
|---|---|
| `divmod(143, 60)` | A pair containing the whole quotient and remainder, `(2, 23)`. |
| `minutes, part = pair` | Unpack the two values into names that explain their roles. |
| `f"{part:02d}"` | Format an integer in decimal with at least two digits, using leading zeros if needed. |
| `repr(" Wind ")` | A representation that shows the boundaries of the string, including the spaces. |
| `sorted(names)` | A new list in sorted order. |
| `names.sort()` | Reorder the list in place and return `None`. |
| `names.copy()` | A separate outer list that still references the same elements. |
| `tuple(names)` and `list(names)` | Collect the items in iteration order into a tuple or a list. Both retain duplicates. |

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

Programmers call a clue like this a **code smell**. The function can
pass every test and still be hard to change. Here, a supplier changing
a field name and an editor changing a display convention both send you
to the same function. Separate the field lookup from the formatting
rule so you can check each change on its own.

As [Martin Fowler explains](https://martinfowler.com/bliki/CodeSmell.html),
a smell is a reason to investigate. A long function, for example, may
already express one coherent calculation clearly.

### Choose a boundary for the change

The board and email digest in {ref}`Lesson 11 <l11-decide-what-belongs-in-a-module>`
shared a width rule. Each caller still chose its own label.
Here, the decision you want to share may be buried inside a larger
function. Start by tracing one proposed change through the callers.

| Symptom | What to trace | Possible refactor |
|---|---|---|
| Two callers must change together. | Find the rule both callers implement. | Extract a function for that rule. Keep each caller's output format separate. |
| One function changes for unrelated reasons. | Identify who can change each requirement. | Separate the supplier’s field lookup from the editor’s display convention. |
| An operation needs an entire record for one value. | Identify the smallest input that supplies the information. | Give the calculation just the value. Keep the record lookup in one place. |

Use **cohesion** to evaluate the work inside a component. Use
**coupling** to evaluate what that component assumes about the rest
of the program. A proposed split helps if it lets one decision change
without forcing unrelated edits elsewhere.
See [SWEBook §6.2.3 · Design guidelines for modules](https://www.swebook.org/chapters/06-design-and-architecture/index.html#623-design-guidelines-for-modules).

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

Recall {ref}`Lesson 14’s timetable <l14-read-a-nested-dictionary-one-key-at-a-time>`.
Looking up a stop gave you a dictionary of directions. The archive
uses the same two steps to find a number.
Start with `row = {"clip": {"sec": 143}}` and trace which keys the
caller must know to extract the duration.

<div class="syntax-strip" role="group" aria-label="The key clip selects a dictionary. The key sec selects the integer 143 from that dictionary.">
<code>row<span class="syntax-iterate">["clip"]</span> → {"sec": 143}<br>row<span class="syntax-iterate">["clip"]</span><span class="syntax-select">["sec"]</span> → 143</code>
<div class="syntax-key"><span class="syntax-iterate">First lookup · recording details</span><span class="syntax-select">Second lookup · seconds</span></div>
</div>

If the archive changes the inner key to `"seconds"`, the first lookup
still works. The second raises `KeyError: 'sec'`. That identifies which
part of the interface depends on the file layout.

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
because `divmod` cannot divide a dictionary by 60. Any existing caller
that passed the whole record would encounter that failure if the
numeric version replaced the original function.

[Python · divmod](https://docs.python.org/3.11/library/functions.html#divmod)

## Recording behavior before an edit

### Check the return value and the input record

A **characterization test** records what existing code does. A
requirement tells you what it should do. Confirm that the two agree
before using the current result as the standard for a refactor. If
they disagree, isolate the defect and handle the repair separately.

The archive promises to return a pair and leave the caller's record
intact. In a scratch folder, start `test_duration.py` with the working
record version of `duration` and its test.

```python
def duration(row):
    seconds = row["clip"]["sec"]
    return divmod(seconds, 60)

def test_duration_keeps_record():
    row = {"clip": {"sec": 143}}
    result = duration(row)
    assert result == (2, 23)
    assert row == {"clip": {"sec": 143}}
```

Run `python -m pytest -q test_duration.py`. The single test passes.
Now each small edit has a baseline. Keep the test unchanged as you
move the calculation.

### Preserve a public interface

The archive needs `duration(row)`. A stopwatch needs the same arithmetic
and already has seconds. Keep the archive’s public call intact while
moving the calculation into a shared helper.

<figure class="lesson-flow">
<figcaption>Follow the archive’s example record</figcaption>
<ol>
<li><strong><code>duration(row)</code></strong><span>Read <code>row["clip"]["sec"]</code> to get 143 seconds.</span></li>
<li><strong><code>minute_parts(143)</code></strong><span>Split 143 into whole minutes and leftover seconds.</span></li>
<li><strong>Return <code>(2, 23)</code></strong><span>The archive caller still receives the same pair.</span></li>
</ol>
</figure>

1. Add `minute_parts` above the original function. Rerun the test.
2. Change only the last line of `duration` to call the helper.

Read `seconds: int` as the input the helper expects and
`-> tuple[int, int]` as its promise to return a pair of integers.
The hint leaves the order up to the contract. Here the first integer
counts whole minutes and the second counts leftover seconds.

```python
def minute_parts(seconds: int) -> tuple[int, int]:
    return divmod(seconds, 60)

def duration(row):
    seconds = row["clip"]["sec"]
    return minute_parts(seconds)
```

Run the same command after the second edit. The test still passes.
This is [refactoring under green tests](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#153-refactoring-under-green-tests).
If a test fails, undo the most recent edit, confirm the earlier
version passes and try a smaller change.

The original function is now a **wrapper**. It translates the archive's
input into the helper's input. The stopwatch calls `minute_parts(65)`
directly and gets `(1, 5)`.

- **Field name changes.** Edit the wrapper where it reads the field.
- **Units change.** Both callers expect seconds. A supplier reporting
  milliseconds must convert them before calling the helper.

**Try an edit that leaves the arithmetic alone.** Replace
`row["clip"]["sec"]` in the wrapper with `row["clip"].pop("sec")`.

- **First assertion passes.** The helper still receives `143`.
- **Second assertion fails.** The caller now holds `{"clip": {}}`.

Restore the lookup and check that the test passes again.

### Keep the shape of the result

A playlist editor appends a new name to the list it receives. Another
developer proposes returning a tuple with the same entries. The calls
`tuple(a)` and `list(b)` convert the outer sequence and preserve the
order of the items. Predict which comparison succeeds.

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

**Same strings, different operations.** Line 4 constructs a list
for one comparison. The value of `b` stays a tuple.

| Try in the cell | What to look for |
|---|---|
| Add `a.append("tenor")` and print both variables. | Only the list gains a third entry. |
| Then try `b.append("tenor")`. | Tuples have no `append` method. Python raises `AttributeError`. |

A caller that appends names needs a list. Converting every result to a
list before comparing it in a test would hide that change in the interface.

Read the length as part of the contract too. A duration has exactly
two fields, while a playlist can have any number of names.

| Type hint | Meaning | Example |
|---|---|---|
| `tuple[int, int]` | Exactly two integers | `(2, 23)` |
| `tuple[str, ...]` | Any number of strings, including zero | `()`, `("alto",)`, `("alto", "bass")` |

The three dots in the hint mean the item type can repeat. In a value,
the comma in `("alto",)` makes a one-item tuple. `("alto")` is just a
string. [Python · Annotating tuples](https://docs.python.org/3.11/library/typing.html#annotating-tuples)

**Check both sides of the call.**

- **Returned sequence.** Converting `["alto", "bass", "alto"]` to a set
  loses order and the second `"alto"`. Compare with an expected sequence
  when the caller needs both.
- **Original list.** Save its contents first, as in
  {ref}`Lesson 15’s queue example <l15-capture-the-earlier-state>`.
  An alias follows later edits. A shallow copy preserves the old order
  while sharing the items inside.

<p class="l01-practice"><strong>Try P16.1</strong> · In <code>practice/lesson16.md</code>, record the running order and check that the original entries survive the call unchanged.</p>

(l16-review-refactoring)=
## Extracting a helper without changing behavior

(swe-l16)=
### Give a rule a name

A caption must contain at least one character other than whitespace.
The archive checks a record with `has_caption`. An editor previews
plain text and shows a placeholder for unusable captions. A usable
caption should appear exactly as typed, including any surrounding spaces.

Both callers use `strip()`, which returns a string with surrounding
whitespace removed. An empty string is false.

- **Archive.** `bool(...)` converts the stripped text to `True` or `False`.
- **Editor.** The `if` tests the stripped text directly.

Start a scratch file named `test_captions.py` with the two working
functions. Trace `" Wind "` through both. Which string does the editor
actually return?

```python
def has_caption(row):
    return bool(row["caption"].strip())

def preview(text):
    if text.strip():
        return text
    return "No caption"
```

| Caller | Value tested after `strip()` | Value returned |
|---|---|---|
| `has_caption` | `"Wind"` | `True` |
| `preview` | `"Wind"` | `" Wind "` with its spaces intact |

**The duplicated decision is the code smell.** If only the archive’s
rule changes, the editor could still display a caption the archive rejects.

(l16-protect-both-callers-before-extracting-a-predicate)=
### Protect both callers before extracting a predicate

Add these tests below the original functions. Each checks an outcome
the caller can observe before the helper exists.

```python
def test_blank_caption():
    assert has_caption({"caption": " "}) is False
    assert preview(" ") == "No caption"

def test_caption_keeps_spacing():
    assert has_caption({"caption": " Wind "}) is True
    assert preview(" Wind ") == " Wind "
```

Run `python -m pytest -q test_captions.py`. Both tests pass. The
second one guards against returning `text.strip()` from `preview`.
That tempting edit would turn `" Wind "` into `"Wind"` and change
the display.

The shared decision needs only the text. Define a **predicate** that
returns a Boolean. Add it and the following test to the same file.
Keep both original callers in place for this run.

```python
def has_text(text: str) -> bool:
    return bool(text.strip())

def test_text_decision():
    assert has_text("") is False
    assert has_text(" ") is False
    assert has_text(" Wind ") is True
```

The report now shows three passes. This checks the new decision in
isolation. It gives no evidence yet that either caller uses it. That
requires a change to the callers and a review of the resulting code.

### Separate field lookup from text validation

Use the function definitions below as a guide for the next two edits.
In `test_captions.py`, change `has_caption` to call `has_text` and rerun
the tests. Then make the same change in `preview` and rerun. Both times,
all three tests should pass. Leave the record lookup in `has_caption`
and the choice of display text in `preview`.

In the browser, predict both results for `" "` and `" Wind "`. Then
remove only `.strip()` from line 2 and compare the output.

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

Restore `.strip()` in the browser. For the two original callers, test
results and code inspection answer different questions.

| Evidence | What it establishes | What it could miss |
|---|---|---|
| The two original tests pass. | The sample captions still produce the right public results. | One caller could still contain a duplicate rule. |
| The helper test passes. | Empty, blank and usable text give the expected decisions. | The archive could look up the wrong field. |
| Both callers use `has_text` once, and only the helper calls `strip`. | A future change to the decision belongs in one place. | A caller could still return the wrong display text. |

For example, change `row["caption"]` to `row["title"]` in `has_caption`
and rerun pytest. The helper test passes. Both caller tests fail with
`KeyError` before the helper receives anything. Restore the field
name. A test of the helper alone cannot exercise a caller's lookup.

<p class="l01-practice"><strong>Try P16.2</strong> · In <code>practice/lesson16.md</code>, extract the scheduling decision and test the helper before changing its caller.</p>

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

Follow the two results after the calls. Append `"Encore"` to each
returned list and check which original playlist also changes.

<div class="l04-map b2-lab" data-playlist-demo role="group" aria-label="Compare the original playlist and the returned list">
<div class="l04-controls" hidden>
<div role="group" aria-label="Choose a point in each program"><button type="button">After the calls</button><button type="button">After appending "Encore"</button></div>
</div>
<div class="b2-pair">
<div><strong><code>result = display(a)</code></strong><small>Original list a</small><code>Solo, Chorus, Intro</code><small>Returned list</small><code data-copy>Chorus, Intro, Solo</code><b>result is a → False</b></div>
<div><strong><code>result = revision(b)</code></strong><small>Original list b</small><code data-in-place>Chorus, Intro, Solo</code><small>Returned list</small><code data-in-place>Chorus, Intro, Solo</code><b>result is b → True</b></div>
</div>
<div role="status" aria-atomic="true">The returned lists have equal contents. Only revision has reordered its input.</div>
</div>

The call on line 5 changes `b` in place. Line 6 returns that same
list. If the input already begins in sorted order, comparing its
contents before and after reveals no difference. Use a deliberately
unsorted example to make the effect visible.

**Restore the original input order.** After the last line, try each
call followed by `result.append("Encore")`.

- **`result = revision(b)`**. Print `b`. It holds
  `["Chorus", "Intro", "Solo", "Encore"]` because both names refer
  to one list.
- **`result = display(a)`**. Print `a`. It keeps the original order
  and only the first three tracks.

[Python · sorted](https://docs.python.org/3.11/library/functions.html#sorted)
· [Python tutorial §5.1 · List methods](https://docs.python.org/3.11/tutorial/datastructures.html#more-on-lists)
· [Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

## Sharing a rule across callers

### Separate calculation from presentation

A clip list shows a duration beside every title and a total at the
bottom. Keep durations numeric while you calculate the total. Apply
the same formatting rule at each place that needs a display string.

Read `f"{minutes}:{part:02d}"` one field at a time.

| Part | What it does |
|---|---|
| `{minutes}` | Insert the number of whole minutes. |
| `:` outside the braces | Print a literal colon between the numbers. |
| `{part:02d}` | The inner colon introduces the **format specifier**. `0` requests leading zeros, `2` sets the minimum width and `d` selects a decimal integer. |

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

**Try `stamp(68)` with the original separator.** The addition on line 7
stays the same through all three edits.

- Without `:02d`, the duration reads `"1:8"`.
- Pad just the seconds with `:02d` to get `"1:08"`.
- To require two digits for minutes too, use `{minutes:02d}`. The
  duration now reads `"01:08"`.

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

<figure class="lesson-flow">
<figcaption>How the equipment report reaches the screen</figcaption>
<ol>
<li><strong><code>line</code></strong><span>Return one string per item. The list holds <code>["mic × 2", "stand × 1"]</code>.</span></li>
<li><strong><code>join</code></strong><span>Place the separator between the strings on line 5.</span></li>
<li><strong><code>print</code></strong><span>The caller chooses where the full report goes.</span></li>
</ol>
</figure>

**Replace the helper’s `return` with a call to `print`.** Both items
appear while Python builds the list. Each call now returns `None`, so
`join` receives two `None` values and raises `TypeError`. Returning
text lets the caller print it, save it or compare it with an expected string.

### Choose a function, class or module for the responsibility

| Situation | Design choice | Reason |
|---|---|---|
| One calculation needs a clear name. | Extract a function such as `minute_parts`. | Its inputs and return value describe the operation. |
| Several operations maintain the same changing state. | Consider a class for a playlist and its editing operations. | One object can protect the rules for its own track list. |
| Separate reports use the same formatting convention. | Place `stamp` in a shared `durations.py` module. | Each report imports the same function when it needs a label. |
| Two displays only happen to look alike today. | Keep the rules separate until you know they should change together. | A clip length may exceed 59 minutes. A clock reading has a different meaning. |

Separate the formatter from its caller. The shared file contains
only the original `stamp` from experiment C. It defines a function
without printing a clip list.

<!-- module: durations.py -->

```python
def stamp(seconds):
    minutes, part = divmod(seconds, 60)
    return f"{minutes}:{part:02d}"
```

Run this caller directly in {ref}`Live Code <browser-live>`. For VS Code,
download `durations.py` into an empty folder and save the caller in a
second file there. Predict which lines will appear on import.

```{code-cell} python
from durations import stamp

print(stamp(68))
```

Running the caller should print only `1:08`. If the individual clips
and total also appear, check whether the demonstration statements
execute when Python imports the module. Keep those statements in the
caller or guard them with `if __name__ == "__main__":`.

[Python · The main guard](https://docs.python.org/3.11/library/__main__.html)

## Justifying a refactor

| What to explain | Evidence from the clip report |
|---|---|
| Problem | The clip list and the total need the same time format. |
| Decision | Both call `stamp`. |
| Remaining cost | There is one more function to follow. A padding change now takes one edit. |
| Evidence | The shortest clip still shows `0:08` and 133 seconds still shows `2:13`. |

**Verify the structure and behavior separately.**

1. **Inspect the diff.** Use `git diff` before staging and
   `git diff --staged` for staged edits. Check that every intended caller
   uses the helper and the old implementation is gone.
2. **Rerun the original tests.** Check each caller’s behavior on the
   cases you selected.

<p class="l01-practice"><strong>Try P16.3</strong> · In <code>practice/lesson16.md</code>, reconnect the running order, rerun its tests and explain which decisions remain in the caller.</p>

## Troubleshooting

| Symptom | What to inspect |
|---|---|
| Existing callers fail despite a passing helper test | Inspect the argument just before the call. Check units and field names. A lookup can fail before the helper runs. |
| Returned values look right but later steps fail | Compare the input with a snapshot. Check the result's type, order and duplicates before converting it. |
| A helper receives a growing list of unrelated arguments | Trace each parameter to the decision it affects. If two groups change independently, separate those decisions. |
| A supposedly shared calculation still has two implementations | Search for the original expression and trace each caller. A new helper can pass its own tests while sitting unused. |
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

(l16-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-16">
<summary><strong>How much repeated work can a rover avoid?</strong><span>Optional · Ungraded · 5 min</span></summary>

A rover can move exactly 1 or 2 meters per command. How many ordered
command sequences cover 5 meters? For 3 meters, the three possibilities
are `1 + 1 + 1`, `1 + 2` and `2 + 1`. Order matters.

Group the paths by their **first** move. With `n` meters left,
a one-meter move leaves `n - 1` and a two-meter move leaves `n - 2`.
Add the two counts. At 1 meter there is just one move. At 0 meters
there is exactly one way to finish — stop. These are the base cases
for {ref}`the recursive calls <l06-call-stack>`. Use nonnegative
whole numbers for `n`.

The branches overlap. Both `ways(4)` and `ways(3)` need `ways(2)`.
**Memoization** means remembering a result for reuse. The
{ref}`decorator <l15-decorators>` `@lru_cache(maxsize=8)` wraps the
function with storage for up to eight recent inputs and their answers.
A **miss** runs the body. A **hit** returns a saved answer. When the
cache fills, the least recently used entry makes room for the next one.

```{code-cell} python
from functools import lru_cache

@lru_cache(maxsize=8)
def ways(n):
    if n <= 1:
        return 1
    return ways(n - 1) + ways(n - 2)

print("Routes", ways(5))
info = ways.cache_info()
print("Runs", info.misses, "Hits", info.hits)
```

Expected output

```text
Routes 8
Runs 6 Hits 3
```

**Follow one repeated call.** Start with an empty cache.
Step until `ways(2)` returns its first answer. When another branch
asks for `ways(2)`, will that call need to visit 1 and 0 again?
Compare both versions at the same distance. Each run starts fresh.
The call path shows the distances still waiting for an answer, with
the current call on the right. The diagram always starts at 5 meters,
even if you edit the cell.

<div class="algorithm-trace" data-trace="rover" role="group" aria-label="Rover calls and saved route counts">
<p>The first calculation of ways(2) adds 1 + 1 to get 2. A cache hit reuses 2 without more calls. At 5 meters both versions find eight routes. The function body runs 15 times without caching and six times with caching.</p>
</div>

Keep caching when the answer depends only on the inputs and the
function repeats enough work to justify storing results. Cache keys
must be {ref}`hashable <l04-hashable-dictionary-keys-and-set-members>`.
A function reading a live sensor could return an old measurement
on a cache hit.

**Try it.** Insert a second `print("Routes", ways(5))` before `info = ways.cache_info()`. Which counter changes?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The second call prints `Routes 8` again. The last line becomes
`Runs 6 Hits 4`. The answer for 5 is already saved, so even the
first split into 4 and 3 is unnecessary. Rerunning the whole cell
defines a new function and starts with an empty cache.

</details>

[Python · lru_cache](https://docs.python.org/3.11/library/functools.html#functools.lru_cache)

</details>
