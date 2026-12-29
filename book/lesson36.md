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

**Local practice** · Open `practice/lesson36.md` and
`practice/lesson36.ipynb` in your existing HW6 folder in VS Code. Use
the course kernel. Save your work locally. There is no new submission.

## Vocabulary and solver tools

| Term | Meaning in the officer assignment lab |
|---|---|
| Billet | A position that can take at most one officer. |
| Candidate pair | An officer and a billet that satisfy the eligibility and minimum fit rules. |
| Greedy choice | Accept the best remaining pair without revisiting earlier choices. |
| Solver | Software that searches for a combination of assignments that satisfies the rules and maximizes the total score. |
| Decision variable | A value the solver can choose. One binary variable records whether a pair is selected. |
| Constraint | A rule every accepted plan must satisfy. Two officers cannot fill the same billet. |
| Feasible plan | A set of assignments that satisfies all the constraints. |
| Objective | The quantity to improve. Here it is the sum of the selected pair scores. |
| Optimal plan | A feasible plan for which no feasible alternative has a better objective. |

(setup-36)=
### Install OR-Tools

Install the integer solver using Python 3.11.4. The PEX3 dashboard
uses the same Protobuf version.

```sh
python -m pip install ortools==9.15.6755 protobuf==6.33.6
python -c "from ortools.sat.python import cp_model; print(cp_model.CpModel)"
```

Expect `<class 'ortools.sat.python.cp_model.CpModel'>`.
Restart the {ref}`course kernel <local-kernel-setup>`
after installation. The notebook includes the roster, so no PEX3 files
are needed.

