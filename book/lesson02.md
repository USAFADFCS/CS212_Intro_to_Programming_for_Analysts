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

# Lesson 2 · Expressions, decisions, and functions

:::{admonition} Lesson objectives
:class: learning-objectives

1. Construct Python expressions using appropriate data types, operators, and precedence.
2. Trace Boolean expressions and conditional statements to determine program behavior.
3. Implement decision logic using `if` / `elif` / `else`.
4. Define and call simple functions using parameters and return values.
5. Diagnose and correct common type, expression, conditional-logic, and basic function-call errors.
:::

## Vocabulary and built-ins

A weather station records **18°C** and **26°C**. In
`mean = (18 + 26) / 2`, Python evaluates the expression on the right,
then assigns the result to `mean`. A later statement can use that value
to decide whether to flag the report.

| Term | Meaning | Example |
|---|---|---|
| **Expression** | Code that produces a value | `(18 + 26) / 2` gives `22.0`. |
| **Operator** | A symbol or keyword that acts on values | `+` adds the two readings. |
| **Assignment** | Binding a name to a value | `mean = 22.0` gives the result a name. |
| **Boolean** | A value of type `bool` | `True` or `False` |
| **Condition** | An expression used to make a decision | `mean >= 20` is `True` here. |
| **Branch** | A path through a decision | A reading of 22 takes the warm branch. |
| **Function** | A named block of code you can call | `average(18, 26)` asks for the mean. |

### Keywords and built-in functions

Python reserves **keywords** for the language itself. A **built-in** is
a name Python makes available without an import.

| Keywords | How to read them |
|---|---|
| `if`, `elif`, `else` | Test a condition, try another if it fails, then handle any remaining case. |
| `and`, `or`, `not` | Require both conditions, accept either one, or reverse a truth value. |
| `def`, `return` | Define a function and send a result back to its caller. |
| `True`, `False`, `None` | The first two are Boolean values. `None` represents the absence of a value. |

| Built-in call | Purpose | Printed result |
|---|---|---|
| `type("18")` | Identify the type of the value. | `<class 'str'>` |
| `isinstance("18", int)` | Check whether the value is an integer. | `False` |

### How to read a docstring

A **docstring** documents an object. In a Python terminal, try
`help(isinstance)`. To see just the documentation text, read the
`__doc__` attribute. Predict the last two lines of output. The quotes
in `"18"` tell Python to construct a string containing two digits.

Use the rocket menu and choose **Live Code** to edit and run the examples.
Each cell in this chapter can run on its own. See
{ref}`Browser help <browser-live>` for startup and offline options.

```{code-cell} python
print(type.__doc__)
print(type("18"))
print(isinstance("18", int))
```

Read the first line of the documentation, `type(object) -> the object's type`.
The parentheses show what you supply. The arrow points to what you get
back. Line 2 passes the string `"18"` to `type`. Line 3 checks whether that string
is an instance of `int`. The result is `False`.

Remove the quotation marks around both occurrences of `18`. Now the
last two lines display `<class 'int'>` and `True`. Replace `type.__doc__`
with `isinstance.__doc__` and match the call to the signature. In
`isinstance(18, int)`, the first argument supplies the value to inspect.
The second names the type to check.

