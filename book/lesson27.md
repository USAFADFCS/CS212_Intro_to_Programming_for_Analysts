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

# Lesson 27 · Responsible AI-assisted software development

:::{admonition} Lesson objectives
:class: learning-objectives

1. Explain how language models generate responses and why plausible responses can be incorrect.
2. Compare AI development tools and select an appropriate form of assistance.
3. Construct effective prompts specifying requirements, constraints, acceptance criteria and stopping conditions.
4. Develop a reusable agent skill that coordinates deterministic scripts and identifies decisions requiring human judgment.
5. Evaluate AI-generated software using independent evidence, testing and critical review.
:::

(l27-vocabulary)=
## Vocabulary and Python syntax

| Term | Meaning | Example |
|---|---|---|
| **Acceptance criterion** | An observable condition for accepting a change | Exporting ID `"007"` and reading it back must return `"007"`. A result of `"7"` fails the check. |
| **Agent** | Software that uses a model to choose actions and call tools | A coding agent runs a failing test, opens the file named in the traceback and proposes an edit. |
| **Agent skill** | Reusable instructions for a particular kind of work | A test review skill tells an agent to run pytest and report skipped tests before recommending a merge. |
| **Context** | Information available to the model as it generates a response | Include `scores = [5, 8]` with “Why does `scores[2]` fail?” The assistant can now see the list has only two elements. |
| **Deterministic script** | A program that gives the same result for the same inputs, settings and environment | A script that counts values above 5 in `[4, 8, 6]` reports 2 each time. |
| **Diff** | A comparison showing which lines changed between versions of a file | A diff shows that a proposed repair removed an assertion from a test. The developer rejects the edit. |
| **Large language model (LLM)** | A model trained to estimate which tokens could follow a sequence | Given `"The largest value in [2, 9] is"`, a model can supply `"9"` without running Python. |
| **Prompt** | Instructions and context you give an assistant | “Explain why `len("A B")` returns 3. Show which characters Python counts.” |
| **Regression test** | A check you keep to catch a defect if it returns | After fixing a function that dropped zero scores, keep a test that expects `[0, 8]` when the input is `[0, None, 8]`. |
| **Token** | A unit of input or output for a language model | A tokenizer might split `rainfall` into `rain` and `fall`. Another might keep the word whole. |

### Keywords, functions and methods

| Expression | Example and effect |
|---|---|
| `sorted(values)` | For `values = [4, 9, 2]`, the result is `[2, 4, 9]`. Add `reverse=True` to get `[9, 4, 2]`. Both calls leave `values` unchanged. |
| `values[-2:]` | With `values = [5, 8, 3]`, the last two items are `[8, 3]`. The negative index tells Python where to **start** the slice. |
| `actual == expected` | If `actual = [4, 1]` and `expected = [1, 4]`, the result is `False`. Python compares the items in order. |
| `assert actual == expected` | If a test expects the text `"007"` and receives `"7"`, the assertion fails. pytest can show the two strings in its failure report. |

(l27-tokens)=
(why-a-convincing-answer-can-be-wrong)=
## How language models generate code

An editor completing a line and a chat assistant explaining code both predict what could come next. A **token** can represent a word, part of a word or punctuation.

