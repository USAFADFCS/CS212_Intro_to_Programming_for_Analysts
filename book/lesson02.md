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

| Term | Meaning | Example |
|---|---|---|
| **Expression** | Code that produces a value | `18 + 26` evaluates to `44`. |
| **Operator** | A symbol or keyword that acts on values | In `18 + 26`, the `+` operator adds two integers. |
| **Assignment** | Giving a name to a value | `total = 18 + 26` assigns `44` to `total`. |
| **Boolean** | One of the two values of type `bool` | `True` or `False` |
| **Condition** | An expression that determines whether to run a block of code | `total > 0` is true when `total` is `44`. |
| **Branch** | One possible path through a decision | With `total = 44`, Python runs the indented code under `if total > 0:`. |
| **Function** | A named operation you can call | `abs(-6)` returns `6`. |

### Keywords and built-in functions

Python reserves **keywords** for the language itself. A **built-in** is
a name Python makes available without an import.

| Keywords | How to read them |
|---|---|
| `if`, `elif`, `else` | `if` tests the first condition. Each `elif` tests another condition if no earlier branch ran. The `else` branch runs if all conditions were false. |
| `and`, `or`, `not` | Require both conditions, accept either one, or reverse a truth value. |
| `is` | Tests whether two expressions refer to the same object. Use `type(value) is int` to require exactly the built-in integer type. |
| `def`, `return` | Define a function and send a result back to its caller. |
| `True`, `False`, `None` | The first two are Boolean values. `None` represents the absence of a value. |

| Built-in or expression | Purpose | Printed result |
|---|---|---|
| `abs(-6)` | Find the distance from zero. | `6` |
| `type("18")` | Identify the type of the value. | `<class 'str'>` |
| `type("18") is int` | Check whether the exact type is `int`. | `False` |
| `isinstance("18", int)` | Check whether the value is an instance of `int` or one of its subclasses. | `False` |
| `help(isinstance)` | Look up how to call a function. | Signature and documentation |

(l02-read-a-function-s-documentation-with-help)=
### Read a function’s documentation with `help()`

A function’s **signature** tells you how to call it. Its **docstring**
describes what it does. Python lets you pass a function as an argument
just as you can pass a number or a string. In `help(isinstance)`, the
name `isinstance` refers to the function itself. On line 5 the parentheses
in `isinstance(value, int)` tell Python to call it and use its result.

```{code-cell} python
help(isinstance)
value = "18"
print(type(value))
print(type(value) is int)
print(isinstance(value, int))
```

Find `isinstance(obj, class_or_tuple, /)` near the top of the help text.
Read the call on line 5 against that signature. If the difference
between `isinstance` and `isinstance(...)` is unclear, revisit
{ref}`Lesson 1 on a function and its result <l01-reading-a-function-call>`.

| Part of the signature | What goes in the call |
|---|---|
| `obj` | `value` supplies the string `"18"`. |
| `class_or_tuple` | `int` is the type to check against. |
| `/` | Supply the preceding arguments in order, without naming them. Leave the slash out of the call. |

Compare `help(isinstance)` with `help(isinstance("18", int))`. In the
second expression Python runs the inner call first, so you get help on
the Boolean result `False`. Restore line 1 before continuing.

### Checking an exact type

Line 3 prints `<class 'str'>`. The quotes around `"18"` make it a
string even though both characters are digits. Line 4 checks the
**exact type**. The call `type(value)` returns a type object and `is`
checks whether that object is `int`. Use `==` to compare values.

Change only line 2. Try `value = 18` and then `value = True`.

| Value | Line 3 · `type(value)` | Line 4 · `type(value) is int` | Line 5 · `isinstance(value, int)` |
|---|---|---|---|
| `"18"` | `<class 'str'>` | `False` | `False` |
| `18` | `<class 'int'>` | `True` | `True` |
| `True` | `<class 'bool'>` | `False` | `True` |

Python treats `bool` as a specialized kind of `int` (a **subclass**).
Use `type(value) is int` when an integer is required and a Boolean
would be a mistake. Use `isinstance` when the type and its subclasses
are all acceptable.

