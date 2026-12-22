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

The **90 minutes include submission**. Edit only **`pa2.py`, `helpers.py`
and `test_pa2.py`**. Keep the supplied interfaces. Return results from
your functions. Do not prompt for input or print answers.

1. **Check one task.** Save your work and run `python check.py --task N`,
   replacing `N` with the task number.
2. **Write tests first where required.** Write the Task 2 tests before
   implementing the class in Task 3. In Task 6, run your regression tests
   against the supplied caller before repairing it. Use the task’s pytest
   command in the README to isolate those tests. Rerun them after each
   change. A passing test only tells you that the code and your expectation
   agree on that input. Check the expectation against the requirement.
3. **Check the complete submission.** Run these commands from the PA2
   repository root.

```sh
python -m pytest -q test_pa2.py
python check.py
python -m ruff check pa2.py helpers.py test_pa2.py
python -m ruff format --check pa2.py helpers.py test_pa2.py
```

**Submit all three files.** Commit and push your work. Before the
deadline, open the submitted branch of your assigned GitHub repository.
Verify that the remote commit matches your intended version and check
the contents of all three files. Changes saved only on your computer
will be missing from the submitted version.

## After PA2

Your instructor will release **PEX2** after PA2 closes. Use the PEX2
repository for that work.

**PEX2 · Equipment reservations for training missions.** Two crews
may need the same item on the same day. Start with the catalog and a
single item’s schedule. Read the PEX2 `README.md` and run the supplied
catalog tests before editing.

**Which crew has the item at 09:00?** The interval exercise in HW2
counted both endpoints. A PEX2 reservation includes the start and
excludes the end. Draw one booking from 08:00 to 09:00 and a second
from 09:00 to 10:00. Mark 08:59, 09:00 and 09:01 on the line. Which
booking contains each minute? Then move the second start one minute
earlier. Review {ref}`Lesson 2 on boundaries <l02-inclusive-and-exclusive-endpoints>` if the two cases look the same.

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
