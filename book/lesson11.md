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

# Lesson 11 · Modules and software reuse

<div class="l01-plan">
<ol class="l01-blocks" role="list" aria-label="Course overview">
<li><span>Block 1</span> Programming foundations <small>Lessons 1–10</small></li>
<li aria-current="step"><span>Block 2</span> Software development <small>Lessons 11–19</small></li>
<li><span>Block 3</span> Programming with data <small>Lessons 20–29</small></li>
<li><span>Block 4</span> Analytical applications <small>Lessons 30–38</small></li>
<li><span>Block 5</span> Final project <small>Lessons 39–41</small></li>
</ol>
</div>

:::{admonition} Lesson objectives
:class: learning-objectives

1. Organize a Python program across multiple modules.
2. Import and use functions, classes, and constants from custom modules and the standard library.
3. Trace name resolution and diagnose common import errors.
4. Refactor a single-file program into a clearer modular structure.
5. Evaluate whether functionality should remain local or be moved into a reusable module.
:::

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Module** | An object that groups related names, often defined in one Python file | `import notices` loads `notices.py` so another file can use `notices.summary`. |
| **Standard library** | Modules that come with Python | `textwrap` provides tools for laying out text. |
| **Namespace** | A mapping from names to objects | Your script and `textwrap` can each have a name called `shorten`. |
| **Binding** | The association between a name and an object | `import textwrap` binds the name `textwrap` in your script. |
| **Alias** | Another name for an object | `import textwrap as tw` lets you write `tw.shorten`. |
| **Attribute** | A name you look up on an object | `shorten` is an attribute of the `textwrap` module. |
| **Interface** | What callers need to know to use a module | The name of a function, the arguments it accepts and what it returns. |
| **Refactoring** | Improving the structure of working code while preserving its observable behavior | Move a function to another file and keep the same results for its callers. |
| **Characterization test** | A check that records what existing code does for a particular input | A notice exactly 18 characters long passes through unchanged. |
| **Side effect** | An observable action beyond returning a value | Printing a notice when a caller imports your file. |
| **Constant** | A named value intended to stay the same while a program runs | `DEFAULT_WIDTH = 18` sets a width in characters. |
| **Class** | A type that defines how to create and use a particular kind of object | `TextWrapper` defines how to arrange text into lines. |
| **Instance** | One object of a particular class | `TextWrapper(width=8)` creates a wrapper that remembers its own width. |

### Import syntax and inspection

Recall {ref}`Lesson 1’s interpreter check <l01-troubleshoot-your-workspace>`.
After `import sys`, the name `sys` refers to a module and the dot in
`sys.version` looks up a value inside it. Now follow the name each
import puts in your script. Which name can you use to reach a function?

The first four rows show alternative imports. Try each in a fresh script
so a name from an earlier import cannot hide a mistake. The calls to
`dir` and `help` assume you used `import textwrap as tw`.

| Statement or expression | What becomes available |
|---|---|
| `import textwrap` | The module under its usual name. Call `textwrap.shorten(...)`. |
| `import textwrap as tw` | The module under `tw`. Call `tw.shorten(...)`. |
| `from textwrap import shorten` | The function under `shorten`. Call `shorten(...)`. |
| `from textwrap import shorten as fit` | The function under `fit`. Call `fit(...)`. |
| `dir(tw)` | A list of names to explore after importing the module as `tw`. |
| `help(tw.shorten)` | Documentation for the function, including its parameters. |
| `if __name__ == "__main__":` | Run the indented code when this file starts the program. Skip it when another file imports the module. |

A function is a value you can pass to another function. In
`help(tw.shorten)`, the dot finds the function and `help` inspects it.
Adding parentheses after `shorten` would run it first.

Try `help(tw.shorten)` after `import textwrap as tw` in a Python terminal.
The first two parameters are `text` and `width`. In the definition,
the two stars in `**kwargs` tell Python to collect extra keyword
arguments into a dictionary. The author chose `kwargs` as its name.
For example, passing `placeholder="..."` gives the function the entry
`{"placeholder": "..."}` in that dictionary. At the call site, use the
option’s name directly.

In `help(tw.shorten("Hi", width=10))`, Python passes the result,
`"Hi"`, to `help`. Now `help` searches for a topic named `Hi`.

