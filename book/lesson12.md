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

A drawing program has two pens. Each pen remembers its own color and
distance drawn. Both use the same unit for display. A class gives you
a place to define which values belong to each pen, which defaults they
share and how a stroke changes the drawing.

| Term | Meaning | Example |
|---|---|---|
| **Class** | A type that defines what its objects can do | `Pen` defines the operation `draw`. |
| **Instance** | One object of a particular class | `red = Pen("red")` creates a pen and assigns it to `red`. |
| **Instance attribute** | A value stored on one object and accessed with a dot | `red.distance` records the distance drawn by one pen. |
| **Class attribute** | A value defined on the class that instances can share | `Pen.unit` gives the default unit for displaying lengths. |
| **State** | The values an object remembers between calls | A pen starts at zero and keeps the distance it has drawn. |
| **Method** | A function defined on a class that you can call through an object | `red.draw(6)` asks the red pen to draw. |
| **Receiver** | The object that receives a method call | The receiver in `red.draw(6)` is the object named `red`. |
| **Alias** | A second name for the same object | After `selected = red`, either name reaches the same pen. |
| **Invariant** | A rule that must hold after each operation | Moving backward can decrease position, but total distance can never decrease. |

### Class syntax and special methods

| Syntax | How to read it |
|---|---|
| `class Pen:` | Define the type `Pen`. Indent the class body. |
| `def __init__(self, color):` | Initialize a newly created pen using the supplied color. |
| `self.color = color` | Save the argument on the current pen. |
| `def draw(self, length):` | Define an instance method with one argument supplied by the caller. |
| `isinstance(red, Pen)` | Check whether `red` is an instance of `Pen` or one of its subclasses. |
| `selected is red` | Check whether both names refer to the very same object. |
| `def __str__(self):` | Define the text returned by `str(pen)` and used by `print(pen)`. |

`class`, `def` and `is` are Python keywords. `self` is a parameter
name by convention. Names such as `__init__` and `__str__` have two
underscores on each side because Python recognizes those exact spellings
for particular operations.

Open **HW3** in VS Code. Write practice code in `practice/lesson12.py`.
The graded file `lesson12.py` is in the repository root. Each
{ref}`Live Code <browser-live>` cell defines the version of the class
that it needs. Run each cell from the top when you change a definition.
See {ref}`Homework and practice checks <course-homework>` for the repository workflow.

## From a record to a class

### Put the update rule in one place

The two programs below both record a single stroke of length 6.
In the first, the caller decides how to change the distance. In the
second, the caller supplies the length and the pen updates itself.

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

red["distance"] += 6
```

`red["distance"]` increases from 0 to 6. Every caller that repeats this assignment must follow the same rule.
:::
:::{grid-item-card} A pen with an operation
:class-card: comparison-card

```python
class Pen:
    def __init__(self, color):
        self.color = color
        self.distance = 0

    def draw(self, length):
        self.distance += length

