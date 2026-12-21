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

## Vocabulary and test tools

| Term | Meaning | Example |
|---|---|---|
| **Contract** | What a caller can rely on | Only completed inspections count toward the pass fraction. |
| **Test data** | The records chosen to exercise a rule | Three parcels, their outcomes and a table of inspectors |
| **Test oracle** | Evidence that tells you what the answer should be | A hand count of passes among the completed inspections |
| **Counterexample** | An input that disproves a claim | One pending parcel makes the row count differ from the number inspected. |
| **Schema** | The fields and types a table promises | `batch` is text and `passed` is an integer count. |
| **Invariant** | A property that must survive a particular operation | Adding inspector names keeps each completed inspection exactly once. |
| **Regression test** | A case retained to detect the return of a defect | A test checks that an inspection with no inspector name stays in the report. |
| **Reproducibility** | The ability to repeat a result using recorded inputs, code and settings | A fresh process produces the same rows in the same order. |

### Python and pandas syntax

| Expression | What to inspect |
|---|---|
| `assert actual == expected` | One Boolean answer about a count, a name or a list. |
| `with pytest.raises(ValueError):` | The call inside the block must reject this input with the specified exception. |
| `list(df.columns)` | Column labels in order, even for a frame with zero rows. |
| `df.reset_index(drop=True)` | Assign row labels starting at zero in the current order. Discard the old labels. |
| `mask.any()` | Whether at least one value in the Boolean mask is true. |
| `mask.sum()` | The number of true entries in a Boolean mask with no missing values. |
| `observed.issubset(allowed)` | Check whether every member of one set also occurs in the other. |
| `s.where(known, "Review")` | Keep each value whose flag is true. Substitute `"Review"` where the flag is false. The row labels stay in place. |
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

A parcel inspection report lists one status per parcel, `pass`, `fail`
or `pending`. The pass fraction is the number of passes divided by the
number of **completed inspections**.
The report returns `None` when no inspection has finished. A pending parcel
can still pass or fail, so it belongs outside both counts until then.

A developer mistakenly divides by the total number of rows. Build a
test that would distinguish the two calculations.

1. **Write the rule in terms of the records.** A pass contributes to
   both counts. A failure contributes only to the completed count.
   A pending parcel contributes to neither.
2. **Choose an input on which the mistake matters.** Include a pending
   parcel to change the denominator. Include a pass so that dividing
   by a different number changes the answer.
3. **Write the expected value by hand.** With one pass and one pending
   parcel, the only finished inspection passed. Expect `1.0`.
4. **Check that the test can fail.** Temporarily use the wrong
   denominator. A useful test of this rule must detect the change.

Compare these candidate inputs before writing the assertion.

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

Read the Boolean mask in two ways. When you **count**, `.sum()` adds
one for each `True` and zero for each `False`. When you **decide**
whether division is safe, `.any()` asks if there is at least one `True`.
Python checks the condition in `a if condition else b` first and
evaluates only the selected expression.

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

Try step 4 with `["pass", "pending"]` on line 3. Replace the final
line with these two lines.

```python
fraction = passed / completed.sum() if completed.any() else None
assert fraction == 1.0
```

The assertion passes. Change only the divisor to `len(status)`.
The fraction falls to `0.5`, so Python raises `AssertionError`.
Restore the correct divisor and rerun with the same input.

### Turn a rule into a named test

The parcel report distinguishes no results from a pass fraction of
zero. A sensor has a similar rule. Return its most recent reading,
including zero, or `None` for an empty sequence. A test with a final
zero checks whether the function confuses those two outcomes.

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

The double colon selects one test in the file. If a starter test
calls `pytest.skip(...)`, pytest stops that test and marks it
skipped. Replace the skip call with the test you want to run.
An assertion written below an unconditional skip never runs.

The restored function passes. To see pytest's failure report, repeat
the change to `if values and values[-1]`. Pytest now shows that the
function returned `None` where the test expected `0`. Restore the list
check and rerun the test. Run the rest of the suite as well to check
that the empty list still gives `None`.

