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

# Lesson 29 · Programming Assessment 3

**90 minutes · Individual · 100 points · USAFA GenAI Level 0**

:::{admonition} Assessment objectives
:class: learning-objectives

1. Construct or modify software that ingests, transforms, validates, and combines data.
2. Select appropriate pandas and Python operations.
3. Use modular functions and separation of concerns.
4. Test and debug a data-processing workflow.
5. Interpret and correct unfamiliar data-processing code.
:::

(vocabulary-for-the-assessment)=
(keywords-functions-and-methods)=
(read-a-requirement-before-you-run-a-check)=
(l29-scope)=
## Assessment scope

**Before class** · Use the links below or revisit the {ref}`Lesson 28 self-check <l28-pa3-self-check>`. Close all review materials before the timer starts.

| Skill | What you should be able to do |
|---|---|
| {ref}`Data input and validation <l22-distinguish-missing-unreadable-and-out-of-range-data>` | Keep the zeros in a text ID such as `"007"`. Distinguish a measured zero from a missing value and explain which records survive each rule. |
| {ref}`Combining <l21-count-matched-pairs-and-unmatched-rows>` and {ref}`summarizing <l20-follow-a-row-into-a-summary>` | Check how many rows match each key. If two rows share an ID, explain how counting rows and counting distinct IDs differ. Define one summary row and order ties. |
| {ref}`Modular pipelines <l23-give-each-function-one-reason-to-change>` | Separate reading, transformation and output. Check which columns an empty result must still provide. |
| {ref}`Reading an API <l25-read-a-signature-alongside-its-documentation>` | Read a supplied interface. Predict whether a call returns one value per row or per group and identify the labels on the result. |
| {ref}`Interactive figures <l28-rehearse-a-control-change>` | Explain how changing a control changes the data in a returned Plotly figure. Check the labels and what happens for an empty selection. |
| {ref}`Testing and repair <l27-protect-the-repair>` | {ref}`Judge supplied code <l27-review-supplied-code>` against a requirement. Use a small independent test to trace a failure and verify a repair. |
| {ref}`Maintainability <swe-l16>` (5 points) | Use clear names and useful comments or docstrings. Check the style and formatting of all three submitted files. |

SQL, Streamlit syntax and the Lesson 30 exploration are outside PA3. The notebook
controls are supplied. You can test the chart function directly from
Python without building an interface.

## Before the timer starts

1. Open the assigned PA3 repository in VS Code. Select the supplied
   Python 3.11.4 environment with pandas, Plotly, ipywidgets, pytest
   and Ruff. Use that same environment as the notebook kernel if you
   want to preview the controls.
2. Open `API_REFERENCE.md` in the PA3 repository. This is the
   **provided Python quick reference** for this assessment. Use only
   the supplied repository files. Close the TeachBook, other references
   and previous work. Disable AI completion.
3. Confirm the deadline and submission instructions with your instructor.
   Work individually. **GenAI Level 0** means no AI use. No collaboration
   or outside assistance is permitted.

(l29-submit)=
## Work and submission

The **90 minutes include submission**. Edit only **`analysis.py`,
`pipeline.py` and `test_student.py`**. Each task receives independent
inputs. Keep your functions independent of your answers to other tasks.

1. **Check the behavior.** Use the README to identify the required
   columns, row order and return values. Save your work before running
   the checker. For example, `python check.py --task 1` runs the supplied
   example for Task 1. Compare a failure with the written requirement.
2. **Test the chart directly.** Call the chart function and inspect the
   returned figure. The supplied `preview_task5.ipynb` is optional.
   Leave the notebook and `equipment.csv` unchanged. After editing the
   function, save it and restart the kernel before rerunning the preview.
3. **Check the complete submission.** Run these commands from the PA3
   repository root.

```sh
python check.py
python -m ruff check analysis.py pipeline.py test_student.py
python -m ruff format --check analysis.py pipeline.py test_student.py
```

The checker reports your Task 6 tests and the supplied examples separately.
Use `python check.py --student-tests` to run just your tests before a repair.
Ruff reports style and formatting issues. Save any corrections, rerun
the checks, then commit and push. Before the deadline, verify that the
intended commit and all three files appear in your assigned GitHub repository.

(after-pa3)=
## Practice and preparation

### Start PEX3 · Regional workshop planner

**Open PEX3 only after PA3 closes.** The initial budget covers up to four
regional workshops. How many different airports can the team serve?
If staff at one airport can reach two workshops, count their airport
once when measuring total coverage.

<figure class="lesson-flow"><figcaption>Trace one change through the application</figcaption><ol>
<li><strong>Data</strong>Use the supplied March 2025 SQLite database. Distinguish flight records from days of service.</li>
<li><strong>Decision</strong>Apply the workshop rules to choose hosts under a budget. Identify which airports each choice adds.</li>
<li><strong>Display</strong>Compare the result table, coverage count and chart for the same settings.</li>
</ol></figure>

### Check your understanding before coding

A community center serves Birch and Cedar. A second serves Cedar and Elm.
How many **distinct neighborhoods** can use at least one of these centers?
If a third center serves only Cedar, how many **new** neighborhoods does
it add? Would its contribution change if you chose it first?

Review {ref}`greedy choices <l14-when-an-early-choice-closes-off-a-later-one>`, {ref}`binding a query value <l28-python>` and {ref}`tracing a control change <l26-widget-callback>`. Use the PEX3 `README.md` for the full requirements.

**PEX3 · Individual, Level 4.** Make your own hand check before requesting help on that case. Document assistance in `DOCUMENTATION.md`.

