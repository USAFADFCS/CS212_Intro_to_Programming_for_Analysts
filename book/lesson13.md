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

**Complete Check 3 first.** Keep the TeachBook closed during the check.
Use the provided Python quick reference.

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
| **Cohesion** | How closely the responsibilities within one part fit together | A timer’s `start`, `stop` and `reset` methods all manage elapsed time. Sending an email belongs elsewhere. |
| **Composition** | Building an object from other objects it uses | A weather station holds a thermometer object. You can replace that instrument and keep the station. |
| **Contract** | What a caller must supply, what it receives and which state may change | A password checker takes a string, returns `True` or `False` and must never print the password. |
| **Coupling** | How much one part of a program depends on details of another | A report reads `person.last_name` directly. Renaming that attribute to `surname` requires a change to the report. |
| **Duck typing** | Using an object through the operations it supports | A function that calls `items.append(3)` can accept a list or your own object with a compatible `append` method. |
| **Generator** | An iterator that computes values on demand and remembers where it paused | Given `g = (n * 2 for n in [3, 4])`, `next(g)` gives `6`. Now `list(g)` gives only `[8]`. |
| **Inheritance** | Defining a specialized class that can use behavior from a base class | If your `Truck` class inherits from `Vehicle`, a truck can use the `start` method defined in `Vehicle`. |
| **Interface** | The public attributes and operations an object offers its callers | A file offers `read()` and `close()`. A caller can read the contents and close the file without knowing how data is stored. |
| **Override** | A subclass supplies its own version of an inherited method | A `Cat` subclass of `Animal` defines its own `speak` method. Calling `speak()` on a cat now returns `"meow"`. |
| **Shallow copy** | A new container holding references to the original items | With `a = [[1]]` and `b = a.copy()`, `b[0].append(2)` changes the shared inner list. Both outer lists now show `[[1, 2]]`. |
| **Subclass** | The class that extends a base class | In `class Truck(Vehicle):`, `Truck` is the subclass. It can add a cargo limit while keeping the start method from `Vehicle`. |

### Class syntax and method calls

| Syntax | How to read it |
|---|---|
| `class Truck(Vehicle):` | Start a new class, `Truck`, that inherits the methods of your existing `Vehicle` class. |
| `self.sensor = sensor` | In a station’s initializer, store a reference to the supplied sensor so later methods can use it. |
| `self.clock.reset()` | In a display method, find the clock stored on this display and ask that clock to reset itself. |
| `type(x) is int` | For `x = True`, the exact type is `bool`, so this gives `False`. |
| `isinstance(True, int)` | This returns `True` because `bool` is a subclass of `int`. Python accepts subclasses in this check. |
| `items: list[object]` | Annotate a name for a list that can hold different kinds of objects, such as `[3, "A"]`. The hint alone creates no list. |
| `a is b` | With `a = [3]` and `b = a.copy()`, this gives `False`. Copying made a distinct list. |
| `names.reverse()` | For `names = ["Li", "Jo"]`, the method changes the list to `["Jo", "Li"]` and returns `None`. |
| `next(items, None)` | If `items = (n for n in [5])`, the first call gives `5`. With no values left, the second call gives the default `None`. |
| `super().speak()` | Suppose `Cat` inherits from `Animal` and overrides `speak`. Inside `Cat.speak`, this calls `Animal.speak` on the same cat. Calling `self.speak()` there would start the override again. |
| `super().__init__(label)` | Suppose `Button` inherits from `Control`. Inside `Button.__init__`, this runs `Control.__init__` on the new button so it can store a label such as `"Save"`. |
| `pass` | As the entire indented body of `class Truck(Vehicle):`, this does nothing. A truck can use your `Vehicle` methods unchanged. |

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

(define-the-contract-between-the-square-and-the-tile)=
### Specify a method contract

A caller needs the character showing on a tile. It can ignore whether
the tile stores a letter or computes a digit. Hiding that detail behind
`face()` gives both kinds of tile one useful **abstraction**.
The signature `def face(self) -> str:` tells the caller to expect a
string. A type hint leaves its length unspecified, and Python does
not check the hint at runtime. The **contract** fills in the details
someone writing `Square.draw()` needs. For example, `"12"` is a string,
yet `[12]` would occupy four spaces on a board that allows only three.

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

(inherit-tile-behavior-or-store-a-tile)=
### Choose between inheritance and composition

