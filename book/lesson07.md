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
| **Defect** | A mistake that can make a program violate a requirement | A program should read the last letter of `"CAT"`. Using index `1` gives `"A"` instead of `"T"`. |
| **Exception** | A signal that interrupts normal execution | The string `"AB"` has positions 0 and 1. Asking for `"AB"[2]` raises `IndexError`. |
| **Traceback** | A record of the calls leading to an exception | If `main()` calls `read_age()` and `int("ten")` fails there, the traceback shows the call in `main` and the failing line in `read_age`. |
| **Breakpoint** | A place where the debugger pauses before executing a line | Set a breakpoint on `print(code[2])` in VS Code. If `code` holds `"AB"`, you can see that it lacks a third character before the lookup runs. |
| **Validation** | Checking an input against its rules | A timer accepts whole seconds from 1 to 60. The program accepts `60` and rejects `61`. |
| **Handler** | Code that responds to a matching exception | If `int("ten")` raises `ValueError` inside a `try` block, a matching `except ValueError:` block can ask the user to enter digits. |
| **Propagation** | An exception travels back through calls until a handler matches or execution stops | If `open("log.csv")` raises `FileNotFoundError` inside your `read_log()` function, Python checks for a handler there, then in its caller if needed. |
| **Assertion** | A statement that checks a prediction about the program | With `scores = [3, 7]`, `assert max(scores) == 7` passes silently. Expecting `8` would raise `AssertionError` in a normal run. |

### Keywords for handling failures

| Syntax | What it does |
|---|---|
| `try:` | Attempt the indented code. If `int("slow")` fails inside it, Python skips the rest of the block and checks for a matching handler. |
| `except ValueError:` | Handle a `ValueError` such as the one `int("ten")` raises in a `try` block. A `TypeError` skips this handler. |
| `except ValueError as error:` | If `int("ten")` fails in the `try` block, Python gives the caught exception the name `error`. Use `print(error)` inside the handler to display the reason. |
| `else:` after the handlers | Run when a `try` block reaches its end normally. If its only statement is `age = int("12")`, the `else` block can use the number `12`. |
| `raise ValueError("Unsupported delay")` | If a timer accepts only 5 or 10 seconds, use this statement to reject `3`. The caller can catch `ValueError` and display the message. |
| `assert int("10") == 10` | Check a prediction during testing. This one passes silently. A false condition raises `AssertionError` in a normal run. |

## Reading a traceback

(start-with-a-lookup-that-works)=
### Trace nested calls before a failed lookup

For a nested call, the inner call must finish before the outer
function can use its result. For example,
`print(len("A17"))` needs the result of `len("A17")` before it can
print `3`. A failure in the inner call can keep the outer call from
running at all.

A ticket desk prints section labels. Tickets can have different lengths,
but the section always comes from the third character. A short ticket
needs review. Guessing a section could send someone to the wrong place.

Recall {ref}`Lesson 4 on indexing <l04-selecting-one-item-or-a-slice>`. Python counts from zero, so `code[2]`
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

Run the program with `"A17"`. Then change only line 7 to
`ticket = "AB"`. Predict which messages will appear. Run it again and
look for the last line of the error message.
:::

```{code-cell} python
def third_character(code):
    return code[2]

def ticket_message(code):  # Build a label from the section.
    return "section " + third_character(code)

ticket = "A17"  # Trace this ticket through both calls.
print(ticket_message(ticket))
print("Report complete")
```

Expected output

```text
section 7
Report complete
```

The helper returned `"7"`, so the caller built a complete label and
Python reached both `print` calls. What changes with the shorter ticket?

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

The traceback locates the failed operation. It cannot tell you whether
the program used the wrong index or received a short ticket. Check the
rule and the input together. Position 2 is correct for this report.
Changing the index to 1 would print `section B` for `"AB"`. That ticket
has no third character, so the desk would be sending someone to a section
it guessed.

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

Use {ref}`Lesson 1’s debugger steps <l01-following-a-call-into-a-helper>`
to check two things before the lookup runs. Did `third_character` receive
the ticket you expected? Does that ticket have a position 2?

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
Use **Continue** to finish each run. Both paths produce `section 7`
and `Report complete`. Step Into is useful when the cause might lie in
the helper. Step Over lets you focus on the caller once you trust the helper.

