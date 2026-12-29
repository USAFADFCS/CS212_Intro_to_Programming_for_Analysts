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

| Term | Meaning | Example |
|---|---|---|
| **Test runner** | A tool that finds test functions, runs them and reports failures | Running `python -m pytest` can find a test in `test_printing.py` and report exactly which check failed. |
| **Collection** | The step when pytest finds the tests to run | `python -m pytest --collect-only` lists the tests pytest found without running the test functions. |
| **Decorator** | A callable that Python applies to a function or class when it defines it | After `import pytest`, put `@pytest.mark.parametrize("n", [-2, 3])` directly above `def test_abs(n):`. Pytest runs the test once for each value of `n`. |
| **Unit test** | A check of one small piece of behavior in isolation | In pytest, `assert initials("Ada Lovelace") == "AL"` checks your name formatter directly. It needs no roster file. |
| **Test case** | A starting state, an action and an expected outcome | Start with `names = ["Lee"]`. After `names.append("Kim")`, expect `["Lee", "Kim"]` in that order. |
| **Fixture** | A resource or setup that pytest provides for a test | In `def test_save(tmp_path):`, pytest recognizes the parameter name `tmp_path`. It creates a fresh folder for this test and passes its path to the function. Two tests can each write `report.csv` in their own folder without overwriting each other’s files. {ref}`See a fixture in use <l15-read-a-test-that-requests-a-fixture>`. |
| **Test oracle** | An independent source for the expected result | One kilometer equals 1,000 meters by definition. That rule gives the expected answer `1500` for your conversion function `km_to_m(1.5)`. |
| **Assertion** | A claim the program can check | `assert len(["A", "B"]) == 2` passes. Replacing `2` with `3` raises `AssertionError`. |
| **Equivalence class** | A group of inputs handled by the same rule | If a password must have at least eight characters, lengths 1 through 7 all fail the same length check. |
| **Boundary** | A limit or a point where a rule changes | A thermostat switches on below 18 °C. Test 17.9 °C and 18 °C to check exactly where it switches. |
| **Test suite** | Tests you run together | `python -m pytest tests/` can run all the tests for reading, sorting and saving files in your project’s `tests` folder. |
| **Regression** | A change that breaks behavior that used to work | A date parser used to accept February 29, 2024. After an edit it rejects that valid leap day. |
| **Regression test** | A test kept to detect a defect if it returns | After fixing a search that crashed on an empty list, keep a test verifying that your `find_first([], "A")` returns `None`. |

### Python and pytest syntax

| Syntax | How to read it |
|---|---|
| `def test_total():` | In `test_math.py`, this header starts a test. By default pytest recognizes the file and function names and calls the test for you. |
| `assert actual == expected` | With `actual = len("Hi")` and `expected = 2`, the comparison passes. A different expected length raises `AssertionError`. |
| `assert result` | Accept any truthy result. Both `result = True` and `result = 1` pass. |
| `assert result is True` | Require the Boolean `True` itself. If `result = 1`, this fails even though 1 is truthy. |
| `assert result is None` | Check for the absence of a value. If `result = 0`, the assertion fails because zero is a number. |
| `assert type(result) is int` | Require an exact integer. If `result = True`, the assertion fails because its type is `bool`. |
| `isclose(0.30001, 0.3, abs_tol=0.001)` | After `from math import isclose`, this returns `True`. The difference of about `0.00001` falls within the allowed `0.001`. |
| `with pytest.raises(ValueError):` | After `import pytest`, indent `[1, 2].remove(9)` under this line. Pytest catches the expected error for the missing item. The check fails if the call succeeds. |
| `assert a is not b` | With `a = []` and `b = []`, this passes because the lists are distinct. It would fail if `b = a`. |
| `@register` above `def check():` | Python passes the newly defined function to `register` and gives the result the name `check`. If `register` saves its argument in a list, the list gains a function before you ever call `check()`. |
| `@pytest.mark.parametrize("n", [2, 5])` | After `import pytest`, put this above `def test_double(n):`. Pytest supplies `2` and `5` in separate cases so you can see which input failed. |

Use {ref}`Lesson 7’s assertion pattern <l07-use-an-assertion-to-catch-a-wrong-answer>`
to turn a prediction into a check. A false claim stops the current
test with `AssertionError`.

When the application promises to reject an invalid input, use ordinary
validation and `raise` in the application. The test checks that promise.

