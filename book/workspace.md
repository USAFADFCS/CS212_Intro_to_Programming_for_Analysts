# Workspace help

## Quick links

| Topic | Go to |
|---|---|
| Getting started | {ref}`Install the tools <install-vscode>` · {ref}`Clone HW1 <git-first-copy>` · {ref}`Check your workspace <check-python-support>` |
| Running Python | {ref}`Live Code in the browser <browser-live>` · {ref}`Package installs by lesson <course-packages>` · {ref}`Jupyter in VS Code <local-kernel-setup>` |
| Assignments | {ref}`Homework and practice checks <course-homework>` · {ref}`Git and GitHub <l01-git>` |
| PA self-checks | {ref}`PA1 · Lesson 9 <l09-pa1-self-check>` · {ref}`PA2 · Lesson 18 <l18-pa2-self-check>` · {ref}`PA3 · Lesson 28 <l28-pa3-self-check>` |
| Assessment scope | [PA1](lesson10.ipynb) · [PA2](lesson19.ipynb) · [PA3](lesson29.ipynb) · [GR](lesson38.md) |

(browser-live)=
## Run browser experiments

1. Open a lesson with runnable code and choose **Live Code** from the rocket menu.
2. Wait for **Python interaction ready!**, then use **run** beneath a cell.
3. Change an input or expression and run the cell again. Compare the result with
   your prediction.

**Which examples can I run?** Look for **run** beneath the code after
Live Code starts. You can begin with any of these examples, even if you
arrived from search. When a lesson explores notebook memory, follow
the numbered cells in order. A listing without **run** shows a fragment
to read or code to use in the named file, terminal or VS Code notebook.

The runtime needs a network connection to start. If it does not start, copy the
example into a scratch `.py` file and run it in VS Code. For examples that
write files, use a separate empty folder to protect your own data. Browser
edits are temporary. Save work you want to keep in VS Code.

**Files in examples.** If a cell reads a sample CSV or text file,
Live Code opens it from the lesson. You can inspect the original lines
beside the code without starting Python. The preview stays unchanged
when you edit the cell. For VS Code, use **Download** and keep the
path shown above the preview. For example, place `items.csv` in a
`raw` subfolder and run your script from the folder containing `raw`.
Output files are created by the examples. To inspect a changed result,
read back the file in the same session.

**Python modules.** A browser cell that imports a lesson module uses
the version shown in the chapter. For a local run, download the module
beside the caller in your scratch folder. Browser edits and your saved
VS Code files are separate.

**A warning on the first pandas import.** If Live Code displays a
`DeprecationWarning` about PyArrow, look below it for the result.
These examples run without installing PyArrow. A traceback ending
in an exception means the cell stopped before it finished.

The interactive charts on Lessons 24, 30, 32 and 35 use the data printed in those
chapters. Explore them directly. Run the Plotly and ipywidgets Python examples
in your VS Code notebook. The browser experiments use ordinary Python and pandas
to check the calculations behind those displays.

In Lesson 1’s cutoff experiment, run Cell 1 before Cell 2. If you change
the cutoff, rerun both cells to update the result.

(course-homework)=
## Homework and lesson practice

Accept the **Classroom50 assignment invitation** provided by your instructor, then
clone your assigned homework repository into VS Code. Each repository includes
both the graded homework and a `practice/` directory.

| Repository | Graded homework | Lesson practice |
|---|---|---|
| HW1 | Lessons 1–3 | Lessons 1–3 |
| HW2 | Lessons 4–8 | Lessons 4–9 |
| HW3 | Lessons 11–13 | Lessons 11–13 |
| HW4 | Lessons 14–17 | Lessons 14–18 |
| HW5 | Lessons 20–22 | Lessons 20–22 |
| HW6 | Lessons 23–27 | Lessons 23–28, 30–32 and 35–37 |

