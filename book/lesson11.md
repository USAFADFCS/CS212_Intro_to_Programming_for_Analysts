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

Accept the **HW3** Classroom50 invitation. Keep PEX1 in its own repository.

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
| **Module** | An object that collects related definitions under one name | The standard library module `textwrap` supplies several text layout tools. |
| **Namespace** | A mapping from names to objects | Your script and `textwrap` can each have a name called `shorten`. |
| **Binding** | The association between a name and an object | `import textwrap` binds the name `textwrap` in your script. |
| **Alias** | Another name for an object | `import textwrap as tw` lets you write `tw.shorten`. |
| **Attribute** | A name you look up on an object | `shorten` is an attribute of the `textwrap` module. |
| **Interface** | What callers need to know to use a module | The name of a function, the arguments it accepts and what it returns. |
| **Side effect** | An observable action beyond returning a value | Printing a notice when a caller imports your file. |

### Import syntax and inspection

The first three rows show alternative imports. Try each in a fresh script
so a name from an earlier import cannot hide a mistake. The last three
rows assume you used `import textwrap as tw`.

| Statement or expression | What becomes available |
|---|---|
| `import textwrap` | The module under its usual name. Call `textwrap.shorten(...)`. |
| `import textwrap as tw` | The module under `tw`. Call `tw.shorten(...)`. |
| `from textwrap import shorten` | The function under `shorten`. Call `shorten(...)`. |
| `dir(tw)` | A list of names to explore after importing the module as `tw`. |
| `getattr(tw, "shorten")` | The function object you would get from `tw.shorten`. |
| `help(tw.shorten)` | Documentation for the function, including its parameters. |

Try `help(tw.shorten)` after `import textwrap as tw` in a Python terminal.
The first two parameters are `text` and `width`. The `**kwargs` in the
signature collects additional keyword arguments such as `placeholder="..."`.
Pass the function itself to `help`. In `help(tw.shorten("Hi", width=10))`,
Python calls `shorten` first and passes its result, `"Hi"`, to `help`.
In that case, `help` searches for a topic named `Hi`. Only the first
form gives it the function whose signature you need.

(l11-review-imports)=
## Names created by imports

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
up `mean` on `statistics`. Dividing 12 by the three readings gives
an exact integer result, `4`. Change `6` to `7`. The sum becomes
`13.0` and the mean becomes approximately `4.33`.

In a fresh script with these imports, `mean(values)` raises `NameError`.
The name `statistics` is available in the script. The name `mean` belongs
to the module, so use `statistics.mean(values)` to reach it.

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

Predict both printed lines. Change only `limit` to `25` and rerun.
Then delete line 5 and rerun. Compare the values printed by lines 6 and 7.
:::

```{code-cell} python
import textwrap as tw
from textwrap import shorten

limit = 14
shorten = "local label"
print(shorten)
print(tw.shorten("Early morning train", width=limit))
```

| After line | What `shorten` means in this cell | What `tw.shorten` means |
|---|---|---|
| 2 | The imported function | The same function |
| 5 | The string `"local label"` | The original function |
| 7 | Still the string | The function just called |

The first run prints `local label` and `Early [...]`. At width 25, the
second line displays the complete message. Removing line 5 restores the
function binding from line 2. Printing a function shows a description
that may include a memory address. Calling the string instead would
raise `TypeError`.

A shortened message can lose words. For a multiline display,
`tw.wrap` keeps the words and returns a list of lines. You can count
the lines with `len` or rearrange them before display. Inspect
`help(tw.wrap)` for the available options.

<p class="l01-practice"><strong>Try P11.1</strong> · Wrap a notice and inspect the result.</p>

## Reusing a rule across files

### Decide what belongs in a module

A signboard and an email digest both abbreviate notices. If they must
agree about the maximum width and how to mark omitted words, fixing
the rule in one program should fix it for both. The two programs still
have different jobs once they receive the text.

```text
signboard.py  ──┐
                ├──▶ notices.py ──▶ textwrap
digest.py     ──┘    DEFAULT_WIDTH
                     summary(message)
```

Each arrow means “imports.” Follow the arrows from left to right
to see which file needs which other file. The rule in `notices.py`
can be tested with a string even if the signboard and email services
are offline.

| Decision | Where it belongs | Why |
|---|---|---|
| Choose the current notice | The caller | The two displays might show different notices. |
| Set the shared width and omission mark | `notices.py` | Both callers must follow one policy. |
| Remove whole words to fit | `textwrap` | The standard library already implements this operation. |

A small calculation used in one place can stay in its caller. Consider
moving a function when callers need the same rule, when you can describe
its purpose independently, or when testing it currently requires running
an entire application.

(swe-l11)=
### Change a shared rule in one place

Both teams agree on an 18-character limit for the notice itself. The
signboard adds a location and the digest adds a bullet outside that
limit. A new display font lacks the ellipsis character `…`, so the teams
choose `" [...]"` to mark omitted words.

