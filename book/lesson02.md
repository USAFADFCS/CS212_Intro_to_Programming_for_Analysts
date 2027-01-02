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
| **Argument** | A value supplied in a function call | In `abs(-6)`, the argument is `-6`. The function returns its magnitude, `6`. |
| **Boolean** | A value that represents truth or falsehood | `6 > 4` gives `True`. Reversing the comparison to `6 < 4` gives `False`. |
| **Branch** | One possible path through a decision | A program prints `"empty"` if the count is zero and `"ready"` otherwise. With a count of 3, it prints `"ready"`. |
| **Condition** | An expression that determines whether to run a block of code | With `total = 5`, the condition in `if total > 0:` is true, so Python runs the indented block. With `total = 0`, Python skips it. |
| **Expression** | Code that produces a value | `18 + 26` evaluates to `44`. |
| **Operator** | A symbol or keyword that acts on values | In `3 * 60`, the `*` operator multiplies two integers to produce `180`. |
| **Parameter** | A name for an input in a function definition | For a function defined with `def square(n):`, the call `square(4)` gives the parameter `n` the value `4` during that call. |
| **Precedence** | The rules that group operations in an expression | In `2 + 3 * 4`, multiplication happens first, giving `14`. Grouping the addition in `(2 + 3) * 4` gives `20`. |

### Keywords and built-in functions

Python reserves **keywords** such as `if` for the language itself. A
**built-in** is a name Python makes available without an import.

| Keywords | How to read them | Example and effect |
|---|---|---|
| `if`, `elif`, `else` | Select the first matching branch. | For `x = 0`, `if x < 0:` fails and `elif x == 0:` succeeds. Python runs the second block and skips `else`. |
| `and`, `or`, `not` | Combine or reverse truth values. | `True and False` gives `False`. `True or False` and `not False` both give `True`. |
| `is` | Test whether two expressions refer to the same object. | With `result = None`, `result is None` gives `True`. A result of `0` gives `False`. |
| `def`, `return` | Define a function and send a result to its caller. | Put `return 2 * n` in the indented body of `def double(n):`. Calling `double(4)` gives `8`. |
| `True`, `False`, `None` | Distinguish a Boolean answer from an absent result. | `3 > 2` gives `True` and `3 < 2` gives `False`. A function that reaches the end without a `return` automatically gives its caller `None`. |

| Built-in or expression | Purpose | Return value or display |
|---|---|---|
| `abs(-6)` | Find the distance from zero. | `6` |
| `type("18")` | Identify the type of the value. | `<class 'str'>` |
| `type("18") is int` | Check whether the exact type is `int`. | `False` |
| `isinstance("18", int)` | Check for an integer or a more specialized kind of integer (a subclass). | `False` |
| `help(isinstance)` | Look up how to call a function. | Prints the signature and documentation. Returns `None`. |

(l02-read-a-function-s-documentation-with-help)=
### Read a function’s documentation with `help()`

If you remember the name `isinstance` but forget which argument
goes first, you can look up the order directly in Python.

A function’s **signature** tells you how to call it. Its **docstring**
describes what it does. Python lets you pass a function as an argument
just as you can pass a number or a string. In `help(isinstance)`, the
name `isinstance` refers to the function itself. In `isinstance(value, int)`,
the parentheses tell Python to call it.

For a value such as `value = "18"`, compare two ways to check its type. `type(value) is int` asks
whether the exact type is `int`. `isinstance(value, int)` also accepts
specialized kinds of integers. In both checks, `int` names a type.
Writing `int(value)` would ask Python to convert the value instead.

```{code-cell} python
# Look up the function without calling it.
help(isinstance)

# Change this value to compare the two checks.
value = "18"

# Compare the exact type with the broader isinstance check.
print(type(value))
print(type(value) is int)
print(isinstance(value, int))
```

Signature from the help text, followed by the three printed results

```text
isinstance(obj, class_or_tuple, /)
<class 'str'>
False
False
```

Find `isinstance(obj, class_or_tuple, /)` near the top of the help text.
Compare `isinstance(value, int)` with that signature. If the difference
between `isinstance` and `isinstance(...)` is unclear, revisit
{ref}`Lesson 1 on a function and its result <l01-reading-a-function-call>`.

