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
before the assessment. Follow a skill link below and trace its example
in a scratch file. Predict the return value and any changes to the input,
then compare your prediction with the result. Before the timer starts,
close the scratch file and the TeachBook. **PA2 excludes pandas.**

| Skill | What you should be able to do |
|---|---|
| {ref}`Modules and interfaces <l11-compare-qualified-and-direct-imports>` | Trace an import and call a function from another module. Explain how the caller would use a pair of values if it previously received one. |
| {ref}`Collections and algorithms <l14-keep-a-candidate-and-its-score-together>` | Select from nested records, preserve the required order and handle empty groups. Check what the ordering rule says about a tie. |
| {ref}`Objects and composition <l13-test-a-replacement-through-the-caller>` | Construct two independent objects. Change one through a public method, check both states and combine their results. |
| {ref}`Testing and debugging <l15-arrange-act-and-assert>` | Design pytest assertions from a contract. If a method must reject a change, check its result and the object’s state before diagnosing a failure. |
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

**For PA2, write tests first where required.** Use the task’s pytest command
in the README to isolate its tests. Rerun them after each change.

| Before starting this work | Complete this step |
|---|---|
| Implement the class in Task 3 | Write the Task 2 tests. |
| Repair the caller in Task 6 | Run your regression tests against the supplied caller. |

For Task 6, keep the result of your first run. After the repair, run
the same tests on the same inputs. If a test passed both times, check
which part of the requirement that input exercises. A passing test can
still miss the defect.

**Check the complete submission.** From the PA2 repository root, run
your tests, then the course checker. The final two commands check all
three files for lint and formatting issues. `format --check` reports
which files would change and leaves them untouched.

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

**PEX2 · Equipment reservations for training missions** opens after PA2
closes. Two crews need the same camera. A reservation system must
distinguish an exact handoff from an overlap.

Open the PEX2 repository and read `README.md`. You write the code in
the three empty Python files. The checker runs from the terminal.

| File | Responsibility |
|---|---|
| `equipment.py` | Represent equipment and its reservations. |
| `scheduler.py` | Schedule requests and answer the follow-up query. |
| `test_student.py` | Test the required behavior with pytest. |

Run these commands from the PEX2 repository root.

```sh
python check.py --setup
python check.py --task 1
```

Setup should pass. Task 1 reports `UNFINISHED` because `Resource` is
still missing. After Task 1A, rerun the second command. The item check
can pass while the catalog is still unfinished.

<figure class="lesson-flow">
<figcaption>PEX2 · Tasks 1, 2 and 3A</figcaption>
<ol>
<li><strong>Read the rule</strong><span>Identify the inputs, the result and what can change.</span></li>
<li><strong>Implement</strong><span>Write the class or method for this task.</span></li>
<li><strong>Test</strong><span>Choose your own inputs. Write and run your pytest test.</span></li>
<li><strong>Verify</strong><span>Run the supplied checks and investigate any differences.</span></li>
</ol>
</figure>

For example, build the indexed catalog in 1B. In 1C,
{ref}`write and run your test <l15-arrange-act-and-assert>` using the
lookup rules to decide which items belong in the result. Copying the
program’s output into the test could hide a mistake.

**When is the camera free?** Crew A books a camera from 08:00 to 09:00.
Crew B can start at 09:00 because a booking excludes its end time.
If B requests 08:59 to 10:00 instead, the one-minute overlap rules out
B’s whole request. The camera is still free at 09:00. Review
{ref}`inclusive and exclusive endpoints in Lesson 2 <l02-inclusive-and-exclusive-endpoints>`.

| Before the Lesson 21 checkpoint | Question to answer with your own example |
|---|---|
| {ref}`How Python calls an initializer <l12-how-python-calls-dunder-methods>` | When you create an item, which values should you be able to read back from it? |
| {ref}`Separate lists and shared objects <l13-copy-the-layout-while-sharing-the-tiles>` | What should a second lookup show after you remove an item from a returned list? What if you reserve the item instead? |
| {ref}`Indexed lookups <l14-building-and-using-an-index>` | Which work is done once when the catalog is built? What work should a later lookup reuse? |
| {ref}`State before and after a call <l15-capture-the-earlier-state>` | How could you tell if a rejected booking still changed the schedule? |

For the scheduler, use the {ref}`greedy choice from Lesson 14 <l14-when-an-early-choice-closes-off-a-later-one>`
to reason about how one booking affects a later request. Record your
predictions for Task 3B in `DESIGN.md` Question 3 before implementing
the second policy. For the follow-up table, revisit
{ref}`row and column selection <l17-read-row-and-column-selectors-from-left-to-right>`.

| Lesson | PEX2 milestone |
|---|---|
| 21 | Push Tasks 1–2 and both tests for the checkpoint. Be ready to explain the index and the handoff rule. `scheduler.py` can still be empty. |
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

**Why does the color spread in layers?** This flood fill is equivalent
to **breadth-first search (BFS)** on a graph. Think of each water pixel
as a point in the graph and each allowed move between water pixels as
a connection. Choosing four or eight neighbors changes the connections.