| Tool | Where to use it |
|---|---|
| {ref}`Live Code <browser-live>` | Inspect a score, trace a conflict and check small plans with ordinary Python. |
| [OR-Tools CP-SAT](https://developers.google.com/optimization/cp/cp_solver) | In the VS Code notebook, declare a model, solve it and read the solver's status before extracting a plan. |

(l36-review-optimization)=
## Follow a decision through two plans

A greedy algorithm accepts the highest-ranked available pair, even
when that choice blocks two other assignments. A solver can consider
a different combination with a higher total score.

Start with a two-officer example small enough to check by hand.
Then compare both methods on a fictional eight-officer roster.
For either method, first exclude pairs that fail eligibility or minimum
fit. Giving a prohibited pair a low score would still allow the solver
to select it.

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

Officers C and D each qualify for the North and South billets.
C earns 18 points at North and 16 at South. D earns 16 at North
and 4 at South. Each plan shows the scores it accepts and a dash for
each pair it leaves out. Change C’s North score to see how much that
one choice affects the greedy total.

<div class="match-demo" data-match-demo>
<div class="match-head"><label>Score for C → North <select><option value="18">18</option><option value="19">19</option><option value="20">20</option></select></label><span role="status">Changing the first score changes the value of the greedy plan.</span></div>
<div class="match-plans">
<table><caption>Greedy selection</caption><thead><tr><th>Officer</th><th>North</th><th>South</th></tr></thead><tbody><tr><th>C</th><td class="chosen" data-first>18</td><td>—</td></tr><tr><th>D</th><td>—</td><td class="chosen">4</td></tr></tbody><tfoot><tr><th>Total</th><td colspan="2" data-total>22 points</td></tr></tfoot></table>
<table><caption>Best combination</caption><thead><tr><th>Officer</th><th>North</th><th>South</th></tr></thead><tbody><tr><th>C</th><td>—</td><td class="chosen">16</td></tr><tr><th>D</th><td class="chosen">16</td><td>—</td></tr></tbody><tfoot><tr><th>Total</th><td colspan="2">32 points</td></tr></tfoot></table>
</div>
</div>

At the starting score of 18, the greedy plan takes C → North. That uses C and North, so both
16-point pairs disappear. Only D → South remains. Giving up the 18-point
choice frees two compatible pairs worth 32 together. Raising the
first score to 19 or 20 raises the greedy total to 23 or 24. The
other plan still earns 32 because it leaves out C → North.

:::{admonition} Browser experiment A · Remove one option
:class: experiment

Each key combines the officer and the first letter of the billet.
For example, `"CN"` means C → North. The code starts again at 18
points for CN. Predict the best complete plan, then remove `"DS"`
from `scores` and check which plan still has two valid pairs.
:::

The expression `pair in scores for pair in plan` inside `all` is a
**generator expression**. It supplies one membership test at a time.
`all` stops at the first missing key, so the program looks up scores
inside `sum` only when every pair in that plan has a score.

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

In a **set comprehension** like `{job for person, job in selected}`,
each pair unpacks into two names. The expression before `for` chooses
which value to keep. The set stores repeated values only once.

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

<p class="l01-practice"><strong>Try P36.1</strong> · In <code>practice/lesson36.md</code>, audit a plan against the allowed pairs.</p>

## Express the choices as a model

### One variable per eligible pair

CP-SAT is a constraint programming solver for integer decisions. Each
variable below represents one candidate pair. A value of 1 selects
that pair and 0 leaves it out. Python builds the model first. The solver
chooses values later. A name like `"CN"` helps identify a variable in
the printed model.

The meaning of `+` and `<=` depends on the types of the values.
With integers, `cn + cs <= 1` gives `True` or `False` immediately.
With solver variables, the OR-Tools class defines how `+` and `<=`
build a **symbolic expression**. `model.add` records that expression
as a rule to enforce when the solver chooses values.

| Expression | Meaning |
|---|---|
| `model.new_bool_var("CN")` | Create a binary choice for C → North. |
| `model.add(cn + cs <= 1)` | C can take North, South or neither. |
| `model.add(cn + dn <= 1)` | At most one officer can take North. |
| `model.maximize(18 * cn + 16 * cs + 16 * dn + 4 * ds)` | Only the selected pairs contribute points. |

For C there are four combinations of the two binary values. Inspect
the expression using integers before asking a solver to enforce it.
`itertools.product([0, 1], repeat=2)` pairs each possible value of
`cn` with each possible value of `cs`, just as two nested loops would.

:::{admonition} Browser experiment B · Allow an officer to remain unassigned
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
at-most-one rule when comparing the solver with the greedy plan.

### Build and solve the four-pair example

**VS Code notebook.** Use the course kernel with OR-Tools installed.
This model uses all four pairs and the original at-most-one rule. Here the `points` dictionary stores known scores. The `x` dictionary
holds the decision variables. The four constraints cover the two rows
and two columns of the table.

Read `{key: model.new_bool_var(key) for key in points}` as a
**dictionary comprehension**. For each key in `points`, the expression
before the colon gives the new dictionary key and the expression
after it creates the value. The two dictionaries share the same keys.
For example, `points["CN"]` is 18 and `x["CN"]` represents the choice
of whether C goes to North.

After `solve`, the status `OPTIMAL` means the solver found a feasible
plan and established that no plan scores higher under these rules.
Only then does this example read the choices with `solver.value`.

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

The result is `['CS', 'DN'] 32.0`. The solver set `x["CN"]` to zero,
so its contribution to the objective was `18 * 0 = 0`. Calling
`bool(x[key])` during construction would ask Python to decide an
unresolved choice.

### Replace repeated constraints with groups

For a larger roster, group the variables by the ID they consume.
A single officer may be eligible for several billets. Collect that
officer's variables, then constrain their sum. Repeat from the billet
side. The same variable participates in both groups.

This smaller browser example leaves out D → South again. It groups
the three remaining **pair names** by billet so you can check which
variables belong in each constraint.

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

<p class="l01-practice"><strong>Try P36.2</strong> · In <code>practice/lesson36.md</code>, model the limits on each officer and billet.</p>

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

<p class="l01-practice"><strong>Try P36.3</strong> · In <code>practice/lesson36.md</code>, test whether a coverage requirement is feasible.</p>

## Compare the same eight officers

Switch from the two-officer example to the eight-officer roster in
the practice notebook. Keep only eligible pairs with
**unit fit of at least 3**. With **officer weight 1**, each pair earns
`preference + 3 * fit`. For example, a preference of 5 and a fit of 4
earn 17 points. Eleven pairs qualify across eight officers and eight
billets.

Both methods use those same eleven scores. Start with **zero required
matches** so each plan can leave officers unassigned. The supplied `previous`
plan in the practice notebook is the greedy comparison. As in the travel
desk exercise, hold the inputs and constraints fixed when comparing
methods. This roster is a separate problem.

| Evidence | Greedy | CP-SAT |
|---|---:|---:|
| Assigned officers | 5 | 8 |
| Unassigned officers | 3 | 0 |
| Total weighted points | 76 | 118 |
| Repeated officers or billets | 0 | 0 |

Three decisions account for the **42-point gain**. O05 and O06 keep
their original billets.

| Officers | Greedy choice | Solver choices | Gain |
|---|---|---|---:|
| O01 and O02 | O01 takes B10 for 17. | O01 takes B20 and O02 takes B10 for 16 each. | 15 |
| O03 and O04 | O03 takes B30 for 17. | O03 takes B40 and O04 takes B30 for 16 each. | 15 |
| O07 and O08 | O08 takes B70 for 13. | O08 takes B80 for 13 and O07 takes B70 for 12. | 12 |

The last row shows how a tie affects someone else. Both billets earn
O08 the same 13 points. The greedy rule breaks that tie by billet ID,
so it takes B70 first. That is O07’s **only** qualifying billet.
Moving O08 to B80 preserves all 13 points and frees B70 for O07.

The score rises by `42 / 76 ≈ 55.3%`. Eight matches happen to maximize
points on this roster. To require eight matches, add a constraint and
solve again. The same plan still works. Requiring nine makes the model
infeasible because each of the eight officers can take at most one billet.
The ratings and rules are fictional.

### Explain what a better score proves

A plan can meet every constraint while leaving someone unmatched. A
positive score for that officer's available pair is evidence of a
benefit, not a requirement to place them. Ask which rule would reject
the proposed plan. If the user requires full coverage, report whether
that constraint was included and whether it was feasible. If the score
weights changed between runs, compare the underlying ratings before
claiming that either policy improved the result.

## Troubleshooting

| Symptom | First check |
|---|---|
| A high score includes the same billet twice. | Trace that billet's constraint. It should include a variable for every eligible officer. |
| A plan passes the program's checks but contains an ineligible pair. | Inspect the candidate table before creating variables. An input error can survive a correct solve. |
| Every officer is required to match and the model is infeasible. | Count officers who share a single possible billet. The same position cannot satisfy both requests. |
| A test fails only on the order of equally good assignments. | Verify each pairing and the score. Compare order only if the interface specifies one. |

**HW6 practice** · `python check.py --practice 36`

## Project checkpoint and next lesson

In your **team repository**, demonstrate the working
core, its connection to another component and an initial automated
test. Show individual commits, explain the main remaining risk and
identify the next integration step.

[Lesson 37](lesson37.ipynb) measures the cost of repeated simulation
runs and uses a limited number of trials to tune a control setting.
