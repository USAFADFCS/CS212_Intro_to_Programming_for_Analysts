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

**HW2 was due before class.** Keep the submitted files unchanged. Work
locally in the same clone and edit only `practice/lesson09.py`. Open
`practice/lesson09.md` for the activities. Each browser example can run
independently with {ref}`Live Code <browser-live>`.

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Test case** | An input, the required behavior and a reason to try it | A one-character input checks a function that returns up to two characters. |
| **Expected result** | What the requirement says should happen | The last two characters of `"tool"` are `"ol"`. |
| **Actual result** | What you observe when you run the code | A faulty function might return only `"o"`. |
| **Assertion** | A condition your test requires to be true | `assert actual == "ol"` |
| **Callable** | An object you can call with parentheses | A function passed to a test as `candidate` |
| **Regression test** | A test you keep to detect a defect if it returns | After a repair, rerun the case that exposed the defect. |

### Reading test code

| Keyword or expression | What to check |
|---|---|
| `assert condition` | In a normal Python run, a false condition raises `AssertionError`. A true condition produces no output. |
| `type(actual) is int` | Check for the exact type `int`. A Boolean can equal an integer. |
| `actual is None` | Check that the function returned `None`. This excludes `0` and `""`. |
| `repr(actual)` | Show quotes and escapes so an empty string or newline is visible. |
| `try`, `except`, `else` | Try an operation, handle a specified exception, and use `else` for the successful path. |

Use assertions to check your reasoning during testing. For required
input validation, use an explicit check in the function. Python can
skip assertions when it runs with optimization enabled.

