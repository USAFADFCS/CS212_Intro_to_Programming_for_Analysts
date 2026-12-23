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

**PEX1 checkpoint** · Demonstrate count validation and show one accepted
record and one rejected record. Run one completed test pair from
`test_student.py`. Show the condition you changed and the expected result
you checked for each call.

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
| **Class attribute** | A value defined on the class that instances can share | `Pen.style` sets the default line style for pens. |
| **State** | The values an object remembers between calls | A pen starts at zero and keeps the distance it has drawn. |
| **Method** | A function defined on a class that you can call through an object | `red.draw(6)` asks the red pen to draw. |
| **Encapsulation** | Keeping state together with the operations that maintain it | A pen updates its own distance each time a tool calls `draw`. |
| **Receiver** | The object that receives a method call | The receiver in `red.draw(6)` is the object named `red`. |
| **Alias** | A second name for the same object | After `selected = red`, either name reaches the same pen. |
| **Invariant** | A condition that holds after initialization and after each operation | For a pen starting at zero, total distance is at least the absolute value of its position. |

(l12-how-python-calls-dunder-methods)=
### How Python calls dunder methods

**Dunder** is short for **double underscore**. Read `__init__` as
“dunder init.” There are two underscores on each side of the name.
In {ref}`Lesson 11 on the main guard <l11-top-level-statements-and-the-main-guard>`,
`__name__` held a module’s name. Here, `__init__` and
`__str__` are **special methods** that let a class define how its
objects respond to familiar Python operations.

Python calls these methods **implicitly**. You write the operation,
and Python calls the corresponding method for you.

- **Create a pen.** When you write `red = Pen("red")`, Python creates a
  pen and calls `__init__` to set its color and starting distance.
- **Display a brush.** Later in this lesson, `print(brush)` uses
  `__str__` to get the text to display. The method returns a string
  and `print` displays it.

A call like `red.draw(-6)` is **explicit**. You name the method
`draw` yourself. Look for both kinds of calls in the first `Pen` example.

### Class syntax and special methods

| Syntax | How to read it |
|---|---|
| `class Pen:` | Define the type `Pen`. Indent the class body. |
| `def __init__(self, color):` | Initialize a newly created pen using the supplied color. |
| `self.color = color` | Save the argument on the current pen. |
| `self.notes: list[str] = []` | Create an empty list on this instance. The annotation describes the items the list will hold. |
| `def draw(self, delta):` | Define an instance method with one argument supplied by the caller. |
| `self.draw(delta)` | Call another method on the same instance. Python supplies `self`. |
| `Pen.style = "dashed"` | Set the default on the class. |
| `blue.style = "dotted"` | Give this instance its own setting. |
| `type(red) is Pen` | Check whether the exact class of `red` is `Pen`. |
| `selected is red` | Check whether both names refer to the very same object. |
| `def __str__(self):` | Return a string describing the current object for `str(brush)` and `print(brush)`. |

`class`, `def` and `is` are Python keywords. `self` is a parameter
name by convention. Python recognizes the exact spelling of each special
method. If you write `_init_` with only one underscore on each side,
Python treats it as an ordinary method. In the first example,
`Pen("red")` would then raise `TypeError` because the class has no
initializer that accepts a color.

## Choosing a representation

### Put the update rule in one place

In {ref}`Lesson 11 on reusable settings <l11-reuse-settings-for-multiple-calls>`,
each `TextWrapper` remembered its own width. This time you will write
the class. What should each object remember between calls?

A drawing program records how far a pen travels along a line. The sign
of `delta` gives the direction. A stroke of `-6` moves six units left
and adds six to the total distance. For one pen and one calculation,
independent variables are enough.

```python
color = "red"
distance = 0
delta = -6
distance += abs(delta)
print(color, distance)
```

This prints `red 6`. With several pens, each needs its own color and
distance. A dictionary can keep those values together. A function can
apply the same rule to any such record. Compare that design with a
class that defines the update as a method.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Dictionary and function
:class-card: comparison-card

```python
def draw(pen, delta):
    pen["distance"] += abs(delta)


red = {
    "color": "red",
    "distance": 0
}
draw(red, -6)
print(red["distance"])
```

