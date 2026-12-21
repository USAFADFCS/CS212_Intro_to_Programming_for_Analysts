# CS 212 · Programming for Analysts

In Block 1, start with a small input and work out the expected result by
hand. Write a Python function, run it and trace any difference between
the result you expected and the one you got. In Block 2, combine functions
and objects across modules and use tests to check that a change in one
part still works for its callers. In Block 3, follow individual records
from a source file to a summary table and an interactive chart. Check
which records contribute to each result and explain why. In Block 4,
measure how models perform on new observations, simulate changes over
time and compare decisions under constraints. Apply those habits to
your team's project. In Block 5, rehearse a clean start and defend a recommendation with evidence.

## Block 1 · Programming foundations

| Lesson | Focus | Bring or finish |
|---|---|---|
| [1 · Environment and Git](lesson01.ipynb) | Run, debug, save, and submit work | HW1 workspace |
| [2 · Expressions, decisions, and functions](lesson02.ipynb) | Values, conditions, and return contracts | HW1 Lesson 2 |
| [3 · Iteration and file processing](lesson03.ipynb) | Loop state and file-to-function flow | HW1 Lesson 3 |
| [4 · Collections and NumPy](lesson04.ipynb) | Representations, indexing, and mutation | HW1 due before class; Check 1; open HW2 |
| [5 · Iteration patterns](lesson05.ipynb) | Filter, transform, search, and maintain state | HW2 Lesson 5 |
| [6 · Function design and recursion](lesson06.ipynb) | Interfaces, decomposition, and nested structure | HW2 Lesson 6 |
| [7 · Debugging and exceptions](lesson07.ipynb) | Trace, inspect, validate, and handle failures | Check 2; HW2 Lesson 7 |
| [8 · Problem-solving studio](lesson08.ipynb) | Connect requirements, data, and functions | Complete HW2 |
| [9 · Testing and PA1 preparation](lesson09.ipynb) | Choose cases and use failures as evidence | HW2 due before class |
| [10 · Programming Assessment 1](lesson10.md) | Testable content and assessment workflow | PA1; PEX1 released afterward |

## Block 2 · Software development and CS foundations

| Lesson | Focus | Bring or finish |
|---|---|---|
| [11 · Modules and reuse](lesson11.ipynb) | Find names, import tools, and separate responsibilities | Open HW3 |
| [12 · Objects and classes](lesson12.ipynb) | Trace each instance as its methods run | PEX1 checkpoint, prepare for Check 3 |
| [13 · Composition and interfaces](lesson13.ipynb) | Connect objects through their methods | Check 3, finish HW3 |
| [14 · Algorithms and data structures](lesson14.ipynb) | Measure the work required by a lookup | HW3 due before class, open HW4 |
| [15 · Unit testing](lesson15.ipynb) | Design pytest tests and protect a repair | PEX1 due before class |
| [16 · Design and refactoring](lesson16.ipynb) | Extract a shared rule and verify its callers | Check 4 |
| [17 · DataFrames and selection](lesson17.ipynb) | Distinguish labels, positions, and masks | PEX1 code review, complete HW4 |
| [18 · Integration and PA2 preparation](lesson18.ipynb) | Read a diff, repair an interface, and rehearse | HW4 due before class |

## Block 3 · Programming with data

| Lesson | Focus | Bring or finish |
|---|---|---|
| [19 · Programming Assessment 2](lesson19.md) | Testable content and assessment workflow | PA2, then PEX2 release |
| [20 · Transform and aggregate](lesson20.ipynb) | Compare observations and grouped summaries | Open HW5 and your first local notebook |
| [21 · Combine data](lesson21.ipynb) | Trace unmatched records and repeated keys | PEX2 checkpoint |
| [22 · Validate data](lesson22.ipynb) | Write rules and verify corrections | Finish HW5 and PEX2 |
| [23 · Reproducible pipelines](lesson23.ipynb) | Read, transform and replace a report | HW5 and PEX2 due before class, Check 5, open HW6 |
| [24 · Visualization](lesson24.ipynb) | Build a Plotly Express figure and customize its traces | HW6 notebook and script |
| [25 · Unfamiliar APIs](lesson25.ipynb) | Read a contract and test an assumption | PEX2 code review |
| [26 · Interactive applications](lesson26.ipynb) | Connect ipywidgets to calculations and state | Check 6 |
| [27 · Pipeline tests](lesson27.ipynb) | Design fixtures and locate a failure | Finish HW6 |
| [28 · Data programming studio](lesson28.ipynb) | Rehearse the PA3 workflow | HW6 due before class |
| [29 · Programming Assessment 3](lesson29.md) | Testable content and assessment workflow | PA3, then PEX3 release |
| [30 · Exploration](lesson30.ipynb) | Challenge a conclusion in a notebook | Local HW6 practice, PEX3 checkpoint at L31 |

## Block 4 · Programming in analytical domains

| Lesson | Focus | Bring or finish |
|---|---|---|
| [31 · SQL and clustering](lesson31.ipynb) | Summarize fleet records and group similar vehicles | PEX3 checkpoint, local HW6 notebook |
| [32 · Prediction](lesson32.ipynb) | Detect overfitting and classify low returns | Finish PEX3 |
| [33 · Project design](lesson33.md) | Connect a user decision to testable components | PEX3 due before class, project kickoff |
| [34 · Team development](lesson34.md) | Review a change and integrate it safely | Team repository |
| [35 · Simulation](lesson35.ipynb) | Follow two temperatures through fixed time steps | PEX3 code review, then local HW6 notebook |
| [36 · Optimization](lesson36.ipynb) | Compare greedy and optimal officer assignments | Project checkpoint |
| [37 · Search and profiling](lesson37.ipynb) | Tune a simulator and measure runtime | Prepare for the GR |
| [38 · Graded Review](lesson38.md) | Cumulative scope and preparation | Controlled GR |
| [39 · Project integration](lesson39.md) | Test the integrated project on an unfamiliar case | Prepare for the demonstration |

## Block 5 · Final project integration

| Lesson | Focus | Bring or finish |
|---|---|---|
| [40 · Project rehearsal](lesson40.md) | Reproduce a decision from a clean start | Team repository and ungraded rehearsal |
| [41 · Presentations and synthesis](lesson41.md) | Demonstrate and defend a recommendation | Final project due before class, then presentations |

## Workspaces

Use {ref}`Live Code <browser-live>` to try browser examples. Use VS Code for
{ref}`practice and homework <course-homework>`. Complete pages 1–2 of the
{ref}`Lesson 1 setup guide <install-vscode>` before class. In class, learn
{ref}`how to get your copy of HW1 <git-first-copy>` and follow page 3.
[Resources](resources.md) lists course downloads and reference links.
[Workspace help](workspace.md) covers repositories, check commands and
{ref}`notebook setup <local-kernel-setup>`.

Submit homework **before class** on its due lesson. HW1 is due at L4, HW2 at
L9, HW3 at L14, HW4 at L18, HW5 at L23 and HW6 at L28. Finish remaining work outside class.

For assessment preparation, use the [PA1 review](lesson09.ipynb),
[PA2 review](lesson18.ipynb) or [PA3 review](lesson28.ipynb).
