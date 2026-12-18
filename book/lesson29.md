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

## Assessment scope

Use the {ref}`Lesson 28 PA3 review and self-check <l28-pa3-self-check>`
before the assessment. Follow the links there to rehearse individual
skills in a scratch file.

| Skill | What you should be able to do |
|---|---|
| Data input and validation | Preserve identifiers, distinguish missing values from zero and explain which records survive each rule. |
| Combining and summarizing | Check how many rows match each key. Decide what one summary row represents, what to count and how to order ties. |
| Modular pipelines | Separate reading, transformation and output. Check which columns an empty result must still provide. |
| Reading an API | Use a supplied interface to predict the shape, labels and values of a result. |
| Interactive figures | Respond to control values, return a labeled Plotly figure and handle a selection with no data. |
| Testing and repair | Design small independent tests, trace a failing case and verify a repair without breaking other behavior. |
| Maintainability (5 points) | Use clear names and useful comments or docstrings. Check the style and formatting of all three submitted files. |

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
   the checker. Compare each failure with the corresponding requirement.
2. **Test the chart directly.** The supplied `app.ipynb` is an optional
   preview. If you use it after editing a Python file, restart the kernel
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

**PEX3** opens after PA3. Use its repository and README for the assignment
and setup instructions. Keep your local HW6 clone for the Lesson 30
practice notebook.

| Lesson | PEX3 milestone |
|---|---|
| 31 | Checkpoint |
| 33 | Code due before class |
| 35 | Controlled code review |

**Next lesson** · [Exploratory programming with data](lesson30.ipynb).