[Python · The assert statement](https://docs.python.org/3.11/reference/simple_stmts.html#the-assert-statement)
· [Raising exceptions](https://docs.python.org/3.11/tutorial/errors.html#raising-exceptions)

## Running tests in VS Code

**PEX1 was due before class.** Use a separate scratch folder for the
print shop examples so the submitted project stays unchanged.

(setup-15)=
### Install pytest

In a VS Code terminal with the course interpreter selected, run these commands once.

```sh
python -m pip install pytest==8.4.2
python -m pytest --version
```

Check for `pytest 8.4.2`. Use this terminal for the test files below.
The browser experiments use ordinary Python so you can trace each
input and result without installing pytest in the browser.

### Test discovery and selection

In Lesson 12 a failed assertion stopped the pen script. If the pen got
both its position and its distance wrong, you might see only the first
problem. Put distinct behaviors in separate test functions and pytest
can report several failures in one run. **Pytest is the caller.** It
finds the tests during a step called **collection**.

<figure class="lesson-flow">
<figcaption>How pytest finds and runs tests</figcaption>
<ol>
<li><strong>Find the files</strong><span>By default, look for <code>test_*.py</code> or <code>*_test.py</code>.</span></li>
<li><strong>Collect the tests</strong><span>Import the files. Find test functions whose names start with <code>test_</code>.</span></li>
<li><strong>Run and report</strong><span>Call each collected test. Report whether its assertions pass.</span></li>
</ol>
</figure>

**Give each test a distinct name.** Use `test_`
followed by the behavior you want to protect. If two definitions share
a name, the second replaces the first during import. Pytest sees only
the second test. As in Lesson 11, statements at the top level run on
import. Keep prompts and demonstration calls out of the way so collection
can finish, even when you ask pytest only to list tests.

**Try these files in a scratch folder.** A print shop fits eight labels
per sheet. Eight labels need one sheet and nine need two. The sheet
calculation has a defect. Predict whether the test will catch it.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} printing.py
:class-card: comparison-card

<!-- module: printing.py -->

```python
def sheets(labels):
    # Estimate the sheets needed.
    return labels // 8 + 1
```

`//` counts full sheets. The extra `1` assumes there are labels left over.
:::
:::{grid-item-card} test_printing.py
:class-card: comparison-card

```python
from printing import sheets

def test_partial_sheet():
    # Test a partial second sheet.
    assert sheets(9) == 2
```

The test gives the function nine labels and checks the sheet count
against the shop’s rule.
:::
::::

Run this command **in the scratch folder**.

```sh
python -m pytest -q test_printing.py
```

- **`python -m pytest`** runs pytest with the selected interpreter.
  The `-q` option shortens the report. A dot marks a passing test.
  Expect `1 passed` and the elapsed time.
- **`python test_printing.py`** imports `sheets` and defines the test.
  Running the file directly leaves the test uncalled.

**What did the passing test prove?** The function is right for nine
labels. Compare `9 // 8` and `8 // 8`. Both give `1`, and the function
adds another sheet in both cases. The ninth label needs that extra
sheet. Eight labels fit exactly, so the shop would waste a sheet.

| Goal | Command from the folder containing the test file |
|---|---|
| See which tests pytest found | `python -m pytest --collect-only -q test_printing.py` |
| Run a single named test | `python -m pytest -q test_printing.py::test_partial_sheet` |
| Select tests matching `partial` | `python -m pytest -q test_printing.py -k partial` |
| Run the folder's discovered tests | `python -m pytest -q` |

The double colon separates a filename from an exact test name.
The `-k` option can select several tests by part of a name. In HW4,
`practice/lesson15.py` falls outside the usual filename patterns.
Naming the file explicitly with `python -m pytest -q practice/lesson15.py`
from the HW4 root lets pytest collect the tests inside.

[pytest · Selecting and running tests](https://docs.pytest.org/en/8.4.x/how-to/usage.html)

## Deriving tests from a rule

### Plan the cases before the repair

Follow one requirement from the specification into a test. The print
shop accepts nonnegative whole numbers of labels. A sheet holds eight,
a partially filled sheet counts, and an empty job uses no paper.

| Step | Decision | Print shop example |
|---|---|---|
| 1 | Group inputs by the rule that applies. | Separate empty jobs, exact fits and jobs with labels left over. |
| 2 | Pick an ordinary case and check the edges. | Try 13 labels, then 7, 8 and 9 around the first full sheet. Include 0 and 1 at the lower limit. |
| 3 | Derive an expectation for each case. | A sketch with eight labels on one sheet and five on the next gives two sheets for 13. |
| 4 | Identify a mistake each test could expose. | A calculation that always adds a sheet fails at 8. A calculation that counts only full sheets fails at 9. |

If the contract specifies what to do on invalid input, include a test
for that behavior. The sheet calculation assumes a nonnegative count.
That assumption gives us no expected result for `sheets(-1)`. Later,
the length example specifies exactly which exception to expect.

### Calculate the expected result independently

In {ref}`Lesson 9 <l09-check-the-expected-result-independently>`, you checked a sum
by hand. Here a hand-drawn layout is one possible **test oracle**.
For nine labels,
place eight on the first sheet and one on the second. You can now
check the program’s result against a count you obtained independently.
If you copy the program's arithmetic into the test, the same error
can appear on both sides of the comparison.

<div class="syntax-strip" role="group" aria-label="A comparison checks the observed sheet count against a prediction.">
<code>assert <span class="syntax-result">sheets(9)</span> <span class="syntax-iterate">==</span> <span class="syntax-select">2</span></code>
<div class="syntax-key"><span class="syntax-result">Observed result</span><span class="syntax-iterate">Comparison</span><span class="syntax-select">Expected result</span></div>
</div>

Suppose the function reports one sheet for every job. Predict which test catches the mistake for nine labels. The loop calls both tests directly and reports each result in order.

```{code-cell} python
def sheets(labels):
    # Deliberately undercount a job that needs two sheets.
    return 1


def test_count():
    # Check for a positive count.
    assert sheets(9) > 0


def test_partial_sheet():
    # Check the exact count.
    assert sheets(9) == 2


# Catch each failure so both checks get a turn.
for test in [test_count, test_partial_sheet]:
    try:
        test()
        print("passed")
    except AssertionError:
        print("failed")
```

Expected output

```text
passed
failed
```

A positive answer such as 1 or 9 passes `test_count`. Only the second
test checks the exact number of sheets. The loop catches `AssertionError`
so you can see both outcomes.

**Try the same defect with pytest.** In the scratch folder, temporarily
replace the body of `sheets` in `printing.py` with `return 1`. Rerun
`test_printing.py` to see pytest report the mismatch between 1 and 2.
Set the body back to `return labels // 8 + 1` so you can test the original
defect on other inputs.

This deliberate change is a small example of
[mutation testing](https://www.swebook.org/chapters/10-testing/index.html#1015-mutation-testing-grading-your-suite).
It checks whether a test would detect a specific faulty implementation.

Pytest treats a test that finishes normally as passing. A test that
only prints a comparison can therefore pass even when it prints `False`.
Use `assert` so pytest can identify the failed claim.

(swe-l15)=
### Choose a case on each side of a transition

**Equivalence partitioning** groups inputs that the requirement treats
the same way. Choose one representative from each group before looking
at the code. For this job, group counts by what happens to the last
sheet. [SWEBook §10.4.1](https://www.swebook.org/chapters/10-testing/index.html#1041-equivalence-class-coverage)
calls these groups *equivalence classes*.

| Kind of job | Representative | Expected sheets | Reason |
|---|---:|---:|---|
| Empty | 0 | 0 | There is nothing to print. |
| Ends on a full sheet | 8 | 1 | All labels fit exactly. |
| Ends on a partial sheet | 9 | 2 | One label needs a second sheet. |

**Boundary values** help catch a rule that changes one step too early
or too late. Following [SWEBook §10.4.2](https://www.swebook.org/chapters/10-testing/index.html#1042-boundary-value-coverage),
include the neighbors of 8. Seven and nine both end on a partial sheet,
but seven needs one sheet and nine needs two. The shared rule is to
count the partial sheet. The total can differ.

:::{admonition} Browser experiment A · A misleading pass
:class: experiment

Live Code imports the original `printing.py` with the extra sheet.
Predict which comparisons will print `False`. Run the cell, then add
`(16, 2)` to the list of cases to check a second exact fit. In VS Code,
use the original file beside this caller.
:::

```{code-cell} python
from printing import sheets

# Pair each input with an answer worked out by hand.
for labels, expected in [(0, 0), (7, 1), (8, 1), (9, 2)]:
    actual = sheets(labels)
    print(labels, "expected", expected, "got", actual, actual == expected)
```

Expected output

```text
0 expected 0 got 1 False
7 expected 1 got 1 True
8 expected 1 got 2 False
9 expected 2 got 2 True
```

The comparisons fail for 0 and 8. In `printing.py`, the expression
`labels // 8 + 1` always adds a sheet. For
seven and nine labels that extra sheet holds the leftover labels.
For eight, `8 // 8` already counts the only sheet needed. The added case
gives `2 + 1` instead of 2. All three failures leave a remainder of zero.

A new test should capture the reason for the failure. Add this to
`test_printing.py`, then run the entire file again.

```python
def test_full_sheet_needs_no_extra_paper():
    # Protect the case where the last label fills the sheet.
    assert sheets(8) == 1
```

<p class="l01-practice"><strong>Try P15.1</strong> · In <code>practice/lesson15.md</code>, write a test that exposes a search defect. Keep the failing case.</p>

(l15-review-tests)=
## Reading failures and protecting a repair

### Use the requirement to interpret a mismatch

Back in the scratch folder, `test_printing.py` now contains two tests.
Run `python -m pytest -q test_printing.py`. If the partial-sheet test
comes first, the progress line begins `.F`. The dot marks a pass and
the `F` marks a failure. These lines come from the failure report.

```text
>       assert sheets(8) == 1
E       assert 2 == 1
E        +  where 2 = sheets(8)
```

The `>` points to the assertion in your file. Read the lines beginning
with `E` as pytest’s explanation of that failure. In `2 == 1`, the
left side is the observed count because the test put `sheets(8)` on
the left.

The summary names the failed test as
`test_printing.py::test_full_sheet_needs_no_extra_paper`. Read the
report from the test name to the comparison. Then use the requirement
to decide what needs to change.

| Evidence | Interpretation |
|---|---|
| `test_full_sheet_needs_no_extra_paper` | A full sheet was the condition under test. |
| `assert sheets(8) == 1` | The test author expected one sheet. |
| `where 2 = sheets(8)` | The implementation returned two. |
| Eight labels fit on one sheet. | The requirement supports the test. Repair the calculation. |

To repeat just the failing case, run
`python -m pytest -q test_printing.py -k full_sheet`. The report should
now include `1 failed, 1 deselected`. The other test still exists.
The filter leaves it out of this run.

(l15-keep-the-failing-case-as-a-regression-test)=
### Keep the failing case as a regression test

In `printing.py`, try `return labels // 8`. The filtered test now passes.
Predict the result for nine labels, then remove the `-k full_sheet`
filter and run both tests.

| Calculation | Eight labels, expect 1 | Nine labels, expect 2 |
|---|---|---|
| `labels // 8 + 1` | 2, fails | 2, passes |
| `labels // 8` | 1, passes | 1, fails |

The second version introduces a **regression**. A partial sheet used
to count, and now the ninth label has nowhere to go. Keep both tests.
The eight-label test first reproduces the defect. Once the repair
passes, that same case becomes a **regression test** that catches the
defect if it returns. [SWEBook §10.1.7](https://www.swebook.org/chapters/10-testing/index.html#1017-debugging-from-failure-to-regression-test)
describes how to turn a failure into a lasting check.

In `printing.py`, use `divmod(labels, 8)` to get the number of full
sheets and the number of labels left over. Add a sheet only when
labels remain.

```python
def sheets(labels):
    # Split the job into full sheets and leftover labels.
    full, remaining = divmod(labels, 8)

    # Only a partial sheet requires more paper.
    if remaining:
        return full + 1
    return full
```

| Input | `divmod(labels, 8)` | Does the `if` body run? | Sheets |
|---|---|---|---:|
| 8 labels | `(1, 0)` | No labels remain. | 1 |
| 9 labels | `(1, 1)` | Yes. Add a sheet for the remaining label. | 2 |

1. **Rerun the full-sheet test**, then the entire file. Both tests should pass.
2. **Compare the calculations below.** The table includes all five
   inputs from experiment A. Choose **Count full sheets only**. Which
   jobs would run out of paper?
3. **Select the version that uses the remainder.** Check all five results.

<div class="l04-map b2-lab" data-sheets-demo role="group" aria-label="Test three implementations against the same expected sheet counts">
<div class="l04-controls" hidden>
<div role="group" aria-label="Choose the sheet calculation"><button type="button">Always add one</button><button type="button">Count full sheets only</button><button type="button">Add one for a remainder</button></div>
</div>
<div class="l04-operation"><code data-formula>labels // 8 + 1</code></div>
<table aria-label="Expected and actual numbers of sheets for each label count">
<thead><tr><th scope="col">Labels</th><th scope="col">Expected</th><th scope="col">Actual</th><th scope="col">Test</th></tr></thead>
<tbody>
<tr><th scope="row">0</th><td>0</td><td>1</td><td>Fail</td></tr>
<tr><th scope="row">7</th><td>1</td><td>1</td><td>Pass</td></tr>
<tr><th scope="row">8</th><td>1</td><td>2</td><td>Fail</td></tr>
<tr><th scope="row">9</th><td>2</td><td>2</td><td>Pass</td></tr>
<tr><th scope="row">16</th><td>2</td><td>3</td><td>Fail</td></tr>
</tbody>
</table>
<div role="status" aria-atomic="true">Three checks fail. The empty job and both exact fits get an extra sheet.</div>
</div>

Counting only full sheets misses the partial sheets at 7 and 9. The
remainder rule passes all five cases. For the empty job, `divmod(0, 8)`
gives `(0, 0)`, so the function returns zero without a special case.

Keep unrelated behaviors in separate named test functions. The first
failed assertion stops that function. Pytest normally continues to
the next test, so a failure in one behavior need not hide a failure
in another.

(l15-decorators)=
### Read a decorator from definition to call

The five sheet checks share one calculation and differ only in their
inputs and expected counts. Pytest can attach a table of those cases to
one test using a **decorator**. First trace a simpler decorator called
`register`. It adds a function to a list so another part of the program
can run it later. The list starts empty.

A decorator runs when Python reaches the definition. Read
`@register` above `def decorated():` as an instruction to pass the newly
defined function to `register` and bind its return value to `decorated`.
Follow the two versions below. In each, `register` gets the function
itself. Each function body waits for a call.

```{code-cell} python
checks = []


def register(function):
    # Save a reference to the function for later use.
    checks.append(function)
    return function


def check():
    print("Explicit call")

# Save what register returns.
check = register(check)


# Register at definition time.
@register
def decorated():
    print("Decorator")


# Check the list before running the saved functions.
print(len(checks))
for function in checks:
    function()
```

Expected output

```text
2
Explicit call
Decorator
```

A decorator can return the original function or a different object.
The return value determines what each name means afterward.

Now register just one function. Predict whether the first output will be
`Checking` or the number of registered functions.

```{code-cell} python
checks = []


def register(function):
    # Save a reference to the function for later use.
    checks.append(function)
    return function


# Apply the decorator as Python defines the function.
@register
def check():
    print("Checking")


# Compare the saved function with the name assigned by Python.
print(len(checks))
print(checks[0] is check)

# Call the function currently named check.
check()
```

Expected output

```text
1
True
Checking
```

| When | Effect | Output |
|---|---|---|
| Python applies `@register` to `check`. | `register` appends the new function and returns it. | None yet |
| The two `print` calls inspect `checks`. | There is one entry and the name `check` refers to that same function. | `1`, then `True` |
| Python runs `check()`. | The function body runs. | `Checking` |

Replace `return function` with `return None`. The list still contains the function,
so the length is still 1. The identity check now prints `False` and
the call `check()` raises `TypeError` because `check` now refers to `None`.
Read `checks[0]()` in two steps. The brackets retrieve the first
function from the list. The parentheses call it. Replace the final
`check()` with `checks[0]()` and rerun the cell. It prints `Checking`
because the list kept the original function.

[Python · Decorators on function definitions](https://docs.python.org/3.11/reference/compound_stmts.html#function-definitions)

### Run one check on several inputs

The two tests protect eight and nine labels. The empty job and the
second exact fit from experiment A still need checks. One option is a
separate named test for each case. When only the inputs and expected
answers vary, pytest can also run one **parametrized test** for each
row of a table.

Try this alternative in `test_sheet_cases.py` alongside `printing.py`.
In `@pytest.mark.parametrize(...)`, the parentheses configure the
decorator with the argument names and rows. The decorator attaches
that information to the function. Later, pytest collects one test
case for each row and calls the function with that row’s arguments.

```python
import pytest
from printing import sheets

# Ask pytest to run one case for each input and expected count.
@pytest.mark.parametrize(
    "labels, expected",
    [(0, 0), (1, 1), (7, 1), (8, 1), (9, 2), (13, 2), (16, 2)],
)
def test_sheet_count(labels, expected):
    # Compare this case's observed count with its own expected value.
    assert sheets(labels) == expected
```

Each tuple supplies `labels` first and `expected` second. For
example, `(9, 2)` leads to `test_sheet_count(9, 2)`. Inside that test,
`labels` is `9` and `expected` is `2`. The assertion checks `sheets(9) == 2`.

1. **Run** `python -m pytest -q test_sheet_cases.py` with the repaired
   function. Expect seven passes.
2. **Reintroduce the defect.** Temporarily replace the whole body of
   `sheets` in `printing.py` with `return labels // 8 + 1`.
   Rerun the command. Expect three failures and four passes. The empty
   job and the two exact fits each get one extra sheet.
3. **Read the case name.** `test_sheet_count[8-1]` means eight labels
   and one expected sheet. A single loop with `assert` would stop at
   the first failure and hide the other two.
4. Put the `divmod` version of `sheets` back in `printing.py` and verify
   that all seven cases pass again.

[pytest · Parametrizing tests](https://docs.pytest.org/en/8.4.x/how-to/parametrize.html)

(l15-read-a-test-that-requests-a-fixture)=
### Read a test that requests a fixture

A test can depend on a resource that needs preparing before each run.
For example, checking a printed notice requires a file to read and a
way to collect the text that appeared on screen. A **fixture** is a resource pytest supplies
to a test that asks for it by name. Compare `labels` and `expected`,
which got their values from a row of data, with `tmp_path` and `capsys`
below. There’s no table of cases here. Pytest recognizes the fixture
names and prepares both resources before calling the test. Each run
creates its own notice, so a file left behind by another run can’t
change the result.

| Fixture | What pytest supplies | What to trace |
|---|---|---|
| `tmp_path` | A directory represented by a `Path` object | `/` joins the directory to a filename. Only `write_text` creates the file. |
| `capsys` | A way to capture printed text | Read `captured.out` as the text written to standard output. |

In `captured = capsys.readouterr()`, pytest returns the output it
has collected so far. The `out` attribute holds the printed text,
including line breaks. Calling `captured.out.splitlines()` gives a list
of lines without their endings, so the test can compare one line at a time.

Save this as `test_notice.py` in the scratch folder and run
`python -m pytest -q test_notice.py`.

```python
def test_notice(tmp_path, capsys):
    # Build a path inside the temporary folder pytest supplied.
    path = tmp_path / "notice.txt"
    path.write_text("Open")

    # Read the file back and display its contents.
    print(path.read_text())

    # Use pytest's captured output to check the printed lines.
    captured = capsys.readouterr()
    assert captured.out.splitlines() == ["Open"]
```

The test creates its own temporary `notice.txt`. The entire file is
the four characters `Open`. The newline in the captured output comes
from `print`, so there is no input file to download for this example.

| Expression | What it does in this test |
|---|---|
| `tmp_path / "notice.txt"` | Build a path inside the temporary directory pytest gives this test. The path object uses `/` to join parts of a filename. |
| `path.write_text("Open")` and `path.read_text()` | Write the file, then read its contents as a string. Each call closes the file when it finishes. |
| `capsys.readouterr()` | Collect the output written so far. The `out` attribute holds the standard output from `print`. |
| `captured.out.splitlines()` | Split `"Open\n"` into `["Open"]`, dropping the line ending. |

The test passes. Add `print("Ready")` just before the capture. The
result is now `["Open", "Ready"]`, so the assertion fails. Moving that
print below the capture leaves the earlier snapshot unchanged.

[pytest · Temporary directories](https://docs.pytest.org/en/8.4.x/how-to/tmp_path.html) · [Capturing output](https://docs.pytest.org/en/8.4.x/how-to/capture-stdout-stderr.html)

### Decide whether the test or the function is wrong

The sheet counter had the wrong calculation. A test can also have the
wrong expectation. Compare both against the shop’s rule for marking
print jobs urgent.

:::{admonition} Browser experiment B · Distinguish a test error from a function error
:class: experiment

A priority is urgent at **12 or higher**. Predict the results just
below, at and just above 12.
Correct the expectation for 11 first and rerun before editing the function.
:::

```{code-cell} python
def urgent(priority):
    # Decide urgency from the supplied priority.
    return priority > 12


# Check the expectations as well as the implementation.
for value, expected in [(11, True), (12, True), (13, True)]:
    observed = urgent(value)
    if observed != expected:
        print("mismatch", value, "expected", expected, "got", observed)

print("finished")
```

Expected output

```text
mismatch 11 expected True got False
mismatch 12 expected True got False
finished
```

| Priority | Rule | Initial expectation | Initial return | Change to make |
|---:|---|---|---|---|
| 11 | `False` | `True` | `False` | Change `(11, True)` to `(11, False)`. |
| 12 | `True` | `True` | `False` | Include equality in `urgent`. |
| 13 | `True` | `True` | `True` | Keep this passing case. |

Correcting the expectation for 11 leaves one mismatch, at 12. The
phrase “12 or higher” includes 12, so `urgent` needs `>=`. After both
changes, only `finished` prints. Changing both expectations to `False`
while keeping `>` would produce the same output and still misclassify 12.
The absence of mismatches tells you the code and tests agree. Both
must also agree with the rule.

[pytest · Interpreting assertions](https://docs.pytest.org/en/8.4.x/how-to/assert.html)
· [Python · Quotient and remainder](https://docs.python.org/3.11/library/functions.html#divmod)

<p class="l01-practice"><strong>Try P15.2</strong> · In <code>practice/lesson15.md</code>, repair the search and rerun your original test.</p>

## Choosing the right expectation

### An exception can be the intended result

Suppose the shop prints a repeating pattern on a roll. If one repeat
covers 4 centimeters, the rate is `1 / 4` or 0.25 repeats per centimeter.
The function `reciprocal(length)` calculates that rate. A repeat must
have positive length. For zero or a negative length the contract
requires `ValueError`. Predict whether `print(reciprocal(0))` finishes.

```{code-cell} python
def reciprocal(length):
    # Reject an invalid length before attempting division.
    if length <= 0:
        raise ValueError("length must be positive")
    return 1 / length


# Try the boundary value and display any validation message.
try:
    print(reciprocal(0))
except ValueError as exc:
    print(exc)
```

Expected output

```text
length must be positive
```

Follow {ref}`Lesson 7’s exception path <l07-choose-a-handler-and-a-success-path>`.
Run the cell with `reciprocal(4)` and then `reciprocal(-1)` in the `try`
block. Watch which `print` runs each time.

| Argument | Path through the function |
|---|---|
| `0` | `raise` interrupts the function before division. The `except` block prints the message. |
| `4` | The first `print` displays `0.25`. |
| `-1` | The guard `-1 <= 0` raises `ValueError`. Checking only for zero would return `-1.0` for an invalid length. |

In the scratch folder, copy only the `reciprocal` function into
`test_length.py` and add this test. Like `with open(...)` in Lesson 3,
`with pytest.raises(...)` sets up a context manager. This one checks
how the indented block finishes. Put only the call that should raise
inside it so that an error during setup cannot satisfy the test.

```python
import pytest

def test_zero_length_is_rejected():
    # Ask pytest to check the specific error raised by this call.
    with pytest.raises(ValueError):
        reciprocal(0)
```

Run `python -m pytest -q test_length.py`. A failure case for the
function can be a **passing test**. Compare three outcomes for zero.

| What the call does | Test outcome | Explanation |
|---|---|---|
| Raises `ValueError` | Pass | The required exception occurred. A subclass would also match. |
| Returns a number | Fail | The report says `DID NOT RAISE`. The call accepted an invalid length. |
| Divides by zero before validating | Fail | `ZeroDivisionError` is a different exception. |

In `test_length.py`, change `<=` to `<` and rerun the test. Zero now
reaches the division, so pytest reports `ZeroDivisionError`. With
`<=` back in place, verify that zero raises `ValueError` again. A
separate test for `-1` would catch a guard that rejects only zero.

**What happens to the data when a call fails?** Suppose print jobs
41 and 42 are waiting. A customer tries to cancel job 99. The list
method `remove` deletes the first matching value. An absent value
raises `ValueError` and both waiting jobs should stay in order.
Add this test to a scratch file named `test_queue.py`.

```python
import pytest


def test_unknown_job_keeps_queue():
    queue = [41, 42]

    # Expect a rejection when the job is absent.
    with pytest.raises(ValueError):
        queue.remove(99)

    # Verify the failed request left the queue intact.
    assert queue == [41, 42]
```

Run `python -m pytest -q test_queue.py`. The test passes. Trace the
indentation to see which checks actually run.

<figure class="lesson-flow">
<figcaption>Follow the call to <code>queue.remove(99)</code></figcaption>
<ol>
<li><strong>Inside <code>with</code></strong><span>The absent job raises <code>ValueError</code>. Execution leaves the indented block.</span></li>
<li><strong>Check the error</strong><span>Pytest recognizes the expected exception and lets the test continue.</span></li>
<li><strong>After <code>with</code></strong><span>The assertion checks that jobs 41 and 42 are still in order.</span></li>
</ol>
</figure>

An assertion inside the block after `remove` would never run when
the call raises. **Change only the expected queue to `[42, 41]`.**
Pytest still accepts the exception. The failing assertion now shows
that the queue stayed in its original order. The assertion should expect
`[41, 42]`. If a cancellation routine accidentally removed job 41
before looking for 99, catching `ValueError` would leave 41 missing.
That is why this test also checks the queue.

[pytest · Checking exceptions](https://docs.pytest.org/en/8.4.x/how-to/assert.html#assertions-about-expected-exceptions)

(l15-comparing-a-measured-value)=
(comparing-a-measured-value)=
### Choose a tolerance for floating-point comparisons

A sensor measures two successive movements of the paper, `0.1` and `0.2`
centimeters. On paper the sum is exactly `0.3` cm. Can a small rounding
difference in Python make an equality check fail? Compare it with a
test using `math.isclose`. Its `abs_tol` argument allows a difference
of `1e-9` cm here. Python reads `1e-9` as
`1 × 10⁻⁹`, or `0.000000001`.

```{code-cell} python
from math import isclose

distance = 0.1 + 0.2

# Compare exact equality with agreement within a tolerance.
print(distance == 0.3)
print(isclose(distance, 0.3, abs_tol=1e-9))
```

Expected output

```text
False
True
```

**Inspect the stored value.** Add `print(repr(distance))` after `distance = 0.1 + 0.2`.
It displays `0.30000000000000004`. Python stores floats in binary.
The values `0.1` and `0.2` need rounding in that representation, much
like writing one third with a limited number of decimal places. Their
sum differs slightly from the float `0.3`. The difference is small
enough for `isclose` to accept.

1. **Try `distance = 0.30001`.** Both original checks now fail.
2. **Use the measurement rule.** If the allowed error is `0.001` cm,
   add `print(isclose(distance, 0.3, rel_tol=0, abs_tol=0.001))`. The error
   of about `0.00001` falls within the absolute tolerance, so this
   third check passes.

`abs_tol` sets the absolute tolerance. By default, `isclose` also allows
a difference relative to the larger magnitude. Setting `rel_tol=0`
keeps the allowance independent of the size of the reading. Keep
exact equality for counts, identifiers and required text.

[Python · Floating-point comparisons](https://docs.python.org/3.11/library/math.html#math.isclose)

## Testing object state

(l15-capture-the-earlier-state)=
### Capture the earlier state

To check whether a print queue changed, you need a record of its
earlier contents. The list below starts with one job, `"a"`. Predict
whether `alias` or `snapshot` will still show just that job after the
program adds `"b"`.

```{code-cell} python
queue = ["a"]

# Keep a second name and a copy before submitting another job.
alias = queue
snapshot = queue.copy()

queue.append("b")

# Compare the two views after the submission.
print(alias)
print(snapshot)
```

Expected output

```text
['a', 'b']
['a']
```

`alias = queue` gives the original list a second name. `queue.copy()`
creates another list. Appending to `queue` changes the list seen through `alias`.
The copy keeps its original contents, so it can serve as a **snapshot**.

Add `assert queue == snapshot` after the two prints. Its failure
correctly detects the change from `["a"]` to `["a", "b"]`. Replace
`queue.copy()` with `queue` and rerun the cell. The same assertion now
passes because it compares the list with itself. A shallow copy
suffices for these strings. With nested lists, the two outer lists
can still share their inner lists.

[Python · Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

(l15-check-that-each-printer-owns-its-queue)=
(check-that-each-printer-owns-its-queue)=
### Test whether instances keep independent state

In {ref}`Lesson 12’s pen test <l12-test-both-the-result-and-the-state>`, you checked
where the pen landed and how far it had traveled. Here a submission
returns a count. Inspect the job IDs too. Two queues can have the same
length and hold different jobs.

Each printer should have its own queue and accept each job ID once.
The method `submit(job)` returns the number of jobs now waiting on
that printer. Compare the implementation below with this contract.

| Action | Expected return from `submit` | Expected `a.jobs` | Expected `b.jobs` |
|---|---:|---|---|
| Create both printers | — | `[]` | `[]` |
| First `a.submit(41)` | 1 | `[41]` | `[]` |
| Second `a.submit(41)` | 1 | `[41]` | `[]` |

:::{admonition} Browser experiment C · Detect an accidentally shared queue
:class: experiment

Predict both return values, each printer's job list and the result
of the final identity test. Identify the first observation that
reveals a defect.
:::

```{code-cell} python
class Printer:
    jobs = []

    def submit(self, job):
        # Only add a job if the queue does not contain it yet.
        if job not in self.jobs:
            self.jobs.append(job)
        return len(self.jobs)


a, b = Printer(), Printer()

# Submit one job twice and inspect both return values.
print(a.submit(41))
print(a.submit(41))

# Inspect both queues even though only A received a job.
print("A", a.jobs, "B", b.jobs)
print("same list?", a.jobs is b.jobs)
```

Expected output

```text
1
1
A [41] B [41]
same list? True
```

**Where does the defect first become visible?**

- **Return values and printer A.** Both calls return 1 and A holds
  `[41]`, as expected. Inspecting only A would miss the defect.
- **Printer B.** Its list also contains `[41]`.
- **Identity check.** The last line prints `True`. Two lists can have
  equal values, so this check establishes that A and B share the same list.

The assignment `jobs = []` creates the list on the class. Both instances find it through
`self.jobs`.

Move the empty list into `__init__`. Predict what printer B shows after
A receives the same job twice.

```{code-cell} python
class Printer:
    def __init__(self):
        # Give each new printer its own empty queue.
        self.jobs = []

    def submit(self, job):
        # Only add a job if the queue does not contain it yet.
        if job not in self.jobs:
            self.jobs.append(job)
        return len(self.jobs)


a, b = Printer(), Printer()

# Submit one job twice and inspect both return values.
print(a.submit(41))
print(a.submit(41))

# Inspect both queues even though only A received a job.
print("A", a.jobs, "B", b.jobs)
print("same list?", a.jobs is b.jobs)
```

Expected output

```text
1
1
A [41] B []
same list? False
```

Each construction now creates a separate list. Printer
A shows `[41]`, printer B shows `[]` and the identity test prints `False`.
The second submission to A leaves its queue unchanged because the
job ID is already present.

(l15-arrange-act-and-assert)=
### Arrange, act and assert

Use three steps from [pytest’s anatomy of a test](https://docs.pytest.org/en/stable/explanation/anatomy.html)
to separate the starting state from the operation you are testing.

1. **Arrange** the conditions. Submit job 41 once so it is already waiting.
2. **Act** on the object. Submit 41 again and save the return value.
3. **Assert** the outcome. Check the returned count and the remaining queue.

In `test_printer.py`, copy just the repaired `Printer` class above these tests. Leave the demonstration calls in the browser.

```python
def test_duplicate_job_is_recorded_once():
    # Arrange a queue with one waiting job.
    printer = Printer()
    printer.submit(41)

    # Act by submitting that same job again.
    waiting = printer.submit(41)

    # Assert both the returned count and the queue contents.
    assert waiting == 1
    assert printer.jobs == [41]

def test_submission_stays_with_its_printer():
    # Submit to one printer and inspect both queues.
    a, b = Printer(), Printer()
    a.submit(72)
    assert a.jobs == [72]
    assert b.jobs == []
```

Run `python -m pytest -q test_printer.py`. Both tests pass. Each creates
fresh objects with their own lists, so you can run either test first.
Why switch job IDs? A broken `submit` that always stores `41` could
pass the duplicate test. It would fail `assert a.jobs == [72]` in the
second test. The last assertion checks the printer that never received
a submission.

**Challenge the first test.**

1. Indent `return len(self.jobs)` one more level so it runs only
   when `submit` adds a job. Predict which assertion fails.
2. Run `python -m pytest -q test_printer.py`. The duplicate bypasses
   the `if` body. The method reaches the end and returns `None`, so
   `assert waiting == 1` fails even though `printer.jobs` still holds `[41]`.
3. Restore the indentation and rerun both tests.

<p class="l01-practice"><strong>Try P15.3</strong> · In <code>practice/lesson15.md</code>, test a sketch’s return value, remaining history and independence from another sketch.</p>

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| `No module named pytest` | The selected interpreter lacks pytest. | Confirm the interpreter in VS Code. Run `python -m pytest --version` in a new terminal. |
| Error during collection | A syntax or import error prevents test discovery. | Inspect the file and line in the traceback before debugging any assertion. |
| No tests ran | The filename or a filter excluded the tests. | Run `python -m pytest --collect-only` with the filename and no `-k` filter. |
| Fewer tests ran than expected | A second definition replaced an earlier test. | Compare the names from `--collect-only` with the `def` lines. Look for duplicates. |
| A test passes despite a wrong result | The test prints a comparison or accepts several wrong answers. | Try a known wrong return value. Check which assertion should reject it. |
| A test fails only in the full suite | Another test left shared state behind. | Run the test alone, then after its predecessor. Inspect mutable class attributes. |
| An assertion fails after a repair | The repair changed another case or the expectation is wrong. | Derive the expected result from the requirement. Verify the starting state and rerun the case. |

## Assignments and submission

| Work in HW4 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson15.md` and `practice/lesson15.py` | `python check.py --practice 15` |
| Homework | `lesson15.md`, `test_lesson15.py` and `lesson15.py` | `python check.py --lesson 15` |

`python -m pytest -q test_lesson15.py` runs the homework tests directly.

**HW4 is due before class at Lesson 18.**

**Next lesson** · [Design and refactoring](lesson16.ipynb) starts with
**Check 4** on material through Lesson 15. Bring the provided Python
quick reference.

(l15-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-15">
<summary><strong>How close is close enough for a whole set of readings?</strong><span>Optional · Ungraded · 5 min</span></summary>

A range sensor should measure targets at 2, 5 and 8 meters. The
specification allows **one centimeter of error per reading**.
If one reading is two centimeters high and the next is two centimeters
low, their average error is zero even though both miss the limit.

Start with the {ref}`single measurement check <l15-comparing-a-measured-value>`.
Use `zip` to compare each measured distance to the matching target.
`abs` gives the size of a difference regardless of its sign. The
`strict=True` option makes unequal list lengths an error. Otherwise
`zip` would stop when the shorter list ran out, leaving a missing
reading unchecked.

```{code-cell} python
measured = [2.003, 4.994, 8.008]
targets = [2.0, 5.0, 8.0]

# Compare each reading with its corresponding target.
for value, target in zip(measured, targets, strict=True):
    print(abs(value - target) <= 0.01)
```

Expected output

```text
True
True
True
```

In a pytest test, `pytest.approx` can compare a **whole sequence**
in order. Set `abs=0.01` for the limit in meters and `rel=0` so
the allowance stays the same at each distance. Save this example in
`test_range.py` in VS Code with the {ref}`lesson’s pytest setup <setup-15>`.

```python
import pytest

def test_range_sensor():
    measured = [2.003, 4.994, 8.008]
    targets = [2.0, 5.0, 8.0]
    # Allow the same absolute error at every distance.
    assert measured == pytest.approx(targets, abs=0.01, rel=0)
```

Run `python -m pytest -q test_range.py` in that folder. Expect
**1 passed**. All three comparisons belong to one test. Choose the
tolerance from the measurement rule and keep exact comparisons for
IDs and counts.

**Try it.** Change `4.994` to `4.980` in both examples. Which comparison and which test fail?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The second comparison becomes `False` because the error is
0.020 m, twice the limit. Pytest reports **1 failed** and identifies
the mismatch at index 1. The first and third readings still pass.
The signed errors are +3, −20 and +8 millimeters. Their average is
just −3 millimeters, which would hide the second reading’s failure.

</details>

[pytest · Approximate comparisons](https://docs.pytest.org/en/8.4.x/reference/reference.html#pytest.approx)

</details>
