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

# Lesson 13 · Composition and interfaces

**Complete Check 3 first.** Keep the textbook closed during the check
and use the provided Python quick reference. After submitting the check,
reopen **HW3** in VS Code for today’s practice and homework.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Construct programs with interacting objects and clearly defined interfaces.
2. Apply composition to model relationships between objects.
3. Interpret and extend an existing class without violating its defined interface.
4. Compare composition and simple inheritance and select an appropriate relationship.
5. Evaluate a class design for unnecessary coupling or exposed implementation details.
:::

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Interface** | The public attributes and operations an object offers its callers | A square can call `face()` on a tile. |
| **Contract** | What a caller must supply, what it receives and which state may change | `face()` returns one printable character and leaves the tile unchanged. |
| **Abstraction** | Describing what a caller needs while leaving out implementation details | A board square requests a character from a tile. The tile can store it or compute it. |
| **Composition** | Building an object from other objects it uses | A square holds a tile and asks it for its face. |
| **Delegation** | Asking another object to perform part of an operation | `draw()` calls the tile’s `face()`. |
| **Duck typing** | Using an object through the operations it supports | The same square can draw a letter tile or a die if both provide the promised `face()` behavior. |
| **Inheritance** | Defining a specialized class that can use behavior from a base class | `Star` inherits from `Tile`. |
| **Subclass** | The class that extends a base class | In `class Star(Tile):`, `Star` is the subclass and `Tile` is the base class. |
| **Override** | A subclass supplies its own version of an inherited method | `Star.face` returns `"*"`. |
| **Coupling** | How much one part of a program depends on details of another | A board that reads `tile.letter` depends on how the tile stores its face. |
| **Cohesion** | How closely the responsibilities within one part fit together | Flipping a tile and reporting its face both concern which side is showing. |
| **Shallow copy** | A new container holding references to the original items | Two layouts can arrange the same tiles in different orders. |

### Class syntax and method calls

| Syntax | How to read it |
|---|---|
| `class Star(Tile):` | Define `Star` as a subclass of `Tile`. |
| `tiles: list[object]` | Allow objects of different types in a list. Read the contract to see which operations every item must support. |
| `self.tile = tile` | Store a reference to the supplied object on this instance. |
| `self.tile.face()` | Look up the stored object, then call its `face` method. |
| `super().face()` | In a subclass method, continue the search for `face` after that class. |
| `super().__init__(label)` | In a subclass initializer, run the base initializer on the same object. |
| `pass` | Leave a required block empty. A subclass can use inherited methods unchanged. |
| `type(tile) is Star` | Check whether the exact class of `tile` is `Star`. |
| `isinstance(tile, Tile)` | Accept a `Tile` or an instance of any subclass, including `Star`. |
| `first is second` | Check whether two expressions refer to the same object. |
| `second.reverse()` | Reverse a list in place. The call returns `None`. |
| `(tile.face() for tile in row)` | Produce the characters one at a time as a caller requests them. This is a generator expression. |

(l13-review-composition)=
## Composition and inheritance

### Divide a job between two objects

In {ref}`Lesson 12 <l12-design>`, one pen kept its own measurements
consistent. Now a puzzle board needs to draw squares with different
tiles inside them. A letter tile might display `M` and a number tile
might display `2`. Both should get the same border, as in `[M]` and `[2]`.

Start from a result a caller needs. Work backward until each decision
belongs to one object.

| Design step | Decision for the puzzle board |
|---|---|
| 1. Specify an observable result. | `square.draw()` returns `"[M]"` when the tile shows M. |
| 2. Separate decisions that can change independently. | The square chooses the border. The tile chooses the character. |
| 3. Name the operation that connects the objects. | The square asks for `tile.face()` each time it draws. |
| 4. Decide what to store. | Keep the tile so a later draw sees its current face. Saving `"M"` would freeze the first result. |
| 5. Test the separation. | Swap the tile and check the border. Change the border and check the character. |