| Relationship | Question to ask | Example |
|---|---|---|
| **Inheritance** | Can a specialized object keep the base type’s promises? | A `Star` is a kind of `Tile`. Its `face()` still returns one character. |
| **Composition** | Can another object do part of this job? | A `Square` holds a tile and asks it for a face. Its own `draw()` returns three characters. |

A star can replace a tile because
`"*"` fits the one-character space. The bordered drawing `"[*]"` wouldn’t
fit there. Give the square a tile of its own and let the square decide
when to add brackets.

- **Inheritance.** Read `class Star(Tile):` as “Star inherits from Tile.”
  Python looks for `face` on `Star` first. If it finds a new version,
  that **override** runs. Otherwise the search continues to `Tile`.
- **Composition.** The square holds a tile. It asks that tile for the
  character with `self.tile.face()`. Passing this part of the work to
  another object is **delegation**.

Predict which method supplies the character each time the square is drawn.

```{code-cell} python
class Tile:
    # Set a default face.
    def face(self):
        return "."

class Star(Tile):
    # Override the base method.
    def face(self):
        return "*"


class Square:
    def __init__(self, tile):
        # Keep a link to the tile.
        self.tile = tile

    def draw(self):
        # Ask for the face.
        face = self.tile.face()
        return "[" + face + "]"


square = Square(Star())
print(square.draw())

# Replace the tile inside the existing square.
square.tile = Tile()
print(square.draw())
```

Expected output

```text
[*]
[.]
```

Neither `Tile` nor `Star` needs to remember a value in this example.
Both inherit the default initializer from `object`, the base of all
Python classes. Calling `Star()` still creates a fresh star. The call
needs no arguments. `Square` defines an initializer that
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

The two `draw()` calls return `"[*]"` and `"[.]"`. The two `print`
statements display `[*]` and `[.]`. Both calls to `draw()`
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
(draw-a-stored-letter-and-a-computed-digit)=
### Call a common method on unrelated classes