`draw` receives the record explicitly. It expects a `"distance"` key
whose value is a number.
:::
:::{grid-item-card} Class and method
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
print(red.distance)
```

`Pen("red")` calls `__init__` implicitly and sets the distance to 0.
The explicit call `red.draw(-6)` adds 6. The last line prints the
integer `red.distance`, so Python never needs to convert the pen
itself to text.
:::
::::

Both programs print `6`. A second stroke of `2` brings either total to
`8`. Both designs keep the arithmetic in one place.

- **Dictionary and function** · A good fit for processing existing records.
- **Class** · Useful when you repeatedly create independent objects
  that need a valid starting state and shared rules for updates.

**Encapsulation** gives the pen responsibility for updating its state.
The caller supplies the signed movement. The pen decides how to count
it. Python still allows `red.distance = -20`. This direct assignment
bypasses the rule and creates an invalid total.

(l12-design)=
### Design a class from its responsibilities

Suppose the drawing program also needs to report where a stroke ends.
After moving six units right and four left, the pen is two units from
the origin but has drawn ten units. One number can no longer answer
both questions.

Use these six decisions to plan the expanded `Pen`. The same decisions
apply when you design a different class.

| Step | Design decision | Application to the pen |
|---|---|---|
| 1 | Name the object and its job. | One pen tracks its strokes on a line. The drawing program chooses which pen to use. |
| 2 | Identify what it must remember. | Store its color, current position and total distance. Start both measurements at zero. |
| 3 | Name the operations. | Draw a stroke, draw out and back, and describe the current state. |
| 4 | State the rules that must hold. | Distance never decreases. It must always cover at least the distance from the origin. |
| 5 | Decide what the caller supplies and receives. | The caller supplies a signed movement. The expanded `draw` returns the new position. |
| 6 | Choose calls that could expose a mistake. | Draw forward, reverse direction, then move zero units. Check each return value and the stored measurements. |

This approach applies [SWEBook §6.2.3 · Design guidelines for modules](https://www.swebook.org/chapters/06-design-and-architecture/index.html#623-design-guidelines-for-modules)
to a single class. Give the object a clear responsibility and keep the
set of operations a caller must learn small.

### Read a class diagram

A **class diagram** separates the name, attributes and operations.
Read `position: int` as “each pen remembers an integer position.”
The arrow in `draw(delta: int) → int` gives the type of the result.
The diagram lists the arguments a caller supplies, so `self` is implicit.

<div class="pen-design" role="group" aria-label="Class diagram of the expanded Pen and a sample instance after two strokes">
<div class="pen-class">
<strong>Pen</strong>
<div><small>Instance attributes</small><code>color: str</code><code>position: int</code><code>distance: int</code></div>
<div><small>Operations</small><code>draw(delta: int) → int</code><code>draw_out_and_back(delta: int) → None</code><code>__str__() → str</code></div>
</div>
<div class="pen-example">
<strong>One instance after two strokes</strong>
<div><code>red = Pen("red")</code><code>red.draw(6)</code><code>red.draw(-4)</code></div>
<div><small>Values after the second stroke</small><code>red.color      → "red"</code><code>red.position   → 2</code><code>red.distance   → 10</code></div>
</div>
</div>

The class describes every pen. The values on the right describe one
pen at one moment. The next examples isolate individual parts of the
design. Experiment C puts the movement rules together.

[SWEBook §6.3.1 · Representing a class](https://www.swebook.org/chapters/06-design-and-architecture/index.html#631-representing-a-class)

## Creating an object and calling a method

### Creating and initializing an instance

In the first, distance-only version of `Pen`, the line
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

### Read a method signature with type hints

In a starter file you may see `def __init__(self, color: str) -> None:`.
The return hint describes the initializer. To see what the caller gets,
follow the two calls separately.

| Expression in the caller | What runs | Value the caller receives |
|---|---|---|
| `red = Pen("red")` | Python creates the pen and calls `__init__` on it. | `red` names the new `Pen`. |
| `result = red.draw(6)` | The distance-only method updates `red.distance`. | `result` is `None`. |

After you define `Pen`, you can use its name in another function’s
signature. For example, `def distance_so_far(pen: Pen) -> int:` tells
the caller to pass an existing pen and expect an integer. The body
could simply be `return pen.distance`. Passing `red` after the two calls
above would give `6`. As with other hints, Python does not check the
argument type for you at runtime.

### The receiver becomes `self`

<div class="syntax-strip" role="group" aria-label="red dot draw of 6 invokes Pen draw with red as self and 6 as delta."><code><span class="syntax-result">red</span>.<span class="syntax-iterate">draw</span>(<span class="syntax-select">6</span>)<br>Pen.<span class="syntax-iterate">draw</span>(<span class="syntax-result">red</span>, <span class="syntax-select">6</span>)</code><div class="syntax-key"><span class="syntax-result">receiver bound to self</span><span class="syntax-iterate">method on the class</span><span class="syntax-select">signed movement</span></div></div>

These are two ways to make **one** call. In the first form Python
supplies the receiver as the first argument. In the second you supply
it explicitly. Running both lines draws twice.

**Trace `result = red.draw(6)` on a fresh pen.** The distance-only
method reaches the end of its body. Check both effects.

- **On the pen**, `red.distance` becomes `6`.
- **In the caller**, `result` is `None`. This value alone hides the
  change to the pen.

**Without parentheses**, `red.draw` gives a **bound method** that
remembers the receiver. Save `stroke = red.draw` and call `stroke(-4)`
later. The stroke still goes to the red pen.

[Python tutorial §9.3.4 · Method objects](https://docs.python.org/3.11/tutorial/classes.html#method-objects)

(l12-review-state)=
## Independent instances and aliases

(l12-distinguish-equal-attributes-from-object-identity)=
### Distinguish equal attributes from object identity

Recall {ref}`Lesson 4 on aliases <l04-which-list-does-the-assignment-change>`.
**Count the objects before tracing the names.**

| What happens | How many pens? | Which distance changes? |
|---|---|---|
| Call `Pen("red")` twice | Two pens, both red and starting at zero | A stroke on one leaves the other at zero. |
| Create `red`, then assign `selected = red` | One pen with two names. Assignment calls no initializer. | A stroke through either name changes the same pen. |

Step through the six statements below. Read the **names** on each pen,
then check the distance bars. Watch both totals when the last line
changes the selection.

<div class="l04-map pen-demo" data-pen-trace role="group" aria-label="Step through assignments and strokes on two pens">
<div class="pen-trace-grid">
<div class="l04-controls" hidden>
<strong>After statement</strong>
<div role="group" aria-label="Show the state after this line">
<button type="button">red = Pen("red")</button>
<button type="button">blue = Pen("blue")</button>
<button type="button">selected = red</button>
<button type="button">selected.draw(6)</button>
<button type="button">red.draw(2)</button>
<button type="button">selected = blue</button>
</div>
</div>
<div class="pen-objects">
<div class="pen-object" data-pen="red"><strong>Pen 1</strong><code>color = "red"</code><span>Names</span><code data-names>red, selected</code><span>Distance</span><b data-distance>6</b><div class="pen-meter" aria-hidden="true"><i></i></div></div>
<div class="pen-object" data-pen="blue"><strong>Pen 2</strong><code>color = "blue"</code><span>Names</span><code data-names>blue</code><span>Distance</span><b data-distance>0</b><div class="pen-meter" aria-hidden="true"><i></i></div></div>
</div>
</div>
<div role="status" aria-atomic="true">After selected.draw(6), red and selected both name Pen 1. Its distance is 6. Pen 2 is still at zero.</div>
</div>

A call like `selected.draw(6)` **mutates** the object. Every name for
that object now gives the same distance. The last statement **rebinds**
the name `selected`. Neither pen moves, and the eight units already
drawn stay with the red pen.

[Python tutorial §9.1 · Names and objects](https://docs.python.org/3.11/tutorial/classes.html#a-word-about-names-and-objects)

(l12-trace-a-method-call-through-an-alias)=
### Trace a method call through an alias

:::{admonition} Browser experiment A · Track a stroke through an alias
:class: experiment

This program stops after step 5 of the trace. Predict the three
distances and the identity test. Then change `selected = red` to
`selected = blue` before either stroke and rerun.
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

Restore `selected = red` and add `selected = blue` just before the two
print statements. This is step 6. The output becomes `8 0 0` and
`False` because the first two strokes happened before the new selection.

## Shared defaults and individual state

### Look up an instance setting or a class default

A drawing sets a default line style for all its pens. A particular
pen can have its own style. For the ordinary data attributes here,
Python looks for `style` on the instance first. When the instance
has no such attribute, the lookup continues on the class.

Start with two solid lines. Give blue a dotted line, then change the
class default to dashed. Compare the **source** under each line.
Switch blue back to the default to see it follow the class again.

<div class="l04-map pen-demo" data-pen-lookup role="group" aria-label="Change the class default and the blue pen's individual setting">
<div class="l04-controls" hidden>
<div role="group" aria-label="Class default"><span>Class default</span><button type="button" data-style="solid" aria-pressed="true">Solid</button><button type="button" data-style="dashed" aria-pressed="false">Dashed</button></div>
<div role="group" aria-label="Blue pen setting"><span>Blue pen</span><button type="button" data-style="" aria-pressed="true">Use default</button><button type="button" data-style="dotted" aria-pressed="false">Dotted</button></div>
</div>
<div class="l04-operation"><strong>Class</strong><code data-class-style>Pen.style = "solid"</code></div>
<div class="pen-styles">
<div data-pen="red"><strong>Red pen</strong><code>red.style</code><i aria-hidden="true"></i><span>Instance setting</span><code>None set</code><span>Source</span><b>Pen.style</b></div>
<div data-pen="blue"><strong>Blue pen</strong><code>blue.style</code><i aria-hidden="true"></i><span>Instance setting</span><code data-own-style>None set</code><span>Source</span><b data-source>Pen.style</b></div>
</div>
<div role="status" aria-atomic="true">Both pens read the class default. Both lines are solid.</div>
</div>

:::{admonition} Browser experiment B · Change the default or one pen
:class: experiment

Predict each pair of styles. Then comment out `blue.style = "dotted"`
and rerun. Compare the last pair with the diagram.
:::

```{code-cell} python
class Pen:
    style = "solid"

    def __init__(self, color):
        self.color = color

