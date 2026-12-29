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
## Assessment scope

**Before class** · Review {ref}`vocabulary and syntax <l28-review-tools>`
in Lesson 28, then try the {ref}`PA3 self-check <l28-pa3-self-check>`
in a scratch file. Close the file and the TeachBook before the timer starts.

| Skill | What you should be able to do |
|---|---|
| {ref}`Data input and validation <l22-distinguish-missing-unreadable-and-out-of-range-data>` | Keep the zeros in a text ID such as `"007"`. Distinguish a measured zero from a missing value and explain which records survive each rule. |
| {ref}`Combining <l21-count-matched-pairs-and-unmatched-rows>` and {ref}`summarizing <l20-follow-a-row-into-a-summary>` | Check how many rows match each key. If two rows share an ID, explain how counting rows and counting distinct IDs differ. Define one summary row and order ties. |
| {ref}`Modular pipelines <l23-give-each-function-one-reason-to-change>` | Separate reading, transformation and output. Check which columns an empty result must still provide. |
| {ref}`Reading an API <l25-read-a-signature-alongside-its-documentation>` | Read a supplied interface. Predict whether a call returns one value per row or per group and identify the labels on the result. |
| {ref}`Interactive figures <l28-rehearse-a-control-change>` | Explain how changing a control changes the data in a returned Plotly figure. Check the labels and what happens for an empty selection. |
| {ref}`Testing and repair <l27-protect-the-repair>` | {ref}`Judge supplied code <l27-review-supplied-code>` against a requirement. Use a small independent test to trace a failure and verify a repair. |
| {ref}`Maintainability <swe-l16>` (5 points) | Use clear names and useful comments or docstrings. Check the style and formatting of all three submitted files. |

Before class, try one of the decisions from Lesson 27 on your own.
Two tables have the same total. What would you compare next?
Checking one label and its count can expose a swap that the total
misses. During PA3, you’ll choose your own test case, predict its
result and check the repair independently.

SQL and the Lesson 30 exploratory studio are outside PA3. The notebook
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

## Work and submission

The **90 minutes include submission**. Edit only **`analysis.py`,
`pipeline.py` and `test_student.py`**. Each task receives independent
inputs. Keep your functions independent of your answers to other tasks.

1. **Check the behavior.** Use the README to identify the required
   columns, row order and return values. Save your work before running
   the checker. For example, `python check.py --task 1` runs the first
   public example. Compare a failure with the written requirement.
2. **Test the chart directly.** Call the chart function and inspect the
   returned figure. The supplied `app.ipynb` is an optional preview. If you use it after editing a Python file, restart the kernel
   and run all cells to load the saved version of your function.
3. **Check the complete submission.** Run these commands from the PA3
   repository root.

```sh
python check.py
python -m pytest -q test_student.py
python -m ruff check analysis.py pipeline.py test_student.py
python -m ruff format --check analysis.py pipeline.py test_student.py
```

The checker runs supplied examples. Pytest runs the tests you wrote.
Ruff reports style and formatting issues. Save any corrections, rerun
the checks, then commit and push. Before the deadline, verify that the
intended commit and all three files appear in your assigned GitHub repository.

## After PA3

### Start PEX3

**PEX3 · Staff the travel desk** opens after the assessment. One
desk serves both arrivals and departures. Can a schedule based on
past disruptions cover more affected events than one based on total
traffic?

- **Data.** Use the March 22–31 extract in the PEX3 repository and the supplied **local support time** to place events in a shift.
- **Fair comparison.** Hold the airport, eligible hours and shift budget fixed.

**Before seeking help**, write your own prediction for the small
example in `analysis.ipynb` and describe one function’s inputs and
return value in `DESIGN.md`. Follow the PEX3 instructions for Level 4
assistance or the supplied alternative. Record your evaluation in
`DOCUMENTATION.md`.

| Lesson | Next step |
|---|---|
| 30 | Keep the HW6 clone for local notebook practice. Switch to PEX3 for the short trial with a changed setting. |
| 31 | Push the hourly summary, ranked windows, saved prediction and verification. Run `python check.py --checkpoint` in PEX3. |
| 33 | Submit code, notebook, tests and documentation **before class**. |
| 35 | Explain your submitted work in the controlled code review. |

### Check the supplied program

| Decision | Why it matters | Revisit |
|---|---|---|
| Which hours are present? | If 08:00 is missing, 07:00 and 09:00 appear next to each other in the table even though they are two hours apart. | {ref}`Lesson 20 on absent groups <l20-look-up-a-category-that-might-be-absent>` |
| Which events belong in each shift? | For a shift that ends at 09:00, check which shift gets an event at exactly 09:00. | {ref}`Lesson 22’s boundary checks <l22-include-or-exclude-each-endpoint-explicitly>` |
| Which options remain? | Choosing 07:00–09:00 rules out both 06:00–08:00 and 08:00–10:00 because each overlaps it. | {ref}`Lesson 14’s greedy choice <l14-when-an-early-choice-closes-off-a-later-one>` |

**Review a suggestion.** Apply {ref}`Lesson 27’s evidence check <l27-pipeline>`
to a proposed schedule change. Suppose both schedules use the same
number of shifts. One covers three additional affected arrivals but
misses two affected departures that the original covered. The net
gain is one affected event. Would the headline “three more covered”
be defensible? It counts only the gain. Report both the net change
and which events lose coverage. The event counts alone can’t tell you how many travelers were on each flight.

**Start in VS Code.** Open the **PEX3** folder, read `README.md` and
select the course interpreter. In a new terminal at the PEX3 root, run

```sh
python -m pip install -r requirements.txt
python monitor.py
python -m pytest -q test_baseline.py
```

