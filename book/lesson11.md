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
| **Module** | An object that groups related names, often defined in one Python file | After `import math`, the call `math.sqrt(25)` finds the square root function in the `math` module and returns `5.0`. |
| **Standard library** | Modules that come with Python | You can run `import statistics` and use `statistics.mean([2, 6])` to get `4` without installing a package. |
| **Namespace** | A mapping from names to objects | After `import math`, you can set `pi = 3` in your script. The separate name `math.pi` still holds about `3.14159`. |
| **Binding** | The association between a name and an object | After `import textwrap`, the name `textwrap` in your script refers to the imported module. |
| **Alias** | Another name for an object | With `import statistics as stats`, `stats.mean([3, 7])` returns `5`. Python binds the shorter name `stats` in your script. |
| **Attribute** | A name you look up on an object | After `import sys`, the dot in `sys.executable` looks up the path to the running Python interpreter. |
| **Interface** | What callers need to know to use a module | After `import math`, `math.ceil(2.1)` returns `3`. A caller can use this rounding rule without knowing the algorithm. |
| **Refactoring** | Improving the structure of working code while preserving its observable behavior | Move two copies of a distance conversion into one helper. Both reports must still show 2 km as 2,000 m. |
| **Characterization test** | A check that records what existing code does for a particular input | Before editing a formatter, record that it turns three spaces between “Gate” and “open” into one. A test can catch a change in that spacing. |
| **Side effect** | An observable action beyond returning a value | If your file `status.py` contains `print("Ready")` outside any function, Python prints `Ready` the first time you import `status` in a fresh session. |
| **Constant** | A named value intended to stay the same while a program runs | `SECONDS_PER_MINUTE = 60` names a conversion factor. Capitals tell readers to leave it unchanged. Python still allows reassignment. |
| **Class** | A type that defines how to create and use a particular kind of object | Python’s `list` class gives every list methods such as `append`. You can add an item to a list of names or a list of numbers. |
| **Instance** | One object of a particular class | Each call to `list()` creates a new empty list. Adding a name to one list leaves a second list empty. |

### Import syntax and inspection

Recall {ref}`Lesson 1’s interpreter check <l01-troubleshoot-your-workspace>`.
After `import sys`, the name `sys` refers to a module and the dot in
`sys.version` looks up the version text on that module. The same dot
can find a function. Whether you need the dot depends on how you import
that function.

| Statement or expression | What becomes available |
|---|---|
| `import math` | Use the module name to call its functions. `math.sqrt(9)` returns `3.0`. |
| `import math as m` | Use the shorter module name. `m.sqrt(9)` returns `3.0`. |
| `from math import sqrt` | Call the imported function directly. `sqrt(9)` returns `3.0`. |
| `from math import sqrt as root` | Call the function by the name you chose. `root(9)` returns `3.0`. |
| `dir(tw)` | After `import textwrap as tw`, this returns a list of names on the module, including `"shorten"`. |
| `help(tw.shorten)` | After `import textwrap as tw`, this displays the function’s documentation and parameters and returns `None`. |
| `if __name__ == "__main__":` | At the top level of `demo.py`, Python runs the indented block for `python demo.py` and skips it for `import demo`. Python sets `__name__` for you. |

**Try `import textwrap as tw` in a Python terminal.** The function
`tw.shorten` fits text into a given width. With a limit of 10 characters,
`"Hi"` already fits. What will `help` receive if you pass the function
itself? What if you call it first?

| Expression | What reaches `help`? | What does `help` inspect? |
|---|---|---|
| `help(tw.shorten)` | After `import textwrap as tw`, the dot finds the function itself. | Python displays the function’s documentation. |
| `help(tw.shorten("Hi", width=10))` | After `import textwrap as tw`, Python calls `shorten` first and passes the result `"Hi"`. | Python looks for a topic named `Hi` and reports that it has no documentation for that topic. |

**Run `help(tw.shorten)`.** The first two parameters are `text` and
`width`. The two stars in `**kwargs` collect extra keyword arguments
into a dictionary. The author chose the name `kwargs`. At the call site,
use the option’s name directly. For example, `placeholder="..."` adds
`{"placeholder": "..."}` to that dictionary.

(l11-review-imports)=
## Names created by imports

