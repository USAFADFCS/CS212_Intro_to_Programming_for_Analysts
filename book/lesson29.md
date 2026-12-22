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

### Vocabulary for the assessment

| Term | Meaning | Example |
|---|---|---|
| **Contract** | The behavior a caller can rely on | Which columns a function accepts and what it returns for empty input |
| **Schema** | The expected structure of a table | An empty report can still have the columns `hour` and `count`. |
| **Key** | A field or combination of fields used to match records | A repeated airport code can refer to a single directory entry. |
| **Boundary** | A point where a rule can change its answer | A group exactly at the required minimum |
| **Regression test** | A check that detects the return of a known defect | Repeat a previously failing case after an edit. |

### Keywords, functions and methods

Read these expressions during preparation. In each case, identify what
the next line of the program will receive.

| Expression | What it tells you |
|---|---|
| `return result` | The caller gets `result`. Printing it alone would only display text. |
| `rows.empty` | For a table with the expected columns, this is true when there are no rows. A row with a zero measurement still counts as a row. |
| `values.isna()` | For a Series of measurements, this gives one missing-value decision per entry. A measured zero is present. |
| `assert actual == expected` | A test comparing two ordinary numbers fails if the observed value differs from the expected one. |

**Preparation before class.** Use the {ref}`Lesson 28 PA3 review and self-check <l28-pa3-self-check>`
to prepare. Each skill links to an earlier example. Rehearse in a
scratch file. Close the file and the TeachBook before the timer starts.

| Skill | What you should be able to do |
|---|---|
| {ref}`Data input and validation <l22-distinguish-missing-unreadable-and-out-of-range-data>` | Preserve identifiers, distinguish missing values from zero and explain which records survive each rule. |
| {ref}`Combining <l21-count-matched-pairs-and-unmatched-rows>` and {ref}`summarizing <l20-follow-a-row-into-a-summary>` | Check how many rows match each key. Decide what one summary row represents, what to count and how to order ties. |
| {ref}`Modular pipelines <l23-give-each-function-one-reason-to-change>` | Separate reading, transformation and output. Check which columns an empty result must still provide. |
| {ref}`Reading an API <l25-read-a-signature-alongside-its-documentation>` | Use a supplied interface to predict the shape, labels and values of a result. |
| {ref}`Interactive figures <l28-rehearse-a-control-change>` | Respond to control values, return a labeled Plotly figure and handle a selection with no data. |
| {ref}`Testing and repair <l27-protect-the-repair>` | {ref}`Judge supplied code <l27-review-supplied-code>` against a requirement. Use a small independent test to trace a failure and verify a repair. |
| {ref}`Maintainability <swe-l16>` (5 points) | Use clear names and useful comments or docstrings. Check the style and formatting of all three submitted files. |

SQL and the Lesson 30 exploratory studio are outside PA3. The notebook
controls are supplied. You can test the chart function directly from
Python without building an interface.

### Read a requirement before you run a check

Before class, review the difference between a recorded zero and an
empty result. Imagine a simulated flight test. A log needs one row per
flight even when the crew reports no equipment faults.

| Day | Source records | Number of rows | Total faults |
|---|---|---:|---:|
| Monday | Flight F01 reported 0 faults. | 1 | 0 |
| Tuesday | No flights took place. | 0 | 0 |

A check of the total alone accepts both reports. It would also accept
a program that lost Monday’s flight. Which additional observation would
catch that mistake? Trace the presence of F01 from the log to the report.
This is why a useful test starts with a small input whose expected
result you can explain.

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
   the checker. For example, `python check.py --task 1` runs the first
   public example. Compare a failure with the written requirement.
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

**PEX3 · Staff the travel desk** opens after the assessment. One desk
serves both arrivals and departures. Can a schedule based on past
disruptions cover more affected events than a schedule based on total
traffic? Compare the policies at the same airport, with the same eligible
hours and shift budget. Use the supplied **local support time** to place
events in a shift. The March 22–31 extract is in the PEX3 repository.

**Build on three decisions you have already practiced.** A quiet hour
can separate two busy hours. Omitting it makes those hours look adjacent
in a table. Recall {ref}`Lesson 20 on absent groups <l20-look-up-a-category-that-might-be-absent>`.
Use {ref}`Lesson 22’s boundary checks <l22-include-or-exclude-each-endpoint-explicitly>` to decide which
events fall in each shift. Then revisit {ref}`Lesson 14’s greedy choice <l14-when-an-early-choice-closes-off-a-later-one>`.
Accepting one option can rule out another even if both look good
on their own.

Use the same review habit when you read someone else’s suggestion for
PEX3. Predict which events a choice covers before checking its total.
A higher total can hide a loss in one direction. For example, gaining
three arrivals and losing two departures increases coverage by one event.
Keep that distinction in mind when explaining what a comparison shows.

