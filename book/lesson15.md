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

# Lesson 15 · Unit testing with pytest

:::{admonition} Lesson objectives
:class: learning-objectives

1. Write unit tests for functions and classes using `pytest`.
2. Derive normal, boundary, and failure test cases from requirements.
3. Organize tests so that failures clearly identify the behavior being tested.
4. Interpret `pytest` output to diagnose failing tests.
5. Develop regression tests that protect previously working behavior.
:::

## Vocabulary and built-ins

A print shop fits eight labels on each sheet. Eight labels need exactly
one sheet. That requirement gives you both an input, `8`, and an expected
result, `1`, before you know how the program calculates the sheet count.

| Term | Meaning | Example |
|---|---|---|
| **Unit test** | A check of one small piece of behavior in isolation | Count sheets without sending a job to a physical printer. |
| **Test case** | A starting state, an action and an expected outcome | Start with an empty queue, submit job 41 and expect one entry. |
| **Assertion** | A claim the program can check | `assert sheets(8) == 1` |
| **Boundary** | A limit or a point where a rule changes | The ninth label needs a second sheet. |
| **Test suite** | Tests you run together | Check empty jobs, full sheets and partial sheets. |
| **Regression** | A change that breaks behavior that used to work | A repair for full sheets starts undercounting partial ones. |

### Python and pytest syntax

| Syntax | What it checks |
|---|---|
| `assert actual == expected` | The values compare equal. A false comparison raises `AssertionError`. |
| `assert result is None` | The function returned `None`. A valid zero would fail this assertion. |
| `assert isinstance(result, list)` | The caller received a list or an instance of a list subclass. |
| `with pytest.raises(ValueError):` | The enclosed call must raise `ValueError` or a subclass. |
| `assert a.jobs is not b.jobs` | The names refer to distinct objects, even when both lists are empty. |

An assertion belongs in a test when you already know the expected behavior.
When the application promises to reject an invalid input, use ordinary
validation and `raise` in the application. The test checks that promise.