[Python · Built-in functions](https://docs.python.org/3.11/library/functions.html#isinstance)

For the three practice activities, reopen **HW1** in VS Code. Write your
practice code in `practice/lesson02.py`. The file `lesson02.py` at the
top of HW1 holds your graded work.

## Expressions and arithmetic

### String concatenation and numeric addition

Predict the value and type of each sum. The only difference between
the two programs is the quotation marks.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Strings · Join two pieces of text
:class-card: comparison-card

```python
first = "18"
second = "26"
print(first + second)
```

**Result** · `"1826"` is a string (`str`).
:::
:::{grid-item-card} Integers · Add two numbers
:class-card: comparison-card

```python
first = 18
second = 26
print(first + second)
```

**Result** · `44` is an integer (`int`).
:::
::::

For two strings, `+` joins the text in order. For two integers, `+` adds
their values. Mixing the two in `"18" + 26` raises `TypeError`. Inspect
both operands if a calculation fails or produces a surprising result.

If the station sends a quantity as text, use `int("18")` for a whole
number or `float("18.5")` for a decimal. Convert at the point where you
know what the text represents. For a station ID such as `"018"`,
keeping the text preserves the leading zero. Converting back with
`str(18)` gives `"18"`.

### Order of operations

**Precedence** determines which operations belong together. **PEMDAS**
is a reminder for arithmetic. Group with **parentheses**, evaluate
**exponents** (`**`), then handle **multiplication and division**,
followed by **addition and subtraction**. Multiplication and division
share a level. Addition and subtraction also share a level. Work left
to right within each of those pairs.

Compare the part of each expression that Python divides by two.

<div class="l02-math" role="group" aria-label="Compare division before addition with addition inside parentheses.">
<div><strong>Division first</strong><code>18 + <b>26 / 2</b></code><code>18 + 13.0</code><b>31.0°C</b></div>
<div><strong>Parentheses first</strong><code><b>(18 + 26)</b> / 2</code><code>44 / 2</code><b>22.0°C</b></div>
</div>

A mean of two readings lies between them. The first calculation gives
31.0°C, greater than either reading. That rules it out immediately.
A result inside the range can still be wrong. With two readings, the
mean must be equally far from each.

:::{admonition} Browser experiment A · Check the midpoint
:class: experiment

Run the original calculation, then change `first` to `-6`. Predict both
results before rerunning. Compare the distance from each result to
both readings.
:::

```{code-cell} python
:tags: [experiment]
first = 18
second = 26
print("Divide one reading:", first + second / 2)
print("Divide the sum:", (first + second) / 2)
```

With −6°C and 26°C, the two results are **7.0** and **10.0**. Both
fit the range. The distances from 7.0 are 13 and 19 degrees.
Only 10.0 lies halfway between the readings, 16 degrees from each. In line 3, division halves the second reading alone. In
line 4, parentheses make the entire sum the numerator.

### Division, floor division and remainder

For two integers, `/` gives a floating-point quotient. Floor division
`//` gives the greatest integer less than or equal to the quotient.
The remainder `%` tells you what is left after accounting for that
many multiples of the divisor.

| Operation | Positive input | Negative input |
|---|---|---|
| Division | `9 / 4 → 2.25` | `-9 / 4 → -2.25` |
| Floor division | `9 // 4 → 2` | `-9 // 4 → -3` |
| Remainder | `9 % 4 → 1` | `-9 % 4 → 3` |

**A negative dividend.** On a number line, −9 lies between
the multiples −12 and −8. Floor division chooses the lower multiple for
this positive divisor. From −12, move three places to the right to reach
−9. Predict the two lines this program prints.

```{code-cell} python
value = -9
divisor = 4
whole = value // divisor
remainder = value % divisor
print(whole, remainder)
print(whole * divisor + remainder)
```

The first line displays `-3 3`. The second checks the answer by rebuilding
the original value, `(-3) * 4 + 3`. Try `value = 9`, then `value = 8`.
With 9, two groups of four leave one over. With 8, two groups use all
eight items. A remainder of zero means the division is exact.

The operators `*`, `/`, `//` and `%` share a precedence level.
`18 // 4 * 2` groups as `(18 // 4) * 2` and gives `8`. Moving the
parentheses to `18 // (4 * 2)` gives `2`.

[Python tutorial · Numbers](https://docs.python.org/3.11/tutorial/introduction.html#numbers)
· [Python · Operator precedence](https://docs.python.org/3.11/reference/expressions.html#operator-precedence)

## Conditions and early returns

### From a comparison to a decision

A comparison produces a Boolean. `=` assigns a value to a name, while
`==` checks whether two values are equal. With `t = 20`, a single
character can decide which side of a boundary includes 20.

| Condition | Expression | Result |
|---|---|---|
| Exactly 20 | `t == 20` | `True` |
| Different from 20 | `t != 20` | `False` |
| Above 20 | `t > 20` | `False` |
| At least 20 | `t >= 20` | `True` |
| Below 20 | `t < 20` | `False` |
| At most 20 | `t <= 20` | `True` |

An `if` statement runs its indented block when its condition is true.
A colon ends the condition. Indent the block four spaces. Returning
to the previous indentation level ends the block.

### Type hints and a guard clause

A station reports **degrees above a reference temperature**. At or below
the reference, the excess is zero. Above it, the excess is the difference.
Trace each call until it reaches its first `return`.

```{code-cell} python
def degrees_above(temp: float, reference: float) -> float:
    if temp <= reference:
        return 0.0
    return temp - reference


print(degrees_above(18.0, 20.0))
print(degrees_above(26.0, 20.0))
```

Line 1 is the **function header**. The **parameters** `temp` and
`reference` name the inputs inside the function. The caller provides
**arguments**, such as `18.0` and `20.0`. The **type hints** describe
the values the function expects and the result it promises.

| Type hint | How to read it |
|---|---|
| `temp: float` | The parameter `temp` takes a floating-point number. |
| `-> float` | The function should return a floating-point number. |
| `int \| float` | Either an integer or a floating-point number is acceptable. |

The first call returns `0.0` on line 3. The second skips line 3 and
returns `6.0` on line 4. This pattern is a **guard clause**. Handle a
special case at the start of the function and return immediately. The
remaining calculation runs only for inputs that pass the guard.

Try `20.0` as the first argument. When the two values are equal,
`<=` is true and line 3 returns `0.0`. A breakpoint there confirms which
branch ran, even though subtraction would give the same result. Now
try `"26"`. Python accepts the call, but line 2
raises `TypeError` because it cannot order a string and a number.
Type hints describe the expected types. They leave the supplied values
unchanged. To guard against either of two conditions, combine the
comparisons with `or`. For example, `t < -40 or t > 50` detects a
reading outside a sensor’s range of −40°C through 50°C.

[Python tutorial · Function annotations](https://docs.python.org/3.11/tutorial/controlflow.html#function-annotations)

<p class="l01-practice"><strong>Try P2.1</strong> in <code>practice/lesson02.md</code> to guard a calculation when either dimension leaves no usable space.</p>

## Short-circuit evaluation

### Evaluating comparisons from left to right

The station marks readings that equal either 20°C or 30°C. A match
with just one threshold is enough, so the expression uses `or`.
Predict the output at 22°C. Then change `t` to 20 and to 30.

```{code-cell} python
t = 22
at_boundary = t == 20 or t == 30
print(at_boundary)
print(not at_boundary)
```

At 22°C the program prints `False`, then `True`. Both comparisons fail.
`not` reverses the Boolean result. At 20°C and 30°C the program prints
`True`, then `False`, but the route to that answer differs.

| `t` | `t == 20` | `t == 30` | `at_boundary` |
|---|---|---|---|
| `20` | `True` | Skipped | `True` |
| `30` | `False` | `True` | `True` |
| `22` | `False` | `False` | `False` |

**Short-circuit evaluation** means Python stops once it can determine
the result. For two comparisons `A` and `B`, Python evaluates `A` first.

| Expression | If `A` is false | If `A` is true |
|---|---|---|
| `A and B` | Skip `B`. The result is `False`. | Evaluate `B` and use its result. |
| `A or B` | Evaluate `B` and use its result. | Skip `B`. The result is `True`. |

**Each side of `or` is a separate expression.** Try `print(t == 20 or 30)` with `t = 22`.
The result is the number `30`. Python evaluates `(t == 20) or 30`.
The first operand is false, so `or` returns the second operand. A
nonzero number counts as true in an `if`. Write the full comparison
on each side when you need a Boolean answer.

### Guarding a division

A station flags a mean of at least 20°C. An empty report should produce
`False`. The expression `total / count` would fail if `count` were zero.

:::{admonition} Browser experiment B · Skip division when the count is zero
:class: experiment

Predict which part of line 3 runs with `count = 0`. Run the cell.
Then set `total = 44` and compare `count = 2` with `count = 3`.
:::

```{code-cell} python
:tags: [experiment]
total = 0
count = 0
flagged = count > 0 and total / count >= 20
print("Flagged:", flagged)
```

| Total | Count | `count > 0` | Mean calculation | Flag |
|---|---|---|---|---|
| 0 | 0 | `False` | Skipped | `False` |
| 44 | 2 | `True` | `44 / 2 = 22.0` | `True` |
| 44 | 3 | `True` | `44 / 3 ≈ 14.67` | `False` |

Return to zero readings. Reverse the two comparisons on line 3.
Python now attempts the division first and raises `ZeroDivisionError`.
Place the test that makes an operation safe **before** that operation.
For a longer calculation, an early return can make the same rule
easier to follow.

[Python · Boolean operations](https://docs.python.org/3.11/library/stdtypes.html#boolean-operations-and-or-not)

## Decisions and boundaries

### Inclusive and exclusive endpoints

This report calls a reading **warm** starting at 20°C and **hot** starting
at 30°C. That puts exactly 20°C in the warm range and exactly 30°C in
the hot range.

<div class="l02-bands" role="group" aria-label="Cool below 20 degrees, warm from 20 up to but excluding 30, hot at 30 and above.">
<div><strong>Cool</strong><code>t &lt; 20</code><span>19.9°C</span></div>
<div><strong>Warm</strong><code>20 &lt;= t &lt; 30</code><span>20°C · 29.9°C</span></div>
<div><strong>Hot</strong><code>t &gt;= 30</code><span>30°C</span></div>
</div>

The chained comparison `20 <= t < 30` requires both `20 <= t` and
`t < 30`. The lower endpoint belongs to the warm range. The upper one
belongs to the hot range.

An `if` / `elif` / `else` chain chooses the **first true condition**.
Python considers an `elif` only when all earlier conditions failed.
An `else` has no condition and covers whatever remains.

### Independent decisions and mutually exclusive branches

Select **22**, then **30**. Before each selection, predict the final
value of `label` on each side. The highlighted lines show which
assignments ran. Read the sequence under each program from left to right.

<div class="l02-trace" data-temperature-trace role="group" aria-label="Compare independent if statements with an if and elif chain.">
<div class="l02-buttons" role="group" aria-label="Temperature in degrees Celsius" hidden>
<strong>Choose t (°C)</strong>
<button type="button">19.9</button><button type="button">20</button><button type="button">22</button><button type="button">29.9</button><button type="button" aria-pressed="true">30</button><button type="button">31</button>
</div>
<div class="l02-columns">
<div><strong>Two separate decisions</strong>
<pre><code><span>label = "cool"</span>
<span>if t &gt;= 30:</span>
<span>    label = "hot"</span>
<span>if t &gt;= 20:</span>
<span>    label = "warm"</span></code></pre>
<div class="l02-values">cool → hot → warm</div>
</div>
<div><strong>One decision</strong>
<pre><code><span>if t &gt;= 30:</span>
<span>    label = "hot"</span>
<span>elif t &gt;= 20:</span>
<span>    label = "warm"</span>
<span>else:</span>
<span>    label = "cool"</span></code></pre>
<div class="l02-values">hot</div>
</div>
</div>
<div role="status">At 30°C both comparisons are true. The second independent test overwrites “hot” with “warm”. The chain stops at “hot”.</div>
</div>

At 22°C both programs assign `"warm"` because only the lower threshold
is met. At 30°C the left program assigns `"hot"` on line 3. It then reaches
a second, independent `if` on line 4. That test also succeeds, so line 5
overwrites the label with `"warm"`. On the right, line 1 succeeds.
Python runs line 2 and skips the rest of the chain.

Try **19.9**, **20** and **29.9**. The programs agree at all three
temperatures. An example at the upper boundary exposes a mistake that
these three cases miss.

Use a chain when the report needs one category. Use separate `if`
statements when both actions should be possible. For example, a station
can issue a heat alert **and** request a battery change in the same report.

<p class="l01-practice"><strong>Try P2.2</strong> in <code>practice/lesson02.md</code> to decide where each endpoint belongs in a band.</p>

### Branch order sets priority

The station can go offline during maintenance. The display has space for
one status message. During scheduled work, the operator needs the reason
for the outage. Check `maintenance` first so a scheduled outage gets
the more specific message.

```{code-cell} python
connection = "offline"
maintenance = True
if maintenance:
    message = "scheduled maintenance"
elif connection == "offline":
    message = "connection unavailable"
else:
    message = "ready"
print(message)
```

`maintenance` already holds a Boolean, so `if maintenance:` tests it
directly. Python selects `scheduled maintenance` and skips the connection
test. Set `maintenance = False`. The second condition now selects
`connection unavailable`. Leave maintenance off and change the connection
to `"online"` to reach `ready`.

Putting the connection test first would hide the maintenance message
during a scheduled outage. When two rules can apply at once, use that overlap
to check their order.

[Python tutorial · If statements](https://docs.python.org/3.11/tutorial/controlflow.html#if-statements)

## Function calls and results

### Follow the arguments into a function

The code that calls a function is its **caller**. To assign `mean`,
Python first evaluates the expression on the right of `=`. Here that
means running `average` and waiting for its return value.

```python
def average(first: float, second: float) -> float:
    return (first + second) / 2


mean = average(18, 26)
```

<div class="l02-call" role="group" aria-label="The arguments 18 and 26 become first and second. The function returns 22.0, assigned to mean.">
<div><strong>1 · Call</strong><code>average(18, 26)</code></div>
<div><strong>2 · Inside average</strong><code>first = 18</code><code>second = 26</code></div>
<div><strong>3 · Back in the caller</strong><code>mean = 22.0</code></div>
</div>

The `def` statement defines `average`. The parentheses in `average(18, 26)`
start a call. Python matches positional arguments to parameters from left
to right. It runs the indented body and replaces the call in the expression
with the returned value. Calling `average(18)` leaves `second` without
a value, so Python raises `TypeError` before the body runs.

### Positional and keyword arguments

Swapping the two readings leaves their mean unchanged. For a **change**
in temperature, the sign tells you whether the air warmed or cooled.
Predict the sign of each difference before running these calls.

```{code-cell} python
def temperature_change(
    initial: int | float, final: int | float
) -> int | float:
    return final - initial


print(temperature_change(18, 23))
print(temperature_change(18, 12))
```

Each call gets its own local names. The first binds `initial` to 18
and `final` to 23, so the difference is `5`. The next call starts again
with 18 and 12, giving `-6`. Reverse the arguments in the first call.
Now the calculation is `18 - 23`, so the result changes from `5` to `-5`
even though both arguments still satisfy the type hints.

Try `temperature_change(initial=18, final=23)`. These **keyword arguments**
name the parameters explicitly. Writing `temperature_change(final=23, initial=18)`
still gives `5`. This is useful when two numbers have different roles
but the same type.

### A displayed value and a returned value

:::{admonition} Browser experiment C · Trace the return value
:class: experiment

The function displays the correct mean. Predict what the caller saves.
Run the cell. Replace `print(mean)` with `return mean` and run it again.
Compare the line that prints the number in each run.
:::

```{code-cell} python
:tags: [experiment]
def average(first, second):
    mean = (first + second) / 2
    print(mean)

result = average(18, 26)
print("Caller received:", result)
```

| Line 3 | Output from inside `average` | Value assigned to `result` | Output from line 6 |
|---|---|---|---|
| `print(mean)` | `22.0` | `None` | `Caller received: None` |
| `return mean` | No output | `22.0` | `Caller received: 22.0` |

When execution reaches the end of a function without returning a value,
Python supplies `None`. With `return mean`, the caller can use the number in another
calculation. After the repair, only line 6 displays the mean. Adding
`print(result >= 20)` now prints `True` because `result` holds `22.0`.
The original version would try to compare `None` with `20` and raise
`TypeError`.

### Return a mean and a label together

A report needs both the numeric mean and a category for display.
A **tuple** holds values in order. The hint `tuple[float, str]` says
that the first value is a number and the second is text.

Before running the example, predict the label for readings of 18°C
and 26°C. Trace the value assigned to `mean` before following the branches.

```{code-cell} python
def report(first: float, second: float) -> tuple[float, str]:
    mean = (first + second) / 2
    if mean >= 30:
        label = "hot"
    elif mean >= 20:
        label = "warm"
    else:
        label = "cool"
    return mean, label


temperature, category = report(18, 26)
print(temperature, category)
```

The function classifies the mean, `22.0`. Line 9 returns a single tuple,
`(22.0, "warm")`. Line 12 **unpacks** the pair, assigning the first
value to `temperature` and the second to `category`. Line 13 prints
`22.0 warm`. To see the tuple itself, try `print(report(18, 26))`.

Try `report(28, 32)`. The mean is exactly 30.0, so the first branch
selects `"hot"`. Change `>=` to `>` on line 3 and run the same call.
The strict comparison rejects 30, so the `elif` selects `"warm"`.
The tuple changes from `(30.0, "hot")` to `(30.0, "warm")`. A test
that checks only the mean misses this classification error.

[Python tutorial · Defining functions](https://docs.python.org/3.11/tutorial/controlflow.html#defining-functions)
· [Tuples and unpacking](https://docs.python.org/3.11/tutorial/datastructures.html#tuples-and-sequences)

<p class="l01-practice"><strong>Try P2.3</strong> in <code>practice/lesson02.md</code> to trace how a Boolean input changes a rectangle’s orientation.</p>

## Troubleshooting

Start with one input whose answer you know. Use the
<a href="lesson01.html#breakpoints-and-variables">breakpoint technique from Lesson 1</a> to pause
before the first calculation, comparison or function call that could
explain the discrepancy. Inspect the values and their types.

| Symptom | Where to look | What to try |
|---|---|---|
| `SyntaxError` on a condition | The comparison and the end of the line | Check for `==` when testing equality and a final colon. |
| `TypeError` before the first line of a function runs | The call | Match each argument to a parameter. Check for a missing or extra value. |
| `TypeError` inside a calculation | The operands | Inspect both types. Convert text where a numeric quantity enters the program. |
| A sensible number but the wrong answer | Order of operations | Calculate one intermediate value by hand and compare it with Python’s. |
| A wrong label exactly at a cutoff | The endpoints and the order of the tests | Try just below, exactly at and just above the cutoff. Trace every assignment. |
| `None` for some inputs | The path through the function | Check which `return` runs for that input. Look for a path that reaches the end. |

## Assignments and submission

Run the checks from the **HW1 root** after saving your edits.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson02.md` and `practice/lesson02.py` | `python check.py --practice 2` |
| Graded homework | `lesson02.md` and `lesson02.py` | `python check.py --lesson 2` |

Record assistance under **Lesson 2** in `DOCUMENTATION.md`. Review your
changes, commit and push. Verify the submitted version in your assigned
GitHub repository.

**Next lesson** · [Iteration, file I/O and functions](lesson03.ipynb).
Reopen HW1 for its last set of tasks. **HW1 is due before class at Lesson 4**,
when you take Check 1.
