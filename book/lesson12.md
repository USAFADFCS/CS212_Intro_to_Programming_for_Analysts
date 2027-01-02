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
| **Alias** | A second name for the same object | Set `a = [2]` and `b = a`. After `b.append(3)`, both names refer to the list `[2, 3]`. |
| **Class** | A type that defines what its objects can do | Python’s `list` class gives every list the ability to add items with `append` and remove them with `pop`. |
| **Class attribute** | A value defined on the class that instances can share | Define `unit = "km"` in your `Route` class. Instances such as `Route()` can read that default unless they have their own `unit`. |
| **Encapsulation** | Keeping state together with the operations that maintain it | A bank account’s `withdraw` method checks the balance before subtracting funds. The caller requests an amount and the account enforces the limit. |
| **Instance** | One object of a particular class | `first = list()` and `second = list()` create two separate lists. Adding an item to `first` leaves `second` empty. |
| **Instance attribute** | A value stored on one object and accessed with a dot | If your `Timer` class stores elapsed seconds on each timer, `clock.seconds` can be `12` while another timer still reads `0`. |
| **Invariant** | A rule that holds when an object is created and after each operation | A 24-hour clock keeps its hour between 0 and 23. Advancing one hour from 23 brings it back to 0. |
| **Method** | A function defined on a class that you can call through an object | With `names = ["Jo"]`, `names.append("Mo")` changes the list to `["Jo", "Mo"]` and returns `None`. |
| **State** | The values an object remembers between calls | A counter starts at 0. Call its `increment()` method twice and it remembers 2 for the next call. |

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

- **Create an object.** Suppose your `Timer` class accepts a starting
  time in seconds. With `clock = Timer(12)`, Python creates the timer
  and calls `__init__` to set its starting value.
- **Display an object.** If `Timer.__str__` returns `"12 s"`, then
  `print(clock)` displays `12 s`. Python gets the text from `__str__`.

If `Timer` also defines `reset`, you call it by name with `clock.reset()`.
This call is **explicit**.

### Class syntax and special methods

The object receiving a method call is the **receiver**. For a list called
`names`, the receiver in `names.append("Jo")` is that list. When you call an instance method, Python supplies
the receiver as the first argument. By convention that parameter is `self`.

| Syntax | How to read it |
|---|---|
| `class Timer:` | Start defining your own type called `Timer`. Indent the methods and attributes that belong to the class. |
| `def __init__(self, color):` | Inside your `Badge` class, this defines the initializer. When you call `Badge("red")`, Python passes the new badge as `self` and `"red"` as `color`. |
| `self.color = color` | In an instance method, if `color` holds `"blue"`, this saves `"blue"` on the current object for later calls. |
| `self.notes: list[str] = []` | In `__init__`, create a separate empty list for each object. The type hint says the list should hold strings. |
| `def move(self, delta):` | Define a method in your `Robot` class. In `bot.move(6)`, Python supplies the robot `bot` as `self` and assigns `6` to `delta`. |
| `self.reset()` | Inside a timer method, ask the same timer to run its `reset` method, for example to clear its elapsed time. |
| `Line.style = "dashed"` | Set the default on your `Line` class. Lines without a style of their own now use `"dashed"`. |
| `badge.color = "red"` | Give the object named `badge` its own color. Other badges keep their colors. |
| `type(items) is list` | With `items = [3]`, the exact type is `list`, so the expression gives `True`. |
| `a is b` | With `a = []` and `b = a`, this gives `True`. Creating `b` with a separate `[]` gives `False` even though both lists are empty. |
| `def __str__(self):` | In your `Timer` class, return text such as `"12 s"` from this method. Python uses it when you print a timer or call `str` on it. |

`class`, `def` and `is` are Python keywords. Python recognizes the exact spelling of each special
method. If you write `_init_` with only one underscore on each side,
Python treats it as an ordinary method. With that spelling in `Timer`,
`Timer(12)` would raise `TypeError` because the class has no initializer
that accepts a starting time.

## Choosing a representation

### Put the update rule in one place

In {ref}`Lesson 11 on reusable settings <l11-reuse-settings-for-multiple-calls>`,
each `TextWrapper` remembered its own width. This time you will write
the class. What should each object remember between calls?

A drawing program records how far a pen travels along a line. The sign
of `delta` gives the direction. A stroke of `-6` moves six units left.
`abs(-6)` gives the length of that stroke, `6`, so the total distance
increases by six no matter which way the pen moves. For one pen and one calculation,
independent variables are enough.