red = Pen("red")
red.draw(6)
```

`red.distance` increases from 0 to 6. Three different tools can call `draw` and share one implementation.
:::
::::

If you only need a color and a distance for one calculation, two
variables may be enough. A dictionary works well for a saved record
whose fields you read together. A class becomes useful when many
callers need the same operations to maintain related values.

**Encapsulation** means giving an object responsibility for its own
state and the operations that maintain it. In the class above a caller
can still write `red.distance = -20`. Using `red.draw(...)` gives all
callers one place to apply the drawing rule. You can change that rule
later without rewriting every caller.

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

<div class="syntax-strip" role="group" aria-label="red dot draw of 6 invokes Pen draw with red as self and 6 as length."><code><span class="syntax-result">red</span>.<span class="syntax-iterate">draw</span>(<span class="syntax-select">6</span>)<br>Pen.<span class="syntax-iterate">draw</span>(<span class="syntax-result">red</span>, <span class="syntax-select">6</span>)</code><div class="syntax-key"><span class="syntax-result">receiver bound to self</span><span class="syntax-iterate">method on the class</span><span class="syntax-select">length argument</span></div></div>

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

    def draw(self, length):
        self.distance += length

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

Color and distance belong to each pen. A display unit is a useful
shared default because a canvas can change how it labels all the
pens at once. Give the class an attribute called `unit`. Record
a separate value on a pen only if it needs its own display setting.

<div class="object-visual" role="group" aria-label="Pens red and blue have distances eight and zero. Both use class attribute Pen.unit, initially millimeters."><div class="object-labels"><code>red</code><span>→</span><code>blue</code><span>→</span></div><div class="object-list"><span class="visual-caption">distance per pen</span><div class="slots"><span><small>red</small><b>8</b></span><span><small>blue</small><b>0</b></span></div></div><div class="object-binding"><code>Pen.unit</code><strong>"mm"</strong><span>shared display unit</span></div></div>

For these ordinary data attributes, reading `red.unit` looks first
on `red`. If there is no individual setting, Python continues to
`Pen.unit`. Assigning `red.unit` creates or replaces a value on
`red`. Assigning `Pen.unit` changes the class default.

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

| After statement | Class default | Individual setting on blue | Printed pair |
|---|---|---|---|
| `blue = Pen("blue")` | `"mm"` | None set | `mm mm` |
| `blue.unit = "pt"` | `"mm"` | `"pt"` | `mm pt` |
| `Pen.unit = "px"` | `"px"` | `"pt"` | `px pt` |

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

## Displaying an object's current state

A brush description should reflect the current width. Trace the two
calls to `__str__` and predict which value of `self.width` each reads.

```{code-cell} python
class Brush:
    def __init__(self, width):
        self.width = width

    def __str__(self):
        return f"Brush {self.width} px"

brush = Brush(3)
print(brush)
brush.width = 5
print(str(brush))
```

Expected output

```text
Brush 3 px
Brush 5 px
```

The first `print` asks for the string form of `brush`. Line 6 reads
the current width when `__str__` runs. Line 10 changes the width.
The second call uses `str(brush)` explicitly and gets a newly computed
string. The caller decides whether to print, save or combine it with
other text.

Change line 10 to `brush.width = 12`. The second line becomes
`Brush 12 px` because `__str__` reads the current attribute each time.
If the initializer had saved the whole description once and `__str__`
returned that stored text, the report would still say `Brush 3 px`.
Computing the description on demand keeps the report consistent with
the width used to draw.

[Python · The `__str__` method](https://docs.python.org/3.11/reference/datamodel.html#object.__str__)

<p class="l01-practice"><strong>Try P12.1</strong> in <code>practice/lesson12.md</code> to place independent cursors and display their current settings.</p>

## Keeping related values consistent

### Track position and total distance separately

A pen can move backward while its total distance drawn increases.
A **displacement** includes direction. A **distance** counts the length
of a stroke in either direction. For a one-dimensional drawing, a
displacement of `-4` moves the pen four units left and adds four to
the distance.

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

Try removing `abs` on line 8. The positions are unchanged, but the
total distance now decreases on a backward stroke. This is a defect
that a test of only the return values would miss. Check the state
as well as the result of a method call.

<p class="l01-practice"><strong>Try P12.2</strong> in <code>practice/lesson12.md</code> to move a cursor and check both coordinates when one reaches an edge.</p>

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

<p class="l01-practice"><strong>Try P12.3</strong> in <code>practice/lesson12.md</code> to record a trail and compare the starting position with the final one.</p>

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

Save your changes and run the checks from the **HW3 root**.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson12.md` and `practice/lesson12.py` | `python check.py --practice 12` |
| Graded homework | `lesson12.md` and `lesson12.py` | `python check.py --lesson 12` |

Complete the Lesson 12 assistance entry and the Task 12.2 boundary
check in `DOCUMENTATION.md`. Run `python check.py` for both lessons.
Commit and push your work, then verify the commit and files on GitHub.
**HW3 is due before class at Lesson 13.**

**Next lesson** · [Composition and interfaces](lesson13.ipynb).
**Check 3** opens Lesson 13 and covers material through Lesson 12.
Have the **provided Python quick reference** ready.