red = Pen("red")
blue = Pen("blue")
print(red.style, blue.style)
blue.style = "dotted"
print(red.style, blue.style)
Pen.style = "dashed"
print(red.style, blue.style)
```

| After statement | Source of `red.style` | Source of `blue.style` | Printed pair |
|---|---|---|---|
| `blue = Pen("blue")` | Class | Class | `solid solid` |
| `blue.style = "dotted"` | Class | Instance | `solid dotted` |
| `Pen.style = "dashed"` | Class | Instance | `dashed dotted` |

The blue pen’s own setting **shadows** the class attribute. Python
finds the instance value first. Without that assignment the final
pair becomes `dashed dashed`. Both pens already existed when the
default changed.

A different design would put `self.style = Pen.style` in `__init__`.
That copies the current setting onto each new pen. With the dotted
override restored, the last pair would be `solid dotted`. Only a pen
created after the change would start with `"dashed"`.

[Python tutorial §9.3.5 · Class and instance variables](https://docs.python.org/3.11/tutorial/classes.html#class-and-instance-variables)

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

Each call to `__init__` evaluates `[]` again. Writing
`self.notes: list[str] = []` on line 3 also creates a fresh list for
each pad. The hint describes the intended contents. The assignment creates
the attribute. Writing only `self.notes: list[str]` would leave it
without a value, so the later `append` would raise `AttributeError`.

Even before the append,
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

### Decide who owns a list supplied by the caller

Suppose a pad starts with notes from a draft. Should clearing the draft
also erase the pad? A live view of the draft should reflect the change.
An independent pad should keep its starting notes.

Compare these assignments inside `__init__`. Both store an instance
attribute. The difference is which list that attribute names.

| Assignment | What the pad holds | After the caller clears the list |
|---|---|---|
| `self.notes = notes` | A reference to the caller’s list | The pad is empty. |
| `self.notes = notes.copy()` | A new outer list with the same items | The pad keeps the starting notes. |

`clear()` removes every item from the existing list. Predict the two
printed lists, then change the assignment to use `notes.copy()`.

```{code-cell} python
class Pad:
    def __init__(self, notes):
        self.notes = notes

