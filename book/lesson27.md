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

# Lesson 27 · Testing and debugging analytical software

:::{admonition} Lesson objectives
:class: learning-objectives

1. Identify failure modes in data software involving schema, missing data, malformed records, duplicates, and unexpected categories.
2. Write tests for data transformations and validation logic.
3. Construct small test datasets that isolate specific behaviors.
4. Diagnose data-pipeline failures by inspecting intermediate states.
5. Evaluate whether a pipeline is sufficiently reproducible and trustworthy.
:::

## Vocabulary and testing syntax

| Term | Meaning | Example |
|---|---|---|
| **Contract** | What a function requires and promises | On a list of numbers, return the last entry or `None` if the list is empty. |
| **Fixture** | Known data or setup that a test can reuse | A two-row table with IDs 8 and 3 |
| **Boundary case** | An input at the point where a decision changes | Exactly 6 when the rule says “at least 6” |
| **Stale value** | An old result that remains after an input changes | The title still says A after a user selects B. |
| **Assertion** | A condition the test requires to be true | The output list must equal `[3, 8]`. |
| **Test oracle** | Independent evidence for the expected answer | Add 2 and 5 by hand before testing a total. |
| **Counterexample** | A valid input that disproves a claim | `[5, 0]` exposes a function that treats the last zero as missing. |
| **Schema** | The fields and types a table promises | `id` is text and `value` is an integer. |
| **Invariant** | A property that must survive a particular operation | Sorting keeps each ID paired with its value. |
| **Intermediate result** | Data passed from one step to the next | The positive values selected before calculating their mean |
| **Regression test** | A case saved to catch a defect if it returns | Test that a final zero still survives the next revision. |
| **Reproducibility** | The ability to repeat a result using recorded inputs, code and settings | A fresh process produces the same rows in the same order. |

### Keywords, functions and methods

`assert` and `with` are Python keywords. A **test** runs code on a known
input and checks what happened. Write the expected answer before you
call the function. Then compare the result with that answer.

| Expression | How to read it |
|---|---|
| `assert actual == expected` | For two numbers or lists, continue if they match. Otherwise raise `AssertionError`. |
| `with pytest.raises(ValueError):` | The indented call must raise the specified exception or a subclass. |
| `sorted(values)` | Return a new list in order. It contains only the values you supplied. |
| `len(labels)` | Count the entries, including repeated labels. |
| `zip(labels, values)` | Pair entries by position. By default the shorter sequence determines when to stop. |
| `observed.issubset(allowed)` | Check whether every member of one set also occurs in the other. |

Read `df` as a DataFrame, `s` as a Series and `mask` as a Series of
Boolean decisions. The last two rows compare entire DataFrames.

| Expression | What to inspect |
|---|---|
| `df.sort_values("id")` | Return a table ordered by ID, moving each entire row together. |
| `list(df.columns)` | Column labels in order, even for a frame with zero rows. |
| `df.reset_index(drop=True)` | Replace the old row labels with numbers starting at zero in the current order. |
| `s.isin(["A", "B"])` | Mark each value that appears in the list. |
| `mask.any()` | Whether at least one value in the Boolean mask is true. |
| `mask.sum()` | The number of true entries in a Boolean mask with no missing values. |
| `s.where(mask, "Review")` | Keep a value where its flag is true and put `"Review"` where the flag is false. |
| `actual.equals(expected)` | One Boolean answer about the two frames, including their column types. |
| `pd.testing.assert_frame_equal(actual, expected)` | Raise an assertion with a diagnostic when the tables differ. |

**Read one test.** Suppose a function must return the positive numbers
in their original order. In `[3, 0, -1, 2]`, only 3 and 2 exceed zero.
The input includes zero because `>` and `>=` disagree there.

```{code-cell} python
def positive(values):
    return [value for value in values if value > 0]

expected = [3, 2]
actual = positive([3, 0, -1, 2])
print(actual)
assert actual == expected
```

Expected output

```text
[3, 2]
```

The print shows the return value. A passing assertion produces no
output. Change `> 0` to `>= 0`. The print now shows `[3, 0, 2]` and
the assertion raises `AssertionError`. Restore `> 0`. If you also
remove zero from the input, both versions pass this test. The choice
of input determines which defects you can see.

(setup-27)=
## Check pytest

Open the HW6 folder in VS Code. Use the same course environment you
used for pandas. Keep the practice file `practice/lesson27.py` separate
from the graded file `lesson27.py` in the HW6 root.

Run `python -m pytest --version` in the HW6 terminal. If pytest is missing
from this environment, run `python -m pip install pytest==8.4.2` before
running `test_lesson27.py`.