| Part of the signature | What goes in the call |
|---|---|
| `obj` | `value` supplies the string `"18"`. |
| `class_or_tuple` | `int` is the type to check against. |
| `/` | Supply the preceding arguments in order, without naming them. Leave the slash out of the call. |

Compare `help(isinstance)` with `help(isinstance("18", int))`. The first
requests documentation for the `isinstance` function. In the second,
Python evaluates the inner call first, producing `False`. Consequently,
`help()` displays documentation for the `bool` type.

### Checking an exact type

The quotes around `"18"` make it a string even though both characters
are digits. Both integer checks give `False`. The operator `is` asks
whether two expressions refer to the same object. Here `type(value)`
gives `str`, a different type from `int`. Use `==` to compare values,
as in `value == "18"`.

In the `help(isinstance)` example, try `value = 18`, then `value = True`.
For which input do the two checks disagree?

| Value | `type(value)` | `type(value) is int` | `isinstance(value, int)` |
|---|---|---|---|
| `"18"` | `<class 'str'>` | `False` | `False` |
| `18` | `<class 'int'>` | `True` | `True` |
| `True` | `<class 'bool'>` | `False` | `True` |

Python treats `bool` as a specialized kind of `int` (a **subclass**).
Use `type(value) is int` when an integer is required and a Boolean
would be a mistake. For example, a station status of `True` could pass
an `isinstance` check and count as `1` in a sum. That would introduce
a reading nobody measured. Use `isinstance` when the type and its
subclasses are all acceptable.

