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

# Lesson 33 · Final project launch and design studio

**PEX3 is due before class.** The final project begins after PEX3 submission.

In PEX3 you compared two schedules under one staffing constraint. For
your team’s project, name the decision, the evidence the user can see
and a simpler comparison that would reveal whether your method helps.
Choose one input you can trace through the entire system.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Analyze an analytical problem to identify the intended user, inputs, outputs, constraints, assumptions, and success criteria.
2. Define a feasible software scope that can be completed within the course timeline.
3. Design a preliminary software architecture that separates data, computation, testing, and presentation concerns.
4. Develop an initial validation and testing strategy appropriate to the proposed project.
5. Identify and prioritize technical risks, dependencies, and unresolved design questions.
:::

## Project scope and vocabulary

| Term | Meaning | Motor pool example |
|---|---|---|
| Decision | Choice the user needs to make | A dispatcher selects a vehicle for a trip. |
| Scope | The part of the problem the product covers | Check a vehicle’s range for one round trip. Scheduling chargers is outside this scope. |
| Constraint | A condition an acceptable choice must meet | Keep at least 10 miles of estimated range in reserve. |
| Assumption | A claim the calculation relies on | The route distance includes the return leg. |
| Success criterion | An observable result that demonstrates the product works | Show whether the vehicle meets the reserve and by how many miles. |
| Interface | What one component accepts and returns | A function accepts three distances and returns a signed number of miles. |

Work in teams of **2–3 cadets** to build a modular Python product that
helps a user make a decision. The project is worth **150 points**.
Under **USAFA GenAI Level 4**, you may co-create and revise work with
GenAI. Evaluate, revise, test and document that work. Each team member
must be able to explain the submitted product.

## Choose an output the user can act on

A dispatcher has a vehicle with 36 miles of estimated range. The route
covers 13 miles each way. The motor pool wants 10 miles left on return.
Reporting “36 miles available” leaves the dispatcher to calculate whether
the vehicle qualifies. A **range margin** makes that comparison explicit.
Subtract the full trip distance and the reserve from the estimated range.

| Estimated range | Round trip | Reserve | Range margin | Message to the dispatcher |
|---:|---:|---:|---:|---|
| 36 mi | 26 mi | 10 mi | 0 mi | Meets reserve exactly |
| 35 mi | 26 mi | 10 mi | −1 mi | Short by 1 mi |
| 39 mi | 26 mi | 10 mi | +3 mi | Exceeds reserve by 3 mi |

A margin of zero means the vehicle is expected to return with all 10
reserve miles. One mile less starting range changes the decision.
The estimate cannot tell the dispatcher whether a vehicle is available
or whether weather will reduce its range. Label the result as a range
check so the user knows which checks remain.

## Test the assumption that could reverse the decision

Consider a second route. Its file reports `distance = 14` miles but
does not say whether that includes the return leg. Keep the starting
range at 36 miles and the reserve at 10. Predict the sign of the margin
if 14 miles covers the whole trip, then if it covers only the outward leg.

```{code-cell} python
remaining_mi = 36
distance = 14
reserve_mi = 10

# Compare a complete route with a one-way measurement.
for route_mi in (distance, 2 * distance):
    margin_mi = remaining_mi - route_mi - reserve_mi
    print(route_mi, margin_mi)
```

```text
14 12
28 -2
```

If 14 miles covers the whole trip, the vehicle has 12 miles to spare
above the reserve. If 14 miles covers one leg and the return is equally
long, the trip takes 28 miles and the vehicle falls 2 miles short.
A unit test can verify the subtraction in both cases. To validate the input, compare the source
description and a known trip with the stored distance. If the file
already records the full route, doubling it would count the return twice.

This is a useful first experiment in a notebook. Keep the two
interpretations beside the source evidence and record which one applies.
If the source cannot establish the distance, use a known round trip
to develop the calculation and flag the unknown distance for follow-up.

## Turn the experiment into a testable design

