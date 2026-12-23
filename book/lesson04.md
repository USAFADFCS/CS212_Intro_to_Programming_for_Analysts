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

# Lesson 4 · Structures, copies, and NumPy arrays

**Complete Check 1 first.** It covers Lessons 1–3. Close the textbook
and use the provided Python quick reference during the check. After
submitting, accept the HW2 Classroom50 invitation, clone your repository
and open it in VS Code.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Compare lists, tuples, sets, dictionaries, and NumPy arrays with respect to organization, mutability, and common operations.
2. Select and justify an appropriate data structure for a stated programming problem.
3. Create, access, and modify aggregate data using appropriate Python structures.
4. Apply basic NumPy indexing and elementwise operations.
5. Predict the effects of aliasing and mutation on aggregate data.
:::

(setup-04)=
## Install NumPy

Both Lesson 4 files use arrays. With the course Python 3.11.4 interpreter selected,
open a new VS Code terminal and run these commands once in this environment.

The first command installs NumPy. In the second command, `python -c`
runs the Python code inside the quotes. The import gives NumPy a
short name, `np`. Read `np.__version__` as the version value stored
in the NumPy module. The double underscores are part of its name.

```sh
python -m pip install numpy==2.4.6
python -c "import numpy as np; print(np.__version__)"
```

Check for `2.4.6` before running either file.

If the version check fails, use the **Python: Select Interpreter**
command in VS Code. Open a new terminal and check which Python
executable it uses. See {ref}`Workspace help <course-packages>` for package
and interpreter checks. The browser runs its own Python environment.

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Index** | A position in a sequence, starting at zero | `names[1]` selects the second room in the list. |
| **Key** | A value used to look up an entry in a dictionary | `rooms["B"]` looks up the room labeled B. |
| **Object** | A value in memory with a type and an identity | `["A", "B"]` creates a list object. |
| **Reference** | A connection from a name or a position in a collection to an object | After `row = ["A", "B"]`, the name `row` refers to the list. |
| **Mutable** | The same object can change in place. | `row.append("C")` adds a seat to the list. |
| **Immutable** | The object cannot be changed in place. | Once a tuple exists, each position refers to the same object for the life of the tuple. |
| **Hashable** | An object has a hash (an integer used for lookup) that stays fixed during its lifetime. Equal hashable objects have equal hashes. | A string can serve as a dictionary key or set member. |
| **Alias** | Another name for the same object | After `b = a`, both names refer to the same list. |
| **Shallow copy** | A new outer container that refers to the same elements | For a list of rows, `rows.copy()` shares the row lists with `rows`. |
| **Deep copy** | A copy that also copies nested objects as needed | For a list of rows, `deepcopy(rows)` creates a new outer list and new row lists. |
| **Shape** | The size of an array along each axis | `(2, 3)` means two rows and three columns. |

### Keywords and built-in functions

