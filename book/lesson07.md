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

A ticket's third character identifies the section. For `"A17"` the
report should display `section 7`. For `"AB"` the lookup fails because
the ticket has only two characters. A traceback can show where the
lookup failed. The ticket rules determine whether the caller should
reject that ticket, skip it or request a correction.

| Term | Meaning | Example |
|---|---|---|
| **Defect** | A mistake that can make a program violate a requirement | Selecting the wrong character |
| **Exception** | A signal that interrupts normal execution | `IndexError` when a position does not exist |
| **Traceback** | A record of the calls leading to an exception | A display function called a helper that failed. |
| **Breakpoint** | A place where the debugger pauses before executing a line | Pause before evaluating `code[2]`. |
| **Validation** | Checking an input against its rules | Reject a blank label. |
| **Handler** | Code that responds to a matching exception | Supply the default when an optional key is absent. |
| **Propagation** | An exception travels back through calls until a handler matches or execution stops. | A conversion fails in a helper and its caller reports the problem. |
| **Invariant** | A condition expected to hold at a particular point in the program | After formatting, each name has one badge. |

### Keywords and built-in exceptions

| Syntax | What Python does |
|---|---|
| `try` | Run a block that may raise an exception. |
| `except ValueError as error` | Handle a matching exception and give it the local name `error` in the handler. |
| `else` after `except` | Run this block when execution reaches the end of the `try` block normally. |
| `raise ValueError(...)` | Signal that an input violates a rule. |
| `assert condition, message` | During normal execution, raise `AssertionError` if the condition is false. |
| `type(error).__name__` | Retrieve the exception type’s name, such as `"ValueError"`. |

Use **Live Code** from the rocket menu to edit and run the examples.
Each cell runs independently. See {ref}`Browser help <browser-live>` for
startup and offline options. Write practice code in `practice/lesson07.py`
and keep the separate `lesson07.py` at the HW2 root for graded work.

## Reading a traceback

### Distinguish syntax, runtime and logic errors

| Defect | Example | First evidence to inspect |
|---|---|---|
| **Syntax** | `def third_character(code)` lacks its final colon. | The marked location and the preceding line. Look for unmatched delimiters and incorrect indentation. |
| **Runtime** | `"AB"[2]` raises `IndexError`. | The exception type, the failing expression and the input that reached it. |
| **Logic** | `"A17"[1]` produces `"1"` when the report requires `"7"`. | The expected result and the first intermediate value that differs from your prediction. |

A syntax error prevents Python from parsing the script. A runtime
error can surface only when execution reaches a particular operation.
A logic error can produce an ordinary-looking result even when the
requirement is clear. For example, `"A17"[-1]` happens to give the
third character because this ticket has length 3. With `"A17B"`, the
same index selects `"B"`. Index `2` still selects `"7"`.

### Follow a failure through two calls

The third character of a string has index 2. In the next example,
`ticket_message` builds the label and `third_character` selects the
character. Trace how the ticket reaches the lookup.

<div class="object-visual" role="group" aria-label="A call to ticket_message calls third_character, which attempts code index two. A two-character string has only indices zero and one, so IndexError propagates to the caller."><div class="object-labels"><code>ticket_message</code><span>→</span><code>third_character</code><span>→</span></div><div class="object-list"><span class="visual-caption">code = "AB"</span><div class="slots"><span><small>index 0</small><b>A</b></span><span><small>index 1</small><b>B</b></span><span><small>index 2</small><b>absent</b></span></div></div><div class="object-binding"><code>IndexError</code><strong>↑ caller</strong><span>no result was returned by the failing call</span></div></div>

:::{admonition} Browser experiment A · Follow the traceback
:class: experiment

Run with `ticket = "AB"`. Read the last line of the traceback,
then locate the failing expression and its caller. Change the ticket
to `"A17"` and follow the return value back through both calls.
:::

```{code-cell} python
import traceback

def third_character(code):
    return code[2]

def ticket_message(code):
    return "section " + third_character(code)

ticket = "AB"
try:
    print(ticket_message(ticket))
except IndexError:
    print(traceback.format_exc())
```

A **frame** holds the local names and current position of one call.
The traceback shows the most recent call last. Read from the bottom up.
The browser and VS Code may display different filenames.

| Evidence | What it tells you |
|---|---|
| `IndexError: string index out of range` | The selected position does not exist. |
| Line 4 in `third_character` | The failing expression was `code[2]`. The string has length 2 and valid indices 0 and 1. |
| Line 7 in `ticket_message` | This caller passed `code` to the helper and was waiting for a character. |
| Line 11 in the outer code | The call began with the current value of `ticket`. |

Line 4 raises `IndexError` before the helper can return a character.
Python abandons the unfinished label on line 7 and the outer print on
line 11. Line 12 catches the exception. The call to
`traceback.format_exc()` on line 13 turns the traceback into text
that the handler prints.

