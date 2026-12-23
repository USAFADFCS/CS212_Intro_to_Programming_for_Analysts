# Lesson 19 · Programming Assessment 2

**90 minutes · Individual · 100 points · USAFA GenAI Level 0**

:::{admonition} Assessment objectives
:class: learning-objectives

1. Construct modular software using functions, modules, and classes.
2. Select appropriate algorithms and data structures for stated requirements.
3. Test and debug structured software.
4. Analyze and improve code through refactoring.
5. Interpret and extend unfamiliar code while preserving required behavior.
:::

## Assessment scope

Use the {ref}`Lesson 18 PA2 review and self-check <l18-pa2-self-check>`
before the assessment. Each skill below links to an earlier example.
Choose one, rehearse it in a scratch file, and close your materials
before the timer starts. **PA2 excludes pandas.**

| Skill | What you should be able to do |
|---|---|
| {ref}`Modules and interfaces <l11-compare-qualified-and-direct-imports>` | Trace an import, call a function from another module and adapt a caller to a changed result. |
| {ref}`Collections and algorithms <l14-keep-a-candidate-and-its-score-together>` | Select from nested records, preserve the required order and handle empty groups. |
| {ref}`Objects and composition <l13-test-a-replacement-through-the-caller>` | Construct independent objects, trace their state across calls and use public methods to combine their results. |
| {ref}`Testing and debugging <l15-arrange-act-and-assert>` | Design pytest assertions from a contract, check state changes and use a failure to guide a repair. |
| {ref}`Refactoring <l16-protect-both-callers-before-extracting-a-predicate>` | Extract a shared operation, update its callers and verify that their results and effects on inputs stay the same. |
| {ref}`Maintainability <swe-l16>` (5 points) | Choose meaningful names, use accurate comments or docstrings and check formatting in all three files. |

## Before the timer starts

1. Open the assigned PA2 repository in VS Code and verify that you can
   use the supplied Python 3.11.4 environment, pytest, Ruff and the checker.
2. Open the {download}`provided Python quick reference <downloads/python-quick-reference.pdf>`.
   This PDF is the only authorized reference. Close the TeachBook and other
   references before you begin.
3. Confirm the deadline and submission instructions with your instructor.
   Work individually. **GenAI Level 0** means no AI use. No collaboration
   or outside assistance is permitted.

## Work and submission

**The 90 minutes include submission.**

- **Edit only** `pa2.py`, `helpers.py` and `test_pa2.py`.
- **Keep the supplied interfaces.** Return results from your functions.
  Do not prompt for input or print answers.
- **Check one task.** Save your work and run `python check.py --task N`,
  replacing `N` with the task number.

**Write tests first where required.** Use the task’s pytest command
in the README to isolate its tests. Rerun them after each change.

| Before starting this work | Complete this step |
|---|---|
| Implement the class in Task 3 | Write the Task 2 tests. |
| Repair the caller in Task 6 | Run your regression tests against the supplied caller. |

A passing test shows agreement with your expectation on that input.
Check the expectation against the requirement.

**Check the complete submission.** Run these commands from the PA2
repository root.

```sh
python -m pytest -q test_pa2.py
python check.py
python -m ruff check pa2.py helpers.py test_pa2.py
python -m ruff format --check pa2.py helpers.py test_pa2.py
```

**Submit all three files before the deadline.** Changes saved only on
your computer will be missing from the submission.

<figure class="lesson-flow">
<figcaption>Confirm the submitted version</figcaption>
<ol>
<li><strong>Commit and push</strong><span>Include all three files.</span></li>
<li><strong>Open GitHub</strong><span>Find the submitted branch of your assigned repository.</span></li>
<li><strong>Verify</strong><span>Confirm the intended commit and inspect the contents of all three files.</span></li>
</ol>
</figure>

## After PA2

Your instructor will release **PEX2** after PA2 closes. Use the PEX2
repository for that work.

**PEX2 · Equipment reservations for training missions.** Two crews
may need the same item on the same day. Start with the catalog and a
single item’s schedule. Read the PEX2 `README.md` and run the supplied
catalog tests before editing.

**Which crew has the item at 09:00?** The interval exercise in HW2
counted both endpoints. A PEX2 reservation includes the start and
excludes the end.

1. Draw one booking from 08:00 to 09:00 and a second from 09:00 to 10:00.
2. Mark 08:59, 09:00 and 09:01. Which booking contains each minute?
3. Move the second start one minute earlier. Review
   {ref}`Lesson 2 on boundaries <l02-inclusive-and-exclusive-endpoints>`
   if the two cases look the same.

| Before the Lesson 21 checkpoint | Question to answer with your own example |
|---|---|
| {ref}`Separate lists and shared objects <l13-copy-the-layout-while-sharing-the-tiles>` | What should a second lookup show after you remove an item from a returned list? What if you reserve the item instead? |
| {ref}`Indexed lookups <l14-building-and-using-an-index>` | Which work is done once when the catalog is built? What work should a later lookup reuse? |
| {ref}`State before and after a call <l15-capture-the-earlier-state>` | How could you tell if a rejected booking still changed the schedule? |

