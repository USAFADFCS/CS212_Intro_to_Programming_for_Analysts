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

# Lesson 9 · Testing fundamentals and PA1 preparation

:::{admonition} Lesson objectives
:class: learning-objectives

1. Derive test cases from program requirements.
2. Distinguish normal, boundary, invalid, and edge-case inputs.
3. Write and execute basic automated tests.
4. Interpret a failing test to determine whether the likely problem is the implementation, the test, or the requirements.
5. Improve a program using evidence from testing.
:::

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Test case** | An input, the required behavior and a reason to try it | For a function that counts words, try `""`. Expect `0` to check that empty text is handled. |
| **Expected result** | What the requirement says should happen | If an alarm must sound at 80 °C or hotter, a reading of exactly 80 °C should trigger it. |
| **Actual result** | What you observe when you run the code | Your function should double a number. Calling `double(4)` returns `6`. The actual result is `6` even though the rule calls for `8`. |
| **Assertion** | A claim the program can check | `assert len(["A", "B"]) == 2` passes silently. Change the expected count to `3` and Python raises `AssertionError`. |
| **Callable** | An object you can call with parentheses | Assign `candidate = len`. Calling `candidate("tool")` now returns `4`. |
| **Regression test** | A test kept to catch a previous defect if it returns | A search once skipped the first item. After fixing it, keep a test that looks for `"a"` in `["a", "b"]` and expects index `0`. |

### Reading test code

| Keyword or expression | Example and effect |
|---|---|
| `assert actual == 1` | For `actual = True`, this passes silently because Python treats `True` and `1` as equal in a numeric comparison. |
| `type(True) is int` | Returns `False`. The exact type of `True` is `bool`. |
| `isinstance(True, int)` | Returns `True`. Python accepts subclasses of `int`, including `bool`. |
| `Callable[[str], str]` | After `from collections.abc import Callable`, this hint describes a function that takes one string (`[str]`) and returns a string (the final `str`). For example, `normalize("den")` could return `"DEN"`. |
| `actual is None` | For `actual = 0`, this gives `False`. It tests for `None` specifically, so you can distinguish a reported zero from an absent result. |
| `print(repr(""))` | Displays `''` so you can distinguish an empty string from a missing line of output. |
| `assert type(actual) is int, "Expected an integer"` | With `actual = True`, Python raises `AssertionError` and includes the message `Expected an integer`. |

Compare the {ref}`checks for a counting function <l09-value-and-type>` when a result has the right value but the wrong type.

Use assertions to check your reasoning during testing. For required
input validation, use an explicit check in the function. Python can
skip assertions when it runs with optimization enabled.