[Python · The assert statement](https://docs.python.org/3.11/reference/simple_stmts.html#the-assert-statement)
· [Handling exceptions](https://docs.python.org/3.11/tutorial/errors.html#handling-exceptions)

## From requirements to tests

### Choose cases that distinguish behaviors

Suppose a function should return **up to the last two characters** of a
string. For a long word, both a correct solution and one that always
assumes two positions exist might appear to work. A one-character
string forces the function to handle a missing position. An empty
string tests the case where neither position exists.

| Input | Expected result | Reason to test it |
|---|---|---|
| `"tool"` | `"ol"` | An ordinary input needs just its last two characters. |
| `"AB"` | `"AB"` | Exactly two characters meet the cutoff. |
| `"x"` | `"x"` | One character is available. |
| `""` | `""` | An empty string still satisfies the input guarantee. |

A **normal case** checks everyday behavior. A **boundary case** tests
a value at or beside a rule change. An **edge case** challenges an
assumption about the input, such as the existence of a first item.
A single input can belong to several categories.

An **invalid input** has a different role. If a contract requires a
specific response to an out-of-range width, check that response.
If the contract guarantees a string, passing a number falls outside
that guarantee. The requirement gives you no basis for demanding a
particular response to the number.

### Separate the expected and actual results

Work out the expected result before running the function. If you use
the function itself to calculate the expectation, the same error can
appear on both sides of the comparison.

<div class="syntax-strip" role="group" aria-label="An assertion compares observed and required behavior">
<code><span class="syntax-iterate">assert</span> <span class="syntax-result">actual</span> == <span class="syntax-select">expected</span></code>
<div class="syntax-key"><span class="syntax-iterate">check a proposition</span><span class="syntax-result">observed result</span><span class="syntax-select">independently derived requirement</span></div>
</div>

A useful test can fail for a specific reason. For `"tool"`, compare the
whole returned string with `"ol"`. Checking its length alone would let
`"to"` pass even though those are the first two characters.

### Values can compare equal while types differ

The requirement here is an integer count. For a one-item list, a
function that returns `True` passes the test `actual == 1`. That
comparison checks the value but cannot enforce the required type.

:::{admonition} Browser experiment A · A passing equality can miss a defect
:class: experiment

Predict which assertion will fail for `use_fixed = False`. Then set
`use_fixed = True` and compare the printed value and type. Keep the
input and both assertions unchanged.
:::

```{code-cell} python
def buggy_count(items):
    return bool(items)

def fixed_count(items):
    return len(items)

use_fixed = False
counter = fixed_count if use_fixed else buggy_count
actual = counter(["blue"])
print("result:", actual, type(actual).__name__)
try:
    assert actual == 1
    assert type(actual) is int
except AssertionError:
    print("FAIL: the full count contract is not met")
else:
    print("PASS: value and type checked")
```

| Version | Value | `actual == 1` | `type(actual) is int` |
|---|---|---|---|
| `buggy_count` | `True` | Pass | Fail |
| `fixed_count` | `1` | Pass | Pass |

The first function reports whether the list contains anything. The second
reports how many items it contains. Even `isinstance(True, int)` is true
because `bool` is a subclass of `int`. Use an exact type check when the
contract makes that distinction.

Switch back to `use_fixed = False`. Try an empty list and change the
expected count to zero. `False == 0` passes, but the exact type check
fails again. With two items, `buggy_count` still returns `True`.
Now `actual == 2` fails before Python reaches the type check. Choose
inputs that make a plausible wrong implementation disagree with the rule.

[Python · Boolean values](https://docs.python.org/3.11/library/functions.html#bool)
· [The type of an object](https://docs.python.org/3.11/library/functions.html#type)

## Testing a supplied function

### Passing a function and calling it

A function can be an argument. In `check_tail(original_tail)` the name
`original_tail` refers to the function itself. Inside `check_tail`, the
parameter `candidate` now refers to that same function.
`candidate("AB")` calls it with the string `"AB"`.

Trace the function name in each assertion. A test of a supplied
function must call the object passed in as `candidate`.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Accidentally fixed to one function
:class-card: comparison-card
```python
def test_tail(candidate):
    assert fixed_tail("AB") == "AB"
```
The argument is ignored. This cannot test the original implementation.
:::
:::{grid-item-card} Uses the supplied callable
:class-card: comparison-card
```python
def test_tail(candidate):
    assert candidate("AB") == "AB"
```
The same expectation can check several implementations.
:::
::::

In the first test, changing the argument never changes the function
under test. The second test uses its parameter. You can now run the
**same expectation** against the original code and a proposed repair.

The type hint `Callable[[str, int], str | None]` describes a function
that accepts a string and an integer and returns a string or `None`.
The inner brackets describe the arguments. The final part describes the
result. When a result can be `None`, the expression `assert actual is None`
distinguishes it from other false values such as `""`.

<p class="l01-practice"><strong>Try P9.1</strong> in <code>practice/lesson09.md</code> to test the supplied masking function before repairing it.</p>

### Run the same tests before and after a repair

:::{admonition} Browser experiment B · Follow the first failure
:class: experiment

Predict which assertions each function reaches. Run the cell and
compare the last successful operation in each call.
:::

```{code-cell} python
def check_tail(candidate):
    assert candidate("tool") == "ol"
    assert candidate("x") == "x"

def original_tail(text):
    return text[-2]

def repaired_tail(text):
    return text[-2:]

for label, candidate in [
    ("original", original_tail),
    ("repaired", repaired_tail),
]:
    try:
        check_tail(candidate)
    except (AssertionError, IndexError) as error:
        print(label, "FAIL", type(error).__name__)
    else:
        print(label, "PASS")
```

The first run prints `original FAIL AssertionError`. For `"tool"`,
the index `-2` selects one character, `"o"`. The first assertion
expects `"ol"` and fails, so that call to `check_tail` ends immediately.
The repaired version takes a slice. It passes both assertions and prints
`repaired PASS`.

Move the `"x"` assertion to the top of the test. The original function
now raises `IndexError` before the comparison can run. A one-character
string has no position `-2`. If you put `assert candidate("") == ""`
last, the original call still ends at `"x"`. The repaired function
reaches the new assertion and passes because slicing an empty string
returns `""`. The order matters when an earlier failure ends a test.

Here the loop **outside** the test catches the errors so you can compare
both runs. In your test function, let a failed assertion or unexpected
exception reach the checker. Catching the failure and returning normally
can make a defective implementation appear to pass.

[Python · Callable types](https://docs.python.org/3.11/library/collections.abc.html#collections.abc.Callable)

(l09-repair)=
## Diagnosing failures

### Check the expected result independently

The requirement is to add two values. Work out the required sum on
paper. Compare that sum with the values on both sides of the assertion.

```{code-cell} python
values = [2, 3]
actual = sum(values)
expected = 6
try:
    assert actual == expected
except AssertionError:
    print(f"FAIL: expected {expected}, observed {actual}")
```

```text
FAIL: expected 6, observed 5
```

Adding 2 and 3 gives 5. The calculation already follows the requirement.
Line 3 supplies the incorrect expectation. Change `expected` to `5` and
run the cell again. Nothing prints because the program only prints
when the assertion fails. Change the first input to `4` and keep the
expected value at `5`. The program now reports `7`. The old expectation
belonged to `[2, 3]`. For `[4, 3]`, the required sum is `7`.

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

<p class="l01-practice"><strong>Try P9.2</strong> in <code>practice/lesson09.md</code> to repair the masking function and rerun your original tests.</p>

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
The end position is excluded; slicing does not insert missing characters.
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
positions from the end. The last starts at the string length, past
the last character, so it returns an empty string. `repr` makes the
empty string visible as `''`. Without `repr`, `print` shows only a blank line.

Change `word[5:8]` to `word[4:8]`. The final character now appears
once because the stop position extends past the available characters.
Try `word[5]` by itself. The same starting position that produced an
empty slice raises `IndexError` when used as an index.

### Odd and even lengths

| Word | Character indexes | Central positions |
|---|---|---|
| `CARTS` | `0:C 1:A 2:R 3:T 4:S` | Index 2 |
| `PLANET` | `0:P 1:L 2:A 3:N 4:E 5:T` | Indexes 2 and 3 |

Draw a mark between the two halves of each word. An odd length leaves
one character in the center. An even length places the mark between
characters. Spaces and punctuation still occupy positions.

### Complete windows

For a **window** of two characters in `"orbit"`, the final complete
window is `"it"`. Advancing one more position gives only `"t"`.
Python accepts that shorter slice. If every window must have the
same width, your loop bounds have to enforce that rule.

[Python · Sequence operations](https://docs.python.org/3.11/library/stdtypes.html#common-sequence-operations)

<p class="l01-practice"><strong>Try P9.3</strong> in <code>practice/lesson09.md</code> to test the first and last complete windows.</p>

(l09-loops)=
## PA1 review of loops and summaries

### Include the starting observation in the maximum

A maximum depends on which observations the requirement includes. In
this example, the starting observation counts and each update supplies
a new observed value. An empty list of updates still leaves one observation.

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

Consider the trace `9 → 4 → 7 → 2 → 1`. The target is 1. The state
rises from 4 to 7, so it does not decrease at every step. There are
five observed states but only **four transitions**. The highest
observation is the initial 9. Starting at the target would require
zero transitions.

A test for whether the state decreased would stop too soon. Choose
the condition from the target rule. A successful trace demonstrates
one input. To justify termination for every permitted input, use a
stated guarantee or identify a quantity that must make progress
toward a bound.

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

**Trace on paper.** Moving the count update on line 5 past the empty-file
check would leave the index at 0 on the first `continue`. The loop would
read the same zero forever. A `break` skips the loop’s `else` and reaches
the final count message. Inside a function, a `return` in its place would
exit the function immediately and skip that message too.

**Try the same inputs with `for size in sizes:`.** Remove the indexed
lookup and keep the count update. The messages should agree on every
row. A `for` loop gets its next item directly from `sizes`. Forgetting
to increment `inspected` would give an incorrect count, but the loop
would still advance.

### Record a run that reaches the end of the data

A **run** is an uninterrupted sequence of qualifying items. On a failed
condition, the current length resets. The best length still represents
everything seen so far. Predict both values at the last two positions.

| Observation | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|---:|
| Meets the rule | T | T | F | T | T | T |
| Current length | 1 | 2 | 0 | 1 | 2 | 3 |
| Best length | 1 | 2 | 2 | 2 | 2 | 3 |

The best run ends at the last item. A program that records a run only
when it encounters a separator would report 2. Appending a final
`False` would hide that defect. Test both endings.

(l09-denominator)=
### Use the selected observations for the sum and the count

A report averages **nonzero** durations. For `[0, 6, 0, 3]`, identify
the values that contribute to the sum of 9 and count them before running
the cell.

```{code-cell} python
durations = [0, 6, 0, 3]
selected = [value for value in durations if value != 0]
average = sum(selected) / len(selected) if selected else None
print("selected:", selected)
print("average:", average)
```

```text
selected: [6, 3]
average: 4.5
```

The selected list supplies both the sum and the count. Dividing by
four would average **all** durations, including the two excluded zeros.
Try `[0, 0]`. The empty list makes the condition on line 3 false, so
Python chooses `None` without evaluating the division. This example
uses `None` to mean no qualifying observations. Check the required
empty result each time you read a new contract.

[Python · Summing values](https://docs.python.org/3.11/library/functions.html#sum)

(l09-pa1-self-check)=
## PA1 self-check and review path

For each row, explain a small case **before running code**. Mark the skill
**Ready** or **Revisit**. Follow the reference for a weak skill, change an
input and check your prediction.

| Skill | What to demonstrate | Where to practice |
|---|---|---|
| Expressions, decisions and return values | Trace a calculation for an ordinary input, zero and equality at a cutoff. Identify the meaning and permitted type of each result. | [Lesson 2](lesson02.ipynb) and a calculation you already wrote |
| Loop control | Trace `continue`, `break` and `return`. Explain when the `else` on a `for` or `while` runs, including zero iterations. | {ref}`File batch trace <l09-exit-paths>`, {ref}`Lesson 3 <l03-loop-control>` and {ref}`Lesson 5 <l05-loop-else>` |
| Iteration and state | Explain update count, termination and an initial maximum. Track current and best lengths through a final run. | {ref}`Experiment C and state traces <l09-loops>` and [Lesson 5](lesson05.ipynb) |
| Strings, indexes and slices | Mark the center of odd and even strings. Explain the excluded endpoint and the last complete window. Try one character. | {ref}`Index and slice review <l09-pa1-review>` and P9.3 |
| Filtering and selected statistics | Identify which observations contribute to the sum and count. Predict the result when none qualify. | {ref}`Nonzero durations <l09-denominator>` and [Lesson 5](lesson05.ipynb) |
| Files, dictionaries and helper interfaces | Distinguish a header from data, text from a number and replacement from accumulation. Trace a zero contribution and the value passed between helpers. | [Lesson 4](lesson04.ipynb), [Lesson 6](lesson06.ipynb) and [Lesson 8](lesson08.ipynb) experiments A and B |
| Validation, test design and repair | Derive normal, boundary and required invalid cases. Check types and values through a supplied function. Explain what a failure tells you. | [Lesson 7](lesson07.ipynb), {ref}`diagnosing failures <l09-repair>` and P9.1–P9.2 |

Choose one **Revisit** item for focused practice. Show what changed
your confidence with a state trace, a hand calculation or an assertion
that now catches a mistake. If every item is Ready, choose a new boundary
case and describe a defect it would expose.

## Local practice and assessment preparation

Save `practice/lesson09.py`. Run these checks from the **HW2 root**.
For a single task, use its identifier, such as `python check.py --task P9.1`.

```sh
python check.py --practice 9
python -m ruff check practice/lesson09.py
git diff -- practice/lesson09.py
```

Inspect a failure, make one change and rerun the relevant checks.
Review your diff and commit practice changes **locally**. You can
inspect the existing submission on GitHub. Leave the submitted HW2
version unchanged and do not push the practice commit.

**Next lesson** · [Programming Assessment 1](lesson10.md) is a
**90-minute individual assessment**. The authorized reference is the
**provided Python quick reference**. Close this book before the
assessment. **USAFA GenAI Level 0** means no AI use. Complete the work
without collaboration or outside assistance.