Commit and push Tasks 1 and 2 for the checkpoint. Be ready to show
the index in use, run the catalog tests and demonstrate an overlap
and an exact handoff. The scheduler can still be unfinished.

**When you start the scheduler**, read the supplied `Mission` and `Decision`
fields using {ref}`Lesson 18’s record example <l18-read-a-supplied-record-class>`. Trace one
{ref}`greedy choice <l14-when-an-early-choice-closes-off-a-later-one>` through a small schedule.
Which later choices are still possible? For the follow-up table,
revisit {ref}`Lesson 17 on selecting rows and columns <l17-read-row-and-column-selectors-from-left-to-right>`.
Predict the IDs you expect to see before running the selection.

| Lesson | PEX2 milestone |
|---|---|
| 21 | Checkpoint |
| 23 | Code due before class |
| 25 | Controlled code review |

**Next lesson** · [Transforming and aggregating data with pandas](lesson20.ipynb).

(l19-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-19">
<summary><strong>Where does the lake end?</strong><span>Optional · Ungraded · 5 min · After PA2 closes</span></summary>

**Explore after PA2 closes.** A simulated satellite map shows two basins
that touch at one corner. Should they count as one lake? A **flood fill**
starts at one pixel and colors every water pixel it can reach by following
a rule for which pixels are neighbors.

- **4 neighbors** · Move up, down, left or right.
- **8 neighbors** · Allow the four diagonal moves too.

**Predict, then play.** Start at the ring in the left basin. Choose **Play**
and watch where the gold stops. Switch to **8 neighbors** and play again.
Will the little pond at the top right turn gold?

**Change the start.** Click a water pixel or use **Start** to choose a
`(row, column)` pair. Count from zero at the upper left. Switching rules
keeps your starting pixel. **Reset** restores the original map settings.

<div class="algorithm-trace" data-trace="region" role="group" aria-label="Flood fill on a simulated lake map">
<p>From (3, 3), four neighbors reach the left basin. Eight neighbors also reach the right basin across the corner between (5, 10) and (6, 11). Land separates the small pond from both. Use the Python map below to try each rule.</p>
</div>

**How does the color spread?** This fill uses **breadth-first search**.
It checks pixels in order of the fewest moves from the start. Choose
**Reset**, then **Next** to follow one pass through the loop.

1. Take the oldest pixel from the front of the queue with `popleft()`.
2. Check its neighbors. Skip land, positions outside the map and pixels already in `seen`.
3. Color each new water pixel gold, record it in `seen` and `append` it to the back of the queue.

A gold pixel counts as soon as you **find** it. A dot means it is still
**waiting** for its turn to check neighbors. Recording a pixel immediately
keeps two neighbors from adding it twice. Use an unbounded `deque` here.
The {ref}`limited history in Lesson 8 <l08-beyond>` discarded old entries.
Here that could lose a path to part of the lake.

**Try the same map in Python.** Copy this into a fresh VS Code file.
Each string is one row. `"1"` means water and `"0"` means land. The pair
`(dr, dc)` gives the change in row and column. For example, `(-1, 0)`
moves up one row in the same column.

```python
from collections import deque

image = [
    "000000000000000000",
    "000110000000001100",
    "001111100000001000",
    "011111111000000000",
    "001101111100011000",
    "001111111110111100",
    "000111110001111110",
    "000011100000111100",
    "001111000000011000",
    "000110000000000000",
    "000000000000000000",
]
start = (3, 3)
moves = [(-1, 0), (1, 0), (0, -1), (0, 1)]
# Uncomment the next line for eight neighbors.
# moves += [(-1, -1), (-1, 1), (1, -1), (1, 1)]

pending = deque([start])
seen = {start}

while pending:
    row, col = pending.popleft()
    for dr, dc in moves:
        r, c = row + dr, col + dc
        if 0 <= r < len(image) and 0 <= c < len(image[0]):
            if image[r][c] == "1" and (r, c) not in seen:
                seen.add((r, c))
                pending.append((r, c))

print(len(seen))
```

Expected output with four neighbors

```text
45
```

The bounds check matters because an index of `-1` would wrap around to the
opposite edge. The code assumes a rectangular map and a start on water.
When the queue empties, every pixel in `seen` has had a turn.

**Try it.** Uncomment the line that adds diagonal moves. Compare the
count with **Finish** for the same rule and starting pixel. Then try
`start = (1, 14)` in the small pond. Does the rule still matter?

<details class="beyond-answer">
<summary>Check your prediction</summary>

| Start | 4 neighbors | 8 neighbors |
|---|---:|---:|
| Left basin `(3, 3)` | 45 | 63 |
| Right basin `(6, 13)` | 18 | 63 |
| Small pond `(1, 14)` | 3 | 3 |

The diagonal step from `(5, 10)` to `(6, 11)` connects the two basins.
The pond has a gap of land even along the diagonals. The map stayed the
same. Only the definition of a neighbor changed.

</details>

[Python · Using a queue](https://docs.python.org/3.11/tutorial/datastructures.html#using-lists-as-queues)

</details>