For a reminder about discovering a test, reading a failed assertion and
protecting a repair, revisit {ref}`Lesson 15 <l15-review-tests>`.

**In class**, review a proposed report, test the terminal display,
then {ref}`trace a missing inspection <l27-follow-an-identifier-through-the-pipeline>`.
For all three, make a prediction from the source records and find
the first place the program disagrees. Then
{ref}`apply those checks to the travel desk in VS Code <l27-practice>`.
Use the intervening examples when you need to choose or debug a test.

(l27-review-supplied-code)=
## Judge a proposed solution before you trust it

A passing test establishes only the behavior it checks on the inputs
it uses. For a proposed solution from a colleague or an AI assistant,
first find a case where the stated requirement and a plausible mistake
predict different results. One counterexample is enough to reject the
proposal. You can do this review on paper.

In a simulated Air Force airlift exercise, cadets are packing sensor
kits for a field team. Each parcel holds one kit. A **lot** is a group
of parcels stored together. The team needs three kits from the same
lot that have passed inspection. Which lot can supply them?

| Source row | `lot` | `passed` |
|---:|---|---:|
| 0 | B | 1 |
| 1 | A | 4 |

**Requirement.** Each lot code occurs once. Return the lots in
alphabetical order, keeping each count with its lot. Leave the source
table unchanged.

**Claim.** “I sorted both columns. The total is right, so the report
is right.” Check whether the proposed report would send the team
to the correct lot.

### Predict from the requirement

With B holding one inspected kit that passed and A holding four,
only A can fill the request for three. Write the expected rows before
reading the code. A goes first and takes its four passes with it.
B still owns one. Think of each row as a card with a code on the front
and a count on the back. Moving the whole card protects that pair.

Read `sorted(rows["lot"])` as “take the lot column and return a new
ordered list.” The resulting list no longer has the original index.
Here `pd.DataFrame` builds a new row from the values at position zero in
each list, then from position one. The call `to_dict("records")`
returns a list of row dictionaries in display order, omitting the index.
Predict the dictionary in position zero.

```{code-cell} python
import pandas as pd

def proposed_report(rows):
    lots = sorted(rows["lot"])
    counts = sorted(rows["passed"])
    return pd.DataFrame({"lot": lots, "passed": counts})

source = pd.DataFrame({"lot": ["B", "A"], "passed": [1, 4]})
report = proposed_report(source)
print(report["passed"].sum() == source["passed"].sum())
print(report.to_dict("records"))
```

Expected output

```text
True
[{'lot': 'A', 'passed': 1}, {'lot': 'B', 'passed': 4}]
```

If Live Code shows a PyArrow warning on the first pandas import,
look below it for the printed result.

The first line checks 1 + 4 against 1 + 4. The second line sends the
team to **B**, where only one kit passed. Sorting the codes gives
`["A", "B"]`. Sorting the counts gives `[1, 4]`. Building rows from the
two lists pairs A with the first count, even though A came from the
second row. Track A across the three tables.

<figure id="df-judge" class="df-trace" aria-label="Does lot A still own four passes?">
<figcaption>Does lot A still own four passes?</figcaption>
<div class="df-line">
<div class="df-step"><strong>Input</strong>
<table aria-label="Input"><thead><tr><th scope="col">Lot</th><th scope="col">Passed</th></tr></thead>
<tbody><tr class="df-other"><th scope="row">B</th><td>1</td></tr><tr class="df-match"><th scope="row">A</th><td>4</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">→</span>
<div class="df-step"><strong>Separate sorts</strong>
<table aria-label="Separate sorts"><thead><tr><th scope="col">Lot</th><th scope="col">Passed</th></tr></thead>
<tbody><tr class="df-alert"><th scope="row">A</th><td>1</td></tr><tr class="df-alert"><th scope="row">B</th><td>4</td></tr></tbody></table></div>
<span class="df-arrow" aria-hidden="true">≠</span>
<div class="df-step"><strong>Required rows</strong>
<table aria-label="Required rows"><thead><tr><th scope="col">Lot</th><th scope="col">Passed</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">A</th><td>4</td></tr><tr class="df-other"><th scope="row">B</th><td>1</td></tr></tbody></table></div>
</div>
<div class="df-lesson">Check A and B separately. Each table totals 5. Only the last table has both the required order and the original pairs.</div>
</figure>

### Separate a defect from a weak test

**Verdict · Reject this implementation.** The code sorts the measurements
independently of the lot codes. The total is 5 in either order. The
check measures the total correctly, yet it cannot establish which lot
owns each count. Two rows are enough to disprove the claim. A one-row
table could never reveal this swap.

