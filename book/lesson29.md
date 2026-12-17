# Lesson 29 · Programming Assessment 3

**90 minutes · Individual · 100 assessment points · USAFA GenAI Level 0**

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

SQL and the Lesson 30 exploratory studio are outside PA3. The notebook
controls are supplied. You can test the chart function directly from
Python without building an interface.

## Before the timer starts

1. Open the assigned PA3 repository in VS Code. Confirm that the supplied
   Python 3.11.4 environment has pandas, Plotly, pytest and Ruff. Select
   that environment as the kernel if using the ipywidgets preview.
2. Locate the **provided Python quick reference** for PA3. It is the
   only authorized reference. Close the TeachBook, practice work and
   other references. Disable AI completion.
3. Confirm the deadline and submission instructions with your instructor.
   Work individually. **GenAI Level 0** means no AI use. No collaboration
   or outside assistance is permitted.

## Work and submission

**The 90 minutes include submission.** Use the released README to identify
the files you may edit, the inputs and outputs each task requires and
the order in which to run any required tests.

1. Save your Python files and run `python check.py`. Read each failure
   against the corresponding requirement. You can work on the tasks
   independently.
2. Run `python -m pytest -q test_student.py` to check your tests against
   your code. The supplied `app.ipynb` is an optional preview. Restart
   its kernel and run all cells after editing the chart function.
3. Run the full checker again. Check style with Ruff, inspect the saved
   changes, commit and push. Verify the intended commit in the assigned
   GitHub repository **before the deadline**.

## After PA3

Your instructor will release **PEX3** after PA3 closes. Use the PEX3
repository to explore how officer preferences and billet fit affect a
greedy assignment. The notebook and Streamlit dashboard share the same
analysis functions. Follow the PEX3 README to install
Streamlit after release. Keep your HW6 practice folder for the Lesson 30
notebook.

| Lesson | PEX3 milestone |
|---|---|
| 31 | Checkpoint |
| 33 | Code due before class |
| 35 | Controlled code review |

**Next lesson** · [Exploratory programming with data](lesson30.ipynb).