draft = ["outline", "shade"]
pad = Pad(draft)
draft.clear()
print(draft)
print(pad.notes)
```

The first run prints `[]` twice. Both names reach the list that
`clear()` emptied. With the copy, `draft` still prints as `[]` but
`pad.notes` prints as `['outline', 'shade']`. A shallow copy is enough
for these strings. A list of mutable objects would still share its
elements with the original.

To remove and keep just one item, use `pop`. Each row below starts
with a fresh `notes = ["outline", "shade", "label"]`.

| Expression | Returned item | List afterward |
|---|---|---|
| `notes.pop(0)` | `"outline"` | `["shade", "label"]` |
| `notes.pop(1)` | `"shade"` | `["outline", "label"]` |
| `notes.pop()` | `"label"` | `["outline", "shade"]` |

An index outside the list raises `IndexError`. On an empty list even
`pop()` raises it. Check whether the list has an item before removing
one if an empty list is an expected input.

[Python tutorial §5.1 · More on lists](https://docs.python.org/3.11/tutorial/datastructures.html#more-on-lists)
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

`Brush()` calls `__init__` implicitly. You call `resize` explicitly.
Both `print(brush)` and `str(brush)` use `__str__` to report the stored
width. Follow that width through the two requests.

<figure class="lesson-flow">
<figcaption>Why does the last line still say <code>Brush 5 px</code>?</figcaption>
<ol>
<li><strong>Create</strong><span><code>__init__</code> stores 3. The first display reads <code>Brush 3 px</code>.</span></li>
<li><strong><code>resize(5)</code></strong><span>The request succeeds. Store 5 and return <code>True</code>.</span></li>
<li><strong><code>resize(0)</code></strong><span>Return <code>False</code> before assignment. The stored 5 survives.</span></li>
</ol>
</figure>

**Change the second request from 0 to 1.** One pixel is the smallest
valid width. The last line becomes `True Brush 1 px`.

**Information hiding** lets both controls use `resize` and `str` while
`Brush` decides how to store the width. The underscore in `_width`
signals that callers should leave it alone. Python permits direct access,
so `brush._width = 0` skips the check and produces `Brush 0 px`.

See [SWEBook §6.2.1 · The modularity principle](https://www.swebook.org/chapters/06-design-and-architecture/index.html#621-the-modularity-principle).

[Python · The `__str__` method](https://docs.python.org/3.11/reference/datamodel.html#object.__str__)

<p class="l01-practice"><strong>Try P12.1</strong> · In <code>practice/lesson12.md</code>, create two cursors and check which symbol each displays when the default changes.</p>

## Keeping related values consistent

### Track position and total distance separately

The first `Pen` tracked distance and `draw` returned `None`. The
expanded class from the diagram also remembers position, starting at
zero. Its `draw` returns the new position. In Lesson 11 terms, adding
that return value changes the behavior a caller can observe.

A stroke’s **displacement**
changes the position by a signed amount. Its **distance** counts the
length of the stroke. A displacement of `-4` moves the pen four units
left and adds four to the distance.

| Call in sequence | Old position | Displacement | New position | Total distance |
|---|---:|---:|---:|---:|
| `pen.draw(6)` | 0 | +6 | 6 | 6 |
| `pen.draw(-4)` | 6 | −4 | 2 | 10 |
| `pen.draw(0)` | 2 | 0 | 2 | 10 |

**Check the pen two ways.**

- **Across calls**, total distance can only stay the same or increase.
  Check the last column from top to bottom.
- **Within one row**, a pen starting at zero must satisfy
  `distance >= abs(position)`. This **invariant** uses only the current
  state.

Distance equals the magnitude of position until the pen reverses.
On the second stroke, retracing four units leaves the pen at 2 after
traveling 10 units in all.

:::{admonition} Browser experiment C · Return a value and retain state
:class: experiment

Predict the final display and the values appended to `positions`.
Change the second displacement from `-4` to `-9`. Compare the sign
of the position with the sign of the distance.
:::

```{code-cell} python
class Pen:
    def __init__(self, color):
        self.color = color
        self.position = 0
        self.distance = 0

    def draw(self, delta):
        self.position += delta
        self.distance += abs(delta)
        return self.position

    def draw_out_and_back(self, delta):
        self.draw(delta)
        self.draw(-delta)

    def __str__(self):
        return f"at {self.position}, drew {self.distance}"

