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
After submitting, close the assessment and open your **HW4** Classroom50
repository in VS Code.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Construct programs with interacting objects and clearly defined interfaces.
2. Apply composition to model relationships between objects.
3. Interpret and extend an existing class without violating its defined interface.
4. Compare composition and simple inheritance and select an appropriate relationship.
5. Evaluate a class design for unnecessary coupling or exposed implementation details.
:::

## Vocabulary and built-ins

A puzzle board keeps track of where its tiles belong. Each tile decides
which character to show. If a player flips a tile, the board should display
the new character the next time it draws the puzzle. The tile stores its
current state. Each time the board draws a square, the square asks its
tile for the character to display.

| Term | Meaning | Example |
|---|---|---|
| **Interface** | The operations an object offers and the behavior callers can expect | `face()` returns one printable character as a string. |
| **Composition** | Building an object from other objects it uses | A square holds a tile and asks it for its face. |
| **Delegation** | Asking another object to perform part of an operation | `draw()` calls the tile’s `face()`. |
| **Inheritance** | Defining a specialized class that can use behavior from a base class | `Star` inherits from `Tile`. |
| **Override** | A subclass supplies its own version of an inherited method | `Star.face` returns `"*"`. |
| **Coupling** | How much one part of a program depends on details of another | A board that reads `tile.letter` depends on how the tile stores its face. |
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

Run each example independently with {ref}`Live Code <browser-live>`. For
practice, edit `practice/lesson13.py` in **HW4**. If you still need the
repository, see {ref}`Classroom50 setup <course-homework>`.

(l13-review-composition)=
## Composition and inheritance

### Define the contract between the square and the tile

Suppose a square surrounds a tile’s face with brackets. To produce `"[A]"`,
the square needs a string from the tile. It has no reason to know whether
the tile looked up a letter, converted a number or checked a visibility
setting. The **contract** for `face()` spells out what the caller must
supply and what the tile promises in return.

| Part of the contract | The tile’s promise | How the square uses it |
|---|---|---|
| Arguments | The method needs only the receiver. | The square calls `tile.face()`. |
| Return value | A string containing one printable character. | The square can concatenate it with `"["` and `"]"`. |
| State | The face showing at the time of the call. | A second draw reflects an intervening flip. |

The method name alone cannot capture that contract. A method that prints
`"A"` and implicitly returns `None` would show the right character in a
terminal. The square would then try to add `"["` and `None`, raising
`TypeError`. Returning the character lets the square build the result.

### Inherit tile behavior or store a tile

A star can take the place of a regular tile. Inheritance lets `Star`
specialize the behavior of `Tile`. A square has a different role.
Composition lets `Square` keep a reference to any tile that can supply
a face. Use the two definitions together.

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

### Share an interface across unrelated classes

Both shapes provide a `mark()` method. Predict the character the loop
prints for each shape, then check which class supplied it.

```{code-cell} python
class Circle:
    def mark(self):
        return "o"

class Cross:
    def mark(self):
        return "x"

for piece in [Circle(), Cross(), Circle()]:
    print(piece.mark())
```

Expected output

```text
o
x
o
```

The loop needs no edits. On line 10, Python looks up `mark` on the
current object. The first and last calls use the method defined on
`Circle`. The middle call uses the method defined on `Cross`. Using objects according to the
operations they support is often called **duck typing**.

Change the last `Circle()` on line 9 to `Cross()`. The third line of
output changes to `x`. Now remove the parentheses from `piece.mark()`
on line 10. Printing `piece.mark` shows a description of the bound method,
including the object it belongs to. Restore the parentheses to call
the method and obtain its character.

### Separate squares can refer to the same die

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

The die works here because `face()` returns a one-character string for
the values 3 and 5. Try assigning `die.value = 12`. Python can still
build `"[12]"`. The string `"12"` has the correct type but contains two
characters. That violates the one-character rule for a face and would
push the next square out of alignment.

<p class="l01-practice"><strong>Try P13.1</strong> in <code>practice/lesson13.md</code> to ask a component for its current text each time you use it.</p>

## Sharing objects and copying containers

### Mutating a list and rebinding a name

A box holds a list of tokens. Trace the two ways the program uses the
name `tokens` on lines 7 and 8. Predict the contents of each list after
those two statements.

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

<div class="object-visual" role="group" aria-label="Two separate lists, first and second, refer to the same two tile objects.">
  <div class="object-labels"><code>first</code><span>↘</span><code>second</code><span>↗</span></div>
  <div class="object-list"><span class="visual-caption">shared tiles</span><div class="slots"><span><small>tile 1</small><b>A</b></span><span><small>tile 2</small><b>B</b></span></div></div>
  <div class="object-binding"><code>first.copy()</code><strong>2 lists</strong><span>2 total tile objects</span></div>
</div>

A shallow copy creates a second set of list slots. Initially both lists
refer to the same tiles in the same order. Reversing one list moves the
references in that list’s slots. The tiles themselves have no knowledge
of their positions.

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

<p class="l01-practice"><strong>Try P13.2</strong> in <code>practice/lesson13.md</code> to change one page’s order while preserving the component objects.</p>

## Extending a class without changing its callers

### Design callers around the public operation

Suppose a new tile displays a digit computed from a number. Compare
what each function assumes about the tile's stored attributes.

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

The die in experiment A stores an integer in `value`. Calling the first
function with that die raises `AttributeError`. The second function
works because the die handles the conversion inside `face`. A useful
test of coupling is to change one object’s storage and count how many
callers must also change.

**Coupling** describes dependencies between objects. A square that
calls `face()` can use either tile without knowing how it stores a value.
**Cohesion** describes how closely the operations inside one object fit
together. Flipping a tile and reporting its face both concern the tile's
state. Drawing the brackets around it belongs to the square. See [SWEBook §6.2.2 · Coupling and cohesion](https://www.swebook.org/chapters/06-design-and-architecture/index.html#622-coupling-and-cohesion).

### Reuse a base method with `super()`

A counter reports a value. A specialized counter reports twice the base
value. Predict which method runs first in `Doubled().read()` and which
one supplies the number to multiply.

```{code-cell} python
class Counter:
    def read(self):
        return 3

class Doubled(Counter):
    def read(self):
        return 2 * super().read()

print(Counter().read(), Doubled().read())
```

Expected output

```text
3 6
```

The first number comes from a regular `Counter`. For the second number,
Python finds the override on `Doubled` first. On line 7, `super().read()`
continues the method search after `Doubled`, reaching `Counter.read`.
Inside that method, `self` is still the `Doubled` instance. The base
method returns 3 and the override doubles it.

Change the return value on line 3 to 5. Both printed values change to
reflect that edit, giving `5 10`. Calling `self.read()` on line 7 instead
would start the search at `Doubled` again. That method would keep
calling itself until Python raised `RecursionError`.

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

<p class="l01-practice"><strong>Try P13.3</strong> in <code>practice/lesson13.md</code> to produce a page from components with different ways of supplying text.</p>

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

Save your edits and run the checks from the **HW4 root**.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson13.md` and `practice/lesson13.py` | `python check.py --practice 13` |
| Graded homework | `lesson13.md` and `lesson13.py` | `python check.py --lesson 13` |

Complete the Lesson 13 entry in `DOCUMENTATION.md`. Commit and push
your progress, then verify the commit on GitHub. Finish any remaining
work outside class. **HW4 is due before class at Lesson 18.**

**Next lesson** · [Algorithms, data structures, and efficiency](lesson14.ipynb).
**PEX1 is due before class at Lesson 15.**