[Python · The assert statement](https://docs.python.org/3.11/reference/simple_stmts.html#the-assert-statement)
· {ref}`Lesson 7 on checking a prediction with an assertion <l07-use-an-assertion-to-catch-a-wrong-answer>`

**HW2 was due before class.** Use the local `practice/` folder for PA1
preparation. Keep the submitted version unchanged.

## From requirements to tests

(l09-choose-cases-that-distinguish-behaviors)=
### Choose cases that distinguish behaviors

Choose inputs that could distinguish two plausible implementations.
Start with an ordinary input and ask where a different interpretation
of the requirement would change the answer.

A function should return the last two characters of a string. If the
string is shorter, it should return the whole string.

A function that asks for the second-to-last character and then the last
one could pass every test with a long word. What happens when you try
`"x"`? There’s a last character but no second-to-last one. With `""`,
neither position exists.

| Input | Expected result | Reason to test it |
|---|---|---|
| `"tool"` | `"ol"` | An ordinary input needs just its last two characters. |
| `"ABC"` | `"BC"` | This is one character above the cutoff. Drop just the first character. |
| `"AB"` | `"AB"` | Exactly two characters meet the cutoff. |
| `"x"` | `"x"` | One character is available. |
| `""` | `""` | An empty string still satisfies the input guarantee. |

- **Normal case** · `"tool"` checks everyday behavior.
- **Boundary cases** · `"x"`, `"AB"` and `"ABC"` fall just below, at and
  just above the cutoff. A function that keeps every string of length
  three or less could pass the original `"tool"` check and fail on `"ABC"`.
- **Edge case** · `""` challenges the assumption that a first character exists.

One input can belong to several categories. **An empty string is valid.**
The integer `7` is an **invalid input** here. If the caller guarantees
a string, behavior for `7` is unspecified. If the contract requires a
`TypeError` for non-strings, test for that exception. In that case,
returning `""` would be a defect. Without the extra requirement, a test
that insists on a particular response to `7` would add a rule of its own.

### Separate the expected and actual results

Work out the expected result before running the function. If you use
the function itself to calculate the expectation, the same error can
appear on both sides of the comparison.

<div class="syntax-strip" role="group" aria-label="An assertion compares observed and required behavior">
<code><span class="syntax-iterate">assert</span> <span class="syntax-result">actual</span> == <span class="syntax-select">expected</span></code>
<div class="syntax-key"><span class="syntax-iterate">check this condition</span><span class="syntax-result">what the function returned</span><span class="syntax-select">what the requirement predicts</span></div>
</div>

For `"tool"`, compare the whole returned string with `"ol"`. Checking its length alone would let
`"to"` pass even though those are the first two characters.

(l09-value-and-type)=
### Values can compare equal while types differ

When a requirement specifies an **exact type**, check it with
`type(actual) is int` for an integer, `type(actual) is str` for a
string, and so on. Use `isinstance` when subclasses should also pass.

Suppose a function must return the number of items as a built-in
`int`. A Boolean tells you only whether the list contains any items.
For a one-item list, `True == 1` passes a value check. And because
`bool` is a subclass of `int`, `isinstance(True, int)` passes too.
An exact type check can detect the mistake. A second input with two
items will also expose the difference between counting and testing
for a nonempty list.

:::{admonition} Browser experiment A · Check the value and the type
:class: experiment

Run the cell with `len(items)`. Change only line 2 to
`return bool(items)`. Predict which assertion will fail first.
:::

```{code-cell} python
def count_items(items) -> int:
    return len(items)


# Inspect both the value and its Python type.
actual = count_items(["blue"])
print("result:", actual, type(actual))

# Check the count and its type separately.
assert actual == 1
assert type(actual) is int
```

Expected output

```text
result: 1 <class 'int'>
```

| Result | `actual == 1` | `isinstance(actual, int)` | `type(actual) is int` |
|---|---|---|---|
| `1` from `len(items)` | `True` | `True` | `True` |
| `True` from `bool(items)` | `True` | `True` | `False` |

**Keep `return bool(items)` for these three runs.** The `-> int`
hint leaves the returned Boolean unchanged.

1. **One item** · The value check passes because `True == 1`. The type check raises
   `AssertionError` because `True` has type `bool`.
2. **Change the type check** · Replace the last line with
   `assert isinstance(actual, int)`. Both checks now pass, even with
   the Boolean result.
3. **Two items** · Use `actual = count_items(["blue", "red"])` and
   `assert actual == 2`. The value check now fails first because `True` does not equal `2`.
   Python stops before the type check.

**Let the requirement guide the test.** If either `1` or `1.0` is valid,
requiring exactly `int` would reject a correct result.

[Python · `isinstance`](https://docs.python.org/3.11/library/functions.html#isinstance)
· [Boolean values](https://docs.python.org/3.11/library/functions.html#bool)
· [The type of an object](https://docs.python.org/3.11/library/functions.html#type)

## Testing a supplied function

(l09-passing-a-function-and-calling-it)=
### Passing a function and calling it

You have two versions of a function that should return the last two
characters of a string. Call the first `original_tail` and the proposed
repair `repaired_tail`. To compare them fairly, run exactly the same
checks on both. Let a test accept the function as an argument so
you can change the implementation without rewriting any assertions.

Recall {ref}`Lesson 2’s call to help <l02-read-a-function-s-documentation-with-help>`. You passed a function so Python
could describe it. Here you pass a function so a test can run it.
In `check_tail(original_tail)` the name
`original_tail` refers to the function itself. Inside `check_tail`, the
parameter `candidate` now refers to that same function.
`candidate("AB")` calls it with the string `"AB"`.

Both checks below receive `original_tail`. Its index `[-2]` returns
just `"A"` for `"AB"`. The repair uses the slice `[-2:]` to return
`"AB"`. Which function actually receives `"AB"` in each check?

```{code-cell} python
def original_tail(text):
    # Use a single index from the end.
    return text[-2]


def repaired_tail(text):
    # Take a slice through the end.
    return text[-2:]


def check_fixed(candidate):
    # Call a fixed implementation.
    assert repaired_tail("AB") == "AB"


def check_tail(candidate):
    # Call the function passed in.
    assert candidate("AB") == "AB"


# Pass the same faulty function to both checks.
check_fixed(original_tail)
print("Fixed call passed")

# Report the expected failure of the second check.
try:
    check_tail(original_tail)
except AssertionError:
    print("Supplied function failed")
```

Expected output

```text
Fixed call passed
Supplied function failed
```

`check_fixed` always calls `repaired_tail`, so its success tells you
nothing about `original_tail`. In `check_tail`, `candidate` refers to
`original_tail`. Its result `"A"` fails the assertion, and the caller
reports the failure.

Passing `original_tail` gives the test a function to call. Passing
`original_tail("AB")` would run the function first and give the test
its result. If that result were a string, the test would then try to
call a string and raise `TypeError`. The test needs to choose its own inputs.

(l09-run-the-same-tests-before-and-after-a-repair)=
### Run the same tests before and after a repair

Watch the colon in the two implementations. `text[-2]` asks for the
second-to-last character. `text[-2:]` asks for a slice from that
position through the end. If the string has only one character, the
index is out of range and the slice keeps the available character.

:::{admonition} Browser experiment B · Follow the first failure
:class: experiment

Run the checks on `repaired_tail`. Then change the last line to
`check_tail(original_tail)`. Use the traceback to identify the first
input that exposes the defect.
:::

```{code-cell} python
def check_tail(candidate):
    # Check an ordinary input and one shorter than two characters.
    assert candidate("tool") == "ol"
    assert candidate("x") == "x"


def original_tail(text):
    # Use a single index from the end.
    return text[-2]


def repaired_tail(text):
    # Take a slice through the end.
    return text[-2:]


# Pass the function itself so the test chooses the inputs.
check_tail(repaired_tail)
```

**Expected behavior** · Both assertions pass silently. No text appears.
A failed assertion stops the function, so the order of tests can change
the first failure you see.

With `original_tail`, the first call returns `"o"`. Index `-2` selects one
character. The requirement calls for the last two, `"ol"`. The
comparison for `"tool"` raises `AssertionError` before the test tries `"x"`.

Move the `"x"` assertion above the `"tool"` assertion and run the
original function again. This time a one-character string has no
position `-2`. Python raises `IndexError` **inside the function**
before the assertion can compare a result.

| Last line of the traceback | Where to look first |
|---|---|
| `AssertionError` | Compare the returned value and the expected value against the requirement. |
| `IndexError: string index out of range` | Inspect the index and the string length at the failing lookup. |

Restore `check_tail(repaired_tail)` and add `assert candidate("") == ""`
at the end of `check_tail`. The slice `text[-2:]` returns the available
characters even when the string has fewer than two, so all three checks
pass. Let unexpected failures reach the checker. When the contract
requires an exception, a test should also fail if the call returns normally.

### Read the callable type in practice

A test can receive a function and call it. Keep both signatures in view.
The import gives you `Callable`, a type hint describing an object
you can call. Read `Callable[[str], str]` from the inside out.
The inner `[str]` lists the argument types. Here the test will pass
one string to `candidate`. The `str` after the comma is the expected
return type of `candidate`.

The final `-> None` belongs to `check_tail` itself. When the
assertions pass, the test reaches the end of its body and Python
returns `None` to its caller.

```{code-cell} python
from collections.abc import Callable

# The candidate takes one string and returns one string.
def check_tail(candidate: Callable[[str], str]) -> None:
    assert candidate("tool") == "ol"
    assert candidate("x") == "x"


def repaired_tail(text):
    # Take a slice through the end.
    return text[-2:]


# Show what the test itself returns after checking both inputs.
print(check_tail(repaired_tail))
```

Expected output

```text
None
```

<div class="syntax-strip" role="group" aria-label="The supplied function takes one string and returns a string. The test itself returns None.">
<code>def check_tail(candidate: Callable[<span class="syntax-iterate">[str]</span>, <span class="syntax-result">str</span>]) <span class="syntax-select">-&gt; None</span>:</code>
<div class="syntax-key"><span class="syntax-iterate">Input to candidate</span><span class="syntax-result">Result from candidate</span><span class="syntax-select">Result from check_tail</span></div>
</div>

A callable can take more than one argument. In these examples,
`candidate` and `masker` name the functions under test. Suppose
`text = "tool"` and `width = 2`.

| Type hint | How to call the function | Expected result type |
|---|---|---|
| `Callable[[str], str]` | `candidate(text)` | A string |
| `Callable[[str, int], str \| None]` | `masker(text, width)` | A string or `None` |

Like the {ref}`type hints in Lesson 2 <l02-type-hints>`, a `Callable`
hint describes the expected types. Python does not enforce the hint
when you pass a function to `check_tail`. The call and the assertion
can fail for different reasons.

- If `candidate("tool")` returns the integer `2`, the call succeeds.
  The assertion comparing `2` with `"ol"` catches the wrong result.
- If `candidate` requires two arguments, the call itself raises
  `TypeError` because the test supplied only one.

If the contract requires `None`, use `assert actual is None`.
An empty string also evaluates to false, so `assert not actual` would
accept both outcomes.

<p class="l01-practice"><strong>Try P9.1</strong> · In <code>practice/lesson09.md</code>, test the masking function before repairing it.</p>

A **PASS** for P9.1 means one of your assertions rejected the supplied
buggy function. An incorrect expectation can do that too. Check each
expected result against the written rule before changing the function.

[Python · Callable types](https://docs.python.org/3.11/library/collections.abc.html#collections.abc.Callable)

(l09-repair)=
## Diagnosing failures

(l09-check-the-expected-result-independently)=
### Check the expected result independently

A failing assertion tells you that two values disagree. To decide
which one is wrong, work from the requirement. Here the program must
add the numbers in the list.

```{code-cell} python
# Compare the sum with a total worked out by hand.
values = [2, 3]
actual = sum(values)
expected = 5

# Include both values in the message if the check fails.
assert actual == expected, f"Expected {expected}, observed {actual}"
```

**Expected behavior** · The original check passes silently. Change only
`expected` to `6` and run it again. The failed assertion now supplies a
message containing both values.

```text
AssertionError: Expected 6, observed 5
```

Adding 2 and 3 by hand gives 5. The function already satisfies the
requirement. The mistake is in the test.

For the next run, use `values = [4, 3]` with `expected = 5`. The message
reports `Expected 5, observed 7`. The old expectation belonged to
`[2, 3]`. Derive a new expectation whenever you change the input.

### Decide what to repair

Suppose the requirement only says “return the last two characters.”
For `"x"`, returning the available character and rejecting a short input
are both plausible. The original requirement at the start of this chapter
explicitly says to keep the whole short string. That sentence is the
evidence for expecting `"x"`.

| Evidence | Possible cause | Useful action |
|---|---|---|
| The result differs from a hand calculation | An intermediate value is already wrong. | Trace the smallest input that still fails. |
| The expected value is surprising | The test may encode the wrong rule. | Derive it again without using the function. |
| The function raises an exception | The case may require an exception or the function may have failed early. | Read the traceback and inspect the input at the failing line. |
| Two outcomes seem reasonable | The requirement may omit a boundary or tie rule. | State the input and both interpretations. Ask for clarification. |

Keep a failing case that demonstrates a real defect. Repair the cause,
rerun that case and then rerun earlier cases. A change that handles a
short string could still break a long one. The earlier tests protect
against that regression.

<p class="l01-practice"><strong>Try P9.2</strong> · In <code>practice/lesson09.md</code>, repair the function and rerun your tests.</p>

(l09-pa1-review)=
## PA1 review of indexes and slices

### Indexing selects one character and slicing selects a range

An index selects one existing position. A slice selects a range that
starts at the first index and stops **before** the second. Compare
what happens at the end of a string.

```{code-cell} python
word = "planet"

# Each index selects one character.
print([word[2], word[-1]])

# Show the slices together so even an empty string is visible.
print([word[1:4], word[-2:], word[6:8]])
```

Expected output

```text
['a', 't']
['lan', 'et', '']
```

An out-of-range index raises `IndexError`. A slice excludes its stop
position and can be shorter than requested. `word[6:8]` starts just
past the last character, so the last item is the empty string `''`.

### The excluded endpoint

In `"orbit"`, index `4` identifies the last character and index `5` is
just past the end. Predict which characters appear in each slice.
Run the cell, then change the last line to `print(word[5:8])` and
run it again. What did `repr` make visible?

```{code-cell} python
word = "orbit"

# Compare a middle slice with the end of the word.
print(word[1:4])
print(word[-2:])

# Use repr so even an empty string is visible.
print(repr(word[5:8]))
```

```text
rbi
it
''
```

The first slice takes positions 1, 2 and 3. The second starts two
positions from the end. `repr` makes the empty string visible as `''`.
Printing that string directly shows only a blank line.

**Compare the end of `"orbit"` with the position just beyond it.**

| Expression to try | Result | Why |
|---|---|---|
| `word[4:8]` | `"t"` | The slice starts on the final character. It stops when the string runs out. |
| `word[5:8]` | `""` | The slice starts at the string length. No characters remain. |
| `word[5]` | `IndexError` | A single index must identify an existing character. |

### Odd and even lengths

| Word | Character indexes | Central positions |
|---|---|---|
| `CARTS` | `0:C 1:A 2:R 3:T 4:S` | Index 2 |
| `PLANET` | `0:P 1:L 2:A 3:N 4:E 5:T` | Indexes 2 and 3 |

Pair the outside letters and work inward. In `CARTS`, pair `C` with `S`
and `A` with `T`. Only `R` remains. In `PLANET`, the last pair is `A`
and `N`. If a rule asks for one middle letter from an even-length word,
check whether it wants the left or right one. Spaces and punctuation
still occupy positions.

(l09-complete-windows)=
### Complete windows

A **window** is a group of adjacent items examined together. Slide a
window two characters wide through `"orbit"` one position at a time.
Starting at positions 0, 1, 2 and 3 gives `"or"`, `"rb"`, `"bi"` and `"it"`.
The next start, position 4, gives only `"t"`.
Python accepts that shorter slice. To keep only complete windows, work
backward from the last possible start. A five-character word has room
for two characters starting at `5 - 2 = 3`. For this word, `range(4)`
includes start 3 and leaves out start 4. A one-character
input has no complete two-character window even though slicing it can
return that one character.

[Python · Sequence operations](https://docs.python.org/3.11/library/stdtypes.html#common-sequence-operations)

<p class="l01-practice"><strong>Try P9.3</strong> · In <code>practice/lesson09.md</code>, test the first and last complete windows.</p>

(l09-loops)=
## PA1 review of loops and summaries

### Include the starting observation in the maximum

A maximum depends on which observations the requirement includes. In
this example, the starting observation counts and each update supplies
a new observed value. An empty list of updates still leaves one observation.

For the display, `[start]` makes a one-item list. The `+` in
`[start] + updates` joins the two lists into a new list. The loop
still visits only the items in `updates`.

:::{admonition} Browser experiment C · Initial state is evidence too
:class: experiment

Predict the peak. Run the cell, then try `updates = []`. Finally set
`start = -3` and `updates = [-8, -6]`. Compare `peak = start` with
`peak = 0` for the negative case.
:::

```{code-cell} python
start = 8
updates = [4, 6, 1]

# The start counts even when there are no updates.
peak = start

# Keep the larger of the previous peak and the latest reading.
for value in updates:
    peak = max(peak, value)

print("observed states:", [start] + updates)
print("peak:", peak)
```

Expected output

```text
observed states: [8, 4, 6, 1]
peak: 8
```

| Start | Updates | Peak | What the case checks |
|---|---|---|---|
| `8` | `[4, 6, 1]` | `8` | The start can exceed every later value. |
| `8` | `[]` | `8` | Zero updates still leave the starting value. |
| `-3` | `[-8, -6]` | `-3` | Zero would invent an observation. |

With the negative inputs, `peak = 0` reports zero because none of the
observed values exceeds it. That peak never occurred.

To check whether the loop visits the final update, use `peak = start`
with `start = 4` and `updates = [6, 1, 8]`. The peak is 6 before
the last pass and 8 afterward. Skipping the last item would leave 6.

### Count transitions separately from observations

Suppose a device reports a starting value and each new value after one
adjustment. Count the moves until the device first reaches `1`. The
starting value required no move. Predict the count for the trace
`9 → 4 → 7 → 2 → 1`.

<figure class="lesson-flow">
<figcaption>Five observed states, four transitions. The target is 1.</figcaption>
<ol>
<li><strong><code>9 → 4</code></strong><span>Start at 9, the highest observation. Count one move.</span></li>
<li><strong><code>4 → 7</code></strong><span>The state rises. Stopping here would miss the target.</span></li>
<li><strong><code>7 → 2</code></strong><span>The third move lowers the state again.</span></li>
<li><strong><code>2 → 1</code></strong><span>Stop after four moves. Starting at 1 would take zero moves.</span></li>
</ol>
</figure>

**Does the loop always finish?** This trace demonstrates one input.
To justify termination for every permitted input, use a stated guarantee
or identify a quantity that must make progress toward a bound. The
observed value itself can rise, as `4 → 7` shows. In the next example,
the number of files left to inspect decreases on every pass, which gives
you a way to tell that the loop must finish.

(l09-exit-paths)=
### Trace `continue`, `break` and loop `else`

A batch of files is ready to upload. Skip empty files and stop at the
first file larger than 10 MB. The count includes every file inspected,
even an empty or oversized one. Predict what the cell will print for
`sizes = [0, 6, 12, 3]`. Then try the other lists in the table, changing
only `sizes` between runs.

```{code-cell} python
sizes = [0, 6, 12, 3]
inspected = 0

while inspected < len(sizes):
    size = sizes[inspected]
    # Count this file even if we skip its upload.
    inspected += 1

    # Skip this upload but continue inspecting the batch.
    if size == 0:
        continue

    # End the batch when a file exceeds the limit.
    if size > 10:
        print("Too large")
        break
    print("Upload", size)
else:
    # The loop reached the end without a break.
    print("Finished batch")

print("Inspected", inspected)
```

Expected output

```text
Upload 6
Too large
Inspected 3
```

| Sizes in MB | Output, in order | Explanation |
|---|---|---|
| `[0, 6, 12, 3]` | `Upload 6`, `Too large`, `Inspected 3` | The zero skips one upload. The 12 ends the loop before the 3. |
| `[10, 0]` | `Upload 10`, `Finished batch`, `Inspected 2` | The final `continue` leads to a false condition. |
| `[12]` | `Too large`, `Inspected 1` | A `break` on the last file still bypasses `else`. |
| `[]` | `Finished batch`, `Inspected 0` | The condition is false on the first test. |

On the first pass, `inspected` is the index `0`, so `sizes[inspected]`
reads the empty file’s size. `inspected += 1` advances to `1` before `continue`
sends you back to the loop condition. That same `1` now points to the
6 MB file. Each pass counts the current file and advances the index.

**Trace these changes on paper.**

- **`continue`** · Imagine moving `inspected += 1` past the empty-file check.
  The first `continue` leaves the index at 0. The loop would read zero forever.
- **`break`** · The oversized file skips the loop’s `else`. The final count still prints.
- **`return` inside a function** · Replacing `break` with `return` exits
  the function immediately. The count message would be skipped too.

**Try a `for` loop.** Replace the `while` line with `for size in sizes:`
and delete `size = sizes[inspected]`. Keep `inspected += 1`. Run each
list again. The messages should agree on every row. A `for` loop gets its next item directly from `sizes`. Forgetting
to increment `inspected` would give an incorrect count, but the loop
would still advance.

(track-when-an-upload-pauses-and-resumes)=
### Test decisions that depend on earlier state

When a decision depends on history, build two tests that reach the same
input from different starting states. If the answers should differ,
those tests can expose a program that remembers only the latest value.

A device starts uploading a file. It pauses the upload when the signal
drops to one bar or less. It resumes the upload at three or more bars.
At two bars the device keeps its previous state. This prevents a
signal fluctuating between one and two bars from repeatedly restarting
the upload.

Trace the signal from left to right. Each column starts in the state
where the preceding column ended.

| Signal in bars | 2 | 1 | 2 | 3 | 2 |
|---|---|---|---|---|---|
| State before | Active | Active | Paused | Paused | Active |
| Action | Keep | Pause | Keep | Resume | Keep |
| State after | Active | Paused | Paused | Active | Active |

A faulty program pauses at one bar and resumes at **any** higher
reading. The first two columns still look correct. The third exposes
the defect. After `[1, 2]` the upload should still be paused, while
after `[3, 2]` it should be active. Both tests end at two bars.
Together they show why the latest reading alone cannot determine
the answer. To check a proposed fix, use both histories. A fix that
always pauses at two bars would pass the first and fail the second.

(l09-denominator)=
### Choose the denominator for a success rate

For a percentage, identify which events can count as successes and
which belong in the total. Decide what to report when that total is zero.

A batch report gives the percentage of **attempted** uploads that
succeeded. A skipped file never reached the server. In the batch
below, one file succeeded, one failed and two were skipped. One success in
two attempts gives a success rate of **50%**. Dividing by all four
files would give **25%**.

```{code-cell} python
outcomes = ["sent", "skipped", "failed", "skipped"]
sent = 0
failed = 0

# Count each server response by its outcome.
for outcome in outcomes:
    if outcome == "sent":
        sent += 1
    elif outcome == "failed":
        failed += 1

# Skipped uploads never reached the server.
attempts = sent + failed

# Check the number of attempts before dividing.
if attempts:
    print(100 * sent / attempts, "%", sep="")
else:
    print("No attempts")
```

Expected output

```text
50.0%
```

Only `"sent"` and `"failed"` count as attempts. The argument `sep=""`
puts the percent sign right after the number. Replace `outcomes` with each list below.
Predict the output before each run.
Pay particular attention to the first two cases. Both have zero
successes. Only one has a defined success rate.

| Outcomes | Attempts | Output | What the case checks |
|---|---:|---|---|
| `["failed", "skipped"]` | 1 | `0.0%` | An attempt failed. The percentage is defined. |
| `["skipped"]` | 0 | `No attempts` | No file was tried. Skip the division. |
| `["sent", "skipped"]` | 1 | `100.0%` | A skipped file cannot lower the success rate. |

Testing `if sent:` would treat the first two cases alike. The value
that determines whether division is possible is `attempts`.

### Troubleshooting tests and summaries

| Symptom | Likely cause | How to check |
|---|---|---|
| An obviously faulty function passes. | The test calls a different function. | Step into `candidate("tool")` and verify that the debugger opens the function you meant to test. |
| A one-item count passes even when it returns `True`. | Equality accepts `True == 1`. | Check the required type and try two items. |
| A peak is wrong with no updates. | The starting observation was skipped. | Trace `start = 8` with `updates = []`. Check that `peak` already holds 8 before the loop. |
| A skipped batch reports 0%. | The calculation counts skipped files as attempts. | Compare `["skipped"]` with `["failed"]`. Only the second has an attempt. |

(l09-pa1-self-check)=
## PA1 self-check and review path

For each row, choose a small input and predict the result **before
running code**. If you can explain which line produces the result,
mark the skill **Ready**. Otherwise, mark it **Revisit** and use the
linked example to trace that step.

| Skill | What to demonstrate | Where to practice |
|---|---|---|
| Expressions, decisions and return values | Trace a calculation for an ordinary input, zero and equality at a cutoff. Identify the meaning and permitted type of each result. | {ref}`L2 cutoff decisions <l02-inclusive-and-exclusive-endpoints>` and {ref}`L2 return values <l02-return-a-mean-and-a-label-together>` |
| Loop control | Trace `continue`, `break` and `return`. Explain when the `else` on a `for` or `while` runs, including zero iterations. | {ref}`File batch trace <l09-exit-paths>`, {ref}`Lesson 3 <l03-loop-control>` and {ref}`Lesson 5 <l05-loop-else>` |
| Iteration and state | Explain update count, termination and an initial maximum. Trace two histories that end with the same reading in different states. | {ref}`Experiment C <l09-loops>` and {ref}`L5 current and best values <l05-current-and-best-values>` |
| Strings, indexes and slices | Mark the center of odd and even strings. Explain the excluded endpoint and the last complete window. Try one character. | {ref}`L4 slice notation <l04-selecting-one-item-or-a-slice>`, {ref}`index and slice review <l09-pa1-review>` and P9.3 |
| Filtering and percentages | Identify what belongs in the numerator and denominator. Distinguish zero successes from zero attempts. | {ref}`Upload success rate <l09-denominator>` and {ref}`L5 counting and totaling <l05-counting-items-and-adding-values>` |
| Files, dictionaries and helper interfaces | Distinguish a header from data, text from a number and replacement from accumulation. Trace a zero contribution and the value passed between helpers. | {ref}`L3 CSV headers <l03-read-the-header-before-processing-data>`, {ref}`L4 lookup defaults <l04-get>`, {ref}`L6 function inputs and results <l06-the-caller-s-view-of-a-function>` and {ref}`L8 visit totals <l08-close-a-visit-and-add-its-minutes>` |
| Validation, test design and repair | Derive normal, boundary and required invalid cases. Check types and values through a supplied function. Explain what a failure tells you. | {ref}`L7 input rules <l07-what-does-a-successful-conversion-prove>`, {ref}`diagnosing failures <l09-repair>` and P9.1–P9.2 |

Choose one **Revisit** item for focused practice. Show what changed
your confidence with a state trace, a hand calculation or an assertion
that now catches a mistake. If every item is Ready, choose a new boundary
case and describe a defect it would expose.

(local-practice-and-assessment-preparation)=
## Assignments and submission

Open `practice/lesson09.md` in HW2. Edit `practice/lesson09.py` and
run these commands from the HW2 repository root. Run P9.1 before the
repair and P9.2 afterward. The full practice check includes P9.3.

```sh
python check.py --task P9.1
python check.py --task P9.2
python check.py --practice 9
python -m ruff check practice/lesson09.py
git diff -- practice/lesson09.py
```

**Next lesson** · [Programming Assessment 1](lesson10.ipynb) is a
**90-minute individual assessment**. The authorized reference is the
**provided Python quick reference**. Close this book before the
assessment. **USAFA GenAI Level 0** means no AI use. Complete the work
without collaboration or outside assistance.

(l09-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-09">
<summary><strong>Can you test every possible vote?</strong><span>Optional · Ungraded · 3 min</span></summary>

A warning light should come on when at least two of three sensors
report a fault. Each sensor returns `False` or `True`. Three independent
choices give 2 × 2 × 2 = 8 input combinations.

`itertools.product` generates every ordered selection from the supplied
choices. `repeat=3` uses the same choices for three positions.
`sum` counts the positive votes because Python uses 1 for `True`
and 0 for `False` in arithmetic.

```{code-cell} python
from itertools import product

# Generate every way three people could vote yes or no.
for votes in product([False, True], repeat=3):
    # Each True contributes one vote to the total.
    if sum(votes) >= 2:
        print(votes)
```

Expected output

```text
(False, True, True)
(True, False, True)
(True, True, False)
(True, True, True)
```

Check the list independently. With two positive votes, any one of the
three sensors could be the one reporting `False`. That accounts for
the first three rows. The last row covers a unanimous `True` vote.
Checking just the count could miss a program that lights up for the
wrong four inputs.

**Try it.** Change `>= 2` to `== 2`. Which combination detects the defect?

<details class="beyond-answer">
<summary>Check your prediction</summary>

Only `(True, True, True)` disappears. A test using exactly two
positive votes would miss the problem. Exhaustive testing works well
for small inputs. With 30 sensors there would be over a billion
combinations, so {ref}`choosing cases <l09-choose-cases-that-distinguish-behaviors>`
becomes important.

</details>

[Python · itertools.product](https://docs.python.org/3.11/library/itertools.html#itertools.product)

</details>