<figure class="lesson-flow">
<figcaption>Check the starting point before editing</figcaption>
<ol>
<li><strong>Install</strong><span><code>-r</code> tells pip to use the supplied <code>requirements.txt</code>. Keep that file.</span></li>
<li><strong>Run the monitor</strong><span>Look for both directions at each airport.</span></li>
<li><strong>Test the baseline</strong><span>Expect both tests to pass before you change the program.</span></li>
</ol>
</figure>

An entry like `pandas==2.2.3` requests a specific version so someone
else can reproduce the environment. Revisit
{ref}`Lesson 23 <l23-keep-source-configuration-and-output-separate>`.

(trace-the-streamlit-preview)=
### Trace a slider value through a Streamlit rerun

A control can change what a reader sees while leaving the source
table intact. Streamlit runs a Python script and displays its output
in a browser. In {ref}`Lesson 26 <l26-read-the-supplied-notebook-callback>`, a
control triggered a callback. Here
[Streamlit reruns the script](https://docs.streamlit.io/develop/concepts/architecture/widget-behavior#order-of-operations)
when the slider changes.

Open the supplied `app.py`. The import `import streamlit as st` gives the
module the short name `st`. Find the function `render`. The line
`rows = st.slider("Rows to preview", 1, 10, 3)` names the control,
allows 1 through 10 rows and starts at 3. The next line gives
`flights.head(rows)` to `st.dataframe` for display. Follow the value
of `rows` before changing any code.

<figure class="lesson-flow">
<figcaption>Follow the preview setting through one run</figcaption>
<ol>
<li><strong>Move the slider</strong><span>Select 3 rows in the browser.</span></li>
<li><strong>Read the setting</strong><span><code>st.slider</code> returns <code>3</code> as the value of <code>rows</code>.</span></li>
<li><strong>Build the preview</strong><span><code>flights.head(rows)</code> returns up to three records from the start of the table.</span></li>
</ol>
</figure>

Predict the preview for this five-event training sample. The supplied
project file is larger.

| Event | Direction | Support time |
|---|---|---|
| A | Arrival | 07:05 |
| B | Departure | 07:12 |
| C | Arrival | 07:40 |
| D | Arrival | 08:10 |
| E | Departure | 08:15 |

The slider sets a **preview size**. Does lowering it discard events
from the source? First test the table operation on its own.
Here `rows = 3` stands in for the slider’s return value. Predict
both the visible IDs and the two lengths.

```{code-cell} python
import pandas as pd

# Represent each arrival or departure as one row.
flights = pd.DataFrame({
    "event": ["A", "B", "C", "D", "E"],
    "direction": [
        "Arrival", "Departure", "Arrival", "Arrival", "Departure"
    ],
    "support": ["07:05", "07:12", "07:40", "08:10", "08:15"],
})

# Limit the displayed rows while retaining the source data.
rows = 3
preview = flights.head(rows)

# Compare the source size with the IDs currently on screen.
print("Source", len(flights))
print("Shown", len(preview))
print("IDs", preview["event"].tolist())
```

Output for the training sample

```text
Source 5
Shown 3
IDs ['A', 'B', 'C']
```

`flights.head(3)` returns a DataFrame with the first three events.
The original `flights` still contains D and E. Count `len(preview)`
to describe the screen and `len(flights)` to describe the source.

Try the same distinction below. First change the number of rows
on screen. Then add an event to the sample and check both counts.

<div id="preview-size" class="predict-change" data-context="Travel desk preview" role="group" aria-label="Travel desk preview prediction">
<div class="predict-source">
<strong data-question>Which count changes?</strong>
<table data-inputs aria-label="Travel desk preview">
<thead><tr><th scope="col">View</th><th scope="col">available</th><th scope="col">rows</th></tr></thead>
<tbody>
<tr><th scope="row">Desk</th><td>5</td><td>3</td></tr>
</tbody>
</table>
<table data-measures aria-label="Starting results">
<thead><tr><th scope="col">Result</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>Source</code></th><td><code>len(flights)</code></td><td>5</td></tr>
<tr><th scope="row"><code>Shown</code></th><td><code>len(flights.head(rows))</code></td><td>3</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="Desk" data-column="rows" data-value="5" data-after="5 5">
<strong>Move the slider from 3 to 5.</strong>
<span>All five events are now visible. The source still contains the same five events.</span>
</li>
<li data-row="Desk" data-column="available" data-value="6" data-after="6 5">
<strong>Imagine a later export adds event F at the end.</strong>
<span>The source grows to 6. The first five events still fill the preview, so F stays out of view.</span>
</li>
<li data-row="Desk" data-column="rows" data-value="3" data-after="6 3">
<strong>Return the slider to 3.</strong>
<span>The preview again shows A, B and C. All six records remain available to the program.</span>
</li>
</ol>
</div>
</div>

**Try the supplied app.** Leave the data file unchanged.

1. Run the Streamlit command in the PEX3 README. Record the airport, direction and support time in the first three displayed rows. The letters A–E belong only to the five-event example above.
2. Move **Rows to preview** from 3 to 5 and back to 3. Do the same three events return? If the source had only two rows, how many could you see with the slider at 5?
3. Stop the preview with **Ctrl+C** in its terminal.

**Check your prediction.** Returning to 3 restores the first three
rows you recorded. The slider leaves the source order unchanged. With only two
events, `head(5)` would show both of them. The setting is an upper limit.

**Next lesson** · [Exploratory programming with data](lesson30.ipynb).

(l29-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-29">
<summary><strong>Is the most direct route the fastest?</strong><span>Optional · Ungraded · 5 min · After PA3 closes</span></summary>

**Explore after PA3 closes.** A shuttle takes a sensor kit between
test sites. As with the shift comparison, the result depends on what
you choose to optimize. A trip from A to D takes nine minutes on the direct road.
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
