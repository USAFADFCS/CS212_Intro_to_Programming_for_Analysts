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
before the assessment. Choose a skill below and rehearse it in a blank
file. **PA2 excludes pandas.**

| Skill | What you should be able to do |
|---|---|
| Modules and interfaces | Trace an import, call a function from another module and adapt a caller to a changed result. |
| Collections and algorithms | Select from nested records, preserve the required order and handle empty groups. |
| Objects and composition | Construct independent objects, trace their state across calls and use public methods to combine their results. |
| Testing and debugging | Design pytest assertions from a contract, check state changes and use a failure to guide a repair. |
| Refactoring | Extract a shared operation, update its callers and verify that their results and effects on inputs stay the same. |
| Maintainability (5 points) | Choose meaningful names, use accurate comments or docstrings and check formatting in all three files. |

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

| Lesson | PEX2 milestone |
|---|---|
| 21 | Checkpoint |
| 23 | Code due before class |
| 25 | Controlled code review |

**Next lesson** · [Transforming and aggregating data with pandas](lesson20.ipynb).
