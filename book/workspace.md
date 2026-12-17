# Workspace help

## Quick links

| Topic | Go to |
|---|---|
| Getting started | {ref}`Install the tools <install-vscode>` · {ref}`Clone HW1 <git-first-copy>` · {ref}`Check your workspace <check-python-support>` |
| Running Python | {ref}`Live Code in the browser <browser-live>` · {ref}`Package installs by lesson <course-packages>` · {ref}`Jupyter in VS Code <local-kernel-setup>` |
| Assignments | {ref}`Homework and practice checks <course-homework>` · {ref}`Git and GitHub <l01-git>` |
| PA self-checks | {ref}`PA1 · Lesson 9 <l09-pa1-self-check>` · {ref}`PA2 · Lesson 18 <l18-pa2-self-check>` · {ref}`PA3 · Lesson 28 <l28-pa3-self-check>` |
| Assessment scope | [PA1](lesson10.md) · [PA2](lesson19.md) · [PA3](lesson29.md) · [GR](lesson38.md) |

(browser-live)=
## Run browser experiments

1. Open a lesson with runnable code and choose **Live Code** from the rocket menu.
2. Wait for **Python interaction ready!**, then use **run** beneath a cell.
3. Change an input or expression and run the cell again. Compare the result with
   your prediction.

The runtime needs a network connection to start. If it does not start, copy the
example into a scratch `.py` file in your homework folder and run it in VS Code.
Browser edits are temporary. Save work you want to keep in VS Code.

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
| HW3 | Lessons 11–12 | Lessons 11–12 |
| HW4 | Lessons 13–17 | Lessons 13–18 |
| HW5 | Lessons 20–22 | Lessons 20–22 |
| HW6 | Lessons 23–27 | Lessons 23–28, 30–32 and 35–37 |

Open the repository's `README.md` for links to each lesson's instructions and code.
Save your files and run checks from the repository root. Here are the HW2 commands for Lesson 5.

| Check | Practice | Graded homework |
|---|---|---|
| One task | `python check.py --task P5.2` | `python check.py --task 5.2` |
| One lesson | `python check.py --practice 5` | `python check.py --lesson 5` |

While working through a homework, check the current lesson so you don't need packages
for later lessons. Run `python check.py` for all graded tasks before submitting.
Commit and push to your assigned repository before the deadline.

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

Use a notebook for practice at **L20, L21, L24, L30–32 and L35–37**. Keep the series,
tables, charts and your observations together while you investigate a question.
Keep reusable functions in Python scripts. Lesson 26's rental preview and PA3's
optional preview use supplied notebooks to call your functions. Streamlit
first appears in PEX3, where the graded notebook and dashboard share the same calculations.

1. Open the homework **folder** in VS Code. Confirm the Python and Jupyter extensions are available. In a new terminal run the following check.

   ```sh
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

For Blocks 1–2, use the {ref}`Python quick reference <course-syntax>`. The table below
covers data programming in Block 3.

| Operation | Syntax reminder |
|---|---|
| Convert with a missing marker | `pd.to_numeric(s, errors="coerce")` |
| Keep ID text and mark absent values | `pd.read_csv(path, dtype={"id": str}, na_values=["?"])` |
| Test missing values and find distances | `s.isna()`, `s.notna()`, `s.abs()` |
| Convert a Series | `s.to_dict()` keeps labels. `s.tolist()` returns values. |
| Combine tables | `a.merge(b, on="key", how="inner")` |
| Summarize | `df.groupby("key", as_index=False).agg(high=("x", "max"))` |
| Plot a time series | `px.line(df, x="hour", y="value", markers=True)` |
| Inspect a Plotly figure | `fig.data[0].y` and `fig.layout.yaxis.title.text` |
| Add a trace | `fig.add_trace(go.Scatter(x=x, y=y, name="Sample"))` |
| Watch a control | `control.observe(update, names="value")` sends a change with `change["new"]`. |
| Compare frames | `pd.testing.assert_frame_equal(a, b)` |