Give each step one responsibility. Agree on the values that cross each
interface before teammates start coding.

| Component | Input | Result |
|---|---|---|
| Read and validate | Trip record and range estimate | Whole miles for the complete route and available range, or a warning if either value is missing |
| Compute | Validated distances and the chosen reserve | Signed margin in miles |
| Present | Margin or warning | A labeled comparison or a request to check the record |
| Test | Small records with independently calculated answers | Evidence that the components work alone and together |

### Move the rule into a Python module

In VS Code, save the calculation as `dispatch.py` in a scratch folder.
The download below contains the complete module. The caller supplies nonnegative whole miles. All three
values are explicit, so the function works in a new Python session
without rerunning the exploration.

Read the type hints as part of the agreement between teammates.
`route_mi: int` says to pass an integer, and `-> int` describes
the result. A negative trip distance is also an integer. Python
does not enforce the hints or check the units, so the input code must
verify that the input represents a nonnegative **round trip** in miles
before calling the calculation.

<!-- module: studio33/dispatch.py -->

```python
def range_margin(remaining_mi: int, route_mi: int, reserve_mi: int) -> int:
    """Return miles above or below the reserve after the complete route."""
    return remaining_mi - route_mi - reserve_mi
```

### Check the boundary independently

Return to the original route of 13 miles each way, so `route_mi` is 26.
In VS Code, create `test_dispatch.py` beside `dispatch.py`. Use expected values computed
from the trip description. A one-mile change in starting range should
move the margin from zero to negative one.

```python
from dispatch import range_margin


def test_reserve_boundary():
    assert range_margin(36, 26, 10) == 0
    assert range_margin(35, 26, 10) == -1
```

Run `python -m pytest -q` from that folder. The test passes with the
function above. A function that rounds negative margins up to zero would
fail the second assertion and hide the shortfall from the dispatcher.

If you keep an exploration notebook, import the tested function there
and in the product. Restart the {ref}`kernel <local-kernel-setup>` and
run all cells. The same trip should produce the same margin in both
places. The notebook can explain the finding while the modules and tests
let teammates reproduce it.

## Design your team’s first working version

Choose the campus snow recovery option from the project brief or propose
a defense, government, public-service, scientific or operational problem. A short report, ranked list or status display can support the
decision as well as a dashboard. Choose the output that makes the user's
next action clear.

1. **Name the user and decision.** Draft one example of the output.
   Mark the quantity, units and condition that would change the decision.
2. **Limit the first version.** List the essential behaviors and the
   features that can wait. Choose a small input you can explain by hand.
   Include one case that should produce a warning or a different decision.
3. **Sketch the data flow.** Identify the source, required fields or
   computational inputs, dependencies and assumptions. Label the values
   passed between two components. Assign each component and its tests to
   a teammate.
4. **Try the riskiest assumption.** Run a small calculation or inspect
   a record in VS Code. Compare it with your expected result. Record what
   you verified, what remains uncertain and who will investigate it.
5. **Get feedback on scope.** Show your instructor the example output,
   the proposed interfaces and the evidence from your trial. Adjust the
   plan to fit the time available.

Keep the design notes and sample input with your team’s project work
for the shared repository. **You are ready to build** when a teammate
can trace the input to the decision, state a testable expected result
and identify the first two components to connect.

## Project milestones

| Lesson | What to prepare |
|---|---|
| 34 | Set up the shared repository and practice reviewing changes. This activity is ungraded. |
| 35 | Complete the controlled PEX3 review first. Then use project time to connect components. |
| 36 | At the project’s one formal progress checkpoint, show working components together, initial tests and individual commits. Explain risks and next steps. |
| 39 | Integrate a change to a teammate’s component and check an earlier behavior. |
| 40 | Rehearse the demonstration from a clean start using the README. This self-check is ungraded. |
| 41 | Submit before class and present the product, the decision it supports and the evidence for its results. |

**Next lesson** · [Collaborative development with Git and GitHub](lesson34.md).
