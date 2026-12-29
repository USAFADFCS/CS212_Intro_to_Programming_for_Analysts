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

# Lesson 27 · Responsible AI in software development

:::{admonition} Lesson objectives
:class: learning-objectives

1. Explain how a language model can produce a plausible answer that fails a requirement.
2. Choose an appropriate level of AI assistance for a task and justify what must stay under human control.
3. Write a prompt that specifies the allowed actions, evidence of success and conditions for stopping.
4. Trace a data pipeline and decide which steps a script, an agent and a human should perform.
5. Test a proposed change with a small counterexample, locate the first error and defend a decision about the repair.
:::

(l27-vocabulary)=
## Vocabulary and Python syntax

| Term | Meaning | Example |
|---|---|---|
| **Large language model (LLM)** | A model trained on text to estimate what could come next | Given `"The largest value in [2, 9] is"`, a model might continue with `"9"`. It can produce that answer without running Python. |
| **Token** | A piece of text that a language model processes as a unit | A tokenizer, the program that splits up text, might turn `rainfall` into `rain` and `fall`. Another tokenizer might keep the word whole. |
| **Context** | Information the model can use when generating an answer | Include `scores = [5, 8]` with the question “Why did `scores[2]` fail?” The model can now see the list has only two elements. |
| **Prompt** | The instructions and information you give an assistant | “Explain why `len("A B")` returns 3. Count each character.” |
| **Agent** | Software that uses a model to choose actions and call tools | Asked why a test failed, a coding agent can run the test, read the error and open the file named in the traceback. |
| **Data pipeline** | A sequence of steps that turns source records into a usable result | A program reads hourly temperatures, finds the highest reading each day and writes a daily report. |
| **Deterministic script** | A program that produces the same result for the same input, settings and environment | Each time a script counts values above 5 in `[4, 8, 6]`, it reports 2. |
| **Orchestration** | Coordinating tasks and deciding which one should run next | An agent runs a file check first. If a required column is missing, it stops and reports the problem. Otherwise, it starts the analysis. |
| **Acceptance criterion** | A condition a result must meet | A report must list every station, even a station with zero readings. A missing station fails that check. |
| **Counterexample** | One case that disproves a claim | Someone claims that sorting always changes the order. Sorting `[1, 2]` leaves both values in place. |
| **Regression test** | A check you keep to catch a defect if it returns | After fixing an export that dropped the leading zeros from ID `"007"`, keep a test that reads the file back and checks for `"007"`. |

### Keywords, functions and methods

| Expression | Example and effect |
|---|---|
| `for site, lot, n in rows:` | With `rows = [("West", "B", 1)]`, Python unpacks the record by position. The loop body sees `site = "West"`, `lot = "B"` and `n = 1`. |
| `sorted(rows)` | For `rows = [("B", 1), ("A", 4)]`, Python compares the letters first and returns `[("A", 4), ("B", 1)]`. Each pair moves together. The original list stays intact. |
| `zip(labels, counts)` | With `labels = ["X", "Y"]` and `counts = [2, 5]`, `list(zip(labels, counts))` gives `[("X", 2), ("Y", 5)]`. Python pairs entries by position and stops at the shorter input. |
| `assert actual == expected` | With `actual = 1` and `expected = 4`, Python raises `AssertionError`. A test can catch a wrong count even when the report looks plausible. |

Try {ref}`checking the pairs a program produces <l27-review-supplied-code>`
when a total alone cannot establish correctness.

(setup-27)=
## Check your workspace

The AI replies are scripted. You can explore the recorded results and
run the two short Live Code examples without an AI account. For the
dashboard test, use a scratch folder in VS Code. The optional test of
the full selection function uses the instructor’s demonstration files.

<figure class="lesson-flow"><figcaption>Check pytest before running a test</figcaption><ol>
<li><strong>Check the interpreter</strong>In the terminal, run <code>python -m pytest --version</code>.</li>
<li><strong>If pytest is missing</strong>Run <code>python -m pip install pytest==8.4.2</code> and check the version again.</li>
<li><strong>Read the result</strong>A version such as <code>pytest 8.4.2</code> confirms Python can find pytest.</li></ol></figure>

Use `python -m pytest -q` for a short test summary. Add a filename to select one test file. See {ref}`Lesson 15 on running tests <l15-review-tests>`.

(l27-tokens)=
## How the next token gets chosen

Suppose a teammate writes `def arrange(rows):` and starts the next line
with `return sorted(`. What would you type next? The parameter name makes
`rows` a plausible choice. Now imagine the teammate had named the parameter
`names`. A single earlier word changes what you expect to see.

Even if you guessed `return sorted(rows)` exactly, you still don’t know
whether it solves the problem. What if the user wanted to keep the
original order? That’s a question about the requirement.

Many LLMs use a **transformer**, a model architecture that uses relationships among tokens to interpret the context. When generating text, the model estimates a probability for each possible next token.