These steps apply [SWEBook §6.2.3 · Design guidelines for modules](https://www.swebook.org/chapters/06-design-and-architecture/index.html#623-design-guidelines-for-modules)
to a pair of objects. Each object has one reason to change. A single
operation lets them work together.

### Define the contract between the square and the tile

The **abstraction** behind `face()` is the character showing on a tile.
The signature `def face(self) -> str:` tells the caller to expect a
string. A type hint leaves its length unspecified, and Python does
not check the hint at runtime. The **contract** fills in the details
someone writing `Square.draw()` needs.

| Part of the contract | The tile’s promise | How the square uses it |
|---|---|---|
| Arguments | The method needs only the receiver. | The square calls `tile.face()`. |
| Return value | A string containing one printable character. | The square can build a three-character string such as `"[A]"`. |
| State | Report the current face without changing it. | Two draws agree unless something changes the tile between calls. |

A method that prints `"A"` and implicitly returns `None` shows the right
character in a terminal. The square then tries to add `"["` and `None`,
raising `TypeError`. A method that returns `"A"` and flips the tile
builds the right string once but changes the next draw. The contract
covers both the result and the effect of the call.

### Inherit tile behavior or store a tile

| Relationship | Question to ask | Example |
|---|---|---|
| **Inheritance** | Can a specialized object keep the base type’s promises? | A `Star` is a kind of `Tile`. Its `face()` still returns one character. |
| **Composition** | Can another object do part of this job? | A `Square` holds a tile and asks it for a face. Its own `draw()` returns three characters. |

The code in the two panels works together. A square’s `draw()` would
break the one-character rule if you used it in place of a tile’s `face()`.

- **Inheritance panel.** Read `class Star(Tile):` as “Star inherits from Tile.”
  Python looks for `face` on `Star` first. If it finds a new version,
  that **override** runs. Otherwise the search continues to `Tile`.
- **Composition panel.** `self.tile.face()` sends the call to the object the square holds.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Inheritance · a specialized tile
:class-card: comparison-card

```python
class Tile:
    def face(self):
        return "."

class Star(Tile):
    def face(self):
        return "*"
```

A `Star` can go anywhere a caller expects this tile behavior.
:::
:::{grid-item-card} Composition · a square with a tile
:class-card: comparison-card

```python
class Square:
    def __init__(self, tile):
        self.tile = tile

    def draw(self):
        face = self.tile.face()
        return "[" + face + "]"
```

A `Square` can change which tile it displays without changing its class.
:::
::::

Neither `Tile` nor `Star` needs to remember a value in this example.
Both inherit the default initializer from `object`, the base of all
Python classes. Calling `Star()` still creates a fresh star. The call
needs no arguments. By contrast, `Square` defines an initializer that
requires a tile.

Trace `square = Square(Star())` followed by `square.draw()`. Python
constructs a star, passes that object into the square’s initializer and
saves the reference on the square.

<div class="syntax-strip" role="group" aria-label="The square asks its tile for a face. The star returns an asterisk, which the square places between brackets.">
<code><span class="syntax-iterate">square.draw()</span> → <span class="syntax-result">self.tile.face()</span> → "*" → "[*]"</code>
<div class="syntax-key"><span class="syntax-iterate">square supplies the brackets</span><span class="syntax-result">star supplies the character</span></div>
</div>

Both method definitions use the name `self`. Inside `draw` it refers to
the square. Inside `face` it refers to the star. The object to the left
of the method name determines which instance receives the call.

Run these lines after the two class definitions on the left and the
`Square` definition on the right. Predict which receiver changes when
you replace the tile.

```python
square = Square(Star())
print(square.draw())
square.tile = Tile()
print(square.draw())
```

The first call prints `[*]` and the second prints `[.]`. Both calls
run `Square.draw` on the same square. Its `tile` attribute now leads to
an ordinary tile, so the next call to `face` uses `Tile.face`.

### Exact class or any subclass

For `tile = Star()`, the exact class is `Star`. The same object also
counts as a `Tile` because `Star` inherits from `Tile`.

| Check | Result | Reason |
|---|---|---|
| `type(tile) is Star` | `True` | `Star` created the object. |
| `type(tile) is Tile` | `False` | `Tile` is its base class. |
| `isinstance(tile, Tile)` | `True` | This check includes subclasses. |

**Which promise do you need?**

- **Exact class.** Choose `type(tile) is Star` when only `Star` qualifies.
- **Whole family.** Choose `isinstance(tile, Tile)` to include subclasses.
  A hint of `list[Tile]` also permits tiles such as `Star`.
- **One operation.** The square’s `draw` can call `face()` directly
  when the interface promises that method.

A hint of `list[object]` allows unrelated classes. It gives no
guarantee that an item has `face()`. Even an integer qualifies as an
object, and calling `face()` on it raises `AttributeError`.

(swe-l13)=
### Draw a stored letter and a computed digit

A letter tile stores one character. A number tile shows the last
digit of a nonnegative integer. Predict the two strings the same
`Square.draw()` method builds.

Read the final expression from the inside out. Python finishes each
call before using its result in the next one.

| Part of `print(Square(tile).draw())` | Equivalent statement | Result for a letter tile showing M |
|---|---|---|
| `Square(tile)` | `square = Square(tile)` | A new square holding the tile |
| `.draw()` | `drawing = square.draw()` | The string `"[M]"` |
| `print(...)` | `print(drawing)` | The terminal displays `[M]`. |

```{code-cell} python
class Letter:
    def __init__(self, letter):
        self.letter = letter

    def face(self):
        return self.letter

class Digit:
    def __init__(self, number):
        self.number = number

    def face(self):
        return str(self.number % 10)

class Square:
    def __init__(self, tile):
        self.tile = tile

    def draw(self):
        return "[" + self.tile.face() + "]"

for tile in [Letter("M"), Digit(42)]:
    print(Square(tile).draw())
```

Expected output

```text
[M]
[2]
```

The first `self.tile.face()` reads a stored `"M"`. The second computes
its answer each time.

<figure class="lesson-flow">
<figcaption>One digit from <code>Digit(42)</code></figcaption>
<ol>
<li><strong>Take the remainder</strong><span><code>42 % 10</code> gives the integer <code>2</code>.</span></li>
<li><strong>Return a string</strong><span><code>str(2)</code> gives the character <code>"2"</code>.</span></li>
<li><strong>Draw the square</strong><span>Add the brackets to get <code>[2]</code>.</span></li>
</ol>
</figure>

Neither class inherits from `Tile`. Python looks for `face` on the
object the square holds. Using objects through their supported operations
is [**duck typing**](https://docs.python.org/3.11/glossary.html#term-duck-typing).
An `isinstance(tile, Tile)` check would reject both working objects.

**Try `Digit(40)`.** The remainder is zero, so the second square shows
`[0]`. If `Digit.face()` returned `str(self.number)`, the square
would show `[40]`. The strings join successfully, yet the result takes
four characters. A single-digit input would hide the error.

(l13-test-a-replacement-through-the-caller)=
### Test a replacement through the caller

Keep the definitions of `Letter`, `Digit` and `Square` above. Replace
the printing loop with these checks. A caller should be able to use
the same call and expect the same border with either kind of tile.

```python
cases = [(Letter("M"), "[M]"), (Digit(42), "[2]")]
for tile, expected in cases:
    square = Square(tile)
    assert square.draw() == expected
    assert square.draw() == expected
```

The two assertions make separate calls. Both pass silently for the
original classes. Replace `Digit` with this version and rerun. It
advances the number after computing the current digit.

```python
class Digit:
    def __init__(self, number):
        self.number = number

    def face(self):
        digit = str(self.number % 10)
        self.number += 1
        return digit
```

The first draw of the digit still returns `"[2]"`. The second returns
`"[3]"` and fails the second assertion. The player made no move between
draws. The test exposed a change in state through the public result,
without reading any tile attributes. Restore the original `Digit`
so both checks pass again.

### Separate squares can refer to the same die

Recall {ref}`Lesson 12 on aliases and state <l12-trace-a-method-call-through-an-alias>`.
Two names can reach the same pen. Two objects can also hold references
to the same part. When that part changes, who sees the change?

A die can serve as a tile because its `face()` returns the number
showing as a single character. Two squares can ask the same die for
its current face.

:::{admonition} Browser experiment A · Substitute a different part
:class: experiment

Count the calls to `Die()` and `Square(...)`. Predict both printed lines.
Then change line 17 to `right = Square(Die())` and run it again. Track
which square displays each die.
:::

```{code-cell} python
class Die:
    def __init__(self):
        self.value = 3

    def face(self):
        return str(self.value)

class Square:
    def __init__(self, tile):
        self.tile = tile

    def draw(self):
        return "[" + self.tile.face() + "]"

die = Die()
left = Square(die)
right = Square(die)
print(left.draw(), right.draw())
die.value = 5
print(left.draw(), right.draw())
```

Compare what each square holds before and after `die.value = 5`.
Switch the argument to the right square. The square objects remain
distinct in both versions.

<div class="l04-map b2-lab b2-code-buttons" data-die-demo role="group" aria-label="Trace the same assignment through two squares">
<div class="l04-controls" hidden>
<div role="group" aria-label="Choose the right square’s tile"><button type="button">right = Square(die)</button><button type="button">right = Square(Die())</button></div>
</div>
<div class="l04-operation"><code data-identity>left.tile is right.tile → True</code></div>
<table aria-label="Results returned by the two squares">
<thead><tr><th scope="col">Square</th><th scope="col">Tile object</th><th scope="col">Before assignment</th><th scope="col">After assignment</th></tr></thead>
<tbody>
<tr><th scope="row"><code>left</code></th><td>Die 1</td><td><code>[3]</code></td><td><code>[5]</code></td></tr>
<tr><th scope="row"><code>right</code></th><td><span data-object>Die 1</span></td><td><code>[3]</code></td><td><code data-face>[5]</code></td></tr>
</tbody>
</table>
<div role="status" aria-atomic="true">The two squares read the same die. Updating Die 1 changes both drawings.</div>
</div>

Line 19 changes a single die. Both squares see the
change when they share that die because line 13 asks for a face on
**every** draw. With a new die on the right, only the left square sees
the change to 5. If the square saved `tile.face()` once during construction,
it would keep a string describing the old face.

**Who owns the die?** Remove one square and the other can still display
the shared die. The class diagrams in [SWEBook §6.3.2 · Relationships between classes](https://www.swebook.org/chapters/06-design-and-architecture/index.html#632-relationships-between-classes)
use more specific terms for the two possible arrangements.

| Diagram term | Can two objects share the part? | How long does the part exist? |
|---|---|---|
| Composition | No. It belongs to one whole. | Only as long as that whole exists. |
| Aggregation | Yes, as with the die here. | The part can exist independently. |

Both arrangements can use `self.tile = tile` in Python. To determine
which one you have, trace who else holds the same tile.

<p class="l01-practice"><strong>Try P13.1</strong> · In <code>practice/lesson13.md</code>, check that a quotation reflects a later edit to its source.</p>

## Sharing objects and copying containers

### Mutating a list and rebinding a name

Just as a square can hold a reference to a die, a box can hold a
reference to a list of tokens. Trace the difference between changing
that list on line 7 and assigning a new list to `tokens` on line 8.
Predict what the box still holds.

```{code-cell} python
class Box:
    def __init__(self, contents):
        self.contents = contents

tokens = ["A"]
box = Box(tokens)
tokens.append("B")
tokens = []
print(box.contents, tokens)
```

Expected output

```text
['A', 'B'] []
```

| After line | `tokens` | `box.contents` | `tokens is box.contents` |
|---|---|---|---|
| 6 · store the reference | `['A']` | `['A']` | Yes |
| 7 · append an item | `['A', 'B']` | `['A', 'B']` | Yes |
| 8 · assign a new list | `[]` | `['A', 'B']` | No |

At line 9, the box still holds a reference to the original list.
Replace line 8 with `tokens.clear()`. Now the program prints `[] []`.
Both names lead to the same empty list because `clear` mutates the existing object.
The identity test `box.contents is tokens` gives `False` after
`tokens = []` and `True` after `tokens.clear()`.

(l13-copy-the-layout-while-sharing-the-tiles)=
### Copy the layout while sharing the tiles

Two layouts should arrange the same physical tiles independently.
Reordering one layout should leave the other order intact. Changing
a letter on a shared tile should be visible from both layouts.

Apply {ref}`Lesson 4 on shallow copies <l04-which-objects-does-a-copy-share>`.
`second = first.copy()` creates a **new list**. Each slot holds a
reference to a tile from `first`. Call the tile that starts with A
**tile 1** and the tile that starts with B **tile 2**. The numbers
identify the objects even if their letters or positions change.

| After statement | List | Index 0 | Index 1 |
|---|---|---|---|
| `second = first.copy()` | `first` | Tile 1 | Tile 2 |
| `second = first.copy()` | `second` | Tile 1 | Tile 2 |
| `second.reverse()` | `first` | Tile 1 | Tile 2 |
| `second.reverse()` | `second` | Tile 2 | Tile 1 |

The list method `reverse()` rearranges the slots of `second` in place.
After the reversal, `first[0]` and `second[1]` both refer to tile 1.
Changing its letter affects both layouts. Writing
`second = second.reverse()` would also rearrange the slots, then
assign the method's return value, `None`, to `second`.

**Follow `show` with two `Letter` objects.**

1. **Collect.** Read `[tile.face() for tile in row]` as in
   {ref}`Lesson 5 on comprehensions <l05-read-a-comprehension-in-execution-order>`.
   Visit each tile, call `face()` and collect the character.
2. **Join.** Combine the strings as in
   {ref}`Lesson 6 on joining text <passing-text-between-helpers>`.
   The empty separator in `"".join(["A", "B"])` gives `"AB"`.

:::{admonition} Browser experiment B · Rearrange a list, then edit a tile
:class: experiment

Predict both rows at lines 14 and 16. Then replace `second = first.copy()`
with `second = first`. Before line 15 runs, identify the tile now at
`first[0]` and predict which letter will disappear.
:::

```{code-cell} python
class Letter:
    def __init__(self, letter):
        self.letter = letter

    def face(self):
        return self.letter

def show(row):
    return "".join([tile.face() for tile in row])

first = [Letter("A"), Letter("B")]
second = first.copy()
second.reverse()
print(show(first), show(second))
first[0].letter = "Z"
print(show(first), show(second))
print(first is second, first[0] is second[-1])
```

Each call to `show` reads the letters in their current order, so the
two lines of text record the rows before and after the edit.

| What you inspect | `second = first.copy()` | `second = first` |
|---|---|---|
| Lists after reversing `second` | `AB BA` | `BA BA` |
| Tile changed on line 15 | The one that began as A | The one that began as B |
| Lists after the edit | `ZB BZ` | `ZA ZA` |
| Identity checks on line 17 | `False True` | `True False` |

The first identity check compares whole lists. The second compares
a tile at the start of one list with a tile at the end of the other.
With a shallow copy, reversing `second` put the original A tile at
`second[-1]`. In the alias version there is only one list, so its first
and last slots still hold distinct tiles.

**What if the layouts need independent letters too?** Follow the
deep-copy example from Lesson 4.

1. Add `from copy import deepcopy` above the class.
2. Replace `second = first.copy()` with `second = deepcopy(first)`.
3. Compare the two rows after the edit. The first print still gives
   `AB BA`. The second gives `ZB BA` and the identity checks give
   `False False`. Testing only the original order would miss the
   difference between the two kinds of copy.

[Python · Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

<p class="l01-practice"><strong>Try P13.2</strong> · In <code>practice/lesson13.md</code>, rearrange a page while preserving the caller’s list and sharing its components.</p>

### Read a generator expression inside a call

In `show`, the square brackets build a list of characters for `join`.
You may also see the same loop written directly inside the call.
A **generator expression** produces values on demand. When `join`
asks for the next character, the generator calls `face()` on the next
tile. The generator keeps its place between requests.

| With a list comprehension | With a generator expression |
|---|---|
| `"".join([tile.face() for tile in row])` | `"".join(tile.face() for tile in row)` |
| Build the list, then pass it to `join`. | Pass an iterable that produces each character as `join` requests it. |

Start with the original version of experiment B. Try the second form
on line 9. Both produce `"AB"` for the original first row and `"ZB"`
after the edit. What happens if you ask the same generator for a
second pass? Run these lines after the `Letter` definition in experiment B.

```python
row = [Letter("A"), Letter("B")]
faces = (tile.face() for tile in row)
print("".join(faces))
print("".join(faces))
```

The first call prints `AB`. The second prints a blank line because
the first call consumed both characters. Change the parentheses around
the expression to square brackets. The list can be read again, so both
lines now show `AB`.

[Python tutorial · Generator expressions](https://docs.python.org/3.11/tutorial/classes.html#generator-expressions)

(l13-visit-a-board-one-row-at-a-time)=
### Visit a board one row at a time

A board has three rows. Each row holds the letters displayed by its
tiles. The middle row is empty. A **nested loop** is a loop inside
another loop. The outer loop picks a row. The inner loop visits every
tile in that row before the outer loop moves on.

Recall {ref}`Lesson 5 on counting items <l05-counting-items-and-adding-values>`.
We need a count for each row and a running count for the whole board.
Predict how many times the `print` line runs. What will it show for
the empty row?

```{code-cell} python
board = [["A", "B"], [], ["C", "D", "E"]]
board_count = 0
for row in board:
    row_count = 0
    for tile in row:
        row_count += 1
        board_count += 1
    print(row, row_count, board_count)
```

| Row | Visits to the inner loop body | `row_count` at print | `board_count` at print |
|---|---:|---:|---:|
| A, B | 2 | 2 | 2 |
| Empty | 0 | 0 | 2 |
| C, D, E | 3 | 3 | 5 |

The indentation puts `print` inside the outer loop. It runs three
times, even though the inner loop skips the empty row. The line
`row_count = 0` runs once per row. The line `board_count = 0` runs
once per board. Move `row_count = 0` above the outer loop, then
predict which two lines of output will change. Run it to check.

## Extending a class without changing its callers

### Design callers around the public operation

The board needs an uppercase preview of a tile. Reuse the `Letter` and
`Digit` classes from the first live example. Compare the two callers
with `Letter("m")` and `Digit(42)`.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Caller reads an attribute
:class-card: comparison-card

```python
def display(tile):
    return tile.letter.upper()
```

The caller assumes the object stores a string in `letter`.
:::
:::{grid-item-card} Caller asks for the face
:class-card: comparison-card

```python
def display(tile):
    return tile.face().upper()
```

The caller depends on the documented operation returning a string.
:::
::::

**Test what each caller depends on.** Rename `self.letter` to
`self._symbol` in both methods of `Letter` for the last comparison.

| Input | Caller reads `letter` | Caller asks for `face()` |
|---|---|---|
| `Letter("m")` | `"M"` | `"M"` |
| `Digit(42)` | `AttributeError`. No `letter` exists. | `"2"`. Calling `upper()` leaves the digit unchanged. |
| `Letter("m")` after the rename | `AttributeError` | `"M"` |

**Coupling** shows up when a private detail changes. The second
caller and `Square.draw()` still work because the contract of
`face()` stayed the same.

**Cohesion** helps decide where a change belongs. If the board switches
from brackets to parentheses, change `Square.draw()` once. Putting
brackets in each `face()` would make every tile responsible for the
board’s formatting and break the one-character preview.
See [SWEBook §6.2.2 · Coupling and cohesion](https://www.swebook.org/chapters/06-design-and-architecture/index.html#622-coupling-and-cohesion).

### Reuse a base method with `super()`

A word tile displays the first letter of a lowercase English word.
A special tile capitalizes whichever letter the base class selects.
The override needs to reuse part of the original method.

Inside `Capital.face`, `super().face()` starts the method search
after `Capital`. Here that leads to `Word.face`. The same capital
tile is still `self`, so the base method can read its word. In
`super().face().upper()`, the last call acts on the **string**
the base method returns. Predict the two faces for `"orbit"`.

```{code-cell} python
class Word:
    def __init__(self, word):
        self._word = word

    def face(self):
        return self._word[0]

class Capital(Word):
    def face(self):
        return super().face().upper()

print(Word("orbit").face(), Capital("orbit").face())
```

Expected output

```text
o O
```

<figure class="lesson-flow">
<figcaption>Follow <code>Capital("orbit").face()</code></figcaption>
<ol>
<li><strong><code>Capital.face</code></strong><span>The override asks <code>super()</code> to start the lookup after <code>Capital</code>.</span></li>
<li><strong><code>Word.face</code></strong><span>The receiver is still the capital tile. The base method selects <code>"o"</code>.</span></li>
<li><strong><code>.upper()</code></strong><span>This call acts on the returned string. It produces <code>"O"</code>.</span></li>
</ol>
</figure>

**Why avoid `self.face()` inside this override?** That lookup would
start at `Capital` again, repeatedly entering the same method until
Python raises `RecursionError`.

**Change the index in `Word.face` from `0` to `-1`.** Which versions
now agree on the letter?

| How `Capital.face` gets a letter | Printed pair | Why |
|---|---|---|
| Delegates with `super().face()` | `t T` | Both tiles use the new last-letter rule. |
| Repeats the old rule with `self._word[0].upper()` | `t O` | Only `Word` follows the edit. |

### Compare an override with an inherited method

This version of `Tile` accepts a one-character label. `Secret` inherits
`Tile.__init__` and changes how the label is displayed. When hidden, it
must return a question mark. When visible, it must show the original
label. Both responses must still satisfy the one-character contract.

:::{admonition} Browser experiment C · Reveal a hidden tile
:class: experiment

Predict the row for a hidden tile. Change line 15 to `hidden.visible = True`
and run again. Then set it back to `False` and replace lines 9–12 with
a single indented `pass`. Trace the call to `face()` in each version.
:::

```{code-cell} python
class Tile:
    def __init__(self, label):
        self.label = label

    def face(self):
        return self.label

class Secret(Tile):
    def face(self):
        if self.visible:
            return super().face()
        return "?"

hidden = Secret("M")
hidden.visible = False
row = [Tile("A"), hidden, Tile("Z")]
print("".join([tile.face() for tile in row]))
```

| Definition and state | Middle tile’s method call | Printed row |
|---|---|---|
| Override, hidden | Line 12 returns a question mark. | `A?Z` |
| Override, visible | Line 11 asks `Tile.face` for the label. | `AMZ` |
| Subclass body contains only `pass` | Python finds `face` on `Tile`. | `AMZ` |

The last two runs look identical. To distinguish those implementations,
set `visible` to `False` in each one. Only the override consults that
attribute. A test that reveals every tile would miss a broken hiding rule.

### Initialize every attribute the first call needs

Restore the override and delete line 15. When Python evaluates
`self.visible` on line 10, the missing attribute raises `AttributeError`. A caller
who knew how to construct a regular `Tile` would now have to learn an
extra step. Give `Secret` an initializer that establishes the default.

```python
class Secret(Tile):
    def __init__(self, label):
        super().__init__(label)
        self.visible = False

    def face(self):
        if self.visible:
            return super().face()
        return "?"
```

**Replace the old `Secret` definition in the same cell as `Tile`.**
Python now chooses `Secret.__init__` when you create `Secret("M")`.
Trace what each line establishes before the first draw.

| Initializer line | What it sets | When a missing line would cause `AttributeError` |
|---|---|---|
| `super().__init__(label)` | `self.label` holds `"M"`. | On reveal. The hidden tile can display `?` without reading its label. |
| `self.visible = False` | This tile starts hidden. | On the first call to `face()`, which checks visibility. |

**Try two tiles.** Put new secret tiles labeled M and N in a row.
Reveal only the first. The same loop prints `M?` because each tile
keeps its own visibility setting. The caller still needs only `face()`.

[Python · Inheritance](https://docs.python.org/3.11/tutorial/classes.html#inheritance)
· [The `super` built-in](https://docs.python.org/3.11/library/functions.html#super)

<p class="l01-practice"><strong>Try P13.3</strong> · In <code>practice/lesson13.md</code>, render a page of different components and verify the order after an edit.</p>

## Troubleshooting

| Symptom | First thing to check |
|---|---|
| Brackets still show an old face | Store the component, then call `face()` at draw time. A string saved during construction stays fixed. |
| Printing a face shows `bound method` | `tile.face` retrieves the method. Call `tile.face()` to get its result. |
| Rearranging one layout changes another | If `first is second` is true, both names reach one list. Copy the list before reversing it. |
| A change to one tile appears in both layouts | A shallow copy shares tiles. After a reversal, check `first[0] is second[-1]`. |
| An override calls itself repeatedly | A call to `self.face()` starts at the override. Use `super().face()` for the base behavior. |
| A tile fails only when revealed | Check that the subclass initializer calls `super().__init__(label)`. Only the visible branch reads the label. |

**Changing the border.** To offer parentheses as a display option,
let the square choose which characters surround the face. A visible
star and a hidden tile should then display as `(*)` and `(?)`. With the
original option, the same tiles should still display as `[*]` and `[?]`.
Checking both settings verifies that changing the border preserves the
tile's visibility rule.

## Assignments and submission

| Work in HW3 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson13.md` and `practice/lesson13.py` | `python check.py --practice 13` |
| Homework | `lesson13.md` and `lesson13.py` | `python check.py --lesson 13` |
| Full homework | Lessons 11–13 | `python check.py` |

**HW3 is due before class at Lesson 14.** Complete `DOCUMENTATION.md`,
commit and push your work, then verify the commit on GitHub.

**Next lesson** · [Algorithms, data structures, and efficiency](lesson14.ipynb).
**PEX1 is due before class at Lesson 15.**

(l13-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-13">
<summary><strong>How can a loop visit every tile on a board?</strong><span>Optional · Ungraded · 5 min</span></summary>

The {ref}`board with an empty row <l13-visit-a-board-one-row-at-a-time>`
stores tiles in rows. A caller spelling out the letters only cares
about the order of the tiles. Give the board a public rule for
iteration so that each caller can write `for tile in board`.

When `for tile in board` begins, Python calls the dunder method
[`__iter__`](https://docs.python.org/3.11/reference/datamodel.html#object.__iter__)
to get an iterator. Here the
method is a **generator**. The keyword `yield` sends one tile to
the caller and pauses the method. When the loop requests the next
tile, the method resumes where it left off.

```{code-cell} python
class Board:
    def __init__(self, rows):
        self.rows = rows

    def __iter__(self):
        for row in self.rows:
            for tile in row:
                yield tile

board = Board([["A", "B"], [], ["C", "D", "E"]])
for tile in board:
    print(tile, end="")
print()
print(list(board))
```

Expected output

```text
ABCDE
['A', 'B', 'C', 'D', 'E']
```

The empty row yields nothing. `list(board)` starts another pass with
a fresh iterator. The `end=""` argument keeps the letters together
on one line, and `print()` ends that line. Document this order as part of the interface.
If a caller needs row boundaries, offer a way to iterate over rows too.

**Try it.** Replace `yield tile` with `return tile`. Does the first loop still print the first letter?

<details class="beyond-answer">
<summary>Check your prediction</summary>

No. There is no longer a `yield`, so the method immediately returns
the string `"A"`. Python requires `__iter__` to return an iterator.
A string can be looped over, but it is not itself an iterator. The
`for` statement raises `TypeError` before the loop body runs.

</details>

[Python 3.11 · Special method names (dunder methods)](https://docs.python.org/3.11/reference/datamodel.html#special-method-names)
· [Generators](https://docs.python.org/3.11/tutorial/classes.html#generators)

</details>