[pytest · Assertions and failure reports](https://docs.pytest.org/en/8.4.x/how-to/assert.html)

<p class="l01-practice"><strong>Try P27.1</strong> · In <code>practice/lesson27.md</code>, design a small receipt that exposes a repeated donation.</p>

## Choose what to compare

### Check the rows behind a total

Return to the parcel inspections. Batch F has one pass and batch G
has two. The report must list F before G. Compare a test of the total
with a test of the entire table when the report reverses the rows
and assigns a fresh index.

| Operation | Index labels | Batch order | Counts |
|---|---|---|---|
| Start with `expected` | `[0, 1]` | F, G | 1, 2 |
| Reverse positions with `.iloc[::-1]` | `[1, 0]` | G, F | 2, 1 |
| Assign labels with `.reset_index(drop=True)` | `[0, 1]` | G, F | 2, 1 |

The slice steps backward by one row at a time. Resetting the index
then changes only the labels. Omitting `drop=True` also moves the
old labels into a new column named `index` in this example.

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

`assert` needs one truth value. With matching labels, comparing two
DataFrames with `==` produces a table of answers, one per cell. Asking
Python to treat that table as one decision raises an error.
`actual.equals(expected)` gives one Boolean. To locate a mismatch,
call `pd.testing.assert_frame_equal` directly. It raises an assertion
error on a mismatch and returns `None` on success, so putting `assert`
in front of it would fail even on matching frames.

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

Append the table check to the original version of experiment B.
The error identifies the first mismatched column. Here is the
relevant part of the report in pandas 2.2.3.

```text
DataFrame.iloc[:, 0] (column name="batch") values are different (100.0 %)
[index]: [0, 1]
[left]:  [G, F]
[right]: [F, G]
```

Read `left` as the first argument, `actual`, and `right` as the second,
`expected`. Both rows differ in the `batch` column. At index 0 the
report lists G where the expected frame lists F. A matching row index
alone would miss this error.

Now use `actual = expected.copy()` and set `actual["passed"] = [1.0, 2.0]`.
The values are equal but the new count column contains floats.
`actual.equals(expected)` gives `False`. The table check above succeeds
because it allows different column types. Removing `check_dtype=False`
restores the type check and exposes the difference. Keep the default
when the caller requires integer counts.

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

A decimal like `0.1` repeats when written in binary, much as one third
repeats in decimal. Python stores a nearby value in a `float`. The
rounding in a sum can differ slightly from the rounding in the value
you compare it with. `math.isclose` checks whether the difference lies
within an allowed tolerance.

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

<p class="l01-practice"><strong>Try P27.2</strong> · In <code>practice/lesson27.md</code>, check a receipt total against the signed amounts in cents.</p>

## Locate the first incorrect intermediate result

### Follow an identifier through the pipeline

A report says every inspected parcel passed. The source shows that
parcel 4 passed, parcel 8 failed and parcel 9 is pending. A second
table lists the responsible inspector, called the `owner` in the data.
Trace the parcel IDs through each stage before editing the fraction
calculation.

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
clear policy. When the keys violate the declared relationship,
pandas raises `MergeError`. The name `pd.errors.MergeError` identifies
that exception class inside the pandas `errors` module. In a scratch
file called `test_inspectors.py`, try the following example.

The tests expect two kinds of success. In the first, the function
returns a table you can inspect. In the second, `with pytest.raises(...)`
asks pytest to watch the indented call for a specific exception.
Returning a table from that call would fail the test.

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

<p class="l01-practice"><strong>Try P27.3</strong> · In <code>practice/lesson27.md</code>, repair the receipt calculation and rerun the failing case.</p>

## Evaluate the evidence

### Choose what a check should preserve

A sorter records a parcel destination. The only known destinations
are `"East"` and `"West"`. A monitor needs to do three different things
with an unfamiliar value. It can flag a whole batch, extract the
records for known destinations or keep every ID visible while
marking unfamiliar values for review.

```python
import pandas as pd

dest = pd.Series(["East", "Depot", "East"], index=[7, 3, 5])
allowed = {"East", "West"}
known = dest.isin(allowed)
print(set(dest).issubset(allowed))
print(dest.loc[known].to_dict())
print(dest.where(known, "Review").to_dict())
```

| ID | Original | `known` | `.loc[known]` | `.where(known, "Review")` |
|---:|---|---|---|---|
| 7 | East | True | East | East |
| 3 | Depot | False | Row omitted | Review |
| 5 | East | True | East | East |

The first print gives `False`. The call `set(dest)` collects the
distinct destinations, including `"Depot"`, which is absent from `allowed`.
That single Boolean cannot tell you which row failed. The next two
prints use the same mask. Selection drops ID 3. Replacement keeps
the ID and changes only its destination in the returned Series.
The original `dest` still contains `"Depot"`.

Change `"Depot"` to `"East"`. The subset check now gives `True`,
even though no parcel goes west. Both printed dictionaries contain all three
IDs. An empty set is also a subset of `allowed`, so a requirement
for at least one parcel needs its own check.

[pandas · Conditional replacement with Series.where](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.where.html)

### Find gaps in a test suite

| Potential failure | A useful change to a small input | Evidence to check |
|---|---|---|
| Required field absent | Remove the ID column | Check the specified error before processing. |
| Unexpected category | Add an unrecognized status | Check the rejection or separate count. |
| Malformed record | Use text in a numeric field | Verify which ID was rejected and why. |
| Duplicate key | Give one parcel two owners | Check the specified error or documented resolution. |
| Reordered rows | Pass two rows in reverse ID order with nonconsecutive index labels | Check the order and the ID attached to each result. |
| Input changed in place | Save a separate copy before the call | Compare the input with that copy afterward. |

A **unit test** exercises one function with a known fixture. An
**integration test** passes a real result across a boundary, such as
reading a CSV, attaching names and writing the resulting report.
A correct function can still be called with the wrong columns.

### Reproduce the report from saved inputs

Parcel 8 failed inspection. Its inspector is missing from the lookup
table. Can you still find the failed inspection in the saved report?

<!-- sample: lesson27_parcels.csv -->

<!-- sample: lesson27_inspectors.csv -->

Run this cell directly in {ref}`Live Code <browser-live>`. For VS Code,
download both inputs into a fresh folder and run the script there.
Each pass rereads both files, writes `lesson27_report.csv` and reopens
it. Predict which IDs you will see on each pass.

```{code-cell} python
import pandas as pd

target = "lesson27_report.csv"
for run in (1, 2):
    parcels = pd.read_csv("lesson27_parcels.csv")
    owners = pd.read_csv("lesson27_inspectors.csv")
    done = parcels.loc[parcels["state"].isin(["pass", "fail"])]
    report = done.merge(owners, on="id", how="left", validate="many_to_one")
    report.to_csv(target, index=False)

    saved = pd.read_csv(target)
    print("Run", run, "saved IDs", saved["id"].tolist())
    with open(target) as source:
        print(source.read(), end="")
```

**Expected `lesson27_report.csv` after each pass**

```text
id,state,owner
4,pass,Jo
8,fail,
```

Both passes print `[4, 8]`. Check the header and both outcomes too.
The comma after `fail` leaves the owner field empty. With `how="inner"`,
both passes print `[4]`. A repeatable result can still be wrong.

Restore `how="left"`. To reproduce a growing report, add
`mode="a" if run == 2 else "w", header=(run == 1)` to `to_csv`.
The first pass starts a new file. The second appends both records to it.
Look at the IDs read from disk, even if `report` still has two rows.

| First run | Second run | Diagnosis |
|---|---|---|
| `[4, 8]` | `[4, 8]` | The IDs agree with both the source and the previous run. Check the outcomes next. |
| `[4]` | `[4]` | The result repeats but loses a failure. Inspect the join. |
| `[4, 8]` | `[4, 8, 4, 8]` | The file grew. If the second table still has two rows just before writing, check for append mode. |

Record the input version, code revision, library versions and settings
that produced the result. Comparing runs checks repeatability.
Comparing each run with the hand count checks the calculation.

### A failure should distinguish two explanations

A report total is 60 when you expected 40. Two identical 20-unit
rows might represent one duplicated event or two different events.
Check the event IDs. With three distinct IDs, a test that removes
repeated amounts would reject a legitimate total of 60. With one
repeated ID, the same three amounts can represent only two events
under a one-row-per-event rule. A useful failure tells you whether
identity was lost before the total was calculated.

## Assignments and submission

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson27.md` and `practice/lesson27.py` | `python check.py --practice 27` |
| Tests | `test_lesson27.py` | `python -m pytest -q test_lesson27.py` |
| Homework | `lesson27.md` and `lesson27.py` | `python check.py --lesson 27` |
| Full homework | All graded lessons | `python check.py` |

**HW6 is due before Lesson 28.** Keep the local HW6 practice folder
for the [PA3 studio and review](lesson28.ipynb).
