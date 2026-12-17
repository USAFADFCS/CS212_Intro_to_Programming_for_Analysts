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

**Complete Check 3 first.** HW3 was due before class. Keep the textbook
closed during the check and use the provided Python quick reference.
After submitting, close the assessment and accept the **HW4** Classroom50 invitation.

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
| **Interface** | The operations an object offers and the behavior callers can expect | A tile’s `face()` returns one printable character as a string. |
| **Abstraction** | Describing what a caller needs while leaving out implementation details | A board square requests a character from a tile. The tile can store it or compute it. |
| **Composition** | Building an object from other objects it uses | A square holds a tile and asks it for its face. |
| **Delegation** | Asking another object to perform part of an operation | `draw()` calls the tile’s `face()`. |
| **Inheritance** | Defining a specialized class that can use behavior from a base class | `Star` inherits from `Tile`. |
| **Override** | A subclass supplies its own version of an inherited method | `Star.face` returns `"*"`. |
| **Coupling** | How much one part of a program depends on details of another | A board that reads `tile.letter` depends on how the tile stores its face. |
| **Cohesion** | How closely the responsibilities within one part fit together | Flipping a tile and reporting its face both concern which side is showing. |
| **Shallow copy** | A new container holding references to the original items | Two layouts can arrange the same tiles in different orders. |

### Class syntax and method calls

| Syntax | How to read it |
|---|---|
| `class Star(Tile):` | Define `Star` as a subclass of `Tile`. |
| `self.tile = tile` | Store a reference to the supplied object on this instance. |
| `self.tile.face()` | Look up the stored object, then call its `face` method. |
| `super().face()` | In a subclass method, continue the search for `face` after that class. |
| `pass` | Leave a required block empty. A subclass can use inherited methods unchanged. |
| `first is second` | Check whether two expressions refer to the same object. |

(l13-review-composition)=
## Composition and inheritance

### Define the contract between the square and the tile

A puzzle board draws a row of squares. Each square supplies the brackets
around a character, and each tile decides which character to show.
When a player flips a tile, the next draw should show the new face.

