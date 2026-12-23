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

**HW2 was due before class.** Use the local `practice/` folder for PA1
preparation. Keep the submitted version unchanged.

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Test case** | An input, the required behavior and a reason to try it | A function that keeps up to two characters should keep `"x"` intact. |
| **Expected result** | What the requirement says should happen | The last two characters of `"tool"` are `"ol"`. |
| **Actual result** | What you observe when you run the code | For `"tool"`, a faulty function might return only `"o"`. |
| **Assertion** | A condition your test requires to be true | `assert actual == "ol"` |
| **Callable** | An object you can call with parentheses | A function passed to a test as `candidate` |
| **Regression test** | A test you keep to detect a defect if it returns | After a repair, rerun the case that exposed the defect. |

### Reading test code

| Keyword or expression | What to check |
|---|---|
| `assert condition` | In a normal Python run, a false condition raises `AssertionError`. A true condition produces no output. |
| `type(actual) is int` | Require exactly the built-in `int` type. This excludes Booleans. |
| `isinstance(actual, int)` | Accept `int` and its subclasses. This includes `True` and `False`. |
| `Callable[[str], str]` | A function that accepts one string and returns a string. |
| `actual is None` | Check that the function returned `None`. This excludes `0` and `""`. |
| `repr(actual)` | Show quotes and escapes so an empty string or newline is visible. |
| `assert condition, message` | If the condition is false, Python includes the message in the `AssertionError`. |

Use assertions to check your reasoning during testing. For required
input validation, use an explicit check in the function. Python can
skip assertions when it runs with optimization enabled.

