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

# Lesson 1 · Development environment, Python review, and Git

## Course overview

<div class="l01-plan">
<ol class="l01-blocks" role="list" aria-label="Course overview">
<li aria-current="step"><span>Block 1</span> Programming foundations <small>Lessons 1–10</small></li>
<li><span>Block 2</span> Software development <small>Lessons 11–19</small></li>
<li><span>Block 3</span> Programming with data <small>Lessons 20–29</small></li>
<li><span>Block 4</span> Analytical applications <small>Lessons 30–38</small></li>
<li><span>Block 5</span> Final project <small>Lessons 39–41</small></li>
</ol>
</div>

In CS 212 you’ll write programs to answer analytical questions. Early in the
course you’ll implement and test small functions. Later you’ll combine them
into programs that load data, compare alternatives and present results.

| Where to work | What to do there |
|---|---|
| This book | Read a worked example, predict the result and change an input with **Live Code**. |
| VS Code | Write, run and debug your own programs. Your homework folder includes ungraded practice. |
| GitHub | Check which version you submitted and read its history. |

Use the {download}`Python quick reference (PDF) <downloads/python-quick-reference.pdf>`
to look up syntax as you write and debug functions. For a check or
programming assessment, use only the reference named in its instructions.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Configure and use the CS212 Python development environment in VS Code to run and debug Python programs.
2. Execute a basic Git workflow using clone, pull, status, add, commit, and push.
3. Interpret repository status and commit history to determine the current state of a project.
4. Distinguish appropriate uses of Python scripts and Jupyter notebooks in an analytical workflow.
:::

(install-vscode)=
## Development environment

### Install the tools

**Before class**, use pages 1–2 of the setup guide below.

1. **GitHub** · Create an account or sign in.
2. **Self Service Client** · Install Git, Python 3.11.4 and Visual Studio Code.
   Wait for all three installations to finish. If VS Code asks for administrator
   credentials to update, cancel the update and use the installed version.
3. **VS Code → Extensions** · Install **Python**, **GitHub Pull Requests** and **Ruff**.

**Why do both steps mention Python?** The Python **interpreter** runs your code.
The Python **extension** adds editor features. You need the interpreter
even when the extension is installed.

**In class**, share your GitHub username privately with your instructor.
Use that account for the Classroom50 invitation.

{download}`Download the illustrated Windows setup guide (PDF, 3 pages) <downloads/cs212-setup.pdf>`

(git-first-copy)=
### Clone your HW1 repository

**Git** records versions of files in a **repository**. **GitHub** hosts your
assigned copy online. **Cloning** creates a local repository on your computer
with the files and their history.

<div class="git-route" role="group" aria-label="Clone HW1 once from GitHub to your computer.">
<div class="git-place"><strong>GitHub</strong><span>Assigned HW1 repository</span><code>origin</code></div>
<div class="git-paths">
<div><span>Clone once · <code>git clone</code></span><i aria-hidden="true"></i></div>
</div>
<div class="git-place"><strong>Your computer</strong><span>HW1 folder in VS Code</span><code>local repository</code></div>
</div>

1. Follow page 3 of the guide. Accept your HW1 invitation and copy the
   HTTPS address of your assigned repository from GitHub.
2. In VS Code, open the Command Palette with **Ctrl+Shift+P**, choose
   **Git: Clone** and paste that address. Select a parent folder you can find again.
3. Open the cloned folder. Git saves the address under the remote name
   `origin` so you can exchange commits with that repository.

Clone each assignment once. Next time, reopen the folder with **File → Open Recent**.
Saving in VS Code updates the local file. The {ref}`Git workflow <l01-git>`
shows how that edit reaches GitHub.

(check-python-support)=
### Find the practice and graded files

The **repository root** is the top folder of the clone. Open that folder in
VS Code. Your HW1 folder may have your GitHub username in its name. This
view shows just the files you need for Lesson 1.

```text
HW1/
├── README.md               Links for all three lessons
├── check.py                Local checker
├── DOCUMENTATION.md        Help, correction and submission record
├── lesson01.md             Graded instructions
├── lesson01.py             Graded code
└── practice/
    ├── lesson01.md         Practice instructions
    └── lesson01.py         Practice code
```

The terminal’s **working directory** is the folder it currently uses.
A **relative path** starts there. From the HW1
root, `lesson01.py` and `practice/lesson01.py` identify different files.
The editor tab may show only the filename. Check the path above the code
before you edit.

In the Command Palette, choose **Python: Select Interpreter** and select
Python 3.11.4. Open **Terminal → New Terminal**. The terminal is where
you type shell commands. Run these from the HW1 root.

