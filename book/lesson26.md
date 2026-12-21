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

# Lesson 26 · Interactive analytical applications

**Complete Check 6 first.** Close the TeachBook for the check. Use the
provided Python quick reference.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Describe the separation between analytical logic and a user interface.
2. Integrate reusable analytical functions into an interactive application.
3. Implement user input/output and basic application state using an appropriate framework.
4. Validate user inputs and handle expected errors.
5. Evaluate whether an interactive interface adds value for the intended user and task.
:::

## Vocabulary and controls

| Term | Meaning | Example |
|---|---|---|
| **Widget** | A control that exposes a Python value | A dropdown offering visitors or visitors per seat |
| **Event** | A change the program can respond to | A reader selects visitors per seat |
| **Callback** | A function the program calls in response to an event | Recalculate a chart when the reader changes the units |
| **Decorator** | A callable that receives a new function and determines what its name will refer to | `@interact` leaves a callable function. `@interactive` gives the name to a widget. |
| **State** | Information retained between events | A dropdown’s current selection |
| **Derived value** | A result calculated from the current inputs | 48 visitors divided by 24 seats gives 2 visitors per seat |
| **Validation** | Checking whether an input is meaningful before using it | Reject a zero denominator |
| **Stale result** | An output that belongs to a previous choice | Visitor counts under a “per seat” label |

### Read the widget interface

| Syntax | When to use it |
|---|---|
| `import ipywidgets as widgets` | Work with notebook controls. |
| `widgets.Dropdown(options=choices)` | Let the reader choose one entry from an ordered list of options. |
| `widgets.IntSlider(min=1, max=10, value=3)` | Choose a bounded integer. |
| `widgets.Text(description="Search")` | Accept text that may still need validation. |
| `control.value` | Read the setting currently held by a control. |
| `@interact` | Generate controls, display them immediately and keep the function callable. |
| `@interactive` | Create a widget to display where you choose. Read its latest return value with `.result`. |
| `widgets.interact(report, mode=control)` | Call `report` with the selected value now and whenever the value changes. |
| `control.observe(update, names="value")` | Ask the control to call `update` with a change record when its value changes. |
| `widgets.Output()` | Create an area for a callback to put text or figures in. |
| `display(control, output)` | After `from IPython.display import display`, show both objects in a notebook. |

(setup-26)=
### Install ipywidgets

After Check 6, open a new terminal in VS Code with your course interpreter
selected. Install the notebook controls once in that environment.

```sh
python -m pip install ipywidgets==8.1.9
python -c "import ipywidgets; print(ipywidgets.__version__)"
```

Check for `8.1.9`. Use the {ref}`same notebook kernel <local-kernel-setup>`
as in Lesson 24 and restart it if it was running during installation.
Use a scratch notebook for the widget examples. The browser cells
run the Python calculations without needing a notebook control.

(l26-review-widgets)=
## Choose the input that changes a decision

A gallery manager compares daily visitor counts and visitors per
seat. Room A had 84 visitors and has 60 seats. Room B had 48
visitors and has 24 seats. Predict which room leads on each
measure. Switch the dropdown to compare the rankings and watch
the units change with the bar lengths.

<div class="room-demo" data-room-demo><label>Measure <select aria-label="Measure used for the gallery comparison"><option value="visitors">Visitors</option><option value="ratio">Visitors per seat</option></select></label><div class="scale-bars" aria-live="polite"><div>Room A <b style="width:70%">84</b></div><div>Room B <b style="width:40%">48</b></div></div><p role="status">Room A has the larger visitor count.</p></div>

| Room | Visitors | Seats | Visitors per seat |
|---|---:|---:|---:|
| A | 84 | 60 | 1.4 |
| B | 48 | 24 | 2.0 |

A has more visitors, 84 compared with 48. B has more visitors per
seat because its 24 seats serve 48 people, or 2 per seat, compared
with 84 ÷ 60 = 1.4 in A. The control lets a reader check both
comparisons without changing the dataset.

Daily arrivals cannot tell us how many people wanted seats at the
same time. Forty-eight visitors could arrive together or in small
groups across the day. Those patterns would produce the same ratio
but could require very different seating plans.