Change only `[1, 4]` to `[4, 1]` in the source. Now A really has one
pass, so both the total and the displayed pairs are correct by chance.
If this had been the only example, the evidence would be insufficient
to accept the function.

| Evidence | Judgment | Next move |
|---|---|---|
| A required pair is wrong on a valid input. | Reject the code for this contract. | Save the input and expected pairs as a regression test. |
| Only a total was checked. | The test leaves an important question open. | Check the lot attached to each count. |
| A lot can repeat, but the requester has said nothing about duplicates. | The new input falls outside the stated contract. | Ask whether to combine, retain or reject repeated lots before choosing an expected answer. |

### Repair the cause and test the claim

The pandas method [`sort_values`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.sort_values.html)
uses a column to decide the order of **whole rows**. By default it
returns a new DataFrame. The original index labels travel with their
rows. The requester cares about the order and the pairs, so compare a
list of records. Check the unchanged input separately, including its
index. `source.copy()` saves that input before the call.

```{code-cell} python
import pandas as pd

def lot_report(rows):
    return rows.sort_values("lot")

source = pd.DataFrame({"lot": ["B", "A"], "passed": [1, 4]})
before = source.copy()
expected = [{"lot": "A", "passed": 4}, {"lot": "B", "passed": 1}]
report = lot_report(source)
assert report.to_dict("records") == expected
assert source.equals(before)
print(report.index.tolist(), report["passed"].tolist())
```

Expected output

```text
[1, 0] [4, 1]
```

Row 1 moved to the front with A's count of four. The expected pairs came from the requirement, independently of
the sorting code. To check the test itself, replace the body of
`lot_report` with the three lines from `proposed_report`. The first
assertion should now fail. Restore the repair and rerun the test.

**Why accept this repair for the stated inputs?** Sorting reorders
complete rows by the unique lot code. Every input row contributes
exactly one unchanged pair. The method returns a new table, and the
function never writes to its argument. This reasoning explains why
the repair should work beyond the specific test. A useful review states
both the evidence and its limit. For example, this review says nothing
about how to reconcile two entries for the same lot.

## The bars change, but the title stays behind

A **stale value** can appear when a control changes and only part of
the display refreshes. The six members of the field team have
collected their kits from lot A. Now they need a gate with space
for everyone to wait together. Each bar on
the terminal display represents one gate. Its height gives the number
of available seats in that waiting area.

| Terminal | Gate | Available seats |
|---|---|---:|
| East | E1 | 4 |
| East | E2 | 7 |
| West | W1 | 6 |

Select East and you see two bars totaling 11 seats. Switch to West
and you see a single bar for W1 with six seats. The title still says
**East**. A test of the total alone would pass. The team could still
walk to the wrong terminal.

### Make the defect repeatable

In {ref}`Lesson 26’s notebook <l26-read-the-supplied-notebook-callback>`,
a single change refreshed several outputs. Test those outputs after
each selection. If you select East, then West, then East again, a
check of the final title alone can miss the error in the middle.

Each tuple in this fixture records a selection, the visible gate labels
and the title printed above them. On each pass through the loop, Python
unpacks the three items into `selected`, `labels` and `title`. Predict
the first disagreement between the user's request and the heading.

```{code-cell} python
events = [
    ("East", ["E1", "E2"], "East"),
    ("West", ["W1"], "East"),
    ("East", ["E1", "E2"], "East"),
]
for selected, labels, title in events:
    print(selected, len(labels), title == selected)
```

Expected output

```text
East 2 True
West 1 False
East 2 True
```

The middle line catches the stale title. The expression `title == selected`
compares `"East"` with `"West"`. Looking only at the restored East view
would miss the failure.

Try changing `"W1"` to `"E1"`. The output stays the same. The gate
count is still one and the code never reads the gate name. Even if
you fix the title to say West, the wrong gate can remain on screen.
An independent prediction for West must include both the heading
and the expected list of gate names.

**Count the disagreements.** For East, the two gates have 4 and 7
seats, so expect 2 bars totaling 11. For West, expect 1 bar totaling
6. Record three observations in the order East, West, East. Keep
the hand predictions in `expected` and the display readings in
`observed`. The row labels distinguish the two visits to East.

For two tables with the same labels in the same order, `!=` compares
each pair of cells. The result is a table of Booleans. Summing down
each column counts how many observations disagree with the prediction.
Predict which column has a nonzero count.