| Command | What to look for |
|---|---|
| `git status` | A fresh clone reports a clean working tree. This means Git sees no pending file changes. |
| `git remote` | `origin` is the saved remote name. This check also works offline. |
| `python --version` | `Python 3.11.4` |
| `python check.py --help` | The options include `--practice`, `--lesson` and `--task`. |

A fresh clone already has the starting files. When you return to the
project, check `git status` first. If the working tree is clean, run
`git pull` to bring in updates before editing.

(setup-01)=
### Install Ruff and check the starter

The Ruff extension highlights possible mistakes as you type. The terminal
command checks files saved on disk. Install the command-line package once
in your selected Python environment.

```sh
python -m pip install ruff==0.14.0
python -m ruff --version
python -m ruff check practice/lesson01.py
```

The second command should report `ruff 0.14.0`. Using `python -m` runs
the named tool with the same interpreter you use for your program.
**Ruff** checks style and common mistakes. **The local checker** runs
your code and compares its results with expected answers. A file can
pass a style check and still calculate the wrong result.

Run `python check.py --practice 1`. On the untouched starter, **0/3**
with `NotImplementedError` means the checker reached the unfinished
function. If Python cannot open the file, check your working directory
before changing any code.

(l01-troubleshoot-your-workspace)=
### Troubleshoot your workspace

**Check the interpreter path.** In the VS Code terminal, enter `python`.
The prompt changes to `>>>`. Python now reads what you type as Python code.

A **module** groups related names and operations. Here `import sys` gives
you access to Python’s system information module. The dot in `sys.version`
selects the value named `version` from that module. Type these lines at
the Python prompt, then use `exit()` to return to the shell.

```python
import sys

print(sys.version)
print(sys.executable)
```

Look for the version number at the start of `sys.version`. The second
call prints the program’s path, `sys.executable`.
Compare that path with the interpreter selected in VS Code. Two installations can have the same version and
different packages. The browser has its own Python environment, so
running this example there tells you about the browser.

| Symptom | What to check first |
|---|---|
| Windows says Python was not found | Close **all** VS Code windows. Install or confirm Python in Self Service Client. Reopen VS Code, select the interpreter and open a new terminal. |
| `can't open file 'check.py'` or `not a git repository` | Reopen the cloned folder containing `README.md` and `check.py`. Start a new terminal there. |
| `No module named ruff` | Compare interpreter paths. Run the Ruff install above using the Python that will run the check. |
| `SyntaxError` when you enter a shell command | Look for `>>>`. Leave the Python prompt with `exit()` and try again in the terminal. |
| The result ignores your latest edit | Check the path, save with **Ctrl+S** and rerun the command for that file. |