**Lesson 30 · PEX3 data trial.** Predict one host’s coverage in `DESIGN.md` Question 3 before running the case. Compare the result, then change only the minimum number of service days.

**PEX3 checkpoint · Ungraded.** Push Task 1, `test_boundary`, `test_direction` and your hand check in `DESIGN.md` by the start of Lesson 31.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| PEX3 submission | Submit the program, tests, `DESIGN.md` and `DOCUMENTATION.md`. | Due before class at Lesson 33 |
| PEX3 code review | Use `DESIGN.md` to prepare to explain the submitted code. | Lesson 35 |

(l29-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-29">
<summary><strong>Is the most direct route the fastest?</strong><span>Optional · Ungraded · 5 min · After PA3 closes</span></summary>

**Explore after PA3 closes.** A shuttle takes a sensor kit between
test sites. A trip from A to D takes nine minutes on the direct road.
Going through B takes three minutes on each of two roads. Which route
wins if your goal changes from fewest roads to least time?

A **graph** represents the sites as points and the roads as connections.
Each number is a **weight**, the travel time in minutes in either direction.
One **hop** means crossing one road. The drawing is schematic. Use the
numbers for time, even when a road looks short.

| Search | Which waiting site goes next? | What does it minimize? |
|---|---|---|
| Breadth-first search (BFS) | The first site added to the queue | Hops, as in the {ref}`Lesson 19 flood fill <l19-beyond>` |
| Dijkstra’s algorithm | The site with the smallest travel time found so far | Total time, provided no road has a negative cost |

**Step through A to D.** Choose **Next** once to inspect the roads from
A, then again to process B. Watch D in each waiting list. Select
**Finish** to compare routes. Change either endpoint to start a new trip.

The highlighted road sequence leads to the site being processed.
Read the waiting lists from the left. BFS adds new neighbors in
alphabetical order. Dijkstra’s list shows each waiting site and its
best time so far, with ties broken alphabetically. A search that has
finished keeps its answer while the other one continues.

<div class="algorithm-trace" data-trace="routes" role="group" aria-label="Compare breadth-first search with Dijkstra’s algorithm on a shuttle network">
<p>Road times in minutes are A–B 3, A–D 9, B–C 2, B–D 3, C–E 3 and D–E 4. From A to D, BFS uses one road in nine minutes. Dijkstra’s algorithm finds A–B–D in six minutes.</p>
</div>

**Why keep searching once you’ve found D?** The direct road gets
you there in one hop. BFS can’t improve on that. For the fastest route, you still have to check whether a detour
can beat nine minutes.
Reaching B takes three minutes. From B, another three minutes gets
you to D, bringing the best time down to six. A **priority queue** lets the search take out the waiting site with
the smallest known travel time. After B, site C still has the earlier
time of 5 minutes. Visiting C offers no faster route to D. When D comes
out next at 6 minutes, no remaining route can improve that time because
each road adds a nonnegative cost.

**Try Dijkstra’s algorithm in Python.** `heapq` keeps
the smallest entry ready to remove. Each entry stores total minutes,
the current site and the route so far. Python compares the minutes
first, then the site letters if the times tie.

`heappop(waiting)` removes the entry with the smallest time.
`heappush(waiting, entry)` adds a candidate. The dictionary `best`
keeps the fastest time found so far for each site. A new route can
improve that time while the older route is still in the queue.

```{code-cell} python
from heapq import heappop, heappush

# Each site lists its neighbors and the travel time in minutes.
roads = {
    "A": {"B": 3, "D": 9},
    "B": {"A": 3, "C": 2, "D": 3},
    "C": {"B": 2, "E": 3},
    "D": {"A": 9, "B": 3, "E": 4},
    "E": {"C": 3, "D": 4},
}

# Start at A with zero minutes traveled and one route to explore.
start, goal = "A", "D"
best = {start: 0}
waiting = [(0, start, start)]

# The heap returns the shortest pending route first.
while waiting:
    minutes, site, route = heappop(waiting)
    if minutes != best[site]:
        continue  # A faster route replaced this entry.

    # Stop once the fastest remaining route reaches the destination.
    if site == goal:
        print(" → ".join(route), minutes, "min")
        break

    # Keep the best time found so far for each neighbor.
    for neighbor, cost in roads[site].items():
        total = minutes + cost
        if neighbor not in best or total < best[neighbor]:
            best[neighbor] = total
            # Queue the improved time with its route for later use.
            heappush(waiting, (total, neighbor, route + neighbor))
```

Expected output

```text
A → B → D 6 min
```

The queue can hold two entries for D, one for the direct road
(9 minutes) and another for the route through B (6 minutes).
`best["D"]` holds 6. If the search ever removes the 9-minute entry,
the comparison with `best` sends it straight to `continue`. With D
as the goal, the search actually finishes at 6 before that happens. The diagram shows only the best pending time for each site.
Here each site name is one letter, so `route + neighbor` extends
`"AB"` to `"ABD"`. For longer names, keep a list or tuple of sites so
you can still tell where one name ends and the next begins.

**Try it.** Change the goal to E. Predict both routes before you
choose **Finish**. How much time can an extra hop save?

<details class="beyond-answer">
<summary>Check your prediction</summary>

| Route | Hops | Minutes |
|---|---:|---:|
| A → D → E | 2 | 9 + 4 = 13 |
| A → B → C → E | 3 | 3 + 2 + 3 = 8 |

The longer sequence saves five minutes. If every road took the same
time, minimizing hops would also minimize minutes.

</details>

[Python · Priority queues with heapq](https://docs.python.org/3.11/library/heapq.html) ·
[NetworkX · Shortest paths](https://networkx.org/documentation/stable/reference/algorithms/shortest_paths.html)

</details>