(l11-review-imports)=
## Names created by imports

(l11-locate-the-operation-before-making-the-call)=
### Locate the operation before making the call

The two calculations below use the same three readings. Before running
the cell, predict the sum and the arithmetic mean. Use the prefix before
each dot to identify which module provides the function.

```{code-cell} python
import math
import statistics

values = [2, 4, 6]
print(math.fsum(values))
print(statistics.mean(values))
```

Expected output

```text
12.0
4
```

Lines 1–2 bind the two module names. Line 5 looks up `fsum` on `math`
and passes it the list. It returns a floating-point sum. Line 6 looks
up `mean` on `statistics`. For these integers, `statistics.mean` returns
the integer `4` because the mean is a whole number. The expression
`12 / 3` would return the float `4.0`. Change `6` to `7`. The sum becomes
`13.0` and the mean becomes approximately `4.33`.

In a fresh script with these imports, `mean(values)` raises `NameError`.
The name `statistics` is available in the script. The name `mean` belongs
to the module, so use `statistics.mean(values)` to reach it.

(l11-compare-qualified-and-direct-imports)=
### Compare qualified and direct imports

A signboard has room for 14 characters. The `textwrap` module can
shorten a notice to fit. A **qualified** call names the module, as in
`textwrap.shorten(...)`. A direct import lets
you call `shorten(...)` alone. Both forms use the same default mark for
omitted words, `" [...]"`. Allow six characters for it, including the space.

<div class="syntax-strip" role="group" aria-label="Import the textwrap module, find its shorten function, then pass text and a width."><code>import <span class="syntax-result">textwrap</span><br><span class="syntax-result">textwrap</span>.<span class="syntax-iterate">shorten</span>(<span class="syntax-select">label, width=14</span>)</code><div class="syntax-key"><span class="syntax-result">name in this file</span><span class="syntax-iterate">attribute in the module</span><span class="syntax-select">arguments for this call</span></div></div>

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Bind the module
:class-card: comparison-card

```python
import textwrap

label = "Early morning train"
print(textwrap.shorten(
    label, width=14
))
```

The prefix identifies the module that provides the function.
:::
:::{grid-item-card} Bind one function
:class-card: comparison-card

```python
from textwrap import shorten

label = "Early morning train"
print(shorten(label, width=14))
```

The caller can use `shorten` directly. This statement alone creates
no name `textwrap` in the caller.
:::
::::

Both programs print `Early [...]`. The words `Early morning` take 13
characters and the placeholder would bring the total to 19. The function
drops whole words until the result fits. At a width of 19, the original
message itself fits, so no placeholder is necessary.