<figure class="lesson-flow"><figcaption>How a completion grows, one token at a time</figcaption><ol>
<li><strong>Read the context</strong><span>The function accepts a list named <code>scores</code>. The developer has typed <code>return sorted(</code>.</span></li>
<li><strong>Predict the next token</strong><span>The model assigns probabilities to possible continuations. The system can select the most likely token or sample from the possibilities.</span></li>
<li><strong>Repeat</strong><span>Each selected token becomes part of the context for the next prediction. A possible result is <code>return sorted(scores)</code>.</span></li></ol></figure>

Variable names suggest **what to sort**. They rarely establish **which direction**. A ranking might put the fastest time or the highest score first.

In the [Transformer Explainer](https://poloclub.github.io/transformer-explainer/), keep the opening text fixed and lower **Temperature**. More of the probability goes to the leading choices. A more predictable completion can still miss a requirement.

(separate-a-diagnosis-from-an-observation)=
### Why a confident explanation can be wrong

A function must return the three largest scores **highest first**. Here is a scripted exchange. Which part of the reply would you check?

> **Developer** · Does `sorted(scores)[-3:]` implement that rule?
>
> **Assistant** · Yes. Sorting moves the largest scores to the end. The negative slice starts from that end and takes the top three in descending order. For `[7, 10, 2, 8]` the three scores total 25, which confirms the result.

The total is correct. What does it tell you about the **first** score?

```{code-cell} python
scores = [7, 10, 2, 8]

# Inspect the order before and after the suggested slice.
ordered = sorted(scores)
result = ordered[-3:]
print("Sorted", ordered)
print("Returned", result)
print("Total", sum(result))
```

Expected output

```text
Sorted [2, 7, 8, 10]
Returned [7, 8, 10]
Total 25
```

The {ref}`slice <l09-pa1-review>` starts three places from the end and reads **forward**. It selects the right scores in the wrong order. A correct total cannot verify the ranking.

**Ask for a counterexample.** “Show me an incorrect ranking that would pass your check.”

(l27-tools)=
(choose-how-much-to-delegate)=
## Choose between completion, chat, an agent and a script

What do you need the assistant to do? A chat window may have tools enabled. Check what it can see, run and change.

| When you need to… | Use | What to check |
|---|---|---|
| Finish a short expression you can read | [Editor completion](https://code.visualstudio.com/docs/editing/ai-powered-suggestions) can use nearby code to suggest the next few tokens or lines. | Does the suggestion preserve the argument order, units and defaults you meant? |
| Understand unfamiliar code | Chat can explain a small example and suggest competing explanations. | What did you leave out of the example? Ask the assistant to identify assumptions about unseen code. |
| Trace behavior through several files | A coding agent such as [Codex](https://learn.chatgpt.com/docs/long-running-work?surface=app) or [Claude Code](https://code.claude.com/docs/en/how-claude-code-works) can inspect callers, run permitted commands and propose changes. | Which files did it actually read? Which tests ran? Inspect the edits yourself. |
| Apply one known rule to many inputs | A deterministic script can compare every result with its expected value. | Check one result by hand. A wrong rule can be perfectly repeatable. |

If one Python expression settles the question, run it. An agent helps when each result changes what to investigate next.

**Discuss.** Who should decide what a rule means? What should a script check each time?

(l27-ownership)=
(keep-the-decisions-that-belong-to-people)=
### Code ownership, privacy and human judgment

You must be able to explain a change you accept. Three decisions often get bundled into “make it work.”

| Decision | Who owns it | Example |
|---|---|---|
| What should happen? | The user or domain expert | A coach decides whether two scores tied for third place earn two awards. |
| What do the data mean, and may they be shared? | The data owner | A blank score might mean “absent” or “awaiting review.” A developer needs that distinction before substituting zero. |
| Does the implementation satisfy the agreed rule? | The developer and reviewer | Trace the tied values through the function. Show a test whose result would change under the other policy. |

Share the smallest invented example that reproduces the problem. Exclude private data and credentials. Save a clean copy before allowing edits. **A prompt communicates a limit. Tool permissions control access.**

Record what you accepted or rejected, how you verified it and which sources you adapted. A teammate should be able to repeat the checks.

(l27-prompt)=
(write-a-prompt-you-can-check)=
## Write a prompt with testable acceptance criteria

“Improve this function” leaves the task and the test to the assistant. An **acceptance criterion** states what you must observe to accept a change.

<figure class="lesson-flow"><figcaption>Build a request you can evaluate</figcaption><ol>
<li><strong>Define the result</strong><span>State the intended behavior, a small input and the expected output. Include the actual result if it differs.</span></li>
<li><strong>Limit the work</strong><span>Name the allowed files and actions. Identify what must remain unchanged.</span></li>
<li><strong>Specify the evidence</strong><span>Ask for a trace, a test result or a diff. Say when to stop and which decision comes back to you.</span></li></ol></figure>

(ask-in-chat-how-to-investigate)=
### Ask for a diagnosis before an edit

**In chat**, include the code and output the assistant cannot see.

> I need the three largest scores, highest first. For `[7, 10, 2, 8]` I expect `[10, 8, 7]`. The expression `sorted(scores)[-3:]` returns `[7, 8, 10]`. Show the value after each operation. Explain where the order comes from. Leave the code unchanged.

Expect the sorted list, then the slice. If the reply jumps to a fix, ask “What did the original line do with the value 10?”

**With a coding agent**, specify where to investigate and what to report.

> Trace the score-ranking function `top_three` to its callers. Run the existing tests. For each caller, cite the line or output that shows whether order matters. Make no edits. Stop and show me any conflicting requirements.

A caller that treats the first score as the winner depends on the order. A caller that sums the scores does not.

(l27-skills)=
(turn-a-repeated-prompt-into-a-skill)=
(turn-a-repeated-review-into-a-skill)=
## Build an agent skill from repeatable commands

A prompt can request one review. A **skill** describes how to perform that kind of review again.

<figure class="lesson-flow"><figcaption>How an agent coordinates deterministic work</figcaption><ol>
<li><strong>Script</strong><span>Put the comparison in a program that gives the same result for fixed data, rules and environment.</span></li>
<li><strong>Command</strong><span>A person or agent runs the program. For example, <code>python report.py</code> runs a project’s report script.</span></li>
<li><strong>Skill</strong><span>A reusable procedure tells the agent when to run the command, which results to examine and when to ask a person for a decision.</span></li></ol></figure>

Coordinating these steps is **orchestration**. **Agents are not deterministic.** They can choose different paths on repeated runs. Keep exact calculations in scripts. When the steps and decisions are fully specified, a script can coordinate the entire job.

### Write and test a reusable SKILL.md

Save an [agent skill](https://agentskills.io/what-are-skills) in a folder such as `review-report/` with the instructions in `SKILL.md`. The name and description between `---` help an agent select the skill. The numbered steps tell it how to proceed.

```markdown
---
name: review-report
description: Check a Python report after its input or display logic changes.
---
1. Confirm the script, test file and one expected result. Ask for any missing item before running commands.
2. In the approved local copy, run the report and the named tests.
   Use python <script> and python -m pytest -q <test_file>.
3. Compare the observed result with the supplied expectation.
   Report the commands, actual values, failures and skipped tests.
4. Stop on a failed command. Report what failed and what remains unchecked.
5. Make no edits. Leave the decision to accept the change to the reviewer.
```

Substitute actual filenames. For instance, `python -m pytest -q test_scores.py` runs one file’s tests with a short summary.

**Try a dry run.** Ask a partner to follow the skill without an expected result. They should ask what output to expect before running anything.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P27.1</strong></a> · What evidence could overturn the assistant’s claim? Write a prompt and a reusable skill. Predict the retained hours by hand.</p>

(l27-review-supplied-code)=
(check-the-assistants-diagnosis-in-code)=
## Evaluate AI-generated code with independent evidence

What does the caller need the code to do? Look for an input that could expose a violation of that requirement.

(follow-one-kit-at-noon)=
(what-should-the-reports-say)=
(establish-an-independent-expected-result)=
### Choose a test that could disprove the claim

Work out the answer by hand or use a trusted source. If a test computes the expected value with the same function it checks, both sides can repeat the same mistake.

To rank the top three scores in `[7, 10, 2, 8]`, cross out the 2 and list the rest in descending order. How much does each check establish?

| Proposed result | Three scores? | Total of 25? | Correct values in order? |
|---|---|---|---|
| `[10, 8, 7]` | Yes | Yes | Yes |
| `[7, 8, 10]` | Yes | Yes | No |
| `[10, 9, 6]` | Yes | Yes | No |

The last result includes two scores that never appeared in the input. A count and a total both miss the error.

(l27-boundary)=
(l27-review-tests)=
(l27-test-with-ai)=
(l27-protect-the-repair)=
(verify-a-repair-with-an-independent-test)=
### Verify a repair with a regression test

A regression test catches a defect if it returns. A failure is useful only if the test actually reached the behavior in question. Check for import errors and skipped tests.

<figure class="lesson-flow"><figcaption>What to keep fixed while changing code</figcaption><ol>
<li><strong>Reproduce</strong><span>Choose a small input. Write the expected result independently. Confirm the original code fails for the reason you predicted.</span></li>
<li><strong>Repair</strong><span>Change the implementation. Review the diff for unrelated edits or a weakened test.</span></li>
<li><strong>Retest</strong><span>Repeat the same check, then try a nearby case that worked before. Keep the test for future changes.</span></li></ol></figure>

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P27.2</strong></a> · Test the original filter against your P27.1 prediction. Which hour shows the first disagreement? Keep the failing test.</p>

(l27-repair)=
(authorize-one-change-and-inspect-the-diff)=
### Read a diff before accepting an edit

A **diff** shows removed lines with `-` and added lines with `+`. Here is a suggested fix for a failing test of a highest-first ranking.

```diff
-assert top_three(scores) == [10, 8, 7]
+assert sum(top_three(scores)) == 25
```

The function has not changed. The new test accepts the reversed ranking. Reject this edit and specify which part of the program the assistant may change.

> Change only `top_three`. Return up to three scores, highest first, keeping repeated scores and leaving the caller’s list unchanged. Keep the tests fixed. Show the diff and the before-and-after results. Stop if a test conflicts with that requirement.

Here is a candidate implementation. In `sorted(scores, reverse=True)[:3]`, Python first creates a descending list, then takes at most the first three items. See {ref}`Lesson 14 on sorting and the original list <l14-keep-the-original-order-or-sort-in-place>`.

```{code-cell} python
def top_three(scores):
    # Rank a copy so the caller keeps the original order.
    return sorted(scores, reverse=True)[:3]


# Keep the expected answers independent of the implementation.
scores = [7, 10, 2, 8]
assert top_three(scores) == [10, 8, 7]
assert scores == [7, 10, 2, 8]
assert top_three([5, 5]) == [5, 5]
print("Order, original input and short list checked")
```

Expected output

```text
Order, original input and short list checked
```

**Challenge the test.** Replace the return expression with `sorted(scores)[-3:]`. The first assertion raises `AssertionError`. The short list alone would miss this mistake because both scores are equal.

For help distinguishing test failures from setup problems, see {ref}`Lesson 15 <l15-review-tests>`.

(l27-persistent)=
(set-limits-for-longer-agent-work)=
## Set goals and stopping conditions for persistent work

[Codex Persistent mode](https://learn.chatgpt.com/docs/long-running-work?surface=app) lets an agent continue through several steps. Define what counts as finished, when to stop early and how to report incomplete work.

| Replace this request | With an instruction you can check |
|---|---|
| “Make every test pass.” | “Reproduce the failure first. Change only the implementation. Keep the inputs, tests and expected results fixed.” |
| “Check everything.” | “List the files in scope first. For each file, report checked, failed or unable to check, with the evidence.” |
| “Keep trying until it works.” | “Stop at the first conflicting requirement, after two repair attempts or after 15 minutes, whichever comes first. Return the diff and unresolved items.” |

**Check that the goal is possible.** Two observations cannot supply three actual scores. Decide whether a short list is acceptable before asking an agent to make every result length three.

A time or spending limit in a prompt is a request. Use enforced limits where available.

(l27-request)=
(the-noon-readiness-pipeline)=
(l27-pipeline)=
(trace-a-value-through-a-data-pipeline)=
## Application · Review an AI diagnosis across a data pipeline

To investigate a {ref}`data pipeline <l23-review-pipeline>`, follow one value through each stage. Find the first disagreement before authorizing an edit.

A travel desk uses a bar chart of affected flights per hour to assign staff. Selecting Colorado Springs (COS) after Denver (DEN) changes the title but leaves the bars identical.

> **Assistant** · The chart is reusing Denver’s cached data. Both airport totals match the source, so the calculations are correct. Clear the cache when the airport changes.

A {ref}`cached result <l26-cache-data>` could explain the symptom. Check the source before accepting the diagnosis. These are fictional counts.

<!-- sample: hours.csv -->

<figure class="lesson-flow"><figcaption>Trace the Colorado Springs count at 08:00</figcaption><ol>
<li><strong>Read · hours.csv</strong><span>The row for COS at 08:00 reports two affected flights.</span></li>
<li><strong>Select · report.py</strong><span>Keep the selected airport’s rows in file order. The pair <code>(8, 2)</code> should reach the chart.</span></li>
<li><strong>Display · views.py</strong><span>Put the hours in time order. The bar labeled 08:00 should still have height 2.</span></li></ol></figure>

(ask-an-agent-to-collect-evidence)=
(l27-shape)=
(compare-the-labels-values-and-totals)=
### Compare the displayed values with the source

Choose an airport and predict whether the bars match. Compare **Proposed** and **Repaired**. The replay runs independently of Live Code.

<section id="report-replay" aria-labelledby="claim-title">
<h3 id="claim-title">Do the bars match the source?</h3>
<div class="air-static">
<p>Compare the affected flights at 08:00 and 09:00, in that order. Both airports have 12 in total.</p>
<ul><li><strong>DEN</strong> · The source and both displays show 10 then 2.</li><li><strong>COS</strong> · The source shows 2 then 10. The proposed display shows 10 then 2. The repair restores 2 then 10.</li></ul>
</div>
<div class="air-live" hidden>
<p>Try Denver first. Switch to Colorado Springs, then try the repair.</p>
<div class="air-controls">
<label>Airport<select id="l27-airport"><option value="DEN">DEN · Denver</option><option value="COS">COS · Colorado Springs</option></select></label>
<label>Code<select id="l27-version"><option value="proposed">Proposed</option><option value="repaired">Repaired</option></select></label>
<button type="button" id="l27-reset">Start over</button>
</div>
<div class="air-facts" aria-live="polite" aria-atomic="true">
<div><strong>File order</strong><span data-pairs></span></div>
<div><strong>Affected flights</strong><span data-totals></span></div>
</div>
<p id="l27-question">The totals agree. Will both hours show the right count?</p>
<div class="air-vote" role="group" aria-labelledby="l27-question">
<button type="button" data-predict="match">Both match</button>
<button type="button" data-predict="swap">Counts switch</button>
<button type="button" data-predict="show">Show comparison</button>
</div>
<div id="l27-result" hidden>
<div class="air-plot" role="group" aria-label="Affected flights by hour on a scale from zero to ten"></div>
<div id="l27-feedback" role="status" aria-atomic="true"></div>
</div>
</div>
</section>

(setup-27)=
(l27-follow-an-identifier-through-the-pipeline)=
(l27-rerun)=
(can-we-rerun-the-noon-report-at-16-00)=
(find-the-first-wrong-value)=
### Trace the first mismatch across files

For a local run, create a **new folder outside HW6**. Both projects contain a file named `report.py`. Save the four downloads together in the new folder and open a terminal there. Live Code has its own copies.

<p class="l27-downloads"><a href="hours.csv" download>hours.csv</a> · <a href="report.py" download>report.py</a> · <a href="views.py" download>views.py</a> · <a href="test_views.py" download>test_views.py</a></p>

Apply the {ref}`report review skill <l27-skills>` with an agent or follow its steps yourself.

> Use `review-report` with `report.py` and `test_views.py`. The COS count at 08:00 should be 2. Compare the CSV, the input to `chart_rows` and its output. Report the first difference. Make no edits.

Run `python report.py` or use Live Code. `csv.DictReader` reads each field as text under its column name. The script converts the numbers and prints each function call’s input and output.

<!-- module: report.py -->

```{code-cell} python
import csv

from views import chart_rows

# Keep the original file order so the replay matches the desk's input.
with open("hours.csv", encoding="utf-8", newline="") as source:
    records = list(csv.DictReader(source))

for airport in ["DEN", "COS", "DEN"]:
    # Pass only the requested airport's hour and count pairs to the chart.
    selected = []
    for row in records:
        if row["airport"] == airport:
            selected.append((int(row["hour"]), int(row["affected"])))

    # Compare both sides of the function call.
    print(airport, selected, "->", chart_rows(selected))
```

Expected output

```text
DEN [(8, 10), (9, 2)] -> [(8, 10), (9, 2)]
COS [(9, 10), (8, 2)] -> [(8, 10), (9, 2)]
DEN [(8, 10), (9, 2)] -> [(8, 10), (9, 2)]
```

For COS, `chart_rows` received `(8, 2)` and returned `(8, 10)`. The error occurs even without a cache. Reject the proposed cache change.

(where-the-association-breaks)=
(read-the-proposed-code-line-by-line)=
### Review the proposed change and rerun the test

In `views.py`, `sorted` orders the hours while the counts stay in file order. Then {ref}`zip <l05-detecting-missing-or-misordered-partners>` pairs by position. It is like rearranging name cards while everyone stays in the same seat.

<!-- module: views.py -->

```{code-cell} python
def chart_rows(rows):
    # Prepare the chart labels and heights.
    hours = sorted(hour for hour, count in rows)
    counts = [count for hour, count in rows]

    # Match each label with the height at the same position.
    return list(zip(hours, counts))
```

The definition alone prints nothing. Add `print(chart_rows([(9, 10), (8, 2)]))` below it **without indentation**. Expect `[(8, 10), (9, 2)]`.

<details><summary>VS Code · Inspect the independent test in test_views.py</summary>

In the folder with the four files, run `python -m pytest -q test_views.py`. The expected result comes from the two COS rows in `hours.csv`.

<!-- module: test_views.py -->

```python
from views import chart_rows


def test_counts_follow_hours():
    # Expected pairs come from the original COS report.
    rows = [(9, 10), (8, 2)]
    expected = [(8, 2), (9, 10)]

    assert chart_rows(rows) == expected
```

Expected failure, abbreviated

```text
E   At index 0 diff: (8, 10) != (8, 2)
1 failed
```

</details>

Run the test in the panel above before editing the local copy. **Authorize one edit.** Replace the `chart_rows` function body with `return sorted(rows)`. Sorting pairs keeps counts attached to hours. Each hour appears once.

| Check | What the repair should show |
|---|---|
| In the function cell, keep the added print call and rerun it. | `[(8, 2), (9, 10)]` |
| In VS Code, save the edited function and repeat `python report.py`. | At 08:00, DEN → COS → DEN gives 10 → 2 → 10. |
| Rerun `python -m pytest -q test_views.py` without editing the test. | `1 passed` |

The report cell imports the original file. Editing a browser cell does not rewrite that file. Use the downloaded copy to test a change across files.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P27.3</strong></a> · Return to the filter you tested in P27.2. Repair only the filter, rerun the unchanged test and explain what it still cannot establish.</p>

(l27-replace)=
(l27-practice)=
(decide-what-the-evidence-supports)=
### Decide whether the evidence supports release

Suppose a team already has a script to compare hourly reports for 30 airports over 31 days. That is 930 airport-days. A persistent agent can investigate exceptions across files. The developer decides whether to release the report.

> **Example goal** · Use the existing comparison script on the 930 expected airport-days. Reconcile the totals for matching, different and unavailable reports. Keep inputs and tests fixed. For each exception, identify the first stage that disagrees. Stop after 15 minutes or on a conflicting requirement. Return the commands, exceptions and unfinished checks. Do not publish.

<p class="l01-practice"><a href="#release-review"><strong>Release decision</strong></a> · The assistant says “All 928 reports I checked match.” Decide what you can tell the supervisor about the month.</p>

<details id="release-review"><summary>Compare your decision with the developer’s review</summary>

<p>Report 928 verified airport-days and two unverified. Request the two missing identifiers and the reason each was skipped. Only the data owner can say whether a missing report means no service or a missing feed. Hold the claim that the whole month is verified.</p>
</details>

(l27-troubleshooting)=
## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| The assistant keeps suggesting the same unsuccessful change. | The prompt assumes a cause. | Give the observed input and output. Ask for a different explanation and a check that separates the two. |
| A test passes on the original defective code. | The assertion checks too little or the input hides the difference. | Try a case where two plausible rules produce different results. Compare the actual outputs. |
| The agent says “all tests passed” but you see no results. | Some tests may have been missed or skipped. | Run `python -m pytest --collect-only -q` to list collected tests. Compare that list with the run summary. |
| The program still shows yesterday’s result. | The command may be reading a different file or an earlier output. | Confirm the working folder, the file actually read and whether the latest run produced a new result. |
| A second agent run gives different advice. | The context or the agent’s choices differed. | Keep the inputs and environment fixed. Reproduce both claims with the same command and compare the results. |

## Practice and preparation

**Ungraded practice.** In HW6, follow `practice/lesson27.md` and edit `practice/lesson27.py`. The supplied examples require no AI account.

**PA3 preparation.** Use the {ref}`independent rehearsal in Lesson 28 <l28-pa3-self-check>` to test a function against a hand-calculated result.

(l27-assignments)=
## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW6 | Follow `lesson27.md`. Run your tests before and after the repair. Complete `DOCUMENTATION.md` and push Lessons 23–27 together. | Due before class at Lesson 28 |

(l27-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-27">
<summary><strong>When should a check run automatically?</strong><span>Optional · Ungraded · 5 min</span></summary>

<p>A <strong>hook</strong> runs an action when an event occurs. For example, a <a href="https://code.claude.com/docs/en/hooks-guide">Claude Code hook</a> can run a command after an agent edits a file. A scheduled workflow runs at a particular time. Choose the trigger according to when the evidence can become stale.</p>

<p>A developer changes a program that exports a table. Yesterday’s saved CSV is still on disk. An automated check compares it with the expected rows and reports a match. Does that establish that the edited program works?</p>

<figure class="lesson-flow"><figcaption>Check the version you intend to release</figcaption><ol>
<li><strong>Trigger</strong><span>An edit changes the export function.</span></li>
<li><strong>Rebuild</strong><span>Run the edited program with a known input. Stop if the run fails.</span></li>
<li><strong>Compare</strong><span>Check the CSV produced by this run against the expected rows.</span></li></ol></figure>

<p>Trace two runs. In the first, the export succeeds and the new file matches. In the second, the export fails and the old file still matches. Which run supplies evidence about the edit?</p>

<details><summary>Reveal what each check established</summary>
<p>Only the first run verifies the edited program on the known input. In the second, the old file still matches, but the current program produced nothing to check. Preserve the last successful export with its date and report the failed run.</p></details>

<p>Read about <a href="https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills">packaging procedures as agent skills</a> and <a href="https://openai.com/index/introducing-the-codex-app/">using skills for recurring tasks in Codex</a>.</p>

</details>