```{code-cell} python
import pandas as pd

requests = ["East 1", "West", "East 2"]
expected = pd.DataFrame({
    "title": ["East", "West", "East"],
    "bars": [2, 1, 2],
    "total": [11, 6, 11],
}, index=requests)
observed = pd.DataFrame({
    "title": ["East", "East", "East"],
    "bars": [2, 1, 2],
    "total": [11, 6, 11],
}, index=requests)

wrong = observed != expected
print(wrong.sum().to_dict())
```

Expected output

```text
{'title': 1, 'bars': 0, 'total': 0}
```

Only the West title differs. Its column contains `False, True, False`,
which sum to 1. A zero under `bars` means the number of bars was
correct on all three visits. It says nothing about the gate labels.

**Predict the next test report.** Edit the observations while keeping
the predictions fixed. Each change carries forward. The exercise
runs separately from Live Code.

<div id="terminal-checks" class="predict-change" data-context="Terminal" role="group" aria-label="Predict the number of incorrect terminal display readings">
<div class="predict-source">
<strong data-question>Which column’s error count changes?</strong>
<table data-inputs aria-label="Observed terminal displays">
<thead><tr><th scope="col">Visit</th><th scope="col">title</th><th scope="col">bars</th><th scope="col">total</th></tr></thead>
<tbody>
<tr><th scope="row">East 1</th><td>East</td><td>2</td><td>11</td></tr>
<tr><th scope="row">West</th><td>East</td><td>1</td><td>6</td></tr>
<tr><th scope="row">East 2</th><td>East</td><td>2</td><td>11</td></tr>
</tbody>
</table>
<table data-measures aria-label="Initial error counts across all three visits">
<thead><tr><th scope="col">Field</th><th scope="col">Errors across visits</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>title</code></th><td><code>wrong["title"].sum()</code></td><td>1</td></tr>
<tr><th scope="row"><code>bars</code></th><td><code>wrong["bars"].sum()</code></td><td>0</td></tr>
<tr><th scope="row"><code>total</code></th><td><code>wrong["total"].sum()</code></td><td>0</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="West" data-column="title" data-value="West" data-after="0 0 0">
<strong>Fix the West heading. Change East to West.</strong>
<span>All three headings now match the requests, so title errors fall from 1 to 0. The West display still shows one bar and six seats.</span>
</li>
<li data-row="West" data-column="bars" data-value="2" data-after="0 1 0">
<strong>The West display now shows two bars instead of one.</strong>
<span>West has only one gate. The extra bar raises bar count errors from 0 to 1. The displayed total still agrees with the six seats at W1.</span>
</li>
<li data-row="West" data-column="total" data-value="11" data-after="0 1 1">
<strong>On the West visit, replace 6 seats with the East total of 11.</strong>
<span>The West total now differs from 6, raising total errors from 0 to 1. West still has an extra bar, so that error count stays at 1.</span>
</li>
<li data-row="East 2" data-column="total" data-value="6" data-after="0 1 2">
<strong>On the return to East, show 6 seats instead of 11.</strong>
<span>West and the second East visit now have wrong totals. Adding the two true flags raises total errors from 1 to 2. East still shows the required two bars.</span>
</li>
</ol>
</div>
</div>

**Check it in pandas.** In `observed`, change the middle title to
`"West"` and run again. All three counts should be zero. Now change
only the middle bar count to 2. The report should show one error in
`bars`. Add `print(wrong.loc["West"].to_dict())` to locate it.
The result is `{'title': False, 'bars': True, 'total': False}`.
Changing the prediction to 2 as well would hide the extra bar.

(l27-boundary)=
### Choose a case where two rules disagree

A **boundary test** puts an input exactly where the decision changes.
For a group of six, compare the rules `seats >= 6` and `seats > 6`.
A developer tried five seats and seven seats. Predict whether either
test can catch a mistake in the comparison.

| Available seats | Enough for six | More than six |
|---:|---|---|
| 5 | No | No |
| 6 | Yes | No |
| 7 | Yes | Yes |

Only the middle row distinguishes the rules. If the gate has exactly
six seats, everyone can sit down. Keep the two neighboring cases too.
They check that a smaller gate is excluded and a larger gate still appears.

(l27-review-tests)=
## Find data that exposes a mistake

### Start with a calculation you can verify by hand

An incorrect formula can pass a test by coincidence. On a new load
of sensor kits, the airlift team needs the **pass fraction** among
parcels whose inspection is complete. Divide the number of passes by
the number of completed inspections. Return `None` when no inspection
has finished. This log has one inspection state per parcel.

| Parcel ID | State | Counts as completed | Counts as a pass |
|---:|---|---:|---:|
| 4 | pass | 1 | 1 |
| 8 | fail | 1 | 0 |
| 9 | pending | 0 | 0 |