| Keyword or expression | Meaning |
|---|---|
| `"B" in rooms` | A **membership test** asks whether a value belongs to a collection. In a dictionary, `in` checks the keys. In a list or set, it checks the elements. |
| `"B" not in rooms` | Check whether the dictionary lacks the key `"B"`. |
| `rooms.get(label, "Unknown")` | Return the value stored under `label`. If the key is missing, return the default `"Unknown"` and leave the dictionary unchanged. |
| `rooms.items()` | Supply each key and its value as a pair. |
| `rooms.pop("B")` | Remove the key and return its value. A missing key raises `KeyError` unless you supply a default. |
| `x if condition else y` | A **conditional expression** (inline `if/else`) selects one value. Python tests `condition` first, then evaluates only `x` if true or only `y` if false. |
| `a is b` | Tests **identity**. Both names must refer to the same object. |
| `a == b` | Tests **equality**. Two lists are equal when their elements compare equal in the same order. |
| `from copy import deepcopy` | Import the `deepcopy` function from Python’s standard library. |
| `import numpy as np` | Import NumPy using [the community’s standard alias](https://numpy.org/doc/2.4/user/absolute_beginners.html#how-to-import-numpy), `np`. You’ll see `np.array(...)` in examples throughout the NumPy documentation. |

| Built-in call | Result |
|---|---|
| `len(["A", "A", "B"])` | `3`, the number of positions, counting repetitions |
| `set(["A", "A", "B"])` | A set with two distinct labels |
| `sorted({"B", "A"})` | A new list, `["A", "B"]`, in sorted order |
| `repr("")` | `"''"`, a string with two quote marks that make the empty string visible |
| `hash("B")` | An integer that Python uses during lookup. Its value can vary between runs. |

## Choosing a collection

Decide which facts you need to preserve. A list of bookings can record
two visits to the same room. A set of room names can tell you which
rooms were used, but the number and order of the visits disappear.

| Structure | How you access a value | What can change | Example use |
|---|---|---|---|
| List | Ordered positions, `items[0]` | Elements and length | A sequence of bookings |
| Tuple | Ordered positions or unpacking | The slots stay fixed | A pair such as `(name, capacity)` |
| Set | Membership, `name in seen` | Distinct members | Rooms used at least once |
| Dictionary | Keys, `rooms["A"]` | Entries and mapped values | A room record for each label |
| NumPy array | Positions along axes, `seats[0, 1]` | Elements with a common data type | A grid of seat counts |

### Positions and keys

The studio is the second room in a building directory and has the
label `"B"`. Compare how a list and a dictionary find `"studio"`.
Each program then adds `"store"`.

Square brackets around a sequence of values create a list. Braces
around **key–value pairs** create a dictionary. Read `"B": "studio"`
as “the key B maps to the value studio.” After a collection’s name,
square brackets select an entry. Supply a position for a list and a
key for a dictionary.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Ordered sequence
:class-card: comparison-card

```python
names = ["lab", "studio", "office"]
print(names[1])       # studio
names.append("store")
```

Position 1 means “the second item.” Inserting at the front changes positions.
:::
:::{grid-item-card} Keyed lookup
:class-card: comparison-card

```python
rooms = {"A": "lab", "B": "studio"}
print(rooms["B"])    # studio
rooms["C"] = "store"
```

Key `"B"` means “the value attached to this label.” Membership checks keys.
:::
::::

A list preserves insertion order and allows duplicates. Try adding
`names.insert(0, "hall")` before the first `print` in the list example.
The call to `insert` puts `"hall"` at index 0 and shifts the existing
items one place to the right. The room at index 1 becomes `"lab"`.
In the dictionary example, adding
another key leaves `rooms["B"]` unchanged. Assigning to an existing key,
such as `rooms["B"] = "hall"`, replaces its value.

(l04-get)=
### Looking up a key with a default

A directory should display the room name for a known label and
`"Unknown"` for any other label. Use the dictionary method
`get(key, default)`. The first argument tells Python which key to
look up. The second supplies the value to return if the key is missing.

```{code-cell} python
rooms = {"A": "lab", "B": "studio"}
label = "B"
name = rooms.get(label, "Unknown")
print(name)
print(label in rooms)
```

With `"B"`, the program prints `studio` and `True`. Change line 2 to
`label = "Z"`. Now it prints `Unknown` and `False`. The call to `get`
returned the default without adding `"Z"` to `rooms`.

| Expression | Key `"B"` | Key `"Z"` | When to use it |
|---|---|---|---|
| `rooms[label]` | `"studio"` | `KeyError` | The key is required. |
| `label in rooms` | `True` | `False` | Only presence matters. |
| `rooms.get(label)` | `"studio"` | `None` | `None` is a useful default. |
| `rooms.get(label, "Unknown")` | `"studio"` | `"Unknown"` | You need another default. |

**Only a missing key triggers the default.** Restore `label = "B"`
and replace `"studio"` with `""` on line 1. The first print now produces
a blank line and the second still prints `True`. The key exists, so
`get` returns the stored empty string. The same rule holds for a stored
`0`, `False` or `None`.

[Python · Dictionary `get`](https://docs.python.org/3.11/library/stdtypes.html#dict.get)

(l04-dict-loop)=
### Iterating over keys, values and pairs

Suppose the directory contains `rooms = {"B": "studio", "A": "lab"}`.
Choose the loop header according to what you need on each pass.

| Loop header | First pass | Second pass |
|---|---|---|
| `for label in rooms:` | `"B"` | `"A"` |
| `for name in rooms.values():` | `"studio"` | `"lab"` |
| `for label, name in rooms.items():` | `"B"`, `"studio"` | `"A"`, `"lab"` |

The dictionary keeps insertion order. Each item is a tuple such as
`("B", "studio")`. The loop **unpacks** the pair into two names.

```{code-cell} python
rooms = {"B": "studio", "A": "lab"}
for label, name in rooms.items():
    print(label, name)
```

This prints `B studio` and then `A lab`. To list the rooms in label
order, replace the loop header with `for label in sorted(rooms):`
and the body with `print(label, rooms[label])`. Now `A lab` comes
first. `sorted(rooms)` produces a new list of keys and leaves the
directory in its original order.

(l04-conditional)=
### Choosing a value with inline `if/else`

A display shows the first name on a waitlist, or `"No one"` when the
list is empty. Recall {ref}`Lesson 3 on the truth value of a string <l03-implicit-boolean-evaluation>`.
Lists follow the same rule. An empty list counts as false and a
nonempty list counts as true. Start with an `if` statement.

```python
waiting = ["Lee", "Ortiz"]
if waiting:
    next_up = waiting[0]
else:
    next_up = "No one"
print(next_up)
```

Both branches assign a value to `next_up`. A **conditional expression**
lets you write the assignment once. Read the **middle** first.
Python tests the condition, then evaluates only the selected expression.

<div class="syntax-strip l04-choice" role="group" aria-label="Test waiting first. If the list has an item, read waiting[0] on the left. If it is empty, use No one on the right.">
<code><span class="syntax-iterate">waiting[0]</span> if <span class="syntax-result">waiting</span> else <span class="syntax-select">"No one"</span></code>
<div><span class="syntax-iterate">← True · First name</span><span class="syntax-result">Test this first</span><span class="syntax-select">False · Use "No one" →</span></div>
</div>

```{code-cell} python
waiting = ["Lee", "Ortiz"]
next_up = waiting[0] if waiting else "No one"
print(next_up)
```

The list has two names, so Python selects `waiting[0]` and prints
`Lee`. Change line 1 to `waiting = []`. Python selects `"No one"`
and skips `waiting[0]`. That matters because reading position 0 of an
empty list would raise `IndexError`.

Use the longer `if` statement when a branch needs several actions
or the choice is hard to read on one line.

[Python · Conditional expressions](https://docs.python.org/3.11/reference/expressions.html#conditional-expressions)

(l04-set-membership-and-duplicates)=
### Set membership and duplicates

Use `set()` to start an empty set. Empty braces `{}` create a
dictionary. A set literal such as `{"red", "blue"}` lists the members
inside braces without keys or colons.

A log records a color each time a group uses a room. A set keeps
the distinct colors. Predict how many members the set will have
after processing the repeated `"blue"` and adding `"green"`.

```{code-cell} python
seen = set(["blue", "red", "blue"])
seen.add("green")
print(sorted(seen))
print("red" in seen)
```

The display shows `['blue', 'green', 'red']` and then `True`. The
set keeps just one copy of `"blue"`. The call to `sorted` produces
a list for display. A set itself has no positional indexing.

Change `"green"` to `"red"` on line 2. The set already contains
`"red"`, so the sorted list now shows just `['blue', 'red']`. You cannot
recover the two visits by the blue group from the set. To count
visits, keep the log or update a count for each color as visits occur.

### What a tuple keeps fixed

A tuple can hold any Python objects, including lists. Each position in
the tuple holds a **reference** to an object. Once the tuple exists,
Python keeps those references fixed. Each object still follows the
rules of its own type.

Building B has rooms on floors 2 and 3. The tuple below groups the
building label with a list of floors. Follow the reference at index 1.

```{code-cell} python
floors = [2, 3]
building = ("B", floors)
building[1].append(4)

print(building)
print(floors)
print(building[1] is floors)
```

**Which object changes?** Try the second version in place of line 3.

| Line 3 | Target of the change | Result |
|---|---|---|
| `building[1].append(4)` | Add a floor to the existing list. | The tuple displays as `('B', [2, 3, 4])`. |
| `building[1] = [2, 3, 4]` | Replace the reference stored in the tuple. | Python raises `TypeError`. A tuple keeps its references fixed. |

In the first run the final `True` confirms that `building[1]` and `floors`
still refer to the same list.

[Python tutorial · Tuples and sequences](https://docs.python.org/3.11/tutorial/datastructures.html#tuples-and-sequences)

(l04-hashable-dictionary-keys-and-set-members)=
### Hashable dictionary keys and set members

A dictionary uses a key’s **hash**, an integer, to narrow the search,
then compares possible matches for equality. If a key’s hash changed
after insertion, the lookup could start in the wrong place. Python
requires hashable keys and set members.

| Candidate key | Valid | Reason |
|---|---|---|
| `"B"` | Yes | Strings are hashable. |
| `("B", 2)` | Yes | Both parts of the tuple are hashable. |
| `["B", 2]` | No | Lists are mutable and unhashable. |
| `("B", [2, 3])` | No | The tuple is immutable, but it contains an unhashable list. |

Python computes a tuple’s hash from the hashes of its elements.
`hash(("B", 2))` succeeds because both the string and the integer
have hashes. `hash(("B", [2, 3]))` raises `TypeError` because Python
cannot hash the list. The tuple is immutable, yet it cannot serve as a key.

A dictionary can still use a list as a **value**. In
`rooms = {("B", 2): ["studio", "lab"]}`, the key is the building and
floor. Calling `rooms[("B", 2)].append("office")` updates the rooms
on that floor without changing the key.

[Python tutorial · Data structures](https://docs.python.org/3.11/tutorial/datastructures.html#dictionaries)
· [Python glossary · Hashable](https://docs.python.org/3.11/glossary.html#term-hashable)

(l04-reading-nested-type-hints)=
### Reading nested type hints

Read the outer type first, then look inside its brackets. A `list`
hint describes the type of each item. A `dict` hint describes the
keys and the values separately.

<div class="syntax-strip" role="group" aria-label="A dictionary with string keys. Each value is a tuple containing a string and an integer.">
<code>dict[<span class="syntax-result">str</span>, <span class="syntax-iterate">tuple[str, int]</span>]<br>{<span class="syntax-result">"B"</span>: <span class="syntax-iterate">("studio", 12)</span>}</code>
<div class="syntax-key"><span class="syntax-result">Key · room label</span><span class="syntax-iterate">Value · name and capacity, in that order</span></div>
</div>

| Type hint | One possible value | How to read it |
|---|---|---|
| `list[str]` | `["A", "B"]` | Each item is a string. |
| `list[list[str]]` | `[["A", "B"], ["C"]]` | Each item is itself a list of strings. The hint says nothing about row lengths. |
| `list[tuple[str, int]]` | `[("lab", 24), ("studio", 12)]` | Each item is a pair of a string and an integer. |
| `tuple[str, int] \| None` | `("studio", 12)` or `None` | The whole result can be absent. |

For `list[int] | None`, the entire list can be absent. For
`list[int | None]`, an individual item can be absent. The list
`[3, None]` matches only the second hint.

## Aliases and copies

(l04-which-list-does-the-assignment-change)=
### Which list does the assignment change?

A seating plan has two rows. The **outer list** holds a reference to
each row. Each **row** is itself a list of seat labels.

```python
original = [["A", "B"], ["C", "D"]]
```

Read `original[0][1]` one index at a time.

| Expression | Result | How Python gets there |
|---|---|---|
| `original` | `[["A", "B"], ["C", "D"]]` | Follow the name to the outer list. |
| `original[0]` | `["A", "B"]` | Follow the first entry to the row list. |
| `original[0][1]` | `"B"` | Read the second entry in that row. |

In an assignment, the **last index** identifies the entry that changes.

- `original[0][1] = "Z"` follows `original[0]` to a row and replaces
  the label at index 1 in that row.
- `original[0] = ["P", "Q"]` replaces the first entry in the outer
  list. That entry now points to a new row.

(l04-which-objects-does-a-copy-share)=
### Which objects does a copy share?

To try a change without altering `original`, make a second plan called
`draft`. How you create it determines which lists you can safely edit.
Use `is` to check whether two names refer to the same object and `==`
to compare their values.

The list method `.copy()` copies just the outer list. For a copy that
also has its own rows, use `deepcopy`. The statement `from copy import deepcopy` makes
that standard library function available.

| How you start the draft | `draft is original` | `draft[0] is original[0]` |
|---|---|---|
| `draft = original` | `True` · another name for the same list | `True` |
| `draft = original.copy()` | `False` · new outer list | `True` · shared row |
| `draft = deepcopy(original)` | `False` · new outer list | `False` · separate row |

Before any edits, `draft == original` is `True` in all three cases.
That comparison alone cannot tell you whether it is safe to edit a seat.

**Follow the arrows** from the outer lists to the rows. When two arrows
meet at one row, both plans see edits to its seats. Compare **Edit one
seat** and **Replace a row** with each copy method. Each selection
starts with the original seating plan.

<div class="l04-map" data-row-map role="group" aria-label="Explore which rows the original plan and its copy share">
<div class="l04-controls" hidden>
<div role="group" aria-label="Copy method"><span>1. Copy</span><button type="button" data-copy="shallow" aria-pressed="true">Shallow copy</button><button type="button" data-copy="deep" aria-pressed="false">Deep copy</button></div>
<div role="group" aria-label="Change to the draft"><span>2. Change</span><button type="button" data-edit="start" aria-pressed="true">No edit</button><button type="button" data-edit="seat" aria-pressed="false">Edit one seat</button><button type="button" data-edit="row" aria-pressed="false">Replace a row</button></div>
</div>
<div class="l04-operation"><code>original = [["A", "B"], ["C", "D"]]
draft = original.copy()</code></div>
<div class="l04-objects" aria-hidden="true">
<div class="l04-plan"><b>original</b><span>[0]</span><span>[1]</span></div>
<div class="l04-rows">
<strong>Row lists</strong>
<div class="l04-row"><i></i><code>["A", "B"]</code><code hidden>["A", "B"]</code><i></i></div>
<div class="l04-row"><i></i><code>["C", "D"]</code><code hidden>["C", "D"]</code><i></i></div>
</div>
<div class="l04-plan"><b>draft</b><span>[0]</span><span>[1]</span></div>
</div>
<div role="status" aria-atomic="true">The two outer lists share both rows. Both plans show A and B in the first row and C and D in the second.</div>
</div>

### Try the same change in Python

:::{admonition} Browser experiment A · Predict the original plan
:class: experiment

Run the cell with a shallow copy. Change line 5 to `draft[0] = ["P", "Q"]`
and run it again. Restore the seat edit and change line 4 to
`draft = deepcopy(original)`. Predict both identity tests each time.
:::

```{code-cell} python
:tags: [experiment]
from copy import deepcopy

original = [["A", "B"], ["C", "D"]]
draft = original.copy()
draft[0][1] = "Z"

print("original:", original)
print("draft:", draft)
print("same first row:", original[0] is draft[0])
print("same second row:", original[1] is draft[1])
```

- **Edit a seat in a shallow copy.** Both plans show `["A", "Z"]` in
  the first row. Both identity tests are `True`.
- **Replace a row in a shallow copy.** Only the draft shows `["P", "Q"]`.
  The first test is `False`. The unchanged second row is still shared.
- **Edit a seat in a deep copy.** The draft shows `["A", "Z"]` and
  the original keeps `["A", "B"]`. Both tests are `False`. Even the
  two rows that still display `["C", "D"]` are separate lists.

[Python · Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

### What the caller sees after a function call

When you call `revise(plan[0])`, Python gives the parameter `row` a
reference to the same list as `plan[0]`. The call creates a local name.
It makes no automatic copy of the list.

Watch what appears on the left of `=`. An assignment to `row[1]`
changes an entry in the shared list (**mutation**). An assignment
to `row` alone changes which object the local name refers to
(**rebinding**). Predict which edit the caller will see.

```{code-cell} python
def revise(row):
    row[1] = "Z"
    print("inside:", row)


plan = [["A", "B"], ["C", "D"]]
revise(plan[0])
print("after:", plan[0])
```

Replace only line 2 with `row = ["A", "Z"]`. The two versions print
the same thing inside the function. Look at the caller’s result.

| Line 2 | Inside `revise` | After the call |
|---|---|---|
| `row[1] = "Z"` | `['A', 'Z']` | `['A', 'Z']` |
| `row = ["A", "Z"]` | `['A', 'Z']` | `['A', 'B']` |

As the first version prints its result, `row` and `plan[0]` still
refer to the same edited row. In the second version, `row` refers
to a new list and `plan[0]` still points to the original row.

[Python tutorial · Defining functions](https://docs.python.org/3.11/tutorial/controlflow.html#defining-functions)

<p class="l01-practice"><strong>Try P4.1</strong> · In <code>practice/lesson04.md</code>, copy a seating plan with independent rows.</p>

### Removing a key from a copy

The directory for a tour omits a room while the building directory
keeps it. Here the values are strings, so a shallow copy is enough.

```{code-cell} python
rooms = {"A": "lab", "B": "studio"}
tour = rooms.copy()
removed = tour.pop("A", None)
print(removed)
print("A" not in tour, "A" in rooms)
```

The call to `pop` returns `"lab"` and removes `"A"` from `tour`.
Both membership tests print `True`. Change line 3 to
`removed = tour.get("A", None)`. The first output is still `lab`,
but the membership tests now print `False True` because `get` left
the key in place. Both methods accept a default for a missing key.
Without one, `pop` raises `KeyError` and `get` returns `None`.

### Choosing a structure for a weekly schedule

Two study groups share a schedule. One group wants to try a change
while leaving the current schedule intact. The design depends on how
the group will use the data.

| Operation | Representation and reason |
|---|---|
| Find the room at a given day and time | Use a tuple such as `("Mon", "0900")` as a dictionary key. Both strings are hashable. With one booking per time slot, the key identifies one room. |
| Edit one day's list of room names | Use `deepcopy(schedule)` to try changes without editing the daily lists in the original schedule. |
| List the rooms used this week | Add the room names to a set. A room appears once even if both groups booked it. |

## Indexing and slicing text

(l04-selecting-one-item-or-a-slice)=
### Selecting one item or a slice

An **index** selects one item. Index `0` selects the first item and
`-1` selects the last. A **slice** selects a sequence of items. Read
`message[start:stop:step]` like `range(start, stop, step)` in
{ref}`Lesson 3 on ranges <l03-start-stop-and-step-in-a-range>`. Include the start, exclude the stop and move
by the step each time.

The colons hold the places of omitted values. With the default step
of `1`, `message[:4]` starts at the beginning and `message[5:]` runs
to the end. With a step of `-1`, `message[::-1]` starts at the last
character and moves backward to the first.

<div class="syntax-strip" role="group" aria-label="A slice includes its start index and excludes its stop index."><code>text[<span class="syntax-result">start</span>:<span class="syntax-select">stop</span>:<span class="syntax-iterate">step</span>]</code><div class="syntax-key"><span class="syntax-result">first included position</span><span class="syntax-select">first excluded position</span><span class="syntax-iterate">distance between positions</span></div></div>

Predict the first and last characters of `"DATA SET"`. Trace position 4,
the space, through the two slices on line 3 and the reverse slice on line 4.

```{code-cell} python
message = "DATA SET"
print(message[0], message[-1])
print(message[:4], message[5:])
print(message[::-1])
```

The first line displays `D T`. Index `0` counts from the beginning
and `-1` counts back from the end.

**Follow the space.** In `"DATA SET"`, the space is at index 4.
Try the middle line below alongside the two original operations.

| Operation | Output | Where did the space come from? |
|---|---|---|
| `print(message[:4], message[5:])` | `DATA SET` | Both slices skip index 4. `print` inserts a separator. |
| `print(message[:4] + message[5:])` | `DATASET` | Joining the slices adds no separator. |
| `print(message[::-1])` | `TES ATAD` | The reverse slice includes the original space. |

(l04-read-a-code-without-losing-leading-zeros)=
### Read a code without losing leading zeros

| Index | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Character | `B` | `I` | `O` | `-` | `0` | `0` | `4` | `2` |

:::{admonition} Browser experiment B · Identify the stop boundary
:class: experiment

Predict which slices include the hyphen at position 3. Run the cell,
then add `print(repr(code[len(code):]))`. The quotes from `repr`
make even an empty string visible.
:::

```{code-cell} python
code = "BIO-0042"
print("first / last:", code[0], code[-1])
print("prefix:", code[:3])
print("suffix:", code[4:])
print("positions 2 through 4:", code[2:5])
print("every other character:", code[::2])
```

<figure class="lesson-flow">
<figcaption>Trace the parts of <code>"BIO-0042"</code> from left to right</figcaption>
<ol>
<li><strong>Prefix · <code>code[:3]</code></strong><span>Positions 0 through 2 give <code>"BIO"</code>. The first character is <code>"B"</code>.</span></li>
<li><strong>Separator · <code>code[3]</code></strong><span>The hyphen sits between the two slices.</span></li>
<li><strong>Suffix · <code>code[4:]</code></strong><span><code>"0042"</code> ends in <code>"2"</code>. Keeping text preserves the leading zeros. Converting to an integer gives <code>42</code>.</span></li>
</ol>
</figure>

**Which selections include the hyphen?**

- `code[2:5]` takes positions 2, 3 and 4, giving `"O-0"`. Only this
  slice in the cell includes the hyphen.
- `code[::2]` takes positions 0, 2, 4 and 6, giving `"BO04"`.

**What happens at index 8?** The last valid position is 7. The extra slice
`code[len(code):]` starts at 8 and returns an empty string, displayed
as `''` by `repr`. A single index such as `code[8]` requests a missing
character and raises `IndexError`.

[Python tutorial · Text](https://docs.python.org/3.11/tutorial/introduction.html#text)

### Look up a tuple and unpack its fields

The room directory now stores a name and a capacity under each
key. Trace the lookup on line 2 before assigning the two fields.
Predict the result of the membership test on line 4.

```{code-cell} python
rooms = {"A": ("lab", 24), "B": ("studio", 12)}
name, capacity = rooms["B"]
print(name, capacity)
print("C" in rooms)
```

The lookup `rooms["B"]` returns the tuple `("studio", 12)`.
**Unpacking** assigns the two elements in order, so `name` becomes
`"studio"` and `capacity` becomes `12`. The first print shows `studio 12`.

The dictionary's keys are `"A"` and `"B"`. Testing `"C" in rooms`
returns `False`. Replacing `"C"` with `"studio"` still gives `False`
because the name is inside a value. Testing `"B" in rooms` gives `True`.

<p class="l01-practice"><strong>Try P4.2</strong> · In <code>practice/lesson04.md</code>, combine a slice with a catalog lookup.</p>

(l04-arrays)=
## NumPy arrays

### Rows, columns and shape

An **array** stores elements with a common data type, its `dtype`.
When you see `values: np.ndarray` in a function header, the caller
should supply a NumPy array. The hint alone leaves the dimensions and
element type open. Check those in the function’s input requirements.

| Syntax | Role |
|---|---|
| `np.array([2, 4, 6])` | Call a function to create an array. |
| `values.shape` | Read an attribute of an existing array. No parentheses are needed. |
| `values.copy()` | Call a method on the array to make an independent copy of its numeric data. |

A two-dimensional array has a row axis and a column axis. For shape
`(2, 3)`, row indices are 0–1 and column indices are 0–2. Use a comma
to separate the axis selections. A colon alone selects every position
along that axis.

<div class="l04-map matrix-demo" data-matrix role="group" aria-label="Select cells of a two-dimensional NumPy array">
<div class="l04-operation"><code>matrix = np.array([[2, 4, 6], [1, 3, 5]])</code></div>
<div class="l04-controls" hidden>
<div role="group" aria-label="Choose an index or a slice"><button type="button" aria-pressed="true"><code>matrix[1, 2]</code></button><button type="button" aria-pressed="false"><code>matrix[:, 0]</code></button><button type="button" aria-pressed="false"><code>matrix[1, :]</code></button><button type="button" aria-pressed="false"><code>matrix[:, 1]</code></button><button type="button" aria-pressed="false"><code>matrix[:, 1:2]</code></button></div>
</div>
<div class="matrix-body">
<table aria-label="Values of matrix"><thead><tr><td></td><th scope="col">Column 0</th><th scope="col">Column 1</th><th scope="col">Column 2</th></tr></thead><tbody>
<tr><th scope="row">Row 0</th><td>2</td><td>4</td><td>6</td></tr>
<tr><th scope="row">Row 1</th><td>1</td><td>3</td><td class="selected">5</td></tr>
</tbody></table>
<div role="status" aria-atomic="true"><code>matrix[1, 2]</code><strong>5</strong><span>Row 1 and column 2 intersect at a single value.</span></div>
</div>
</div>

NumPy arithmetic operates **element by element**. Adding one number
to an array adds it to every element and produces a new array of the
same shape. The examples call `.tolist()` to display the result as
a Python list.

Read column 0 from top to bottom. Select `matrix[:, 0]` to highlight those cells.
Compare the order with the list printed on line 5. Then predict the six
values that line 6 will print after adding 10 to each entry.

```{code-cell} python
import numpy as np

matrix = np.array([[2, 4, 6], [1, 3, 5]])
print(matrix[1, 2])
print(matrix[:, 0].tolist())
print((matrix + 10).tolist())
```

Match each printed line to its selection or calculation.

| Output | Source |
|---|---|
| `5` | Row 1 and column 2 meet at one value. |
| `[2, 1]` | `matrix[:, 0]` reads down column 0 into a one-dimensional array. |
| `[[12, 14, 16], [11, 13, 15]]` | Adding 10 produces a new array. The original keeps its values. |

Compare these selections by printing their `.shape` attributes. A
single integer index removes that axis. A slice preserves it, even
when it includes only one column. The comma in `(3,)` marks a tuple
with one item, so this shape means one axis of length 3.

| Selection | Values shown as lists | Shape |
|---|---|---|
| `matrix[1, :]` | `[1, 3, 5]` | `(3,)` |
| `matrix[:, 1]` | `[4, 3]` | `(2,)` |
| `matrix[:, 1:2]` | `[[4], [3]]` | `(2, 1)` |

### Assigning one value to a slice

In the grid above, select `matrix[:, 0]`. On the right of an assignment
that expression reads the first column. On the left it selects the
cells to change. Append these lines to the matrix example.

```python
draft = matrix.copy()
draft[:, 0] = -1
print(draft.tolist())
```

| Row | Original `matrix` | Updated `draft` |
|---|---|---|
| 0 | `[2, 4, 6]` | `[-1, 4, 6]` |
| 1 | `[1, 3, 5]` | `[-1, 3, 5]` |

NumPy places the same number in **every selected cell**. Change
`0` to `2` in the column selection. The last column now contains
`-1` in both rows. The copy keeps the original matrix unchanged.

### List repetition and array arithmetic

For the same three numbers, predict the length and values of each
result. The meaning of `*` depends on the object on its left.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} List operators
:class-card: comparison-card

```python
values = [2, 4, 6]
print(values * 2)
# [2, 4, 6, 2, 4, 6]
```

The list is repeated. Its length changes.
:::
:::{grid-item-card} Array operators
:class-card: comparison-card

```python
import numpy as np
values = np.array([2, 4, 6])
print(values * 2)
# [ 4  8 12]
```

Each element is multiplied. The shape stays the same.
:::
::::

(l04-boolean-masks-and-shared-storage)=
### Boolean masks and shared storage

A comparison such as `grid >= 4` produces a **Boolean mask**, an
array of truth values with one entry per position. A basic slice of
a NumPy array gives a **view** of the original data. Editing through
that view can change the original array. Use `.copy()` when the
selected values must be independently editable.

:::{admonition} Browser experiment C · Shape, comparison, and a view
:class: experiment

Predict the shapes of the column and the mask. Run with
`copy_column = False`, then change the setting to `True`.
Compare `grid[0, 1]` after the edit in each run.
:::

```{code-cell} python
import numpy as np

grid = np.array([[2, 4, 6], [1, 3, 5]])
copy_column = False
column = grid[:, 1].copy() if copy_column else grid[:, 1]
print("grid shape:", grid.shape, "column shape:", column.shape)
print("mask:", grid >= 4)
column[0] = 99
print("grid after column edit:", grid)
```

**Before the edit**, the grid and its mask both have shape `(2, 3)`.
The selected column has shape `(2,)`.

| Row | Original values | `grid >= 4` |
|---|---|---|
| 0 | `[2, 4, 6]` | `[False, True, True]` |
| 1 | `[1, 3, 5]` | `[False, False, True]` |

The **4** passes because the comparison includes equality.

**After the edit**, add `print(column[0], grid[0, 1])` after line 8.
Read the {ref}`conditional expression <l04-conditional>` on line 5
from the middle. `copy_column` selects the left side for `True` and
the right side for `False`. Python evaluates only the selected side.

| Setting | What line 5 selects | After `column[0] = 99` |
|---|---|---|
| `False` | The view `grid[:, 1]` shares the grid's data. | The print shows `99 99` because both positions refer to the same storage. |
| `True` | The call `.copy()` gives the column its own storage. | The print shows `99 4` because the grid keeps its original value. |

For a **one-dimensional array**, try `values = np.array([8, 2, 6, 4, 9])`.

<figure class="lesson-flow">
<figcaption>Which position does <code>sample[0]</code> refer to?</figcaption>
<ol>
<li><strong>Slice</strong><span><code>sample = values[1::2]</code> starts at 1 and steps by 2, selecting 2 and 4.</span></li>
<li><strong>Edit the view</strong><span><code>sample[0] = 7</code> changes the first item in that view.</span></li>
<li><strong>Inspect the array</strong><span><code>values[1]</code> now holds <code>7</code>.</span></li>
</ol>
</figure>

With a fresh array, try the same edit after copying the slice. The
copy has its own storage, so `values[1]` stays at `2`.

[NumPy · Indexing](https://numpy.org/doc/2.4/user/basics.indexing.html)
· [NumPy · Copies and views](https://numpy.org/doc/2.4/user/basics.copies.html)

<p class="l01-practice"><strong>Try P4.3</strong> · In <code>practice/lesson04.md</code>, update a row in an availability map.</p>

## Troubleshooting

| Symptom | What to check |
|---|---|
| `IndexError` at the last item | Check `len(items)`. For a nonempty sequence the last nonnegative index is `len(items) - 1`. |
| `KeyError` on a lookup | Check the key and its type. If a missing key is expected, use `in` to test for it or `get` to supply a default. |
| `TypeError` about an unhashable key | Inspect every part of a tuple key for a list or another unhashable object. |
| Editing a copy changes the original | Compare the inner rows with `is`. For NumPy, check whether a slice shares the original data. |
| The values are right but the shape is wrong | Compare an integer index with a one-column slice. Inspect `.shape` after each selection. |

## Assignments and submission

| Work in HW2 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson04.md` and `practice/lesson04.py` | `python check.py --practice 4` |
| Homework | `lesson04.md` and `lesson04.py` | `python check.py --lesson 4` |

**HW2 is due before class at Lesson 9.**

**Next lesson** · [Iteration and data-processing patterns](lesson05.ipynb).

(l04-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-04">
<summary><strong>What changes when you turn rows into columns?</strong><span>Optional · Ungraded · 3 min</span></summary>

Two sensors take a reading at each of three times. Each row below
belongs to one sensor. To compare both sensors at the same instant,
it would be useful to have one row **per time**.

For a two-dimensional NumPy array, `.T` swaps the row and column
positions. This is called a **transpose**. Read `readings.T` as an
attribute. There are no parentheses.

```{code-cell} python
import numpy as np

readings = np.array([[2, 4, 6], [1, 3, 5]])
by_time = readings.T
print(readings.shape, by_time.shape)
print(by_time)
by_time[1, 0] = 40
print(readings[0, 1])
```

Expected output

```text
(2, 3) (3, 2)
[[2 1]
 [4 3]
 [6 5]]
40
```

The middle row pairs 4 and 3 from the second observation time.
Why did the original 4 change? The transpose is a **view**. Two
index pairs now refer to the same stored value. Revisit
{ref}`shared array storage <l04-boolean-masks-and-shared-storage>`.

**Try it.** Use `by_time = readings.T.copy()`. Which line of output changes?

<details class="beyond-answer">
<summary>Check your prediction</summary>

Only the last line changes, from `40` to `4`. The copy starts
with the same measurements in the same transposed order and owns
its own data. Use a copy if you plan to edit the values independently.

</details>

[NumPy · Transposing an array](https://numpy.org/doc/2.4/reference/generated/numpy.ndarray.T.html)

</details>