(l11-locate-the-operation-before-making-the-call)=
### Locate the operation before making the call

Use `module.function(arguments)` when the module name helps explain
where a calculation comes from. For integer totals, the built-in
`sum(values)` needs no import. Here we compare two module functions.
`math.fsum(values)` computes a floating-point sum and
`statistics.mean(values)` computes the arithmetic average.
Predict both results for the readings 2, 4 and 6.

```{code-cell} python
# Use a different module for each calculation.
import math
import statistics

values = [2, 4, 6]

# Compare the sum and mean of the same readings.
print(math.fsum(values))
print(statistics.mean(values))
```

Expected output

```text
12.0
4
```

The two imports give you the names `math` and `statistics`. **Change `6` to `7`**
and predict which output increases by one. The new sum is 13, so the new
mean is `13 / 3`. Only a third of the increase shows up in the mean.

| Call | Original | After the edit |
|---|---|---|
| `math.fsum(values)` | `12.0` | `13.0` |
| `statistics.mean(values)` | `4` | About `4.33` |

**Why does only the original sum show a decimal point?** For integer inputs,
`mean` returns an integer if the average is a whole number.
Calculating `12 / 3` directly would instead give the float `4.0`.

In a fresh script with these imports, `mean(values)` raises `NameError`.
The name `statistics` is available in the script. The name `mean` belongs
to the module, so use `statistics.mean(values)` to reach it.

(l11-compare-qualified-and-direct-imports)=
### Compare qualified and direct imports

A small signboard has room for 14 characters. The `textwrap` module can
shorten a notice to fit. A **qualified** call names the module, as in
`textwrap.shorten(...)`. A direct import lets
you call `shorten(...)` alone. Both forms use the same default mark for
omitted words, `" [...]"`. Allow six characters for it, including the space.

<div class="syntax-strip" role="group" aria-label="Import the textwrap module, find its shorten function, then pass text and a width."><code>import <span class="syntax-result">textwrap</span><br><span class="syntax-result">textwrap</span>.<span class="syntax-iterate">shorten</span>(<span class="syntax-select">label, width=14</span>)</code><div class="syntax-key"><span class="syntax-result">name in this file</span><span class="syntax-iterate">attribute in the module</span><span class="syntax-select">arguments for this call</span></div></div>

| Import | Name available to the caller | Call |
|---|---|---|
| `import textwrap` | The module `textwrap` | `textwrap.shorten(label, width=14)` |
| `from textwrap import shorten` | The function `shorten` | `shorten(label, width=14)` |

Try both calls on the same sign. Change `width` to `19` and predict
whether either call will still need an omission mark.

```{code-cell} python
import textwrap
from textwrap import shorten

label = "Early morning train"
width = 14

# The first call names the module. The second uses the function directly.
print(textwrap.shorten(label, width=width))
print(shorten(label, width=width))
```

Expected output

```text
Early [...]
Early [...]
```

The direct import alone binds only `shorten`. Changing the import changes how you
reach the function. Once Python finds it, both calls pass the same text
and width. The words `Early morning` take 13
characters and the placeholder would bring the total to 19. The function
drops whole words until the result fits. At a width of 19, the original
message itself fits, so no placeholder is necessary.

