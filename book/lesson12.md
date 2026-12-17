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

# Lesson 12 · Objects and classes

**PEX1 checkpoint** · Show working count validation, one accepted
record, one rejected record and at least one executable assertion.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Define a class that represents a domain entity using appropriate attributes and methods.
2. Instantiate and manipulate objects and distinguish classes from instances.
3. Encapsulate related state and behavior within a class.
4. Trace object state changes across method calls.
5. Determine when a class provides a clearer representation than independent variables or dictionaries.
:::

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Class** | A type that defines what its objects can do | `Pen` defines how a drawing pen responds to `draw`. |
| **Instance** | One object of a particular class | `red = Pen("red")` creates a pen and assigns it to `red`. |
| **Instance attribute** | A value stored on one object and accessed with a dot | `red.distance` records the distance drawn by one pen. |
| **Class attribute** | A value defined on the class that instances can share | `Pen.unit` gives the default unit for displaying lengths. |
| **State** | The values an object remembers between calls | A pen starts at zero and keeps the distance it has drawn. |
| **Method** | A function defined on a class that you can call through an object | `red.draw(6)` asks the red pen to draw. |
| **Encapsulation** | Keeping state together with the operations that maintain it | A pen updates its own distance each time a tool calls `draw`. |
| **Receiver** | The object that receives a method call | The receiver in `red.draw(6)` is the object named `red`. |
| **Alias** | A second name for the same object | After `selected = red`, either name reaches the same pen. |
| **Invariant** | A rule that must hold after each operation | Moving backward can decrease position, but total distance can never decrease. |

### Class syntax and special methods

| Syntax | How to read it |
|---|---|
| `class Pen:` | Define the type `Pen`. Indent the class body. |
| `def __init__(self, color):` | Initialize a newly created pen using the supplied color. |
| `self.color = color` | Save the argument on the current pen. |
| `def draw(self, delta):` | Define an instance method with one argument supplied by the caller. |
| `isinstance(red, Pen)` | Check whether `red` is an instance of `Pen` or one of its subclasses. |
| `selected is red` | Check whether both names refer to the very same object. |
| `def __str__(self):` | Define the text returned by `str(pen)` and used by `print(pen)`. |

`class`, `def` and `is` are Python keywords. `self` is a parameter
name by convention. Names such as `__init__` and `__str__` have two
underscores on each side because Python recognizes those exact spellings
for particular operations.

## From a record to a class

### Put the update rule in one place

A drawing program tracks the distance drawn by each pen. The signed
movement `delta` tells the pen how far to move and in which direction.
A stroke of `-6` moves six units left. Both `-6` and `6` add six to the
total distance. Compare where the two programs apply that rule.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} A record of one pen
:class-card: comparison-card

```python
red = {
    "color": "red",
    "distance": 0
}

delta = -6
red["distance"] += abs(delta)
```

The caller takes the absolute value. A second tool that adds `delta` directly would record a distance of −6.
:::
:::{grid-item-card} A pen with an operation
:class-card: comparison-card

```python
class Pen:
    def __init__(self, color):
        self.color = color
        self.distance = 0

    def draw(self, delta):
        self.distance += abs(delta)

red = Pen("red")
red.draw(-6)
```

The pen takes the absolute value. Every tool that calls `draw(-6)` adds 6 to the distance.
:::
::::

If you only need a color and a distance for one calculation, two
variables may be enough. A dictionary works well for a saved record
whose fields you read together. A class becomes useful when many
callers need the same operations to maintain related values.

**Encapsulation** gives the pen responsibility for updating its state.
The caller supplies the signed movement. The pen decides how to count
it. A caller can still bypass that rule by writing `red.distance = -20`.
Python allows the assignment even though it breaks the pen’s invariant.

### Creating and initializing an instance

Read the class on the right from the caller's perspective. The line
`red = Pen("red")` performs several steps.

| Step | What Python does | Result |
|---|---|---|
| Create | Make an instance of `Pen`. | A new object exists. |
| Initialize | Call `__init__` with the new object as `self` and `"red"` as `color`. | The object gains `color` and `distance` attributes. |
| Bind | Assign the instance to the name `red`. | The caller can use `red.color` and `red.distance`. |

The parameter `color` is local to the call. The attribute `self.color`
remains available after the call finishes. Replacing `self.color = color`
with `color = color` would assign the local parameter to itself. Nothing
would create a `color` attribute on the new pen, so reading `red.color`
would raise `AttributeError`.