[Python · `help()`](https://docs.python.org/3.11/library/functions.html#help)
· [`type()`](https://docs.python.org/3.11/library/functions.html#type)
· [`isinstance()`](https://docs.python.org/3.11/library/functions.html#isinstance)

## Expressions and arithmetic

### String concatenation and numeric addition

In {ref}`Lesson 1 on types and conversion <l01-names-types-and-conversion>`, quotation marks changed what
multiplication did. What will they change about addition? Predict
the value and type of each sum.

```{code-cell} python
# Use two strings as inputs.
first = "18"
second = "26"
print(first + second)

# Use two integers as inputs.
first = 18
second = 26
print(first + second)
```

Expected output

```text
1826
44
```

The first result, `"1826"`, is a string (`str`). The second, `44`, is an integer (`int`).

For two strings, `+` joins the text in order. `print` leaves off the
quotes, so a display of `1826` can look like a measurement. For two integers, `+` adds
their values. Mixing the two in `"18" + 26` raises `TypeError`. Inspect
the types of both **operands**, the values on either side of `+`.
If the station sends both readings as text, `int(first) + int(second)`
gives `44`. Converting the joined text with `int(first + second)`
gives the integer `1826` because the join has already happened.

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

The weather station needs a mean temperature. For 18°C and 26°C,
the mean is their **sum divided by two**. The bold
operation in each expression shows what Python calculates first.

<div class="l02-math" role="group" aria-label="Without parentheses, Python halves 26. With parentheses, Python halves the sum of 18 and 26.">
<div><strong>Division first</strong><code>18 + <b>26 / 2</b></code><code>18 + 13.0</code><b>31.0</b></div>
<div><strong>Parentheses first</strong><code><b>(18 + 26)</b> / 2</code><code>44 / 2</code><b>22.0</b></div>
</div>

You can rule out `31.0` before checking the arithmetic. A mean of two
temperatures has to fall between them, and 31°C exceeds both. In the
first expression Python halves only `26`. The parentheses in the second
make Python halve the sum, `44`, giving `22.0`. That’s exactly 4°C from
each reading.

:::{admonition} Browser experiment A · Check the midpoint
:class: experiment

Run the cell. Change `first` to `-6` and predict the two results before
rerunning. Check how far each result is from each input.
:::

```{code-cell} python
:tags: [experiment]
first = 18
second = 26

# Compare what gets divided in each expression.
print("Divide the second value:", first + second / 2)
print("Divide the sum:", (first + second) / 2)
```

Expected output

```text
Divide the second value: 31.0
Divide the sum: 22.0
```

With the original readings, only `22.0` can be the midpoint. After you
change `first` to `-6`, both results lie between the inputs. Dividing only `26`
gives `7.0`, which is 13 away from `-6` and 19 away from `26`.
Dividing the sum gives `10.0`, which is 16 away from each. Checking both
distances catches a mistake that a range check alone would miss.

(l02-division-floor-division-and-remainder)=
### Division, floor division and remainder

Suppose a report groups readings into sets of four. With nine readings,
you can fill two groups and have one reading left over. Use `9 // 4`
for the number of complete groups and `9 % 4` for the leftover count.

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

**A negative dividend.** A count of readings cannot be negative, but a
temperature can. To locate −9°C in bands four degrees wide, find the
multiple of 4 at the bottom of its band. On a number line, −9 lies between −12 and −8,
two multiples of 4. Floor division rounds −2.25 down to −3. Starting at
−3 × 4 = −12, move three places to the right to reach −9. That makes
the remainder 3. The reading is three degrees above the band’s lower
edge, −12°C. Dropping the fraction from −2.25 would put the edge at
−8°C, above the reading.

```{code-cell} python
value = -9
divisor = 4

# Get the floor quotient and remainder together.
print(divmod(value, divisor))
# Rebuild the original number from the two parts.
print((value // divisor) * divisor + value % divisor)
```

Expected output

```text
(-3, 3)
-9
```

Run the cell with `value = -9`, then change only `value` to `9` and `8`
in turn. `divmod` gives the floor quotient and remainder. The next expression multiplies
the quotient by the divisor, then adds back the remainder. In each run
you should recover the number you started with.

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
a temperature `t` in degrees Celsius. For `t = 20`, compare the results
of `>` and `>=` in the table.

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

A **guard clause** handles a special case at the start of a function.
Once the guard returns a value, Python skips the rest of the function.

Write `name: type` to describe an input and `-> type` to describe the
expected result. For example, `temp: float` describes a temperature
that can include a fractional part.

A station reports **degrees above a reference temperature**. For example,
the operator needs to know how far a reading exceeds 20°C. At or below
the reference, the excess is zero. Above it, the excess is the difference.
Trace each call until its first `return`.

```{code-cell} python
def degrees_above(temp: float, reference: float) -> float:
    # Stop early when the reading does not exceed the reference.
    if temp <= reference:
        return 0.0

    # Calculate how far above the reference the reading is.
    return temp - reference


# Compare readings below and above the reference temperature.
print(degrees_above(18.0, 20.0))
print(degrees_above(26.0, 20.0))
```

Expected output

```text
0.0
6.0
```

Line 1 is the **function header**. The **parameters** `temp` and
`reference` name the inputs inside the function. The caller provides
**arguments**, such as `18.0` and `20.0`. The **type hints** describe
the types the caller should supply and the type the function should return.

| Type hint | How to read it |
|---|---|
| `temp: float` | The function expects a temperature in degrees Celsius. A value such as `26.0` matches the `float` hint. |
| `-> float` | The function should return a floating-point number. |
| `int \| float` | Either an integer or a floating-point number is acceptable. |

- **Below** · `18.0` triggers the guard and returns `0.0`.
- **Above** · `26.0` reaches the subtraction and returns `6.0`.
- **Exactly equal** · In the first call, change `18.0` to `20.0`. The guard
  returns `0.0`, but subtraction would give the same answer. To see which
  line runs, copy the example into VS Code and set a breakpoint on `return 0.0`.

**Python does not enforce type hints when the function runs.** A
mismatch alone raises no error. The hints do not convert an argument
or the result. An editor such as VS Code can use them to warn you.

Try each change separately. Which one runs without an error?
Which operation fails in the other case?

| Change | What happens | Why |
|---|---|---|
| Replace `return 0.0` with `return "below"`. | The first call prints `below`. | Python returns the string even though the hint says `-> float`. |
| In the second `print`, replace `26.0` with `"26"`. | The guard raises `TypeError`. | Python accepts the call. The comparison `"26" <= 20.0` fails because Python cannot order a string and a number. |

[Python tutorial · Function annotations](https://docs.python.org/3.11/tutorial/controlflow.html#function-annotations)

A guard can check more than one condition. With `or`, either condition
is enough to trigger the early return. For example, `t < 0 or t > 100`
is true when a reading falls outside the range from 0 through 100.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P2.1</strong></a> · Decide whether any usable area remains inside a border.</p>

## Short-circuit evaluation

### Evaluating comparisons from left to right

When one condition already decides the result, does Python still check
the other? A weather station sends a report for review if it has **no readings**
or if its **mean temperature is at least 20°C**. Otherwise it files the
report automatically. The station records the sum of the temperatures
as `total` and the number of readings as `count`.

In the table, `left` and `right` stand for two comparisons. Python tests
`left` first. If that’s enough to decide the result, Python skips `right`.
This is **short-circuit evaluation**.

| Expression | Skip the right condition when… | Why |
|---|---|---|
| `left or right` | `left` is true | One true condition is enough. |
| `left and right` | `left` is false | Both conditions must be true. |

With no readings, `total / count` would divide by zero. Trace the `or` expression
from left to right to see whether Python reaches the division.

```{code-cell} python
# Store the temperature sum and the number of readings.
total = 0
count = 0

# Check for an empty report before comparing the mean with 20 °C.
needs_review = count == 0 or total / count >= 20

# Reverse the review flag to decide whether to file automatically.
print("Needs review:", needs_review)
print("File automatically:", not needs_review)
```

Expected output

```text
Needs review: True
File automatically: False
```

Python tests `count == 0` first. It gets `True`, which is enough to make
the entire `or` expression true. **Python skips the division.** A report that
needs review cannot be filed automatically. The second `print` uses
`not` to reverse the Boolean value.

Set `total = 44` and try `count = 2`, then `count = 3`.
Two readings of 18°C and 26°C give a total of 44. A third reading of 0°C
leaves that total unchanged. The first comparison is false in both cases,
so the change in the mean decides which report needs review.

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

Predict which part of the `and` expression runs with `count = 0`. Run the cell.
Then set `total = 44` and compare `count = 2` with `count = 3`.
:::

```{code-cell} python
:tags: [experiment]
total = 0
count = 0

# Check both the number of readings and the temperature threshold.
high_mean = count > 0 and total / count >= 20
print("High mean:", high_mean)
```

Expected output

```text
High mean: False
```

| Total | Count | `count > 0` | Mean calculation | `high_mean` |
|---|---|---|---|---|
| 0 | 0 | `False` | Skipped | `False` |
| 44 | 2 | `True` | `44 / 2 = 22.0` | `True` |
| 44 | 3 | `True` | `44 / 3 ≈ 14.67` | `False` |

At zero readings both programs skip the same division. The `or`
expression stops at `True` because either reason is enough for review.
The `and` expression stops at `False` because both conditions must hold
for a high mean. Now try `total = 40` and `count = 2` in both cells.
Both flags become `True` because the mean is exactly 20°C and `>=`
includes that endpoint.

| For two comparisons `A` and `B` | If `A` is false | If `A` is true |
|---|---|---|
| `A or B` | Evaluate `B` and use its result. | Skip `B`. The result is `True`. |
| `A and B` | Skip `B`. The result is `False`. | Evaluate `B` and use its result. |

In experiment B, set `count = 0` and reverse the comparisons to get
`high_mean = total / count >= 20 and count > 0`. This time, expect
`ZeroDivisionError`. Python attempts the division before it checks the
count. The original order protects the division by checking `count > 0` first.

[Python · Boolean operations](https://docs.python.org/3.11/library/stdtypes.html#boolean-operations-and-or-not)

## Decisions and boundaries

(l02-inclusive-and-exclusive-endpoints)=
### Inclusive and exclusive endpoints

This report calls a reading **warm** starting at 20°C and **hot** starting
at 30°C. That puts exactly 20°C in the warm range and exactly 30°C in
the hot range. An **inclusive** endpoint belongs to the range. An
**exclusive** endpoint falls outside it.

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
- **One chain** · `30 >= 30` is true. Python assigns `"hot"` and skips the `elif` and `else` branches.

Try **19.9**, **20** and **29.9**. Both versions give `cool`, `warm` and
`warm`, respectively. At **31** the separate tests make the same mistake
as at 30. Every hot temperature also meets `t >= 20`, so testing only
below 30 would miss the error.

Use a chain for one category. Choose separate `if` statements when two
actions can both apply, such as issuing a heat alert and requesting a
battery change in the same report.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P2.2</strong></a> · Classify values at the endpoints of a band.</p>

### Branch order sets priority

The station can go offline during maintenance. The display has space for
one status message. During scheduled work, the operator needs the reason
for the outage. Check `maintenance` first so a scheduled outage gets
the more specific message.

```{code-cell} python
connection = "offline"
maintenance = True

# A scheduled outage has its own message.
if maintenance:
    message = "scheduled maintenance"
elif connection == "offline":
    message = "connection unavailable"
else:
    message = "ready"

print(message)
```

Expected output

```text
scheduled maintenance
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

The station uses the same mean for a status display and a report.
Putting the calculation in `average` lets both callers use the same rule.

A **function** groups a calculation under a name. Its **caller** is
the code that asks it to run. In the **assignment** `mean = average(18, 26)`,
Python evaluates the right side first. Only when `average` returns does
`mean` get its value.

```{code-cell} python
def average(first: float, second: float) -> float:
    # Add the two readings before dividing their sum.
    return (first + second) / 2


# Save the number the function sends back.
mean = average(18, 26)
print(mean)
```

Expected output

```text
22.0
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
a value, so Python raises `TypeError` before the body runs. The original
call succeeds with integers. Division by `2` produces the float `22.0`,
which the caller saves in `mean` and then prints.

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
    # Keep the sign so we can tell warming from cooling.
    return final - initial


# Each call uses the first argument as the initial temperature.
print(temperature_change(18, 23))
print(temperature_change(18, 12))
```

Expected output

```text
5
-6
```

Each call gets its own local names. With **positional arguments**, the
first value becomes `initial` and the second becomes `final`. Reverse the
arguments in the first call and compare the signs.

| Arguments | `final - initial` | Change |
|---|---|---|
| `18, 23` | `23 - 18` | `5` · warmer |
| `18, 12` | `12 - 18` | `-6` · cooler |
| `23, 18` | `18 - 23` | `-5` · cooler |

Both orders satisfy the type hints. If you want to know whether the air
cooled, keep the sign. If you only need the size of the change, `abs(-5)`
and `abs(5)` both give `5`.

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
    # Calculate the mean inside the function.
    mean = (first + second) / 2
    print(mean)

# Inspect what the caller gets from the function.
result = average(18, 26)
print("Caller received:", result)
```

Expected output

```text
22.0
Caller received: None
```

| Statement in `average` | Output from inside `average` | Value assigned to `result` | Output from the caller |
|---|---|---|---|
| `print(mean)` | `22.0` | `None` | `Caller received: None` |
| `return mean` | No output | `22.0` | `Caller received: 22.0` |

When execution reaches the end of a function without returning a value,
Python supplies `None`. With `return mean`, the caller can use the number in another
calculation. After the repair, only the caller displays the mean. Adding
`print(result >= 20)` now prints `True` because `result` holds `22.0`.
The original version would try to compare `None` with `20` and raise
`TypeError`.

(l02-return-a-mean-and-a-label-together)=
(return-a-mean-and-a-label-together)=
### Pack and unpack a tuple return value

A single function call can give the caller several related values.
Like `divmod`, a function you write can return them as a tuple. The hint
`tuple[float, str]` says the first value is a floating-point number and
the second is text.

- **Pack** · In `return mean, label`, the comma combines the two values into a tuple.
- **Unpack** · Place two names on the left of `=`. Python matches them to the
  two values by position. For example, `quotient, remainder = divmod(9, 4)`
  assigns `2` to `quotient` and `1` to `remainder`.

A weather report needs both the mean temperature and its category.
Classify the mean so that the number and label agree. Predict the label
for readings of 18°C and 26°C. Trace the value of `mean` before following
the branches.

```{code-cell} python
def report(first: float, second: float) -> tuple[float, str]:
    # Calculate the mean of the two temperature readings.
    mean = (first + second) / 2

    # Check the highest temperature threshold first.
    if mean >= 30:
        label = "hot"
    elif mean >= 20:
        label = "warm"
    else:
        label = "cool"

    # Pack the mean and its label into one tuple.
    return mean, label


# Unpack the two values in the order the function returned them.
temperature, category = report(18, 26)
print(temperature, category)
```

Expected output

```text
22.0 warm
```

<figure class="lesson-flow">
<figcaption>Follow <code>report(18, 26)</code></figcaption>
<ol>
<li><strong>Classify</strong><span>The mean is <code>22.0</code>, so the label is <code>"warm"</code>.</span></li>
<li><strong>Pack · line 14</strong><span>Return one tuple, <code>(22.0, "warm")</code>.</span></li>
<li><strong>Unpack · line 18</strong><span><code>temperature</code> gets <code>22.0</code>. <code>category</code> gets <code>"warm"</code>.</span></li>
</ol>
</figure>

`print(temperature, category)` displays `22.0 warm`. Add `print(report(18, 26))` to see the
whole tuple, `(22.0, 'warm')`. Both calls return the same pair. The first `print`
shows the values separately because the assignment already unpacked them.

**Test the boundary.** Change the unpacking line to
`temperature, category = report(28, 32)`. Run the cell and check the
label beside `30.0`. Then change only `if mean >= 30:` to `if mean > 30:`
and compare that label on the next run.

- `>=` accepts 30. The first branch gives `(30.0, "hot")`.
- `>` rejects 30. The `elif` gives `(30.0, "warm")`.

A test that checks only the mean misses this classification error.

[Python tutorial · Defining functions](https://docs.python.org/3.11/tutorial/controlflow.html#defining-functions)
· [Tuples and unpacking](https://docs.python.org/3.11/tutorial/datastructures.html#tuples-and-sequences)

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P2.3</strong></a> · Trace how a Boolean changes a rectangle’s orientation.</p>

## Troubleshooting

Start with one input whose answer you know. Use the
<a href="lesson01.html#breakpoints-and-variables">breakpoint technique from Lesson 1</a> to pause
before the first calculation, comparison or function call that could
explain the discrepancy. Inspect the values and their types.

| Symptom | Likely cause | How to check |
|---|---|---|
| `SyntaxError` on a condition | Missing colon or `=` used for equality | Check the final colon and use `==` to compare values. |
| `TypeError` before the function body runs | The arguments do not match the parameters. | Match each argument to the header. Look for missing, extra or repeated arguments. |
| `TypeError` during arithmetic | One operand is text. | Inspect both types. Check where each numeric input is converted. |
| A plausible but wrong mean | Division applies to only one term. | Hand-calculate the sum. Compare `a + b / 2` with `(a + b) / 2`. |
| Wrong label at a cutoff | A comparison excludes equality or a later branch overwrites the label. | Trace assignments just below, at and just above the cutoff. |
| `None` for some inputs | A path reaches the end without returning a value. | Step through a failing input. Which `return` executes? |

## Practice and preparation

**Ungraded practice.** In HW1, follow `practice/lesson02.md` and edit `practice/lesson02.py`.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW1 | Follow `lesson02.md` and complete `lesson02.py`. | Due before class at Lesson 4 |
| Check 1 | Review Lessons 1–3 using the provided Python quick reference. | Start of [Lesson 4](lesson04.ipynb) |

(l02-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-02">
<summary><strong>How do you turn through north?</strong><span>Optional · Ungraded · 3 min</span></summary>

An aircraft heading increases clockwise from north. Use whole degrees
from 0 through 359, with 0 for north. A right turn adds degrees and
a left turn subtracts them. From 359°, a 4° right turn takes you past north.

In Python, `angle % 360` gives the remainder after dividing by 360.
Use it to **wrap around** a circle.
With a positive divisor of 360, the remainder stays between 0 and 359
for any integer angle, even a negative one.

```{code-cell} python
def turn(heading, change):
    # Wrap the new heading into the range 0 through 359 degrees.
    return (heading + change) % 360

# Compare a right turn with a left turn across north.
print(turn(359, 4))
print(turn(2, -7))
```

Expected output in degrees

```text
3
355
```

Turning right from 359° takes one degree to reach north and three more
to reach 3°. Turning left from 2° takes two degrees to reach north and
five more to reach 355°. The second sum, −5, describes that same heading.
The floor-division rule gives the same answer. Writing −5 as
`(-1) * 360 + 355` puts the remainder in the required range. Think of a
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