```{code-cell} python
# Track color and distance separately.
color = "red"
distance = 0
delta = -6

# Count the length in either direction.
distance += abs(delta)
print(color, distance)
```

This prints `red 6`. With several pens, each needs its own color and
distance. A dictionary can keep those values together. A function can
apply the same rule to any such record. Compare that design with a
class that defines the update as a method.

**Dictionary and function.** The function receives the pen as its first
argument. It expects a `"distance"` key whose value is a number.

```{code-cell} python
def draw(pen, delta):
    # Update the pen record.
    pen["distance"] += abs(delta)


red = {
    "color": "red",
    "distance": 0
}

# Move left and check distance.
draw(red, -6)
print(red["distance"])
```

This prints `6`. The function updates the same dictionary that the caller
later reads.

**Class and method.** Predict the distance after the same stroke.
Look for where the pen gets its initial distance.

```{code-cell} python
class Pen:
    # Set the color and distance.
    def __init__(self, color):
        self.color = color
        self.distance = 0

    def draw(self, delta):
        # Include leftward travel.
        self.distance += abs(delta)


# Creating a pen calls __init__.
red = Pen("red")
red.draw(-6)
print(red.distance)
```

`Pen("red")` calls `__init__` implicitly and sets the distance to 0.
The explicit call `red.draw(-6)` adds 6. The last line prints the
integer `red.distance`, so Python never needs to convert the pen
itself to text.

| Operation | Dictionary and function | Class and method |
|---|---|---|
| Set the initial distance | Include `"distance": 0` in the record | `__init__` assigns `self.distance = 0` |
| Draw a stroke | `draw(red, -6)` | `red.draw(-6)` |
| Read the total | `red["distance"]` | `red.distance` |

Both programs print `6`. A second stroke of `2` brings either total to
`8`. Both designs keep the arithmetic in one place. Now add a blue pen.
With the dictionary shown here, you must remember to include
`"distance": 0` or the first stroke raises `KeyError`. With `Pen("blue")`,
`__init__` supplies the starting distance every time.

- **Dictionary and function** · A good fit for processing existing records.
- **Class** · Useful when you repeatedly create independent objects
  that need a valid starting state and shared rules for updates.

**Encapsulation** gives the pen responsibility for updating its state.
The caller supplies `-6`. The pen uses `abs` to add six units of
distance. Python still allows `red.distance = -20`. This direct assignment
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

The diagram distinguishes an operation from its result. `draw(6)`
returns a position. `draw_out_and_back(6)` returns `None` even though
the pen travels 12 units. The sample instance shows the values after
`draw(6)` and `draw(-4)`. Each example below defines just the part of `Pen`
it needs. Running a new `class Pen:` definition gives the name `Pen` to
a new class. Start with fresh instances in each example. Experiment C
puts the movement rules together.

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

Use `red.draw(6)` to tell the red pen to draw. Python supplies `red`
as the first argument, `self`. The second form, `Pen.draw(red, 6)`,
shows where that argument goes. Either line draws once.
Running both draws twice and adds 12 to the same pen’s distance.

**Trace `result = red.draw(6)` on a fresh pen.** The distance-only
method reaches the end of its body. Check both effects.

- **On the pen**, `red.distance` becomes `6`.
- **In the caller**, `result` is `None`. This value alone hides the
  change to the pen.

**Without parentheses**, `red.draw` gives a **bound method** that
remembers the receiver. Save `stroke = red.draw` and call `stroke(-4)`
later. The stroke still goes to the red pen, bringing its distance from
6 to 10. Writing `stroke = red.draw(-4)` would draw immediately and
store `None`. A later `stroke(-4)` would then raise `TypeError`.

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

The call `selected.draw(6)` **mutates** the red pen, so both `red.distance`
and `selected.distance` become `6`. After `red.draw(2)` both read `8`.
The last statement **rebinds** `selected` to the blue pen. Now
`selected.distance` reads `0`. The eight units already drawn still belong
to the red pen.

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
        # Start a separate distance count for each pen.
        self.color = color
        self.distance = 0

    def draw(self, delta):
        # Count the length even for a move to the left.
        self.distance += abs(delta)


# Create two pens and choose one to draw with.
red = Pen("red")
blue = Pen("blue")
selected = red

# Follow the same pen through two different names.
selected.draw(6)
red.draw(2)