The call `Pen("red")` produces an instance. The initializer itself
returns `None`. Let it reach the end of its body after the assignments.

### The receiver becomes `self`

<div class="syntax-strip" role="group" aria-label="red dot draw of 6 invokes Pen draw with red as self and 6 as delta."><code><span class="syntax-result">red</span>.<span class="syntax-iterate">draw</span>(<span class="syntax-select">6</span>)<br>Pen.<span class="syntax-iterate">draw</span>(<span class="syntax-result">red</span>, <span class="syntax-select">6</span>)</code><div class="syntax-key"><span class="syntax-result">receiver bound to self</span><span class="syntax-iterate">method on the class</span><span class="syntax-select">signed movement</span></div></div>

These are two ways to make **one** call. In the first form Python
supplies the receiver as the first argument. In the second you supply
it explicitly. Running both lines draws twice.

In this version, `draw` changes the pen and reaches the end of the
method. If you assign `result = red.draw(6)` on a fresh pen,
`red.distance` becomes `6` and `result` is `None`. Checking only
the returned value would miss the change to the object.

[Python · Classes and methods](https://docs.python.org/3.11/tutorial/classes.html)

(l12-review-state)=
## Independent instances and aliases

### Distinguish equal attributes from object identity

Predict both lines of output. Count how many times Python calls
`Ink(...)`, then count how many names refer to the resulting objects.

```{code-cell} python
class Ink:
    def __init__(self, shade):
        self.shade = shade

a = Ink("gray")
b = a
c = Ink("gray")
b.shade = "gold"
print(a.shade, b.shade, c.shade)
print(a is b, a is c)
```

Expected output

```text
gold gold gray
True False
```

Line 5 creates an instance. Line 6 gives it a second name. Line 7
creates another instance with the same initial shade. On line 8,
`b.shade = "gold"` changes the object that `a` also refers to.

```text
a ──┐
    ├──▶ Ink instance · shade = "gold"
b ──┘

c ─────▶ Ink instance · shade = "gray"
```

Replace `b = a` with `b = Ink(a.shade)`. Predict the two identity tests
and rerun the cell. The extra call creates a third object, so both
tests now print `False`. The initial shades still match. Line 8 changes
only the second object, and the first line of output becomes `gray gold gray`.

### Trace a method call through an alias

:::{admonition} Browser experiment A · Track a stroke through an alias
:class: experiment

Draw one box per call to `Pen(...)`. Add arrows for `red`, `blue` and
`selected`. Predict the three distances and the identity test. Change
`selected = red` to `selected = blue` and repeat the trace.
:::

```{code-cell} python
class Pen:
    def __init__(self, color):
        self.color = color
        self.distance = 0

    def draw(self, delta):
        self.distance += abs(delta)

red = Pen("red")
blue = Pen("blue")
selected = red
selected.draw(6)
red.draw(2)
print(red.distance, blue.distance, selected.distance)
print(selected is red)
```

| After statement | `red.distance` | `blue.distance` | `selected.distance` |
|---|---:|---:|---:|
| `selected = red` | 0 | 0 | 0 |
| `selected.draw(6)` | 6 | 0 | 6 |
| `red.draw(2)` | 8 | 0 | 8 |

The first run prints `8 0 8` and `True`. The two eights describe
one pen. After the edit, the first stroke goes to blue and the
second goes to red. You should see `2 6 6` and `False`.

**Rebinding and mutation.** In the original cell, keep `selected = red`
and add `selected = blue` just before the two print statements. Both
strokes have already changed the red pen. Rebinding `selected` changes
which pen that name points to. The output becomes `8 0 0` and `False`.
The pen distances stay at 8 and 0. Only the third lookup follows a
different arrow.

## Shared defaults and individual state

### Look up an instance setting or a class default

Each pen has its own color. The class supplies a default display unit
through `Pen.unit`. When Python reads `blue.unit`, it first checks for
an individual setting on `blue`. If it finds none, it uses `Pen.unit`.

:::{admonition} Browser experiment B · Change the default or one pen
:class: experiment

Predict each pair of units. Remove the line `blue.unit = "pt"` and
rerun. Track which object supplies each value.
:::

```{code-cell} python
class Pen:
    unit = "mm"

    def __init__(self, color):
        self.color = color

red = Pen("red")
blue = Pen("blue")
print(red.unit, blue.unit)
blue.unit = "pt"
print(red.unit, blue.unit)
Pen.unit = "px"
print(red.unit, blue.unit)
```

| After statement | Source of `red.unit` | Source of `blue.unit` | Printed pair |
|---|---|---|---|
| `blue = Pen("blue")` | Class default `"mm"` | Class default `"mm"` | `mm mm` |
| `blue.unit = "pt"` | Class default `"mm"` | Blue’s own `"pt"` | `mm pt` |
| `Pen.unit = "px"` | Class default `"px"` | Blue’s own `"pt"` | `px pt` |

Both pens existed before the last change. Red picks up the new
default because lookup still reaches the class. The individual
setting on blue **shadows** the class value. Remove that assignment
and the last pair becomes `px px`. Changing this label performs no
numerical conversion.

Suppose the initializer included `self.unit = Pen.unit`. That would
store the current value on each new pen. With the original assignment `blue.unit = "pt"` in place,
red would keep its own `"mm"` and blue its own `"pt"` even after
`Pen.unit` changed to `"px"`. A pen created afterward would start
with `"px"`.

### Create one list per instance or share a single list

A blank drawing pad needs its own collection of notes. Predict how
many lists the two calls to `Pad()` create and which list changes
when line 7 appends a note.

```{code-cell} python
class Pad:
    def __init__(self):
        self.notes = []

a = Pad()
b = Pad()
a.notes.append("outline")
print(a.notes, b.notes)
```

Expected output

```text
['outline'] []
```

Each call to `__init__` evaluates `[]` again. Even before the append,
`a.notes is b.notes` is `False`. Now replace the entire class definition
with these two lines and keep the remaining statements unchanged.

```python
class Pad:
    notes = []
```

The class body creates **one** list. Both lookups find it on the
class. The call to `append` changes that list, so both pads show
`['outline']`. Compare the two operations below.

| Operation | Effect with a shared class list |
|---|---|
| `a.notes.append("outline")` | Mutate the list that both pads can see. |
| `a.notes = ["outline"]` | Bind an individual list to `a` and leave the class list alone. |

Even when an attribute belongs to an instance, assigning it a list
supplied by the caller can leave two references to that same list.
Decide whether later changes by the caller should be visible to the
object. A shallow copy creates an independent outer list while
preserving references to its elements.

[Python · Class and instance variables](https://docs.python.org/3.11/tutorial/classes.html#class-and-instance-variables)
· [Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

(swe-l12)=
## Updating and displaying an object's state

A brush starts three pixels wide. A slider and a keyboard shortcut can
both request a new width. Each supplies an integer. The brush accepts
positive widths and keeps its last valid width if it rejects a request.
Predict what each call to `resize` returns and what the brush displays
afterward.

```{code-cell} python
class Brush:
    def __init__(self):
        self._width = 3

    def resize(self, width):
        if width <= 0:
            return False
        self._width = width
        return True

    def __str__(self):
        return f"Brush {self._width} px"

brush = Brush()
print(brush)
for width in [5, 0]:
    accepted = brush.resize(width)
    print(accepted, str(brush))
```

Expected output

```text
Brush 3 px
True Brush 5 px
False Brush 5 px
```

Both `print(brush)` and `str(brush)` use `__str__` to read the current
width. The first request stores 5. The second returns `False` **before**
the assignment, so the brush still reports 5. Change the second request
from 0 to 1 and the last line becomes `True Brush 1 px`. One pixel is the
smallest valid width.

The two controls need only `resize` and `str`. Keeping the choice of
how to store the width inside `Brush` is **information hiding**. The
leading underscore in `_width` signals that callers should leave it
alone. Python still permits direct access. A shortcut that writes
`brush._width = 0` skips the check and the next display says `Brush 0 px`.
See [SWEBook §6.2.1 · The modularity principle](https://www.swebook.org/chapters/06-design-and-architecture/index.html#621-the-modularity-principle).

[Python · The `__str__` method](https://docs.python.org/3.11/reference/datamodel.html#object.__str__)

<p class="l01-practice"><strong>Try P12.1</strong> · Create two independent cursors.</p>

## Keeping related values consistent

### Track position and total distance separately

The first `Pen` tracked distance. This version also remembers
its position on a line, starting at zero. A stroke’s **displacement**
changes the position by a signed amount. Its **distance** counts the
length of the stroke. A displacement of `-4` moves the pen four units
left and adds four to the distance.

| Call in sequence | Old position | Displacement | New position | Total distance |
|---|---:|---:|---:|---:|
| `pen.draw(6)` | 0 | +6 | 6 | 6 |
| `pen.draw(-4)` | 6 | −4 | 2 | 10 |
| `pen.draw(0)` | 2 | 0 | 2 | 10 |

The invariant is that the total distance never decreases. A second
useful check follows from starting at zero. The total distance must
be at least the absolute value of the current position. The two are
equal until the pen reverses direction. Here the first six units take
the pen to position 6. Retracing four units leaves the pen at 2 while
bringing the distance to 10.

:::{admonition} Browser experiment C · Return a value and retain state
:class: experiment

Predict the final display and the values appended to `positions`.
Change the second displacement from `-4` to `-9`. Compare the sign
of the position with the sign of the distance.
:::

```{code-cell} python
class Pen:
    def __init__(self):
        self.position = 0
        self.distance = 0

    def draw(self, delta):
        self.position += delta
        self.distance += abs(delta)
        return self.position

    def __str__(self):
        return f"at {self.position}, drew {self.distance}"

pen = Pen()
positions = []
for delta in [6, -4, 0]:
    positions.append(pen.draw(delta))
print(positions)
print(pen)
```

The original run prints `[6, 2, 2]` followed by `at 2, drew 10`.
With `-9`, the result becomes `[6, -3, -3]` followed by
`at -3, drew 15`. Lines 7–8 update two attributes of one object.
Adding `-9` to position 6 takes the pen three units left of zero.
Adding `abs(-9)` to the distance counts all nine units traveled.
Line 9 returns just the position, which the caller saves on line 17.

With the original strokes, replace `abs(delta)` with `delta`. The caller
still collects `[6, 2, 2]` in `positions`, but the distance drops from
6 to 2 on the second stroke. A check of `positions` alone would pass.
Checking `pen.distance == 10` catches the error.

<p class="l01-practice"><strong>Try P12.2</strong> · Check cursor movement at an edge.</p>

### Save a reference or a snapshot

The caller in experiment C keeps a list of positions. Suppose you want
to reconstruct what the pen showed after the first stroke. Compare
two ways of recording that moment, each starting with a fresh pen
from experiment C.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Keep the object
:class-card: comparison-card

```python
pen = Pen()
pen.draw(6)
saved = pen
pen.draw(-4)
print(saved.position)
```

This prints `2`. Both names still reach the same pen.
:::
:::{grid-item-card} Keep the position
:class-card: comparison-card

```python
pen = Pen()
pen.draw(6)
saved = pen.position
pen.draw(-4)
print(saved)
```

This prints `6`. The saved integer still describes the first stroke.
:::
::::

The right-hand example works because integers are immutable. A pair
of integers in a tuple can preserve two measurements at once. A tuple
containing a changing pen would still refer to that pen. Saving the
same pen after every stroke would make all entries show its final
state. Record the values at the time of each stroke to preserve a
history.

<p class="l01-practice"><strong>Try P12.3</strong> · Compare the start and end of a trail.</p>

## Troubleshooting

| Symptom | What to inspect |
|---|---|
| A constructor rejects the arguments you supplied | Check the spelling and indentation of `__init__` and the order of parameters after `self`. |
| A method gets one more argument than expected | Check whether its definition includes `self` and whether the caller passed the receiver twice. |
| An attribute is missing after construction | Check for an assignment to a local variable where you needed `self.name`. |
| Changing one object appears to change another | Test `a is b` first. If the objects differ, check whether their mutable attributes refer to one shared object. |
| A change to the class default has no effect | Look for an instance attribute with the same name. |
| Printing an object reports that `__str__` returned `None` | Return a string from the method. A `print` call alone produces no string for the caller. |
| The return value looks right but the next call fails | Trace the stored attributes immediately before and after each call. |

**Diagnose shared notes.** Two distinct pads can share one list.
If `a is b` is `False` but `a.notes is b.notes` is `True`, inspect
where the list came from. A single `notes = []` in the class body
creates one list for all pads that use the default. An initializer
that assigns `self.notes = notes` stores the caller's list, so check
whether both calls received the same list. To give every new pad its
own empty list, create it inside `__init__`.

## Assignments and submission

| Work in HW3 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson12.md` and `practice/lesson12.py` | `python check.py --practice 12` |
| Homework | `lesson12.md` and `lesson12.py` | `python check.py --lesson 12` |
| Full homework | All graded lessons | `python check.py` |

**HW3 is due before class at Lesson 13.**

**Next lesson** · [Composition and interfaces](lesson13.ipynb).
**Check 3** opens Lesson 13 and covers material through Lesson 12.
Have the **provided Python quick reference** ready.