Predict which words will still fit after the change. Run the cell once,
then replace `"…"` with `" [...]"` inside `summary`. Leave both callers alone.

```{code-cell} python
from textwrap import shorten

def summary(message):
    return shorten(message, width=18, placeholder="…")

def signboard(message):
    return "Hall A · " + summary(message)

def digest_item(message):
    return "* " + summary(message)

notice = "North stairs are closed"
print(signboard(notice))
print(digest_item(notice))
```

| Caller | Original mark | New mark |
|---|---|---|
| `signboard` | `Hall A · North stairs are…` | `Hall A · North stairs [...]` |
| `digest_item` | `* North stairs are…` | `* North stairs [...]` |

`North stairs are` takes 16 characters. The single `…` brings the total
to 17, within the limit of 18. The new mark needs six characters, so
`shorten` drops `are` as well. Change the notice
to `"Open"`. Both callers keep their own prefixes and neither adds a mark.

This is **information hiding**. Each caller relies on `summary(message)`
to produce a notice that fits. Only `summary` chooses the mark and asks
`shorten` to make room for it. If each caller sliced the message itself,
both would need an edit when the mark changed. A change to the digest’s
bullet, on the other hand, belongs in `digest_item` alone.

**Check the message as well as the length.** Both versions lose the
word `closed`. If the status must always be visible, start the notice
with `"Closed: North stairs"`. With the new mark the result is
`Closed: [...]`. To keep both the location and the status, try the
18-character notice `"North steps closed"`. The entire message fits.

[SWEBook §6.2.1 · Modularity](https://www.swebook.org/chapters/06-design-and-architecture/index.html#621-the-modularity-principle)
explains how to group code around a decision that may change.

### Refactor without changing the results

Moving a working rule to its own file is a separate change. Use the
original `…` mark for both runs so a formatting change cannot hide a
mistake in the move.

In a VS Code scratch folder, start with the left-hand code in
`signboard.py`. Add the last three statements from the right, dropping
the `notices.` prefixes. Record what the program prints. Then split
the code as shown.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} notices.py · Shared rule
:class-card: comparison-card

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

text = "North stairs closed today"
print(notices.DEFAULT_WIDTH)
print(notices.summary(text))
```

The module name matches the filename without `.py`.
:::
::::

Run `python signboard.py` from the scratch folder. Both designs print
`18` followed by `North stairs…`. Replace the message with `"Open"`.
The result should stay `Open` in both designs. The two inputs check
different paths through the same rule.

Now change `DEFAULT_WIDTH` in `notices.py` to `22` and restore the
long message. The result becomes `North stairs closed…`. Reset the width
in `notices.py` to `18`, then add `DEFAULT_WIDTH = 22` just after the
import in `signboard.py`. The caller now has its own value,
but the function still looks up the name in **the module where it was
defined**. The first print reads `notices.DEFAULT_WIDTH` explicitly, so the
caller prints `18` and the shorter notice again.

Uppercase letters signal that the programmer intends a value to stay
constant. Python still lets code reassign that name.

## Importing a class and a constant

### Count in one order and report in another

The string `"R2D2"` contains two letters and two copies of a digit.
A report needs only the digits, in ascending order. Counting the
characters and choosing their display order are separate steps.

```{code-cell} python
from collections import Counter
from string import digits

counts = Counter("R2D2")
print([(char, counts[char]) for char in digits if char in counts])
```

Expected output

```text
[('2', 2)]
```

Line 1 imports a **class**, a type you can call to create a new object.
Line 2 imports a **constant**, the string `"0123456789"`. On line 4,
`Counter` builds an object that stores how often each character occurred.
On line 5 the loop visits the characters in `digits`. The condition
selects the ones that appeared, and the expression pairs each digit
with its count.

Replace `"R2D2"` with `"9A29"`. Even though `"9"` occurs first, the
result is `[('2', 1), ('9', 2)]` because `digits` puts 2 before 9.
If you change only `for char in digits` to `for char in counts`, the loop
visits `"9"`, `"A"` and `"2"` in first-seen order. Every key passes
`if char in counts`, so the report now includes a letter as well.

[Python · Counter](https://docs.python.org/3.11/library/collections.html#collections.Counter)

### Reuse settings for multiple calls

Use a function when a single call has all the information it needs.
If a program repeatedly lays out different notices on the same two
screens, it can keep one configured `TextWrapper` object for each screen.
Each object remembers its width between calls.

:::{admonition} Browser experiment B · Two layouts, one library
:class: experiment

Predict the number of lines in each layout. Insert `narrow.width = 16`
just before the first `print` and run again. Compare the two layouts.
:::

```{code-cell} python
from textwrap import TextWrapper