### Keep analysis independent of controls

<div class="syntax-strip" role="group" aria-label="A widget supplies a value to an analysis function and a view labels the returned result"><code><span class="syntax-iterate">control.value</span> → <span class="syntax-select">measure(...)</span> → <span class="syntax-result">report</span></code><div class="syntax-key"><span class="syntax-iterate">read input</span><span class="syntax-select">calculate</span><span class="syntax-result">display values and units</span></div></div>

Separate the calculation from the display. First specify the values
the calculation needs and the result it promises. Test the calculation
with ordinary arguments. Then connect the controls and the display to
that same function.

| Responsibility | Input for Room B | Result |
|---|---|---|
| Read the choice | The reader selects “Visitors per seat.” | The dropdown supplies `"ratio"`. |
| Calculate | `measure(48, 24, "ratio")` | The function returns the number `2.0`. |
| Display | Room name, result and units | The report shows `B 2.0 visitors per seat`. |

If the report shows 48 under a “per seat” heading, run the middle call
in isolation. A return value of `2.0` directs your attention to the
selected mode or the value the display uses.

:::{admonition} Browser experiment A · Run the analysis without a window
:class: experiment

The last line requests `"ratio"` for both rooms. Run it, then change
only that argument to `"visitors"`. With `"visitors"` selected, replace
`(48, 24)` with `(48, 0)`. Predict what happens when you switch back
to `"ratio"`.
:::

```{code-cell} python
def measure(visitors, seats, mode):
    if mode == "visitors":
        return visitors
    if mode == "ratio" and seats > 0:
        return visitors / seats
    raise ValueError("Check the measure and seat count")

print([measure(v, s, "ratio") for v, s in [(84, 60), (48, 24)]])
```

The original result is `[1.4, 2.0]`. Changing `"ratio"` on the last
line to `"visitors"` gives `[84, 48]`. Line 3 returns the raw visitor
count before the code examines the number of seats.

With B's capacity set to zero, the raw counts stay the same.
Switching back to `"ratio"` fails the `seats > 0` check for B. The
function raises `ValueError` before dividing, and Python never
finishes building the list. Keeping this check in `measure` protects
every caller, including scripts that never display a widget.

| Input problem | Protection at the interface | Check in the program |
|---|---|---|
| Unknown measure | Offer two dropdown choices. | Reject unsupported modes from a direct call. |
| Invalid numeric text | Use a slider for bounded integers. | For text input, handle blanks and letters before calculation. |
| Missing or zero capacity | Explain why the ratio is unavailable. | Check for missing data before calling `measure`. The ratio branch also checks for a positive count. |
| No matching rooms | Show a message for an empty result. | Clear the previous match even when the new search returns no rows. |

<p class="l01-practice"><strong>Try P26.1</strong> · In <code>practice/lesson26.md</code>, check which party sizes a screening can accommodate.</p>

### Pass a function by name

A widget needs a function it can call later when the selection
changes. Writing `label` passes the function itself. Writing `label(32)`
calls it immediately. The dictionary below stores a function for
later use, just as a widget stores a callback.

```{code-cell} python
def label(value):
    return f"{value} seats"

callbacks = {"seats": label}
print(callbacks["seats"](32))
```

Expected output

```text
32 seats
```

Line 4 stores the function without calling it. On line 5,
`callbacks["seats"]` retrieves that function and `(32)` calls it.
`callable(callbacks["seats"])` returns `True`.

If you store `label(32)` in the dictionary, Python immediately calls
`label` and stores the string `"32 seats"`. The same `callable` check
then returns `False`, and line 5 raises `TypeError` because a string
cannot accept a function call.

## Connect a notebook control to a function

(gallery-setup)=
### Prepare the gallery calculation

Run this setup cell once in a **VS Code notebook**. It pairs the
original `measure` function from experiment A with the room data
and the units to display. The notebook examples below share this setup.