One of two completed inspections passed. Parcel 9 can still pass or
fail, so it contributes to neither count yet.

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

Expected output

```text
all rows 2 completed 2
fraction 0.5
```

The first run uses the states of parcels 4 and 8. One of the two
completed inspections passed. Line 4 uses `.isin` to mark each completed
inspection. With `"fail"` changed to `"pending"`, the mask becomes
`[True, False]`. Line 5 counts one pass, and line 6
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

The assertion passes silently because the one completed inspection
passed. Change only the divisor to `len(status)`.
The fraction falls to `0.5`, so Python raises `AssertionError`.
Restore the correct divisor and rerun with the same input.

### Turn a rule into a named test

A pass fraction of zero means inspections finished and none passed.
An empty inspection log means the fraction is unknown. The team needs
the same distinction when checking the sensor inside parcel 4. Given
its sequence of readings, return the latest one, including zero, or
`None` for an empty sequence. A final zero tests whether the function
confuses these two outcomes.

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

The restored function gives a summary of `1 passed`. If you see
`1 skipped`, the test has supplied no evidence about the function.
To see pytest's failure report, repeat
the change to `if values and values[-1]`. Pytest now shows that the
function returned `None` where the test expected `0`. Restore the list
check and rerun the test. Run the rest of the suite as well to check
that the empty list still gives `None`.

[pytest · Assertions and failure reports](https://docs.pytest.org/en/8.4.x/how-to/assert.html)

## Choose what to compare

(l27-shape)=
### Check one boundary at a time

Recall the East terminal display. The title, bar count and total
could all pass our earlier tests even if two heights were swapped.
Gate E1 has four seats and E2 has seven. What evidence would catch
the swap?

Recall {ref}`Lesson 5’s pairing check <l05-detecting-missing-or-misordered-partners>`. The function
`zip` matches by position. In {ref}`Lesson 24’s figure check <l24-check-the-figure-itself>`,
the matching positions came from the horizontal and vertical coordinates
of a trace. Here the same test works with two ordinary lists.

| Gate labels | Bar heights | What `list(zip(labels, bars))` gives you |
|---|---|---|
| `["E1", "E2"]` | `[4, 7]` | `[("E1", 4), ("E2", 7)]` |
| `["E1", "E2"]` | `[4]` | `[("E1", 4)]` |
| `["E1"]` | `[4]` | `[("E1", 4)]` |
| `["E1", "E2"]` | `[7, 4]` | `[("E1", 7), ("E2", 4)]` |

In the second row, `zip` stops when it runs out of heights. In the
third, the two lengths agree but both lists are too short. Use the
number of gates you expected to see as an independent check. In the
last row both lengths and the total of 11 are correct. Only checking
which height belongs to which gate reveals the swap.

### Check the rows behind a total

Use the **original lot report** to check the same problem in a table.
Lot A had four kits that passed inspection and B had one. The team
asked for the lots in alphabetical order. A correct test must detect
both a change in order and a change in which lot owns each count.

Read `.iloc[::-1]` in two parts. {ref}`Lesson 17’s position selector <l17-read-row-and-column-selectors-from-left-to-right>`
`.iloc` reads the row positions. In the slice `[::-1]`, the step
of `-1` walks through those positions backward. The old row labels
travel with the rows until `reset_index` replaces them.

| Operation | Index labels | Lot order | Counts |
|---|---|---|---|
| Start with `expected` | `[0, 1]` | A, B | 4, 1 |
| Reverse positions with `.iloc[::-1]` | `[1, 0]` | B, A | 1, 4 |
| Assign labels with `.reset_index(drop=True)` | `[0, 1]` | B, A | 1, 4 |

The slice steps backward by one row at a time. Resetting the index
then changes only the labels. Omitting `drop=True` also moves the
old labels into a new column named `index` in this example.

:::{admonition} Browser experiment B · Compare the evidence
:class: experiment

Predict the two Boolean values. Remove `.iloc[::-1]` and rerun.
Then keep the lot labels in order but swap the two counts instead.
:::

```{code-cell} python
import pandas as pd

expected = pd.DataFrame({"lot": ["A", "B"], "passed": [4, 1]})
actual = expected.iloc[::-1].reset_index(drop=True)
print(actual["passed"].sum() == expected["passed"].sum())
print(actual.equals(expected))
```

Expected output

```text
True
False
```

| Version | Actual rows | Sum matches | Frame matches |
|---|---|---|---|
| Reversed | B 1, A 4 | Yes | No |
| Restored | A 4, B 1 | Yes | Yes |
| Swapped counts | A 1, B 4 | Yes | No |

For the third version, set `actual = expected.copy()` and assign
`actual["passed"] = [1, 4]`. Keep `expected` separate. A second name for
the same frame would let your edit change the expected answer too.

All three versions total 5. Only the restored version has the expected
lot order and the right count beside each label. Derive those counts
from the original observations. If the same faulty function creates the
expected table and the actual table, both can contain the same mistake.

### Inspect a failure field by field

In the Python shell, try `help(pd.testing.assert_frame_equal)` after
`import pandas as pd`. Find `check_dtype`, `check_like` and `check_exact`.
`check_dtype` controls whether column types must match. `check_like=True`
permits a different row or column order as long as each label stays with
its data. `check_exact` controls exact numeric comparison. Choose settings
from the result the caller needs. If a report promises ranked rows, a test
must check that order.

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
    "lot", "passed"
]
```

For the reversed table in experiment B, this passes silently. The
columns are still `["lot", "passed"]`. An extra column would fail
the test.
:::
:::{grid-item-card} A table check
:class-card: comparison-card

```python
pd.testing.assert_frame_equal(
    actual, expected,
    check_dtype=False
)
```

For the same reversed table, this raises `AssertionError` because B
comes first. An integer count and the same value stored as a float
can compare equal.
:::
::::

Append the table check to the original version of experiment B.
The error identifies the first mismatched column. Here is the
relevant part of the report in pandas 2.2.3.

```text
DataFrame.iloc[:, 0] (column name="lot") values are different (100.0 %)
[index]: [0, 1]
[left]:  [B, A]
[right]: [A, B]
```

Read `left` as the first argument, `actual`, and `right` as the second,
`expected`. Both rows differ in the `lot` column. At index 0 the
report lists B where the expected frame lists A. A matching row index
alone would miss this error.

Now use `actual = expected.copy()` and set `actual["passed"] = [4.0, 1.0]`.
The values are equal but the new count column contains floats.
`actual.equals(expected)` gives `False`. The table check above succeeds
because it allows different column types. Removing `check_dtype=False`
restores the type check and exposes the difference. Keep the default
when the caller requires integer counts.

[pandas · Comparing DataFrames in tests](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.testing.assert_frame_equal.html)

### Keep the schema when no rows remain

Suppose the next shift has no lots to report. The caller still needs
to select `empty["passed"]` to check the counts. Preserve the columns
`lot` and `passed` even when there are no rows.

```{code-cell} python
import pandas as pd