[VS Code · Python debugging](https://code.visualstudio.com/docs/python/debugging)
· [VS Code · Debug actions](https://code.visualstudio.com/docs/debugtest/debugging#_debug-actions)

### Diagnose a wrong answer without an exception

Imagine a version of `third_character` that uses `code[1]`. You expect
`section 7` from `"A17"`, but observe `section 1`. The result could
come from the wrong input, a wrong position, or a formatting mistake.
A breakpoint lets you distinguish the explanations.

1. **Reproduce** the error. Save `ticket.py` with `ticket = "A17"` and
   `return code[1]`. Run it to confirm that it prints `section 1`.
2. **Predict** what the helper should do. With `"A17"` as input,
   `third_character` should return `"7"`. Pause on line 2.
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

Use `try` to isolate an operation that can fail. Give each recoverable
failure a matching `except` block. Put work that requires success in
`else`. Align the three keywords and indent each block’s statements.

For the ticket desk, one short ticket should trigger one warning and
let the line keep moving. The lookup can raise `IndexError`.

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

for ticket in ["A17", "AB", "C42"]:  # Check one ticket at a time.
    try:
        section = third_character(ticket)
    except IndexError:
        # Report a short ticket so the loop can continue.
        print(ticket, "needs review")
    else:
        # Use the section only after a successful lookup.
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

**Why keep the label’s `print` call in `else`?** After the failed lookup, `section` still
holds `"7"` from the previous pass. Printing it unconditionally would
display `AB section 7`. If `"AB"` came first in a fresh script, the
name `section` would have no value at all. The `else` ties the label to
a successful lookup **on this pass**.

**Why put `try` inside the loop?** After handling `"AB"`, the loop can
request the next ticket. With a single `try` wrapped around the entire
loop, the failed lookup would take execution out of the loop to its
handler. The report would never reach `"C42"`.

**Change `"AB"` to `None`.** Indexing `None` raises `TypeError`.
This handler covers only `IndexError`. The `TypeError` propagates out
of the loop and execution stops before `"C42"`.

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
| **Detect** | A value violates a stated rule. | A device that supports only 0, 5, 10 or 30 seconds can reject a delay of 12. |
| **Handle** | This function knows how to recover. | Use a documented default for an absent optional setting. |
| **Propagate** | A caller needs to know the operation failed. | Let a conversion error reach the code that can report a damaged setting. |

### Using a default only for an absent key

A device reads a delay in seconds from a settings dictionary. The key is
optional. If it is absent, use 10 seconds. If it exists, its text must
represent an integer. Quietly substituting 10 for damaged text could
make the operator think the device accepted the requested delay. Compare
what the two functions do when the stored value is `"slow"`.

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
    # Catch errors from both steps.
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
    # Handle only a missing key.
    try:
        text = settings["delay"]
    except KeyError:
        return 10
    # Convert outside the handler.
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

For this fixed default, prefer `get`. The next experiment spells out
the `KeyError` handler so you can trace which failures the helper
handles and which reach its caller.

In `except ValueError as error:`, `error` names the
exception while the handler runs. Printing `error` shows why the
conversion failed.

:::{admonition} Browser experiment C · Trace a failure from helper to caller
:class: experiment

Predict the outcome for all three dictionaries. For each, identify the
last line executed inside `delay_setting` and whether its caller prints
a result or reports an exception.
:::

```{code-cell} python
def delay_setting(settings):
    try:  # Only the lookup gets a default.
        text = settings["delay"]
    except KeyError:
        return 10
    return int(text)  # Let the caller handle invalid text.


# The caller reports damaged text and continues with the next setting.
for settings in ({}, {"delay": " 12 "}, {"delay": "slow"}):
    try:
        print(settings, "->", delay_setting(settings))
    except ValueError as error:
        print("Invalid delay:", error)
```

Expected output

```text
{} -> 10
{'delay': ' 12 '} -> 12
Invalid delay: invalid literal for int() with base 10: 'slow'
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

Use `raise ValueError(message)` when a value has the right type but
violates an input rule. The caller can handle this error just as it
handles a failed conversion.

The previous helper converted `" 12 "` to the integer `12`. Now suppose
the device supports just four delays in seconds. A setting of `0` turns
off the delay. The other choices are `5`, `10` and `30`. A delay of `12`
is a valid integer, but the device cannot use it.

Read `seconds not in (0, 5, 10, 30)` as “the device doesn’t support
this delay.” For `12` the condition is true. Python creates an exception
with `ValueError("Unsupported delay")`, and `raise` sends it to the
nearest matching handler. If no handler matches, the exception
reaches the top level.

```{code-cell} python
def parse_delay(text):
    seconds = int(text)  # Read a whole number of seconds.
    if seconds not in (0, 5, 10, 30):  # Check the device settings.
        raise ValueError("Unsupported delay")
    return seconds


# Try each input separately so an error cannot end the whole batch.
for text in ["10", "12", "slow"]:
    try:
        delay = parse_delay(text)
    except ValueError as error:
        print(text, error)
    else:
        # Display acceptance only after both checks succeeded.
        print(delay, "accepted")
```

Expected output

```text
10 accepted
12 Unsupported delay
slow invalid literal for int() with base 10: 'slow'
```

| Input | What happens inside `parse_delay` | Output |
|---|---|---|
| `"10"` | The device supports this setting. Line 5 returns `10`. | `10 accepted` |
| `"12"` | Conversion succeeds. Line 4 raises `ValueError` because `12` is missing from the tuple. | `12 Unsupported delay` |
| `"slow"` | `int` raises `ValueError` on line 2. The membership test never runs. | `slow invalid literal for int() with base 10: 'slow'` |

Both errors reach the same handler for different reasons. A caller that
needs to fix the setting now knows whether to correct its spelling or
choose a supported value. Change the loop header to
`for text in ["0", "20"]:` and rerun the cell. The outputs are
`0 accepted` and `20 Unsupported delay`. Although `20` lies between `10`
and `30`, only the listed settings work. A range check would miss
that distinction.

[Python tutorial · Raising exceptions](https://docs.python.org/3.11/tutorial/errors.html#raising-exceptions)

(l07-what-does-a-successful-conversion-prove)=
### What does a successful conversion prove?

Conversion can discard evidence you need for validation. A rule about
**spelling** must be checked on the original text. A rule about the
number itself can be checked after conversion.

Consider the section mark on a ticket.
The scanner accepts exactly one of the characters in `"0123456789"`.
Here `repr(mark)` makes the original string visible beside its length
and numeric value. Predict which strings Python can convert to three.

```{code-cell} python
# Compare the original spelling and length with the converted number.
for mark in ["3", "+3", "٣", "03"]:
    print(repr(mark), len(mark), int(mark))
```

Expected output

```text
'3' 1 3
'+3' 2 3
'٣' 1 3
'03' 2 3
```

| Original `mark` | Length | `int(mark)` | Meets the scanner rule? |
|---|---|---|---|
| `"3"` | 1 | 3 | Yes |
| `"+3"` | 2 | 3 | No. The sign takes a position. |
| `"٣"` | 1 | 3 | No. This Arabic-Indic digit has a different character code. |
| `"03"` | 2 | 3 | No. The leading zero takes a position. |

**Before conversion**, check the spelling while you have the original
text. For a string, `len(mark) == 1 and mark in "0123456789"` accepts
only `"3"` from this table. Checking length alone would also accept `"٣"`.
Checking membership alone would accept `"23"` because one string can
occur inside another.

**After conversion**, you can check the allowed numeric values, as you
did for the delay. That check cannot recover the original spelling. All
four marks above produce the same integer.

[Python · Integer conversion](https://docs.python.org/3.11/library/functions.html#int)

<p class="l01-practice"><strong>Try P7.2</strong> · In <code>practice/lesson07.md</code>, distinguish a missing item from an invalid input.</p>

(l07-use-an-assertion-to-catch-a-wrong-answer)=
### Use an assertion to catch a wrong answer

An **assertion** lets you turn an expected result into an executable
check. With `assert condition, message`, Python continues silently when
the condition is true. If it is false, Python raises `AssertionError`
with the optional message.

If a helper reads the wrong character, two neighboring characters
can hide the error when they happen to match. Use a second input
where those positions hold different characters.

:::{admonition} Browser experiment D · Catch the wrong index
:class: experiment

Run both checks. Then change `code[2]` to `code[1]` on line 2.
Compare the second and third characters in each ticket. Predict
which check will expose the error, then run the cell again.
:::

```{code-cell} python
def third_character(code):
    return code[2]

# Check two tickets with the same expected section.
assert third_character("A77") == "7", "Expected section 7 for A77"
assert third_character("A17") == "7", "Expected section 7 for A17"

# This message appears only if both checks passed.
print("Both checks passed")
```

Expected output

```text
Both checks passed
```

The two assertions pass silently, so the final `print` runs. After the edit, compare
the character the function returns with the one it should return.

| Ticket | Index 1 | Index 2 | Assertion |
|---|---|---|---|
| `"A77"` | `"7"` | `"7"` | Line 5 passes despite the wrong index. |
| `"A17"` | `"1"` | `"7"` | Line 6 stops the run. |

The traceback points to the failed expectation with
`AssertionError: Expected section 7 for A17`. Because execution stops
there, the success message never prints. Restore `code[2]` and run both
checks again to verify the repair.

- **Input rules** · Validate required inputs explicitly. Python can skip
  assertions when you run a script with the optimization option `-O`.
  The device must still reject unsupported delays.
- **Development and tests** · Use `assert` to check behavior. Leave a
  failed assertion visible so the test runner can report it.

[Python · The assert statement](https://docs.python.org/3.11/reference/simple_stmts.html#the-assert-statement)
· [Lesson 9 · Writing tests from requirements](lesson09.ipynb)

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| A saved edit has no effect. | VS Code ran a different file. | Compare the traceback path with the edited file. Check the practice and graded folders. |
| A breakpoint never pauses. | The debugger is inactive or the input skips the line. | Start with **F5** and trace the preceding branch. |
| A lookup returns the wrong value without an exception. | The index selects another valid character. | Try `"A17B"`. Compare index `2` with `1` and `-1`. |
| Damaged data produces a default. | A broad handler catches a conversion error. | Trace `"slow"` through `try`. Which operation raises the exception and which handler catches it? |
| An assertion passes despite a defect. | Two positions happen to hold the same value. | Compare `"A77"` with `"A17"`. Which ticket can distinguish the two indices? |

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
    # Try to read the delay as a whole number.
    try:
        return int(text)
    except ValueError as cause:
        # Add the row number and preserve the original error.
        raise ValueError(f"Check delay on row {row}") from cause


# Report both the location and the underlying conversion failure.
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

The first line points to row 7. The second explains what went wrong in
that row. `error.__cause__` gives you the original `ValueError` supplied
after `from`. Without the outer handler, Python displays both failures in
its traceback.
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
