# Lesson 19 · Programming Assessment 2

**90 minutes · Individual · 100 assessment points · USAFA GenAI Level 0**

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
before the assessment. Follow the link for a skill you want to rehearse,
then try it in a blank file.

| Skill | What you should be able to do |
|---|---|
| Modules and interfaces | Trace an import, call a function from another module and adapt a caller to a changed result. |
| Collections and algorithms | Select from nested records, preserve the required order and handle empty groups. |
| Objects and composition | Construct independent objects, trace their state across calls and use public methods to combine their results. |
| Testing and debugging | Design pytest assertions from a contract, check state changes and use a failure to guide a repair. |
| Refactoring and readability | Extract a shared operation while preserving the results and required effects on inputs. Use clear names and helpful comments. |

**PA2 excludes pandas.**

## Before the timer starts

1. Open the assigned PA2 repository in VS Code and verify that you can
   use the supplied Python 3.11.4 environment, pytest, Ruff and the checker.
2. Locate the {ref}`provided Python quick reference <course-syntax>`.
   It is the only authorized reference. Close the TeachBook and other
   references before you begin.
3. Confirm the deadline and submission instructions with your instructor.
   Work individually. **GenAI Level 0** means no AI use. No collaboration
   or outside assistance is permitted.

## Work and submission

The **90 minutes include submission**. Check the released README for the
files you may edit and the order of testing and repair. For each task,
identify what the caller supplies, what the function must return and
which objects it may change.

1. Preserve the supplied interfaces. Save your changes and run a single
   task with `python check.py --task N`, replacing `N` with its number.
2. Run `python -m pytest -q test_pa2.py` for your own tests. Trace each
   failure to the stated requirement. After a repair, rerun the test
   that exposed the problem.
3. Run `python check.py` for all public examples. Check style with Ruff
   and review your changes. Commit, push and verify the intended commit
   in the assigned GitHub repository **before the deadline**.

## After PA2

Your instructor will release **PEX2** after PA2 closes. Use the PEX2
repository for that work.

| Lesson | PEX2 milestone |
|---|---|
| 21 | Checkpoint |
| 23 | Code due before class |
| 25 | Controlled code review |

**Next lesson** · [Transforming and aggregating data with pandas](lesson20.ipynb).