empty = pd.DataFrame(columns=["lot", "passed"])
assert empty.empty
assert list(empty.columns) == ["lot", "passed"]
print(empty.shape)
```

Expected output

```text
(0, 2)
```

The pair on line 6 gives the row count first and the column count
second. An empty Series is still available under the name `passed`.

Change line 3 to `empty = pd.DataFrame()`. Line 4 still passes. A frame
with zero rows and zero columns is also empty. The assertion on line 5
catches the missing fields before a caller encounters a `KeyError`.

Now try `empty = pd.DataFrame({"lot": ["A"], "passed": [None]})`.
The shape is `(1, 2)`. Line 4 fails because lot A has a row.
`empty["passed"].isna()` identifies the missing count. A row with a
missing count differs from an absent lot and from a lot with zero
passing kits.

### Decide how close is close enough

The kit count must agree exactly with the inspection log. What about
the time spent testing each sensor? A scanner records two steps
lasting 0.1 and 0.2 seconds. A separate timer reports 0.3 seconds
for the whole test. Predict whether strict equality will work here.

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

Use exact comparisons for parcel IDs and kit counts. A missing kit
would matter even in a shipment of thousands.

[Python · `math.isclose`](https://docs.python.org/3.11/library/math.html#math.isclose)

## Locate the first incorrect intermediate result

(l27-follow-an-identifier-through-the-pipeline)=
### Follow an identifier through the pipeline

The report for parcels 4, 8 and 9 claims that every inspected parcel
passed. The inspection log has a row for each parcel. A separate roster gives
the responsible inspector, called the `owner` in the data. The team
wants every completed inspection listed even when the roster lacks a name.

| Inspection log · `id` | `state` |
|---:|---|
| 4 | pass |
| 8 | fail |
| 9 | pending |

| Inspector roster · `id` | `owner` |
|---:|---|
| 4 | Jo |

Parcel 8 is the only failure. If that parcel disappears, the pass
fraction rises from 1/2 to 1/1. Track its ID from one operation to
the next. The first difference from the hand prediction tells you
which operation to investigate.

| Stage | Expected records or counts | What to inspect |
|---|---|---|
| Read | Three parcels | ID values, column names, missing markers |
| Select completed inspections | Parcel 4 and parcel 8 | Status spelling and the mask |
| Attach inspector names | The same two IDs, once each | Missing and repeated lookup keys |
| Count outcomes | One pass and one failure | Numerator and denominator |

:::{admonition} Browser experiment C · Track a vanished record
:class: experiment

An inner join keeps only matching pairs. A left join also keeps each
unmatched row from the left table. Predict the list printed at each
step. Change the join to retain every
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

Expected output

```text
[4, 8, 9]
[4, 8]
[4]
```

| Object | Original IDs | With `how="left"` |
|---|---|---|
| `d` | `[4, 8, 9]` | `[4, 8, 9]` |
| `done` | `[4, 8]` | `[4, 8]` |
| `linked` | `[4]` | `[4, 8]` |

The failure survives line 5. Line 6 discards it because the inspector
table has no row for ID 8. The original report divides one pass by one
completed inspection. The left join preserves the evidence needed for
one pass out of two. The extra print with `how="left"` shows both rows.

```text
   id state owner