pen = Pen("red")
positions = []
for delta in [6, -4, 0]:
    positions.append(pen.draw(delta))
print(positions)
print(pen)
```

The original run prints `[6, 2, 2]` followed by `at 2, drew 10`.
With `-9`, the result becomes `[6, -3, -3]` followed by
`at -3, drew 15`. Lines 8–9 update two attributes of one object.
Adding `-9` to position 6 takes the pen three units left of zero.
Adding `abs(-9)` to the distance counts all nine units traveled.
Line 10 returns just the position, which the caller saves on line 22.

### Call one method from another

A drawing tool can trace a line and immediately return along it.
In `draw_out_and_back`, both calls to `self.draw` use the same pen.
The first stroke uses `delta` and the return stroke uses its opposite.
The rule for updating the two measurements stays in `draw`.

Try the next lines below the class in experiment C. Start with a fresh
pen so its position and distance are both zero.

```python
pen = Pen("red")
result = pen.draw_out_and_back(6)
print(result)
print(pen)
```

| Call inside the method | Position afterward | Total distance |
|---|---:|---:|
| `self.draw(6)` | 6 | 6 |
| `self.draw(-6)` | 0 | 12 |

The first `print` displays `None`. Each `draw` returns a position, but
`draw_out_and_back` uses only the changes to the pen. It reaches the
end without a `return`. The next line prints `at 0, drew 12`. If the
pen had started at position 4 with distance 4, the same call would
leave it at position 4 with distance 16.

[Python tutorial §9.4 · Calling methods through self](https://docs.python.org/3.11/tutorial/classes.html#random-remarks)

(l12-test-both-the-result-and-the-state)=
### Test both the result and the state

Use the assertion pattern from
{ref}`Lesson 11 on recording behavior <l11-record-behavior-at-the-boundary>`.
Save the result of one stroke before you check it. Calling `draw`
again to inspect the result would move the pen a second time.
The test checks both the returned positions and the state that
the next call will use. In experiment C, keep the class definition
and replace the code below it with this test.

```python
pen = Pen("red")
position = pen.draw(6)
assert position == 6
assert pen.distance == 6
position = pen.draw(-4)
assert position == 2
assert pen.position == 2
assert pen.distance == 10