[Python · The assert statement](https://docs.python.org/3.11/reference/simple_stmts.html#the-assert-statement)
· [Raising exceptions](https://docs.python.org/3.11/tutorial/errors.html#raising-exceptions)

## Running tests in VS Code

**PEX1 was due before class.** Open **HW4** in VS Code. Use
`practice/lesson15.py` for ungraded practice. The chapter's
{ref}`Live Code <browser-live>` cells run independently and print
observations. Run pytest in your VS Code terminal to collect tests
and inspect failures.

(setup-15)=
### Install pytest

Use pytest to discover and run your test functions. In a new VS Code terminal
with the course Python interpreter selected, run these commands once.

```sh
python -m pip install pytest==8.4.2
python -m pytest --version
```

Check for `pytest 8.4.2`. Run the practice and homework tests from the HW4
folder so Python can find your files.

### Test discovery and selection

A **test runner** finds test functions, calls them and reports the
results. By default, pytest looks for files named `test_*.py` or
`*_test.py` and functions whose names start with `test`. Use `test_`
followed by the behavior you want to protect.

Try this pair of files in a scratch folder. The sheet calculation has
a defect. Predict whether the test will catch it.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} printing.py
:class-card: comparison-card

```python
def sheets(labels):
    return labels // 8 + 1
```

One function calculates the sheet count.
:::
:::{grid-item-card} test_printing.py
:class-card: comparison-card

```python
from printing import sheets

def test_partial_sheet():
    assert sheets(9) == 2
```

The test imports the function and calls it with one input.
:::
::::

Run this command **in the scratch folder**.

```sh
python -m pytest -q test_printing.py
```

The `-m` option asks the selected Python interpreter to run pytest.
The `-q` option shortens the report. The test passes. Nine labels really
do require two sheets, and the calculation happens to give that answer.
The result tells you the function handles this partial sheet. The
test never exercises a job that fills a sheet exactly.

| Goal | Command from the folder containing the test file |
|---|---|
| See which tests pytest found | `python -m pytest --collect-only -q test_printing.py` |
| Run a single named test | `python -m pytest -q test_printing.py::test_partial_sheet` |
| Select tests with `sheet` in their names | `python -m pytest -q test_printing.py -k sheet` |
| Run the folder's discovered tests | `python -m pytest -q` |

In HW4 the practice file is named `practice/lesson15.py`. Supply that
path explicitly so pytest collects the tests inside it. Return to the
HW4 root before running the commands in the practice instructions.

[pytest · Selecting and running tests](https://docs.pytest.org/en/8.4.x/how-to/usage.html)

## Deriving tests from a rule

### Calculate the expected result independently

Start with the requirement. For nine labels you can
draw eight on the first sheet and one on the second. If you copy the
program's arithmetic into the test, the same error can appear on both
sides of the comparison.

<div class="syntax-strip" role="group" aria-label="A comparison checks the observed sheet count against a prediction.">
<code>assert <span class="syntax-result">sheets(9)</span> <span class="syntax-iterate">==</span> <span class="syntax-select">2</span></code>
<div class="syntax-key"><span class="syntax-result">Observed result</span><span class="syntax-iterate">Comparison</span><span class="syntax-select">Expected result</span></div>
</div>

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} A check that misses an undercount
:class-card: comparison-card

```python
def test_count():
    assert sheets(9) > 0
```

A count of 1 or 9 would pass this assertion, even though both are wrong.
:::
:::{grid-item-card} A check for the exact count
:class-card: comparison-card

```python
def test_partial_sheet():
    assert sheets(9) == 2
```

The name locates the behavior. The expectation specifies the exact count.
:::
::::

A test that only prints a comparison can pass even when it prints `False`.
A test function that returns `False` can also pass, with a warning.
Use `assert` so pytest can identify the failed claim.

### Choose a case on each side of a transition

The print shop accepts a nonnegative integer label count. A partly used
sheet still counts. An empty job uses no paper.

| Labels | Expected sheets | What the case checks |
|---:|---:|---|
| 0 | 0 | Smallest permitted job |
| 7 | 1 | One open space on the sheet |
| 8 | 1 | No open spaces and no extra sheet |
| 9 | 2 | The first label on a second sheet |

:::{admonition} Browser experiment A · A misleading pass
:class: experiment

Predict which label count will give the wrong number of sheets.
Run the cell, then add `(0, 0)` and `(16, 2)` to the list on line 4.
Compare each failing input's remainder after division by 8.
:::

```{code-cell} python
def sheets(labels):
    return labels // 8 + 1

for labels, expected in [(7, 1), (8, 1), (9, 2)]:
    actual = sheets(labels)
    print(labels, "expected", expected, "got", actual, actual == expected)
```

Line 2 counts full sheets with integer division and then adds one for
every input. Seven labels give `0 + 1`. Eight give `1 + 1` even though
there is no ninth label. The original sheet counts are `1, 2, 2`.
The added cases expose the same defect. Zero labels give 1 instead
of 0, and 16 labels give 3 instead of 2. Every failing input leaves
a remainder of zero, so there are no leftover labels for the extra sheet.

The cases 7, 8 and 9 test the rule just below, at and just above a full sheet. See [SWEBook §10.4.2 · Boundary values](https://www.swebook.org/chapters/10-testing/index.html#1042-boundary-value-coverage) for another example with both a lower and an upper limit.

A new test should capture the reason for the failure. Add this to
`test_printing.py`, then run the entire file again.

```python
def test_full_sheet_needs_no_extra_paper():
    assert sheets(8) == 1
```

<p class="l01-practice"><strong>Try P15.1</strong> in <code>practice/lesson15.md</code> to write search tests that reveal a defect before you edit the function.</p>

(l15-review-tests)=
## Reading failures and protecting a repair

### Use the requirement to interpret a mismatch

The file now contains two tests. One passes and one fails. Look for
the failing test name and the assertion that stopped it. These lines
come from the failure report.

```text
>       assert sheets(8) == 1
E       assert 2 == 1
E        +  where 2 = sheets(8)
```

| Evidence | Interpretation |
|---|---|
| `test_full_sheet_needs_no_extra_paper` | A full sheet was the condition under test. |
| `assert sheets(8) == 1` | The test author expected one sheet. |
| `where 2 = sheets(8)` | The implementation returned two. |
| Eight labels fit on one sheet. | The requirement supports the test. Repair the calculation. |

A failure tells you the two values disagree. The requirement decides
which value to trust. Check the setup too. A test that reuses a printer
from an earlier test may begin with a job already in its queue.

### Keep the failing case as a regression test

A **regression test** detects a defect if it returns after a repair.
Keep the eight-label case in the suite. In `printing.py` replace
the original body with a calculation that separates complete sheets
from the leftover labels.

```python
def sheets(labels):
    full, remaining = divmod(labels, 8)
    if remaining:
        return full + 1
    return full
```

For eight labels, `divmod(8, 8)` returns `(1, 0)` and the last line
returns 1. For nine, `(1, 1)` takes the other path. Run the failing
test first to confirm the repair, then run the entire file. Returning
only `full` would pass the full-sheet test and fail the partial-sheet
test. Each test protects a different decision.

Keep unrelated behaviors in separate named functions. The first failed
assertion stops that test function. Pytest normally continues to the next
test, so a failure in one behavior need not hide a failure in another.

:::{admonition} Browser experiment B · Distinguish a test error from a function error
:class: experiment

A priority is urgent at **12 or higher**. Use that rule to decide the
expected results for 11, 12 and 13. Find one error in the test data
and one in the function. Fix them on separate runs.
:::

```{code-cell} python
def urgent(priority):
    return priority > 12

for value, expected in [(11, True), (12, True), (13, True)]:
    observed = urgent(value)
    if observed != expected:
        print("mismatch", value, "expected", expected, "got", observed)
print("finished")
```

| Priority | Rule | Initial expectation | Initial return | Change to make |
|---:|---|---|---|---|
| 11 | `False` | `True` | `False` | Correct the expectation on line 4. |
| 12 | `True` | `True` | `False` | Include equality on line 2. |
| 13 | `True` | `True` | `True` | Keep this passing case. |

Correcting the expectation for 11 leaves one mismatch, at 12. The
phrase “12 or higher” includes 12, so line 2 needs `>=`. After both
changes, only `finished` prints. Changing both expectations to `False`
while keeping `>` would produce the same output and still misclassify 12.
The absence of mismatches tells you the code and tests agree. Both
must also agree with the rule.

[pytest · Interpreting assertions](https://docs.pytest.org/en/8.4.x/how-to/assert.html)
· [Python · Quotient and remainder](https://docs.python.org/3.11/library/functions.html#divmod)

<p class="l01-practice"><strong>Try P15.2</strong> in <code>practice/lesson15.md</code> to repair the search and rerun the same tests.</p>

## Choosing the right expectation

### An exception can be the intended result

A reciprocal calculation accepts positive lengths. For a nonpositive
length the contract requires `ValueError`. Predict whether the first
`print` call on line 7 finishes when the length is zero.

```{code-cell} python
def reciprocal(length):
    if length <= 0:
        raise ValueError("length must be positive")
    return 1 / length

try:
    print(reciprocal(0))
except ValueError as exc:
    print(type(exc).__name__, str(exc))
```

Expected output

```text
ValueError length must be positive
```

The function raises on line 3 before performing the division. Control
passes to the handler on line 8. Only the handler prints. Change the
argument to `4` and the first `print` produces `0.25` instead. Try `-1`.
It also raises `ValueError` because `-1 <= 0`. A check for zero alone
would allow the division and return `-1.0` for an invalid length.

In a pytest file, put only the operation expected to fail inside
`pytest.raises`. For example, with `reciprocal` available in the test
file, write the following.

```python
import pytest

def test_zero_length_is_rejected():
    with pytest.raises(ValueError):
        reciprocal(0)
```

The test passes when the call raises `ValueError` or a subclass.
If the function returns a value, pytest reports that it did not raise.
If the division runs first, `ZeroDivisionError` also fails the test.
Catching the exception only to print a message would leave the normal
return path unchecked.

### Comparing a measured value

A sensor reports two distances, `0.1` and `0.2`. Their sum should be
three tenths. Predict whether exact equality and a tolerance check will
give the same result.

```{code-cell} python
from math import isclose

distance = 0.1 + 0.2
print(distance == 0.3)
print(isclose(distance, 0.3, abs_tol=1e-9))
```

Expected output

```text
False
True
```

Add `print(repr(distance))` after line 3. The stored value displays as
`0.30000000000000004`. The difference from `0.3` is small enough for
`isclose` to accept. The `abs_tol` argument sets an absolute tolerance.
The function also permits a difference relative to the larger magnitude.

Try `distance = 0.30001`. Both checks now fail. For a measurement
specified to within `0.001` units, try
`isclose(distance, 0.3, rel_tol=0, abs_tol=0.001)`. Setting `rel_tol` to
zero makes the allowed error independent of the size of the reading.
The third check passes because the difference, about `0.00001`, is
smaller than `0.001`. Choose the tolerance from the measurement rule.
Use exact equality for counts, identifiers and required text.

[Python · Floating-point comparisons](https://docs.python.org/3.11/library/math.html#math.isclose)

## Testing object state

### Capture the earlier state

A method can return the right value and still change the wrong object.
Before testing a change, decide what evidence of the old state you
will need. Predict which name below will still describe the queue
before the append.

```{code-cell} python
queue = ["a"]
alias = queue
snapshot = queue.copy()
queue.append("b")
print(alias)
print(snapshot)
```

Expected output

```text
['a', 'b']
['a']
```

Line 2 gives the original list a second name. Line 3 creates another
list. Appending on line 4 changes the list seen through `alias`.
The copy keeps its original contents, so it can serve as a **snapshot**.

With the copy, `assert queue == snapshot` after the append would
fail. That failure correctly detects a change from `["a"]` to
`["a", "b"]`. Replace `queue.copy()` with `queue` and the same assertion
passes because it compares the list with itself. A shallow copy
suffices for these strings. With nested lists, the two outer lists
can still share their inner lists.

[Python · Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

### Check that each printer owns its queue

A printer accepts each job ID once. Sending job 41 twice to printer A
should leave one entry in A and no entry in B. Trace the required
state before you inspect the implementation.

<div class="object-visual" role="group" aria-label="The desired state after submitting job 41 twice to printer A is a single entry for A and an empty queue for printer B."><div class="object-labels"><code>A.jobs</code><span>→</span><code>B.jobs</code><span>↘</span></div><div class="object-list"><span class="visual-caption">A after each submission</span><div class="slots"><span><small>first</small><b>[41]</b></span><span><small>second</small><b>[41]</b></span></div></div><div class="object-binding"><code>B.jobs</code><strong>[]</strong><span>B received no job</span></div></div>

:::{admonition} Browser experiment C · Detect an accidentally shared queue
:class: experiment

Predict each printer's job list and the result of the final identity
test. Compare the output with the independent queues shown above.
:::

```{code-cell} python
class Printer:
    jobs = []

    def submit(self, job):
        if job not in self.jobs:
            self.jobs.append(job)

a, b = Printer(), Printer()
a.submit(41)
a.submit(41)
print("A", a.jobs, "B", b.jobs)
print("same list?", a.jobs is b.jobs)
```

The first line of output shows `[41]` for both printers. The last line
reports `True`. Two different lists could both contain 41, but the
identity test establishes that these printers share the same list.
The list created on line 2 belongs to the class. Each
instance finds that same list through `self.jobs`. A test that submits
a job only to A and inspects only A misses the shared queue.

Replace line 2 with a constructor. Keep the existing `submit` method
below it. The start of the class should now look like this.

```python
class Printer:
    def __init__(self):
        self.jobs = []
```

Each construction now creates a separate list. Rerun the cell. Printer
A shows `[41]`, printer B shows `[]` and the identity test prints `False`.
The second submission to A leaves its queue unchanged because the
job ID is already present.

### Organize tests around observable behavior

In a test file where `Printer` is available, use a fresh printer for each
independent test. Reuse an instance within a test when the sequence of
actions is part of the behavior.

```python
def test_duplicate_job_is_recorded_once():
    printer = Printer()
    printer.submit(41)
    printer.submit(41)
    assert printer.jobs == [41]

def test_submission_stays_with_its_printer():
    a, b = Printer(), Printer()
    a.submit(41)
    assert a.jobs == [41]
    assert b.jobs == []
```

The first test checks duplicate handling. The second checks that a
submission to one printer leaves the other printer alone. Both tests
use job 41, so an implementation that always stores 41 could pass both.
To expose that defect, submit 72 to a fresh printer and verify that its
queue contains exactly `[72]`.

<p class="l01-practice"><strong>Try P15.3</strong> in <code>practice/lesson15.md</code> to check a method’s result, the remaining history and a second instance.</p>

## Troubleshooting

| Symptom | What to inspect |
|---|---|
| `No module named pytest` | Confirm the VS Code interpreter and run `python -m pytest --version` in a new terminal. |
| Error during collection | Start with the file and line named in the import or syntax error. The tests have yet to run. |
| No tests ran | Check the filename and function names. Try `--collect-only` and remove an overly specific `-k` filter. |
| A test passes despite the wrong output | Check for a missing `assert`, a condition that accepts several wrong answers or a shared snapshot. |
| A test fails only in the full suite | Look for state left by an earlier test, including mutable class attributes. |
| An assertion fails after a repair | Recompute the expected result from the requirement and check the starting state before changing the test. |

When a test passes, name a plausible defect that would make it fail. If
you cannot identify one, reconsider the input or the assertion.

## Assignments and submission

Save your changes and run checks from the **HW4 root**.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson15.md` and `practice/lesson15.py` | `python check.py --practice 15` |
| Graded homework | `lesson15.md`, `test_lesson15.py` and `lesson15.py` | `python check.py --lesson 15` |

Use `python -m pytest -q test_lesson15.py` to see the individual homework
test results. Complete the Lesson 15 entry in `DOCUMENTATION.md`. Commit,
push and verify your work on GitHub. **HW4 is due before class at Lesson 18.**

**Next lesson** · [Design and refactoring](lesson16.ipynb) starts with
**Check 4** on material through Lesson 15. Bring the provided Python
quick reference.