[Python · Modules](https://docs.python.org/3.11/tutorial/modules.html)
· [Text wrapping and shortening](https://docs.python.org/3.11/library/textwrap.html)

### Keep two meanings separate with an alias

A building report uses `floor` for a location and needs the mathematical
floor operation for a measurement. An import alias gives the operation
its own name, leaving `floor` free for the location.

```{code-cell} python
from math import floor as round_down

floor = "upper"
print(floor, round_down(8.9))
```

Expected output

```text
upper 8
```

Line 1 binds the function to `round_down`. Line 3 binds `floor` to a
string. Change `8.9` to `-8.9`. The result is `-9` because the mathematical
floor is the largest integer no greater than the input. Dropping the
fraction would give `-8`, which is greater than `-8.9`.

If two modules export functions with the same name, two direct imports
under that name leave only the last binding available. Use module prefixes
when the source matters, or distinct aliases when the roles matter.

:::{admonition} Browser experiment A · Separate an attribute from a local name
:class: experiment

The `is` operator checks whether two names refer to the same object.
Predict both printed lines. Change only `limit` to `25` and rerun.
Then comment out line 5 and rerun. Watch which line of output changes.
:::

```{code-cell} python
import textwrap as tw
from textwrap import shorten

limit = 14
shorten = "local label"
print(shorten is tw.shorten)
print(tw.shorten("Early morning train", width=limit))
```

| After line | What `shorten` means in this cell | What `tw.shorten` means |
|---|---|---|
| 2 | The imported function | The same function |
| 5 | The string `"local label"` | The original function |
| 7 | Still the string | The function just called |

The first run prints `False` and `Early [...]`. Assigning a string to
`shorten` changes the local name. The function remains available through
`tw.shorten`. At width 25, the second line becomes `Early morning train`.
With line 5 commented out, both names still refer to the same function,
so the first line changes to `True`.

### Read the two names in a keyword argument

After `import textwrap as tw`, consider the call
`tw.shorten(message, width=limit)`. Python looks up `limit`
in the caller and passes its value to the parameter named `width`.
The two names can even be spelled the same way.

<div class="syntax-strip" role="group" aria-label="The keyword width names a parameter of shorten. The width on the right is a local variable whose value is 14.">
<code>width = 14<br>tw.shorten(message, <span class="syntax-iterate">width</span>=<span class="syntax-select">width</span>)</code>
<div class="syntax-key"><span class="syntax-iterate">Left · parameter of shorten</span><span class="syntax-select">Right · value from the caller</span></div>
</div>

For `message = "Early morning train"`, the call returns `"Early [...]"`.
Rename the local variable to `limit` and change the argument to
`width=limit`. The result stays the same. Change only the right side to
`limit + 5` and the entire 19-character message fits. The local value
of `limit` is still 14.

### Shorten a message or wrap it onto more lines

When a display has room for more lines, `tw.wrap` preserves the text of
each word by moving it to another line or splitting it. Compare the
results for the same message and width after `import textwrap as tw`.

| Call | Return value |
|---|---|
| `tw.shorten("Rail station", width=10)` | `'Rail [...]'` |
| `tw.wrap("Rail station", width=10)` | `['Rail', 'station']` |

Shortening drops `station` to fit a single line. Wrapping moves it to
a second line. By default, a word longer than the width can split
across lines. For example, `tw.wrap("station", width=4)` returns
`['stat', 'ion']`.

Accept the **HW3** Classroom50 invitation and open the repository in VS Code.
Keep PEX1 in its own repository.

<p class="l01-practice"><strong>Try P11.1</strong> · In <code>practice/lesson11.md</code>, wrap a notice and check what happens to a long word.</p>

## Reusing a rule across files

### Start with a working program

A signboard reserves 18 characters for a notice beside the location
label. When the notice is too long, the final `…` counts toward that
limit. Predict which words of `"West gate closed today"` will fit.

Save this original `signboard.py` in an empty folder in VS Code.
Live Code uses this same starting version for the first import check.

<!-- module: signboard.py -->

```{code-cell} python
from textwrap import shorten

def summary(message):
    return shorten(message, width=18, placeholder="…")


today = "West gate closed today"
for text in ["Open", today]:
    line = summary(text)
    print("Hall A ·", line)
```

Run `python signboard.py` in the terminal from that folder. Keep both
lines of output for comparison.

```text
Hall A · Open
Hall A · West gate closed…
```

`summary` returns a string. The loop adds the location and prints it.
`"Open"` fits as written. In the second notice, `"West gate closed"`
takes 16 characters. The single `…` brings the total to 17. Including
`" today"` would take the original message to 22 characters.

(l11-decide-what-belongs-in-a-module)=
### Decide what belongs in a module

An email digest now needs the same 18-character summaries. Copying
`summary` into the email program would leave two places to update
when the width changes. Moving the rule into a **module** gives both
programs a common source for that decision.

| Decision | Who should own it? | Reason |
|---|---|---|
| Choose a notice and label it | Each caller | The board displays a location. The digest uses a bullet. |
| Set the width and omission mark | A new file, `notices.py` | Both callers must follow the same rule. |
| Choose which whole words fit | `textwrap.shorten` | The standard library already provides this operation. |

A useful test for sharing code is to name the change that would
require coordinated edits. Both displays must adopt the same change
to the width. Changing the location label affects only the signboard.

## Refactoring with tests

In {ref}`Lesson 6 <l06-extract-one-reusable-function>`, you moved a repeated
calculation into a function. Now a
second program needs a function you already have. A **refactor** makes
the function easier to share while keeping the signboard’s output
the same. First establish what works. Then make one change at a time
so you can trace an unexpected result to the edit that caused it.

<div class="l04-map refactor-process" role="group" aria-label="Five steps for refactoring with a return path after a failed check">
<div class="refactor-steps">
<div><strong>1 · Identify the problem</strong><span>Two displays need the same rule for shortening notices.</span></div>
<div><strong>2 · Record the behavior</strong><span>Check four notices against the working program.</span></div>
<div><strong>3 · Make one small change</strong><span>Give the width a name. Save the file move for the next pass.</span></div>
<div><strong>4 · Rerun the same checks</strong><span>Compare the return values and both lines on the signboard.</span></div>
<div class="refactor-retry"><strong>If a check fails</strong><span>Undo the last edit. Check that the original still passes, then return to step 3 with a smaller change.</span></div>
<div><strong>5 · Review the design</strong><span>Once the checks pass, confirm that the change solves the problem. Repeat steps 3 and 4 for the next edit.</span></div>
</div>
</div>

[SWEBook §15.3 · Refactoring Under Green Tests](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#153-refactoring-under-green-tests)
calls passing tests *green*. If a test already fails before an edit,
investigate it first. Otherwise you cannot tell whether your change
caused the failure.

### Four common refactorings

The names in [Martin Fowler’s refactoring catalog](https://refactoring.com/catalog/)
describe small changes you can explain and check individually.

| Pattern | When to use it | Example |
|---|---|---|
| **Rename Variable** | A name hides what a value represents. | Rename a local `s` to `notice` wherever it is used. |
| **Extract Function** | Several statements perform a job you can name. | Move the repeated duration calculation from Lesson 6 into a helper. |
| **Replace Magic Literal** | A value in the code has an unexplained meaning. | Give the number `18` the name `DEFAULT_WIDTH`. |
| **Move Function** | Another module is a better home for a rule. | Put `summary` in `notices.py` so either display can use it. |

(l11-record-behavior-at-the-boundary)=
### Record behavior at the boundary

Recall {ref}`Lesson 9 on choosing test cases <l09-choose-cases-that-distinguish-behaviors>`.
Which two message lengths would reveal a one-character error in the limit?

The signboard already handles `"Open"` and `"West gate closed today"`.
Run the original program with `"Gate closes at six"` and
`"Gate closes at noon"` in the loop’s list instead. The first notice
fits exactly. The second exceeds the limit by one character. Record the
strings returned by `summary` separately from the location the loop adds.

| Input | Characters | Return value at width 18 |
|---|---:|---|
| `"Open"` | 4 | `"Open"` |
| `"Gate closes at six"` | 18 | `"Gate closes at six"` |
| `"Gate closes at noon"` | 19 | `"Gate closes at…"` |
| `"West gate closed today"` | 22 | `"West gate closed…"` |

Restore the original loop. Save these **characterization tests** in
`check_notices.py` beside `signboard.py`. As in
{ref}`Lesson 9 on passing a function <l09-passing-a-function-and-calling-it>`,
`check_summary(summary)` passes the function itself. Each assertion
calls that function through the parameter `summarize`.

When Python first imports a file, it runs the **top-level statements**.
In `signboard.py`, the `def` statement defines `summary` and the loop
below it runs immediately. Even `from signboard import summary` runs
that loop. The import names just one function for the checking script
to use, but Python still loads the whole module.

In {ref}`Live Code <browser-live>`, run the checks directly. Predict
what the original `signboard.py` will print on the first import.

```{code-cell} python
from signboard import summary


def check_summary(summarize):
    assert summarize("Open") == "Open"
    assert summarize("Gate closes at six") == "Gate closes at six"
    assert summarize("Gate closes at noon") == "Gate closes at…"
    assert summarize("West gate closed today") == "West gate closed…"


check_summary(summary)
print("Four checks passed")
```

Run `python check_notices.py`. Importing `signboard` runs its top-level
loop, so the two `Hall A` lines appear first. The final line,
`Four checks passed`, appears only if every assertion succeeds.
Run the cell again in the same browser session. Python reuses the
imported module, so only the last line repeats. A new terminal run
starts a new interpreter and prints all three lines again.

**Why keep the two middle cases?** Temporarily change `width=18` to
`width=17` in `signboard.py`. The two original notices still look
right, but the 18-character notice now loses `six`. At `width=19`,
the 19-character notice keeps `noon`. Each mistake fails a different
assertion. Restore 18 and rerun the checks before continuing.

[SWEBook §15.2 · Characterization Tests](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#152-characterization-tests)
explains why recording what a program does is useful even when the
requirements are incomplete. An observed result can still be wrong.
If you discover a defect, handle the repair as a separate change.

### Give the width a name

Start with **Replace Magic Literal**. In `signboard.py`, add
`DEFAULT_WIDTH = 18` below the import. Change only the width argument
in `summary` to `width=DEFAULT_WIDTH`. The uppercase name marks a
constant by convention. Python still allows reassignment.

```python
DEFAULT_WIDTH = 18


def summary(message):
    return shorten(message, width=DEFAULT_WIDTH, placeholder="…")
```

Run `python check_notices.py` again. The two signboard lines and the
four checks should be unchanged. You can now move the function knowing
that the first edit preserved these results.

### Refactor without changing the results

The next change is **Move Function**. Create `notices.py` beside
`signboard.py`. Move the import, constant and function together because
`summary` uses both `shorten` and `DEFAULT_WIDTH`. Keep the loop in
`signboard.py`. The two files should now look like this.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} notices.py · Shared rule
:class-card: comparison-card

<!-- module: notices.py -->

```python
from textwrap import shorten

DEFAULT_WIDTH = 18


def summary(message):
    return shorten(
        message,
        width=DEFAULT_WIDTH,
        placeholder="…"
    )
```
:::
:::{grid-item-card} signboard.py · Caller
:class-card: comparison-card

```python
import notices

today = "West gate closed today"
for text in ["Open", today]:
    line = notices.summary(text)
    print("Hall A ·", line)
```

`import notices` uses the filename without `.py`. The prefix in
`notices.summary(text)` tells Python where to find the function.
:::
::::

In `check_notices.py`, change just the import and the call. Keep all
four assertions exactly as written.

| In `check_notices.py` | Before the move | After the move |
|---|---|---|
| Import | `from signboard import summary` | `import notices` |
| Call | `check_summary(summary)` | `check_summary(notices.summary)` |

Run `python check_notices.py`. Now it prints only `Four checks passed`.
Importing `notices` loads a function and a constant. The display loop
belongs to `signboard.py`, so run `python signboard.py` to check the
location, spaces and omission mark too.

| Input | Original program | After the split |
|---|---|---|
| `"Open"` | `Hall A · Open` | `Hall A · Open` |
| `"West gate closed today"` | `Hall A · West gate closed…` | `Hall A · West gate closed…` |

**Review the design.** The four assertions check the results for those
inputs. Inspect the files as well. There should be one definition of
`summary`, and the signboard should call it through `notices`. Leaving
a copy in each file could pass every output check today and still
require two edits when the rule changes.

### Which file supplies the width?

On the second pass through the loop, `text` holds `"West gate closed today"`.
The call `notices.summary(text)` gives the function one argument. Inside
`summary`, the parameter `message` refers to that same string.

The width comes from a different lookup. Each file has its own
**namespace**. Python looks up `DEFAULT_WIDTH` in `notices.py` because that is where `summary`
was defined.

Compare two edits. One adds `DEFAULT_WIDTH = 22` below the import in
`signboard.py`. The other changes the existing assignment in `notices.py`.
Each option starts from the original two files.

<div class="l04-map namespace-demo" data-width-demo role="group" aria-label="Compare the caller and module namespaces for the long notice">
<div class="l04-controls" hidden>
<div><button type="button" aria-pressed="true">Original files</button><button type="button" aria-pressed="false">Set 22 in signboard.py</button><button type="button" aria-pressed="false">Set 22 in notices.py</button></div>
</div>
<div class="pass-pair">
<div><strong>signboard.py · Caller</strong><code>notices.summary(text)</code><span>Width in the caller</span><code data-caller-width>No DEFAULT_WIDTH defined</code></div>
<div><strong>notices.py · Module</strong><code>width=DEFAULT_WIDTH</code><span>Width used by summary</span><code data-used-width>DEFAULT_WIDTH = 18</code></div>
</div>
<div role="status" aria-atomic="true"><div class="l04-operation"><strong>Output</strong><code>Hall A · West gate closed…</code></div><p>With 18 characters available, the last word does not fit.</p></div>
</div>

Setting the caller’s width to 22 leaves `notices.DEFAULT_WIDTH` at 18.
Changing the value in `notices.py` makes `summary` return all 22
characters. Every caller then gets the wider setting.

(swe-l11)=
### Change a shared rule in one place

Use the refactored program with `DEFAULT_WIDTH = 18` in `notices.py`.
Add `digest.py` in the same folder. Its entire job here
is to print a bullet and one summary. Run this caller in Live Code
to import the `notices.py` shown above. For VS Code, keep both files
together in your scratch folder.

```{code-cell} python
import notices

text = "West gate closed today"
print("*", notices.summary(text))
```

Both callers now import `notices`. Only `notices` needs to import
`shorten` from `textwrap`.

```text
signboard.py  ──┐
                ├──▶ notices.py ──▶ textwrap
digest.py     ──┘
```

Run `python signboard.py` and `python digest.py`. Then suppose the
displays need a mark that works without the ellipsis character. In
`notices.py`, change only `placeholder="…"` to `placeholder=" [...]"`.
Predict which words still fit, then rerun both commands.

| Caller | Original mark | New mark |
|---|---|---|
| Signboard, long notice | `Hall A · West gate closed…` | `Hall A · West gate [...]` |
| Email digest | `* West gate closed…` | `* West gate [...]` |

The new mark takes six characters, including the leading space. That
leaves 12 for the words. `West gate` fits, but `West gate closed` needs
16. The short notice still prints as `Hall A · Open`.

**Check the meaning as well as the length.** Both displays just lost
the word `closed`. If the status is essential, the 17-character notice
`"Closed: West gate"` fits without losing any words.

This is **information hiding**. Both callers depend on the same
interface, `summary(message)`, which returns a string that fits.
The width, omission mark and choice of library stay inside `notices.py`.
Changing the email bullet requires editing only `digest.py`.

[SWEBook §6.2.1 · Modularity](https://www.swebook.org/chapters/06-design-and-architecture/index.html#621-the-modularity-principle)
explains how to group code around a decision that may change.

### Separate a refactor from a change in behavior

| Edit | Refactoring? | Evidence |
|---|---|---|
| Rename a local variable and update its uses | Yes | Callers pass the same inputs and receive the same results. |
| Replace `18` with `DEFAULT_WIDTH` set to 18 | Yes | Both boundary cases still pass. |
| Move `summary` and update its callers | Yes | The signboard still prints both original lines. |
| Increase the shared width to 22 | No | The signboard now includes `today`. |
| Replace `…` with ` [...]` | No | Both displays drop `closed`. |

Run `python check_notices.py` with the new mark. The assertion for
`"Gate closes at noon"` fails first. The old test expects
`"Gate closes at…"`, but the new mark leaves space for only
`"Gate closes [...]"`. During a refactor, investigate that difference
before proceeding. For a new requirement, confirm the intended display
with the person who requested it before changing the expected results.
Restore `placeholder="…"` and rerun the four checks to finish the exercise.

## Importing a class and a constant

(l11-count-in-one-order-and-report-in-another)=
### Count in one order and report in another

A report needs the digits in `"9A29"` and their counts, in ascending
digit order. The first character is `9`, but the first row of the report
should describe `2`. Counting and choosing the display order are
separate operations.

The `Counter` class creates a specialized dictionary that counts how
often each distinct item occurs in an iterable. Each item becomes a
key, so it must be hashable. Its count becomes the value.

For example, `Counter("9A29")` counts the characters in a string.
The resulting keys and values are `{"9": 2, "A": 1, "2": 1}`.

The `string` module provides the constant `digits`, the string
`"0123456789"`. Iterating over `digits` gives the report its order.

```{code-cell} python
from collections import Counter
from string import digits

counts = Counter("9A29")
for char in digits:
    if char in counts:
        print(char, counts[char])
```

Expected output

```text
2 1
9 2
```

Line 4 counts every character, including `"A"`. Line 5 visits `"0"`,
`"1"`, then `"2"`, the first digit with a count. The loop never visits
`"A"` because `digits` contains only digits.

A `Counter` has a useful rule for a missing key. Reading `counts["0"]`
returns `0` without adding a key, so `"0" in counts` is still `False`.
An ordinary dictionary would raise `KeyError` for the same lookup.
Replace `"9A29"` with
`"R2D2"`. Only one digit occurs, twice, so the loop prints `2 2`.

[Python · Counter](https://docs.python.org/3.11/library/collections.html#collections.Counter)

(l11-reuse-settings-for-multiple-calls)=
### Reuse settings for multiple calls

Use a function when a single call has all the information it needs.
If a program repeatedly lays out different notices on the same two
screens, it can keep one configured `TextWrapper` object for each screen.
Each call to `TextWrapper(...)` creates a separate **instance**.
Each instance remembers its own width between calls.

Read `narrow.wrap(message)` in two steps. The dot finds a **method**
on the wrapper named `narrow`. Calling that method uses the width
stored on that particular wrapper. `wrap` returns a list of lines.
`fill` joins the lines into one string with newline characters.

:::{admonition} Browser experiment B · Two layouts, one library
:class: experiment

Predict the number of lines in each layout. Insert `narrow.width = 16`
just before the first `print` and run again. Compare the two layouts.
:::

```{code-cell} python
from textwrap import TextWrapper

narrow = TextWrapper(width=8)
wide = TextWrapper(width=16)
message = "West gate closed today"
print(narrow.wrap(message))
print(wide.wrap(message))
print(narrow.fill(message))
```

The first two lists show the line breaks chosen for each width.
Printing the string from `narrow.fill(message)` displays four lines.

```text
['West', 'gate', 'closed', 'today']
['West gate closed', 'today']
West
gate
closed
today
```

Changing `narrow.width` affects only `narrow`. Both calls to `wrap` now
produce the same two lines because `wide` already had width 16.
The call to `fill` now returns `"West gate closed\ntoday"`.
A caller that needs to group lines into pages can use the list directly.
A caller that wants a block of text can print the string.

Suppose notices A, B and C take 4, 2 and 2 lines in that order.
Which notice uses the fewest lines? A tie goes to the earlier notice.
In {ref}`Lesson 5’s athletic event <l05-current-and-best-values>`, the highest score won. Here the
fewest lines win. The comparison changes, but the tie rule stays the
same. B replaces A when the length drops to 2. C ties B, so B keeps
its place. Could a test that checks only the length detect a different
winner?

For the next task, read `list[list[str]]` from the outside in, as in
{ref}`Lesson 4 on nested type hints <l04-reading-nested-type-hints>`. The outer list holds pages.
Each page is a list of lines. Each line is a string. In {ref}`Lesson 9 on complete windows <l09-complete-windows>`,
a short final slice could be unusable. Here a partially filled page
still belongs on the screen. How many pages do five lines need
when the screen holds two lines?

<p class="l01-practice"><strong>Try P11.2</strong> · In <code>practice/lesson11.md</code>, group wrapped lines into pages.</p>

## Running a file and importing it

(l11-top-level-statements-and-the-main-guard)=
### Top-level statements and the main guard

When Python first imports a module, it executes its top-level statements.
In `notices.py` that includes importing `shorten`, assigning the width
and defining `summary`. Executing a `def` creates a function. The body
of that function waits for a call.

A top-level `print`, `input` or file write also runs during import.
If a checker imports the module to call just one function, an unexpected
prompt can stop it before it reaches that call. Keep a standalone
demonstration behind a **main guard**.

Python supplies a special variable called `__name__` in each module.
Read it as “dunder name,” with a double underscore on each side.
When you run `python notices.py`, its value is `"__main__"`.
When another file imports `notices`, its value is `"notices"`.
The guard uses that difference to decide whether to run the demonstration.

Append these lines after the definitions in `notices.py`.

```python
if __name__ == "__main__":
    print(summary("Closed: West gate"))
```

Run these commands at the **terminal prompt** in the folder containing
`notices.py`. With `python -c`, Python starts a fresh interpreter,
runs the quoted Python statement and exits. This lets you test an import
without creating another script.

| Terminal command | `__name__` in `notices.py` | What appears |
|---|---|---|
| `python notices.py` | `"__main__"` | The guard passes. The demonstration prints `Closed: West gate`. |
| `python -c "import notices"` | `"notices"` | No output. The function is available, but the demonstration is skipped. |
| `python signboard.py` | `"notices"` | Only the two `Hall A` lines from the caller appear. |

A second import by the same name in the same process normally reuses
the loaded module. If you edit a module while a Python interpreter is
open, restart it before testing the change.

In HW3, `from practice.lesson11 import preview` finds the function in
`practice/lesson11.py`. The dot separates the folder name from the
module name. From the HW3 root, `from lesson11 import preview` would
look in the graded file `lesson11.py`, which has no `preview` function.

<p class="l01-practice"><strong>Try P11.3</strong> · In <code>practice/lesson11.md</code>, check the working preview, refactor it to reuse the page layout rule, then try it from a second file.</p>

[Python · The main guard](https://docs.python.org/3.11/library/__main__.html)

## Troubleshooting imports

### Find the first lookup that fails

For `notices.summary("Hi")`, Python first finds the name `notices`,
then looks up its `summary` attribute, then calls the function. A direct
import such as `from notices import summary` looks for that attribute
during the import. This changes where a spelling error appears.

:::{admonition} Browser experiment C · One misspelling, two errors
:class: experiment

The function in `textwrap` is named `shorten`. Both attempts below use
`short`. Predict which statement fails in each attempt. Then replace
`short` with `shorten` in both places and run the cell again.
:::

```{code-cell} python
import textwrap

try:
    print(textwrap.short("Open", width=10))
except AttributeError:
    print("AttributeError at the attribute lookup")

try:
    from textwrap import short as fit
    print(fit("Open", width=10))
except ImportError:
    print("ImportError at the direct import")
```

```text
AttributeError at the attribute lookup
ImportError at the direct import
```

The module loads on line 1. Line 4 fails when Python looks for `short`
on that module. The first handler lets the second attempt run. Line 9
fails during the direct import, before Python can bind `fit` or run
line 10. With the spelling corrected, both calls print `Open`.

### Match the exception to the cause

Try each row in a fresh script beside `notices.py`. Run the setup first,
then the failing statement. An import from a previous experiment could
otherwise hide a missing name.

| Setup | Failing statement | Diagnosis and fix |
|---|---|---|
| None | `import notcies` | **ModuleNotFoundError**. Correct the spelling to `notices` and check that the files are in the same folder. |
| None | `from notices import preview` | **ImportError**. The module exists but defines `summary`. Import that name. |
| `import notices` | `notices.preview("Hi")` | **AttributeError**. Inspect `dir(notices)` and use `notices.summary("Hi")`. |
| `from notices import summary` | `notices.summary("Hi")` | **NameError**. Only `summary` was bound. Call `summary("Hi")` directly. |
| `summary = "Hi"` | `summary("Open")` | **TypeError**. `type(summary)` shows a string. Choose another name for the string and import the function. |

### Check which file Python loaded

Python usually searches a script’s own folder before the standard
library directories. A local file called `textwrap.py` can hide the
standard module. For a module loaded from a file, `__file__` gives
its path. Run these lines in the Python interpreter from your script’s
folder.

```python
import textwrap
print(textwrap.__file__)
```

A path inside your project means Python found a local copy. Rename that
file, restart the interpreter and repeat. The path should point to the Python
installation’s `textwrap.py`.

**Unexpected output during import.** Run `python -c "import signboard"`.
The guard in `notices.py` keeps its own demonstration quiet, but the
loop in `signboard.py` still prints both lines. Move the assignment to
`today` and the loop under a main guard in `signboard.py`. Now importing
it is quiet and `python signboard.py` still displays both lines.

## Assignments and submission

| Work in HW3 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson11.md` and `practice/lesson11.py` | `python check.py --practice 11` |
| Homework | `lesson11.md`, `map_tools.py` and `lesson11.py` | `python check.py --lesson 11` |

**Connect this to PEX1.** Compare a call through `api` in
`test_student.py` with a call through an imported module. In both
cases the name before the dot tells you where to look for the
function. In PEX1, the checker supplies `api` to your test.

**HW3 covers Lessons 11–13 and is due before class at Lesson 14.**

**Next lesson** · [Objects and classes](lesson12.ipynb). For the **PEX1
checkpoint**, be ready to demonstrate count validation and show one accepted
record and one rejected record. Bring one completed test pair. You should
be able to show which condition changed and what you checked in both calls.