With `"A17"`, line 4 returns `"7"`, line 7 builds `"section 7"` and
line 11 prints it. Restoring `"AB"` reproduces the failure. A successful
run on a longer ticket tells you the lookup works for that input.
A repair for a short ticket still depends on the program's rules.

[Python tutorial · Errors and exceptions](https://docs.python.org/3.11/tutorial/errors.html#exceptions)
· [Python · Formatting a traceback](https://docs.python.org/3.11/library/traceback.html#traceback.format_exc)

## Debugging in VS Code

### Inspect the state before the failure

Copy experiment A into a scratch Python file in VS Code. Save it.
Use the line numbers below if the first line is `import traceback`.
Set a **breakpoint** by clicking the margin beside line 7,
`return "section " + third_character(code)`. Press **F5** and select
**Python File** if prompted. The highlighted line runs **next**.

| Action | What to inspect |
|---|---|
| Pause at line 7 | **Variables** shows `code = "AB"`. In the **Debug Console**, `len(code)` gives 2. |
| **Step Into** · F11 | Enter `third_character`. Before line 4 runs, compare index 2 with the last valid index, 1. |
| Select a frame in **Call Stack** | Both functions have a parameter called `code`. Each holds `"AB"` in this run. Selecting a frame changes which call's names you inspect. |
| **Continue** · F5 | Let the exception reach the outer handler. The traceback identifies the same expression you inspected at line 4. |

Set `ticket = "A17"`, save and restart. Step into the helper again.
This time **Step Out** (**Shift+F11**) can finish the helper and return
to its caller. Restart once more. At the original breakpoint, use
**Step Over** (**F10**) to run the call without pausing inside it.
To inspect the index immediately before selection, use **Step Into**
at line 7 or set a breakpoint directly on line 4.

[VS Code · Python debugging](https://code.visualstudio.com/docs/python/debugging)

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

<p class="l01-practice"><strong>Try P7.1</strong> in <code>practice/lesson07.md</code> to diagnose a silent selection error and an exception with the debugger.</p>

## Handling exceptions

### Match a response to the contract

A function’s contract specifies which inputs are valid and which
outcomes the caller can expect. The same operation can call for different
responses in different programs. An optional setting may be absent,
while a required setting must be present.

| Response | When it fits | Example |
|---|---|---|
| **Prevent** | A check can avoid an invalid operation. | Confirm a position exists before attempting a lookup. |
| **Detect** | The supplied value violates a stated rule. | Raise `ValueError` for a blank label. |
| **Handle** | This function knows an appropriate recovery. | Use a documented default for an absent optional setting. |
| **Propagate** | The caller needs to know that an operation failed. | Let a conversion error reach the code that can report bad stored data. |

### Following the success and failure paths of a conversion

Predict which message appears for `"west"`. Then replace it with
`"17"`. Follow the line that assigns `number` in each run.

```{code-cell} python
text = "west"
try:
    number = int(text)
except ValueError as error:
    print("Conversion failed:", type(error).__name__)
else:
    print("Converted:", number)
```

In the first run, `int("west")` raises `ValueError` before the assignment
finishes. Python jumps to the matching handler. The message is
`Conversion failed: ValueError`. The `else` block is skipped.

With `"17"` the assignment succeeds. Python skips the handler and
enters `else`, displaying `Converted: 17`. The code that needs the
converted number runs only on success. Try `"17.0"`. The decimal
point makes this string invalid for `int`, so you see
`Conversion failed: ValueError` again.

### Using a default only for an absent key

A delay setting is optional. If the key is absent, use 10. If the key
exists, its text must represent an integer. Compare what the two
functions do when the stored value is `"slow"`.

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

With `{"delay": "slow"}`, the lookup succeeds but `int("slow")`
raises `ValueError`. The first handler catches that exception and
returns 10. The caller cannot distinguish a damaged setting from an
absent one.

The second version puts only the lookup inside `try`. For a missing
key, the handler catches `KeyError` and returns 10 immediately.
For a present key, conversion takes place outside `try`, so a
`ValueError` travels back to the caller. A
membership test such as `"delay" in settings` could also check for
the key before attempting the lookup.

:::{admonition} Browser experiment B · Trace a failure from helper to caller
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
        print(settings, "-> caller received", type(error).__name__)
```

| Settings | Last line in the helper | What the caller sees |
|---|---|---|
| `{}` | Line 5 | The missing key triggers the default `10`. |
| `{"delay": " 12 "}` | Line 6 | Conversion accepts the surrounding spaces and returns `12`. |
| `{"delay": "slow"}` | Line 6 | Conversion raises `ValueError`. The caller reports its type. |

Replace `"slow"` with `"0"`. The helper converts the text to the
integer 0, a valid result. Now try `""`. The key is still present,
so the helper attempts to convert the empty string and the caller
receives `ValueError`. Checking the key directly lets you distinguish
an absent setting, a valid zero and an invalid empty string.

[Python tutorial · Handling exceptions](https://docs.python.org/3.11/tutorial/errors.html#handling-exceptions)

## Validation and assertions

### Raise an exception for an invalid argument

An input can have the expected type and still violate a rule. Here
a label must contain at least one character other than whitespace.
Predict what the helper does with a string containing only spaces.

```{code-cell} python
def require_label(label):
    if not label.strip():
        raise ValueError("A label is required")
    return label.strip()

try:
    print(require_label("   "))
except ValueError as error:
    print(type(error).__name__ + ":", error)
```

On line 2, `label.strip()` produces the empty string. Its truth value
is false, so `not label.strip()` is true. Line 3 raises `ValueError`
and ends normal execution of the helper. The caller catches the
exception and prints `ValueError: A label is required`.

Try `"  ready  "`. The helper returns `"ready"`. Now try `"0"`.
That string contains a character, so it meets the rule. A validation
check should test the specific property the contract requires.

[Python tutorial · Raising exceptions](https://docs.python.org/3.11/tutorial/errors.html#raising-exceptions)

### Check a relationship during development

An **assertion** states a condition you expect to hold when execution
reaches that line. Here each value should increase by one. Compare
the evidence from the length check with the evidence from the check
on the first result.

```{code-cell} python
values = [2, 5, 8]
shifted = [value + 1 for value in values]
assert len(shifted) == len(values)
assert shifted[0] == 3
print("Assertions passed")
```

The comprehension produces `[3, 6, 9]`. Both checks pass and the
program displays `Assertions passed`.

- Change `value + 1` to `value + 2`. The length is still 3, but the
  first result is now 4, so line 4 raises `AssertionError`.
- Restore the increment and insert `shifted[-1] = 0` after line 2.
  The result becomes `[3, 6, 0]`. Both assertions pass because neither
  examines the final value. For this example, a comparison with the
  full expected list `[3, 6, 9]` would detect the change.

Python can omit assertions during optimized execution. Enforce required
input rules with explicit checks and an appropriate response. Reserve
`assert` for development and testing.

[Python · The assert statement](https://docs.python.org/3.11/reference/simple_stmts.html#the-assert-statement)

### Checking both the count and the contents

:::{admonition} Browser experiment C · A checkable invariant
:class: experiment

Each name should produce one uppercase badge. Run the cell, then
replace `in names` with `in names[1:]` on line 2. Predict the two
lengths the assertion will compare.
:::

```{code-cell} python
names = ["Ada", "Bo", "Cy"]
badges = [name.upper() for name in names]
try:
    assert len(badges) == len(names), "one badge is required for each name"
    print("badges:", badges)
except AssertionError as error:
    print("AssertionError:", error)
```

The original prints `badges: ['ADA', 'BO', 'CY']`. Starting at index 1
drops Ada. The count is now 2 instead of 3, so line 4 raises an
`AssertionError` with the message `one badge is required for each name`.
The handler displays the diagnostic so you can inspect the result.

Restore `in names` and change `upper()` to `lower()`. All three badges
are present, so the count check passes and the program prints
`badges: ['ada', 'bo', 'cy']`. For this input, adding
`assert badges == ["ADA", "BO", "CY"]` immediately after the count
check would also verify spelling, case and order. [Lesson 9](lesson09.ipynb)
develops tests from requirements.

<p class="l01-practice"><strong>Try P7.2</strong> in <code>practice/lesson07.md</code> to distinguish an absent item, an invalid argument and a failed conversion.</p>

## Troubleshooting

| Symptom | What to inspect |
|---|---|
| A saved edit appears to have no effect. | Read the path in the traceback. Check which file VS Code launched and whether it is the practice or graded file. |
| A breakpoint never pauses the program. | Confirm you started the debugger and that your input reaches the line. Trace the preceding branch. |
| A lookup silently returns the wrong value. | Compare the expected position with the actual index. Check for a negative index or a shifted starting position. |
| A failure disappears into a default. | Identify each operation inside `try`. Narrow the protected statements and the exception type. |
| An assertion passes while the output is wrong. | State what it checks in words. Identify which aspect of the result is still untested. |

## Assignments and submission

Run the checks from the **HW2 root** after saving your edits.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson07.md` and `practice/lesson07.py` | `python check.py --practice 7` |
| Graded homework | `lesson07.md` and `lesson07.py` | `python check.py --lesson 7` |

Record any assistance under **Lesson 7** and the Task 7.1 entry under
**One correction** in `DOCUMENTATION.md`. Finish remaining work outside
class. Review your edits, commit and push.

**Next lesson** · [Programming problem-solving studio](lesson08.ipynb)
combines the skills from this block. **HW2 is due before class at Lesson 9**.