# Compare the distances and check object identity.
print(red.distance, blue.distance, selected.distance)
print(selected is red)
```

Expected output

```text
8 0 8
True
```

| After statement | `red.distance` | `blue.distance` | `selected.distance` |
|---|---:|---:|---:|
| `selected = red` | 0 | 0 | 0 |
| `selected.draw(6)` | 6 | 0 | 6 |
| `red.draw(2)` | 8 | 0 | 8 |

The two eights describe one pen. `True` confirms that both names refer to it. After the edit, the first stroke goes to blue and the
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

To display the red pen, `print(red)` uses its `__str__` method.
Inside that method, `self.style` looks up the style at the time of
printing. Which pen will still use the class default?

Predict the last two lines. Then comment out `blue.style = "dotted"`
and rerun. Compare the two descriptions with the diagram.
:::

```{code-cell} python
class Pen:
    # Use this style unless the pen has its own.
    style = "solid"

    def __init__(self, color):
        self.color = color

    def __str__(self):
        # Read the current style when the pen is displayed.
        return f"{self.color} pen, {self.style}"


red = Pen("red")
blue = Pen("blue")

# Look up the starting style through both pens.
print(red.style, blue.style)

# Change one instance, then change the class default.
blue.style = "dotted"
print(red.style, blue.style)

Pen.style = "dashed"
print(red.style, blue.style)

# Ask each pen to describe itself after the default changes.
print(red)
print(blue)
```

Expected output

```text
solid solid
solid dotted
dashed dotted
red pen, dashed
blue pen, dotted
```

| After statement | Source of `red.style` | Source of `blue.style` | Printed pair |
|---|---|---|---|
| `blue = Pen("blue")` | Class | Class | `solid solid` |
| `blue.style = "dotted"` | Class | Instance | `solid dotted` |
| `Pen.style = "dashed"` | Class | Instance | `dashed dotted` |

The red pen has no style of its own, so `self.style` reads
`Pen.style`. The blue pen’s own setting **shadows** the class attribute.
The same `__str__` method therefore describes two different styles.

Without the assignment to `blue.style`, the final pair becomes
`dashed dashed`. The last line changes to `blue pen, dashed`.
Both pens already existed when the default changed.

A different design would put `self.style = Pen.style` in `__init__`.
That copies the current setting onto each new pen. With blue’s
dotted override, the last pair would be `solid dotted`. Only a pen
created after the change would start with `"dashed"`.

[Python tutorial §9.3.5 · Class and instance variables](https://docs.python.org/3.11/tutorial/classes.html#class-and-instance-variables)

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P12.1</strong></a> · Compare two cursors after changing their class default.</p>

### Create one list per instance or share a single list

A blank drawing pad needs its own collection of notes. Predict how
many lists the two calls to `Pad()` create and which list changes
when `a.notes.append("outline")` adds a note.

```{code-cell} python
class Pad:
    def __init__(self):
        # Prepare storage for notes.
        self.notes = []


a = Pad()
b = Pad()

# Add a note through just one of the two pads.
a.notes.append("outline")

print(a.notes, b.notes)
```

Expected output

```text
['outline'] []
```

Each call to `__init__` evaluates `[]` again.
Writing `self.notes: list[str] = []` in `__init__` also creates a fresh list for
each pad. The hint describes the intended contents. The assignment creates
the attribute. Writing only `self.notes: list[str]` would leave it
without a value, so the later `append` would raise `AttributeError`.

With one list per pad, `a.notes is b.notes` is `False` even before the
append. What changes if Python creates the list in the class body?

```{code-cell} python
class Pad:
    # Create the list when Python defines the class.
    notes = []


a = Pad()
b = Pad()

# Compare the pads and their lists before adding one note.
print(a is b, a.notes is b.notes)
a.notes.append("outline")
print(a.notes, b.notes)
```

Expected output

```text
False True
['outline'] ['outline']
```

The two pads are distinct objects. Python created one list when it ran
the class body, so a note added through `a.notes` also appears in `b.notes`.
Replace `a.notes.append("outline")` with `a.notes = ["outline"]` in this
cell. Predict which pad will show an empty list on the last line. Each
run defines `Pad` again and starts with a fresh class list.

| Operation | Effect with a shared class list |
|---|---|
| `a.notes.append("outline")` | Mutate the list that both pads can see. |
| `a.notes = ["outline"]` | Bind an individual list to `a` and leave the class list alone. |

### Decide who owns a list supplied by the caller

Suppose a pad starts with notes from a draft. Should clearing the draft
also erase the pad? A live view of the draft should reflect the change.
An independent pad should keep its starting notes. Giving every pad
its own `notes` attribute leaves a choice about who can edit the list.

Compare these assignments inside `__init__`. Both store an instance
attribute. The difference is which list that attribute names.

| Assignment | What the pad holds | After the caller clears the list |
|---|---|---|
| `self.notes = notes` | A reference to the caller’s list | The pad is empty. |
| `self.notes = notes.copy()` | A new outer list with the same items | The pad keeps the starting notes. |

`clear()` removes every item from the existing list. Predict the two
printed lists. Then change `self.notes = notes` to `self.notes = notes.copy()`
and compare the lists again.

```{code-cell} python
class Pad:
    def __init__(self, notes):
        # Store the list that the caller supplied.
        self.notes = notes