[Python · The assert statement](https://docs.python.org/3.11/reference/simple_stmts.html#the-assert-statement)
· {ref}`Lesson 7 on checking a prediction with an assertion <l07-use-an-assertion-to-catch-a-wrong-answer>`

## From requirements to tests

(l09-choose-cases-that-distinguish-behaviors)=
### Choose cases that distinguish behaviors

A function should return the last two characters of a string. If the
string is shorter, it should return the whole string.

For a long word, a function that always assumes two positions exist
might still return the correct last two characters. A one-character
string forces the function to handle a missing position. An empty
string tests the case where neither position exists.

| Input | Expected result | Reason to test it |
|---|---|---|
| `"tool"` | `"ol"` | An ordinary input needs just its last two characters. |
| `"AB"` | `"AB"` | Exactly two characters meet the cutoff. |
| `"x"` | `"x"` | One character is available. |
| `""` | `""` | An empty string still satisfies the input guarantee. |

- **Normal case** · `"tool"` checks everyday behavior.
- **Boundary case** · `"AB"` sits at the cutoff. Also test beside it.
- **Edge case** · `""` challenges the assumption that a first character exists.

One input can belong to several categories. **An empty string is valid.**
The integer `7` is an **invalid input** here. If the caller guarantees
a string, behavior for `7` is unspecified. If the contract requires a
`TypeError` for non-strings, test for that exception.

### Separate the expected and actual results

Work out the expected result before running the function. If you use
the function itself to calculate the expectation, the same error can
appear on both sides of the comparison.

<div class="syntax-strip" role="group" aria-label="An assertion compares observed and required behavior">
<code><span class="syntax-iterate">assert</span> <span class="syntax-result">actual</span> == <span class="syntax-select">expected</span></code>
<div class="syntax-key"><span class="syntax-iterate">check this condition</span><span class="syntax-result">what the function returned</span><span class="syntax-select">what the requirement predicts</span></div>
</div>

A useful test can fail for a specific reason. For `"tool"`, compare the
whole returned string with `"ol"`. Checking its length alone would let
`"to"` pass even though those are the first two characters.

### Values can compare equal while types differ

When a requirement specifies an **exact type**, check it with
`type(actual) is int` for an integer, `type(actual) is str` for a
string, and so on. Use `isinstance` when subclasses should also pass.

Suppose a function must return the number of items as a built-in
`int`. A Boolean tells you only whether the list contains any items.
For a one-item list, `True == 1` passes a value check. And because
`bool` is a subclass of `int`, `isinstance(True, int)` passes too.
An exact type check can detect the mistake.

:::{admonition} Browser experiment A · Check the value and the type
:class: experiment

Run the cell with `len(items)`. Change only line 2 to
`return bool(items)`. Predict which assertion will fail first.
:::

```{code-cell} python
def count_items(items) -> int:
    return len(items)

actual = count_items(["blue"])
print("result:", actual, type(actual))
assert actual == 1
assert type(actual) is int
```

| Result | `actual == 1` | `isinstance(actual, int)` | `type(actual) is int` |
|---|---|---|---|
| `1` from `len(items)` | `True` | `True` | `True` |
| `True` from `bool(items)` | `True` | `True` | `False` |

**Keep `return bool(items)` for these three runs.** The `-> int`
hint leaves the returned Boolean unchanged.

1. **One item** · Line 6 passes because `True == 1`. Line 7 raises
   `AssertionError` because `True` has type `bool`.
2. **Change the type check** · Replace the last line with
   `assert isinstance(actual, int)`. Both checks now pass, even with
   the Boolean result. Restore the exact check for this count.
3. **Two items** · Try `["blue", "red"]` and change the expected count
   to `2`. Line 6 now fails first because `True` does not equal `2`.
   Python stops before the type check.

**Let the requirement guide the test.** If either `1` or `1.0` is valid,
requiring exactly `int` would reject a correct result.

[Python · `isinstance`](https://docs.python.org/3.11/library/functions.html#isinstance)
· [Boolean values](https://docs.python.org/3.11/library/functions.html#bool)
· [The type of an object](https://docs.python.org/3.11/library/functions.html#type)

## Testing a supplied function

(l09-passing-a-function-and-calling-it)=
### Passing a function and calling it

Recall {ref}`Lesson 2’s call to help <l02-read-a-function-s-documentation-with-help>`. You passed a function so Python
could describe it. Here you pass a function so a test can run it.
In `check_tail(original_tail)` the name
`original_tail` refers to the function itself. Inside `check_tail`, the
parameter `candidate` now refers to that same function.
`candidate("AB")` calls it with the string `"AB"`.

Suppose `repaired_tail` is a second implementation. Trace which
function each version below calls when you run `check_tail(original_tail)`.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Ignores the argument
:class-card: comparison-card
```python
def check_tail(candidate):
    assert repaired_tail("AB") == "AB"
```
This always calls `repaired_tail`, even when you pass `original_tail`.
:::
:::{grid-item-card} Uses the supplied callable
:class-card: comparison-card
```python
def check_tail(candidate):
    assert candidate("AB") == "AB"
```
This calls `original_tail` because that is the function you passed in.
:::
::::

Passing `original_tail` gives the test a function to call. Passing
`original_tail("AB")` would run the function first and give the test
its result. The test needs to choose its own inputs.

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
    assert candidate("tool") == "ol"
    assert candidate("x") == "x"

def original_tail(text):
    return text[-2]

def repaired_tail(text):
    return text[-2:]

check_tail(repaired_tail)
```

The first run finishes silently. Both assertions pass. With
`original_tail`, the first call returns `"o"`. Index `-2` selects one
character. The requirement calls for the last two, `"ol"`. The
comparison on line 2 raises `AssertionError` and line 3 never runs.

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
pass. Leave failures uncaught in your tests so the checker can report them.

### Read the callable type in practice

There are **two functions** to keep track of in this header.
The import gives you `Callable`, a type hint describing an object
you can call. Read `Callable[[str], str]` from the inside out.
The inner `[str]` lists the argument types. Here the test will pass
one string to `candidate`. The `str` after the comma is the expected
return type of `candidate`.

The final `-> None` belongs to `check_tail` itself. When the
assertions pass, the test reaches the end of its body and Python
returns `None` to its caller.

```python
from collections.abc import Callable

def check_tail(candidate: Callable[[str], str]) -> None:
    assert candidate("tool") == "ol"
    assert candidate("x") == "x"
```

<div class="syntax-strip" role="group" aria-label="The supplied function takes one string and returns a string. The test itself returns None.">
<code>def check_tail(candidate: Callable[<span class="syntax-iterate">[str]</span>, <span class="syntax-result">str</span>]) <span class="syntax-select">-&gt; None</span>:</code>
<div class="syntax-key"><span class="syntax-iterate">Input to candidate</span><span class="syntax-result">Result from candidate</span><span class="syntax-select">Result from check_tail</span></div>
</div>

In P9.1 the supplied function takes two arguments.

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
values = [2, 3]
actual = sum(values)
expected = 5
assert actual == expected, f"Expected {expected}, observed {actual}"
```

The original check passes. Change only line 3 to `expected = 6`.

```text
AssertionError: Expected 6, observed 5
```

Adding 2 and 3 by hand gives 5. The function already satisfies the
requirement. Repair the expected value on line 3 and rerun.

Now change the input to `[4, 3]` and keep `expected = 5`. The message
reports `Expected 5, observed 7`. The old expectation belonged to
`[2, 3]`. Derive a new expectation whenever you change the input.

### Decide what to repair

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

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Index
:class-card: comparison-card
```python
word = "planet"
word[2]     # 'a'
word[-1]    # 't'
```
An index selects one character. An out-of-range index raises `IndexError`.
:::
:::{grid-item-card} Slice
:class-card: comparison-card
```python
word = "planet"
word[1:4]   # 'lan'
word[-2:]   # 'et'
word[6:8]   # ''
```
The stop position is excluded. The slice can be shorter than the requested range.
:::
::::

### The excluded endpoint

Write the indexes above `"orbit"`. Predict which characters appear in
each slice. Compare the last line with the result of printing the slice directly.

```{code-cell} python
word = "orbit"
print(word[1:4])
print(word[-2:])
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

Draw a mark between the two halves of each word. An odd length leaves
one character in the center. An even length places the mark between
characters. Spaces and punctuation still occupy positions.

(l09-complete-windows)=
### Complete windows

For a **window** of two characters in `"orbit"`, the final complete
window is `"it"`. Advancing one more position gives only `"t"`.
Python accepts that shorter slice. If every window must have the
same width, your loop bounds have to enforce that rule.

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
peak = start
for value in updates:
    peak = max(peak, value)
print("observed states:", [start] + updates)
print("peak:", peak)
```

| Start | Updates | Peak | What the case checks |
|---|---|---|---|
| `8` | `[4, 6, 1]` | `8` | The start can exceed every later value. |
| `8` | `[]` | `8` | Zero updates still leave the starting value. |
| `-3` | `[-8, -6]` | `-3` | Zero would invent an observation. |

With the negative inputs, `peak = 0` reports zero because none of the
observed values exceeds it. That peak never occurred. To test the final
update, use `start = 4` and `updates = [6, 1, 8]`. The peak is 6 before
the last pass and 8 afterward. Skipping the last item would leave 6.

### Count transitions separately from observations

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
or identify a quantity that must make progress toward a bound.

(l09-exit-paths)=
### Trace `continue`, `break` and loop `else`

A batch of files is ready to upload. Skip empty files and stop at the
first file larger than 10 MB. The count includes every file inspected,
even an empty or oversized one. Predict the output for each input below
before running the code.

```{code-cell} python
sizes = [0, 6, 12, 3]
inspected = 0
while inspected < len(sizes):
    size = sizes[inspected]
    inspected += 1
    if size == 0:
        continue
    if size > 10:
        print("Too large")
        break
    print("Upload", size)
else:
    print("Finished batch")
print("Inspected", inspected)
```

| Sizes in MB | Output, in order | Explanation |
|---|---|---|
| `[0, 6, 12, 3]` | `Upload 6`, `Too large`, `Inspected 3` | The zero skips one upload. The 12 ends the loop before the 3. |
| `[10, 0]` | `Upload 10`, `Finished batch`, `Inspected 2` | The final `continue` leads to a false condition. |
| `[12]` | `Too large`, `Inspected 1` | A `break` on the last file still bypasses `else`. |
| `[]` | `Finished batch`, `Inspected 0` | The condition is false on the first test. |

**Trace these changes on paper.**

- **`continue`** · Move the count update on line 5 past the empty-file check.
  The first `continue` leaves the index at 0. The loop would read zero forever.
- **`break`** · The oversized file skips the loop’s `else`. The final count still prints.
- **`return` inside a function** · Replacing `break` with `return` exits
  the function immediately. The count message would be skipped too.

**Try the same inputs with `for size in sizes:`.** Remove the indexed
lookup and keep the count update. The messages should agree on every
row. A `for` loop gets its next item directly from `sizes`. Forgetting
to increment `inspected` would give an incorrect count, but the loop
would still advance.

### Track when an upload pauses and resumes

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
the answer.

(l09-denominator)=
### Choose the denominator for a success rate

A batch report gives the percentage of **attempted** uploads that
succeeded. A skipped file never reached the server. In the batch
below, one file succeeded, one failed and two were skipped. One success in
two attempts gives a success rate of **50%**. Dividing by all four
files would give **25%**.

```{code-cell} python
outcomes = ["sent", "skipped", "failed", "skipped"]
sent = 0
failed = 0
for outcome in outcomes:
    if outcome == "sent":
        sent += 1
    elif outcome == "failed":
        failed += 1

attempts = sent + failed
if attempts:
    print(100 * sent / attempts, "%", sep="")
else:
    print("No attempts")
```

The cell prints `50.0%`. Replace `outcomes` with each list below.
Predict the output before each run.
The first two cases have the same number of successes. They need
different reports.

| Outcomes | Attempts | Output | What the case checks |
|---|---:|---|---|
| `["failed", "skipped"]` | 1 | `0.0%` | An attempt failed. The percentage is defined. |
| `["skipped"]` | 0 | `No attempts` | No file was tried. Skip the division. |
| `["sent", "skipped"]` | 1 | `100.0%` | A skipped file cannot lower the success rate. |

Testing `if sent:` would treat the first two cases alike. The value
that determines whether division is possible is `attempts`.

(l09-pa1-self-check)=
## PA1 self-check and review path

For each row, explain a small case **before running code**. Mark the skill
**Ready** or **Revisit**. Follow the reference for a weak skill, change an
input and check your prediction.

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

## Local practice and assessment preparation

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

**Next lesson** · [Programming Assessment 1](lesson10.md) is a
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

for votes in product([False, True], repeat=3):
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

Check the list independently. Any one sensor can be the sole
`False` vote, and all three can vote `True`. That gives three pairs
and one unanimous vote. Checking just the count could miss a program
that lights up for the wrong four inputs.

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
