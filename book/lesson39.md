# Lesson 39 · Integrated analytical software and project studio

<div class="l01-plan">
<ol class="l01-blocks" role="list" aria-label="Course overview">
<li><span>Block 1</span> Programming foundations <small>Lessons 1–10</small></li>
<li><span>Block 2</span> Software development <small>Lessons 11–19</small></li>
<li><span>Block 3</span> Programming with data <small>Lessons 20–29</small></li>
<li><span>Block 4</span> Analytical applications <small>Lessons 30–38</small></li>
<li aria-current="step"><span>Block 5</span> Final project <small>Lessons 39–41</small></li>
</ol>
</div>

:::{admonition} Lesson objectives
:class: learning-objectives

1. Analyze an unfamiliar analytical codebase to determine its structure, dependencies, interfaces, and intended behavior.
2. Locate relevant documentation and existing code needed to complete a requested change.
3. Implement and integrate new functionality while preserving existing behavior.
4. Develop and execute tests that verify the requested change and detect regressions.
5. Document and justify design decisions, assumptions, and limitations associated with the modification.
:::

## Vocabulary for changing a teammate’s code

| Term | Meaning | Example |
|---|---|---|
| Caller | Code that asks a function to do work | A status report calls `range_margin(35, 26, 10)`. From 35 miles of range, subtracting the 26-mile trip and 10-mile reserve gives the caller `-1`. |
| Contract | Inputs a component accepts and behavior it promises | The calculation takes three whole-mile distances and returns a signed margin in miles. |
| Dependency | Something a component needs to run correctly | The report imports the calculation from `dispatch.py`. |
| Regression | Previously working behavior that breaks after a change | A measured range of zero starts appearing as missing. |
| Integration test | A check that exercises connected components | Calling the report with a known range checks the calculation and the displayed message together. |

## Trace one input from the caller to the result

Return to the range calculation from Lesson 33. A teammate has built
a status report around it. The dispatcher reads that report before
assigning a vehicle, and the report assumes a 10-mile reserve.
The team wants a warning when a range estimate is missing. Start with a record
the current program can already handle.

**Two local modules.** Open a scratch folder in VS Code for the files
below. You will test the report and its calculation together.

In an unfamiliar project, start with the run command in the README
and search the code for a displayed message. In this example, searching
for `"Meets reserve"` leads to the definition of `range_status` in
`report.py`. Its call to `range_margin` takes three arguments.

<!-- module: studio39/report.py -->

```python
from dispatch import range_margin


def range_status(remaining_mi: int, route_mi: int) -> str:
    margin = range_margin(remaining_mi, route_mi, 10)
    if margin < 0:
        return f"Short by {-margin} mi"
    return "Meets reserve"
```

Follow the import to `dispatch.py`. Its function works with the
complete route distance, including the return trip. Download `report.py`
and `dispatch.py` into the same scratch folder. Both files show the starting version.

<!-- module: studio39/dispatch.py -->

```python
def range_margin(remaining_mi: int, route_mi: int, reserve_mi: int) -> int:
    """Return miles above or below the reserve after the complete route."""
    return remaining_mi - route_mi - reserve_mi
```

Predict the message for `range_status(35, 26)` and then increase the
range estimate by one mile.

| Step | 35 miles available | 36 miles available |
|---|---|---|
| Caller passes the reserve | `range_margin(35, 26, 10)` | `range_margin(36, 26, 10)` |
| Calculation returns the margin | `35 - 26 - 10` gives `-1` | `36 - 26 - 10` gives `0` |
| Caller tests `margin < 0` | `True` | `False` |
| Dispatcher sees | `Short by 1 mi` | `Meets reserve` |

Only the report converts the negative margin into a positive shortfall
for display. Changing the calculation to return an absolute value would
turn `-1` into `1` and the report would incorrectly accept the vehicle.

## Specify the new behavior and protect the old behavior

The data reader uses `None` for an unknown range. With the original
code, `range_status(None, 26)` passes `None` into the subtraction in
`dispatch.py`. The annotation `remaining_mi: int` describes what the
function expects. Python still enters the function when the caller
passes `None`. The subtraction raises `TypeError` because Python
cannot subtract an integer from `None`.