0   4  pass    Jo
1   8  fail   NaN
```

The missing `owner` for parcel 8 appears as `NaN`. The team can flag
that missing name while retaining the failed inspection.

Try changing `"pending"` in the **input** to `"unknown"`. The filter on
line 5 now counts parcel 9 as completed. Experiment A used an explicit
set of completed states. To implement that rule, select rows with
`d["state"].isin(["pass", "fail"])`. The selection now contains only
IDs 4 and 8. Flag `"unknown"` separately for investigation. A test of the
selected IDs would catch the extra row even if a later join dropped it.

(l27-repair)=
### Repair the first incorrect result

In experiment C the input and the selection both include parcel 8.
The join loses it. Changing the formula for the pass fraction would
leave the missing parcel unexplained. Repair the first step that
violates its contract, then replay the original input.

(l27-protect-the-repair)=
### Protect the repair

A join can lose a parcel even if the filter is correct. In
{ref}`Lesson 21’s join comparison <l21-four-joins-on-the-same-inputs>`, an inner join kept only
matching keys. A left join kept every left record. Either can still
repeat a record if it matches two rows on the right.

The parcel report may allow a missing inspector, but assigning two inspectors to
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

Run `python -m pytest -q test_inspectors.py`. Expect `2 passed` in
the summary. The second test passes when the join raises the requested
exception. An unexpected exception type still fails that test.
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

## Evaluate the evidence

(l27-replace)=
### Choose what a check should preserve

The same three parcels have terminal assignments in the airlift
manifest. East and West are the only recognized terminals. Parcel
8 lists Depot. Should the monitor flag the load, show only recognized
assignments or keep all three IDs and mark the one needing review?

Read the operations in terms of the evidence each can retain.

| Expression | Question answered |
|---|---|
| `set(dest).issubset(allowed)` | Does every destination belong to the allowed set? |
| `known = dest.isin(allowed)` | Which entries have recognized destinations? |
| `dest.loc[known]` | What remains if we keep only those entries? |
| `dest.where(known, "Review")` | What if we keep every ID and replace each unrecognized destination with `"Review"`? |

```python
import pandas as pd