draft = ["outline", "shade"]
pad = Pad(draft)

# Change the list through the caller’s name.
draft.clear()

# Compare the two views after the edit.
print(draft)
print(pad.notes)
```

Expected output

```text
[]
[]
```

Both calls display the contents of one list. Calling
`draft.clear()` removes the notes visible through `pad.notes` too. With the copy, `draft` still prints as `[]` but
`pad.notes` prints as `['outline', 'shade']`. A shallow copy is enough
for these strings. A list of mutable objects would still share its
elements with the original.

A drawing tool can display the note you just completed with
`print(notes.pop(0))`. The inner call removes and returns the item at
index `0`. The outer call prints the returned text. Omitting the index
removes the last item. Each row below starts
with a fresh `notes = ["outline", "shade", "label"]`.

| Expression | Returned item | List afterward |
|---|---|---|
| `notes.pop(0)` | `"outline"` | `["shade", "label"]` |
| `notes.pop(1)` | `"shade"` | `["outline", "label"]` |
| `notes.pop()` | `"label"` | `["outline", "shade"]` |

An index outside the list raises `IndexError`. On an empty list even
`pop()` raises it. Check whether the list has an item before removing
one if an empty list is an expected input. With the original shared
list, `pad.notes.pop()` before `draft.clear()` would return `"shade"`
and leave both `draft` and `pad.notes` holding just `"outline"`.

[Python tutorial §5.1 · More on lists](https://docs.python.org/3.11/tutorial/datastructures.html#more-on-lists)
· [Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

(swe-l12)=
## Updating and displaying an object's state

The drawing program also lets you change the width of a brush. If each
control checks the width separately, one might allow zero while another
rejects it. Put the check on the object that stores the width.

A brush starts three pixels wide. A slider and a keyboard shortcut can
both request a new width. Each supplies an integer. The brush accepts
positive widths and keeps its last valid width if it rejects a request.

The single leading underscore in `_width` signals an internal attribute.
Callers use `resize` to request a change. That gives the brush a chance
to reject an invalid width before storing it.

Predict what each call to `resize` returns and what the brush displays
afterward.

```{code-cell} python
class Brush:
    def __init__(self):
        self._width = 3

    def resize(self, width):
        # Check the request before assigning a new width.
        if width <= 0:
            return False
        self._width = width
        return True

    def __str__(self):
        return f"Brush {self._width} px"


brush = Brush()

# Python uses the brush's __str__ method to get the text to display.
print(brush)

# Compare the return value with the width after each request.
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

If the display went back to 3 after the failed request, the brush would
have lost a valid change. Testing a rejection *after* a success catches
that mistake.

**Change the second request from 0 to 1.** One pixel is the smallest
valid width. The last line becomes `True Brush 1 px`.

**Information hiding** lets both controls use `resize` and `str` while
`Brush` decides how to store the width. A leading underscore is a
convention. Python still permits `brush._width = 0`, which skips the check. The next `print(brush)` would
display `Brush 0 px`.