[Python · `help()`](https://docs.python.org/3.11/library/functions.html#help)
· [`type()`](https://docs.python.org/3.11/library/functions.html#type)
· [`isinstance()`](https://docs.python.org/3.11/library/functions.html#isinstance)

## Expressions and arithmetic

### String concatenation and numeric addition

In {ref}`Lesson 1 on types and conversion <l01-names-types-and-conversion>`, quotation marks changed what
multiplication did. What will they change about addition? Predict
the value and type of each sum.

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

Decide what the digits represent before converting them. If `"018"`
is a count, `int("018")` gives the number `18` for arithmetic. If it is
an ID, keep the string. Converting `18` back with `str(18)` gives
`"18"` and loses the leading zero. For a decimal value, `float("18.5")`
gives the number `18.5`.

### Order of operations

**Precedence** determines which operations belong together. **PEMDAS**
is a reminder for arithmetic. Group with **parentheses**, evaluate
**exponents** (`**`), then handle **multiplication and division**,
followed by **addition and subtraction**. Multiplication and division
share a level. Addition and subtraction also share a level. Work left
to right within each of those pairs.

The mean of 18 and 26 is their **sum divided by two**. The bold
operation in each expression shows what Python calculates first.

<div class="l02-math" role="group" aria-label="Without parentheses, Python halves 26. With parentheses, Python halves the sum of 18 and 26.">
<div><strong>Division first</strong><code>18 + <b>26 / 2</b></code><code>18 + 13.0</code><b>31.0</b></div>
<div><strong>Parentheses first</strong><code><b>(18 + 26)</b> / 2</code><code>44 / 2</code><b>22.0</b></div>
</div>

The first expression halves only `26` and adds `18`. Its result, `31.0`,
is larger than both inputs. The second expression halves `44`, giving
`22.0`. That is exactly four away from each input.

:::{admonition} Browser experiment A · Check the midpoint
:class: experiment

Run the cell. Change `first` to `-6` and predict the two results before
rerunning. Check how far each result is from each input.
:::

```{code-cell} python
:tags: [experiment]
first = 18
second = 26
print("Divide the second value:", first + second / 2)
print("Divide the sum:", (first + second) / 2)
```

With `-6` and `26`, both results now lie between the inputs. Line 3
gives `7.0`, which is 13 away from `-6` and 19 away from `26`.
Line 4 gives `10.0`, which is 16 away from each. Checking both
distances catches a mistake that a range check alone would miss.

(l02-division-floor-division-and-remainder)=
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
| Both results with `divmod()` | `divmod(9, 4) → (2, 1)` | `divmod(-9, 4) → (-3, 3)` |

The built-in `divmod(a, b)` returns both results in a **tuple**, an
ordered group of values. The first number is `a // b` and the second
is `a % b`.

**A negative dividend.** On a number line, −9 lies between −12 and −8,
two multiples of 4. Floor division rounds −2.25 down to −3. Starting at
−3 × 4 = −12, move three places to the right to reach −9. That makes
the remainder 3.

```{code-cell} python
value = -9
divisor = 4
print(divmod(value, divisor))
print((value // divisor) * divisor + value % divisor)
```

Try all three inputs. Line 3 gives the quotient and remainder.
Line 4 uses them to reconstruct the original number.

| `value` | `divmod(value, 4)` | Quotient times divisor plus remainder |
|---|---|---|
| `-9` | `(-3, 3)` | `(-3) * 4 + 3` gives `-9`. |
| `9` | `(2, 1)` | `2 * 4 + 1` gives `9`. |
| `8` | `(2, 0)` | `2 * 4 + 0` gives `8`. The zero remainder means exact division. |

The operators `*`, `/`, `//` and `%` share a precedence level.
`18 // 4 * 2` groups as `(18 // 4) * 2` and gives `8`. Moving the
parentheses to `18 // (4 * 2)` gives `2`.

[Python tutorial · Numbers](https://docs.python.org/3.11/tutorial/introduction.html#numbers)
· [`divmod()`](https://docs.python.org/3.11/library/functions.html#divmod)
· [Python · Operator precedence](https://docs.python.org/3.11/reference/expressions.html#operator-precedence)

## Conditions and early returns

(l02-from-a-comparison-to-a-decision)=
### From a comparison to a decision

A comparison produces a Boolean. `=` assigns a value to a name, while
`==` checks whether two values are equal. A weather station reports
a temperature `t` in degrees Celsius. Set `t = 20` and compare the
results of `>` and `>=` at that exact value.

| Condition | Expression | Result |
|---|---|---|
| Exactly 20 | `t == 20` | `True` |
| Different from 20 | `t != 20` | `False` |
| Above 20 | `t > 20` | `False` |
| At least 20 | `t >= 20` | `True` |
| Below 20 | `t < 20` | `False` |
| At most 20 | `t <= 20` | `True` |

In `if t >= 20:`, the condition is true at 20°C, so Python takes
the `if` branch. With `if t > 20:`, Python skips that branch.
A colon ends the header. Indent the statements in the branch four
spaces and return to the previous indentation level to end the block.

(l02-type-hints)=
### Type hints and a guard clause

A station reports **degrees above a reference temperature**. At or below
the reference, the excess is zero. Above it, the excess is the difference.
A **guard clause** handles a special case at the start of a function.
Once the guard returns a value, Python skips the rest of the function.
Trace each call until its first `return`.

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
the types the caller should supply and the type the function should return.

| Type hint | How to read it |
|---|---|
| `temp: float` | The caller should supply a temperature as a floating-point number. |
| `-> float` | The function should return a floating-point number. |
| `int \| float` | Either an integer or a floating-point number is acceptable. |

- **Below** · `18.0` triggers the guard on line 3 and returns `0.0`.
- **Above** · `26.0` reaches the subtraction on line 4 and returns `6.0`.
- **Exactly equal** · Try `20.0` as the first argument. The `<=` test
  succeeds. Set a breakpoint on line 3 to confirm that the guard runs.
  Subtraction would give the same answer here.

**Python does not enforce type hints when the function runs.** A
mismatch alone raises no error. The hints do not convert an argument
or the result. An editor such as VS Code can use them to warn you.

Try these changes separately, restoring the original code between runs.

| Change | What happens | Why |
|---|---|---|
| Replace `return 0.0` with `return "below"`. | The first call prints `below`. | Python returns the string even though the hint says `-> float`. |
| Call `degrees_above("26", 20.0)`. | Line 2 raises `TypeError`. | Python accepts the call. The comparison `"26" <= 20.0` fails because Python cannot order a string and a number. |

[Python tutorial · Function annotations](https://docs.python.org/3.11/tutorial/controlflow.html#function-annotations)

## Short-circuit evaluation

### Evaluating comparisons from left to right

A weather station sends a report for review if it has **no readings**
or if its **mean temperature is at least 20°C**. Otherwise it files the
report automatically. The station records the sum of the temperatures
as `total` and the number of readings as `count`.

**Short-circuit evaluation** means Python tests the left condition first
and skips the right one when the result is already settled.

| Expression | Skip the right condition when… | Why |
|---|---|---|
| `left or right` | `left` is true | One true condition is enough. |
| `left and right` | `left` is false | Both conditions must be true. |

With no readings, `total / count` would divide by zero. Trace line 3
from left to right to see whether Python reaches the division.

```{code-cell} python
total = 0
count = 0
needs_review = count == 0 or total / count >= 20
print("Needs review:", needs_review)
print("File automatically:", not needs_review)
```

Python tests `count == 0` first. It gets `True`, which is enough to make
the entire `or` expression true. **Python skips the division.** Line 4
prints `Needs review: True`. On line 5, `not` reverses the Boolean
value, so the program prints `File automatically: False`.

Set `total = 44` and try `count = 2`, then `count = 3`.
Both times the first comparison is false, so the mean decides the result.

| Total | Count | `count == 0` | `total / count >= 20` | `needs_review` |
|---|---|---|---|---|
| 0 | 0 | `True` | Skipped | `True` |
| 44 | 2 | `False` | `True` (mean = 22.0) | `True` |
| 44 | 3 | `False` | `False` (mean ≈ 14.67) | `False` |

### Guarding a division

The reviewer also needs to know whether the mean reached 20°C.
An empty report requires review, but it has no mean. To flag a high
mean, the report must have at least one reading **and** the mean
must reach 20°C.

:::{admonition} Browser experiment B · Skip division when the count is zero
:class: experiment

Predict which part of line 3 runs with `count = 0`. Run the cell.
Then set `total = 44` and compare `count = 2` with `count = 3`.
:::

```{code-cell} python
:tags: [experiment]
total = 0
count = 0
high_mean = count > 0 and total / count >= 20
print("High mean:", high_mean)
```

| Total | Count | `count > 0` | Mean calculation | `high_mean` |
|---|---|---|---|---|
| 0 | 0 | `False` | Skipped | `False` |
| 44 | 2 | `True` | `44 / 2 = 22.0` | `True` |
| 44 | 3 | `True` | `44 / 3 ≈ 14.67` | `False` |

At zero readings both programs skip the same division. The `or`
expression stops at `True` because either reason is enough for review.
The `and` expression stops at `False` because both conditions must hold
for a high mean.

| For two comparisons `A` and `B` | If `A` is false | If `A` is true |
|---|---|---|
| `A or B` | Evaluate `B` and use its result. | Skip `B`. The result is `True`. |
| `A and B` | Skip `B`. The result is `False`. | Evaluate `B` and use its result. |

Set `count = 0` again. Reverse the comparisons on line 3 so it reads
`high_mean = total / count >= 20 and count > 0`. Python attempts the
division first and raises `ZeroDivisionError` before it can check the
count. Put the guard first to make the calculation safe.

[Python · Boolean operations](https://docs.python.org/3.11/library/stdtypes.html#boolean-operations-and-or-not)

<p class="l01-practice"><strong>Try P2.1</strong> · In <code>practice/lesson02.md</code>, guard an area calculation.</p>

## Decisions and boundaries

(l02-inclusive-and-exclusive-endpoints)=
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

At 19°C the first comparison, `20 <= t`, is false, so Python skips
`t < 30`. At 22°C the first comparison is true, so Python checks the
upper limit too. Both comparisons succeed, placing 22°C in the warm band.

(l02-independent-decisions-and-mutually-exclusive-branches)=
### Independent decisions and mutually exclusive branches

An `if` / `elif` / `else` chain runs the **first branch whose
condition is true**. Python checks each `elif` only if every earlier
condition was false. If none match, the `else` branch runs.
Two separate `if` statements each make their own decision.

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

At 22°C only the lower threshold is met. Both programs assign `"warm"`.
**At 30°C both comparisons are true.** Follow the difference.

- **Separate decisions** · Line 3 assigns `"hot"`. The second `if` on line 4
  runs too, so line 5 overwrites the label with `"warm"`.
- **One chain** · Line 1 succeeds. Python runs line 2 and skips the rest.

Try **19.9**, **20** and **29.9**. The programs agree at all three temperatures.
Only testing below the upper boundary would miss this error.

Use a chain for one category. Choose separate `if` statements when two
actions can both apply, such as issuing a heat alert and requesting a
battery change in the same report.

<p class="l01-practice"><strong>Try P2.2</strong> · In <code>practice/lesson02.md</code>, classify the endpoints of a band.</p>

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

Read lines 1–3 as one function header. While the parentheses are
open, you can spread the parameters over several lines. The vertical
bar `|` in `int | float` forms a **union type**. Read it as “an integer
or a floating-point number.” Here that choice applies to each input
and to the result. The colon after the return hint marks the start
of the body.

Predict the sign of each difference before running these calls.

```{code-cell} python
def temperature_change(
    initial: int | float, final: int | float
) -> int | float:
    return final - initial


print(temperature_change(18, 23))
print(temperature_change(18, 12))
```

Each call gets its own local names. With **positional arguments**, the
first value becomes `initial` and the second becomes `final`. Reverse the
arguments in the first call and compare the signs.

| Arguments | `final - initial` | Change |
|---|---|---|
| `18, 23` | `23 - 18` | `5` · warmer |
| `18, 12` | `12 - 18` | `-6` · cooler |
| `23, 18` | `18 - 23` | `-5` · cooler |

Both orders satisfy the type hints. `abs(-5)` and `abs(5)` both give `5`.
Use the absolute value only if you can discard the direction of change.

**Keyword arguments** assign values by parameter name. Try both orders
when two numbers have different roles but the same type.

<figure class="lesson-flow">
<figcaption>Why do both calls give 5?</figcaption>
<ol>
<li><strong>Name the inputs</strong><span><code>temperature_change(initial=18, final=23)</code></span></li>
<li><strong>Swap the order</strong><span><code>temperature_change(final=23, initial=18)</code></span></li>
<li><strong>Check the result</strong><span>Both calls subtract <code>18</code> from <code>23</code>.</span></li>
</ol>
</figure>

### A displayed value and a returned value

Recall {ref}`Lesson 1 on printing and returning <l01-printing-a-result-and-returning-a-value>`. Trace the value that
reaches the caller separately from the text you see in the terminal.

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

(l02-return-a-mean-and-a-label-together)=
### Return a mean and a label together

A weather report needs both the mean temperature and its category.
Like `divmod`, the function returns a single tuple. The hint
`tuple[float, str]` says the first value is a floating-point number and
the second is text.

- **Pack** · In `return mean, label`, the comma combines the two values into a tuple.
- **Unpack** · Place two names on the left of `=`. Python matches them to the
  two values by position. For example, `quotient, remainder = divmod(9, 4)`
  assigns `2` to `quotient` and `1` to `remainder`.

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

<figure class="lesson-flow">
<figcaption>Follow <code>report(18, 26)</code></figcaption>
<ol>
<li><strong>Classify</strong><span>The mean is <code>22.0</code>, so the label is <code>"warm"</code>.</span></li>
<li><strong>Pack · line 9</strong><span>Return one tuple, <code>(22.0, "warm")</code>.</span></li>
<li><strong>Unpack · line 12</strong><span><code>temperature</code> gets <code>22.0</code>. <code>category</code> gets <code>"warm"</code>.</span></li>
</ol>
</figure>

Line 13 prints `22.0 warm`. Try `print(report(18, 26))` to see the tuple itself.

**Test the boundary with `report(28, 32)`.** The mean is exactly 30.0.
Change `>=` to `>` on line 3 and run the same call.

- `>=` accepts 30. The first branch gives `(30.0, "hot")`.
- `>` rejects 30. The `elif` gives `(30.0, "warm")`.

A test that checks only the mean misses this classification error.

[Python tutorial · Defining functions](https://docs.python.org/3.11/tutorial/controlflow.html#defining-functions)
· [Tuples and unpacking](https://docs.python.org/3.11/tutorial/datastructures.html#tuples-and-sequences)

<p class="l01-practice"><strong>Try P2.3</strong> · In <code>practice/lesson02.md</code>, trace how a Boolean changes a rectangle’s orientation.</p>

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

| Work in HW1 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson02.md` and `practice/lesson02.py` | `python check.py --practice 2` |
| Homework | `lesson02.md` and `lesson02.py` | `python check.py --lesson 2` |

**Next lesson** · [Iteration, file I/O and functions](lesson03.ipynb).
**HW1 is due before class at Lesson 4**,
when you take Check 1.

(l02-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-02">
<summary><strong>How do you turn through north?</strong><span>Optional · Ungraded · 3 min</span></summary>

An aircraft heading increases clockwise from north. Use whole degrees
from 0 through 359, with 0 for north. A right turn adds degrees and
a left turn subtracts them. From 359°, a 4° right turn takes you past north.

The remainder operator `%` gives you a way to **wrap around** a circle.
With a positive divisor of 360, the remainder stays between 0 and 359
for any integer angle, even a negative one.

```{code-cell} python
def turn(heading, change):
    return (heading + change) % 360

print(turn(359, 4))
print(turn(2, -7))
```

Expected output in degrees

```text
3
355
```

The first sum is 363, one full turn plus 3°. The second is −5,
which lands at the same point on the compass as 355°. Think of a
clock face with 360 marks. The hand can cross north in either direction.

**Try it.** Change the first call to `turn(359, 721)`. Where does the aircraft point?

<details class="beyond-answer">
<summary>Check your prediction</summary>

It points north. The extra 721° is two full turns plus one degree.
The sum is 1,080 and the remainder is `0`. Subtracting 360 just once
would leave a heading outside the required range.

</details>

[Python · Remainders](https://docs.python.org/3.11/reference/expressions.html#binary-arithmetic-operations)

</details>