dest = pd.Series(["East", "Depot", "East"], index=[4, 8, 9])
allowed = {"East", "West"}
known = dest.isin(allowed)
print(set(dest).issubset(allowed))
print(dest.loc[known].to_dict())
print(dest.where(known, "Review").to_dict())
```

Python output

```text
False
{4: 'East', 9: 'East'}
{4: 'East', 8: 'Review', 9: 'East'}
```

| ID | Original | `known` | `.loc[known]` | `.where(known, "Review")` |
|---:|---|---|---|---|
| 4 | East | True | East | East |
| 8 | Depot | False | Row omitted | Review |
| 9 | East | True | East | East |

The first print gives `False`. The call `set(dest)` collects the
distinct destinations, including `"Depot"`, which is absent from `allowed`.
That single Boolean cannot tell you which row failed. The next two
prints use the same mask. Selection drops ID 8. Replacement keeps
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

In {ref}`Lesson 23 <l23-replace-a-snapshot-and-append-to-a-log>`, running the same export twice
helped distinguish a replacement from an append. Here the second run
is a test. Compare the saved rows with a hand prediction after **each**
run so the first correct file cannot hide a later duplicate.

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

Expected output

```text
Run 1 saved IDs [4, 8]
id,state,owner
4,pass,Jo
8,fail,
Run 2 saved IDs [4, 8]
id,state,owner
4,pass,Jo
8,fail,
```

After each list of IDs, the next three lines show the saved CSV.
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

A scale records the mass of each parcel in kilograms. This load has
one entry per parcel, but a file transfer may repeat an entry. An ID
identifies one parcel. Each parcel contributes its mass once.

| Parcel IDs | Recorded masses (kg) | Sum of rows | Mass of distinct parcels |
|---|---|---:|---:|
| 4, 8, 9 | 20, 20, 20 | 60 kg | 60 kg |
| 4, 8, 8 | 20, 20, 20 | 60 kg | 40 kg |

Counting equal masses as duplicates would give 20 kg in both cases.
Check the IDs first. The second file repeats ID 8 with the same
mass, so only two parcels contribute. If ID 8 instead appears with
two different masses, the file alone cannot establish which one is
correct. Flag that ID and compare it with the scale record.

(l27-practice)=
## Apply the review to a flight display

Switch from the airlift exercise to the **HW6 travel desk**. An hour
now labels each bar. The scheduled count determines which hours qualify.
The affected count determines each bar’s height. Which facts could a
correct total still hide?

Read the requirement in `practice/lesson27.md`. Treat the
existing function as a proposal. Keep it unchanged until you can show
how its behavior compares with an independent prediction. Work in
`practice/lesson27.py` for the next three steps.

**Choose an input.** Revisit {ref}`the six-seat boundary <l27-boundary>`.
Find the case that will separate two plausible readings of the flight
requirement. Predict the hour labels you expect to keep.

<p class="l01-practice"><strong>Try P27.1</strong> · In <code>practice/lesson27.md</code>, build a boundary case that can distinguish two filters.</p>

Keep the predicted hours for P27.3.

**Decide what a check establishes.** Revisit {ref}`the gate pairs <l27-shape>`.
A check of the lengths can catch a missing bar. Even when it passes,
the bars could be assigned to the wrong hours.

<p class="l01-practice"><strong>Try P27.2</strong> · In <code>practice/lesson27.md</code>, check the sizes of the label and bar sequences.</p>

**Locate the first disagreement.** Compare the selected rows with your
prediction before inspecting any chart. If an hour has already disappeared,
a display change cannot bring it back. Point to the expression responsible
and explain how your example exposes the difference.

<p class="l01-practice"><strong>Try P27.3</strong> · In <code>practice/lesson27.md</code>, reproduce the filter defect, repair it and rerun the case.</p>

Before leaving practice, give a short verdict. Identify the rule, one
input that distinguishes it from a plausible mistake, the observed result
and one question your test still leaves open. Replay the original case
after the repair. Use the same reasoning when you inspect the homework
ticket, which has a different defect.

**When can the same total be correct?** Start with every hour at
one airport and a minimum of one event. A user switches from all
events to arrivals alone and the number of affected events stays at
three. That can be correct if all three affected events were arrivals.
If even one of those three was a departure, the total must fall.
Use a case in which you know which affected events should disappear.
This principle also applies when the user changes the minimum number
of scheduled events per hour.

## Assignments and submission

Open `lesson27.md` in the HW6 root. The maintenance ticket starts
with a supplied function, so you can work on it even if your Lesson 26
interface is unfinished. The input already reflects the direction choice.
The problem appears when the user changes the minimum and some bars
disappear without a change to the affected total.

1. **Reproduce the problem.** In `test_lesson27.py`, replace the skip
   with your own test. Run it before editing `lesson27.py`. Check the
   first failing assertion against a hand calculation.
2. **Repair and retest.** Trace the supplied function on that input.
   Make the correction, then run the same test again. Check the original
   request as well as the changed one.
3. **Check the panel.** Compare the totals and the plotted data separately
   against the selected rows. Read the ticket for the required return value.

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Ungraded practice | `practice/lesson27.md` and `practice/lesson27.py` | `python check.py --practice 27` |
| Tests | `test_lesson27.py` | `python -m pytest -q test_lesson27.py` |
| Check your tests in HW6 | `test_lesson27.py` | `python check.py --student-tests` |
| Homework | `lesson27.md` and `lesson27.py` | `python check.py --lesson 27` |
| Full homework | All graded lessons | `python check.py` |

In `DOCUMENTATION.md`, record the help you received for each lesson,
the correction or boundary you checked and one defect your test could
still miss. If you use Level 3 feedback on your own test plan, verify
the suggestion with a specific input.

**Submit HW6 before class at Lesson 28.** Save, commit and push
`lesson23.py` through `lesson27.py`, `test_lesson27.py` and
`DOCUMENTATION.md`. Verify the files in your assigned GitHub repository.
Keep the HW6 folder for the [ungraded studio and PA3 review](lesson28.ipynb).
