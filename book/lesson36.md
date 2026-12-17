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

# Lesson 36 · Optimization with constraints

:::{admonition} Lesson objectives
:class: learning-objectives

1. Interpret the structure of an existing optimization program, including its inputs, decision variables, constraints, and outputs.
2. Modify an existing model to incorporate a new requirement or data source.
3. Integrate an optimization library into a larger software workflow.
4. Validate program outputs against stated requirements and simple expected cases.
5. Distinguish errors in software implementation from issues in model formulation or input data.
:::

## Vocabulary and solver tools

| Term | Meaning in the officer assignment lab |
|---|---|
| Billet | A position that can take at most one officer. |
| Candidate pair | An officer and a billet that satisfy the eligibility and minimum fit rules. |
| Greedy choice | Accept the best remaining pair without revisiting earlier choices. |
| Decision variable | A value the solver can choose. One binary variable records whether a pair is selected. |
| Constraint | A rule every accepted plan must satisfy. Two officers cannot fill the same billet. |
| Feasible plan | A set of assignments that satisfies all the constraints. |
| Objective | The quantity to improve. Here it is the sum of the selected pair scores. |
| Optimal plan | A feasible plan for which no feasible alternative has a better objective. |

(setup-36)=
### Install OR-Tools

Open the **HW6** folder in VS Code. Select Python 3.11.4, open a new
terminal and install the integer solver. The Protobuf version is shared
with the PEX3 dashboard.

```sh
python -m pip install ortools==9.15.6755 protobuf==6.33.6
python -c "from ortools.sat.python import cp_model; print(cp_model.CpModel.__name__)"
```

Expect `CpModel`. Restart the {ref}`course kernel <local-kernel-setup>`
and open `practice/lesson36.md` and `practice/lesson36.ipynb` in the
local HW6 clone. No PEX3 files are needed.

