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

# Lesson 27 · Testing data pipelines

:::{admonition} Lesson objectives
:class: learning-objectives

1. Identify failure modes in data software involving schema, missing data, malformed records, duplicates, and unexpected categories.
2. Write tests for data transformations and validation logic.
3. Construct small test datasets that isolate specific behaviors.
4. Diagnose data-pipeline failures by inspecting intermediate states.
5. Evaluate whether a pipeline is sufficiently reproducible and trustworthy.
:::

Use {ref}`Live Code <browser-live>` for the short experiments. In VS Code,
open `practice/lesson27.md` and `practice/lesson27.py` in HW6. Keep any
examples you write while reading in a separate scratch folder.

## Vocabulary and test tools

| Term | Meaning | Example |
|---|---|---|
| **Contract** | What a caller can rely on | A report counts a pending inspection only after it finishes. |
| **Fixture** | A known starting state for a test | Three parcels, their outcomes and a table of inspectors. |
| **Counterexample** | An input that disproves a claim | One pending parcel makes the row count differ from the number inspected. |
| **Schema** | The fields and types a table promises | `batch` is text and `passed` is an integer count. |
| **Invariant** | A property that must survive a particular operation | Adding the inspector's name keeps every completed inspection. |
| **Regression test** | A case retained to detect the return of a defect | A previously lost failure still appears in today's report. |
| **Reproducibility** | The ability to repeat a result using recorded inputs, code and settings | A fresh process produces the same rows in the same order. |

### Python and pandas syntax

| Expression | What to inspect |
|---|---|
| `assert actual == expected` | One Boolean answer about a count, a name or a list. |
| `with pytest.raises(ValueError):` | The call inside the block must reject this input with the specified exception. |
| `list(df.columns)` | Column labels in order, even for a frame with zero rows. |
| `mask.any()` | Whether at least one value in the Boolean mask is true. |
| `mask.sum()` | The number of true entries in a Boolean mask with no missing values. |
| `actual.equals(expected)` | One Boolean answer about the two frames, including their data types. |
| `pd.testing.assert_frame_equal(actual, expected)` | An assertion with a diagnostic when the tables differ. |

In the Python shell, try `help(pd.testing.assert_frame_equal)` after
`import pandas as pd`. Find `check_dtype`, `check_like` and `check_exact`.
`check_dtype` controls whether column types must match. `check_like=True`
permits a different row or column order as long as each label stays with
its data. `check_exact` controls exact numeric comparison. Choose settings
from the result the caller needs. If a report promises ranked rows, a test
must check that order.

(setup-27)=
### Check pytest

Run `python -m pytest --version` in the HW6 terminal. If pytest is missing
from this environment, run `python -m pip install pytest==8.4.2` before
running `test_lesson27.py`.

For a reminder about discovering a test, reading a failed assertion and
protecting a repair, revisit {ref}`Lesson 15 <l15-review-tests>`.

(l27-review-tests)=
## Find data that exposes a mistake

### Start with a calculation you can verify by hand

An inspection can have status `pass`, `fail` or `pending`. The pass fraction
is the number of passes divided by the number of **completed inspections**.
The report returns `None` when no inspection has finished. A pending parcel
can still pass or fail, so it belongs outside both counts until then.

A developer mistakenly divides by the total number of rows. Compare the
required fraction with the result of that calculation for each input.

| Outcomes | Completed | Expected fraction | Divide by all rows | Test detects error |
|---|---:|---:|---:|---|
| pass, fail | 2 | 1/2 | 1/2 | No |
| fail, pending | 1 | 0/1 | 0/2 | No |
| pass, pending | 1 | 1/1 | 1/2 | Yes |
| pending, pending | 0 | `None` | 0/2 | Yes |

The second row has the wrong denominator, yet both calculations produce
zero. Including a pass and a pending inspection makes the fractions
differ. An all-pending input checks a separate rule. The absence of a
completed inspection must produce `None`, even though the pass count is zero.

:::{admonition} Browser experiment A · Vary the number of completed inspections
:class: experiment

Edit only the input on line 3. Replace `"fail"` with `"pending"`, then
make both entries pending. Predict the completed count after each edit
and trace which side of the conditional expression on line 7 runs.
:::

```{code-cell} python
import pandas as pd

status = pd.Series(["pass", "fail"])
completed = status.isin(["pass", "fail"])
passed = (status == "pass").sum()
print("all rows", len(status), "completed", int(completed.sum()))
print("fraction", passed / completed.sum() if completed.any() else None)
```