Both the animation and the Python loop give the oldest waiting pixel
the next turn. This **queue** makes the search check all pixels one
move away before checking any two moves away. At first only the
starting pixel is waiting. Choose **Reset**, then **Next** to follow
one pass through the loop.

<figure class="lesson-flow">
<figcaption>One pass through the queue</figcaption>
<ol>
<li><strong>Take a turn</strong><span>Remove the oldest waiting pixel with <code>popleft()</code>.</span></li>
<li><strong>Check neighbors</strong><span>Skip positions outside the map, land and pixels already in <code>seen</code>.</span></li>
<li><strong>Record new water</strong><span>Color each new water pixel gold, add it to <code>seen</code> and put it at the back of the queue.</span></li>
</ol>
</figure>

Starting at `(3, 3)` with four neighbors, the first pass finds water
above, below, left and right. You now have five gold pixels and four
waiting in the queue. The starting pixel has already had its turn.

A gold pixel counts as soon as you **find** it. A dot means it is still
**waiting** for its turn to check neighbors. Recording a pixel immediately
keeps two neighbors from adding it twice. For example, both `(2, 3)`
and `(3, 2)` can reach `(2, 2)`. The first to find it adds it to `seen`.
The next one skips it.

The Python version uses a `deque`, a double-ended queue. Here `append`
adds to the right end and `popleft` removes from the left. `pending` holds pixels waiting for a turn.
`seen` includes both waiting pixels and those you’ve finished checking.
Create `pending` without a length limit. The
{ref}`limited history in Lesson 8 <l08-beyond>` discarded old entries.
Discarding a waiting pixel here could cut off the only path to part
of the lake.

**Try the same map in Python.**
Each string is one row. `"1"` means water and `"0"` means land. The pair
`(dr, dc)` gives the change in row and column. For example, `(-1, 0)`
moves up one row in the same column.

The starting pixel `start = (3, 3)` is one pair. In `deque([start])`,
the list holds that single pair, so the first `popleft()` returns both
coordinates together. Writing `deque(start)` would queue the two numbers
separately. The set `{start}` also holds one pixel.

```{code-cell} python
from collections import deque

# Each string is one image row. A 1 marks a pixel we can fill.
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

# Use (row, column) positions and start with shared edges.
start = (3, 3)
moves = [(-1, 0), (1, 0), (0, -1), (0, 1)]
# Uncomment the next line for eight neighbors.
# moves += [(-1, -1), (-1, 1), (1, -1), (1, 1)]

# Count the starting pixel as soon as it enters the queue.
pending = deque([start])
seen = {start}

while pending:
    # Take the next pixel in the order it was discovered.
    row, col = pending.popleft()

    for dr, dc in moves:
        r, c = row + dr, col + dc
        # Check the image bounds before indexing the row or column.
        inside = 0 <= r < len(image) and 0 <= c < len(image[0])
        if not inside:
            continue

        # Queue only connected pixels we have not seen yet.
        if image[r][c] == "1" and (r, c) not in seen:
            # Mark it now to prevent duplicate entries.
            seen.add((r, c))
            pending.append((r, c))

# Count distinct pixels reached from the starting position.
print(len(seen))
```

Expected output with four neighbors

```text
45
```

The `inside` check comes before `image[r][c]`. If the position is
outside the map, `continue` skips to the next neighbor. A step up from
row 0 gives `r = -1`.
Without the lower bound, Python would look at the last row and might
connect opposite edges of a map. This example assumes a rectangular
map and a starting pixel on water.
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
That single step opens a path to all 18 pixels on the right, giving
`45 + 18 = 63`. Even a diagonal step from the small pond can’t reach
either basin, so both rules count just its three pixels.

</details>

**What if you needed a route across the lake?** Flood fill asks which
pixels belong to the lake. Finding a route to one particular pixel
gives the search a destination.

| Search | Which pixel gets the next turn? | What would you see on the lake? |
|---|---|---|
| [Breadth-first search (BFS)](https://cs50.harvard.edu/ai/notes/0/#breadth-first-search) | The oldest pixel in the queue. | The search spreads in layers. The first arrival at a pixel takes the fewest moves. |
| [Depth-first search (DFS)](https://cs50.harvard.edu/ai/notes/0/#depth-first-search) | Follow one path until you run out of new neighbors, then backtrack. | A narrow path can reach the far shore while nearby water is still unexplored. |
| [A* search](https://cs50.harvard.edu/ai/notes/0/#a-search) (“A-star”) | Choose the smallest sum of the cost so far and the estimated cost to the destination. | An estimate of the remaining distance can guide the search toward a dock. |

Let BFS and DFS finish exploring from the same start with the same
neighbor rule. Both fill the same water, even though the order differs.
In the [interactive A* demonstration](https://www.redblobgames.com/pathfinding/a-star/introduction.html#astar),
open a gap in the wall and watch how the route changes.

[Python · Using a queue](https://docs.python.org/3.11/tutorial/datastructures.html#using-lists-as-queues)

</details>
