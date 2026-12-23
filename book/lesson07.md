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

# Lesson 7 · Debugging and explicit error policies

**Complete Check 2 first.** Close the textbook during the check.
Use the provided Python quick reference. After submitting, reopen
this chapter and your **HW2** folder in VS Code.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Interpret Python tracebacks and error messages to locate likely defects.
2. Use breakpoints, variable inspection, and step execution in the VS Code debugger.
3. Diagnose and correct syntax, runtime, and logic errors using a systematic debugging process.
4. Implement input validation, assertions, and exception handling where appropriate.
5. Evaluate whether a potential error should be prevented, detected, handled, or propagated.
:::

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Defect** | A mistake that can make a program violate a requirement | Selecting the wrong character |
| **Exception** | A signal that interrupts normal execution | `IndexError` when a position does not exist |
| **Traceback** | A record of the calls leading to an exception | A display function called a helper that failed. |
| **Breakpoint** | A place where the debugger pauses before executing a line | Pause before evaluating `code[2]`. |
| **Validation** | Checking an input against its rules | Accept only the delay settings a device supports. |
| **Handler** | Code that responds to a matching exception | Supply the default when an optional key is absent. |
| **Propagation** | An exception travels back through calls until a handler matches or execution stops. | A conversion fails in a helper and its caller reports the problem. |
| **Assertion** | A statement that checks a prediction about the program | Check that ticket `"A17"` produces `"section 7"`. |

### Keywords for handling failures

| Syntax | What it does |
|---|---|
| `try:` | Run the indented statements. An exception interrupts the block. |
| `except ValueError:` | Handle a matching exception from the `try` block. |
| `except ValueError as error:` | Give the caught exception a name so the handler can report it. |
| `else:` after the handlers | Run when the `try` block reaches its end without an exception. |
| `raise ValueError("...")` | Reject an input explicitly and give the caller a reason. |
| `assert condition` | Check a prediction during testing. A false condition raises `AssertionError` in a normal run. |

## Reading a traceback

### Start with a lookup that works

A ticket's third character identifies its section. Recall
{ref}`Lesson 4 on indexing <l04-selecting-one-item-or-a-slice>`. Python counts from zero, so `code[2]`
selects the third character. For ticket `"A17"`,
`third_character` returns `"7"` and `ticket_message` builds the label
`"section 7"`.

In `print(ticket_message(ticket))`, Python needs the argument before
it can call `print`. The call to `ticket_message` in turn needs the
result of `third_character`. If that lookup fails, trace which calls
are still waiting for a value.

| Ticket | Index 0 | Index 1 | Index 2 |
|---|---|---|---|
| `"A17"` | `"A"` | `"1"` | `"7"` |
| `"AB"` | `"A"` | `"B"` | No such position |

:::{admonition} Browser experiment A · Follow a failed lookup
:class: experiment

Run the program with `"A17"`. It prints `section 7` and then
`Report complete`. Change only line 7 to `ticket = "AB"` and run
it again. Look for the last line of the error message.
:::

```{code-cell} python
def third_character(code):
    return code[2]

def ticket_message(code):
    return "section " + third_character(code)

ticket = "A17"
print(ticket_message(ticket))
print("Report complete")
```

### Read the traceback from the bottom up

With `"AB"`, line 2 tries to read past the end of the string. Python
**raises an exception** at that point. The exception interrupts the
lookup before the helper can return a character.

Running the same code with `"AB"` in a file named `ticket.py` produces
this traceback. The browser may show a different filename or extra
lines for the cell.

```text
Traceback (most recent call last):
  File "ticket.py", line 8, in <module>
    print(ticket_message(ticket))
          ^^^^^^^^^^^^^^^^^^^^^^
  File "ticket.py", line 5, in ticket_message
    return "section " + third_character(code)
                        ^^^^^^^^^^^^^^^^^^^^^
  File "ticket.py", line 2, in third_character
    return code[2]
           ~~~~^^^
IndexError: string index out of range
```