The repository’s `README.md` links to the files for each lesson. A cue
such as **Try P5.2** points to an ungraded activity in `practice/lesson05.md`.
The graded Lesson 5 instructions are in `lesson05.md` at the repository root.
Save the file you edited and run the matching check from that root folder.

| Check | Practice | Graded homework |
|---|---|---|
| One task | `python check.py --task P5.2` | `python check.py --task 5.2` |
| One lesson | `python check.py --practice 5` | `python check.py --lesson 5` |

Check one lesson at a time while you work. Before submitting, run
`python check.py` for all graded tasks. Record assistance for each lesson
and complete any task-specific entries in `DOCUMENTATION.md`. Review your
changes, commit and push. Verify the files and commit ID in your assigned
GitHub repository before the deadline.

After submitting HW2, HW4 or HW6, keep using its practice folder locally for
L9, L18 or L28 respectively. Return to HW6 for L30–32 and L35–37. Keep submitted homework unchanged. Use the team repository for project work.

(course-packages)=
## Python packages by lesson

Select your course Python 3.11.4 interpreter in VS Code, then open **Terminal → New Terminal**.
In the {ref}`package table <course-package-list>`, select a lesson under **First use**
for its install command. Run it once per environment. Browser examples run separately.

HW3 uses the Python standard library. If you switch to a new environment,
repeat the installs for the packages your work uses. For a missing import,
compare the interpreter shown by `python -c "import sys; print(sys.executable)"`
with **Python: Select Interpreter** in VS Code.

(local-kernel-setup)=
## Jupyter in VS Code

Use a notebook for practice in **L20, L21, L24, L25, L28, L30–32 and L35–37**. Keep tables, charts and observations together while investigating a question. Save reusable functions in Python scripts.

In {ref}`Lesson 25 <setup-25>`, try the ipywidgets example in `practice/lesson25.ipynb`. In {ref}`Lesson 26 <setup-26>`, launch Streamlit from the HW6 root with `python -m streamlit run flight_app.py`. Use **Ctrl+C** in that terminal to stop it. In {ref}`Lesson 28 <l28-python>`, use `practice/lesson28.ipynb` for local SQL practice. PA3 has a separate optional notebook preview.

1. Install Microsoft’s **Python** and **Jupyter** extensions in VS Code. Select the course Python environment with pandas. Follow {ref}`Lesson 20 <setup-20>` for setup. In a new terminal, install the notebook tools once per environment and check the interpreter path.

   ```sh
   python -m pip install jupyter==1.1.1 ipykernel==7.4.0
   python -c "import sys, ipykernel, pandas; print(sys.executable)"
   ```

2. Open the `.ipynb` file named in `practice/lessonNN.md`. Choose **Select Kernel** and select the same course Python environment as the terminal. If a package is missing, compare the terminal path with `import sys; print(sys.executable)` in a notebook cell. Ask your instructor for help if the environment or extension is missing.
3. A **code cell** runs Python. A **Markdown cell** holds your explanation. Use **Shift+Enter** to run the selected cell and advance. A result remains on screen after an edit until you rerun the cell.
4. The kernel stores names from earlier executions. When a result looks stale, **restart the kernel and run all cells** from the top. If a name is now missing, move its definition before its first use.
5. Save the notebook before running the practice checker from the repository root. The checker uses the Python cells on disk in file order. It cannot read unsaved edits or variables created during an earlier run.

For example, at L20 use `python check.py --task P20.1` for practice
and `python check.py --task 20.1` for graded work. For a repeated calculation,
identify the inputs and return value, put the function in a `.py` file, and test
it independently of the notebook.

(course-data-syntax)=
## Syntax reminders

Download the {ref}`Python, pandas and Plotly references <course-syntax>`.
For notebook controls, see [widget events](https://ipywidgets.readthedocs.io/en/latest/examples/Widget%20Events.html)
and {ref}`Lesson 25’s interaction example <l25-interact>`.
