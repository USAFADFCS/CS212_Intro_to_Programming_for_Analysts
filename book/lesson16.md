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
| **Code smell** | A visible clue that a design may be hard to change | Three reports use separate copies of a rounding rule. A change to two decimal places requires three edits. |
| **Cohesion** | How closely the work inside one component belongs together | A date formatter checks the month and pads single digits. Both tasks help it display a date such as `"2027-01-05"`. |
| **Coupling** | What one component needs to know about another | A calculator reads `row["clip"]["sec"]`. Renaming the field `"sec"` breaks the calculation even though the units stay the same. |
| **Interface** | How a caller uses a component | Your `minute_parts` function accepts seconds and returns minutes and leftover seconds. `minute_parts(65)` returns `(1, 5)`. |
| **Wrapper** | A function that accepts a familiar input and passes work to another function | Your `total_price(order)` accepts an order such as `{"prices": [4, 6]}` and returns `sum(order["prices"])`. The caller gets `10` without having to look up the prices. |
| **Predicate** | A function that returns `True` or `False` | A function called `has_text` checks for at least one character other than whitespace. `has_text(" ")` returns `False`. |
| **Side effect** | An observable action beyond the return value | If a function calls `items.clear()` on the list you pass in, you see an empty list after the call. |
| **Observable behavior** | What a caller can observe, including side effects | With `scores = [9, 2]`, `sorted(scores)` returns `[2, 9]` and leaves `scores` unchanged. A test can check both facts. |
| **Refactoring** | Improving internal structure while preserving required behavior | Move a repeated conversion into one helper. Both reports should still show 90 minutes as 1.5 hours. |
| **Characterization test** | A test that records what existing code does | Before editing a heading formatter, check that `"  Hi  "` currently becomes `"Hi"`. Save that result in a test. |

### Python syntax for durations, strings and lists

| Expression | What to expect |
|---|---|
| `divmod(143, 60)` | Get the quotient and remainder as `(2, 23)`. That splits 143 seconds into 2 minutes and 23 seconds. |
| `minutes, part = pair` | With `pair = (2, 23)`, Python assigns `2` to `minutes` and `23` to `part` in order. |
| `f"{part:02d}"` | Format an integer with at least two digits. For `part = 8`, the result is the string `"08"`. |
| `repr(" Wind ")` | With `print(repr(" Wind "))`, the output `' Wind '` shows the spaces between the word and the quotes. |
| `sorted(names)` | With `names = ["Kim", "Ada"]`, return `["Ada", "Kim"]`. The original list still starts with `"Kim"`. |
| `names.sort()` | With `names = ["Kim", "Ada"]`, move `"Ada"` to the front of `names` and return `None`. |
| `names.copy()` | With `names = ["Li"]`, get a new list containing the same string. Appending to the copy leaves `names` unchanged. |
| `tuple(items)` and `list(items)` | With `items = [3, 3, 1]`, get `(3, 3, 1)` or a new `[3, 3, 1]`. Both keep order and duplicates. |

## Recognizing a design problem

### Look for a reason to change

An audio archive stores a recording’s duration as `143` seconds.
The screen shows `2:23` and the monthly report adds 143 seconds to
its total. You can change how the screen pads the digits without
changing a single number in the report. Moving the formatting rule into
a helper while keeping `2:23` is a **refactor**. Displaying `02:23` changes what the user
sees. Test those edits separately.

One function reads the archive, calculates minutes and seconds,
formats the duration and prints a report. Suppose the supplier renames
the seconds field the same week an editor asks for two digits in the
minutes column. Which lines would you have to revisit for each request?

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

```{code-cell} python
def record_duration(row):
    # Look up the seconds first.
    seconds = row["clip"]["sec"]
    return divmod(seconds, 60)


def duration(seconds):
    # Use seconds directly.
    return divmod(seconds, 60)


row = {"clip": {"sec": 143}}
print(record_duration(row))
print(duration(row["clip"]["sec"]))

# A stopwatch already supplies seconds.
print(duration(65))
```