[VS Code · Python environments](https://code.visualstudio.com/docs/python/environments)
· [Course packages and browser help](workspace.md)

## Python refresher

### The Python prompt and a saved script

An **expression** produces a value. In an interactive Python session, typing
an expression at `>>>` displays its value. A **script** is a saved file
of Python instructions. When you run a script, Python evaluates the same
expression, but you need `print()` to see its value in the terminal.

<div class="l01-compare" role="group" aria-label="The same calculation in the Python interpreter and a saved script">
<div><strong>Interactive interpreter</strong><pre><code>&gt;&gt;&gt; minutes = 6
&gt;&gt;&gt; minutes * 3
18</code></pre></div>
<div><strong>Saved script</strong><pre><code>minutes = 6
print(minutes * 3)
<span># Output: 18</span></code></pre></div>
</div>

- **Python prompt** · `>>>` marks where to type. Leave it out of a script.
- **Terminal** · `python report.py` starts a fresh interpreter and runs the saved file from the top.
- **TeachBook** · Open the rocket menu, choose **Live Code** and wait for
  **Python interaction ready!** Editable cells now have a **run** button.
  Other code blocks show commands or files to try in VS Code.

See {ref}`Browser help <browser-live>` for startup and running an example locally.

**Run a saved file.** In the simulation below, Auto Save is off. You
edited a report’s cutoff from 8 to 10. Predict the output, then try
**Run in terminal**, **Save file**, and **Run in terminal** again.

<div class="l01-demo" data-save-demo role="group" aria-label="Simulated editor and terminal for report.py">
<div class="l01-panes">
<div class="l01-pane">
<div class="l01-pane-title"><strong>Editor · report.py</strong><span class="l01-file-state">● Unsaved</span></div>
<div class="l01-code"><code><span>1</span>limit = <b>10</b></code><code><span>2</span>print("Cutoff:", limit)</code></div>
<div class="l01-disk">Saved on disk <code>limit = <b>8</b></code></div>
</div>
<div class="l01-pane l01-terminal">
<div class="l01-pane-title"><strong>Terminal</strong><span>Python 3.11.4</span></div>
<div class="l01-output"><code>&gt; python report.py</code><code class="l01-last-run">Cutoff: 8</code></div>
</div>
</div>
<div class="l01-actions" hidden><button type="button" data-run>Run in terminal</button><button type="button" data-save>Save file</button><button type="button" data-reset>Reset</button></div>
<div class="l01-note" role="status">Python reads the file on disk. Save the edit and run the script again to see the new cutoff.</div>
</div>

The first run prints `Cutoff: 8` because the terminal runs the copy on disk.
Saving writes `10` to disk. The terminal still shows the earlier result
until you run the file again and see `Cutoff: 10`.

(l01-names-types-and-conversion)=
### Names, types and conversion

An **assignment** evaluates the expression on the right of `=` and binds
the name on the left to the resulting object. A **type** determines what
operations mean for that object. Compare `minutes = 6` and `label = "6"`.

<div class="l01-bindings" role="group" aria-label="minutes refers to integer 6 and label refers to the string 6">
<div><code>minutes</code><span aria-hidden="true">→</span><strong><code>6</code> <small>int</small></strong></div>
<div><code>label</code><span aria-hidden="true">→</span><strong><code>"6"</code> <small>str</small></strong></div>
</div>

| Type | Example | Operation | Result |
|---|---|---|---|
| `int` · whole number | `6` | `6 * 3` | `18` |
| `float` · floating-point number | `6.0` | `6.0 * 3` | `18.0` |
| `str` · text | `"6"` | `"6" * 3` | `"666"` |
| `bool` · truth value | `True` | `6 > 3` | `True` |

**Printed values can hide their types.** A file supplies a trip duration
as text. Compare the values on the first line of output with their types
on the second. Predict the result of multiplying each by three.

```{code-cell} python
raw = "6"
minutes = int(raw)
print(raw, minutes)
print(type(raw), type(minutes))
print(raw * 3, minutes * 3)
```

The first line displays `6 6`. The second identifies `str` and `int`.
The last displays `666 18` because multiplication repeats a string but
multiplies numbers. `int(raw)` created an integer and left the string
bound to `raw` unchanged.

Change `raw` to `"06"`. The leading zero matters in a label such as
a route ID. It disappears when you convert the label to a number. Decide
whether you need a label or a quantity before converting.

[Python tutorial · Numbers](https://docs.python.org/3.11/tutorial/introduction.html#numbers)
· [Text](https://docs.python.org/3.11/tutorial/introduction.html#text)

### Assignment records the result of a calculation

Three trips take six minutes each. After calculating a total, you learn
that each trip actually took eight minutes.

:::{admonition} Browser experiment A · A revised estimate
:class: experiment

Predict both outputs. Run the cell, then move `minutes = 8` above the
multiplication and run it again. For a third run, restore the original
order and start with `minutes = "6"`. Track the value and type of
`minutes` when Python evaluates the multiplication.
:::

```{code-cell} python
:tags: [experiment]
minutes = 6
trips = 3
total = minutes * trips
minutes = 8

print(minutes)
print(total)
```

| Just after this statement | `minutes` | `trips` | `total` |
|---|---:|---:|---:|
| `trips = 3` | 6 | 3 | Unassigned |
| `total = minutes * trips` | 6 | 3 | 18 |
| `minutes = 8` | 8 | 3 | 18 |

The original program displays `8` and `18`. The assignment to `total`
runs once. Changing `minutes` later leaves that result in place.

Moving the correction before the multiplication gives `8` and `24`.
Starting with `"6"` in the original order gives `8` and `666` because
Python repeats the string before `minutes` becomes an integer.
This same issue can leave a {ref}`notebook result <l01-books>` out of date.

(l01-reading-a-function-call)=
### Reading a function call

A **function** groups instructions under a name. It can send a result
back to the code that called it. Match each piece below to the example.

| Look for | What it does |
|---|---|
| `def trip_minutes` | Defines the function. Python runs the indented body when you call it. |
| `minutes: int` and `-> int` | **Type hints** describe the expected input and result. A text argument like `"6"` stays text until you convert it with an operation such as `int("6")`. |
| `trip_minutes(6, 3)` | Passes the **arguments** `6` and `3` to the **parameters** `minutes` and `trips`, in order. |
| `return` | Sends the result back to the call on the `duration` line. |
| `f"..."` | Creates an **f-string**. Python inserts the value of each expression in braces into the text. |

```python
def trip_minutes(minutes: int, trips: int) -> int:
    return minutes * trips

duration = trip_minutes(6, 3)
print(f"Travel time: {duration} min")
```

<figure class="lesson-flow">
<figcaption>Follow the value back to the caller</figcaption>
<ol>
<li><strong>Call</strong><span><code>trip_minutes(6, 3)</code> gives <code>minutes</code> the value 6 and <code>trips</code> the value 3.</span></li>
<li><strong>Return</strong><span><code>6 * 3</code> gives <code>18</code>. The caller stores that integer in <code>duration</code>.</span></li>
<li><strong>Display</strong><span><code>{duration}</code> becomes <code>18</code> in <code>Travel time: 18 min</code>.</span></li>
</ol>
</figure>

**Check the types.** Try `print(type(trip_minutes), type(duration))`.
You get `<class 'function'>` and `<class 'int'>`. The name `trip_minutes`
refers to the function itself. Parentheses after a name request a call,
even when the parentheses are empty.

The name `duration` tells the reader what the calculation produces.
A comment starts with `#` and can explain a choice the numbers alone
cannot convey. For instance, a round trip counts as two trips here.

```python
# Count the return trip even if the vehicle is empty.
duration = trip_minutes(6, 2)
```

(l01-printing-a-result-and-returning-a-value)=
### Printing a result and returning a value

Consider two functions for reporting travel time. Predict which one
provides a value that another calculation can use.

```{code-cell} python
def show_minutes(minutes, trips):
    print(minutes * trips)


def trip_minutes(minutes, trips):
    return minutes * trips


shown = show_minutes(6, 3)
returned = trip_minutes(6, 3)
print(f"Caller received {shown} and {returned}")
```

| Call | What the function displays | What the caller receives |
|---|---|---|
| `show_minutes(6, 3)` | `18` from `print` | `shown` gets `None` because the function ends without a `return` statement. |
| `trip_minutes(6, 3)` | Nothing | `returned` gets the integer `18`. |

That explains the second line of output, `Caller received None and 18`.
A checker that calls the function receives its **return value**.

**Add a five-minute stop.** Try `print(returned + 5)` at the bottom of
the cell. You should see `23`. Replacing `returned` with `shown` raises
`TypeError` because Python cannot add `None` and `5`.

### Running a file versus importing it

You want `travel.py` to display an example when you run it directly.
You also want another program to import its functions without
displaying the example. Python sets `__name__` in each module.
Read `__name__` as “dunder name.” **Dunder** is short for **double
underscore**. Python supplies this value for you. Running
`python travel.py` sets `__name__` to `"__main__"`. Importing the file
with `import travel` sets it to `"travel"`.

The **main guard**, `if __name__ == "__main__":`, checks for a direct
run. The `==` operator compares the two values. The `if` runs the
indented sample call only when they match.

```python
def trip_minutes(minutes, trips):
    return minutes * trips


if __name__ == "__main__":
    print(trip_minutes(6, 3))
```

The function definition is outside the guard, so Python defines
`trip_minutes` in both cases.

| When you… | What Python does |
|---|---|
| Run `python travel.py` | Sets `__name__` to `"__main__"`, defines the function and runs the sample call. You see `18`. |
| Import `travel` from another program | Defines the function and skips the guarded sample call. The importing program can call `travel.trip_minutes(4, 5)` and receive `20`. |

The HW1 checker loads your saved file and calls the requested function
with its own arguments. Changing the sample call under the guard can
help you investigate an input. It leaves the function’s behavior for
the checker unchanged. Code outside the guard at the top level still
runs when the checker loads the file.

### Reading an unfinished function

The assignment instructions show a function header with `...` in place
of the body. In the starter file, look for a **docstring** at the
start of the body. This triple-quoted text describes what the
function should do.

The line `raise NotImplementedError` deliberately interrupts the call
with an **exception**. It signals to you and the checker that the
function still needs an implementation. Any code you put after that
line in the same block will never run.

```python
def trip_minutes(minutes: int, trips: int) -> int:
    """Return the total travel time in minutes."""
    raise NotImplementedError
```

Keep the header and docstring. In this example, replace
`raise NotImplementedError` with `return minutes * trips`. Now
`trip_minutes(6, 3)` returns `18`.

[Python tutorial · Defining functions](https://docs.python.org/3.11/tutorial/controlflow.html#defining-functions)
· [Python · The main guard](https://docs.python.org/3.11/library/__main__.html)

<p class="l01-practice"><strong>Try P1.1</strong> · In <code>practice/lesson01.md</code>, return a value another function can use.</p>

## Debugging

### Identify the kind of error

A program can fail before it starts, stop while running, or finish with
a plausible but incorrect result. Consider a report that needs a numeric
total of 18 minutes.

| Error | Example | Cause |
|---|---|---|
| **Syntax error** | `total = (6 * 3` | The opening `(` has no matching `)`. Python cannot parse the statement. |
| **Runtime error** | `total = "6" + 3` | Python raises `TypeError` when `+` tries to combine a string with an integer. |
| **Logic error** | `total = "6" * 3` | Repeating the text gives `"666"`. The report needs the number `18`. |

A **traceback** records the chain of calls that led to an exception.
Here the program tries to add a three-minute stop to a duration
entered as text. The file paths have been shortened.

```text
Traceback (most recent call last):
  File "travel.py", line 4, in <module>
    print(with_stop("6", 3))
  File "travel.py", line 2, in with_stop
    return minutes + stop
TypeError: can only concatenate str (not "int") to str
```

Read this traceback from the bottom up. The last line identifies an
incompatible operation. Line 2 shows where Python discovered it.
Line 4 shows how the text `"6"` reached the function. Decide where a
text reading should become a number, then rerun the failing input.
[Python · Reading errors](https://docs.python.org/3.11/tutorial/errors.html)

### Breakpoints and variables

A **debugger** lets you pause a running program and inspect its state.
In VS Code, open the Python file you want to run, click beside a line
number to set a **breakpoint**, then press **F5**. Choose **Python File**
if prompted. The highlighted line is the statement Python will execute
**next**.

In the simulation, predict the value and type of `total` before using
**Step Over**. The red dot marks the breakpoint.

<div class="l01-demo" data-debug-demo role="group" aria-label="Simulated debugger paused at a breakpoint on line 3">
<div class="l01-panes">
<div class="l01-pane">
<div class="l01-pane-title"><strong>trips.py</strong><span class="l01-paused">Paused at line 3</span></div>
<div class="l01-code"><code><span>1</span>minutes = "6"</code><code><span>2</span>trips = 3</code><code class="l01-break l01-current"><span>3</span>total = minutes * trips</code><code><span>4</span>print(total)</code></div>
</div>
<div class="l01-pane">
<div class="l01-pane-title"><strong>Variables</strong><span>Value and type</span></div>
<div class="l01-vars"><code>minutes</code><code>"6"</code><span>str</span><code>trips</code><code>3</code><span>int</span><code>total</code><code class="l01-total">Unassigned</code><span class="l01-type"></span></div>
</div>
</div>
<div class="l01-debug-row"><div class="l01-actions" hidden><button type="button" data-step>Step Over</button></div><div class="l01-note" role="status">Line 3 runs next. Inspect the type of <code>minutes</code> before stepping over the multiplication.</div></div>
</div>

**Variables** shows the names available in the current call. Use
`type(minutes)` in the **Debug Console** while paused to inspect a type.
Here the program runs successfully even though text repetition produced
the wrong result.

(l01-following-a-call-into-a-helper)=
### Following a call into a helper

An arrival is late when its delay **exceeds** the cutoff. A delay of 9
minutes should be late with a cutoff of 8. This program prints `On time`.
Trace the values `9` and `8` from the call on line 12 through the
helper call on line 6. The order of the arguments determines which
value the helper treats as the delay.

```{code-cell} python
def is_late(delay, cutoff):
    return delay > cutoff


def arrival_label(delay, cutoff):
    late = is_late(cutoff, delay)
    if late:
        return "Late"
    return "On time"


print(arrival_label(9, 8))
```

Each function call has its own **frame**, which contains its local names
and values. The **call stack** shows the active calls. When the helper
runs, the caller waits. Select a frame in VS Code to inspect that call’s
variables.

The simulation starts at the breakpoint on the call to `is_late` in
`delay.py`. The three lines appear in execution order with their original
line numbers. Try **Step Into** and compare the two frames. Use **Step Out**
to inspect the result in the caller. Restart and take **Step Over** instead.

<div class="l01-demo l01-stack" data-frame-demo role="group" aria-label="Trace the original delay.py call with reversed arguments">
<div class="l01-pane">
<div class="l01-pane-title"><strong>delay.py · Original call</strong><span class="l01-paused">Inside the helper</span></div>
<div class="l01-code"><code data-at="6"><span>6</span>late = is_late(cutoff, delay)</code><code class="l01-current" data-at="2"><span>2</span>return delay &gt; cutoff</code><code data-at="7"><span>7</span>if late:</code></div>
</div>
<div class="l01-panes">
<div class="l01-pane" data-caller>
<div class="l01-pane-title"><strong>arrival_label</strong><span>Waiting</span></div>
<div class="l01-frame"><code>delay</code><b>9</b><code>cutoff</code><b>8</b><code>late</code><b data-late>Unassigned</b></div>
<div class="l01-inactive" hidden>Returned "On time"</div>
</div>
<div class="l01-pane" data-helper>
<div class="l01-pane-title"><strong>is_late</strong><span>Active</span></div>
<div class="l01-frame"><code>delay</code><b>8</b><code>cutoff</code><b>9</b><code>delay &gt; cutoff</code><b>8 &gt; 9</b></div>
<div class="l01-inactive" hidden></div>
</div>
</div>
<div class="l01-actions" hidden>
<button type="button" data-action="into">Step Into</button>
<button type="button" data-action="over">Step Over</button>
<button type="button" data-action="out">Step Out</button>
<button type="button" data-action="continue">Continue</button>
<button type="button" data-action="restart">Restart</button>
</div>
<div class="l01-note" role="status">The first argument takes the name delay in the helper, even though the caller calls it cutoff.</div>
</div>

| VS Code action | What you can observe |
|---|---|
| **Step Over** · F10 | Run the current line and stop at the next one in this frame. The helper’s result is visible. |
| **Step Into** · F11 | Enter the helper. You can inspect the values it received. |
| **Step Out** · Shift+F11 | Finish this call and resume in the caller. |
| **Continue** · F5 | Run to the next breakpoint or the end of the program. |

**Trace the argument order.** The caller has `delay = 9` and `cutoff = 8`.
Watch how the first argument becomes the helper’s `delay`.

| Call | Comparison inside the helper | Result |
|---|---|---|
| `is_late(cutoff, delay)` | `8 > 9` | `False` |
| `is_late(delay, cutoff)` | `9 > 8` | `True` |

Change only the call to `is_late(delay, cutoff)` in the runnable example.
Verify that the label changes to `Late`. **Try equal inputs.** At 8 and 8,
both versions give the same answer. That case cannot reveal a swap.

[VS Code · Debug controls](https://code.visualstudio.com/docs/debugtest/debugging)
· [Python debugger](https://code.visualstudio.com/docs/python/debugging)

<p class="l01-practice"><strong>Try P1.2</strong> · In <code>practice/lesson01.md</code>, trace a call into a helper.</p>

### A debugging routine

1. Pick one small input and write down the expected result.
2. Reproduce the problem with the saved file. Read the traceback if there is one.
3. Pause just before the first calculation you suspect. Check names, values and types.
4. Step until the first disagreement with your prediction. Trace the value back to its source.
5. Make one change. Rerun the original input and a second case that could behave differently.

(l01-git)=
## Git and GitHub

### Commits and project history

A **commit** records a snapshot of a project, a message and a link to
its history. A **branch** is a name for a line of development. These
examples use `main`. `HEAD` identifies the current commit on your checked-out
branch. A **remote** is a named connection to another repository.

| Location | What you can inspect |
|---|---|
| **Working tree** | The files on disk, including edits you saved in VS Code. |
| **Staging area** (index) | The snapshot prepared for the next commit. |
| **Local history** | Commits you can inspect on your computer, even offline. |
| **GitHub** | The commits on the branch in your assigned remote repository. |

<div class="git-route" role="group" aria-label="Clone once from GitHub to your computer. Pull updates from GitHub. Push local commits back to GitHub.">
<div class="git-place"><strong>GitHub</strong><span>Assigned HW1 repository</span><code>origin</code></div>
<div class="git-paths">
<div><span>Clone once · <code>git clone</code></span><i aria-hidden="true"></i></div>
<div><span>Get updates · <code>git pull</code></span><i aria-hidden="true"></i></div>
<div class="git-return"><span>Send commits · <code>git push</code></span><i aria-hidden="true"></i></div>
</div>
<div class="git-place"><strong>Your computer</strong><span>HW1 folder in VS Code</span><code>local repository</code></div>
</div>

Before your first commit, check `git config user.name` and
`git config user.email` privately. These identify the author of a commit.
Signing in to GitHub determines which account can push.
If either setting is missing, follow [Git’s identity setup](https://git-scm.com/book/en/v2/Getting-Started-First-Time-Git-Setup#_your_identity).

### Everyday commands and VS Code equivalents

Git already has a version of `report.py` in the example project’s history.
Git calls this a **tracked file**. Open
**Source Control** with **Ctrl+Shift+G**. Choose either the terminal
command or the corresponding action.

| Goal | Terminal | VS Code |
|---|---|---|
| Get the first copy | `git clone URL` | **Git: Clone** in the Command Palette |
| Bring in new commits | `git pull` | **… → Pull** on a clean branch |
| See pending changes | `git status` | Inspect **Changes** and **Staged Changes** |
| Review an unstaged edit | `git diff` | Select the file under **Changes** |
| Stage one saved file | `git add report.py` | **+** beside the file |
| Review the next commit | `git diff --staged` | Select the file under **Staged Changes** |
| Record the staged version | `git commit -m "Raise cutoff"` | Type a message and select **Commit** |
| Send local commits | `git push` | **… → Push** |
| Read recent history | `git log --oneline -3` | Inspect the **Source Control Graph** |
| Inspect the latest commit | `git show HEAD` | Select that commit in the graph |

Replace `URL` with your assigned repository address. If Git opens a
full-screen view of a long result, press `q` to return to the prompt.
The [Git cheat sheet](https://git-scm.com/cheat-sheet) lists more commands.
See [VS Code · Working with remotes](https://code.visualstudio.com/docs/sourcecontrol/repos-remotes)
for the editor workflow.

(l01-follow-one-saved-change-through-a-push)=
### Follow one saved change through a push

A report starts with `limit = 8`. You save 10 and stage the file. Then
you try 12 and save again. You commit the staged change and push.

Follow `limit` through the five steps. At the end, compare the cutoff on
GitHub with the one in the working file. Use an **11-minute delay** to
check whether the difference changes the report.

<div class="git-trace" data-git-trace role="group" aria-label="Follow one line of report.py through Git">
<div class="git-trace-lead"><strong>report.py</strong> · Follow the value of <code>limit</code> after each action.</div>
<div class="git-actions" role="group" aria-label="Show the state after each action" hidden>
<button type="button">1 · Save 10</button><button type="button">2 · Stage</button><button type="button">3 · Save 12</button><button type="button">4 · Commit</button><button type="button">5 · Push</button>
</div>
<div class="git-versions" aria-live="polite" aria-atomic="true">
<div class="git-locations">
<div><span>Working file</span><code>limit = 12</code></div>
<div><span>Staging area</span><code>limit = 10</code></div>
<div><span>Local commit</span><code>limit = 8</code></div>
<div><span>GitHub</span><code>limit = 8</code></div>
</div>
<p><code class="git-command">Save in VS Code</code> <span class="git-result">The file now holds 12. The staged snapshot still holds 10. A commit followed by a push would send 10.</span></p>
</div>
</div>

After **3 · Save 12**, `git status` lists the same file twice. Here is
the relevant part of the output.

```text
Changes to be committed:
    modified:   report.py

Changes not staged for commit:
    modified:   report.py
```

Each entry compares a different pair of versions. In a **diff**, a
minus sign marks the earlier line and a plus sign marks the replacement.
The two views below show only the changed lines.

<div class="l01-compare" role="group" aria-label="The staged edit changes 8 to 10. The additional unstaged edit changes 10 to 12.">
<div><strong>git diff --staged</strong><pre><code>-limit = 8
+limit = 10</code></pre>Last commit → staged file</div>
<div><strong>git diff</strong><pre><code>-limit = 10
+limit = 12</code></pre>Staged file → working file</div>
</div>

After **4 · Commit**, `git log --oneline -3` shows the new commit first.
This example repository has only two commits. Your IDs will differ.

```text
38db754 Raise cutoff
c452042 Set the initial cutoff
```

After **5 · Push**, GitHub has the cutoff of 10, so an 11-minute delay
is late. The local working file has 12, so the same arrival is on time.
The last edit is still unstaged. If you intend to keep 12, stage that
version, review the diff, commit and push again.

[Pro Git · Recording changes](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository)
· [VS Code · Staging and committing](https://code.visualstudio.com/docs/sourcecontrol/staging-commits)

<p class="l01-practice"><strong>Try P1.3</strong> · In <code>practice/lesson01.md</code>, predict what Git will commit.</p>

### A clean working tree can still have unpushed commits

In a new session, you commit every saved change and run `git status`
before pushing.

```text
On branch main
Your branch is ahead of 'origin/main' by 1 commit.

nothing to commit, working tree clean
```

- **Clean** · The working files and staging area agree with the current commit.
- **Ahead** · Your branch has a commit missing from Git’s last known state
  of the remote branch, `origin/main`.

**Still to do here** · Push the local commit. On GitHub, check the branch,
latest commit ID and file contents to confirm your work arrived.

### Common Git problems

| Symptom | What to do |
|---|---|
| I committed but GitHub looks unchanged. | Check `git status` and `git log --oneline -3`. Push any intended pending commit. Check the assigned repository and branch in the browser. |
| I edited a file after staging it. | Compare both diffs. Stage the file again if you want the later edits included. |
| I staged the wrong file. | Choose **−** beside it under **Staged Changes**. This unstages the file and preserves your local edits. Verify with `git status`. |
| Git cannot find a repository. | Open the cloned HW1 folder and a fresh terminal there. Check `git remote`. |
| Git asks who I am. | Configure your [author identity](https://git-scm.com/book/en/v2/Getting-Started-First-Time-Git-Setup#_your_identity) and retry the commit. |
| GitHub rejected my push. | Read the message. For a permissions error, verify your account and assignment URL. If Git reports a conflict or diverging history, keep your files and ask your instructor for help before proceeding. Avoid force-pushing. |

(l01-books)=
## Scripts and notebooks

### Choosing a tool for an analytical question

Before you publish a weekly report, you need to **choose a cutoff**. Once you
choose one, you need to **apply the same rule** to each week’s data.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Script · Run the report each week
:class-card: comparison-card

**Count late arrivals using the agreed cutoff.**

A script (`.py`) runs from top to bottom in a fresh Python process when
you start it in the terminal. Put the counting rule in a function so you can
test it and reuse it next week.
:::
:::{grid-item-card} Notebook · Investigate the cutoff
:class-card: comparison-card

**Compare the counts at 8, 10 and 12 minutes.**

A notebook (`.ipynb`) lets you run one block of code (**cell**) at a time.
Call the same function with each cutoff, compare plots and explain your choice.
:::
::::

You can use both in one project. Put a tested calculation in a script,
then call it from a notebook to compare alternatives. In HW1, the checker
calls your functions with different inputs. Starting in **Lesson 20**,
you’ll also use Jupyter notebooks in VS Code to explore data and explain
what you find. For this experiment, the browser is enough.

### Notebook state and stale output

Each **cell** contains a block of code or text. The **kernel** is the
running Python session that keeps values between code cells. The output
under a cell records what happened the last time you ran that cell.

Cell 2 needs `limit` from Cell 1. The `try` block attempts the comparison.
If the kernel has no name `limit`, Python raises `NameError`. The
`except NameError` block handles that error by displaying a reminder.

:::{admonition} Browser experiment B · Recalculate a 9-minute delay
:class: experiment cutoff-pair

Run both cells in order. Change the cutoff from 8 to 10 and rerun **only
Cell 1**. Compare the new cutoff with the displayed answer under Cell 2.
Then rerun Cell 2 and compare the two outputs.
:::

```{code-cell} python
:tags: [experiment]
# Cell 1
limit = 8
print("Cutoff in minutes:", limit)
```

```{code-cell} python
:tags: [experiment]
# Cell 2
delay = 9
try:
    print("Late?", delay > limit)
except NameError:
    print("Run Cell 1 first to set the cutoff.")
```

| Cells run | Cutoff in memory | Output under Cell 2 |
|---|---:|---|
| Both cells with the original cutoff | 8 | `Late? True` |
| Only Cell 1 after the edit | 10 | `Late? True` from the earlier run |
| Cell 2 again | 10 | `Late? False` |

The comparison runs only when you execute Cell 2. If `limit` still
holds a value from an earlier run, the name exists. The error handler
cannot tell whether that value is current. Before sharing a notebook,
use **Restart Kernel and Run All** to check that the cells reproduce
your results in order. You’ll study error handling in Lesson 7.

## Assignments and submission

### Choose the right check

Run these commands from the HW1 root. For a single task, replace `X.Y` with its
lesson and task numbers. Prefix the ID with `P` for ungraded practice.

| Scope | Practice | Homework |
|---|---|---|
| One task | `python check.py --task PX.Y` | `python check.py --task X.Y` |
| This lesson | `python check.py --practice 1` | `python check.py --lesson 1` |
| Entire homework | Practice is separate. | `python check.py` |

For example, `--task 1.1` checks the first graded task. In the lesson practice check,
the first group must pass before the report checks run. Look
for **3/3** on each group. You verify Git activity yourself. For graded
homework, the local examples help you find problems before submission.
Private checks can use other inputs covered by the assignment requirements.

### Submit and verify

1. Run the graded lesson check and complete the entries in `DOCUMENTATION.md`.
2. Inspect the staged changes, commit the files and push. Compare the
   commit ID on GitHub with the one shown by `git log --oneline -1`.
   Open the submitted file and verify the code.
3. If you record the verified **code commit** in a later documentation
   update, that update gets a new ID. The earlier ID still identifies
   the code you checked.

**Next lesson** · [Expressions, decisions and functions](lesson02.ipynb).
HW1 is due **before class at Lesson 4**. Checks 1 and 2 are at Lessons 4 and 7.
PA1 is at Lesson 10.