previous = pen.distance
pen.draw(-3)
assert pen.distance >= previous
assert pen.distance >= abs(pen.position)
print(pen)
```

The assertions pass and the last line prints `at -1, drew 13`.
The first two strokes have known results. The last two assertions
check more general properties. One needs the previous distance. The
other compares two attributes of the current pen.

**Try a defect.** Replace `self.distance += abs(delta)` with
`self.distance += delta` and rerun the cell. The first failure is
`assert pen.distance == 10`. Both versions reach position 2. The
incorrect update subtracts four from the distance instead of adding it.

| Check after strokes `6` and `-4` | Original | Faulty update |
|---|---:|---:|
| Position returned by the second call | 2 | 2 |
| Stored distance | 10 | 2 |
| Distance ≥ absolute position | `10 >= 2` passes | `2 >= 2` passes |
| Distance did not decrease | `10 >= 6` passes | `2 >= 6` fails |

The last two rows evaluate each rule separately at the second stroke.
Python stops at the first failed assertion. Restore `abs(delta)` to
run the entire test again.

[SWEBook §10.1.4 · Evaluating a test result](https://www.swebook.org/chapters/10-testing/index.html#1014-test-oracles-evaluating-the-response-to-a-test)
explains how an exact expected result and a general property can
catch different mistakes.

<p class="l01-practice"><strong>Try P12.2</strong> · In <code>practice/lesson12.md</code>, move a cursor across an edge and compare its return value with its new display.</p>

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
pen = Pen("red")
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
pen = Pen("red")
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

<p class="l01-practice"><strong>Try P12.3</strong> · In <code>practice/lesson12.md</code>, record a cursor trail and check that each move contributes one snapshot.</p>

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

**HW3 is due before class at Lesson 14.** To prepare for Check 3, aim to
finish the Lesson 11 and 12 tasks before the next class. The final part
of HW3 uses composition, which you’ll learn after the check.

**Next lesson** · [Composition and interfaces](lesson13.ipynb).
**Check 3** opens Lesson 13 and covers material through Lesson 12.
Have the **provided Python quick reference** ready.

(l12-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-12">
<summary><strong>What should len(pad) mean?</strong><span>Optional · Ungraded · 3 min</span></summary>

You have a `Pad` with a list of notes. Other code should be able
to ask how full the pad is without depending on the name of
that list. Decide what one item means first. Here, one note counts
as one item regardless of how many characters it contains.

The {ref}`dunder method <l12-how-python-calls-dunder-methods>`
[`__len__`](https://docs.python.org/3.11/reference/datamodel.html#object.__len__)
gives `len` its meaning for your class. It must return
a nonnegative integer. When a class has no `__bool__` method,
Python also uses its length to decide whether an instance is truthy.

```{code-cell} python
class Pad:
    def __init__(self):
        self.notes = []

    def __len__(self):
        return len(self.notes)

pad = Pad()
print(len(pad), bool(pad))
pad.notes.append("outline")
print(len(pad), bool(pad))
```

Expected output

```text
0 False
1 True
```

The same object first reports zero notes and then one. The test
`if pad:` would now ask whether the pad contains any notes.

**Try it.** Replace `"outline"` with the empty string `""`. What will `len(pad)` and `bool(pad)` return now?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The second line remains `1 True`. The stored note happens
to be empty, but the **list** still has one item. If you need to check
whether a pad was supplied at all, use `pad is not None` so an empty
pad passes that check.

</details>

[Python 3.11 · Special method names (dunder methods)](https://docs.python.org/3.11/reference/datamodel.html#special-method-names)

</details>