A reported range of zero has a different meaning. The vehicle has no
estimated miles available. For a 26-mile route and a 10-mile reserve,
it falls 36 miles short. Keep that case in the tests alongside the new
warning and the original decision boundary.

Save these checks in `test_report.py` beside the two modules.

```python
from report import range_status


def test_missing_range():
    assert range_status(None, 26) == "Check range estimate"


def test_measured_zero():
    assert range_status(0, 26) == "Short by 36 mi"


def test_decision_boundary():
    assert range_status(35, 26) == "Short by 1 mi"
    assert range_status(36, 26) == "Meets reserve"
```

Run `python -m pytest -q test_report.py`. Only the missing-range test
fails on the original program. That establishes a starting point for
the change. The other two tests record behavior to preserve.

## Change the component that knows what the warning means

The report decides which message to display. Let it handle a missing
estimate before calling the numeric function. Keep `range_margin()`
available to other callers that already supply distances.

Read `int | None` as “an integer or `None`.” This **union type**
documents both accepted inputs. The caller still supplies the
argument on every call. The runtime check `remaining_mi is None`
identifies the missing value. In that case the report returns early.
A measured range of zero still reaches the calculation.

Replace `range_status()` in `report.py`, keeping its import.

```python
def range_status(remaining_mi: int | None, route_mi: int) -> str:
    if remaining_mi is None:
        return "Check range estimate"

    margin = range_margin(remaining_mi, route_mi, 10)
    if margin < 0:
        return f"Short by {-margin} mi"
    return "Meets reserve"
```

All three tests now pass. Changing the check to `if not remaining_mi:` would
send both `None` and `0` to the warning branch. The measured-zero test
would fail even though the new warning still worked.

In a larger project, run `python -m pytest -q` to check the rest of
the codebase after the focused tests pass. If a notebook also displays
this status, import `range_status` from the module, restart the
kernel and run all cells with the same examples.
A notebook that kept an earlier import can show an old result after
the module changes.

### Document the new contract

A useful handoff tells the next maintainer what changed, where the
decision belongs and which assumption remains. For this example a
README entry could read as follows.

> The report shows “Check range estimate” when the reader supplies
> `None`. A measured zero still produces a shortfall. The report
> handles the warning so the shared calculation always receives
> numbers. The reader must still supply a complete route in miles.
> Run `python -m pytest -q test_report.py` to check both cases and
> the reserve boundary.

The tests establish what the report does when it receives `None`.
A separate check with a blank field in the input file would establish
whether the reader actually supplies `None`.

## Make a reviewed change in your project

Work in the team repository. Choose an existing issue or a small user
need within the agreed scope. Work on a component written by a teammate.

1. **Recover the current behavior.** Follow the README and run the
   existing tests. Trace one known input through the caller, the
   component and the user-visible output. Confirm your interpretation
   with the original author.
2. **State the change.** Name the new result for one input and an
   existing result that must stay the same. Identify any other caller
   that depends on the same interface.
3. **Write the checks.** On a feature branch, reproduce the missing
   behavior with a test. Add or locate a passing regression test.
   Investigate any unexpected initial failure before editing the code.
4. **Integrate the change.** Update the smallest set of components that
   can satisfy the requirement. Rerun the focused tests, the full suite
   and the product with the same inputs. Check the output the user sees.
5. **Hand the change back.** Update the relevant documentation with the
   decision, evidence and remaining limitation. Follow the
   [Lesson 34 review workflow](lesson34.md). Have a teammate verify the
   change from the shared version after merge.

**Stopping point** · A teammate can reproduce the new result, demonstrate
that the previous case still works and explain the remaining limitation.
Record any unresolved integration risk for rehearsal.

## Prepare for the clean-start rehearsal

[Lesson 40](lesson40.md) is the ungraded project rehearsal. Use the README to start in
a fresh environment, run the tests, check input validation and practice
the demonstration. Leave time to fix the first setup problem and repeat
the run. The project is due before class in Lesson 41. Present the
decision, demonstrate the software and explain how the evidence and
limitations affect the user’s choice.