See [SWEBook §6.2.1 · The modularity principle](https://www.swebook.org/chapters/06-design-and-architecture/index.html#621-the-modularity-principle).

[Python · The `__str__` method](https://docs.python.org/3.11/reference/datamodel.html#object.__str__)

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
        # Start at the origin with no distance traveled.
        self.position = 0
        self.distance = 0

    def draw(self, delta):
        # Use the sign for position and the length for distance.
        self.position += delta
        self.distance += abs(delta)
        return self.position

    def draw_out_and_back(self, delta):
        # Apply the usual drawing rule to both legs of the trip.
        self.draw(delta)
        self.draw(-delta)

    def __str__(self):
        return f"at {self.position}, drew {self.distance}"


pen = Pen("red")
positions = []

# Save each return value in the order of the moves.
for delta in [6, -4, 0]:
    positions.append(pen.draw(delta))

# Compare the recorded positions with the final state.
print(positions)
print(pen)
```

Expected output

```text
[6, 2, 2]
at 2, drew 10
```

The list records three positions. Moving back four units changes position 6
to 2 while increasing the total distance to 10.
With `-9`, the result becomes `[6, -3, -3]` followed by
`at -3, drew 15`. `draw` updates two attributes of one object.
Adding `-9` to position 6 takes the pen three units left of zero.
Adding `abs(-9)` to the distance counts all nine units traveled.
`return self.position` sends back only the position. The caller saves
that value in the `positions` list.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P12.2</strong></a> · Request a move past just one edge of the square. Compare the returned coordinates with the display.</p>

### Call one method from another

A drawing tool can trace a line and immediately return along it.
In `draw_out_and_back`, both calls to `self.draw` use the same pen.
The first stroke uses `delta` and the return stroke uses its opposite.
The rule for updating the two measurements stays in `draw`.

Start at zero. After the pen moves six units out and six back, what
will the method return? What will printing the pen reveal?

```{code-cell} python
class Pen:
    def __init__(self, color):
        self.color = color
        # Start at the origin with no distance traveled.
        self.position = 0
        self.distance = 0

    def draw(self, delta):
        # Use the sign for position and the length for distance.
        self.position += delta
        self.distance += abs(delta)
        return self.position

    def draw_out_and_back(self, delta):
        # Apply the usual drawing rule to both legs of the trip.
        self.draw(delta)
        self.draw(-delta)

    def __str__(self):
        return f"at {self.position}, drew {self.distance}"


pen = Pen("red")

# Use one call to make both moves.
result = pen.draw_out_and_back(6)

# Compare what came back with what changed on the pen.
print(result)
print(pen)
```

Expected output

```text
None
at 0, drew 12
```

| Call inside the method | Position afterward | Total distance |
|---|---:|---:|
| `self.draw(6)` | 6 | 6 |
| `self.draw(-6)` | 0 | 12 |

The first `print` displays `None`. The two calls to `draw` return `6`
and `0`. `draw_out_and_back` ignores those return values and reaches
the end without a `return` of its own. The next line prints `at 0, drew 12`. If the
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
the next call will use. Follow the first reversal from position 6
to position 2. Which assertion would catch a pen that also reduced
its total distance on that stroke?

```{code-cell} python
class Pen:
    def __init__(self, color):
        self.color = color
        # Start at the origin with no distance traveled.
        self.position = 0
        self.distance = 0

    def draw(self, delta):
        # Use the sign for position and the length for distance.
        self.position += delta
        self.distance += abs(delta)
        return self.position

    def __str__(self):
        return f"at {self.position}, drew {self.distance}"


pen = Pen("red")

# Check a move away from the starting point.
position = pen.draw(6)
assert position == 6
assert pen.distance == 6

# After reversing direction, check both stored measurements.
position = pen.draw(-4)
assert position == 2
assert pen.position == 2
assert pen.distance == 10

# Keep the old distance to check that it never decreases.
previous = pen.distance
pen.draw(-3)
assert pen.distance >= previous
assert pen.distance >= abs(pen.position)
print(pen)
```

Expected output

```text
at -1, drew 13
```

Reaching `print(pen)` means every assertion passed.
The first two strokes have known results. The last two assertions
check more general properties. One needs the previous distance. The
other compares two attributes of the current pen.

**Try a defect.** In this cell’s `draw` method, replace `self.distance += abs(delta)` with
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
If you saw only the final position and distance, the pair `(2, 2)`
would look reasonable for a single short stroke. The earlier distance
of 6 rules it out on this trip. Python stops at the first failed
assertion. Restore `abs(delta)` to run the entire test again.

[SWEBook §10.1.4 · Evaluating a test result](https://www.swebook.org/chapters/10-testing/index.html#1014-test-oracles-evaluating-the-response-to-a-test)
explains how an exact expected result and a general property can
catch different mistakes.

### Save a reference or a snapshot

Suppose you need to reconstruct what a pen showed after its first
stroke. Save the pen itself and its position at that instant. Which
one will still show `6` after the pen moves back four units?

```{code-cell} python
class Pen:
    def __init__(self, color):
        self.color = color
        # Start at the origin with no distance traveled.
        self.position = 0
        self.distance = 0

    def draw(self, delta):
        # Use the sign for position and the length for distance.
        self.position += delta
        self.distance += abs(delta)
        return self.position


pen = Pen("red")
pen.draw(6)

# Record the same moment in two ways.
saved_pen = pen
saved_position = pen.position

# Move the pen again, then inspect both records.
pen.draw(-4)
print(saved_pen.position)
print(saved_position)
```

Expected output

```text
2
6
```

| What you saved | What you see after the second stroke | Why |
|---|---|---|
| `saved_pen = pen` | The current position, `2` | Both names refer to the same pen. |
| `saved_position = pen.position` | The first position, `6` | Integers are immutable. The second stroke assigns a new integer to `pen.position` and leaves `saved_position` bound to the original one. |

For a history of both measurements, start with `history = []` and run
`history.append((pen.position, pen.distance))` after each stroke. The
result is `[(6, 6), (2, 10)]`. With `history.append(pen)`, both entries
refer to the same pen. Reading either entry’s position at the end of the
drawing would give `2`.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P12.3</strong></a> · Check that each move adds one independent snapshot to a trail.</p>

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| Construction rejects the supplied arguments | Python missed the initializer or the arguments differ from its signature. | Check the spelling and indentation of `__init__`. Match the arguments to the parameters after `self`. |
| A method gets an extra argument | The call supplies the receiver twice or the definition omits `self`. | Compare `red.draw(6)` with `def draw(self, delta):`. Python supplies `red` for `self`. |
| An attribute is missing after construction | The initializer assigned a local variable. | Look for `color = color` where you wanted `self.color = color`. |
| Changing one object changes another | Two names share an object or two instances share a list. | For two pads, compare `a is b` and `a.notes is b.notes`. |
| A class default changes but one instance looks the same | The instance has its own setting. | Look for `blue.style = ...` and compare `blue.style` with `Pen.style`. |
| Printing an object reports that `__str__` returned `None` | The method prints text or reaches the end without returning it. | Check that every path through `__str__` returns a string. |
| The result looks right but the next call fails | The method left inconsistent state. | Trace position and distance before and after a forward stroke and a backward stroke. |

**Diagnose shared notes.** Two distinct pads can share one list.
If `a is b` is `False` but `a.notes is b.notes` is `True`, inspect
where the list came from. A single `notes = []` in the class body
creates one list for all pads that use the default. An initializer
that assigns `self.notes = notes` stores the caller's list, so check
whether both calls received the same list. To give every new pad its
own empty list, create it inside `__init__`.

## Practice and preparation

**PEX1 checkpoint · Ungraded.** At the start of Lesson 12, aim to demonstrate count validation, one accepted and one rejected record, and a completed test pair in `test_student.py`.

**Ungraded practice.** In HW3, follow `practice/lesson12.md` and edit `practice/lesson12.py`.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| Check 3 | Review material through Lesson 12. Aim to finish the Lesson 11–12 tasks in HW3. Have the provided Python quick reference ready. | Start of [Lesson 13](lesson13.ipynb) |
| HW3 | Follow `lesson12.md` and complete `lesson12.py`. Record the Task 12.2 boundary check in `DOCUMENTATION.md`. | Due before class at Lesson 14 |

(l12-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-12">
<summary><strong>What should len(pad) mean?</strong><span>Optional · Ungraded · 3 min</span></summary>

You have a `Pad` with a list of notes. Other code should be able
to ask how full the pad is without depending on the name of
that list. Decide what one item means first. Here, one note counts
as one item regardless of how many characters it contains.

When you call `len(pad)`, Python looks up the special method
[`__len__`](https://docs.python.org/3.11/reference/datamodel.html#object.__len__)
on the class and passes it the pad. Return the number of notes as a
nonnegative integer. Without a separate `__bool__` method, Python uses
that length for `bool(pad)` too. Zero gives `False`. A positive length gives `True`.

```{code-cell} python
class Pad:
    def __init__(self):
        self.notes = []

    def __len__(self):
        # Use the number of notes as the size of the pad.
        return len(self.notes)


# Compare length and truth value for an empty pad.
pad = Pad()
print(len(pad), bool(pad))

# Repeat both checks after adding a single note.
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

The second line remains `1 True`. Compare `len("")`, which is `0`,
with `len([""])`, which is `1`. `Pad.__len__` counts list entries. If you need to check
whether a pad was supplied at all, use `pad is not None` so an empty
pad passes that check.

</details>

[Python 3.11 · Special method names (dunder methods)](https://docs.python.org/3.11/reference/datamodel.html#special-method-names)

</details>
