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

# Lesson 8 · Programming problem-solving studio

:::{admonition} Lesson objectives
:class: learning-objectives

1. Analyze a programming problem to identify requirements, inputs, outputs, constraints, and edge cases.
2. Design a solution using appropriate decomposition, data structures, and control structures.
3. Implement a working Python solution from the design.
4. Test and debug the solution using normal, boundary, and invalid inputs.
5. Evaluate and refine the solution for clarity, modularity, and correctness.
:::

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Event** | One action recorded at a particular time | A timing system records `(12, "lap")` when a runner finishes a lap 12 seconds into a sprint. |
| **State** | Information a program remembers between events | A music player remembers the track and the 42-second mark when you pause. It uses both to resume playback. |
| **Transition** | A change from one state to another | A door sensor reports `"closed"`. Opening the door changes its reading to `"open"`. |
| **Accumulator** | A value updated as more data arrives | A runner has covered `km = 5`. After a 2 km lap, `km += 2` brings the total to 7. |
| **Contract** | What a function can assume and what it must do | Your CSV reader requires a header row. If a file contains just that header, the reader promises to return `[]`. |
| **Side effect** | A change visible outside a function | A function writes `"ready"` to `status.txt`. Another program can read that text after the function returns. |

(python-tools-for-the-gate-log)=
### Dictionary operations and CSV output

| Expression | Example and effect |
|---|---|
| `"A" in scores` | With `scores = {"A": 0}`, the result is `True`. Python checks for the key even when its value is zero. |
| `times.pop("B")` | With `times = {"B": 20}`, the call returns `20` and leaves `times` empty. Repeating the call raises `KeyError`. |
| `counts.get("red", 0)` | With `counts = {"blue": 3}`, a lookup for `"red"` returns the default `0`. The dictionary still has only the key `"blue"`. |
| `sorted(scores)` | For `scores = {"B": 7, "A": 8}`, Python returns the keys as `["A", "B"]` and leaves the dictionary unchanged. |
| `writer = csv.writer(output)` | After `import csv`, pass a text file `output` opened for writing with `newline=""`. The returned writer handles commas and quoting for that file. |
| `writer.writerow(["Oak, West", 7])` | A default Python CSV writer named `writer` writes one record, `"Oak, West",7`. It adds quotes so the comma in the name stays inside the first field. |

## A process for solving a programming problem

Start with one result you can predict by hand. Use it to decide what the
program must remember, then check your code against that prediction.
Repeat the process as you add rules.

| Step | What to do | What to produce |
|---|---|---|
| **1. Define the task** | Identify who needs the result, the inputs you can assume and the output you must produce. Clarify missing rules. | A short contract, including units and error handling. |
| **2. Work an example by hand** | Try an ordinary case. Change one input to put a rule at its boundary or expose an ambiguity. | Inputs and expected results you can check without the program. |
| **3. Design the solution** | Identify what must carry over from one step to the next. Divide the work into functions. | A choice of data structures and the input and result of each function. |
| **4. Implement and test one rule** | Turn a prediction into a check. Write enough code to satisfy it, then rerun earlier checks. | A working part of the program and a test you can repeat. |
| **5. Refine and repeat** | Simplify working code and rerun the tests. For a new requirement, return to step 1. | Clearer code that still gives the expected results. |