The first run reports one pass in two completed inspections, a fraction
of `0.5`. Line 4 produces a Boolean mask with one entry per parcel. In the second
run the mask is `[True, False]`. Line 5 counts one pass, and line 6
reports two rows but only one completed inspection. The fraction is 1.0.

Python evaluates the condition on line 7 first. With two pending parcels,
`completed.any()` is false. Python selects `None` and skips the division.
A display can then distinguish “no results yet” from “every inspection
failed.”

### Turn a rule into a named test

A sensor returns the most recent reading, including zero. An empty
sequence gives `None`. Test a list that ends in zero. That case separates
an empty list from a list whose last reading is false in a condition.

```{code-cell} python
def take_last(values):
    return values[-1] if values else None

def test_zero_is_a_reading():
    assert take_last([5, 0]) == 0

test_zero_is_a_reading()
print("Reading retained")
```

Expected output

```text
Reading retained
```

Line 2 checks whether the **list** has any elements. The list `[5, 0]`
has two. Its last value is zero, which is a valid result. Line 5 compares
that value with a prediction made independently of the function.

To introduce the defect, replace `if values` on line 2 with
`if values and values[-1]`. The new condition treats a final zero as
false. Line 5 raises `AssertionError`, and the last print never runs.
Restore the correct condition. Add `assert take_last([]) is None`
to the test. The empty list makes the condition false, so Python
returns `None` without trying to access a missing last item.

### Move a browser check into pytest

In a scratch folder, save the two function definitions above in
`test_readings.py`. Omit the last two lines. In the browser, line 7
calls the test directly. In VS Code, pytest discovers that same test
by its file and function names.

```sh
python -m pytest -q test_readings.py::test_zero_is_a_reading
```

Use the failed comparison to explain the mistake before changing the
code. Rerun the same test after the repair. If a larger suite already
exists, run it too. A change that fixes the zero case can still break
the empty list.

[pytest · Assertions and failure reports](https://docs.pytest.org/en/8.4.x/how-to/assert.html)

<p class="l01-practice"><strong>Try P27.1</strong> in <code>practice/lesson27.md</code> to build a receipt that exposes a repeated donation.</p>

## Choose what to compare

### Check the rows behind a total

Two batches, F and G, have one and two passes respectively. The caller
requires rows in batch order. A report reverses the rows, then assigns
a fresh index. Compare a test of the total with a test of the entire table.

:::{admonition} Browser experiment B · Compare the evidence
:class: experiment

Predict the two Boolean values. Remove `.iloc[::-1]` and rerun.
Then keep the batch labels in order but swap the two counts instead.
:::

```{code-cell} python
import pandas as pd

expected = pd.DataFrame({"batch": ["F", "G"], "passed": [1, 2]})
actual = expected.iloc[::-1].reset_index(drop=True)
print(actual["passed"].sum() == expected["passed"].sum())
print(actual.equals(expected))
```

| Version | Actual rows | Sum matches | Frame matches |
|---|---|---|---|
| Reversed | G 2, F 1 | Yes | No |
| Restored | F 1, G 2 | Yes | Yes |
| Swapped counts | F 2, G 1 | Yes | No |

For the third version, set `actual = expected.copy()` and assign
`actual["passed"] = [2, 1]`. Keep `expected` separate. A second name for
the same frame would let your edit change the expected answer too.

All three versions total 3. Only the restored version has the expected
batch order and the right count beside each label. Derive those counts
from the original observations. If the same faulty function creates the
expected table and the actual table, both can contain the same mistake.

### Inspect a failure field by field

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} A schema check
:class-card: comparison-card

```python
assert list(actual.columns) == [
    "batch", "passed"
]
```

An extra column fails the test. Reversing the rows leaves the column
names intact.
:::
:::{grid-item-card} A table check
:class-card: comparison-card

```python
pd.testing.assert_frame_equal(
    actual, expected,
    check_dtype=False
)
```

Reversing the rows fails the test. An integer count and the same value
stored as a float can compare equal.
:::
::::

For a full failure report, append the table check to experiment B.
With the original reversed rows, look for the first differing column,
the labels on the two sides and the values in each position. Here the
row index on both sides is `[0, 1]`. At index 0 the report lists batch
G where the expected frame lists F. Resetting the index gave the rows
new labels without restoring their order.

