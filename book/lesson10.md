# Lesson 10 · Programming Assessment 1

**90 minutes · Individual · 100 assessment points · USAFA GenAI Level 0**

:::{admonition} Assessment objectives
:class: learning-objectives

1. Design and implement a program that satisfies stated requirements.
2. Select appropriate data structures, control structures, and functions.
3. Process required inputs and files correctly.
4. Analyze and correct defects during implementation.
5. Apply decomposition, validation, and testing practices independently.
:::

## Assessment scope

Use the {ref}`Lesson 9 PA1 self-check <l09-pa1-self-check>` before the
assessment. Choose a skill you want to revisit and follow its link to
a worked example.

| Skill | What you should be able to do |
|---|---|
| Expressions and decisions | Choose operators, evaluate a condition and handle equality at a boundary. |
| Iteration and collections | Track state across records, work with strings and select a structure for the result. |
| Functions and files | Follow the supplied function signature, read a CSV header and combine records by key. |
| Testing and debugging | Derive expected results from the requirements. Test a supplied function before repairing it, then rerun the same tests. |

## Before the timer starts

1. Open the assigned PA1 repository in VS Code. Confirm that Python
   3.11.4, Ruff and the supplied checker are available.
2. Open the {download}`provided Python quick reference <downloads/python-quick-reference.pdf>`.
   This PDF is the only authorized reference. Close the TeachBook and
   other references before you begin.
3. Confirm the deadline and submission instructions with your instructor.
   Work independently. **GenAI Level 0** means no AI use. No collaboration
   or outside assistance is permitted.

## Work and submission

The **90 minutes include submission**. Edit only **`pa1.py`** and
**`cases.csv`**. Keep the supplied function signatures. Read each
task's requirements for the inputs you can assume, the values to
return and any errors you must handle.

1. **Check one task.** Save your work and run `python check.py --task N`,
   replacing `N` with the task number. Compare the expected and actual
   results for the same input. Rerun that task after a repair.
2. **Review your own tests.** A passing local check cannot confirm
   that every expected result in `cases.csv` is correct or that your
   tests cover every requirement. Check each case against the README.
3. **Check the complete submission.** Run the following commands from
   the PA1 repository root.

```sh
python check.py
ruff check pa1.py
ruff format --check pa1.py
```

**Submit both files.** Commit and push your changes. Before the
deadline, open the latest commit in your assigned GitHub repository
and verify that it contains your saved versions of `pa1.py` and
`cases.csv`.

## After PA1

Your instructor will release **PEX1** after PA1 closes. Use the PEX1
repository for that work.

| Lesson | PEX1 milestone |
|---|---|
| 12 | Checkpoint |
| 15 | Code due before class |
| 17 | Controlled code review |

**Next lesson** · [Modules and software reuse](lesson11.ipynb).