[Python · Modules](https://docs.python.org/3.11/tutorial/modules.html)
· [Text wrapping and shortening](https://docs.python.org/3.11/library/textwrap.html)

### Keep two meanings separate with an alias

A building report lists the floor of each room and how many full meters
of shelving it holds. An 8.9-meter wall has room for eight one-meter
sections. Use `floor` for the location and give the mathematical function
an alias, `round_down`.

```{code-cell} python
# Save the rounding function under a different name.
from math import floor as round_down

# Keep the word floor free for the building level.
floor = "upper"

print(floor, round_down(8.9))
```

Expected output

```text
upper 8
```

The alias `round_down` names the function. The assignment
`floor = "upper"` names the location. With `from math import floor`
instead, the assignment would replace the function with a string. Calling `floor(8.9)`
would then raise `TypeError`.

**Try a negative number.** For `8.9`, both `int` and `round_down` give
`8`. Add `print(int(-8.9), round_down(-8.9))` to the cell. Which operation
rounds toward zero?

| Operation | Result | Why |
|---|---:|---|
| `int(-8.9)` drops the fraction toward zero | `-8` | This is greater than `-8.9`. |
| `round_down(-8.9)` takes the floor | `-9` | The largest integer no greater than `-8.9` is `-9`. |

**Two imports, one name.** If both modules export a function under the
same name, the last direct import wins. Use module prefixes when the
source matters, or distinct aliases when the roles matter.

:::{admonition} Browser experiment A · Separate an attribute from a local name
:class: experiment

The `is` operator checks whether two names refer to the same object.
Predict both printed lines. Change only `limit` to `25` and rerun.
Then comment out `shorten = "local label"` and rerun. Watch which line of output changes.
:::

```{code-cell} python
# Import the module and one of its functions separately.
import textwrap as tw
from textwrap import shorten

limit = 14
# Give the local name shorten a new value.
shorten = "local label"

# Compare the two names before calling the function.
print(shorten is tw.shorten)
print(tw.shorten("Early morning train", width=limit))
```

Expected output

```text
False
Early [...]
```

| Just after | What `shorten` means in this cell | What `tw.shorten` means |
|---|---|---|
| `from textwrap import shorten` | The imported function | The same function |
| `shorten = "local label"` | The string `"local label"` | The original function |
| The call to `tw.shorten(...)` | Still the string | The function just called |

Assigning a string to
`shorten` changes the local name. The function remains available through
`tw.shorten`. At width 25, the second line becomes `Early morning train`.
With the assignment commented out, both names still refer to the same function,
so the first line changes to `True`.

### Read the two names in a keyword argument

After `import textwrap as tw`, set `message = "Early morning train"`
and `limit = 14`. Consider the call `tw.shorten(message, width=limit)`.
Python looks up `limit` in the caller and passes its value to the parameter named `width`.
The two names can even be spelled the same way.

<div class="syntax-strip" role="group" aria-label="The keyword width names a parameter of shorten. The width on the right is a local variable whose value is 14.">
<code>width = 14<br>tw.shorten(message, <span class="syntax-iterate">width</span>=<span class="syntax-select">width</span>)</code>
<div class="syntax-key"><span class="syntax-iterate">Left · parameter of shorten</span><span class="syntax-select">Right · value from the caller</span></div>
</div>

With the same message, the call returns `"Early [...]"`.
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

(start-with-a-working-program)=
### Record the original behavior before refactoring

A larger signboard has a separate space for the location, `Hall A`, and
room for 18 characters of notice text. The board uses just one character,
`…`, to mark omitted words. How much of `"West gate closed today"` can a
passenger read?

Save this original `signboard.py` in an empty folder in VS Code.
Live Code uses this same starting version for the first import check.

<!-- module: signboard.py -->

```{code-cell} python
from textwrap import shorten


def summary(message):
    # Fit the message into one line, including the ellipsis.
    return shorten(message, width=18, placeholder="…")


today = "West gate closed today"

# Try a short notice and one that exceeds the width.
for text in ["Open", today]:
    line = summary(text)
    print("Hall A ·", line)
```

Expected output

```text
Hall A · Open
Hall A · West gate closed…
```

Run `python signboard.py` in the terminal from that folder. Keep both
lines of output for comparison.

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
calculation into a function. Now the email digest needs to use `summary`
without printing the signboard’s `Hall A` lines. The **refactor** should
let you share that function and keep the signboard working. Record what
the signboard prints today. After each edit, compare both lines with
that record so you can tell which edit caused any difference.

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

**Set up the checks in VS Code.** In `signboard.py`, use `["Open", today]`
as the loop’s input so you can compare the two original display lines.
Save these **characterization tests** in `check_notices.py` beside `signboard.py`.

- **On the first import**, Python runs the file’s **top-level statements**.
  Even `from signboard import summary` loads the whole module. The
  `def` defines `summary` and the loop below it runs immediately.
- **On the call**, `check_summary(summary)` passes the function itself,
  as in {ref}`Lesson 9 on passing a function <l09-passing-a-function-and-calling-it>`.
  Inside `check_summary`, the name `summarize` now refers to `summary`.
  For example, `summarize("Open")` runs the original `summary` function.

In {ref}`Live Code <browser-live>`, the cell imports its own copy of the
original `signboard.py`. Predict what that file will print on the first
import, then run the cell.

```{code-cell} python
from signboard import summary


def check_summary(summarize):
    # Check a short message and one that just fits.
    assert summarize("Open") == "Open"
    assert summarize("Gate closes at six") == "Gate closes at six"

    # Check the first length over the limit and a longer message.
    assert summarize("Gate closes at noon") == "Gate closes at…"
    assert summarize("West gate closed today") == "West gate closed…"


# Pass the function itself so the checks can call it.
check_summary(summary)
print("Four checks passed")
```

Expected output on the first import

```text
Hall A · Open
Hall A · West gate closed…
Four checks passed
```

<figure class="lesson-flow">
<figcaption>First run of <code>python check_notices.py</code></figcaption>
<ol>
<li><strong>Import <code>signboard</code></strong><span>The top-level loop prints two <code>Hall A</code> lines.</span></li>
<li><strong>Check <code>summary</code></strong><span>Each assertion calls the imported function with one message.</span></li>
<li><strong>Report success</strong><span>Only after all four assertions pass do you see <code>Four checks passed</code>.</span></li>
</ol>
</figure>

**Run the same cell again in Live Code.** Only the last line repeats. The same browser
session reuses the imported module. Each new terminal run starts a
fresh interpreter and prints all three lines.

**Why keep the two middle cases?** Change `width=18` in `signboard.py`
and rerun the checks from the terminal for each width.

| Width | What the original notices hide |
|---|---|
| `17` | Both original notices still look right. The 18-character notice loses `six`. |
| `19` | The 19-character notice now keeps `noon`. A different assertion fails. |

Set `width=18` again in `signboard.py`. Run `python check_notices.py`
to confirm that all four checks pass before you refactor.

[SWEBook §15.2 · Characterization Tests](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#152-characterization-tests)
explains why recording what a program does is useful even when the
requirements are incomplete. An observed result can still be wrong.
If you discover a defect, handle the repair as a separate change.

(give-the-width-a-name)=
### Replace a literal with a named constant

Start with **Replace Magic Literal**. In `signboard.py`, add
`DEFAULT_WIDTH = 18` below the import. Change only the width argument
in `summary` to `width=DEFAULT_WIDTH`. The uppercase name marks a
constant by convention. Python still allows reassignment.

The final `print` below tries the rule on a single notice. In `signboard.py`,
keep the existing display loop and omit this extra `print`.

```{code-cell} python
from textwrap import shorten

# Give the character limit a name shared by all callers.
DEFAULT_WIDTH = 18


def summary(message):
    # Read the current limit each time the function runs.
    return shorten(message, width=DEFAULT_WIDTH, placeholder="…")


print(summary("West gate closed today"))
```

The cell prints `West gate closed…`. In VS Code, run `python check_notices.py`
again. Expect the same two signboard lines and four passing checks. You can now move the function knowing
that the first edit preserved these results.

### Refactor without changing the results

The next change is **Move Function**. In VS Code, create `notices.py` beside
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

# Share one width limit.
DEFAULT_WIDTH = 18


def summary(message):
    # Leave labels to the caller.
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

# Format each notice for display.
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

(which-file-supplies-the-width)=
### Look up global names in the defining module

On the second pass through the loop, `text` holds `"West gate closed today"`.
The call `notices.summary(text)` gives the function one argument. Inside
`summary`, the parameter `message` refers to that same string.

Where does Python get the width if the caller supplies only a message?
Each module keeps its own names in a **namespace**. Since `summary`
was defined in `notices.py`, Python looks there for `DEFAULT_WIDTH`.
A variable with the same spelling in `signboard.py` belongs to a
different namespace.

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
The caller below prints a bullet and one summary. In Live Code it
imports the supplied `notices.py`. To compare both displays in VS Code,
save the caller as `digest.py` beside `signboard.py` and `notices.py`.

```{code-cell} python
import notices

text = "West gate closed today"

# Reuse the shared rule on a display with a different prefix.
print("*", notices.summary(text))
```

Expected output

```text
* West gate closed…
```

Both callers now import `notices`. Only `notices` needs to import
`shorten` from `textwrap`.

```text
signboard.py  ──┐
                ├──▶ notices.py ──▶ textwrap
digest.py     ──┘
```

In the VS Code terminal, run `python signboard.py` and `python digest.py`.
Then suppose the
displays need a mark that works without the ellipsis character. In
`notices.py`, change only `placeholder="…"` to `placeholder=" [...]"`.
Predict which words still fit, then rerun both commands.

| Caller | Original mark | New mark |
|---|---|---|
| Signboard, long notice | `Hall A · West gate closed…` | `Hall A · West gate [...]` |
| Email digest | `* West gate closed…` | `* West gate [...]` |

**Check what fits.** The short notice still prints as `Hall A · Open`.
For the longer message, work backward from the width limit.

<figure class="lesson-flow">
<figcaption>Where did the word <code>closed</code> go?</figcaption>
<ol>
<li><strong>18 characters</strong><span>The signboard allows 18 characters in the notice.</span></li>
<li><strong>Reserve 6</strong><span>The new mark <code>" [...]"</code> takes six, counting the leading space.</span></li>
<li><strong>12 left</strong><span><code>West gate</code> fits. <code>West gate closed</code> needs 16.</span></li>
</ol>
</figure>

**Check the meaning too.** Both displays lost the word `closed`.
If the board already shows today’s date, `"Closed: West gate"` keeps
the location and status in 17 characters. Otherwise the reader still
needs to know when the closure applies.

The displays can share a rule without knowing how it works. This design
principle is called **information hiding**. Both callers depend on the
same interface, `summary(message)`, which returns a string that fits.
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
To verify that the refactor preserves the original display, put
`placeholder="…"` back in `notices.py` and run `python check_notices.py`.
All four checks should pass.

## Importing a class and a constant

(l11-count-in-one-order-and-report-in-another)=
### Count in one order and report in another

A report needs the digits in `"9A29"` and their counts, in ascending
digit order. The first character is `9`, but the first row of the report
should describe `2`. Counting and choosing the display order are
separate operations.

The `Counter` class creates a specialized dictionary that counts how
often each distinct item occurs in an iterable. Each item becomes a
key, so Python must be able to use it as a dictionary key. The
one-character strings here meet that requirement. Each count becomes
the corresponding value.

The `string` module provides the constant `digits`, the string
`"0123456789"`. Follow the difference between what gets counted and
what gets printed.

<figure class="lesson-flow">
<figcaption>One string, two orders</figcaption>
<ol>
<li><strong>Count <code>"9A29"</code></strong><span><code>Counter("9A29")</code> gives <code>{"9": 2, "A": 1, "2": 1}</code>.</span></li>
<li><strong>Visit <code>digits</code></strong><span>Check <code>"0"</code>, <code>"1"</code>, <code>"2"</code> and so on in ascending order.</span></li>
<li><strong>Report matches</strong><span><code>"2"</code> comes first. The letter <code>"A"</code> is never visited.</span></li>
</ol>
</figure>

```{code-cell} python
from collections import Counter
from string import digits

# Count every character, including any letters.
counts = Counter("9A29")

# Report digits in numeric order, regardless of input order.
for char in digits:
    if char in counts:
        print(char, counts[char])
```

Expected output

```text
2 1
9 2
```

Read the first row as “the digit 2 appears once.” The loop over `digits`
visits `"0"` and `"1"` first. The condition `if char in counts` skips printing them
because neither is a key in `counts`. When
`char` reaches `"2"`, `counts[char]` is `1`. The counter also holds
`"A"`, but the loop never visits it because `digits` contains only digits.

A `Counter` has a useful rule for a missing key. Reading `counts["0"]`
returns `0` without adding a key, so `"0" in counts` is still `False`.
An ordinary dictionary would raise `KeyError` for the same lookup.
Replace `"9A29"` with
`"R2D2"`. Only one digit occurs, twice, so the loop prints `2 2`.

**Which characters are most or least frequent?** With
`counts = Counter("9A29")`, include the letter as well as the digits.

- **Most frequent.** `counts.most_common(2)` returns the two leading
  characters and their counts as `[('9', 2), ('A', 1)]`. Omit the
  argument to list every pair.
- **Least frequent.** Supply a **sort key**, a function that gives
  Python a value to compare for each character.
  `sorted(counts, key=counts.get)[:2]` returns the first two
  characters in ascending order of frequency, `['A', '2']`.

Pass `counts.get` without parentheses. Python calls it for each key,
so `"9"` sorts by its count of 2. Both `"A"` and `"2"` have a count of 1.
Ties keep the order of first appearance, which puts `"A"` ahead of `"2"`
in both rankings.

[Python · Counter.most_common](https://docs.python.org/3.11/library/collections.html#collections.Counter.most_common)
· [Python · Sort keys](https://docs.python.org/3.11/howto/sorting.html#key-functions)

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

# Store two different width settings for the same message.
narrow = TextWrapper(width=8)
wide = TextWrapper(width=16)
message = "West gate closed today"

# Compare the lists of lines from the two wrappers.
print(narrow.wrap(message))
print(wide.wrap(message))

# Join the narrow lines into one string with line breaks.
print(narrow.fill(message))
```

Expected output

```text
['West', 'gate', 'closed', 'today']
['West gate closed', 'today']
West
gate
closed
today
```

At width 8, even `West gate` needs nine characters once you count the
space. Each word ends up on its own line. At width 16, `West gate closed`
fits exactly. Printing the string from `narrow.fill(message)` displays
the four narrow lines.

**After the width change**, only `narrow` has a new setting.
`wide` was already 16 characters wide. Now both calls to `wrap` return
the same two lines, and `print(narrow.fill(message))` displays them on
separate lines. `fill` supplies the newline character between them.

| What the caller needs | Method | Result at width 16 |
|---|---|---|
| Lines to group into pages | `wrap` | `['West gate closed', 'today']` |
| A block of text to print | `fill` | `"West gate closed\ntoday"` |

**Which notice uses the fewest lines?** For an eight-character screen,
set `narrow.width = 8` and use `len(narrow.wrap(message))` to measure
how many lines each notice needs. In
{ref}`Lesson 5’s athletic event <l05-current-and-best-values>`, the
highest score won. Here the fewest lines win. Ties still go to the
earlier entry. On the 8-character display, compare A, `West gate closed
today`, with B, `West gate`, and C, `Gate open`.

<figure class="lesson-flow">
<figcaption>Track the winning notice as well as its length</figcaption>
<ol>
<li><strong>A · 4 lines</strong><span>Start with A.</span></li>
<li><strong>B · 2 lines</strong><span>B uses fewer lines. Replace A.</span></li>
<li><strong>C · 2 lines</strong><span>C ties B. Keep B.</span></li>
</ol>
</figure>

A check of the winning line count alone would accept either B or C.
To detect a tie resolved in the wrong order, check that B wins. A strict
`<` comparison keeps B because C has exactly as many lines.

**Read `list[list[str]]` from the outside in**, as in
{ref}`Lesson 4 on nested type hints <l04-reading-nested-type-hints>`.
The outer list holds pages. Each page holds lines. Each line is a string.

In {ref}`Lesson 9 on complete windows <l09-complete-windows>`, a short
final slice could be unusable. Here a partially filled page still belongs
on the screen. With two lines per page, five lines need three pages.
For lines A through E, the result is `[["A", "B"], ["C", "D"], ["E"]]`.
The last page still holds a list, even with just one line.

<p class="l01-practice"><strong>Try P11.2</strong> · In <code>practice/lesson11.md</code>, group wrapped lines into pages.</p>

## Running a file and importing it

(l11-top-level-statements-and-the-main-guard)=
### Top-level statements and the main guard

**What runs on the first import of `notices.py`?** Python executes
the top-level statements. Look at where each operation lives.

| Location | When it runs |
|---|---|
| Top-level import, width assignment and `def` | Immediately. The `def` creates `summary`. |
| Body of `summary` | When a caller uses the function. |
| Top-level `print`, `input` or file write | Immediately. A prompt can stop a checker before it reaches `summary`. |

Keep a standalone demonstration behind a **main guard**. Python sets
`__name__` (“dunder name,” with two underscores at each end) in each
module. The guard checks whether Python is running the file directly
(`"__main__"`) or importing it (`"notices"`).

In VS Code, append this fragment after the definitions in `notices.py`.

```python
# Let Python run the demonstration only on a direct launch.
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

If the interpreter has already loaded `notices`, a second `import notices`
normally reuses that copy. Editing the width on disk and importing again
can leave you testing the old value. Restart the interpreter and check
`notices.DEFAULT_WIDTH` before comparing the two displays.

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

# Both attempts deliberately use short instead of shorten.
try:
    print(textwrap.short("Open", width=10))
except AttributeError:
    print("AttributeError at the attribute lookup")

# Try to import the missing name directly.
try:
    from textwrap import short as fit
    print(fit("Open", width=10))
except ImportError:
    print("ImportError at the direct import")
```

Expected output

```text
AttributeError at the attribute lookup
ImportError at the direct import
```

The module loads successfully. The lookup `textwrap.short` fails
because the function’s name is `shorten`. The first `except` block
catches `AttributeError` so Python can continue. The direct import
fails earlier, before Python can bind `fit` or call it. Correct both
spellings to `shorten` and both calls print `Open`.

### Match the exception to the cause

Try each row in a fresh script beside `notices.py`. Where a row says
“after,” run that setup statement first. An earlier import could
otherwise hide a missing name.

| Symptom | Likely cause | How to check |
|---|---|---|
| `ModuleNotFoundError` at `import notcies` | The module name is misspelled or the file is missing. | Look for `notices.py` beside the script. Try `import notices`. |
| `ImportError` at `from notices import preview` | The module defines a different name. | Open `notices.py` and compare the requested name with `def summary(...):`. |
| `AttributeError` at `notices.preview("Hi")` after `import notices` | The module has no `preview` attribute. | Inspect `dir(notices)` for `summary`. Try `notices.summary("Hi")`. |
| `NameError` at `notices.summary("Hi")` after `from notices import summary` | Only the name `summary` was bound. | Try `summary("Hi")` directly. |
| `TypeError` at `summary("Open")` after `summary = "Hi"` | A string replaced the function. | Check `type(summary)`. Rename the string and import the function again. |

### Check which file Python loaded

Python usually searches a script’s own folder before the standard
library directories. A local file called `textwrap.py` can hide the
standard module. For a module loaded from a file, `__file__` gives
its path. Live Code shows the browser’s Python installation. To check
your own script, run the same two statements in the Python interpreter
from your script’s folder in VS Code.

```{code-cell} python
import textwrap
# Show the file Python actually imported.
print(textwrap.__file__)
```

Look for `textwrap.py` at the end of the path. The folders depend on
the interpreter. A path inside your project means Python found a local copy. Rename that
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

**Next lesson** · [Objects and classes](lesson12.ipynb).

**For the PEX1 checkpoint**

- Demonstrate count validation and show one accepted and one rejected record.
- Bring a completed test pair. Show which condition changed and what
  you checked in both calls.

(l11-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-11">
<summary><strong>Can one function remember the signboard settings?</strong><span>Optional · Ungraded · 3 min</span></summary>

A gate sign fits 14 characters. The operations desk can display 22.
Both use `textwrap.shorten` to fit a notice into one line. Can you
set the usual width once and still make an exception for the desk?

`functools.partial` lets you save some arguments for later calls. In `partial(shorten, width=14, placeholder="…")`, pass
`shorten` itself. Python saves the settings and waits for the message.
Calling `notice(message)` then does the work of
`shorten(message, width=14, placeholder="…")`.

```{code-cell} python
from functools import partial
from textwrap import shorten

# Save the gate sign settings.
notice = partial(shorten, width=14, placeholder="…")
message = "West gate closed today"

# Change the width only for the desk.
print(notice(message))
print(notice(message, width=22))
print(notice(message))
```

Expected output

```text
West gate…
West gate closed today
West gate…
```

The desk supplies `width=22` for one call. The last line is short
again because the saved width is still 14. Use `partial` when several
calls to the same function share settings. Write a named function
when you also need to check the input or decide which rule applies.

**Try it.** Change only `width=14` in `partial` to `width=17`.
Which lines change? Include the ellipsis when counting characters.

<details class="beyond-answer">
<summary>Check your prediction</summary>

The first and third lines now read `West gate closed…`. The three
words and two spaces take 16 characters, leaving exactly one for
`…`. The middle call still supplies its own width of 22, so the
desk receives the full message.

</details>

[Python · functools.partial](https://docs.python.org/3.11/library/functools.html#functools.partial)

</details>