The **abstraction** behind `face()` is the character showing on a tile.
The **contract** makes that idea precise enough for someone else to
write `Square.draw()` without seeing the tile’s code.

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
See [SWEBook §6.2.3 · Design guidelines for modules](https://www.swebook.org/chapters/06-design-and-architecture/index.html#623-design-guidelines-for-modules).

### Inherit tile behavior or store a tile

A star can take the place of a regular tile. Inheritance lets `Star`
specialize the behavior of `Tile`. A square has a different role.
Composition lets `Square` keep a reference to any tile that can supply
a face. The code in the two panels works together.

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
        return "[" + self.tile.face() + "]"
```

A `Square` can change which tile it displays without changing its class.
:::
::::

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

(swe-l13)=
### Draw a stored letter and a computed digit

A letter tile stores one character. A number tile shows the last
digit of a nonnegative integer. Predict the two strings the same
`Square.draw()` method builds.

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

On the first call, `self.tile.face()` reads the stored `"M"`. On the
second, `42 % 10` produces the integer 2 and `str` turns it into `"2"`.
Neither class inherits from `Tile`. Python looks up `face` on the object
that the square holds. Using an object through the operations it supports
is called **duck typing**.

Change `Digit(42)` to `Digit(40)`. The second square displays `[0]`
because the remainder is zero. If `Digit.face()` instead returned
`str(self.number)`, the result would be `[40]`. Python can concatenate
the strings, but the result now occupies four characters. Testing only
single-digit inputs would miss that violation.

### Separate squares can refer to the same die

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

| Construction | Before line 19 | After line 19 |
|---|---|---|
| Both squares receive `die` | `[3] [3]` | `[5] [5]` |
| The right square receives a new die | `[3] [3]` | `[5] [3]` |

Line 19 changes a single die. Both squares see the
change when they share that die because line 13 asks for a face on
**every** draw. With a new die on the right, only the left square sees
the change to 5. If the square saved `tile.face()` once during construction,
it would keep a string describing the old face.

The squares **share** a die. Remove one square and the other can still
display it. In Python, composing objects this way lets them share a
component. The class diagrams in [SWEBook §6.3.2 · Relationships between classes](https://www.swebook.org/chapters/06-design-and-architecture/index.html#632-relationships-between-classes)
use *composition* more narrowly. A part belongs to just one whole and
exists only as long as that whole does. The shared die fails both tests.

<p class="l01-practice"><strong>Try P13.1</strong> · Read a component’s current text.</p>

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

At line 9, the box still holds a reference to the
original list. Replace line 8 with `tokens.clear()`. Both names now
lead to the same empty list because `clear` mutates the existing object.
The identity test `box.contents is tokens` gives `False` after
`tokens = []` and `True` after `tokens.clear()`.

### Copy the layout while sharing the tiles

Two layouts should arrange the same physical tiles independently.
Reordering one layout should leave the other order intact. Changing
a letter on a shared tile should be visible from both layouts.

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

After the reversal, `first[0]` and `second[1]` both refer to tile 1.
Changing its letter affects both layouts.

:::{admonition} Browser experiment B · Rearrange a list, then edit a tile
:class: experiment

Predict both rows at lines 14 and 16. Then replace `second = first.copy()`
with `second = first`. Before line 15 runs, identify the tile now at
`first[0]` and predict which letter will disappear.
:::

```{code-cell} python
class Tile:
    def __init__(self, letter):
        self.letter = letter

    def face(self):
        return self.letter

def show(row):
    return "".join(tile.face() for tile in row)

first = [Tile("A"), Tile("B")]
second = first.copy()
second.reverse()
print(show(first), show(second))
first[0].letter = "Z"
print(show(first), show(second))
print(first is second, first[0] is second[-1])
```

On line 9, `tile.face() for tile in row` produces the strings one at
a time. The empty string in `"".join(...)` places no separator between
them. This makes each printed row a record of the tile order at that
moment.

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

If each layout needed independent letters too, it would need its own
tile objects. Test ordering and tile edits separately. Checking only
the initial printed rows would miss both kinds of accidental sharing.

[Python · Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

<p class="l01-practice"><strong>Try P13.2</strong> · Reorder a page of shared components.</p>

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

Both callers return `"M"` for the letter. The first raises
`AttributeError` for the digit because `Digit` has no `letter` attribute.
The second gets `"2"` from `face()`, and `"2".upper()` leaves it unchanged.

**Coupling** becomes visible when a detail changes. Rename
`self.letter` to `self._symbol` in both methods of `Letter`. The first
caller now fails even for the letter. The second caller and
`Square.draw()` still work because the contract of `face()` stayed the same.

**Cohesion** helps decide where a change belongs. If the board switches
from brackets to parentheses, change `Square.draw()` once. Putting
brackets in each `face()` would make every tile responsible for the
board’s formatting and break the one-character preview.
See [SWEBook §6.2.2 · Coupling and cohesion](https://www.swebook.org/chapters/06-design-and-architecture/index.html#622-coupling-and-cohesion).

### Reuse a base method with `super()`

A word tile displays the first letter of a lowercase English word.
A special tile capitalizes whichever letter the base class selects.
Predict the two faces for `"orbit"`.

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

`Word.face()` selects `"o"`. For the second call, Python finds the
override on `Capital` first. `super().face()` continues the search after
`Capital`, reaching `Word.face` with the same instance as `self`.
The base method selects `"o"` and the override converts it to `"O"`.

Change the index in `Word.face` from `0` to `-1`. Both tiles now use the
last letter, giving `t T`. If the override had repeated the selection
with `self._word[0].upper()`, the result would be `t O`. Delegating
selection to the base class keeps the two tiles consistent.

### Compare an override with an inherited method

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
print("".join(tile.face() for tile in row))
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

In the same cell as `Tile`, replace the old `Secret` definition with this
one. `super().__init__(label)` establishes the inherited label and the
next line gives this particular tile its own visibility setting. A fresh
`Secret("M")` now works in the row immediately. For example, put two
secret tiles labeled M and N in a row and make only the first visible.
The same loop prints `M?`. Each tile keeps its own visibility setting,
so the loop still needs only `face()`.

[Python · Inheritance](https://docs.python.org/3.11/tutorial/classes.html#inheritance)
· [The `super` built-in](https://docs.python.org/3.11/library/functions.html#super)

<p class="l01-practice"><strong>Try P13.3</strong> · Combine different components on one page.</p>

## Troubleshooting

| Symptom | First thing to check |
|---|---|
| Brackets still show an old face | Store the component, then call `face()` at draw time. A string saved during construction stays fixed. |
| The output contains `bound method` | Check for a missing pair of parentheses after the method name. |
| Rearranging one layout changes another | Compare the two list objects with `is` before editing either one. |
| A change to one tile appears in both layouts | Check which slots refer to the same tile. Decide whether that sharing is intentional. |
| An override calls itself repeatedly | Trace whether the call starts at `self` or continues with `super()`. |
| A new subclass instance raises `AttributeError` | Check that initialization sets every attribute needed by the first call. |

**Changing the border.** To offer parentheses as a display option,
let the square choose which characters surround the face. A visible
star and a hidden tile should then display as `(*)` and `(?)`. With the
original option, the same tiles should still display as `[*]` and `[?]`.
Checking both settings verifies that changing the border preserves the
tile's visibility rule.

## Assignments and submission

| Work in HW4 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson13.md` and `practice/lesson13.py` | `python check.py --practice 13` |
| Homework | `lesson13.md` and `lesson13.py` | `python check.py --lesson 13` |

**HW4 is due before class at Lesson 18.**

**Next lesson** · [Algorithms, data structures, and efficiency](lesson14.ipynb).
**PEX1 is due before class at Lesson 15.**