```python
def measure(visitors, seats, mode):
    if mode == "visitors":
        return visitors
    if mode == "ratio" and seats > 0:
        return visitors / seats
    raise ValueError("Check the measure and seat count")

rooms = {"A": (84, 60), "B": (48, 24)}
units = {"visitors": "visitors", "ratio": "visitors per seat"}
print(measure(48, 24, "ratio"))
```

Look for `2.0` before adding a control. If you get `NameError`, the
kernel has not run the definition of `measure`. The browser and the
notebook have separate Python sessions.

(l26-decorators)=
### Compare @interact and @interactive

Start with room B. A checkbox switches between its visitor count
and its visitors per seat. Both versions below call `measure` with
the same inputs. Run each in its own notebook cell after the
{ref}`gallery setup <gallery-setup>`.

Recall the {ref}`decorator rule from Lesson 15 <l15-decorators>`.
Python applies the decorator when it defines the function. The
decorator’s return value determines what the name means afterward.
Read `@interact` above `def show_b(...)` as if Python defined the
function, then ran `show_b = interact(show_b)`. The right side passes
the function itself to the decorator. The left side keeps whatever
the decorator returns. This is why the two names below can end up
referring to different kinds of objects.

In `def show_b(per_seat=False):`, `False` is the **default value** for
the `per_seat` parameter.
A call to `show_b()` uses that value. The widget library also reads
the default to infer a checkbox that starts unchecked. Checking the
box supplies `True`. Predict the number and unit printed in each state.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} @interact · display immediately
:class-card: comparison-card

```python
from ipywidgets import interact

@interact
def show_b(per_seat=False):
    mode = "visitors"
    if per_seat:
        mode = "ratio"
    value = measure(48, 24, mode)
    print(value, units[mode])
```

The checkbox appears automatically. The name `show_b` still refers
to the function, so `show_b(True)` also works in another cell.
:::
:::{grid-item-card} @interactive · keep the widget
:class-card: comparison-card

```python
from ipywidgets import interactive
from IPython.display import display

@interactive
def panel_b(per_seat=False):
    mode = "visitors"
    if per_seat:
        mode = "ratio"
    value = measure(48, 24, mode)
    print(value, units[mode])
    return value

display(panel_b)
```

The name `panel_b` refers to a widget. `display(panel_b)` places
it in the notebook. The printed output appears in the panel, and
the widget saves the returned number.
:::
::::

| Action on the right panel | Visible output | `panel_b.result` |
|---|---|---|
| Run the cell | `48 visitors` | `48` |
| Check the box | `2.0 visitors per seat` | `2.0` |
| Clear the box | `48 visitors` | `48` |

The two controls start with identical output and work independently.
Check only the right box, then
run `print(callable(show_b), callable(panel_b), panel_b.result)` in
a new cell. It prints `True False 2.0`. The calculation runs when the
widget is created and again on each change. The separate print cell
shows a snapshot. Rerun it after clearing the box to see `48`.

Calling `panel_b(True)` raises `TypeError` because the name now
refers to a widget. To test the calculation without a control, call
`measure(48, 24, "ratio")`. To place the control below a heading in a
later cell, move just `display(panel_b)` to that cell.