The traceback records the chain of calls on the {ref}`call stack <l06-call-stack>`
when the lookup failed. Start with the exception type, then work back
toward the input.

| Read upward | What the evidence tells you |
|---|---|
| `IndexError: string index out of range` | The string has no character at the requested position. |
| Line 2 in `third_character` | `code[2]` failed. For `"AB"`, the only valid indices counting from the left are 0 and 1. |
| Line 5 in `ticket_message` | The caller was waiting for a character to add to `"section "`. |
| Line 8 in the script | Python was evaluating the argument to `print` using the ticket set on line 7. |

The first `print` never runs because Python must finish evaluating its
argument first. Neither function handles the exception, so it travels
back through both calls. This is **propagation**. With no handler in
the script, execution stops before `Report complete`.

[Python tutorial · Errors and exceptions](https://docs.python.org/3.11/tutorial/errors.html#exceptions)

### Distinguish syntax, runtime and logic errors

An error can prevent a program from starting, interrupt a particular
run, or produce a plausible but incorrect result. Each leaves different
evidence.

| Defect | Example | First evidence to inspect |
|---|---|---|
| **Syntax** | `def third_character(code)` lacks its final colon. Python cannot parse the script. | The marked location and preceding line. Check punctuation and indentation. |
| **Runtime** | `code[2]` raises `IndexError` when `code` is `"AB"`. | The exception type, failing expression and input that reached it. |
| **Logic** | `"A17"[1]` produces `"1"` when the report requires `"7"`. | The expected result and the first value that differs from your prediction. |

For example, `"A17"[-1]` gives the right answer by coincidence. This
ticket has exactly three characters. For `"A17B"`, the last character
is `"B"` and the third is still `"7"`. The longer ticket exposes the
logic error without raising an exception.

## Debugging in VS Code

### Inspect the state before the failure

Use {ref}`Lesson 1’s debugger steps <l01-following-a-call-into-a-helper>` to follow a call that fails.
Before stepping into the helper, predict the argument it will receive.
If it receives the right text, which positions exist in that text?

1. Copy experiment A into `ticket.py` with `def third_character(code):` on line 1.
2. Set `ticket = "AB"` on line 7 and save the file.
3. Click the margin beside line 5 to set a **breakpoint**.
4. Press **F5** and select **Python File** if prompted. The highlighted line runs **next**.

| Action | What to inspect |
|---|---|
| Pause at line 5 | **Variables** shows `code = "AB"`. In the **Debug Console**, `len(code)` gives 2. |
| **Step Into** · F11 | Enter `third_character`. Before line 2 runs, compare index 2 with the last valid index, 1. |
| Select a frame in **Call Stack** | Each function has its own parameter named `code`. Both hold `"AB"` here. Selecting a frame changes which call's variables you inspect. |
| **Continue** · F5 | Line 2 raises `IndexError`. The debugger may pause on the unhandled exception. Continue to finish the run. |

Set `ticket = "A17"`, save and restart. Step into the helper again.
This time **Step Out** (**Shift+F11**) finishes the helper and returns
to its caller. Restart once more. At the same breakpoint, use
**Step Over** (**F10**) to run the call without pausing inside it.
Both paths produce `section 7`.

[VS Code · Python debugging](https://code.visualstudio.com/docs/python/debugging)
· [VS Code · Debug actions](https://code.visualstudio.com/docs/debugtest/debugging#_debug-actions)

### Diagnose a wrong answer without an exception

Imagine a version of `third_character` that uses `code[1]`. You expect
`section 7` from `"A17"`, but observe `section 1`. The result could
come from the wrong input, a wrong position, or a formatting mistake.
A breakpoint lets you distinguish the explanations.

1. **Reproduce** the result with the same saved file and input.
2. **Predict** the input and output of the smallest relevant call.
3. **Inspect** `code` in the helper. If it holds `"A17"`, the caller
   supplied the expected value. In the Debug Console, `code[1]` gives
   `"1"` and `code[2]` gives `"7"`. The value is already wrong before
   `ticket_message` adds the prefix.
4. **Repair one cause.** Change the lookup in the helper to `code[2]`.
5. **Rerun** the failing case and a case that previously worked.
   For `"A77"`, both the original and the repaired function give `"7"`.
   For `"A17"`, only the repaired function gives `"7"`. Keep a case
   with distinct second and third characters to catch a future error.

**Debugging a function in another file.** For P7.1, a scratch script
in the HW2 root can start with `from practice.lesson07 import choose_by_rank`.
The dotted path points to `practice/lesson07.py`. The import makes
`choose_by_rank` available in your script. Add a call using a practice
input, set the breakpoint in the function and debug the scratch script.

<p class="l01-practice"><strong>Try P7.1</strong> · In <code>practice/lesson07.md</code>, use the debugger to find two errors.</p>

## Handling exceptions

### Identify the exception the operation can raise

Suppose a report must flag short tickets for review and keep processing
the rest. To recover from the failed lookup, first identify the
exception Python raises. An exception's **type** tells Python which
handler can respond.

| Exception type | Operation | Why it fails |
|---|---|---|
| `IndexError` | `"AB"[2]` | The sequence has no item at that index. |
| `KeyError` | `settings["delay"]` when `settings = {}` | The dictionary has no such key. |
| `ValueError` | `int("slow")` | The argument is a string, but its contents cannot represent an integer. |
| `TypeError` | `code[2]` when `code = None` | The value `None` does not support indexing. |
| `ZeroDivisionError` | `12 / 0` | The divisor is zero. |
| `FileNotFoundError` | `open("tickets.csv")` | The named file or a directory on its path does not exist. |

(l07-choose-a-handler-and-a-success-path)=
### Choose a handler and a success path

The `try` statement groups an operation with code that can respond
to a specific failure. Indent the statements in each block and align
`try`, `except` and `else` with each other.

| Part | When Python runs it |
|---|---|
| `try:` | Attempt the statements in order. An exception interrupts the block at the failing operation. |
| `except IndexError:` | Run this handler if an `IndexError` reaches the `try` block. Other exception types continue outward. |
| `else:` (optional) | Run this block if execution reaches the end of `try` without an exception. Here the lookup succeeded, so the section is available. |

Keep the `try` block small. If two lookups can both raise `IndexError`
and only one means “short ticket,” put just that lookup inside `try`.

:::{admonition} Browser experiment B · Continue after a short ticket
:class: experiment

The helper still uses `code[2]`. This time the caller handles a failed
lookup inside the loop. Follow the three tickets in order and watch
what prints after `"AB"`.
:::

```{code-cell} python
def third_character(code):
    return code[2]

for ticket in ["A17", "AB", "C42"]:
    try:
        section = third_character(ticket)
    except IndexError:
        print(ticket, "needs review")
    else:
        print(ticket, "section", section)
```

```text
A17 section 7
AB needs review
C42 section 2
```

<figure class="lesson-flow">
<figcaption>Watch the value of <code>section</code> across three passes</figcaption>
<ol>
<li><strong><code>"A17"</code> · Success</strong><span>Line 6 stores <code>"7"</code>. The <code>else</code> block prints the label.</span></li>
<li><strong><code>"AB"</code> · Handled error</strong><span><code>IndexError</code> interrupts the assignment. The handler prints <code>AB needs review</code>. Python skips <code>else</code>.</span></li>
<li><strong><code>"C42"</code> · Success</strong><span>The loop continues. Line 6 stores <code>"2"</code> for the new ticket.</span></li>
</ol>
</figure>

**Why keep line 10 in `else`?** After the failed lookup, `section` still
holds `"7"`. Printing it unconditionally would display `AB section 7`.

**Change `"AB"` to `None`.** Indexing `None` raises `TypeError`.
This handler covers only `IndexError`, so the new exception reaches
the caller and the loop stops before `"C42"`.

(l07-match-a-response-to-the-contract)=
### Match a response to the contract

A function's **contract** describes the inputs it accepts and the
outcomes its caller can expect. For a short ticket, this report
prints a warning. A parser whose contract promises `None` for invalid
input should return `None`. The right response depends on who can act
on the problem.

| Response | When it fits | Example |
|---|---|---|
| **Prevent** | You can check before attempting an invalid operation. | Confirm `len(code) >= 3` before reading `code[2]`. |
| **Detect** | A value violates a stated rule. | A device can reject a 12-second delay even though `12` is an integer. |
| **Handle** | This function knows how to recover. | Use a documented default for an absent optional setting. |
| **Propagate** | A caller needs to know the operation failed. | Let a conversion error reach the code that can report a damaged setting. |

### Using a default only for an absent key

A delay setting is optional. If the key is absent, use 10. If the key
exists, its text must represent an integer. Compare what the two
functions do when the stored value is `"slow"`.

Exception types form a **hierarchy**. A handler matches the named
type and its more specific types, called subclasses. `KeyError` and
`ValueError` are both subclasses of `Exception`. That makes
`except Exception:` broad enough to catch either failure. When
reading a handler, check both the type it catches and the operations
inside its `try` block.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Hides unrelated failures
:class-card: comparison-card

```python
def delay_setting(settings):
    try:
        text = settings["delay"]
        return int(text)
    except Exception:
        return 10
```

Missing keys, malformed text, and unrelated defects all become a normal default.
:::
:::{grid-item-card} Recovers only from absence
:class-card: comparison-card

```python
def delay_setting(settings):
    try:
        text = settings["delay"]
    except KeyError:
        return 10
    return int(text)
```

A missing optional setting gets the default. Bad stored text still raises `ValueError`.
:::
::::

**Trace `{"delay": "slow"}` through both versions.** The lookup succeeds.
Converting the value with `int("slow")` raises `ValueError`.

- **First version** · The broad handler returns 10. The caller cannot tell
  a damaged setting from an absent one.
- **Second version** · Only the lookup is inside `try`. A missing key
  raises `KeyError` and returns the default through the handler.
  Conversion happens outside `try`, so `ValueError` reaches the caller.

**Which form fits the recovery?**

| Need | Approach |
|---|---|
| Check for a key before lookup | Test `"delay" in settings`. |
| Supply a fixed default | Use the {ref}`dictionary lookup from Lesson 4 <l04-get>`. With `return int(settings.get("delay", "10"))`, an absent key supplies `"10"`. A stored `"slow"` still raises `ValueError`. |
| Recover in several steps | Keep the longer `except KeyError` handler. |

**Read the next experiment.** In `except ValueError as error:`, `error`
is a local name for the exception inside the handler. Printing it shows
Python’s explanation of the failed conversion.

:::{admonition} Browser experiment C · Trace a failure from helper to caller
:class: experiment

Predict the outcome for all three dictionaries. For each, identify the
last line executed inside `delay_setting` and whether its caller prints
a result or reports an exception.
:::

```{code-cell} python
def delay_setting(settings):
    try:
        text = settings["delay"]
    except KeyError:
        return 10
    return int(text)

for settings in ({}, {"delay": " 12 "}, {"delay": "slow"}):
    try:
        print(settings, "->", delay_setting(settings))
    except ValueError as error:
        print("Invalid delay:", error)
```

| Settings | Last line in the helper | What the caller sees |
|---|---|---|
| `{}` | Line 5 | The missing key triggers the default `10`. |
| `{"delay": " 12 "}` | Line 6 | Conversion accepts the surrounding spaces and returns `12`. |
| `{"delay": "slow"}` | Line 6 | Conversion raises `ValueError`. The caller prints `Invalid delay:` followed by the conversion error message. |

Replace `"slow"` with `"0"`. The helper converts the text to the
integer 0, a valid result. Now try `""`. The key is still present,
so the helper attempts to convert the empty string and the caller
receives `ValueError`. Checking the key directly lets you distinguish
an absent setting, a valid zero and an invalid empty string.

[Python tutorial · Handling exceptions](https://docs.python.org/3.11/tutorial/errors.html#handling-exceptions)

## Validation and assertions

(l07-raise-an-exception-when-a-value-breaks-a-rule)=
### Raise an exception when a value breaks a rule

The previous helper converted `" 12 "` to the integer `12`. Now suppose
the device supports just four delays in seconds. A setting of `0` turns
off the delay. The other choices are `5`, `10` and `30`. A delay of `12`
is a valid integer, but the device cannot use it.

Use `not in` to check the available settings. When the check fails,
`ValueError(...)` creates an exception and `raise` sends it to the
nearest matching handler. If no handler matches, the exception
reaches the top level.

```{code-cell} python
def parse_delay(text):
    seconds = int(text)
    if seconds not in (0, 5, 10, 30):
        raise ValueError("Unsupported delay")
    return seconds

for text in ["10", "12", "slow"]:
    try:
        delay = parse_delay(text)
    except ValueError as error:
        print(text, error)
    else:
        print(delay, "accepted")
```

| Input | What happens inside `parse_delay` | Output |
|---|---|---|
| `"10"` | The device supports this setting. Line 5 returns `10`. | `10 accepted` |
| `"12"` | Conversion succeeds. Line 4 raises `ValueError` because `12` is missing from the tuple. | `12 Unsupported delay` |
| `"slow"` | `int` raises `ValueError` on line 2. The membership test never runs. | `slow invalid literal for int() with base 10: 'slow'` |

Both errors reach the same handler for different reasons. Try `"0"`
and `"20"`. The device accepts zero. Although `20` lies between `10`
and `30`, only the listed settings work. A range check would miss
that distinction.

[Python tutorial · Raising exceptions](https://docs.python.org/3.11/tutorial/errors.html#raising-exceptions)

(l07-what-does-a-successful-conversion-prove)=
### What does a successful conversion prove?

A ticket scanner promises one character from `0` through `9`. Predict
which of these strings Python can convert to the number three.

```{code-cell} python
for mark in ["3", "+3", "٣", "03"]:
    print(repr(mark), len(mark), int(mark))
```

| Original `mark` | Length | `int(mark)` | Meets the scanner rule? |
|---|---|---|---|
| `"3"` | 1 | 3 | Yes |
| `"+3"` | 2 | 3 | No. The sign takes a position. |
| `"٣"` | 1 | 3 | No. This Arabic-Indic digit has a different character code. |
| `"03"` | 2 | 3 | No. The leading zero takes a position. |

**Before conversion**, check spelling while you have the original text.
**After conversion**, check the allowed numeric range. All four values
are now the same integer, so the original distinctions are gone.

[Python · Integer conversion](https://docs.python.org/3.11/library/functions.html#int)

<p class="l01-practice"><strong>Try P7.2</strong> · In <code>practice/lesson07.md</code>, distinguish a missing item from an invalid input.</p>

(l07-use-an-assertion-to-catch-a-wrong-answer)=
### Use an assertion to catch a wrong answer

Earlier, changing `code[2]` to `code[1]` produced a plausible label.
An **assertion** lets you turn an expected result into an executable
check. With `assert condition, message`, Python continues silently when
the condition is true. If it is false, Python raises `AssertionError`
with the optional message.

:::{admonition} Browser experiment D · Catch the wrong index
:class: experiment

Run both checks. Then change `code[2]` to `code[1]` on line 2.
Compare the second and third characters in each ticket. Predict
which check will expose the error.
:::

```{code-cell} python
def third_character(code):
    return code[2]

assert third_character("A77") == "7", "Expected section 7 for A77"
assert third_character("A17") == "7", "Expected section 7 for A17"
print("Both checks passed")
```

The original prints `Both checks passed`. After the edit, compare
the character the function returns with the one it should return.

| Ticket | Index 1 | Index 2 | Assertion |
|---|---|---|---|
| `"A77"` | `"7"` | `"7"` | Line 4 passes despite the wrong index. |
| `"A17"` | `"1"` | `"7"` | Line 5 stops the run. |

The traceback points to the failed expectation with
`AssertionError: Expected section 7 for A17`.

- **Input rules** · Validate required inputs explicitly. Python can skip
  assertions under `-O`. The device must still reject unsupported delays.
- **Development and tests** · Use `assert` to check behavior. Leave a
  failed assertion visible so the test runner can report it.

[Python · The assert statement](https://docs.python.org/3.11/reference/simple_stmts.html#the-assert-statement)
· [Lesson 9 · Writing tests from requirements](lesson09.ipynb)

## Troubleshooting

| Symptom | What to inspect |
|---|---|
| A saved edit appears to have no effect. | Read the path in the traceback. Check which file VS Code launched and whether it is the practice or graded file. |
| A breakpoint never pauses the program. | Confirm you started the debugger and that your input reaches the line. Trace the preceding branch. |
| A lookup silently returns the wrong value. | Compare the expected position with the actual index. Check for a negative index or a shifted starting position. |
| A failure disappears into a default. | Identify each operation inside `try`. Narrow the protected statements and the exception type. |
| An assertion passes while the output is wrong. | State what it checks in words. Identify which aspect of the result is still untested. |

## Assignments and submission

**Before repairing a parser**, choose a small input and use the
written rule to predict its outcome. Write down the value or the
exception you expect. Run the unchanged parser and record what
actually happened. If the two disagree, trace the first decision
that could explain the difference. Keep that input to try again
after your edit.

| Work in HW2 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson07.md` and `practice/lesson07.py` | `python check.py --practice 7` |
| Homework | `lesson07.md` and `lesson07.py` | `python check.py --lesson 7` |

**Next lesson** · [Programming problem-solving studio](lesson08.ipynb)
combines the skills from this block. **HW2 is due before class at Lesson 9**.

(l07-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-07">
<summary><strong>How can an error report point to the right row?</strong><span>Optional · Ungraded · 5 min</span></summary>

A conversion can tell you that `"late"` is invalid as an integer.
The person fixing the file also needs a row number. **Exception
chaining** lets you add that context and keep the original failure.

`except ValueError as cause` gives the caught error a local name.
`raise ... from cause` connects a new error to that earlier one.
The outer handler below prints both messages so you can inspect the
chain without stopping the example.

```{code-cell} python
def read_delay(row, text):
    try:
        return int(text)
    except ValueError as cause:
        raise ValueError(f"Check delay on row {row}") from cause

try:
    print(read_delay(7, "late"))
except ValueError as error:
    print(error)
    print(error.__cause__)
```

Expected output

```text
Check delay on row 7
invalid literal for int() with base 10: 'late'
```

`error.__cause__` is the exception supplied after `from`. Without
the outer handler, Python displays both failures in its traceback.
Add context where you know the record. Catch only failures you can
explain or handle.

**Try it.** Replace `"late"` with `"0"`. Does the outer handler run?

<details class="beyond-answer">
<summary>Check your prediction</summary>

No. The function returns the integer `0` and the first `print`
displays it. Converting successfully and deciding whether zero is
allowed are {ref}`separate checks <l07-what-does-a-successful-conversion-prove>`.

</details>

[Python · Exception chaining](https://docs.python.org/3.11/tutorial/errors.html#exception-chaining)

</details>