With [**duck typing**](https://docs.python.org/3.11/glossary.html#term-duck-typing),
a caller relies on the operations an object supports. Here a square
can display any tile that honors the `face()` contract.

A letter tile stores one printable character. A number tile shows the
last digit of a nonnegative integer. The caller supplies inputs that meet
those rules. Neither initializer validates its input. Predict the two
strings `Square.draw()` builds for `Letter("M")` and `Digit(42)`.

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
        # Use the supplied character as the face.
        return self.letter


class Digit:
    def __init__(self, number):
        self.number = number

    def face(self):
        # Convert the final digit to a single character.
        return str(self.number % 10)


class Square:
    def __init__(self, tile):
        self.tile = tile

    def draw(self):
        # Leave the choice of character to the tile.
        return "[" + self.tile.face() + "]"


# The caller uses the same operation for both kinds of tile.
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
object the square holds.
An `isinstance(tile, Tile)` check would reject both working objects.

**Replace `Digit(42)` in the loop with `Digit(40)`.** The remainder is zero, so the second square shows
`[0]`. If `Digit.face()` returned `str(self.number)`, the square
would show `[40]`. The strings join successfully, yet the result takes
four characters. A single-digit input would hide the error.

(l13-test-a-replacement-through-the-caller)=
### Test a replacement through the caller

A caller should get the same border with either kind of tile. A player
should also be able to redraw the board without changing a tile. Check each
square twice to catch a change that only shows up on the second draw.

```{code-cell} python
class Letter:
    def __init__(self, letter):
        self.letter = letter

    def face(self):
        # Use the supplied character as the face.
        return self.letter


class Digit:
    def __init__(self, number):
        self.number = number

    def face(self):
        # Trace the value used for this draw and the next.
        digit = str(self.number % 10)
        # self.number += 1
        return digit


class Square:
    def __init__(self, tile):
        self.tile = tile

    def draw(self):
        # Leave the choice of character to the tile.
        return "[" + self.tile.face() + "]"


# Pair each test object with the text the square should display.
cases = [(Letter("M"), "[M]"), (Digit(42), "[2]")]
for tile, expected in cases:
    square = Square(tile)
    # Check repeated draws on the same square.
    assert square.draw() == expected
    assert square.draw() == expected
    print(expected, "passed both draws")
```

Expected output

```text
[M] passed both draws
[2] passed both draws
```

**Uncomment `self.number += 1` in `Digit.face` and rerun.** This edit
advances the number after computing the current digit.

The first draw of the digit still returns `"[2]"`. The second returns
`"[3]"` and fails the second assertion. The player made no move between
draws. The test exposed a change in state through the public result,
without reading any tile attributes. Remove `self.number += 1` and
rerun the cell to check that both draws now agree.

(separate-squares-can-refer-to-the-same-die)=
### Trace a shared object across instances

Recall {ref}`Lesson 12 on aliases and state <l12-trace-a-method-call-through-an-alias>`.
Two names can reach the same pen. Two objects can also hold references
to the same part. When that part changes, who sees the change?

A die can serve as a tile because its `face()` returns the number
showing as a single character. Two squares can ask the same die for
its current face.

:::{admonition} Browser experiment A · Substitute a different part
:class: experiment

Count the calls to `Die()` and `Square(...)`. Predict both printed lines.
Then change `right = Square(die)` to `right = Square(Die())` and run it again. Track
which square displays each die.
:::

```{code-cell} python
class Die:
    def __init__(self):
        self.value = 3

    def face(self):
        # Supply the current value as text.
        return str(self.value)


class Square:
    def __init__(self, tile):
        self.tile = tile

    def draw(self):
        # Ask for the face at drawing time.
        return "[" + self.tile.face() + "]"


# Give both squares the same die.
die = Die()
left = Square(die)
right = Square(die)
print(left.draw(), right.draw())

# Change the die, then redraw both squares.
die.value = 5
print(left.draw(), right.draw())
```

Expected output

```text
[3] [3]
[5] [5]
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

Both versions print `[3] [3]` first. `die.value = 5` changes a single die.
When both squares share that die, the second line reads `[5] [5]`
because `draw()` asks for a face on **every** draw. With a new die on
the right, the second line reads `[5] [3]`. If each square saved the
string from `tile.face()` only at construction,
the second line would still read `[3] [3]` in both versions. A saved
string can’t tell you when someone rolls the die again.

**Who owns the die?** Remove one square and the other can still display
the shared die. The class diagrams in [SWEBook §6.3.2 · Relationships between classes](https://www.swebook.org/chapters/06-design-and-architecture/index.html#632-relationships-between-classes)
use *composition* more narrowly than our general design rule of building
an object from parts. The diagram terms distinguish who owns a part.

| Diagram term | Can two objects share the part? | How long does the part exist? |
|---|---|---|
| Composition | One whole owns the part at a time. | When the whole goes away, so do the parts it still owns. |
| Aggregation | Yes, as with the die here. | The part can exist independently. |

Both arrangements can use `self.tile = tile` in Python. To determine
which relationship you intend, ask whether the tile should continue to
exist when its square goes away. A reference alone cannot tell you that.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P13.1</strong></a> · Check whether a quotation reflects an edit to its source.</p>

## Sharing objects and copying containers

### Mutating a list and rebinding a name

Just as a square can hold a reference to a die, a box can hold a
reference to a list of tokens. Trace the difference between changing
the original list with `append` and assigning a new list to `tokens`.
Predict what the box still holds.

```{code-cell} python
class Box:
    def __init__(self, contents):
        # Keep a reference to the caller's list.
        self.contents = contents


tokens = ["A"]
box = Box(tokens)

# Edit the list, then assign a new list to the name.
tokens.append("B")
tokens = []

print(box.contents, tokens)
```

Expected output

```text
['A', 'B'] []
```

| Just after | `tokens` | `box.contents` | `tokens is box.contents` |
|---|---|---|---|
| `box = Box(tokens)` | `['A']` | `['A']` | Yes |
| `tokens.append("B")` | `['A', 'B']` | `['A', 'B']` | Yes |
| `tokens = []` | `[]` | `['A', 'B']` | No |

At the final `print`, the box still holds a reference to the original list.
Replace `tokens = []` with `tokens.clear()`. Now the program prints `[] []`.
Both names lead to the same empty list because `clear` mutates the existing object.
The identity test `box.contents is tokens` gives `False` after
`tokens = []` and `True` after `tokens.clear()`.

(l13-copy-the-layout-while-sharing-the-tiles)=
(copy-the-layout-while-sharing-the-tiles)=
### Trace a shallow copy of a list of objects

A puzzle editor shows a row as the player sees it and a second preview
in reverse order. Reversing the preview must leave the player’s row
alone. Correct a letter, though, and both views should show the edit.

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

Predict the two rows of letters. Then replace `second = first.copy()`
with `second = first`. Before assigning `"Z"`, identify the tile now at
`first[0]` and predict which letter will disappear.
:::

```{code-cell} python
class Letter:
    def __init__(self, letter):
        self.letter = letter

    def face(self):
        # Let each tile supply its current character.
        return self.letter


def show(row):
    # Combine the faces in the order they appear.
    return "".join([tile.face() for tile in row])


first = [Letter("A"), Letter("B")]

# Reorder the copy before comparing the two rows.
second = first.copy()
second.reverse()
print(show(first), show(second))

# Edit a tile after the order has changed.
first[0].letter = "Z"
print(show(first), show(second))

# Check the identity of both the lists and the tiles.
print(first is second, first[0] is second[-1])
```

Expected output

```text
AB BA
ZB BZ
False True
```

Each call to `show` reads the letters in their current order, so the
two lines of text record the rows before and after the edit.

| What you inspect | `second = first.copy()` | `second = first` |
|---|---|---|
| Lists after reversing `second` | `AB BA` | `BA BA` |
| Tile changed by `first[0].letter = "Z"` | The one that began as A | The one that began as B |
| Lists after the edit | `ZB BZ` | `ZA ZA` |
| Final identity checks | `False True` | `True False` |

The first identity check compares whole lists. The second compares
a tile at the start of one list with a tile at the end of the other.
With a shallow copy, reversing `second` put the original A tile at
`second[-1]`. In the alias version there is only one list, so its first
and last slots still hold distinct tiles.

**What if the layouts need independent letters too?** Follow the
deep-copy example from Lesson 4.

1. Add `from copy import deepcopy` above `class Letter` in experiment B.
2. Change the assignment just before `second.reverse()` to `second = deepcopy(first)`.
3. Compare the two rows after the edit. The first print still gives
   `AB BA`. The second gives `ZB BA` and the identity checks give
   `False False`. Testing only the original order would miss the
   difference between the two kinds of copy.

[Python · Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P13.2</strong></a> · Reorder a page while sharing its components and preserving the caller’s list.</p>

(l13-generators)=
(read-a-generator-expression-inside-a-call)=
### Generator expressions and lazy evaluation

If a method supplies a sequence of values, can its caller read them
twice? That depends on the object the method returns.

Recall {ref}`the list and the total in Lesson 5 <l05-generators>`.
A list comprehension `[expression for item in items]` computes and
stores every result immediately. A generator expression
`(expression for item in items)` defers each calculation until a caller
asks for that result. This is **lazy evaluation**.

Use `next` to request one value, just as you did with
{ref}`an open file in Lesson 3 <l03-streaming>`. The generator keeps
its position. A loop or `list` picks up where `next` stopped.

```{code-cell} python
values = [3, 4]
saved = [n * 2 for n in values]
doubles = (n * 2 for n in values)

# Ask for the first result, then change the unread input.
print(next(doubles))
values[1] = 5

# Compare the saved results with what the generator can still supply.
print(saved)
print(list(doubles))
print(list(doubles))
```

Expected output

```text
6
[6, 8]
[10]
[]
```

| Call | What happened? |
|---|---|
| `next(doubles)` | Python doubled 3 and paused before reading the second item. |
| `print(saved)` | The list already holds 6 and 8. Editing `values` leaves those numbers alone. |
| First `list(doubles)` | The second item is now 5. Only its double, 10, remains. |
| Second `list(doubles)` | The generator is **exhausted**. There is nothing left to collect. |

A generator can save memory when the caller processes one item at a
time because it avoids building an intermediate list. Calling `list` on it stores all remaining results. If a caller
needs indexing or several passes over the same answers, keeping a list
is often simpler.

**How does a generator function work?** Use a function with `yield` when
producing the next value takes several steps. For example, `return total`
ends a call, while `yield total` supplies the current total and pauses
the function with its local variables intact. {ref}`Step through a running total <l13-beyond>`
to see what survives each pause.

**Application to a class interface.** Suppose each tile in a row
provides a `face()` method that returns one character. The display
function can ask each tile for that character as it joins the row.
As with `sum`, the parentheses of the call surround the generator
expression.

```{code-cell} python
class Letter:
    def __init__(self, letter):
        self.letter = letter

    def face(self):
        # Let the caller read this tile's character.
        return self.letter


def show(row):
    # Each call creates a fresh generator over the row.
    return "".join(tile.face() for tile in row)


row = [Letter("A"), Letter("B")]

# Consume one face before joining the remaining characters.
faces = (tile.face() for tile in row)
print(next(faces))
print("".join(faces))

# Display the whole row twice.
print(show(row), show(row))
```

Expected output

```text
A
B
AB AB
```

The first request consumes `"A"`, so `"".join(faces)` sees only `"B"`.
Both calls to `show` start at the first tile because each creates a new
generator over the same list.

[Python tutorial · Generator expressions](https://docs.python.org/3.11/tutorial/classes.html#generator-expressions)

(l13-visit-a-board-one-row-at-a-time)=
(visit-a-board-one-row-at-a-time)=
### Count items per row with nested loops

For this count, represent each tile by the character it shows. The
board has three rows of letters, including one empty row. The string
`"ABCDE"` would preserve the letters but lose the row boundaries. Keep
one list per row so the board can report how many tiles belong to each. A **nested loop** is a loop inside
another loop. The outer loop picks a row. The inner loop visits every
tile in that row before the outer loop moves on.

Recall {ref}`Lesson 5 on counting items <l05-counting-items-and-adding-values>`.
We need a count for each row and a running count for the whole board.
Predict how many times the `print` line runs. What will it show for
the empty row?

```{code-cell} python
board = [["A", "B"], [], ["C", "D", "E"]]

# Keep this count across all rows.
board_count = 0

for row in board:
    # Start a fresh count even for an empty row.
    row_count = 0
    for tile in row:
        row_count += 1
        board_count += 1

    # Compare the current row with the running total.
    print(row, row_count, board_count)
```

Expected output

```text
['A', 'B'] 2 2
[] 0 2
['C', 'D', 'E'] 3 5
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
predict which two lines of output will change.

The empty row now prints `[] 2 2`. It inherits the first row’s count
because nothing resets `row_count`. The last line becomes
`['C', 'D', 'E'] 5 5`. Both counters have counted the entire board.

## Extending a class without changing its callers

### Design callers around the public operation

The board needs an uppercase preview of a tile. One caller assumes that
every tile stores a string in `letter`. The other needs only `face()` to
return a string. Which caller can handle a digit?

```{code-cell} python
class Letter:
    def __init__(self, letter):
        self.letter = letter

    def face(self):
        # Use the supplied character as the face.
        return self.letter


class Digit:
    def __init__(self, number):
        self.number = number

    def face(self):
        # Convert the final digit to a single character.
        return str(self.number % 10)


def display_direct(tile):
    # Read the letter directly.
    return tile.letter.upper()


def display_face(tile):
    # Ask the tile for its face.
    return tile.face().upper()


for tile in [Letter("m"), Digit(42)]:
    # Keep the second caller available even if the first lookup fails.
    try:
        direct = display_direct(tile)
    except AttributeError:
        direct = "AttributeError"
    print(direct, display_face(tile))
```

Expected output

```text
M M
AttributeError 2
```

**Test what each caller depends on.** Rename `self.letter` to
`self._symbol` in both methods of `Letter` for the last comparison.

| Input | Caller reads `letter` | Caller asks for `face()` |
|---|---|---|
| `Letter("m")` | `"M"` | `"M"` |
| `Digit(42)` | `AttributeError`. No `letter` exists. | `"2"`. Calling `upper()` leaves the digit unchanged. |
| `Letter("m")` after the rename | `AttributeError` | `"M"` |

**Coupling** shows up when a storage detail changes. The second
caller and `Square.draw()` still work because the contract of
`face()` stayed the same. The direct assignment `first[0].letter = "Z"`
in experiment B would also need revision. If many callers need to edit a
letter, give them a method for that operation and keep the assignment
inside `Letter`.

**Cohesion** helps decide where a change belongs. If the board switches
from brackets to parentheses, change `Square.draw()` once. Putting
brackets in each `face()` would make every tile responsible for the
board’s formatting and break the one-character preview.
See [SWEBook §6.2.2 · Coupling and cohesion](https://www.swebook.org/chapters/06-design-and-architecture/index.html#622-coupling-and-cohesion).

### Reuse a base method with `super()`

A word tile displays the first letter of a nonempty lowercase English word.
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
        # Use the first character as the default face.
        return self._word[0]


class Capital(Word):
    def face(self):
        # Reuse the base implementation, then capitalize its result.
        return super().face().upper()


# Compare both versions on the same word.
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

**Change the index in `Word.face` from `0` to `-1`.** Which letter does
`Capital` use? Compare that result with a second run in which
`Capital.face` returns `self._word[0].upper()`.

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

Predict the row for a hidden tile. Set `hidden.visible = True`
and run again. Set `hidden.visible = False` for the final trial.
Keep `class Secret(Tile):` and replace everything in its body, including
`def face(self):`, with one indented `pass`. Which class now supplies `face`?
:::

```{code-cell} python
class Tile:
    def __init__(self, label):
        self.label = label

    def face(self):
        # Show the label stored during initialization.
        return self.label


class Secret(Tile):
    def face(self):
        # Use the inherited face only when the tile is visible.
        if self.visible:
            return super().face()
        return "?"


# Set visibility before the first draw.
hidden = Secret("M")
hidden.visible = False
row = [Tile("A"), hidden, Tile("Z")]

# Ask each object for the character it should show.
print("".join([tile.face() for tile in row]))
```

Expected output

```text
A?Z
```

| Definition and state | Middle tile’s method call | Printed row |
|---|---|---|
| Override, hidden | The override returns a question mark. | `A?Z` |
| Override, visible | `super().face()` asks `Tile` for the label. | `AMZ` |
| Subclass body contains only `pass` | Python finds `face` on `Tile`. | `AMZ` |

A visible tile with the override and a tile with only `pass` both show
`AMZ`. Compare the first and last runs with `hidden.visible = False`.
The override gives `A?Z` and the inherited method still gives `AMZ`. Only the
override reads `visible`. A test that reveals every tile would miss a
broken hiding rule.

### Initialize every attribute the first call needs

In experiment C, put the original `Secret.face` method back in place of
`pass`. Delete the line `hidden.visible = False` and rerun the cell. When Python evaluates
`self.visible` in the condition, the missing attribute raises `AttributeError`. A caller
who knew how to construct a regular `Tile` would now have to learn an
extra step. Give `Secret` an initializer that establishes the default.

```{code-cell} python
class Tile:
    def __init__(self, label):
        self.label = label

    def face(self):
        # Show the label stored during initialization.
        return self.label


class Secret(Tile):
    def __init__(self, label):
        # Let the base class store the label on this object.
        super().__init__(label)
        # Give every new tile an initial visibility setting.
        self.visible = False

    def face(self):
        if self.visible:
            # Reuse the ordinary tile's face once it becomes visible.
            return super().face()
        return "?"


# Draw immediately, without asking the caller to initialize visibility.
hidden = Secret("M")
row = [Tile("A"), hidden, Tile("Z")]
print("".join(tile.face() for tile in row))
```

Expected output

```text
A?Z
```

Now `Secret("M")` calls `Secret.__init__`. Python doesn’t automatically
run both initializers. The call to `super().__init__(label)` is what
lets `Tile` store the label on this same object.

| Initializer line | What it sets | When a missing line would cause `AttributeError` |
|---|---|---|
| `super().__init__(label)` | `self.label` holds `"M"`. | On reveal. The hidden tile can display `?` without reading its label. |
| `self.visible = False` | This tile starts hidden. | On the first call to `face()`, which checks visibility. |

**Try two tiles.** Replace the `hidden` and `row` assignments with
`row = [Secret("M"), Secret("N")]` and `row[0].visible = True`.
Keep the original `print` line. It displays `M?` because each tile
keeps its own visibility setting. The code that draws the row still
needs only `face()`.

[Python · Inheritance](https://docs.python.org/3.11/tutorial/classes.html#inheritance)
· [The `super` built-in](https://docs.python.org/3.11/library/functions.html#super)

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P13.3</strong></a> · Render different components together and verify their order after an edit.</p>

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| A square still shows an old face | Construction saved the face as a string. | Look for a stored tile reference. Check that `draw` calls `face()` on each draw. |
| Printing a face shows `bound method` | `tile.face` retrieves the method itself. | Compare `print(tile.face)` with `print(tile.face())`. |
| Reversing one layout changes another | Both names refer to the same list. | Check `first is second`. Try `second = first.copy()` before reversing. |
| Changing a tile affects both layouts | A shallow copy shares the tiles. | After reversing the copy, test `first[0] is second[-1]`. |
| An override calls itself repeatedly | `self.face()` starts at the same override. | Inspect the call inside `face`. Use `super().face()` to reach the base behavior. |
| A tile fails only when revealed | The visible branch reads an uninitialized label. | Check that the subclass initializer calls `super().__init__(label)`. |

**Changing the border.** To offer parentheses as a display option,
let the square choose which characters surround the face. A visible
star and a hidden tile should then display as `(*)` and `(?)`. With the
original option, the same tiles should still display as `[*]` and `[?]`.
Checking both settings verifies that changing the border preserves the
tile's visibility rule.

## Practice and preparation

**Ungraded practice.** In HW3, follow `practice/lesson13.md` and edit `practice/lesson13.py`.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW3 | Follow `lesson13.md` and complete `lesson13.py`. Submit Lessons 11–13 with `DOCUMENTATION.md`. | Due before class at [Lesson 14](lesson14.ipynb) |
| PEX1 | Use the submission checklist in the PEX1 `README.md`. Submit separately from HW3. | Due before class at Lesson 15 |

(l13-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-13">
<summary><strong>How does a generator remember a running total?</strong><span>Optional · Ungraded · 5 min</span></summary>

A gate records 4 arrivals in the first minute, 3 in the second and 5 in
the third. How can a function update a display after each minute
without storing a list of every total so far?

A **generator function** contains `yield`. Calling it creates an
iterator without running the body. Each `next` runs the body until
`yield` supplies a value. The function pauses there, keeping its loop
position and local variables. The next request resumes just after
`yield`. An ordinary `return` would end the call.

```{code-cell} python
def running_totals(counts):
    total = 0
    for count in counts:
        total += count

        # Send the current total to the caller and pause.
        yield total


totals = running_totals([4, 3, 5])

# Request one total, then check what remains after each pass.
print(next(totals))
print(list(totals))
print(list(totals))
```

Expected output

```text
4
[7, 12]
[]
```

Why does the first list start at 7? The first call to `next` already
took 4. The generator kept `total = 4`, so it adds 3 to 4 when
`list` asks for the next value.

**Predict the fourth call.** Step through one `next` at a time.
After the display reaches 12, what will another `next` do? Then
choose **next() then list()** to replay the code above. The trace
uses the original counts. **Back** reviews a previous step. In Python,
call `running_totals` again to start a fresh pass.

<div id="generator-trace" class="algorithm-trace" data-trace="totals" role="group" aria-label="Step through a generator that tracks arrivals">
<p>Creating the generator leaves the body waiting. The first three calls to <code>next(totals)</code> yield 4, 7 and 12. The fourth reaches the end and raises <code>StopIteration</code>. In the example above, <code>list</code> collects 7 and 12 and handles that signal. A second <code>list</code> finds no remaining values.</p>
</div>

**Try it.** Change the middle count to zero. Predict both lists
before you run the edited cell.

<details class="beyond-answer">
<summary>Check your prediction</summary>

The three lines show `4`, `[4, 9]` and `[]`. A minute with no arrivals
still produces a total. The loop adds zero and reaches `yield` again.

</details>

**Apply it to a class.** A board holds rows of letters. A caller wants
to visit every tile in row order, skipping empty rows. When a loop starts,
Python calls the board’s [`__iter__` method](https://docs.python.org/3.11/reference/datamodel.html#object.__iter__)
to get an iterator. Making that method a generator function gives each
new loop its own pass.

```{code-cell} python
class Board:
    def __init__(self, rows):
        self.rows = rows

    def __iter__(self):
        # Visit every tile in one row before moving to the next.
        for row in self.rows:
            for tile in row:
                yield tile


board = Board([["A", "B"], [], ["C", "D", "E"]])

# Each call asks the board for a fresh iterator.
print(list(board))
print(list(board))
```

Expected output

```text
['A', 'B', 'C', 'D', 'E']
['A', 'B', 'C', 'D', 'E']
```

Both calls start at `"A"`. The board keeps its rows and supplies a new
generator each time. By contrast, `list(totals)` asks the **same**
generator for whatever it has left.

[Python tutorial · Generators](https://docs.python.org/3.11/tutorial/classes.html#generators)
· [Python · next](https://docs.python.org/3.11/library/functions.html#next)
· [Python · Special method names](https://docs.python.org/3.11/reference/datamodel.html#special-method-names)

</details>