narrow = TextWrapper(width=8)
wide = TextWrapper(width=16)
message = "North stairs closed today"
print(narrow.wrap(message))
print(wide.wrap(message))
print(narrow.fill(message))
```

The first two calls return lists. The third produces a single string
containing newline characters. Printing that string displays four lines.

```text
['North', 'stairs', 'closed', 'today']
['North stairs', 'closed today']
North
stairs
closed
today
```

Try `print(repr(narrow.fill(message)))` to see the newline characters.
Changing `narrow.width` affects only `narrow`. Both calls to `wrap` now
produce the same two lines because `wide` already had width 16.
A caller that needs to group lines into pages can use the list directly.
A caller that wants a block of text can print the string.

<p class="l01-practice"><strong>Try P11.2</strong> · Group wrapped lines into pages.</p>

## Running a file and importing it

### Top-level statements and the main guard

When Python first imports a module, it executes its top-level statements.
In `notices.py` that includes importing `shorten`, assigning the width
and defining `summary`. Executing a `def` creates a function. The body
of that function waits for a call.

A top-level `print`, `input` or file write also runs during import.
If a checker imports the module to call just one function, an unexpected
prompt can stop it before it reaches that call. Keep a standalone
demonstration behind a **main guard**. Append these lines after the
definitions in `notices.py`.

```python
if __name__ == "__main__":
    print(summary("North stairs closed today"))
```

The interpreter assigns the special name `__name__`. Predict which
commands will print a notice, then try each in the scratch folder.

| Command | `__name__` in `notices.py` | What happens |
|---|---|---|
| `python notices.py` | `"__main__"` | The condition is true and the example runs. |
| `python -c "import notices"` | `"notices"` | The definitions load and the example stays silent. |
| `python signboard.py` | `"notices"` | The caller prints the width and the result of its own call. |

A second import by the same name in the same process normally reuses
the loaded module. If you edit a module while a Python terminal is open,
restart the interpreter before testing the change. Each of the commands
above starts a fresh process.

[Python · The main guard](https://docs.python.org/3.11/library/__main__.html)

### Look up an attribute by name

In `textwrap.shorten` the attribute name is written directly in the code.
`getattr(textwrap, name)` is useful when the name comes from a variable.
A spelling error can leave the module available but the requested
attribute missing.

:::{admonition} Browser experiment C · Locate a broken lookup
:class: experiment

Predict which lookup succeeds. Replace `"short"` with `"wrap"`.
Then try `"TextWrapper"`. Compare the reported types.
:::

```{code-cell} python
import textwrap

for name in ["shorten", "short"]:
    try:
        member = getattr(textwrap, name)
        print(name, "is a", type(member).__name__)
    except AttributeError:
        print("Missing attribute:", name)
```

The first pass prints `shorten is a function`. The second lookup
raises `AttributeError` and the handler prints `Missing attribute: short`.
The changed names give `wrap is a function` and `TextWrapper is a type`.
The word `type` here identifies `TextWrapper` as a class. Line 6
inspects each object without calling it.

<p class="l01-practice"><strong>Try P11.3</strong> · Compare a direct run with an import.</p>

## Troubleshooting imports

Read the failing expression from left to right. For `notices.summary("Hi")`,
Python must find the name `notices`, look up its `summary` attribute and
call that object. The exception tells you which step failed.

| Failure in a fresh script | What to inspect |
|---|---|
| `import notcies` raises `ModuleNotFoundError` | Check the spelling, folder containing the script and selected interpreter. |
| `from notices import preview` raises `ImportError` | Check whether `notices.py` defines the requested name. |
| `notices.preview("Hi")` raises `AttributeError` | Look at `dir(notices)`. This module defines `summary`. |
| `notices.summary("Hi")` raises `NameError` | A direct import of `summary` alone leaves `notices` unbound. |
| `shorten("Hi", width=10)` raises `TypeError` after reassignment | Inspect `type(shorten)`. A string cannot be called. |
| A prompt appears during import | Check which statements lie outside the main guard. |

Python searches for modules in a sequence of locations. For an ordinary
script, its folder is usually searched before the standard library
directories. A local file called `textwrap.py` can hide the standard
module. In a fresh VS Code terminal, inspect `textwrap.__file__` after
`import textwrap`. If it points to your file, rename the file and
restart Python.

**Diagnose unexpected output.** In the scratch folder, run
`python -c "import signboard"`. The main guard in `notices.py` keeps
its demonstration quiet, but `signboard.py` still prints the width and
notice during import. Put the two `print` calls in `signboard.py` under
its own main guard. Now importing it is quiet and running
`python signboard.py` still displays both lines.

## Assignments and submission

| Work in HW3 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson11.md` and `practice/lesson11.py` | `python check.py --practice 11` |
| Homework | `lesson11.md`, `map_tools.py` and `lesson11.py` | `python check.py --lesson 11` |

**HW3 is due before class at Lesson 13.**

**Next lesson** · [Objects and classes](lesson12.ipynb). For the **PEX1
checkpoint**, have working count validation, one accepted record,
one rejected record and at least one executable assertion ready.
