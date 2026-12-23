# Lesson 10 · Programming Assessment 1

**90 minutes · Individual · 100 points · USAFA GenAI Level 0**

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
assessment. Each skill below links to a worked example. Pick one and
predict how its result would change with a different input. Close
these pages before the timer starts.

| Skill | What you should be able to do |
|---|---|
| {ref}`Expressions and decisions <l02-inclusive-and-exclusive-endpoints>` | Choose operators, evaluate a condition and handle equality at a boundary. |
| {ref}`Iteration and collections <l05-current-and-best-values>` | Track state across records, work with strings and select a structure for the result. |
| {ref}`Functions and files <l08-follow-the-three-calls>` | Return the required values, read a CSV header and combine records by key. |
| {ref}`Testing and debugging <l09-run-the-same-tests-before-and-after-a-repair>` | Derive expected results from the requirements. Test a supplied function before repairing it, then rerun the same tests. |
| {ref}`Maintainability <setup-01>` (5 points) | Choose meaningful names, write useful comments or docstrings and use consistent formatting. |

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
**`cases.csv`**. Keep the supplied function signatures. Return results
from your functions. Do not prompt for input or print answers.
Read each task’s input guarantees before deciding which errors to handle.

1. **Check one task.** Save your work and run `python check.py --task N`,
   replacing `N` with the task number. Compare the expected and actual
   results for the same input. Rerun that task after a repair.
2. **Check your expectations against the README.** In Task 4 the checker
   runs your tests against the original function and your repair. Your
   tests and your repair can agree on the same wrong answer. In Task 5
   the checker verifies the format of `cases.csv` and flags inconsistent
   labels. Verify each expected label and your coverage of the rules.
3. **Check the complete submission.** Run the following commands from
   the PA1 repository root.

```sh
python check.py
python -m ruff check pa1.py
python -m ruff format --check pa1.py
```

<figure class="lesson-flow">
<figcaption>Submit both files within the 90 minutes</figcaption>
<ol>
<li><strong>Commit and push</strong><span>Include <code>pa1.py</code> and <code>cases.csv</code>.</span></li>
<li><strong>Verify on GitHub</strong><span>Before the deadline, open your assigned repository and inspect both files on the submitted branch.</span></li>
</ol>
</figure>

The latest commit may show changes to only one file.

## After PA1

Your instructor will release **PEX1** after PA1 closes. Use the PEX1
repository for that work.

**PEX1 · Mission data validation and readiness reports.** A readiness
report can look convincing even when an invalid count slipped through.
Open the PEX1 `README.md` and read the shared rules. Which decisions
require the original text? Which require a number?

| Before the Lesson 12 checkpoint | What to try |
|---|---|
| {ref}`Check the original text <l07-what-does-a-successful-conversion-prove>` | Predict whether the same count written two ways should pass the same checks. Compare your prediction with the rules. |
| {ref}`Test supplied code <l09-passing-a-function-and-calling-it>` | Lesson 9 passed one function to a test. The PEX1 checker passes a collection of functions as `api`. Call the one you need through `api` and check your prediction for each call. |
| {ref}`Trace consecutive records <l08-close-a-visit-and-add-its-minutes>` | Follow two records by hand. What must the program still remember when the next record arrives? |

At the checkpoint, demonstrate count validation, one accepted record
and one rejected record. Run a completed test pair and explain which
condition changed. You can do this with functions and `assert`.
PEX1 requires neither classes nor pytest.

Lesson 11 will help you trace calls across files. For Task 4,
predict how to order two equally large shortages. Lesson 14 covers
ordering tied records just before the submission deadline.

| Lesson | PEX1 milestone |
|---|---|
| 12 | Checkpoint |
| 15 | Code due before class |
| 17 | Controlled code review |

**Next lesson** · [Modules and software reuse](lesson11.ipynb).

(l10-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-10">
<summary><strong>Did every check pass, or did no checks run?</strong><span>Optional · Ungraded · 3 min · After PA1 closes</span></summary>

**Explore after PA1 closes.** Try this in a fresh VS Code file.
Each preflight check records `True` for a pass and `False` for a
failure. The monitor can also receive an empty list if it loses
contact with the aircraft.

`any(results)` asks whether at least one value is true.
`all(results)` asks whether every value is true. Think about
what evidence would make each one stop looking.

```python
for results in [[True, True], [True, False], []]:
    print(results, any(results), all(results))
```

Expected output

```text
[True, True] True True
[True, False] True False
[] False True
```

For an empty list, `any` finds no pass and `all` finds no failure.
The last `True` by itself cannot tell you whether the monitor
received any results.

**Try it.** Add `[False, False]` as a fourth case. Which answer distinguishes it from the empty list?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The new line is `[False, False] False False`. Only `all` changes.
To require at least one result and no failures, use
`len(results) > 0 and all(results)`. If a specific set of checks
is mandatory, also verify that each required check reported.

</details>

[Python · all and any](https://docs.python.org/3.11/library/functions.html#all)

</details>