Use the default type check if callers require a particular dtype.
`check_dtype=False` is useful when an empty result or a conversion
produces an acceptable alternative representation. It also weakens
the test, so decide which differences are acceptable first.

**Common pitfall** · `actual == expected` compares individual cells when
labels align. Passing that resulting table to `assert` asks pandas for
a single truth value and raises an error. Use `.equals` when you need
a Boolean or `assert_frame_equal` when you need to locate a mismatch.
Call the latter directly. It returns `None` on success.

[pandas · Comparing DataFrames in tests](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.testing.assert_frame_equal.html)

### Keep the schema when no rows remain

A reader expects a run identifier and a measurement. No measurements
arrived today. The reader still needs to select `empty["value"]`.
The report therefore needs column names even when it has no rows.

```{code-cell} python
import pandas as pd

empty = pd.DataFrame(columns=["run", "value"])
assert empty.empty
assert list(empty.columns) == ["run", "value"]
print(empty.shape)
```

Expected output

```text
(0, 2)
```

The pair on line 6 gives the row count first and the column count
second. An empty Series is still available under the name `value`.

Change line 3 to `empty = pd.DataFrame()`. Line 4 still passes. A frame
with zero rows and zero columns is also empty. The assertion on line 5
catches the missing fields before a caller encounters a `KeyError`.

Now try `pd.DataFrame({"run": ["A"], "value": [None]})`. This time
the shape is `(1, 2)`. Line 4 fails because a row exists for run A.
Use `empty["value"].isna()` to locate the missing measurement. A test
of the number of rows alone cannot tell whether a reading is present.

### Decide how close is close enough

An instrument reports two intervals in seconds. Their sum should agree
with an independent timer. Predict whether strict equality will work
for the decimal fractions in this example.

```{code-cell} python
from math import isclose

print(0.1 + 0.2 == 0.3)
print(isclose(0.1 + 0.2, 0.3))
```

Expected output

```text
False
True
```

Print `repr(0.1 + 0.2)`. The stored result is `0.30000000000000004`.
The small difference is consistent with binary floating-point rounding.
Line 4 compares the size of the difference with a tolerance.

`isclose(1e-10, 0.0)` returns `False`. The default relative tolerance
scales with the larger magnitude, so the allowed difference is only
`1e-19`. With `abs_tol=1e-9`, the call returns `True` because `1e-10`
is smaller than the allowed absolute difference. Choose that tolerance
in the units of the measurement, using the instrument’s precision.

Use exact comparisons for IDs, counts and money stored as whole cents.
If an output is off by one cent, rounding the test can hide a real bug.