Expected output

```text
(2, 23)
(2, 23)
(1, 5)
```

The second function has higher **cohesion** because it does one job,
converting seconds into minutes and seconds. It also has less **coupling**
to the archive because it never mentions the keys `"clip"` and `"sec"`. A stopwatch can
call `duration(65)` directly and get `(1, 5)`. With the first version,
the caller would have to build `{"clip": {"sec": 65}}` just to pass
the same number. [SWEBook §6.2.2](https://www.swebook.org/chapters/06-design-and-architecture/index.html#622-coupling-and-cohesion)
describes how the data passed to a function determines what it needs
to know about its caller.

:::{admonition} Browser experiment A · Change the data shape
:class: experiment

Two suppliers report the same duration. Predict the output of both
calls. Then change only the second record's `143` to `61`.
:::

```{code-cell} python
def duration(seconds):
    # Return whole minutes and the seconds left over.
    return divmod(seconds, 60)


# Compare two ways of storing the same duration.
row = {"clip": {"sec": 143}}
alternate = {"runtime": 143}

# Adapt each record to the same input measured in seconds.
print(duration(row["clip"]["sec"]))
print(duration(alternate["runtime"]))
```

Expected output

```text
(2, 23)
(2, 23)
```

The two lookups use different keys, but `duration` receives the integer `143` both times. After the edit, only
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
numeric version replaced the original function. To give the stopwatch
a simpler call while keeping the archive working, first write down what
an archive caller can rely on.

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
    # Find the length and split it into minutes and seconds.
    seconds = row["clip"]["sec"]
    return divmod(seconds, 60)

def test_duration_keeps_record():
    row = {"clip": {"sec": 143}}
    result = duration(row)

    # Check the result and the original record separately.
    assert result == (2, 23)
    assert row == {"clip": {"sec": 143}}
```

Run `python -m pytest -q test_duration.py`. The single test passes.
The first assertion checks what `duration` gives back. The second
checks what the monthly report will find when it reads the same record.
A function could return `(2, 23)` and still delete the field the report
needs. Keep the test unchanged as you move the calculation.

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

1. In `test_duration.py`, add `minute_parts` above the original function. Rerun the test.
2. Change only the last line of `duration` to call the helper.

Read `seconds: int` as the input the helper expects and
`-> tuple[int, int]` as its promise to return a pair of integers.
Both `(2, 23)` and `(23, 2)` fit that hint. Here the first integer
counts whole minutes and the second counts leftover seconds.

```python
def minute_parts(seconds: int) -> tuple[int, int]:
    # Split seconds independently of the record layout.
    return divmod(seconds, 60)

def duration(row):
    # Keep the existing caller interface and pass on only the seconds.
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
- **Units change.** If a new supplier sends `65000` milliseconds, convert
  that value to `65` seconds before calling `minute_parts`. Passing
  `65000` directly would give `(1083, 20)` for a recording that lasts
  just over a minute.

**Try an edit that leaves the arithmetic alone.** Replace
`row["clip"]["sec"]` in the wrapper with `row["clip"].pop("sec")`.

- **First assertion passes.** The helper still receives `143`.
- **Second assertion fails.** The caller now holds `{"clip": {}}`.

Restore the lookup and check that the test passes again.

(keep-the-shape-of-the-result)=
### Preserve the return type, order and length

A playlist editor appends a new name to the list it receives. Another
developer proposes returning a tuple with the same entries. The calls
`tuple(a)` and `list(b)` convert the outer sequence and preserve the
order of the items. Predict which comparison succeeds. Then decide
whether that passing comparison protects the editor’s next operation.

```{code-cell} python
a = ["alto", "bass"]

# Keep the same items and order in a different container.
b = tuple(a)

# Compare the containers before and after converting back to a list.
print(a == b)
print(list(b) == a)
```

Expected output

```text
False
True
```

**Same strings, different operations.** `list(b)` constructs a list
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
(give-a-rule-a-name)=
### Identify a duplicated decision before extracting a helper

A caption must contain at least one character other than whitespace.
The archive checks a record with `has_caption`. An editor previews
plain text and shows a placeholder for unusable captions. A usable
caption should appear exactly as typed, including any surrounding spaces.

Both callers use `strip()`, which returns a string with surrounding
whitespace removed. An empty string is false.

- **Archive.** `bool(...)` converts the stripped text to `True` or `False`.
- **Editor.** The `if` tests the stripped text directly.

Compare `has_caption({"caption": " Wind "})` with `preview(" Wind ")`.
The archive receives a record and the editor receives a string. Does
the editor keep the spaces when it returns the caption?

```{code-cell} python
def has_caption(row):
    # Ignore surrounding spaces when deciding whether text exists.
    return bool(row["caption"].strip())

def preview(text):
    # Check the trimmed text before choosing what to show.
    if text.strip():
        return text
    return "No caption"


# The quotes from repr make the surrounding spaces visible.
print(has_caption({"caption": " Wind "}))
print(repr(preview(" Wind ")))
```

Expected output

```text
True
' Wind '
```

| Caller | Value tested after `strip()` | Value returned |
|---|---|---|
| `has_caption` | `"Wind"` | `True` |
| `preview` | `"Wind"` | `" Wind "` with its spaces intact |

| Caption supplied | `has_caption` returns | `preview` returns |
|---|---|---|
| `" Wind "` | `True` | `" Wind "` with both spaces |
| `" "` | `False` | `"No caption"` |

The validation step strips spaces for the decision. The display
returns the original text when the check succeeds.

**The duplicated decision is the code smell.** Suppose the archive stores
`"-"` for a missing caption. If only the archive learns to reject that
value, the editor will still show a dash. First make the two callers
share the existing rule. Treat a new rule about dashes as a separate
change.

(l16-protect-both-callers-before-extracting-a-predicate)=
### Protect both callers before extracting a predicate

In a scratch file named `test_captions.py`, copy the two functions above without the demonstration calls. Add these tests below them. Each checks an outcome
the caller can observe before the helper exists.

```python
def test_blank_caption():
    # Check both callers on a caption containing only a space.
    assert has_caption({"caption": " "}) is False
    assert preview(" ") == "No caption"

def test_caption_keeps_spacing():
    # Test meaningful text with surrounding spaces.
    assert has_caption({"caption": " Wind "}) is True
    assert preview(" Wind ") == " Wind "
```

Run `python -m pytest -q test_captions.py`. Both tests pass. The
second one guards against returning `text.strip()` from `preview`.
That tempting edit would turn `" Wind "` into `"Wind"` and change
the display.

The shared decision needs only the text. Define a **predicate** that
returns a Boolean. Add it and the following test to `test_captions.py`.
Keep both original callers in place for this run.

```python
def has_text(text: str) -> bool:
    # Convert the trimmed string to a yes-or-no answer.
    return bool(text.strip())

def test_text_decision():
    # Check both kinds of blank input and one real caption.
    assert has_text("") is False
    assert has_text(" ") is False
    assert has_text(" Wind ") is True
```

Three tests now pass, even though the archive and editor still call
`strip()` themselves. Search the file for `.strip()` and you’ll find
three copies of the decision. After the next two edits you should find
just one, inside `has_text`.

### Separate field lookup from text validation

Use the function definitions below as a guide for the next two edits.
In `test_captions.py`, change `has_caption` to call `has_text` and rerun
the tests. Then make the same change in `preview` and rerun. Both times,
all three tests should pass. Leave the record lookup in `has_caption`
and the choice of display text in `preview`.

In the browser, predict both results for `" "` and `" Wind "`. Then
remove only `.strip()` from `has_text` and compare the output.

```{code-cell} python
def has_text(text: str) -> bool:
    # Test for content after removing surrounding whitespace.
    return bool(text.strip())


def has_caption(row) -> bool:
    # Let the caller find the field and the helper decide about the text.
    return has_text(row["caption"])


def preview(text):
    # Keep the original spacing when the text has content.
    if has_text(text):
        return text
    return "No caption"


# Use repr to make any spaces in the preview visible.
for text in [" ", " Wind "]:
    print(has_caption({"caption": text}), repr(preview(text)))
```

Expected output before the edit

```text
False 'No caption'
True ' Wind '
```

`text.strip()` turns the lone space into an empty string, which evaluates to
`False`. For the second input, `strip` produces `"Wind"` for the check.
The `preview` function returns the original string. The quotes from `repr` make both
spaces visible. Removing `.strip()` changes the first line to `True ' '`
because a single space is a nonempty string. The second line stays
the same. Both callers now agree on the wrong rule for a blank caption.

In `test_captions.py`, where `has_text` still uses `strip`, test results
and code inspection answer different questions.

| Evidence | What it establishes | What it could miss |
|---|---|---|
| The two original tests pass. | The sample captions still produce the right public results. | One caller could still contain a duplicate rule. |
| The helper test passes. | Empty, blank and usable text give the expected decisions. | The archive could look up the wrong field. |
| Both callers use `has_text` once, and only the helper calls `strip`. | A future change to the decision belongs in one place. | A caller could still return the wrong display text. |

Back in `test_captions.py`, change `row["caption"]` to `row["title"]`
in `has_caption` and rerun pytest. The helper test passes. Both caller tests fail with
`KeyError` before the helper receives anything. Change the lookup back
to `row["caption"]` and confirm all three tests pass. A test of the helper
alone cannot exercise a caller’s lookup.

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
    # Request a sorted copy for display.
    return sorted(names)


def revision(names):
    # Sort the supplied list before returning it.
    names.sort()
    return names


a = ["Solo", "Chorus", "Intro"]

# Give each version a separate list with the same initial order.
b = a.copy()

# Compare the answers and the two lists after the calls.
print("returns equal?", display(a) == revision(b))
print("inputs", a, b)
```

Expected output

```text
returns equal? True
inputs ['Solo', 'Chorus', 'Intro'] ['Chorus', 'Intro', 'Solo']
```

`b = a.copy()` gives `b` its own list so that one call cannot change the
other call's input. The answers match. To interpret the second print, trace what each function does to the list it receives.

In the diagram, select **After appending "Encore"**. Which original
playlist changes when you append a track to the returned list?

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

The original `a` still begins with `"Solo"`. `names.sort()` moves `"Chorus"`
to the front of `b`, and `revision` returns that same list. Start instead
with `a = ["Chorus", "Intro", "Solo"]`. Now both lists appear unchanged
after the calls, even though the revision still returns the caller’s
own list. The unsorted example exposes the change in order. Appending
a new track exposes the shared list even if the input was in order.

**Check the diagram in experiment B.** Start with
`a = ["Solo", "Chorus", "Intro"]`. At the end of the cell, try each
assignment below followed by `result.append("Encore")`.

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
For example, concatenating the labels `"1:01"` and `"1:04"` would
give `"1:011:04"`. Adding 61 and 64 seconds first lets you display
`"2:05"`.

Read `f"{minutes}:{part:02d}"` one field at a time.

| Part | What it does |
|---|---|
| `{minutes}` | Insert the number of whole minutes. |
| `:` outside the braces | Print a literal colon between the numbers. |
| `{part:02d}` | The inner colon introduces the **format specifier**. `0` requests leading zeros, `2` sets the minimum width and `d` selects a decimal integer. |

:::{admonition} Browser experiment C · A shared display rule
:class: experiment

Predict the label for eight seconds. Trace the total before formatting.
Replace the colon **between** the two fields in the format string with a dash
and count how many labels change.
:::

```{code-cell} python
def stamp(seconds):
    # Split the time, then pad the seconds to two digits.
    minutes, part = divmod(seconds, 60)
    return f"{minutes}:{part:02d}"


clips = [61, 64, 8]

# Apply the same format to each clip and the total duration.
print([stamp(n) for n in clips])
print("Total", stamp(sum(clips)))
```

Expected output

```text
['1:01', '1:04', '0:08']
Total 2:13
```

| Call | Minutes and seconds | Returned string |
|---|---|---|
| `stamp(61)` | `(1, 1)` | `"1:01"` |
| `stamp(64)` | `(1, 4)` | `"1:04"` |
| `stamp(8)` | `(0, 8)` | `"0:08"` |
| `stamp(sum(clips))` | `(2, 13)` | `"2:13"` |

The comprehension formats each clip separately. `sum(clips)` adds
the original values to get `133`, then `stamp` formats that number.
All four labels use the same format string,
so changing the separator produces `1-01`, `1-04`, `0-08` and `2-13`.

The cell uses `divmod` directly so it can run on its own. In the archive
program with `minute_parts`, use `minutes, part = minute_parts(seconds)`
inside `stamp`. The calculation then lives in one place and `stamp` handles
only the display.

**Add `print(stamp(68))` to experiment C.** Use a colon between the
fields. The calculation `divmod(68, 60)` always gives `(1, 8)`.
Change just the format string and compare the last line of output.

- Without `:02d`, the duration reads `"1:8"`.
- Pad just the seconds with `:02d` to get `"1:08"`.
- To require two digits for minutes too, use `{minutes:02d}`. The
  duration now reads `"01:08"`.

[Python · Format specifications](https://docs.python.org/3.11/library/string.html#format-specification-mini-language)

### Let the caller choose the destination

A function that returns a string lets its caller choose where and when
to print it. For an equipment report, build one string per item.
Calling `" | ".join(lines)` places a vertical bar and spaces between
the strings. Predict the contents of `lines` before the final statement.

```{code-cell} python
def line(label, count):
    # Return formatted text so the caller can decide where to show it.
    return f"{label} × {count}"


lines = [line("mic", 2), line("stand", 1)]

# Place the separator only between the entries.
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
<li><strong><code>join</code></strong><span>Place the separator between the strings in <code>lines</code>.</span></li>
<li><strong><code>print</code></strong><span>The caller chooses where the full report goes.</span></li>
</ol>
</figure>

**Try `print(f"{label} × {count}")` in place of the `return` line.**
The two items appear on separate lines while Python builds the list.
Each call now returns `None`, so `join` receives two `None` values and
raises `TypeError`. Returning
text lets the caller print it, save it or compare it with an expected string.

### Choose a function, class or module for the responsibility

| Situation | Design choice | Reason |
|---|---|---|
| One calculation needs a clear name. | Extract a function such as `minute_parts`. | Its inputs and return value describe the operation. |
| Several operations maintain the same changing state. | Consider a class for a playlist and its editing operations. | One object can protect the rules for its own track list. |
| Separate reports use the same formatting convention. | Place `stamp` in a shared `durations.py` module. | Each report imports the same function when it needs a label. |
| Two displays only happen to look alike today. | Keep the rules separate until you know they should change together. | A clip length may exceed 59 minutes. A clock reading has a different meaning. |

A formatting rule needs only its input, so a function is enough.
When several scripts need the rule, put that function in a module
they can import. The whole shared file below defines `stamp`.
It produces no output when imported.

<!-- module: durations.py -->

```python
def stamp(seconds):
    # Format a duration for any caller that supplies seconds.
    minutes, part = divmod(seconds, 60)
    return f"{minutes}:{part:02d}"
```

Run this caller directly in {ref}`Live Code <browser-live>`. For VS Code,
save the function above as `durations.py` in an empty folder and put
the caller below in a second file there. Predict which lines will
appear during the import and which will appear after it.

```{code-cell} python
from durations import stamp

# The caller decides when to display the result.
print(stamp(68))
```

Expected output

```text
1:08
```

The import defines `stamp` without printing. The caller’s `print` then
displays `1:08`. If the individual clips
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

A short review comment could say “The clip list and the total now both
use `stamp`. I checked that 8 seconds still displays as `0:08` and that
the total still displays as `2:13`. If we change the padding rule, I’ll
only have to update `stamp`.”

**Verify the structure and behavior separately.**

1. **Inspect the diff.** Use `git diff` before staging and
   `git diff --staged` for staged edits. Check that every intended caller
   uses the helper and the old implementation is gone.
2. **Rerun the original tests.** Check each caller’s behavior on the
   cases you selected.

<p class="l01-practice"><strong>Try P16.3</strong> · In <code>practice/lesson16.md</code>, reconnect the running order, rerun its tests and explain which decisions remain in the caller.</p>

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| A helper test passes but callers fail | A caller reads the wrong field or passes different units. | Inspect the lookup and the argument just before the call. Does the helper receive seconds? |
| The answer looks right but later steps fail | The function mutated the input or changed the return type. | Compare the input with a saved copy. Check the returned type, order and duplicates before converting it. |
| A helper needs many unrelated arguments | It makes several independent decisions. | Trace each parameter to the decision it affects. Which groups could change separately? |
| A shared calculation still behaves differently in two places | A caller still uses the old expression. | Search for that expression and trace each caller to the helper. |
| Importing a helper prints a demonstration | The module runs display code at the top level. | Import it in a fresh interpreter. Look for calls outside the main guard. |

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

Start at 5 meters. The moves `1, 2` and `2, 1` both leave 2 meters to go.
The two paths are different, but there’s only one question left to answer
for both of them. How many ways can the rover cover those last 2 meters?
**Memoization** means remembering a result for reuse. The
{ref}`decorator <l15-decorators>` `@lru_cache(maxsize=8)` wraps the
function with storage for up to eight recent inputs and their answers.
A **miss** runs the body. A **hit** returns a saved answer. When the
cache fills, the least recently used entry makes room for the next one.
Call `ways.cache_info()` after the calculation to read both counters.
The number of misses tells you how many times the function body ran.

```{code-cell} python
from functools import lru_cache


# Reuse answers for up to eight recently requested inputs.
@lru_cache(maxsize=8)
def ways(n):
    # Count the direct cases without another call.
    if n <= 1:
        return 1

    # Consider both possible first steps.
    return ways(n - 1) + ways(n - 2)


# Request the total for a route with five steps left.
print("Routes", ways(5))

# Inspect the cache after a single top-level call.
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

The six misses are for the six distances, 5 down to 0. As the calls
finish, `ways(3)` can reuse `ways(1)`, `ways(4)` can reuse `ways(2)`,
and `ways(5)` can reuse `ways(3)`. Those are the three hits. Both
versions still give eight routes because each branch contributes its
count even when that count was saved earlier.

Keep caching when the answer depends only on the inputs and the
function repeats enough work to justify storing results. Cache keys
must be {ref}`hashable <l04-hashable-dictionary-keys-and-set-members>`.
A function reading a live sensor could return an old measurement
on a cache hit.

**Try it.** Insert a second `print("Routes", ways(5))` before
`info = ways.cache_info()`. Which counter changes?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The second call prints `Routes 8` again. The last line becomes
`Runs 6 Hits 4`. The answer for 5 is already saved, so even the
first split into 4 and 3 is unnecessary. Rerunning the whole cell
defines a new function and starts with an empty cache.

</details>

[Python · lru_cache](https://docs.python.org/3.11/library/functools.html#functools.lru_cache)

</details>