Open the **PEX3** folder in VS Code and read its `README.md`. Select the
course interpreter. In a new terminal at the PEX3 repository root, run

```sh
python -m pip install -r requirements.txt
python monitor.py
python -m pytest -q test_baseline.py
```

{ref}`Lesson 23 <l23-keep-source-configuration-and-output-separate>` explained how recording package versions helps another
person reproduce your work. Here `-r` tells
pip to read the list from the project's `requirements.txt`. An entry such
as `pandas==2.2.3` requests a specific version. Keep the file supplied
with PEX3. The monitor should report both directions at each airport,
and both baseline tests should pass before you edit the program.

**After the assessment closes, trace the supplied preview.** Streamlit
runs a Python script and displays the result in a browser. Recall how
a new control value triggered a callback in {ref}`Lesson 26 <l26-read-the-supplied-notebook-callback>`.
Here [Streamlit reruns the script](https://docs.streamlit.io/develop/concepts/architecture/widget-behavior#order-of-operations)
when the slider changes. On each run, `st.slider` returns the current
setting as `rows`. The method `flights.head(rows)` returns up to that
many records from the start of the table.

Use this five-event training sample for a quick prediction. The supplied
project file is larger.

| Event | Direction | Support time |
|---|---|---|
| A | Arrival | 07:05 |
| B | Departure | 07:12 |
| C | Arrival | 07:40 |
| D | Arrival | 08:10 |
| E | Departure | 08:15 |

If `flights` holds these records in order and the slider returns 3,
the preview shows A, B and C. Use `len` to compare the sizes.

```python
import pandas as pd

flights = pd.DataFrame({
    "event": ["A", "B", "C", "D", "E"],
    "direction": ["Arrival", "Departure", "Arrival", "Arrival", "Departure"],
    "support": ["07:05", "07:12", "07:40", "08:10", "08:15"],
})
rows = 3
print("Source", len(flights))
print("Shown", len(flights.head(rows)))
```

Output for the training sample

```text
Source 5
Shown 3
```

The next comparison changes either the number of available events
or the preview setting. Only the slider changes in the supplied app.

<div id="preview-size" class="predict-change" data-context="Travel desk preview" role="group" aria-label="Travel desk preview prediction">
<div class="predict-source">
<strong data-question>Which count changes?</strong>
<table data-inputs aria-label="Travel desk preview">
<thead><tr><th scope="col">View</th><th scope="col">available</th><th scope="col">rows</th></tr></thead>
<tbody>
<tr><th scope="row">Desk</th><td>5</td><td>3</td></tr>
</tbody>
</table>
<table data-measures aria-label="Starting results">
<thead><tr><th scope="col">Result</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>Source</code></th><td><code>len(flights)</code></td><td>5</td></tr>
<tr><th scope="row"><code>Shown</code></th><td><code>len(flights.head(rows))</code></td><td>3</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="Desk" data-column="rows" data-value="5" data-after="5 5">
<strong>Move the slider from 3 to 5.</strong>
<span>All five events are now visible. The source still contains the same five events.</span>
</li>
<li data-row="Desk" data-column="available" data-value="6" data-after="6 5">
<strong>Imagine a later export adds event F at the end.</strong>
<span>The source grows to 6. The first five events still fill the preview, so F stays out of view.</span>
</li>
<li data-row="Desk" data-column="rows" data-value="3" data-after="6 3">
<strong>Return the slider to 3.</strong>
<span>The preview again shows A, B and C. All six records remain available to the program.</span>
</li>
</ol>
</div>
</div>

Start the supplied app with the Streamlit command in the PEX3 README.
Move **Rows to preview** from 3 to 5 and back to 3. Verify that the
same three events return. Leave the data file unchanged. If the source
had only two rows, how many could you see with the slider at 5?
Stop the preview with **Ctrl+C** in its terminal.

Write your own prediction for the small example in `analysis.ipynb` and
describe one function's inputs and return value in `DESIGN.md` before
seeking help. Follow the PEX3 instructions for Level 4 assistance or the
supplied alternative. Record your evaluation in `DOCUMENTATION.md`.

| Lesson | Next step |
|---|---|
| 30 | Keep the HW6 clone for local notebook practice. Switch to PEX3 for the short trial with a changed setting. |
| 31 | Push the hourly summary, ranked windows, saved prediction and verification. Run `python check.py --checkpoint` in PEX3. |
| 33 | Submit code, notebook, tests and documentation **before class**. |
| 35 | Explain your submitted work in the controlled code review. |

**Next lesson** · [Exploratory programming with data](lesson30.ipynb).
