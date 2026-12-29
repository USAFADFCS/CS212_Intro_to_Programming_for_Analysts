---
jupytext:
  text_representation:
    extension: .md
    format_name: myst
kernelspec:
  display_name: Python 3
  language: python
  name: python3
---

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

Start with the {ref}`PA1 self-check in Lesson 9 <l09-pa1-self-check>`.
Use the links below to revisit any skill that gave you trouble.
In a worked example, change one input and predict the new result.
Trace the line that explains the difference. Close the example and
the TeachBook before the timer starts.

| Skill | What you should be able to do |
|---|---|
| {ref}`Expressions and decisions <l02-inclusive-and-exclusive-endpoints>` | Choose operators, evaluate a condition and handle equality. For a minimum of 5, explain whether 5 qualifies. |
| {ref}`Iteration and collections <l05-current-and-best-values>` | Track state across records and choose a collection. For example, count how often each name appears in a list of strings. |
| {ref}`Functions and files <l08-follow-the-three-calls>` | Read a CSV header, combine records by key and return the requested result. Explain how two rows for one ID affect its total. |
| {ref}`Testing and debugging <l09-run-the-same-tests-before-and-after-a-repair>` | Derive expected results from the requirements. Try a short input that exposes a defect, then check it again after the repair. |
| {ref}`Maintainability <setup-01>` (5 points) | Choose meaningful names, write useful comments or docstrings and use consistent formatting. |

## Before the timer starts

1. Open your assigned PA1 repository in VS Code. From its top folder,
   confirm that Python 3.11.4, Ruff and the supplied checker are available.
2. Open the {download}`provided Python quick reference <downloads/python-quick-reference.pdf>`.
   This PDF is the only authorized reference. Close the TeachBook and
   other references before you begin.
3. Confirm the deadline and submission instructions with your instructor.
   Work independently. **GenAI Level 0** means no AI use. No collaboration
   or outside assistance is permitted.

## Work and submission

**The 90 minutes include submission.**

- **Edit only** `pa1.py` and `cases.csv`. Keep the supplied function signatures.
- **Read the input guarantees.** Check which cases the caller can send
  before deciding which errors to handle. Return results from your
  functions. Do not prompt for input or print answers.
- **Check one task.** Save and run `python check.py --task N` from the
  repository root, replacing `N` with the task number. Compare the expected
  and actual results on the same input. Rerun that task after a repair.

**What does a passing check tell you?**

| Check | What to verify yourself |
|---|---|
| Task 4 runs your tests against the original function and your repair. | Derive each expected result from the written rule. A test and a repair can agree on the same wrong answer. |
| Task 5 checks the format of `cases.csv` and flags inconsistent labels. | Compare each label with the rule in the README and check which cases you covered. |

**Check the complete submission.** Run the checker, then check style
and formatting from the PA1 repository root.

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

If you committed `pa1.py` first and `cases.csv` later, the latest
commit’s list of changes may show only `cases.csv`. Open the file list
on the submitted branch to verify that both files are there and contain
your final edits.

## After PA1

**PEX1 · Mission data validation and readiness reports** opens after PA1
closes. Work in the PEX1 repository. Its `README.md` gives the requirements
for each task. You can run, test and debug your program as you develop it.

In {ref}`Lesson 7 <l07-what-does-a-successful-conversion-prove>`, `"3"` and
`"03"` represented the same number. Once both are integers, you can no
longer tell which spelling you received. As you read a rule, decide
whether you need the original text or just its numeric value.

| Skill to reuse | What to try |
|---|---|
| {ref}`Test a function passed to you <l09-passing-a-function-and-calling-it>` | Each paired test calls the same function twice through the supplied `api`. Choose two inputs that differ in one useful way and predict each result before running the test. |
| {ref}`Trace consecutive records <l08-close-a-visit-and-add-its-minutes>` | Trace two records by hand. After the first, write down what the next decision needs. Use that information to predict the second result. |
| {ref}`Explain a tie <l05-current-and-best-values>` | Compare two equal shortfalls. What decides which one appears first? Lesson 14 develops this ordering technique. |

| Lesson | PEX1 milestone |
|---|---|
| 12 | Ungraded check-in. Aim to show count validation, one accepted and one rejected record, and a completed test pair. |
| 15 | Code due before class |
| 17 | Controlled code review |

**Next lesson** · [Modules and software reuse](lesson11.ipynb).

(l10-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-10">
<summary><strong>Did every check pass, or did no checks run?</strong><span>Optional · Ungraded · 3 min · After PA1 closes</span></summary>

**Explore after PA1 closes.**
Each preflight check records `True` for a pass and `False` for a
failure. The monitor can also receive an empty list if it loses
contact with the aircraft.

How should the monitor distinguish a failed check from a lost connection?
Read the two calls as questions about the results received.

| Call | Question | When can the answer be decided early? |
|---|---|---|
| `any(results)` | Did at least one check pass? | The first `True` settles it. |
| `all(results)` | Did every check pass? | The first `False` settles it. |

Predict both answers for the empty list. Each line below prints the
input followed by the answers in the same order as the table.

```{code-cell} python
# Try groups with different combinations of passing checks.
cases = [[True, True], [True, False], []]

for results in cases:
    # Check for at least one pass, then for a full set of passes.
    any_passed = any(results)
    all_passed = all(results)
    print(results, any_passed, all_passed)
```

Expected output

```text
[True, True] True True
[True, False] True False
[] False True
```

For `[True, False]`, `any` succeeds on the first check. `all` has to
reach the second check to discover the failure. For `[]`, `any` finds
no pass and returns `False`. `all` finds no failure and returns `True`.
If the monitor used `all(results)` alone to display a green light, it
would show green both for two passes and for a lost connection.

**Try it.** Add `[False, False]` to `cases` as a fourth list.
Which answer distinguishes two failures from a lost connection?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The new line is `[False, False] False False`. Only `all` changes.
To require at least one result and no failures, use
`len(results) > 0 and all(results)`. If a specific set of checks
is mandatory, also verify that each required check reported.

</details>

Python reference · [`any()`](https://docs.python.org/3.11/library/functions.html#any) and [`all()`](https://docs.python.org/3.11/library/functions.html#all)

</details>
