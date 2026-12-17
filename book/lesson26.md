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
provided Python quick reference. After submitting, reopen the chapter
and your **HW6** folder in VS Code.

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
| Widget | A control that exposes a Python value | A dropdown with two measures |
| Event | A change the program can respond to | The selected measure changes |
| Callback | A function supplied to run when an event occurs | Rebuild the display for the new measure |
| State | Information retained between events | Current measure and selected room |
| Derived value | A result calculated from the current inputs | 48 visitors divided by 24 seats |
| Validation | Checking whether an input is meaningful before using it | Reject a zero denominator |
| Stale result | An output that belongs to a previous choice | Visitor counts under a “per seat” label |

### Read the widget interface

| Syntax | When to use it |
|---|---|
| `import ipywidgets as widgets` | Work with notebook controls. |
| `widgets.Dropdown(options=choices)` | Let the user select a value from a set. |
| `widgets.IntSlider(min=1, max=10, value=3)` | Choose a bounded integer. |
| `widgets.Text(description="Search")` | Accept text that may still need validation. |
| `control.value` | Read the setting currently held by a control. |
| `widgets.interact(report, mode=control)` | Call a function now and whenever the input changes. |
| `control.observe(update, names="value")` | Register a callback for changes to the value. |
| `display(control, result)` | Place the controls and result together in a notebook. |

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
Keep `practice/lesson26.md` and `practice/lesson26.py` open in HW6.

Use the selector below and {ref}`Live Code <browser-live>` to test the
logic with ordinary Python values. Run the **notebook** examples in a
scratch VS Code notebook. The HW6 rental preview uses ipywidgets for
its slider and text box. Streamlit enters later in PEX3.

(l26-review-widgets)=
## Choose the input that changes a decision

A gallery is reviewing seating in two rooms. Room A has 84 visitors
and 60 seats. Room B has 48 visitors and 24 seats. Compare the larger
visitor count with the larger number of visitors per seat. Switch the
measure and watch the units and the bar lengths change together.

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

The calculation needs a count, a capacity and a measure. Passing those
values as arguments lets a test reproduce a difficult case without
opening a notebook. The user interface translates a friendly choice
like “Visitors per seat” into a stable value like `"ratio"`.

:::{admonition} Browser experiment A · Run the analysis without a window
:class: experiment

Run both measures with the original inputs. Then set B's seat count
to zero and repeat both calls. Predict which mode can still produce
a result.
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

### Pass a function by name

A Python function is an object. Writing `label` refers to the function.
Adding parentheses and an argument, as in `label(32)`, calls it.
Trace the function from the dictionary to the last line.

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

<p class="l01-practice"><strong>Try P26.1</strong> in <code>practice/lesson26.md</code> to test the smallest and largest valid party sizes and the values just outside them.</p>

## Connect a notebook control to a function

### Start with one input using interact

Run this self-contained cell in a **VS Code notebook**. Look for the
initial report before you touch the dropdown.

```python
import ipywidgets as widgets

rooms = {"A": (84, 60), "B": (48, 24)}

def report(mode):
    for name, (visitors, seats) in rooms.items():
        if mode == "visitors":
            print(name, visitors, "visitors")
        elif seats > 0:
            print(name, visitors / seats, "visitors per seat")
        else:
            print(name, "capacity unavailable")

measure_choice = widgets.Dropdown(
    options=[("Visitors", "visitors"), ("Visitors per seat", "ratio")],
    description="Measure",
)
widgets.interact(report, mode=measure_choice)
```

Each pair in `options` contains a **display label** and a **value**.
The keyword `mode` connects the dropdown to the function parameter
of the same name. `interact` immediately calls `report("visitors")`
and shows A with 84 visitors and B with 48.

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

One immediate calculation. Use it to isolate a problem before adding
a control or to reproduce an input that gave a surprising result.
:::
::::

[ipywidgets · Using interact](https://ipywidgets.readthedocs.io/en/stable/examples/Using%20Interact.html)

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
Replaying values in a loop lets you test the callback without
interacting with the dropdown.

### Read current state once per event

Predict both numbers. Compare two calls on one state object with
two independent calls that each start on page 1.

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
first call advances from 1 to 3. The second starts at 3 and returns
4. The function mutates the dictionary, so rebinding a global name
is unnecessary. Move the dictionary initialization inside the function
and rerun. The output becomes `3 2` because each call resets the page.

When two panels need independent page numbers, give each its own
state. When two values always come from the same selection, read the
selection once and derive both results from it.

<p class="l01-practice"><strong>Try P26.2</strong> in <code>practice/lesson26.md</code> to build the available showtimes for one film before deciding what the control should display.</p>

## Update several outputs together

### Observe a change explicitly

Use `observe` when you want to control where a callback sends its
results or need both the old and new selections. This notebook
example updates a status message and a Plotly figure from one choice.
It uses the {ref}`Plotly installation from Lesson 24 <setup-24>`.

```python
import ipywidgets as widgets
import plotly.express as px
from IPython.display import display

rooms = {"A": (84, 60), "B": (48, 24)}
selector = widgets.Dropdown(
    options=[("Visitors", "visitors"), ("Visitors per seat", "ratio")],
    description="Measure",
)
output = widgets.Output()

def draw(mode):
    values = []
    for visitors, seats in rooms.values():
        if mode == "ratio" and seats <= 0:
            raise ValueError("Check the seat count")
        values.append(visitors if mode == "visitors" else visitors / seats)
    units = "Visitors" if mode == "visitors" else "Visitors per seat"
    return px.bar(x=list(rooms), y=values, labels={"x": "Room", "y": units})

def update(change):
    mode = change["new"]
    with output:
        output.clear_output(wait=True)
        try:
            figure = draw(mode)
        except ValueError as error:
            print(error)
        else:
            print("Showing", selector.label)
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

The final line calls `update` once with the current value. This is
why the chart appears before the first click. The initial dictionary
supplies only `"new"`. Later dropdown changes also supply `"old"`.

Set B's entry to `(48, 0)` and rerun the cell. When you select the
ratio, `draw` raises `ValueError` and `update` replaces the chart with
`Check the seat count`. Switch back to visitors. The chart returns
with the two raw counts and the label `Visitors`. This recovery works
because each update reads the current choice and rebuilds the display.

[ipywidgets · Control and output reference](https://ipywidgets.readthedocs.io/en/latest/reference/ipywidgets.html)

### Replace stale results

Suppose a search returned one room, then the next search found none.
Trace the old result as the view updates with an empty list.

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
list adds nothing. The empty list evaluates to false so `or` supplies
a message. Remove the second line. The previous result now looks like
a match for the new request.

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

<p class="l01-practice"><strong>Try P26.3</strong> in <code>practice/lesson26.md</code> to keep or replace a selected hour when the set of valid options changes.</p>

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

After your functions pass, open `rental_app.ipynb` in VS Code. Use
**Run All**, move the days slider, enter an invalid budget, then try a
valid budget. Watch the display recover. The notebook calls your
functions in `lesson26.py`. Only the script is graded for this lesson.

Lesson 27 covers testing data pipelines. Finish any remaining work
outside class and submit **HW6 before Lesson 28**.