| Tool | Where to use it |
|---|---|
| {ref}`Live Code <browser-live>` | Inspect a score, trace a conflict and check small plans with ordinary Python. |
| [OR-Tools CP-SAT](https://developers.google.com/optimization/cp/cp_solver) | In the VS Code notebook, declare a model, solve it and read the solver's status before extracting a plan. |

(l36-review-optimization)=
## Follow a decision through two plans

In PEX3, a greedy algorithm commits to one officer and billet at a time.
Here a solver considers combinations of assignments. Use the same
fictional officers, billets and scoring policy for both methods. A
highly rated pair still has to pass the eligibility and minimum fit rules.
Removing a pair at this step makes choosing it impossible. Leaving it in
with a low score would still permit the solver to use it.

### A score belongs to a pair

At officer weight 2, both ratings contribute equally. An officer preference
of 5 and unit fit of 4 give `2 × 5 + 2 × 4 = 18` points. A larger officer
weight changes the relative value of the two ratings.

```{code-cell} python
preference, fit = 5, 4
for weight in (0, 2, 4):
    points = weight * preference + (4 - weight) * fit
    print(weight, points)
```

Expected output

```text
0 16
2 18
4 20
```

The same pair earns three different scores. A change from 16 to 20 here
comes entirely from changing the rule. To measure the effect of an
algorithm, keep the rule fixed for both runs.

### The cost of committing early

These four options are all feasible individually. The dash in a plan
means the pair was left out. The numbers are the contributions selected.

<div class="match-demo" data-match-demo>
<div class="match-head"><label>Score for C → North <select><option value="18">18</option><option value="19">19</option><option value="20">20</option></select></label><span role="status">Changing the first score changes the value of the greedy plan.</span></div>
<div class="match-plans">
<table><caption>Greedy selection</caption><thead><tr><th>Officer</th><th>North</th><th>South</th></tr></thead><tbody><tr><th>C</th><td class="chosen" data-first>18</td><td>—</td></tr><tr><th>D</th><td>—</td><td class="chosen">4</td></tr></tbody><tfoot><tr><th>Total</th><td colspan="2" data-total>22 points</td></tr></tfoot></table>
<table><caption>Best combination</caption><thead><tr><th>Officer</th><th>North</th><th>South</th></tr></thead><tbody><tr><th>C</th><td>—</td><td class="chosen">16</td></tr><tr><th>D</th><td class="chosen">16</td><td>—</td></tr></tbody><tfoot><tr><th>Total</th><td colspan="2">32 points</td></tr></tfoot></table>
</div>
</div>

At the starting score of 18, the greedy plan takes C → North. That uses C and North, so both
16-point pairs disappear. Only D → South remains. Giving up the 18-point
choice frees two compatible pairs worth 32 together. Even raising the
first score to 20 leaves the greedy total at 24.

:::{admonition} Browser experiment A · Remove one option
:class: experiment

Predict the best complete plan, then delete the entry for D → South.
Check which plan still has two valid pairs.
:::

```{code-cell} python
scores = {"CN": 18, "CS": 16, "DN": 16, "DS": 4}
for plan in [("CN", "DS"), ("CS", "DN")]:
    if all(pair in scores for pair in plan):
        print(plan, sum(scores[pair] for pair in plan))
```

The original totals are 22 and 32. After removing `"DS"`, the first
plan fails the membership check. The second still earns 32. A greedy
choice of CN now leaves D unassigned. This is one way a local decision
can affect both score and coverage.

### Verify a plan independently

Checking a total alone misses conflicts. In the next example, both
rows assign North. A set of distinct officer IDs has size two, while
the set of used billets has size one.

```{code-cell} python
selected = [("C", "North"), ("D", "North")]
officers = {person for person, job in selected}
billets = {job for person, job in selected}
print(len(selected), len(officers), len(billets))
```

Expected output

```text
2 2 1
```

For a one-to-one plan both sets must be as large as the list. Also
look up each pair in the original candidate table and recompute its
score. A made-up billet can pass both uniqueness checks.

<p class="l01-practice"><strong>Try P36.1</strong> in <code>practice/lesson36.md</code> to audit a proposed plan against the allowed pairs.</p>

## Express the choices as a model

### One variable per eligible pair

CP-SAT is a constraint programming solver for integer decisions. Each
variable below can be 0 or 1. Python builds the model first. The solver
chooses values later. A name like `"CN"` helps identify a variable in
the printed model.

| Expression | Meaning |
|---|---|
| `model.new_bool_var("CN")` | Create a binary choice for C → North. |
| `model.add(cn + cs <= 1)` | C can take North, South or neither. |
| `model.add(cn + dn <= 1)` | At most one officer can take North. |
| `model.maximize(18 * cn + 16 * cs + 16 * dn + 4 * ds)` | Only the selected pairs contribute points. |

For C there are four combinations of the two binary values. Inspect
the expression using integers before asking a solver to enforce it.

:::{admonition} Browser experiment B · Allow an unfilled position
:class: experiment

Run with `<= 1`, then change the comparison to `== 1`. Identify the
choice that disappears.
:::

```{code-cell} python
from itertools import product

for cn, cs in product([0, 1], repeat=2):
    if cn + cs <= 1:
        print(cn, cs)
```

The first run allows `(0, 0)`, `(0, 1)` and `(1, 0)`. Equality removes
`(0, 0)`, so C must be assigned. If C has no eligible pair, requiring
exactly one assignment makes the model infeasible. Keep the original
at-most-one rule when comparing with PEX3.

### Build and solve the four-pair example

Run this complete example in **VS Code**. The dictionary holds decision
variables while you construct the model. The four constraints cover
the two rows and two columns of the table.

```python
from ortools.sat.python import cp_model

points = {"CN": 18, "CS": 16, "DN": 16, "DS": 4}
model = cp_model.CpModel()
x = {key: model.new_bool_var(key) for key in points}
model.add(x["CN"] + x["CS"] <= 1)
model.add(x["DN"] + x["DS"] <= 1)
model.add(x["CN"] + x["DN"] <= 1)
model.add(x["CS"] + x["DS"] <= 1)
model.maximize(sum(points[key] * x[key] for key in points))

solver = cp_model.CpSolver()
status = solver.solve(model)
if status == cp_model.OPTIMAL:
    chosen = [key for key in points if solver.value(x[key]) == 1]
    print(chosen, solver.objective_value)
```

The result is `['CS', 'DN'] 32.0`. On line 10, a zero variable contributes
zero points. On line 15, `solver.value` reads the chosen value from
the completed solve. Calling `bool(x[key])` during construction would
ask Python to decide an unresolved choice.

### Replace repeated constraints with groups

For a larger roster, group the variables by the ID they consume.
A single officer may be eligible for several billets. Collect that
officer's variables, then constrain their sum. Repeat from the billet
side. The same variable participates in both groups.

```{code-cell} python
pairs = [("C", "North"), ("C", "South"), ("D", "North")]
for name in ["North", "South"]:
    group = [pair for pair in pairs if pair[1] == name]
    print(name, len(group))
```

Expected output

```text
North 2
South 1
```

The North constraint contains both CN and DN. South has only one
candidate, so its variable already lies between zero and one.
`model.add_at_most_one(group)` accepts the corresponding **variables**.
The example above counts keys to show how the groups form.

<p class="l01-practice"><strong>Try P36.2</strong> in <code>practice/lesson36.md</code> to enforce one assignment per officer and one per billet in a model of any size.</p>

## Read the status before reporting results

| Status | Supported conclusion | Action |
|---|---|---|
| `OPTIMAL` | A best feasible plan has been found and certified for this model. | Extract assignments and verify them. |
| `FEASIBLE` | There is a usable plan, but a better one may exist. | Label it provisional if the caller permits that. |
| `INFEASIBLE` | No plan meets all the stated constraints. | Inspect minimum coverage and missing eligibility. |
| `MODEL_INVALID` | The solver rejected the model. | Check its variables and expressions. |
| `UNKNOWN` | The search stopped without a conclusive result. | Check limits and report the uncertainty. |

The practice notebook requires a certified optimum. Its interface
distinguishes an empty feasible plan from an impossible requirement.
See [OR-Tools solver statuses](https://developers.google.com/optimization/cp/cp_solver#cp-sat_return_values).

:::{admonition} Browser experiment C · Require a minimum number of matches
:class: experiment

Compare a roster with one available billet against a requirement of
zero, one or two matches. Then remove the only available pair.
:::

```{code-cell} python
plans = [[], [("C", "North")]]
for minimum in (0, 1, 2):
    possible = [plan for plan in plans if len(plan) >= minimum]
    print(minimum, len(possible))
```

The counts are 2, 1 and 0. With `plans = [[]]`, the counts are 1, 0
and 0. The empty plan earns zero points and meets a minimum of zero.
A request for one match has no solution in that second roster.

<p class="l01-practice"><strong>Try P36.3</strong> in <code>practice/lesson36.md</code> to add minimum coverage, solve the model and distinguish a feasible result from an impossible request.</p>

## Compare the same eight officers

Use the frozen PEX3 data in the practice notebook. Both methods use
officer weight 2, minimum fit 1 and no minimum number of matches.
There are eight officers, eight billets and 17 eligible pairs.

| Evidence | Greedy | CP-SAT |
|---|---:|---:|
| Assigned officers | 7 | 8 |
| Unassigned officers | 1 | 0 |
| Total weighted points | 92 | 116 |
| Repeated officers or billets | 0 | 0 |

Two changes account for the entire **24-point gain** in one optimum.

1. O01 moves from B10 to B20. O02 can now take B10. The contribution
   rises from 18 to 32, a gain of 14.
2. O03 and O04 exchange B30 and B40. Their total rises from 22 to 32,
   a gain of 10. Both officers were already assigned.

The other four assignments can stay the same. Another optimal plan
can exchange B50 and B60 between O05 and O06 because the two alternatives
both total 26. Test eligibility, uniqueness and the objective value instead
of copying one solver's list of IDs.

The increase is `24 / 92 ≈ 26.1%` on this roster. The model maximizes
points. Eight matches happen to achieve that result here. A different
roster may favor fewer assignments, so encode a coverage requirement
explicitly when the user needs it. The ratings, weights and eligibility
rules in this exercise are fictional and describe no personnel policy.

## Troubleshooting

| Symptom | First check |
|---|---|
| A high score includes the same billet twice. | Trace that billet's constraint. It should include a variable for every eligible officer. |
| A plan passes the program's checks but contains an ineligible pair. | Inspect the candidate table before creating variables. An input error can survive a correct solve. |
| Every officer is required to match and the model is infeasible. | Count officers who share a single possible billet. The same position cannot satisfy both requests. |
| A test fails only on the order of equally good assignments. | Verify each pairing and the score. Compare order only if the interface specifies one. |

## Project checkpoint and next lesson

Run `python check.py --practice 36` from the HW6 root. Keep the
practice local. In your **team repository**, demonstrate the working
core, its connection to another component and an initial automated
test. Show individual commits, explain the main remaining risk and
identify the next integration step. The assignment model is a classroom
example. Use the requirements for your own project.

[Lesson 37](lesson37.ipynb) measures the cost of repeated simulation
runs and uses a limited number of trials to tune a control setting.