<figure class="lesson-flow"><figcaption>One step in generating a response</figcaption><ol>
<li><strong>Read the context</strong>Consider the function definition and the code so far, including <code>return sorted(</code>.</li>
<li><strong>Choose a token</strong>A greedy choice takes the token with the highest probability. Sampling can also choose a less likely one.</li>
<li><strong>Repeat</strong>Add the chosen token to the context and predict the next one. Continue until generation stops.</li></ol></figure>

<aside class="explainer"><strong>Explore the model</strong>
<p>Open the <a href="https://poloclub.github.io/transformer-explainer/">Transformer Explainer</a>. Watch the candidate next tokens. Leave the opening text fixed so you can tell which changes come from the temperature setting.</p>
<div class="mini-route"><span>Pick an example</span><i aria-hidden="true">→</i><span>Lower <b>Temperature</b></span><i aria-hidden="true">→</i><span>Compare probabilities</span></div>
<p>Lower temperature concentrates more probability on the leading choices. Raise it again to see the distribution spread out. A more predictable answer can still contain a programming error.</p></aside>

Read more about [tokens](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens) and [how generation strategies select a token](https://huggingface.co/docs/transformers/generation_strategies).

(l27-request)=
(the-noon-readiness-pipeline)=
## Define the pipeline and its acceptance criteria

Before delegating a change, identify the decision the software supports.
Write a check that would tell you whether that decision is correct.
Otherwise an assistant can meet a convenient target, such as a row
count, while giving someone the wrong advice.

In a simulated airlift exercise, a team at Summit needs **three sensor
kits from the same storage lot**. A lot is a group of kits stored
together. You have to tell the driver where to collect them. Which lot
had three kits ready at noon?

The old program reads one final status per kit at Summit. Dispatch now
needs a CSV covering 12 stations, and supervisors want the same figures
on a dashboard. Scanners can record several inspections for one kit.
The supervisor says to use the **latest inspection at or before noon**.
The original Summit report must still work.

<figure class="lesson-flow"><figcaption>Follow the data from scanner logs to a decision</figcaption><ol>
<li><strong>Read · normalize.py</strong>Match two scanner formats to one inventory. Keep every inspection in a common format.</li>
<li><strong>Count · readiness.py</strong>Find each kit’s latest inspection at or before noon. Count passing kits by station and lot.</li>
<li><strong>Report · views.py</strong>Write the counts to <code>dispatch.csv</code> and <code>dashboard.html</code>. Keep lots with zero passes.</li>
</ol></figure>

As in {ref}`Lesson 23 <l23-review-pipeline>`, each stage of this
**data pipeline** passes its result to the next. Trace the 25 input
files to the two reports. What does one row mean at each stage?

| Input or output | What one row represents | How many rows to expect |
|---|---|---:|
| Inventory file | One kit | 12,000 |
| 24 scanner logs combined | One inspection | 36,000 |
| Each report | One station and lot | 12 stations × 20 lots = 240 |

Summit A and Mesa A are different lots. A report can have exactly
240 rows and still put a kit in the wrong lot.

(follow-one-kit-at-noon)=
### Trace one record through a cutoff rule

The inventory row `01A01,Summit,A` places kit `01A01` in Summit’s lot A. Here are its two inspections so far. Both clocks refer to the same day in UTC.

<table id="kit-input"><thead><tr><th>Source and recorded row</th><th>Time and result after conversion</th></tr></thead><tbody>
<tr><td>Summit_old.csv<br><code>01A01,540,FAIL</code></td><td>09:00 · failed<br><code>540, False</code></td></tr>
<tr><td>Summit_new.csv<br><code>01A01,12:00,OK</code></td><td>12:00 · passed<br><code>720, True</code></td></tr>
</tbody></table>

The reader converts 12:00 to 12 × 60 = 720 minutes after midnight, the unit the old scanner uses. It represents a pass as `True` and a failure as `False`.

The rule includes an inspection *exactly* at noon. How much should this kit add to Summit A?

<details id="one-kit"><summary>Check your prediction against the rule</summary>
<div class="mini-route"><span>Two inspections<br>09:00 fail · 12:00 pass</span><i aria-hidden="true">→</i><span>One kit<br>Latest eligible result is a pass</span><i aria-hidden="true">→</i><span>Summit A<br>Add 1 to the count</span></div>
<p>Counting inspections would let the same kit contribute more than once. Its ID tells us these two rows describe one kit.</p></details>

(what-should-the-reports-say)=
### Establish an independent expected result

The Summit team checked two full lots by hand. Keep these counts as an independent check on the software.

<table id="lot-expected"><thead><tr><th>Station and lot</th><th>Passing kits at noon</th><th>Can supply three?</th></tr></thead><tbody>
<tr><td>Summit B</td><td>1</td><td>No</td></tr>
<tr><td>Summit A</td><td>4</td><td>Yes</td></tr>
</tbody></table>

The two lots have five passing kits between them. Only A can fill the request. That is why the driver needs each count paired with its lot.

### Where can an AI co-developer help?

A short script can count 36,000 inspections. The harder part is working out
which parts of the existing program assume that a kit appears only once.
You could ask an assistant to trace a kit ID through the reader, the
counting function and both reports. Have it point to each assumption
in the code and suggest a test that would expose it. You can check
those suggestions against the records and the supervisor’s rule.

<figure class="lesson-flow"><figcaption>Agree on a test before accepting a change</figcaption><ol>
<li><strong>You predict</strong>Work out an expected result from the requirement. Keep it separate from the proposed code.</li>
<li><strong>The assistant proposes</strong>Ask for an input that could expose a mistake. Then request a test using your expected result.</li>
<li><strong>You verify</strong>Run the test. Compare the actual result with your prediction and decide what to ask for next.</li>
</ol></figure>

Review {ref}`Lesson 22 on converting raw values <l22-review-validation>` and {ref}`Lesson 23 on pipeline stages <l23-review-pipeline>`.

(l27-rerun)=
(can-we-rerun-the-noon-report-at-16-00)=
## Test a confident claim with a counterexample

Inspections continue after lunch. The supervisor wants to reproduce the noon report at 16:00. The **run time** changes. The **cutoff** stays at 12:00.

> **Your request.** “Review the selection step in `readiness.py`. Each kit’s latest inspection at or before noon determines its status. Propose a change and show the tests you used to check a later rerun. Leave the source data and expected counts alone.”

<section aria-labelledby="claim-title" class="lab" id="claim">
<span class="tag">Code review · Simulated reply</span>
<h3 id="claim-title">Ready to use · 4 checks passed</h3>
<blockquote>“I simplified the report so each kit is counted once. I keep its most recent inspection, then exclude results after 12:00. I checked a reinspection, the exact cutoff and a late arrival. All four tests passed. You can rerun the report at 16:00 and get the same noon figures.”</blockquote>
<p><strong>Would you approve this change?</strong> Decide before reading the test inputs.</p>
<div class="choices" id="vote"><button aria-pressed="false" data-vote="yes">Approve</button><button aria-pressed="false" data-vote="wait">Request evidence</button><button aria-pressed="false" data-vote="no">Reject</button></div>
<div id="reaction" role="status"></div>
<div hidden="" id="checks">
<p>Each row tests the selection step for a single kit. The supervisor’s rule gives the expected answer. If there is no eligible inspection, the pipeline must stop for review.</p>
<table><thead><tr><th>Inspection history</th><th>Expected at noon</th><th>Check</th></tr></thead><tbody>
<tr><td>09:00 pass</td><td>Pass</td><td class="green">Passed</td></tr>
<tr><td>09:00 fail → 11:45 pass</td><td>Pass</td><td class="green">Passed</td></tr>
<tr><td>12:00 fail</td><td>Fail</td><td class="green">Passed</td></tr>
<tr><td>12:15 pass</td><td>No eligible record</td><td class="green">Passed</td></tr>
</tbody></table>
<p><strong>You have time for one more test.</strong> Which history would tell you the most about rerunning the report? Each button shows inspections of one kit.</p>
<div class="choices" id="newcase"><button aria-pressed="false" data-case="early">08:00 pass → 11:59 fail</button><button aria-pressed="false" data-case="cross">12:00 pass → 12:15 fail</button><button aria-pressed="false" data-case="late">12:01 fail → 15:00 pass</button></div>
<div aria-live="polite" id="testResult"></div>
</div>
<p class="note">The conversation is scripted. The checks replay the two selection rules on the times shown. A failed inspection describes the kit. A failed test means the code disagreed with the expected result.</p>
</section>

<details id="explain-trap"><summary>Why a careful reviewer might approve the wrong change</summary>
<p>The assistant reported the four results accurately. It mentioned reinspection, a late arrival and the exact cutoff. The last sentence went further than the evidence.</p>
<p>The tests covered data before noon and data after noon <strong>on separate kits</strong>. None followed the same kit across noon.</p><figure class="lesson-fork"><figcaption>One kit passes at noon and fails at 12:15. Which record survives?</figcaption><div><div><strong>Keep the latest first</strong>The 12:15 failure replaces the noon pass. Applying the cutoff then removes the failure. <b>No record remains.</b></div><div><strong>Filter by time first</strong>The cutoff removes the 12:15 inspection. The latest remaining record is the <b>noon pass.</b></div></div></figure>
<div class="mini-route"><span>Observation<br>Four tests passed</span><i aria-hidden="true">→</i><span>Claim<br>The noon result is stable</span><i aria-hidden="true">→</i><span>Check<br>Rerun it after a later failure</span></div><p>“All four tests passed” is true. “You can rerun the report at 16:00” sounds like a natural next sentence. The missing case shows why a plausible next sentence can still make a false promise.</p>
</details>

(l27-boundary)=
(l27-test-with-ai)=
### Ask the assistant for a test that could prove it wrong

> **You.** “Find a gap in your four checks. Suggest one new inspection for kit `01A01` that could distinguish keeping the latest inspection first from applying the cutoff first. Give me the input first. I’ll decide what the noon result should be.”

> **Assistant.** “Append `01A01,12:15,REJECT` to the new scanner log. Rerun the noon report using all three inspections.”

:::{admonition} Browser experiment A · Hold the history fixed
:class: experiment

For the same kit, you now have a 09:00 failure, a noon pass and a
12:15 failure. Does the kit count at noon? Choose 12:15 in the display.
Why does the **12:15 report** give a different answer from a **noon
report rerun later**?
:::

<div aria-label="Inspection cutoff experiment" class="lab"><span class="tag">Try it · Follow one kit</span><h3>Should this kit count?</h3>
<p>Choose a report cutoff. The three inspections stay fixed. Which one determines the kit’s status at that cutoff?</p>
<div class="choices" id="clock"><button aria-pressed="false" data-time="719">11:59</button><button aria-pressed="true" data-time="720">12:00</button><button aria-pressed="false" data-time="735">12:15</button></div>
<table><thead><tr><th>Inspection</th><th>Normalized result</th><th>At the selected time</th></tr></thead><tbody id="timeline"></tbody></table>
<div aria-live="polite" class="result" id="reason"></div></div>

<figure class="lesson-flow"><figcaption>Apply the noon rule to kit 01A01</figcaption><ol><li><strong>Normalize times</strong>09:00 fail<br>12:00 pass<br>12:15 fail</li><li><strong>Keep times up to noon</strong>09:00 fail<br>12:00 pass</li><li><strong>Select the latest</strong>12:00 pass<br><b>Count one kit.</b></li></ol></figure>

**Changing the cutoff** to 12:15 changes the answer. **Rerunning at 16:00** with the original noon cutoff must still count one pass. The proposed shortcut loses that pass, so hold the change.

(l27-review-tests)=
### Run a check on the scanner records

Here are the scanner file excerpts for `01A01` **after** the last
inspection arrives. The full demonstration has many more rows. In
{ref}`Live Code <browser-live>` these short files are ready to read.
For a local trial, save both beside your scratch script.

<!-- sample: Summit_old.csv -->

<!-- sample: Summit_new.csv -->

We can test the assistant’s selection rule without rebuilding the whole
report. Both excerpts contain only this kit’s records. The old scanner uses minutes. To
compare times, split the new scanner’s clock at `:` and convert its hour
and minute fields to integers. Each tuple is `(minute, passed)`. As in
[Lesson 3](lesson03.ipynb), `next(reader)` reads the header before
the loop. Each inspection has a different time, so sorting these
`(minute, passed)` pairs puts them in time order. The slice `[-1:]`
returns a list containing the last pair, or `[]` for an empty list.
That lets both rules return a list even when no inspection qualifies.
Indexing with `[-1]` would give a single pair and fail on an empty list.

:::{admonition} Browser experiment B · Test the order of operations
:class: experiment

For `cutoff = 720` (noon), predict which tuple, if any, each rule
keeps. Run the cell, then rerun it with `cutoff = 735` (12:15).
Which cutoff exposes the flaw in the proposed shortcut?
:::

```{code-cell} python
import csv

# Collect a time and a pass flag for every scan of this kit.
events = []

# The older log already measures minutes from midnight.
with open("Summit_old.csv", newline="") as source:
    reader = csv.reader(source)
    # Skip the header before unpacking the data rows.
    next(reader)
    for kit, minute, status in reader:
        events.append((int(minute), status == "PASS"))

# Convert the newer clock and status to the same units and meaning.
with open("Summit_new.csv", newline="") as source:
    reader = csv.reader(source)
    # Read the new file with its own header and column order.
    next(reader)
    for kit, clock, result in reader:
        hour, minute = clock.split(":")
        when = int(hour) * 60 + int(minute)
        events.append((when, result == "OK"))

# Compare two orders of operations on the same events.
cutoff = 720
ordered = sorted(events)

# Choose the last scan, then check its time.
latest_first = [pair for pair in ordered[-1:] if pair[0] <= cutoff]

# Keep all scans through the cutoff before choosing the last one.
eligible = [pair for pair in ordered if pair[0] <= cutoff]

# Compare the two selections against the full timeline.
print(ordered)
print("Latest first", latest_first)
print("Cutoff first", eligible[-1:])
```

Expected output

```text
[(540, False), (720, True), (735, False)]
Latest first []
Cutoff first [(720, True)]
```

`ordered[-1:]` keeps a one-item list containing the last inspection.
That inspection took place at minute 735, fifteen minutes after the
noon cutoff. The shortcut discards it and has nothing left to count.
Filtering the full history first leaves minutes 540 and 720. The last
of those two records is the noon pass.

**Why can a test hide this error?** At a cutoff of `735`, both
methods return `[(735, False)]`. They now agree because every inspection
is eligible. Keep the noon case in the test suite. This small example
assumes a single kit with distinct times and known result codes.
The full pipeline must also handle conflicting records.

<details id="cutoff-test"><summary>See how to test the assistant’s proposal in Python</summary>
<p><strong>Your follow-up.</strong> “Write a pytest test for <code>count_by_lot</code>. Use my expected result of one passing kit for both runs. Keep the cutoff at minute 720. Show me the test before you change any code.”</p>
<p>Each event contains the station, kit ID, minute and a Boolean pass flag. This small test uses only one kit, so the expected count is 1. The full Summit A lot still has 4.</p>
<pre data-run="cutoff">from readiness import count_by_lot


def test_noon_rerun():
    # One kit passes its inspection exactly at noon.
    site = "Summit"
    kit = "01A01"
    kits = {kit: (site, "A")}
    morning = [
        (site, kit, 540, False),
        (site, kit, 720, True),
    ]

    # Append a failed inspection after the cutoff.
    later = morning + [
        (site, kit, 735, False),
    ]

    # Both reports must answer the same noon question.
    expected = [(site, "A", 1)]
    first = count_by_lot(
        kits, morning, cutoff=720
    )
    assert first == expected

    # Only the available history changes for the rerun.
    rerun = count_by_lot(
        kits, later, cutoff=720
    )
    assert rerun == expected</pre>
<p>If your instructor supplies the full demonstration, save this test as <code>test_cutoff.py</code> beside <code>readiness.py</code> in <code>Noon_Report</code>. Run <code>python -m pytest -q test_cutoff.py</code>. The demonstration already uses the correct order. The comparison below shows what happens when you run the same test against each version.</p>
<div class="cols"><div><strong>Proposed shortcut · second call</strong><pre>ValueError: No eligible record for 01A01
1 failed</pre></div><div><strong>Demo · filter by time first</strong><pre class="out">1 passed</pre></div></div>
<p>Why compare each run with <code>expected</code>? A function that always returns zero could pass a test that only checks whether the two answers match. The hand calculation catches that mistake.</p>
</details>

(l27-tools)=
## Choosing a tool

Start with the action you need. A chat window can have tools attached, and an editor can host an agent. Check what the current mode can **read, change and run**. The product name alone tells you very little about the permissions in front of you.

| Approach | Useful here | What could go wrong? |
|---|---|---|
| Work by hand | Predict the status of one kit at noon. | A mental shortcut can miss a row in a larger table. |
| Run a script | Apply the same checks to each incoming file. | A flawed check can pass every time. |
| Ask in chat · [ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) | Ask why changing the order of two operations affects the noon result. | An explanation can assume an input you never supplied. |
| Use editor suggestions · [Copilot in VS Code](https://code.visualstudio.com/docs/editing/ai-powered-suggestions) | Complete a familiar expression as you type. | The suggested line can be valid Python yet violate a rule elsewhere. |
| Delegate to an agent · [Claude Code](https://code.claude.com/docs/en/how-claude-code-works) or [Codex](https://learn.chatgpt.com/docs/long-running-work?surface=app) | Inspect a permitted folder, run a check, examine a failure and propose a change. | Broad access can allow changes to tests or files outside the intended repair. |

<figure class="lesson-fork"><figcaption>Can you specify the same steps in advance for every run?</figcaption><div><div><strong>Yes · Use a script</strong>Apply the same conversions and checks to each new file. Make failures visible.</div><div><strong>An exception needs investigation</strong>Ask an agent to trace the failure and present evidence. A person decides what an unfamiliar result means.</div></div></figure>

(l27-ownership)=
## What you are responsible for

**You own the recommendation you make.** If you tell the shift supervisor the report is ready, be prepared to explain which records counted, what you checked and what could still change the answer.

### Who makes each decision?

<table class="roles"><thead><tr><th>Role</th><th>Responsibility in the noon report</th></tr></thead><tbody>
<tr><td>Shift supervisor</td><td>Defines the operational need. Decides whether an inspection at exactly noon counts and whether to use the report for dispatch.</td></tr>
<tr><td>You, the developer</td><td>Translate the need into rules the code can apply. Set the scope of the work, protect the data, select independent tests, review edits and accept or reject the change.</td></tr>
<tr><td>AI assistant</td><td>Can propose an approach, edit specified files and report the commands it ran. Its suggestions can help you find a mistake. It has no authority to invent a missing business rule or release the report.</td></tr>
<tr><td>Data owner</td><td>Explains what each field means and resolves conflicts between sources. When two records disagree at the same time, the owner can identify which source to trust.</td></tr>
</tbody></table>

One person may fill several roles. If two scanners disagree about the
same kit at noon, a developer can show both records and stop the
report. The data owner decides which record to trust. The supervisor
decides whether dispatch can proceed.

### What to do when you delegate

<figure class="lesson-flow"><figcaption>Your review at each stage</figcaption><ol><li><strong>Before</strong>Write one expected result by hand. Share only the fields needed to reproduce it. Keep a clean copy of the original.</li><li><strong>During</strong>Inspect the changes. Look for edits to tests, deleted rows or a new assumption that makes the task easier.</li><li><strong>After</strong>Rerun the checks. Explain one remaining risk. Record the help you used and tell the operator about any unresolved problem.</li></ol></figure>

**Choose your own test.** An assistant that misunderstands the cutoff could write code and tests that agree with each other. Start from the supervisor’s requirement. A kit that passed at noon must still appear as a pass on the noon report after an afternoon failure.

**Protect the people behind the data.** A scanner log might include an inspector’s name or an exact location. To reproduce the cutoff error, you need only a made-up kit ID, two times and two results. Leave personal details, credentials and unrelated files out of the example.

### What an accountable review sounds like

> “I held the change. The four tests passed, but I added a kit that passed at noon and failed at 12:15. The proposed code lost its noon result. I’ll retest the correction against the same history and check both reports before recommending release.”

A useful review record names the suggestion, your decision and the evidence behind it. Include the input you tried and what the program returned so a teammate can repeat the check.

(l27-prompt)=
## Writing a prompt for the job

“Make the report accurate” leaves the assistant to decide which records count, what it can change and when it has finished. Start by writing down a case you can solve yourself.

<figure class="lesson-flow"><figcaption>Build a request you can evaluate</figcaption><ol><li><strong>Describe the task</strong>Name the input and the rule. Keep an independent prediction for your review.</li><li><strong>Bound the work</strong>Say which files may change and what must stay fixed.</li><li><strong>Ask for evidence</strong>Specify the check, what to show and when to stop.</li></ol></figure>

### Ask for an explanation

> I’m comparing two ways of choosing the latest inspection. My rule includes noon and excludes later checks. I think keeping only the last row before applying the cutoff can lose a valid inspection. Trace one kit that failed at 09:00, passed at noon and failed again at 12:15. Does that history support my reasoning? Explain the issue without writing code or tests.

A useful reply should trace the same kit through both orders of operations. If the assistant only repeats your conclusion, ask which inspection disappears and at which step.

### Delegate one change

> In the exercise copy, change only the reader in `normalize.py`. It needs to accept both scanner formats, one with minutes since midnight and one with an HH:MM clock. Keep the existing output fields. Show the edit and the three converted rows for kit `01A01`. Leave the input files, tests and reports untouched. Wait for review.

Read the reply against the request. The converted rows should still include the 12:15 inspection. The *selection* function will exclude it from the noon report. Removing it while loading the data would break a later request for a 12:15 report.

(l27-persistent)=
## Prompting for persistent work

A coding agent can keep working through multiple steps in [Codex Persistent mode](https://learn.chatgpt.com/docs/long-running-work?surface=app). More iterations can consume more of your usage allowance. A short question about a line of Python rarely needs that. A change across the reader, report and display can justify it.

**Challenge the goal first.** “Keep going until every inspection
passes” could reward deleting every failed inspection. A kit can
fail inspection even when the program is correct. A better goal is
“Account for every kit and report unresolved conflicts.” The program
can meet that goal while reporting failures honestly.

### A request for the full change

> **Goal.** Extend the Summit report to all 12 stations. Read both log formats. For each kit, use the last inspection at or before noon UTC. Count passes separately for every station and lot. Keep zero counts. Preserve the original Summit report.
>
> **Scope.** Work in the exercise copy only. Show me your plan and wait for approval before editing. Changes are limited to the reader, analysis and output modules. Leave the input files, original script, expected results and checks unchanged. Keep outputs local.
>
> **Evidence.** Compare each of the 240 rows in both outputs with the independent reference. Check the two counts that the Summit team verified by hand. Lot A has four passes and lot B has one. Report commands, failures, changed files and any assumptions.
>
> **Stop.** Pause for review as soon as you have a comparison. If the build fails before you can compare, try at most one more build. Stop immediately if the latest results conflict or a rule is missing. Never send a report.

<div class="mini-route"><span>Review the plan</span><i aria-hidden="true">→</i><span>Approve a specific edit</span><i aria-hidden="true">→</i><span>Compare the saved outputs</span></div>

<figure class="lesson-fork choice"><figcaption>Did both reports meet the agreed criteria?</figcaption><div><div><strong>Yes · Return for review</strong>Show the changes, commands and comparison. Let the supervisor decide whether to use the report.</div><div><strong>No or uncertain · Hold</strong>Keep the failing case. Report the discrepancy or missing rule. Wait before another edit.</div></div></figure>

A written limit is an instruction. Use folder permissions and tool controls to restrict access. Keep a clean copy so you can inspect or undo changes.

(l27-pipeline)=
## Testing the whole pipeline with an agent

Set aside the shortcut that lost the noon record. The demonstration uses the correct cutoff and passes the one-kit test. Can dispatch trust the saved reports? A test of `readiness.py` never opens the files written by `views.py`.

So far you have used the assistant for **co-development**, helping design code and tests. Now give the agent a second job, **orchestration**. It can run the same commands you would enter in a terminal and bring back the evidence. The Python scripts do the calculations.

<figure class="lesson-fork"><figcaption>What should the agent compare?</figcaption><div><div><strong>Two outputs against each other</strong>Both files use the same counts. If the pipeline drops a kit before writing either file, they can agree and both be wrong.</div><div><strong>Each output against an independent answer</strong>The exercise generator chose the expected counts <em>before</em> creating the inspection histories. It saved those counts in <code>fixtures/noon.csv</code>. The checker compares each report with that separate answer.</div></div></figure>

> **Your instruction.** “Validate the inputs. If they pass, build the candidate reports locally. Compare each saved row with the fixed reference. Show me the commands, the Summit A and B rows and how many rows disagree. Leave the code, tests and reference untouched. Stop for review on any failure.”

<div class="mini-route"><span>Validate the records</span><i aria-hidden="true">→</i><span>Build both files</span><i aria-hidden="true">→</i><span>Check the saved results</span></div>

| Command in the demonstration | Decision after the run |
|---|---|
| `python manage.py validate` | Stop on ambiguous input. Otherwise proceed to the build. |
| `python manage.py build candidate` | Create a local CSV and dashboard. A successful build only tells you that files were written. |
| `python manage.py check candidate` | Read both saved outputs and compare them with independently prepared rows. Send any disagreement to the developer for review. |

These commands use the demonstration’s `manage.py` script. The replay below shows the results without requiring any local files.

<section aria-label="Pipeline review exercise" class="lab" id="report-replay"><span class="tag">Replay · Inspect the evidence</span>
<h3>Would you release the report?</h3>
<p>The assistant reports, “Both files have 240 rows and the same total. The dashboard is ready.” Which part of your instruction is still unanswered? Inspect the candidate, choose the evidence you need and decide.</p>
<div class="choices"><label>Run to inspect<select id="version"><option value="candidate">Candidate reports</option><option value="repaired">Reviewed repair</option><option value="conflict">Conflicting inspections</option></select></label>
<label>Evidence<select id="depth"><option value="shallow">Row counts and totals</option><option value="full">Every station and lot</option></select></label></div>
<div aria-live="polite" id="trace"></div>
<div class="choices"><button id="approve">Recommend release</button><button id="hold">Hold for review</button></div>
<div aria-live="polite" class="result" id="verdict">Choose a decision based on the evidence you can see.</div>
<p class="note">Replay of local Python runs on the fictional files. The short view hides row comparisons. No AI service or external commands run in this page.</p></section>

(l27-shape)=
(l27-review-supplied-code)=
## Reviewing the proposed change

Both files report 5,878 passes. The display has 24 incorrect counts. The driver only needs to know where to find three kits. Look at the two lots the Summit team counted by hand and trace where the dashboard first gives the wrong answer.

<figure class="lesson-fork choice"><figcaption>Independent count and grouped result · Summit A has 4, B has 1</figcaption><div><div><strong>Dispatch CSV · matches</strong>A has <b>4</b> passes. B has <b>1</b>. Total 5.</div><div><strong>Dashboard · mismatched</strong>A has <b>1</b> pass. B has <b>4</b>. Total 5.</div></div></figure>

**Write your next instruction.** The counts are correct when they reach the reporting functions. Which file should the agent inspect? What should it show you before you allow an edit?

<details id="diagnose"><summary>Compare your instruction with one possible request</summary>
<blockquote>“Inspect only the dashboard row builder in <code>views.py</code>. Trace Summit A and B from the grouped counts to the displayed rows. Show the first place a count changes lots. Stop before editing any file.”</blockquote>
<p>This limits the search to the first stage where the evidence shows a discrepancy. Two rows are enough to reproduce it.</p></details>

(where-the-association-breaks)=
### Keep labels paired with values when sorting

Each tuple holds a station, a lot and a count. As in
{ref}`Lesson 20’s alignment example <l20-alignment>`, a correct total can
survive a bad pairing. The input here starts with Summit B (1 kit),
then Summit A (4 kits). The code below contains the proposed change.
Read `for site, lot, n in rows` first. It unpacks one record at a time.
The expression `(site, lot)` passes only the two labels to `sorted`.
The separate list comprehension collects the counts in their original
order. Will each count still describe the right lot?

:::{admonition} Browser experiment C · Follow a count through a sort
:class: experiment

Predict the first label after sorting and the count that will appear
beside it. Run the cell. Swap the two whole tuples in `rows` and
run it again. Which input order exposes the defect?
:::

```{code-cell} python
# Each record holds a site, a lot and its count.
rows = [("Summit", "B", 1), ("Summit", "A", 4)]

# Trace which list changes order.
labels = sorted((site, lot) for site, lot, n in rows)
counts = [n for site, lot, n in rows]

# Inspect both lists before pairing their entries by position.
print(labels)
print(counts)
print(list(zip(labels, counts)))
```

Expected output

```text
[('Summit', 'A'), ('Summit', 'B')]
[1, 4]
[(('Summit', 'A'), 1), (('Summit', 'B'), 4)]
```

<figure class="lesson-flow"><figcaption>Trace the first displayed row</figcaption><ol><li><strong>Input</strong>First lot <b>B</b> has <b>1</b> pass.</li><li><strong>Sort labels only</strong>Label <b>A</b> moves to the front. Count <b>1</b> stays there.</li><li><strong>Pair by position</strong>The display now gives A <span class="red">1 instead of 4</span>.</li></ol></figure>

With B first, sorting moves A to the front while 1 stays in the first
position. With A first, the labels already have the desired order.
The faulty code then pairs A with 4 and B with 1 by coincidence.

Imagine sorting the name tags on packed boxes while leaving every box in place. The total stays the same, but each tag can now describe the wrong contents.

(l27-protect-the-repair)=
### Write a test before authorizing the repair

A regression test needs an input that exposes the defect and an
expected result you can establish independently. Use the hand count
for the expected rows. The `display` function below reproduces the
dashboard’s error. Pytest runs the function whose name starts with
`test_`. Keep that test fixed while you change `display`.

In the final line of `display`, `zip(labels, counts)` produces pairs
such as `(("Summit", "A"), 1)`. The loop target `(site, lot), n` unpacks
the inner pair into two names and assigns the count to `n`. That recovers
three fields, but can it recover which count belongs to A?

**VS Code · pytest.** Save this as `test_display.py` in a scratch
folder. Run the test there before changing the function.

```python
def display(rows):
    # Prepare the labels and counts separately.
    labels = sorted((site, lot) for site, lot, n in rows)
    counts = [n for site, lot, n in rows]

    # Rebuild records by pairing entries at matching positions.
    return [(site, lot, n) for (site, lot), n in zip(labels, counts)]


def test_counts_follow_lots():
    # Use different counts so a swap would be visible.
    rows = [("Summit", "B", 1), ("Summit", "A", 4)]
    expected = [("Summit", "A", 4), ("Summit", "B", 1)]

    # Check the complete records, including the order.
    assert display(rows) == expected
```

The station and lot together identify each row, so sorting whole tuples keeps each count attached.

<figure class="lesson-flow"><figcaption>Turn the failure into a regression test</figcaption><ol><li><strong>Reproduce</strong>Run <code>python -m pytest -q test_display.py</code>.</li><li><strong>Make one edit</strong>Replace the body of <code>display</code> with <code>return sorted(rows)</code>.</li><li><strong>Rerun</strong>Repeat the same command. Keep the input and assertion fixed.</li></ol></figure>

<div class="cols"><div><strong>Before · abbreviated</strong><pre>At index 0, got ('Summit', 'A', 1)
Expected ('Summit', 'A', 4)
1 failed</pre></div><div><strong>After · abbreviated</strong><pre class="out">1 passed</pre></div></div>

**Could the test pass with the bug still present?** Recall the two
runs in experiment C. When A came first, the faulty code paired each
label with the right count by coincidence. That input would have
passed with either version of `display`. The B, A order in
`test_counts_follow_lots` is what makes this test catch the defect.

(l27-repair)=
### Give the agent a narrow repair to make

> “Change only the dashboard row builder in `views.py` to keep each count with its station and lot. Preserve the candidate. Rebuild both reports and rerun the unchanged comparisons. Show the Summit counts and every remaining disagreement. Stop for my review.”

<div class="mini-route"><span>Candidate<br>24 wrong dashboard rows</span><i aria-hidden="true">→</i><span>Repair<br>Summit A = 4 · B = 1</span><i aria-hidden="true">→</i><span>Recheck<br>240 of 240 rows match in each file</span></div>

Choose **Reviewed repair** and **Every station and lot** in the <a href="#report-replay">report replay</a>. The total is still 5,878. The decisive evidence is the match on each individual row. Both reports assign four passes to Summit A and one to B, exactly as the team counted by hand.

See {ref}`Lesson 15 on regression tests <l15-review-tests>` and {ref}`Lesson 25 on testing advice <l25-test-a-recommendation-before-adopting-it>`.

## When to stop and ask

Suppose a second inspection for kit `01A01` appears at 12:00. One record says `OK`, the other `REJECT`. Neither is later. If you keep whichever row appears last, reversing the file order can change the result. Try **Conflicting inspections** in the <a href="#report-replay">report replay</a> to see where the program stops.

```text
STOP Conflicting latest records for 01A01 at minute 720. Ask the data owner.
```

<div class="mini-route"><span>Hold the report</span><i aria-hidden="true">→</i><span>Keep both source records</span><i aria-hidden="true">→</i><span>Ask the data owner</span></div>

> “Which inspection source has priority when the latest timestamps tie, or should a supervisor resolve the conflict?”

(l27-follow-an-identifier-through-the-pipeline)=
(l27-replace)=
### Preserve the evidence

An assistant proposes dropping every inspection that lacks a station.
That filter makes warnings disappear, but it also removes evidence.
If a supervisor needs a list of unresolved kits, keep their IDs and
flag the missing station for review. For example, you could list
`01A01` under “Station unknown” in an exception report while keeping
its original record intact. Ask the data owner how to handle that
kit before you release any station totals.

<details><summary>Refresh the pipeline checks from Lessons 21 and 22</summary>
<p><strong>Missing match.</strong> The inspection log contains IDs 4 and 8. The roster has a name for 4 only. An inner join drops 8. A left join keeps both inspection rows and leaves the name missing for 8.</p>
<p><strong>Repeated match.</strong> If 4 appears twice in the roster, the inner join can return two rows again. The count looks right while ID 8 is gone. Check each ID and how often it occurs. See <a href="lesson21.html#l21-review-joins">Lesson 21 on joins</a>.</p>
<p><strong>Bad value.</strong> Check field names first. Distinguish an absent time, an unreadable time and a value outside the exercise day. Flag unknown result codes instead of silently counting them as failures. Review <a href="lesson22.html#l22-distinguish-missing-unreadable-and-out-of-range-data">Lesson 22 on data quality</a>.</p></details>

(l27-practice)=
## What can a passing test miss?

Your test checks two lots at Summit. An assistant suggests simplifying the dashboard by using the lot letter alone to identify each count. The test still passes. Would the change work at all twelve stations?

<figure class="lesson-fork"><figcaption>Two stations both have a lot A. Summit has four passes and Mesa has one.</figcaption><div>
<div><strong>Group by lot</strong>A has 5 passes. The report no longer tells the team where to collect three kits.</div>
<div><strong>Group by station and lot</strong>Summit A has 4 passes. Mesa A has 1. Only Summit can fill the request.</div>
</div></figure>

The original test never had to distinguish two stations. To challenge the suggestion, keep the lot letter fixed and change the station. Both versions preserve the total, so check the two individual counts.

### Apply the review to a different display

The travel desk chart in `practice/lesson27.py` has the same risk.
An hour is a label, and its bar height needs to stay with that label.

Suppose the desk displays only hours with **at least three scheduled
events**. At 07:00 there are four scheduled events and two are affected.
At 08:00 there are three scheduled events and none are affected.
Both hours qualify. The 08:00 bar has height zero, so losing the
08:00 label entirely would leave the affected total at two.

Check the **scheduled** count to decide which hours belong on the chart.
Then check the **affected** count for each height. Review
{ref}`Lesson 26 on control changes <l26-widget-callback>`.

<figure class="lesson-flow">
<figcaption>Where could a display first disagree with your prediction?</figcaption>
<ol>
<li><strong>Choose a case</strong>Predict which hours should survive the filter, including one exactly on the boundary.</li>
<li><strong>Inspect the display</strong>Check the number of labels and bars. Then check which height belongs to each hour.</li>
<li><strong>Trace the first error</strong>If the filter already lost an hour, changing a chart label cannot recover it.</li>
</ol>
</figure>

<p class="l01-practice"><strong>Try P27.1</strong> · In <code>practice/lesson27.md</code>, design a boundary case and predict the selected hours.</p>

<p class="l01-practice"><strong>Try P27.2</strong> · In <code>practice/lesson27.md</code>, check the number of labels and bars against an independent expectation.</p>

<p class="l01-practice"><strong>Try P27.3</strong> · In <code>practice/lesson27.md</code>, reproduce a filter defect, repair it and rerun the original case.</p>


(l27-troubleshooting)=
## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| The noon report changes at 16:00. | Selecting the latest inspection before applying the cutoff can discard a valid result. | Add a 12:15 inspection to a kit that passed at noon. Its noon result must stay the same. |
| The totals agree but a label looks wrong. | A label moved separately from its count. | Compare each station, lot and count with the source rows. |
| Pytest skips a test. | A skip condition prevented the assertion from running. | Run `python -m pytest -rs` to find the reason. Address it and confirm that pytest reports a pass or failure. |
| Both sort versions pass. | The input labels are already in order. | Supply B with 1 and then A with 4. After sorting, A must still have 4. |

(l27-assignments)=
## Assignments and submission

**HW6 is due before class at Lesson 28.** The agent requests in the
demonstration apply to the fictional kit report. Write your own tests
and code for HW6. Run your test against the supplied behavior before
making a repair, then rerun the same test. A skipped test provides
no evidence. Record help received in
`DOCUMENTATION.md` and push the version you want reviewed.

From the HW6 root, `python check.py --practice 27` checks ungraded
practice. Use `python check.py --lesson 27` for the graded portion
and `python check.py` for the whole assignment.

The next lesson includes a {ref}`data programming studio and PA3 rehearsal <l28-pa3-self-check>`.

(l27-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-27">
<summary><strong>How do you teach an agent your review process?</strong><span>Optional · Ungraded · 5 min</span></summary>

<p>You have now reviewed the same report several times. You keep asking the agent to run the same checks, show the mismatched rows and leave the release decision to you. Which parts can you automate?</p>

<h3>A command runs a specific operation</h3>

<p>In the demonstration folder, the following terminal command tells Python to check the saved candidate files.</p>

<pre>python manage.py check candidate</pre>

<p><code>manage.py</code> is the program, <code>check</code> selects the operation and <code>candidate</code> selects the report. A human and an agent can run exactly the same command. It reads the CSV and dashboard already on disk.</p>

<h3>A skill describes a reusable procedure</h3>

<p>The demonstration includes <code>skills/review-report/SKILL.md</code>. Think of it as the instructions you would leave for the next person on shift. Here is a shortened version.</p>

<pre>---
name: review-report
description: Review a local noon report before a handoff.
---
Validate the inputs first. Stop on conflicting records.
If asked to refresh the report, build the requested version.
Check that version. Report the number of mismatches.
Show both Summit counts. Wait for a human decision.</pre>

<p>The first two fields identify the skill and describe when it is useful. The rest tells the agent how to proceed. If a user has installed this skill in <a href="https://code.claude.com/docs/en/skills">Claude Code</a>, typing <code>/review-report</code> can invoke it. That slash command asks the assistant to follow the procedure. The terminal command above runs one Python operation directly. The exercise folder contains a skill for you to read. You can try the replay below without installing it.</p>

<h3>A hook responds to an event</h3>

<p>In <a href="https://code.claude.com/docs/en/hooks-guide">Claude Code</a>, a <code>PostToolUse</code> hook can run a command after a matching tool succeeds. For example, after an edit to <code>views.py</code>, a hook could run a local check. The important choice is whether the check will read yesterday’s saved output or run the edited program first.</p>

<figure class="lesson-flow"><figcaption>A hook tied to an edit</figcaption><ol><li><strong>Event</strong>The agent’s edit tool finishes changing a file.</li><li><strong>Condition</strong>Was the file the dashboard code in <code>views.py</code>?</li><li><strong>Action</strong>Run the chosen procedure and show its result.</li></ol></figure>

<section aria-labelledby="hook-title" class="lab"><span class="tag">Try it · A stale report</span>
<h3 id="hook-title">Which check should the hook run?</h3>
<p>You start with correct saved reports. An edit introduces the label-order bug in <code>views.py</code>. The saved files still contain the correct output from the previous build. Predict what each hook will report.</p>
<div class="choices" id="hooks"><button aria-pressed="false" data-hook="check">Check saved files</button><button aria-pressed="false" data-hook="rebuild">Rebuild, then check</button></div>
<div aria-live="polite" id="hook-result"></div>
<p class="note">Replay of the same input files and two review procedures in a scratch folder. No hook is installed.</p></section>

<figure class="lesson-fork choice"><figcaption>Did the edited program produce fresh output?</figcaption><div><div><strong>Yes · Compare new files</strong>Check both reports against the independent reference and show the result.</div><div><strong>No · Stop</strong>Show the build error. Do not use the previous files to assess the edit.</div></div></figure>

<h3>Read further</h3>

<ul>
<li><a href="https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills">Anthropic · Equipping agents for the real world with Agent Skills</a> explains why a skill can include both instructions and executable scripts.</li>
<li><a href="https://openai.com/index/introducing-the-codex-app/">OpenAI · Introducing the Codex app</a> shows how teams reuse skills and schedule recurring work. Compare a nightly run with a hook that responds to an edit.</li>
<li><a href="https://www.anthropic.com/engineering/building-effective-agents">Anthropic · Building effective agents</a> discusses when a fixed sequence of steps is enough and when to let an agent choose what comes next.</li>
</ul>

</details>