[ipywidgets · Using interact and interactive](https://ipywidgets.readthedocs.io/en/stable/examples/Using%20Interact.html)

### Connect an existing function to a dropdown

When the function already exists, pass it to `widgets.interact`
directly. The next example reports **both rooms**. Each dropdown option
has two parts. The reader sees the **label**. The function receives
the **value**.

<div class="syntax-strip" role="group" aria-label="The option label Visitors per seat is shown in the menu. Its value ratio becomes the mode argument passed to report.">
<code>(<span class="syntax-iterate">"Visitors per seat"</span>, <span class="syntax-select">"ratio"</span>) → report(<span class="syntax-select">"ratio"</span>)</code>
<div class="syntax-key"><span class="syntax-iterate">Label in the menu</span><span class="syntax-select">Value passed to Python</span></div>
</div>

The first item from `rooms.items()` is `("A", (84, 60))`. The loop
unpacks the outer pair into a room name and its data. The parentheses
around `visitors, seats` unpack that inner pair into 84 and 60.

Inside the loop, `else` belongs to the `try` statement. If `measure`
raises `ValueError`, the handler prints the error for that room. If
the call finishes normally, `else` prints the value and its units.
The loop can continue to the next room in either case.

Look for the initial report before you touch the dropdown.

```python
import ipywidgets as widgets

def report(mode):
    for name, (visitors, seats) in rooms.items():
        try:
            value = measure(visitors, seats, mode)
        except ValueError as error:
            print(name, error)
        else:
            print(name, value, units[mode])

measure_choice = widgets.Dropdown(
    options=[("Visitors", "visitors"), ("Visitors per seat", "ratio")],
    description="Measure",
)
connected = widgets.interact(report, mode=measure_choice)
```

The keyword `mode` connects the dropdown to the function parameter
of the same name. `interact` immediately calls `report("visitors")`
and shows A with 84 visitors and B with 48. Saving the returned
function in `connected` keeps the notebook from echoing the function
itself under the widget.

Selecting “Visitors per seat” sets `measure_choice.value` to `"ratio"`.
The new call `report("ratio")` replaces the output with 1.4 and 2.0
visitors per seat. Rename the option “People per chair” while keeping
`"ratio"` as its value. The calculation stays the same because the
function receives the value. To see that value, add `print(mode)` at
the start of `report` and select the renamed option.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Register the function
:class-card: comparison-card

```python
widgets.interact(
    report, mode=measure_choice
)
```

The control supplies a new argument on each change. Use this when
the entire result follows from the selected values.
:::
:::{grid-item-card} Call the function directly
:class-card: comparison-card

```python
report("ratio")
```

This call produces one report. Use it to isolate a problem before
adding a control or to reproduce an input that gave a surprising result.
:::
::::

:::{admonition} Browser experiment B · Replay the inputs without a widget
:class: experiment

Predict the first line of output. Change the first item in the list
to `"ratio"` and trace the calls again.
:::

```{code-cell} python
def refresh(label):
    units = {"visitors": "people", "ratio": "people per seat"}
    print("Displaying", units[label])

handler = refresh
for event in ["visitors", "ratio", "visitors"]:
    handler(event)
```

Line 5 assigns the function to `handler` without printing anything.
The call `handler(event)` on line 7 runs `refresh` three times. The
units are people, people per seat, then people. After the edit,
the first two calls both print `Displaying people per seat`.
This loop calls the handler for every input, including a repeat.
A dropdown sends a change event only when its value changes.

### Decide which state must survive a call

A report with several pages needs to remember which page is open.
Each click advances from that page. The dictionary below holds the
current page between calls. Predict the page after advancing by two
and then by one.

The assignment `state["page"] += step` changes an entry in an
existing dictionary. The name `state` still refers to the same object
outside the function. Each call can read the page left by the last call.

```{code-cell} python
state = {"page": 1}

def advance(step):
    state["page"] += step
    return state["page"]

print(advance(2), advance(1))
```

Expected output

```text
3 4
```

Python evaluates the arguments to `print` from left to right. The
first call advances from page 1 to page 3. The second starts at 3
and returns 4. Both calls update the same dictionary. Move the
dictionary initialization inside the function and rerun. The output
becomes `3 2` because each call resets the page.

When two panels need independent page numbers, give each its own
state. When two values always come from the same selection, read the
selection once and derive both results from it.

<p class="l01-practice"><strong>Try P26.2</strong> · In <code>practice/lesson26.md</code>, find the distinct showtimes available for one film.</p>

## Update several outputs together

(l26-widget-callback)=
### Observe a change explicitly

Return to the gallery dropdown. With `interact`, the function receives
the selected value directly. With `observe`, the widget sends a record
of the change to a callback. Here the callback reads the new measure
and updates a status message and a Plotly figure in one output area.
Run the {ref}`gallery setup cell <gallery-setup>` first. Use the
{ref}`Plotly installation from Lesson 24 <setup-24>`.

| What the reader does | Argument to `report` through `interact` | Argument to `update` through `observe` |
|---|---|---|
| Opens the first display | `"visitors"` | No event yet. The program must request the initial display. |
| Selects visitors per seat | `"ratio"` | A record with `"old": "visitors"` and `"new": "ratio"` |
| Returns to visitors | `"visitors"` | A record with `"old": "ratio"` and `"new": "visitors"` |

The callback needs only `change["new"]`. It uses that value for both
the bar heights and the axis title, so the numbers and units agree.

In `with output:`, the widget acts as a **context manager**. It
collects the text and figures displayed inside the indented block.
When the block ends, Python restores the previous destination for
output. The widget keeps the latest report visible.

```python
import ipywidgets as widgets
import plotly.express as px
from IPython.display import display

selector = widgets.Dropdown(
    options=[("Visitors", "visitors"), ("Visitors per seat", "ratio")],
    description="Measure",
)
output = widgets.Output()

def draw(mode):
    values = []
    for visitors, seats in rooms.values():
        values.append(measure(visitors, seats, mode))
    labels = {"x": "Room", "y": units[mode]}
    return px.bar(x=list(rooms), y=values, labels=labels)

def update(change):
    mode = change["new"]
    with output:
        output.clear_output(wait=True)
        try:
            figure = draw(mode)
        except ValueError as error:
            print(error)
        else:
            print("Showing", units[mode])
            display(figure)

selector.observe(update, names="value")
display(selector, output)
update({"new": selector.value})
```

| Step | What happens |
|---|---|
| Register | `observe` stores `update`. It watches the `value` attribute. |
| Initialize | The final line supplies the current value for the first drawing. |
| Select a different measure | The widget sends a change record containing `"old"`, `"new"`, `"name"` and `"owner"`. |
| Replace | The `with output:` block directs text and the figure to one area. `wait=True` delays clearing until replacement output arrives. |
| Recover | An invalid seat count produces a message. Switching back to raw visitors still works. |

Follow the two sequences passed to `px.bar`. The expression
`list(rooms)` collects the keys, `["A", "B"]`. The loop visits
`rooms.values()` in that same order. In ratio mode, it builds
`[1.4, 2.0]`. Reversing only the heights would assign B's result to A.

The last line passes `update` a dictionary with just one key,
`"new"`, holding the current choice. Registering a callback with
`observe` sets up future notifications. The program requests the
first drawing itself because the user has yet to change the selection.

**Try a change without a click.** Start with the visitors chart. In a
new cell, run `selector.value = "ratio"`. The result is the same as
selecting the option by hand. Inspect `list(draw("ratio").data[0].y)`
to check the bar heights independently. They should be `1.4` and `2.0`.

**Recover from an error.** Switch to visitors, run `rooms["B"] = (48, 0)`
and select the ratio again. The call to `measure` for B raises
`ValueError`. The callback replaces the entire chart with
`Check the measure and seat count`. A chart with only A would suggest
that B had disappeared. Switch back to visitors to see both raw counts.
Restore `rooms["B"] = (48, 24)`. Editing a plain dictionary triggers
no dropdown event, so change the selection to see the recalculation.

[ipywidgets · Widget events](https://ipywidgets.readthedocs.io/en/stable/examples/Widget%20Events.html)
· [Output areas](https://ipywidgets.readthedocs.io/en/stable/examples/Output%20Widget.html)

### Connect several controls to one callback

With two controls, either one can trigger the same callback.
`change["new"]` holds only the value that changed. Read both
controls when the calculation needs the complete pair.

| Pattern in a notebook | How to read it |
|---|---|
| `def refresh(change=None):` | A direct call to `refresh()` uses the default `None`. A widget can pass a change record to the same function. |
| `continuous_update=False` | A slider can wait for release. A text field can wait until the reader presses Enter or leaves the field. |
| `message.value = "Ready"` | Replace the text of an existing `widgets.Label`. |
| `widgets.VBox([slider, message])` | Arrange the two widgets vertically, in list order. |

Suppose a slider holds 3 and a text box holds `"West"`. Changing
the text to `"East"` sends `"East"` as the new value. Changing the
slider to 4 next sends `4`. Reading both controls in the second
callback gives `4` and `"East"`, enough to rebuild the whole report.

### Replace stale results

Suppose a search returned one room, then the next search found none.
Trace the old result as the view updates with an empty list.
Python's `or` can choose between two lists. It returns the first
operand when that value is truthy. Otherwise it evaluates and returns
the second operand. An empty list is falsy.

```{code-cell} python
view = ["previous result"]
view.clear()
view.extend([])
print(view or ["Nothing to display"])
```

Expected output

```text
['Nothing to display']
```

`view.clear()` removes the previous result. Extending with an empty
list adds nothing, so `or` supplies the message. Line 4 leaves
`view` empty. Remove the second line and `or` returns the nonempty
list `["previous result"]`. That stale value now looks like a match.
Use this fallback only when **every** falsy value should trigger it.
For example, `0 or "unknown"` loses a valid count of zero.

For controls that depend on each other, compute the new options before
deciding whether the current selection is still legal. If no valid
choice exists, show that explicitly and skip calculations that require
one. An invalid entry and a valid search with zero matches communicate
different facts.

:::{admonition} Browser experiment C · Replay a session
:class: experiment

Run the sequence once. Move `current = "visitors"` inside the loop
just before the comparison and run it again. Restore the original
code, then try `"unknown"` as the last choice.
:::

```{code-cell} python
current = "visitors"
for choice in ["ratio", "ratio", "visitors"]:
    changed = choice != current
    if changed:
        current = choice
    print(current, "redraw" if changed else "unchanged")
```

| Event | Previous measure | Stored after event | Result |
|---|---|---|---|
| Choose ratio | visitors | ratio | redraw |
| Choose ratio again | ratio | ratio | unchanged |
| Choose visitors | ratio | visitors | redraw |

The middle row models a repeated request. A widget may skip a
notification when the new value equals the old one. The loop makes
that comparison explicit.

Initializing `current` inside the loop forgets the previous selection.
Both ratio requests then appear to require a redraw. The final choice
of visitors looks unchanged because the loop just reset `current` to
visitors.

With the original initialization, a final choice of `"unknown"` prints
`unknown redraw`. The loop checks only whether a choice changed.
A real handler should verify that the choice is supported before
storing it. On an invalid choice, explain the problem and retain the
last valid selection.

<p class="l01-practice"><strong>Try P26.3</strong> · In <code>practice/lesson26.md</code>, reconcile a selected hour with a changed set of showtimes.</p>

### Check the return trip through the controls

Select visitors, then visitors per seat, then visitors again without
changing the data. For 48 visitors and 24 seats, the readout should go
from 48 to 2 and back to 48. If the final value stays at 2, inspect
whether the callback overwrote the input table, skipped a redraw or
used the previous selection. Print the input count, selected unit and
result immediately before drawing. A correct result there isolates
the problem to presentation. A changed input count points further
upstream.

## Diagnose a notebook interface

| Symptom | Isolate the cause |
|---|---|
| A widget prints as text | Check the Jupyter extension, selected kernel and ipywidgets import. Run the cell in a notebook. |
| Nothing appears until the first click | Supply an initial value when using `observe`. |
| One action prints multiple copies | Check whether the same control has several listeners. Remove the old one with `selector.unobserve(update, names="value")` before replacing it. |
| A result belongs to the previous choice | Read the current inputs, then update the labels, values and message together. |
| Edits to an imported module have no effect | Save the module and restart the notebook kernel before running all cells. |

A fixed report gives every reader the same comparison. Add a control
when switching between measures helps a reader make a decision.
For the gallery, a useful next measurement is peak simultaneous demand
for seats. A count of seated visitors plus people waiting at the same
time would help distinguish actual crowding from a long opening day.

## Assignments and submission

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson26.md` and `practice/lesson26.py` | `python check.py --practice 26` |
| Homework | `lesson26.md` and `lesson26.py` | `python check.py --lesson 26` |

Use **Run All** in `rental_app.ipynb` to preview your functions with
ipywidgets. Only `lesson26.py` is graded for this lesson.

**HW6 is due before Lesson 28.** Lesson 27 covers testing data pipelines.