[Python · `math.isclose`](https://docs.python.org/3.11/library/math.html#math.isclose)

<p class="l01-practice"><strong>Try P27.2</strong> in <code>practice/lesson27.md</code> to check a printed receipt amount against the signed transactions.</p>

## Locate the first incorrect intermediate result

### Follow an identifier through the pipeline

A report says that every inspected parcel passed. One row in the
source contains a failure. Before editing the fraction calculation,
trace the IDs through each stage.

| Stage | Expected records or counts | What to inspect |
|---|---|---|
| Read | Three parcels | ID values, column names, missing markers |
| Select completed inspections | Parcel 4 and parcel 8 | Status spelling and the mask |
| Attach inspector names | The same two IDs, once each | Missing and repeated lookup keys |
| Count outcomes | One pass and one failure | Numerator and denominator |

:::{admonition} Browser experiment C · Track a vanished record
:class: experiment

Predict the list printed at each step. Change the join to retain every
row on the left. Add `print(linked)` after the loop to inspect the
`owner` field for parcel 8.
:::

```{code-cell} python
import pandas as pd

d = pd.DataFrame({"id": [4, 8, 9], "state": ["pass", "fail", "pending"]})
owners = pd.DataFrame({"id": [4], "owner": ["Jo"]})
done = d.loc[d["state"] != "pending"]
linked = done.merge(owners, on="id", how="inner")
for table in (d, done, linked):
    print(table["id"].tolist())
```

| Object | Original IDs | With `how="left"` |
|---|---|---|
| `d` | `[4, 8, 9]` | `[4, 8, 9]` |
| `done` | `[4, 8]` | `[4, 8]` |
| `linked` | `[4]` | `[4, 8]` |

The failure survives line 5. Line 6 discards it because the inspector
table has no row for ID 8. The original report divides one pass by one
completed inspection. The left join preserves the evidence needed for
one pass out of two. The row for parcel 8 has a missing `owner`.
The report can flag that missing name while retaining the failed inspection.

Try changing `"pending"` in the **input** to `"unknown"`. The filter on
line 5 now counts parcel 9 as completed. Experiment A used an explicit
set of completed states. To implement that rule, select rows with
`d["state"].isin(["pass", "fail"])`. The selection now contains only
IDs 4 and 8. Flag `"unknown"` separately for investigation. A test of the
selected IDs would catch the extra row even if a later join dropped it.

### Protect the repair

A report may allow a missing inspector, but assigning two inspectors to
one parcel would duplicate the observation. Use a small function with a
clear policy. In a scratch file called `test_inspectors.py`, try the
following example.

```python
import pandas as pd
import pytest


def attach_inspectors(done, owners):
    return done.merge(
        owners, on="id", how="left", validate="many_to_one"
    )


def test_missing_name_keeps_failure():
    done = pd.DataFrame({"id": [4, 8], "state": ["pass", "fail"]})
    owners = pd.DataFrame({"id": [4], "owner": ["Jo"]})
    linked = attach_inspectors(done, owners)
    assert linked["id"].tolist() == [4, 8]
    assert linked["state"].tolist() == ["pass", "fail"]
    assert pd.isna(linked.loc[1, "owner"])


def test_conflicting_names_are_rejected():
    done = pd.DataFrame({"id": [4]})
    owners = pd.DataFrame({"id": [4, 4], "owner": ["Jo", "Bo"]})
    with pytest.raises(pd.errors.MergeError):
        attach_inspectors(done, owners)
```

Run `python -m pytest -q test_inspectors.py`. Both tests should pass.
The first protects a particular record and its outcome. The second
checks a failure mode. `validate="many_to_one"` permits repeated keys
in the left table but requires unique keys on the right.

Change one argument at a time and rerun the tests after each change.

| Edit | Failing test | Cause |
|---|---|---|
| Set `how="inner"` | `test_missing_name_keeps_failure` | The join drops ID 8, so the first assertion sees `[4]`. |
| Restore `how="left"` and remove `validate` | `test_conflicting_names_are_rejected` | Two rows match ID 4. Pandas produces both rows and the expected `MergeError` never occurs. |

Restore both arguments. Passing both tests now shows that a missing name
and conflicting names reach different outcomes.

[pandas · Merge and relationship validation](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.merge.html)

<p class="l01-practice"><strong>Try P27.3</strong> in <code>practice/lesson27.md</code> to repair duplicate handling and check the result against your original receipt.</p>

## Evaluate the evidence

### Find gaps in a test suite

| Potential failure | A useful change to a small input | Evidence to check |
|---|---|---|
| Required field absent | Remove the ID column | Check the specified error before processing. |
| Unexpected category | Add an unrecognized status | Check the rejection or separate count. |
| Malformed record | Use text in a numeric field | Verify which ID was rejected and why. |
| Duplicate key | Give one parcel two owners | Check the specified error or documented resolution. |
| Reordered rows | Supply nonconsecutive labels | Check which IDs each result belongs to. |
| Input changed in place | Save a separate copy before the call | Compare the input with that copy afterward. |

A **unit test** exercises one function with a known fixture. An
**integration test** passes a real result across a boundary, such as
reading a CSV, attaching names and writing the resulting report.
A correct function can still be called with the wrong columns.

### Reproduce the report from saved inputs

Start a new Python process with the saved input files. Run the pipeline
twice with the same settings. Read the saved output after each run and
check the IDs, number of rows, schema and measurements. An accidental
append can leave the returned table correct while duplicating the file.

Record the input version, code revision, library versions and settings
that produced the result. Repeatability is one part of the evidence.
A calculation that always drops parcel 8 will reproduce the same
incorrect fraction every time.

## Assignments and submission

Run these commands from the HW6 root.

| Work | Files | Check |
|---|---|---|
| Practice | `practice/lesson27.md` and `practice/lesson27.py` | `python check.py --practice 27` |
| Tests | `test_lesson27.py` | `python -m pytest -q test_lesson27.py` |
| Homework | `lesson27.md` and `lesson27.py` | `python check.py --lesson 27` |
| Full homework | All assigned lessons and `DOCUMENTATION.md` | `python check.py` |

Write the tests before repairing the implementation. Finish the remaining
work and documentation, commit, push and verify **HW6 before Lesson 28**.

**Next lesson** · Keep the local HW6 practice folder for the
[PA3 studio and review](lesson28.ipynb).