These steps adapt the short development cycles in
[SWEBook, Chapter 2, §2.3](https://www.swebook.org/chapters/02-software-development-processes/index.html).
If you cannot predict a result in step 2, go back to the rule in step 1.
Guessing an answer would make the test as uncertain as the code.

## 1. Define the task

A training facility records a badge ID whenever someone enters or leaves
through a gate. At the end of a shift, staff want to know **how many
minutes each badge holder spent inside** and which scans need review.

**Clarify a missing rule.** What if someone never scans out? Counting through the
end of the shift would add time the log cannot confirm. Staff want
completed minutes and a separate list of **open visits** with entry times.

- **Starting state** · Everyone starts outside.
- **One visit** · Match an `IN` with the next valid `OUT` for the same ID.
- **Time** · Use whole minutes since the log began. Process scans in
  chronological order, keeping file order when the times tie.

| State before the scan | `IN` | `OUT` |
|---|---|---|
| Outside | Save the entry minute. | Flag an unmatched exit. Leave the badge outside. |
| Inside | Flag a duplicate entry. Keep the original entry minute. | Add the visit duration to the badge's total and remove its entry time. |

Only **completed visits** contribute minutes. Entering and leaving in
the same minute counts as a completed visit of zero minutes. If this
is the badge’s only visit, it gets a row with `0` in the report. A badge
with one entry and no exit appears only on the open list.

## 2. Work an example by hand

Suppose `A17` enters at minute 0, `B04` enters at minute 5 and `A17`
leaves at minute 15. The most recent entry belongs to `B04`. Using it
would give `15 - 5 = 10` minutes for `A17`, losing the five minutes
before `B04` arrived. Match the badge first, then subtract.

| After this scan | Open visits | Completed minutes |
|---|---|---|
| `0,A17,IN` | `A17` since minute 0 | None yet |
| `5,B04,IN` | `A17` since 0 and `B04` since 5 | None yet |
| `15,A17,OUT` | `B04` since 5 | `A17` has `15 - 0 = 15` minutes |

Now insert another `IN` for `A17` at minute 8. The duplicate belongs
on the review list. The expected total stays at 15. This small change
gives you a test that catches an overwritten entry time. If the program
used 8, the result would be `15 - 8 = 7`. A total of 10 suggests that
the program used the other badge’s entry.

(trace-interleaved-scans)=
### Trace state changes for interleaved events

Track three collections as events arrive. `entered` holds the start
minute of each open visit. `totals` records minutes from completed
visits. `issues` keeps the scans that broke a rule.

Choose **Restart**, then use **Next scan** to compare the open
visits at minute 8 with the ones at minute 5. Which collection changed?
Keep stepping through the log. Before the final exit, predict the total
for both visits by `A17`.

<div class="l04-map gate-trace" data-gate-trace role="group" aria-label="Trace badge scans and the three collections after each scan">
<div class="l04-controls" hidden>
<div role="group" aria-label="Scan navigation"><button type="button" data-move="start">Restart</button><button type="button" data-move="prev">Previous</button><button type="button" data-move="next">Next scan</button><button type="button" data-move="last">Finish</button><b data-count></b></div>
</div>
<div class="gate-grid">
<table aria-label="Gate log in file order">
<thead><tr><th scope="col">Minute</th><th scope="col">Badge</th><th scope="col">Event</th></tr></thead>
<tbody>
<tr><td>0</td><td>A17</td><td>IN</td></tr>
<tr><td>5</td><td>B04</td><td>IN</td></tr>
<tr><td>8</td><td>A17</td><td>IN</td></tr>
<tr><td>15</td><td>A17</td><td>OUT</td></tr>
<tr><td>18</td><td>A17</td><td>OUT</td></tr>
<tr><td>20</td><td>A17</td><td>IN</td></tr>
<tr><td>25</td><td>B04</td><td>OUT</td></tr>
<tr><td>30</td><td>C12</td><td>IN</td></tr>
<tr><td>40</td><td>A17</td><td>OUT</td></tr>
</tbody>
</table>
<div class="gate-state">
<div><strong>Open visits</strong><span>Entry minute by badge</span><code data-open>entered = {'C12': 30}</code></div>
<div><strong>Completed visits</strong><span>Total minutes by badge</span><code data-totals>totals = {'A17': 35, 'B04': 20}</code></div>
<div><strong>Scans to review</strong><span>Minute, badge and event</span><code data-issues>issues = [(8, 'A17', 'IN'), (18, 'A17', 'OUT')]</code></div>
</div>
</div>
<div role="status" aria-atomic="true">A17 completes two visits, B04 completes one and C12 has no recorded exit. Two scans need review.</div>
</div>

- At minute 8, only `issues` changes. The duplicate scan goes on the
  review list because `A17` is already inside. Keeping the original 0 gives
  `15 - 0 = 15` minutes on the first exit. Replacing 0 with 8 would
  lose eight minutes.
- At minute 18, `A17` is outside. That exit goes on the review list.
  It cannot close the first visit a second time.
- At minute 25, `B04` finishes a single visit of `25 - 5 = 20` minutes.
  The return of `A17` at minute 20 has no effect on that calculation.
- At minute 40, `A17` adds `40 - 20 = 20` minutes to the previous 15.
  Its total is **35 minutes**. The visit for `C12` that began at minute 30 remains open.

## 3. Design the solution

The hand calculation needed two entry times at once. One start time
would lose the first entry. A set of IDs would tell us who is inside
but leave out **when** each person entered.

| What must survive the next scan? | Storage | Why |
|---|---|---|
| Current entry times | Dictionary keyed by badge ID | Find the right start minute even when scans interleave. |
| Completed minutes | Separate dictionary keyed by badge ID | A badge can have completed time and an open visit. |
| Flagged scans | List | Keep repeated problems in file order. |

### Give each function one responsibility

In {ref}`Lesson 6 <l06-separate-the-calculation-from-the-display>`, the same calculation could serve two displays.
Apply that idea to a file. If tomorrow’s report needs a different
heading, which part of the program should you be able to leave alone?

Work backward from the report. The writer needs a total for each
badge. Calculating a total requires paired scans. Pairing requires an
ordered sequence of events with numeric times.

| Function | Input | Result or effect |
|---|---|---|
| `read_scans(path)` | The gate log filename | A list of tuples such as `(0, "A17", "IN")` in file order |
| `summarize(scans)` | The list of scans | A totals dictionary, an entry-time dictionary and a list of flagged scans |
| `write_totals(path, totals)` | A different filename and the completed totals | A CSV report with one row per badge that completed a visit |

A change to the heading belongs in `write_totals`. You should be able to
keep both the reader and the matching rules exactly as they are.

**Plan the check before you implement the function.** Use the three scans
from step 2. The expected tuple has three parts, in order.

1. **Totals** · `A17` completed 15 minutes.
2. **Entry times** · `B04` entered at minute 5 and is still inside.
3. **Flags** · `[]` means no scans need review.

Python compares tuple entries in order. Dictionaries with the same keys
and corresponding values compare equal regardless of insertion order.
Lists must match item by item, so a test with several flags checks their
order too.

**Test plan.** This excerpt specifies what `summarize` must return
before you write it. The complete program in step 4 runs this check
after defining the function.

```python
# One visit ends while a second badge is still inside.
scans = [(0, "A17", "IN"), (5, "B04", "IN"), (15, "A17", "OUT")]
# Check completed minutes, open visits and problems in that order.
assert summarize(scans) == ({"A17": 15}, {"B04": 5}, [])
```

If you get 10 minutes for `A17`, you can investigate the pairing logic
without opening a file.

## 4. Implement and test one rule

Start with a small example for each function. Compare its result
with your prediction before connecting it to the next function.
When a check fails, trace the first step where the values differ.

### Read and validate the log

Use {ref}`Lesson 3’s CSV header check <l03-read-the-header-before-processing-data>` to establish what each field means.
Then revisit {ref}`Lesson 7’s error policies <l07-match-a-response-to-the-contract>`. Which failures should stop the
report? Which can you record while continuing to process other scans?

| Input | Response | Reason |
|---|---|---|
| Empty file or wrong header | Raise `ValueError`. | The program cannot establish the column layout. |
| Header with no scans | Accept an empty list. | The layout is valid and there are no visits. |
| Bad field count, invalid minute, blank ID or unknown event | Raise `ValueError` before writing. | The row cannot be interpreted as a scan. |
| Duplicate `IN` or unmatched `OUT` | Record the scan in `issues` and continue. | The row is readable. Its meaning depends on this badge's earlier scans. |

The input guarantees that scans are in chronological order. A valid
minute is an integer at least zero. Badge IDs are nonempty, case-sensitive
strings. Trim surrounding spaces from data fields. The header must be
exactly `minute,badge,event`.

:::{admonition} Browser experiment A · Follow one record through the reader
:class: experiment

The list called `lines` stands in for the result of `source.readlines()`.
Predict the type of the minute before and after conversion. Run the
cell, then set `lines = ["minute,badge,event\n"]` and run it again.
What does `scans` contain when the file has only a header?
:::

```{code-cell} python
import csv

# Use two lines of text as a small CSV file.
lines = ["minute,badge,event\n", "0,A17,IN\n"]

# Read the first record once and check the order of its fields.
reader = csv.reader(lines)
header = next(reader, None)
if header != ["minute", "badge", "event"]:
    raise ValueError("Unexpected gate log header")

# The header has been consumed. Only data rows remain.
scans = []
for minute, badge, event in reader:
    # Convert the minute to a number and trim spaces from both labels.
    scans.append((int(minute), badge.strip(), event.strip()))

print(scans)
```

Expected output

```text
[(0, 'A17', 'IN')]
```

The reader supplies `"0"` as text. `int(minute)` converts it to `0`.
Keeping the badge as text preserves leading zeros in IDs like `"007"`.

| Try these lines | Result | Why |
|---|---|---|
| Header and one scan | `[(0, 'A17', 'IN')]` | The reader found three fields. |
| Header only | `[]` | The header matches and the loop runs zero times. |
| `lines = []` | `ValueError` | `next(reader, None)` returns `None`, so the header check fails. |

The last two inputs have zero data rows. **Only one has a valid header.**
This loop assumes valid field values. The complete reader below can also
reject an unknown event like `"EXIT"` without any earlier scans.

[Python · CSV readers](https://docs.python.org/3.11/library/csv.html#csv.reader)

### Separate a broken record from an invalid value

Suppose a gate log also records a station name and a minute. Focus on
just those two fields. In `"Oak, West",7`, the first comma belongs to
the station name. What if the closing quote is missing? What if the
minute is spelled `seven`? Only one of these errors breaks the CSV
format.

Here `csv.reader([row], strict=True)` creates a separate reader for
each string. The `strict=True` option tells it to report problems
such as an unfinished quote. The call to `next` asks for a record,
which is when the reader parses the text. The handler catches
`csv.Error`, the exception type defined by the `csv` module.

```{code-cell} python
import csv

# Read each sample as a separate CSV record.
for row in ['"Oak, West",7', '"Oak, West,7', 'Oak,seven']:
    try:
        # Ask the CSV reader to report broken quoting.
        print(next(csv.reader([row], strict=True)))
    except csv.Error:
        # Handle a bad record and continue with the next sample.
        print("Check the quoting")
```

Expected output

```text
['Oak, West', '7']
Check the quoting
['Oak', 'seven']
```

Strict parsing catches the unfinished quote in the second row. The
third row has two valid CSV fields. Trying `int("seven")` would expose
the problem with the minute. Remove `, strict=True` from the call to
`csv.reader` and run the cell again. The second row now
yields a single field, `['Oak, West,7']`. Without a closing quote,
the reader treats both commas as part of that field.

The complete gate example below uses the default CSV reader and assumes
well-formed quoting. It checks the field count and values itself. If a log
can contain broken quoting, a strict reader can report a `csv.Error` while
reading a record, before the program gets to validate its fields.

[Python · Strict CSV parsing](https://docs.python.org/3.11/library/csv.html#csv.Dialect.strict)

<p class="l01-practice"><strong>Try P8.1</strong> · In <code>practice/lesson08.md</code>, write a valid catalog row and a row with one invalid field. Predict the reader’s response to each.</p>

### Distinguish a missing key from minute zero

Once a scan has passed the file checks, the next question is whether it
can close a visit. Just before the exit at minute 15, `entered` holds
two entry times.

A key tells you **whether** a visit is open. Its value tells you
**when** that visit began. Both `0` and `5` are valid entry minutes.

This example previews an exit without changing the dictionary.
Run it with `"A17"`, then set `badge` to `"B04"` and `"C12"` in turn.

```{code-cell} python
# Each badge maps to the minute its current visit began.
entered = {"A17": 0, "B04": 5}
badge = "A17"
minute = 15

# Check for an entry before looking up its start time.
if badge in entered:
    start = entered[badge]
    print("Minutes inside:", minute - start)
else:
    print("Unmatched exit")
```

Expected output

```text
Minutes inside: 15
```

| Badge | `badge in entered` | Entry minute | Output |
|---|---|---|---|
| `"A17"` | `True` | `0` | `Minutes inside: 15` |
| `"B04"` | `True` | `5` | `Minutes inside: 10` |
| `"C12"` | `False` | No entry | `Unmatched exit` |

`badge in entered` checks for the key before `entered[badge]` reads its value. For `"C12"`,
Python skips the lookup, so a missing key never raises `KeyError` here.

The condition `if entered.get(badge):` would
test the truth of the returned value. For `"A17"` that value is `0`.
For `"C12"` the missing key gives `None`. Both evaluate to false, even
though only one badge is missing. Recall {ref}`Lesson 3 on keeping a valid zero <l03-keep-a-valid-zero-reading>`. Use `badge in entered` whenever the
decision depends on the presence of a key.

(l08-close-a-visit-and-add-its-minutes)=
### Close a visit and add its minutes

For an open visit, `entered.pop(badge)` returns the saved minute and
removes that entry. To update a running total, add the duration to
`totals.get(badge, 0)`. The default lets a first visit start from zero.

:::{admonition} Browser experiment B · Replace or accumulate
:class: experiment

Start with the two dictionaries just before the final scan. Badge
`A17` already has 15 completed minutes and is leaving a second time.
Predict the contents of both dictionaries after the exit. Then replace
the assignment to `totals[badge]` with `totals[badge] = duration` and run it again.
:::

```{code-cell} python
# Keep open visits separate from minutes already counted.
entered = {"A17": 20, "C12": 30}
totals = {"A17": 15, "B04": 20}
minute = 40
badge = "A17"

# Close this visit and measure its duration in minutes.
start = entered.pop(badge)
duration = minute - start

# Update the total for just the badge that left.
totals[badge] = totals.get(badge, 0) + duration

# Check both dictionaries after the exit.
print("Open:", entered)
print("Completed:", totals)
```

```text
Open: {'C12': 30}
Completed: {'A17': 35, 'B04': 20}
```

<figure class="lesson-flow">
<figcaption>Trace the second visit for <code>A17</code></figcaption>
<ol>
<li><strong>Remove</strong><span><code>entered.pop(badge)</code> removes only <code>A17</code> and returns 20.</span></li>
<li><strong>Subtract</strong><span><code>40 - 20</code> gives 20 minutes for this visit.</span></li>
<li><strong>Accumulate</strong><span>Add 20 to the earlier 15 to get 35. Assigning just <code>duration</code> loses the first visit.</span></li>
</ol>
</figure>

With `totals[badge] = duration`, the open visits are still correct, but
`A17` has only 20 minutes. A test using just one visit could never catch
this mistake.

What if `C12` leaves in the same minute it entered? Use the original
`totals[badge] = totals.get(badge, 0) + duration` to see which value
`get` supplies on a first visit. Set `badge = "C12"` and `minute = 30`
and rerun the cell.
There is no earlier total for `"C12"`, so `totals.get(badge, 0)`
returns the {ref}`default value <l04-get>` of zero. The lookup leaves
`totals` unchanged. The assignment to `totals[badge]` adds the key with a
value of `0` because this visit started and ended at minute 30.
Now `A17` still has an open visit that began at minute 20, and `C12`
appears only in `totals`.

[Python · Dictionary operations](https://docs.python.org/3.11/library/stdtypes.html#mapping-types-dict)

### Decide what to do with each scan

There are four combinations in the gate rules. Two change the state,
and the other two need the same response. Once `read_scans` has
checked that the only possible events are `IN` and `OUT`, the loop
can use two conditions and a single `else`.

| Condition | What the program knows | Action |
|---|---|---|
| `event == "IN" and badge not in entered` | The badge is outside. | Store the start minute. |
| `event == "OUT" and badge in entered` | The entry time exists. | Remove it and add the elapsed time to the total. |
| `else` | The scan repeats an entry or lacks a matching entry. | Append the scan to `issues`. |

Keeping the test for membership beside the `OUT` check makes it safe
to call `entered.pop(badge)`. Every path that reaches that call has
already established that the key exists.

Suppose the coordinator now wants to inspect **every visit**.
A total of 35 minutes could mean a single 35-minute visit or separate
visits of 15 and 20 minutes. Keep a list of intervals under each badge
ID, as in the {ref}`list of rooms under one key in Lesson 4 <l04-hashable-dictionary-keys-and-set-members>`.
For `A17`, the first exit gives `[(0, 15)]`. The second completed visit
extends that history to `[(0, 15), (20, 40)]`. `B04` needs its own list,
`[(5, 25)]`. Sharing a single list would make each badge appear to have
made the other badge’s visits.

<p class="l01-practice"><strong>Try P8.2</strong> · In <code>practice/lesson08.md</code>, trace two titles in one section. Choose a structure that keeps both.</p>

### Choose the output order

Scan order matters while matching visits. Once the totals are
known, the report needs one row per badge in ascending ID order.
Sorting the keys for output leaves the sequence of scans intact.

Use `csv.writer(output)` to create a writer for an open text file.
Pass a list of fields to `writer.writerow(...)` for each record.
The writer handles quoting, so a badge ID containing a comma can
still occupy one field.

:::{admonition} Browser experiment C · Write and inspect the report
:class: experiment

The dictionary below lists `B04` first. Predict which badge will
appear on the first data row. Run the cell and then try `totals = {}`.
:::

```{code-cell} python
import csv

totals = {"B04": 20, "A17": 35}

# Open a new report and let the CSV writer handle line endings.
with open("lesson08_minutes.csv", "w", newline="") as output:
    writer = csv.writer(output)
    writer.writerow(["badge", "minutes"])

    # Write one row per badge in ID order.
    for badge in sorted(totals):
        writer.writerow([badge, totals[badge]])

# The first with block closed the file. Open it again to check the text.
with open("lesson08_minutes.csv") as source:
    print(source.read(), end="")
```

**Expected `lesson08_minutes.csv` with the original totals**

```text
badge,minutes
A17,35
B04,20
```

1. **Open** · `newline=""` lets the CSV writer manage line endings.
2. **Write** · `writer.writerow([badge, totals[badge]])` takes the ID
   from the loop and looks up the minutes for that same ID.
3. **Read back** · `source.read()` retrieves one string. The file already
   supplies line endings, so `end=""` prevents `print` from adding another.

The first data row is `A17,35` because `sorted(totals)` supplies `A17`
before `B04` regardless of which badge finished first. The header is
outside the loop, so an empty dictionary still produces
`badge,minutes`. To see quoting in action, try `totals = {"A,17": 35}`.
The writer produces `"A,17",35`. The comma inside the ID stays inside
the first field.

In a report listing individual visits, you can sort the badge IDs while
preserving the order of visits within each badge. For `A17`, suppose
the second field should list the durations `15` and `20` together.
Convert the durations to strings before
{ref}`joining the strings <passing-text-between-helpers>`. The expression
`", ".join([str(15), str(20)])` gives `"15, 20"`. Calling
`writer.writerow(["A17", "15, 20"])` writes `A17,"15, 20"`.
The first comma separates fields. The quoted comma separates durations
inside the second field.

[Python · CSV writers](https://docs.python.org/3.11/library/csv.html#csv.writer)

### Decide when to open the destination

Recall {ref}`Lesson 3 on file modes <l03-choose-the-mode-before-opening-the-file>`.
Opening a file with `"w"` clears its previous contents immediately.

<figure class="lesson-flow">
<figcaption>When is it safe to replace the old report?</figcaption>
<ol>
<li><strong>Read and validate</strong><span>An invalid header stops the program here. The old report survives.</span></li>
<li><strong>Calculate</strong><span>Finish matching visits and adding minutes while the old report is intact.</span></li>
<li><strong>Open and write</strong><span>Only now open the destination. A failure during writing can still leave a partial file.</span></li>
</ol>
</figure>

The gate example writes to the current folder. To practice creating a
separate destination without touching the log, use a scratch folder
called `art_show` with a subfolder called `labels`.
**If the output folder is missing**, use a `Path` object to represent
its location. With a `Path` on the left, `/` joins path components.

- `Path("art_show") / "labels"` describes a folder named `labels` inside
  `art_show`. Building the path leaves the disk unchanged.
- `mkdir` creates the directory. `is_dir()` checks whether it exists as a directory.

Run the cell twice in Live Code. If you use VS Code, work in an empty
practice folder. Predict which folders the first run creates and what
will happen on the second run.

```{code-cell} python
from pathlib import Path

# Join the folder names to build a path.
folder = Path("art_show") / "labels"

# Create any missing folders and allow a repeat run.
folder.mkdir(parents=True, exist_ok=True)
print(folder.is_dir())
```

Expected output

```text
True
```

Both runs print `True`. Each setting handles a different case.

- **First run** · `parents=True` lets Python create a missing `art_show`.
- **Second run** · `exist_ok=True` allows reuse of the directory.
- **Blocked path** · A regular file named `labels` would still prevent creation.

Check `print(folder)` before calling `mkdir` on an unfamiliar path.
A typo such as `art_shwo` could create a second folder and leave you
looking in the original one for a report that never arrived.

[Python · Creating a directory](https://docs.python.org/3.11/library/pathlib.html#pathlib.Path.mkdir)

<p class="l01-practice"><strong>Try P8.3</strong> · In <code>practice/lesson08.md</code>, predict the report for a small catalog, then connect the helpers and compare the file with your prediction.</p>

(run-the-complete-gate-report)=
### Connect the reader, calculation and writer

Connect the functions in the order their results are needed. Check
`summarize` on three known scans first. Then read the full file, pass
the resulting list to `summarize` and write only its completed totals.

The test `event not in ("IN", "OUT")` checks membership in a tuple
of allowed strings. It rejects `"I"` because neither item equals `"I"`.
A test such as `"I" in "IN"` would instead look for a substring.

Follow `A17` through the nine scans. Which two records should go to
review? Which two intervals contribute minutes to the report?

<!-- sample: lesson08_gate.csv -->

Run this cell directly in {ref}`Live Code <browser-live>`. It reads the
log in file order and replaces only `lesson08_minutes.csv`. For VS Code,
download the log and run the script from a fresh folder containing it.

```{code-cell} python
import csv

def read_scans(path):
    # Read the lines while the file is open.
    with open(path, newline="") as source:
        lines = source.readlines()

    # Check the column names before unpacking any records.
    reader = csv.reader(lines)
    if next(reader, None) != ["minute", "badge", "event"]:
        raise ValueError("Unexpected gate log header")

    scans = []
    for minute, badge, event in reader:
        # Convert the time and clean the two text fields.
        minute = int(minute)
        badge = badge.strip()
        event = event.strip()

        # Reject invalid scans before adding them to the list.
        if minute < 0 or not badge or event not in ("IN", "OUT"):
            raise ValueError("Invalid gate scan")
        scans.append((minute, badge, event))
    return scans

def summarize(scans):
    # Track completed minutes, open visits and unmatched scans separately.
    totals = {}
    entered = {}
    issues = []

    # Process each scan using the state left by earlier scans.
    for minute, badge, event in scans:
        if event == "IN" and badge not in entered:
            # Start a visit only when this badge is outside.
            entered[badge] = minute
        elif event == "OUT" and badge in entered:
            # Remove the open visit and add its minutes to earlier visits.
            start = entered.pop(badge)
            duration = minute - start
            totals[badge] = totals.get(badge, 0) + duration
        else:
            # Keep the scan for review without changing the visit.
            issues.append((minute, badge, event))
    return totals, entered, issues

def write_totals(path, totals):
    # Write the header once, then report completed minutes by badge.
    with open(path, "w", newline="") as output:
        writer = csv.writer(output)
        writer.writerow(["badge", "minutes"])
        for badge in sorted(totals):
            writer.writerow([badge, totals[badge]])

# Check a small case before loading the full log.
scans = [(0, "A17", "IN"), (5, "B04", "IN"), (15, "A17", "OUT")]
assert summarize(scans) == ({"A17": 15}, {"B04": 5}, [])

# Read the log, match the visits and save the completed totals.
scans = read_scans("lesson08_gate.csv")
totals, entered, issues = summarize(scans)
write_totals("lesson08_minutes.csv", totals)

# Compare the results in memory with the file on disk.
print("Completed:", totals)
print("Open:", entered)
print("Review:", issues)
print("Saved in lesson08_minutes.csv:")
with open("lesson08_minutes.csv") as report:
    print(report.read(), end="")
```

```text
Completed: {'A17': 35, 'B04': 20}
Open: {'C12': 30}
Review: [(8, 'A17', 'IN'), (18, 'A17', 'OUT')]
Saved in lesson08_minutes.csv:
badge,minutes
A17,35
B04,20
```

(l08-follow-the-three-calls)=
(follow-the-three-calls)=
### Trace data across function calls

1. **Read.** `read_scans` closes the source after collecting its lines.
   Unpacking each record into three names raises `ValueError` for the
   wrong field count. `int` raises `ValueError` for a minute such as
   `"late"`. The explicit check rejects negative minutes, blank IDs
   and unknown event names.
2. **Match.** `summarize` starts with empty collections for every run.
   The two successful branches change the state for one badge. The
   `else` branch records the two invalid transitions. At the end,
   `entered` contains exactly the visits that never closed.
3. **Write.** `write_totals` receives only the completed minutes. A badge
   that completed one visit and then entered again can appear in both
   `totals` and `entered`. Its unfinished visit contributes no minutes.

**For a large log,** use `reader = csv.reader(source)` inside `with`
and keep the header check and loop there too. This avoids storing all
the raw lines alongside the parsed scans.

Try one more entry without changing the original file. Insert
`scans.append((45, "A17", "IN"))` immediately after
`scans = read_scans("lesson08_gate.csv")` and rerun the cell.
The file still reports 35 minutes for `A17`, and `entered` becomes
`{'C12': 30, 'A17': 45}`.
The report answers how much completed time the log documents. The
open visits answer which entries still lack a matching exit.

### Choose a case that exposes a defect

Use small inputs to distinguish a mistake in the calculation from a
mistake in reading or writing. These three checks call `summarize`
directly, so you can test the matching rules without a file.

```{code-cell} python
def summarize(scans):
    # Track completed minutes, open visits and unmatched scans separately.
    totals = {}
    entered = {}
    issues = []

    # Process each scan using the state left by earlier scans.
    for minute, badge, event in scans:
        if event == "IN" and badge not in entered:
            # Start a visit only when this badge is outside.
            entered[badge] = minute
        elif event == "OUT" and badge in entered:
            # Remove the open visit and add its minutes to earlier visits.
            start = entered.pop(badge)
            duration = minute - start
            totals[badge] = totals.get(badge, 0) + duration
        else:
            # Keep the scan for review without changing the visit.
            issues.append((minute, badge, event))
    return totals, entered, issues


# An empty log should leave all three collections empty.
assert summarize([]) == ({}, {}, [])

# A visit can last zero minutes and still count as completed.
scans = [(0, "A17", "IN"), (0, "A17", "OUT")]
assert summarize(scans) == ({"A17": 0}, {}, [])

# A duplicate entry should leave the first start time intact.
scans = [(0, "A17", "IN"), (8, "A17", "IN"), (15, "A17", "OUT")]
totals, entered, issues = summarize(scans)
assert totals == {"A17": 15}
assert entered == {}
assert issues == [(8, "A17", "IN")]

print("All three cases passed.")
```

Expected output

```text
All three cases passed.
```

The final message appears only if every assertion passes. In the
second case, reverse the two scans while
keeping both times at zero. The exit now comes first, so it goes on the
review list. The entry remains open. The result is
`({}, {"A17": 0}, [(0, "A17", "OUT")])`, so the original assertion fails.
To see the three parts, add `print(summarize(scans))` just before that
assertion. Put `"IN"` before `"OUT"` again so the second check passes
and Python can reach the third case.

To see the third case catch a defect,
remove `and badge not in entered` from the first branch of
`summarize`. The second entry now overwrites minute 0 with minute 8.
The assertion expecting 15 fails because the calculation gives 7.
Restore the condition and rerun all three checks. Keep the duplicate
case in the test set. It will expose the same error if a later edit
brings it back.

## 5. Refine and repeat

### Simplify the code while keeping the behavior

Both branches of `summarize` check for the badge in `entered`. Name that
result `inside`. Make these three edits in the loop and leave the
actions inside each branch unchanged.

| Location | New line |
|---|---|
| Just inside the `for` loop, before the `if` | `inside = badge in entered` |
| Entry condition | `if event == "IN" and not inside:` |
| Exit condition | `elif event == "OUT" and inside:` |

Compute `inside` again for **every** scan. At minute 15, `inside` is
`True` for `A17`, so the exit closes a visit. At minute 18 the same
badge scans out again. This time `inside` is `False`, so the exit goes on
the review list. Rerun the three checks. To compare the full report
with the trace, apply the same refactor in the complete program using
the original log. All results should stay the same.
That is **refactoring**. The next change requires a new result.

(change-the-report-without-changing-the-visits)=
### Filter after aggregation

Check which unit the selection rule applies to. Filtering visits before
adding them answers a different question from filtering each person’s
total after adding the visits.

The staff now want a report showing only badges with **at least 30
completed minutes**. Neither visit for `A17` lasts 30 minutes, but
together they total 35. Filtering individual visits would remove the
only qualifying badge.

Apply the new rule to the completed totals. The
{ref}`dictionary loop from Lesson 4 <l04-dict-loop>` supplies one
`(badge, minutes)` pair at a time. Test the helper with a dictionary
before connecting it to the writer.

```{code-cell} python
def qualifying_totals(totals, minimum):
    selected = {}

    # Copy qualifying badges into a new dictionary.
    for badge, minutes in totals.items():
        if minutes >= minimum:
            selected[badge] = minutes

    return selected


# Try a cutoff between the two recorded totals.
totals = {"A17": 35, "B04": 20}
selected = qualifying_totals(totals, 30)

print(selected)
assert selected == {"A17": 35}
```

Expected output

```text
{'A17': 35}
```

Only `A17` reached 30 minutes. The assertion checks the entire dictionary,
so it also checks that `B04` is absent.

Change `30` to `35` in the call to `qualifying_totals`. The same badge
qualifies because equality counts. Try `36` next. Neither badge reaches
36 minutes, so the printed result is `{}` and the original assertion
fails. Check this case with `assert selected == {}`.

Now connect the selection helper to the writer. Start with the
completed totals for both badges. Predict which dictionary the writer
receives and which badges remain in `totals`.

```{code-cell} python
import csv


def qualifying_totals(totals, minimum):
    selected = {}

    # Copy qualifying badges into a new dictionary.
    for badge, minutes in totals.items():
        if minutes >= minimum:
            selected[badge] = minutes

    return selected


def write_totals(path, totals):
    # Write the header once, then report completed minutes by badge.
    with open(path, "w", newline="") as output:
        writer = csv.writer(output)
        writer.writerow(["badge", "minutes"])
        for badge in sorted(totals):
            writer.writerow([badge, totals[badge]])


totals = {"A17": 35, "B04": 20}

# Pass only the selected badges to the existing writer.
selected = qualifying_totals(totals, 30)
write_totals("lesson08_minutes.csv", selected)

# Compare all completed totals with the rows saved in the report.
print("Completed:", totals)
with open("lesson08_minutes.csv") as report:
    print(report.read(), end="")
```

Expected output

```text
Completed: {'A17': 35, 'B04': 20}
badge,minutes
A17,35
```

The saved file now contains the header and `A17,35`. The printed
`Completed` dictionary still includes `B04` with 20 minutes. Only the
writer receives `selected`. The two visits of 15 and 20 minutes show
why filtering belongs **after** matching.

In the complete program, `qualifying_totals` belongs between matching
and writing. Use the totals returned by `summarize` as its input. The
same matching checks should still pass after you filter the report.

### Use the process on your next problem

Before writing code, complete these sentences for one rule in the
problem you are solving.

- **Contract.** Given ___, the program must produce ___. I can assume ___.
- **Example.** For input ___, I expect ___ because ___.
- **Design.** I need to remember ___. The function ___ takes ___ and produces ___.
- **Check.** If I change ___ to ___, the result should ___.
- **Refinement.** I can simplify ___ and rerun ___ to verify the behavior.

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| The first visit lasts 10 minutes instead of 15. | The exit used another badge’s entry time. | Before minute 15, compare `entered["A17"]` (0) with `entered["B04"]` (5). |
| A visit starting at minute 0 disappears. | A truth test on the entry minute rejects zero. | Compare `badge in entered` with the stored minute’s truth value. |
| A second exit counts a visit twice. | The first exit left the badge open. | Inspect `entered` after minute 15. Is `"A17"` still present? |
| The total shows only the latest visit. | The new duration replaced the running total. | Trace `A17` at minute 40. The prior 15 plus 20 should give 35. |
| A bad header erases an earlier report. | The destination opened in `"w"` mode before validation. | Trace the calls. Does a failed header check stop the program before the writer opens? |

## Assignments and submission

| Work in HW2 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson08.md` and `practice/lesson08.py` | `python check.py --practice 8` |
| Homework | `lesson08.md` and `lesson08.py` | `python check.py --lesson 8` |
| Full homework | All graded lessons | `python check.py` |

**HW2 is due before class at Lesson 9.**

**Next lesson** · [Testing fundamentals and PA1 preparation](lesson09.ipynb).
Keep your HW2 clone for local practice. PA1 follows at Lesson 10.

(l08-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-08">
<summary><strong>Which scans came just before the alert?</strong><span>Optional · Ungraded · 3 min</span></summary>

A gate operator needs the three most recent scans **before** an
alert. The full log may contain thousands of entries. Imagine a
display with three slots. Once all three are full, a new scan on
the right pushes the oldest scan off the left.

A `deque` (pronounced “deck”) is a **double-ended queue**. You can
add and remove items at either end. Import the class from Python’s
`collections` module and set `maxlen=3` to limit the history.

```{code-cell} python
from collections import deque

# Let the deque enforce the three-scan limit.
recent = deque(maxlen=3)

for scan in ["A IN", "B IN", "A OUT", "C IN", "ALERT"]:
    # Stop before adding the alert itself.
    if scan == "ALERT":
        break
    recent.append(scan)

# Show the retained scans in arrival order.
print(list(recent))
```

Expected output

```text
['B IN', 'A OUT', 'C IN']
```

The first three scans fill the queue. Adding `"C IN"` pushes `"A IN"`
out of the left end. Since `break` comes before `recent.append(scan)`,
the alert never takes up a slot. A bounded queue
is useful when older entries can safely drop out. Keep a separate log
if you must reconstruct the whole shift.

**Try it.** Move `recent.append(scan)` above the `if`. Which scan disappears?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The result becomes `['A OUT', 'C IN', 'ALERT']`. Adding the alert
evicts `'B IN'` before the loop stops. You have changed the meaning of
the history by moving just one line.

</details>

[Python · deque](https://docs.python.org/3.11/library/collections.html#collections.deque)

</details>
