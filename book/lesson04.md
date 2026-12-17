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

```sh
python -m pip install numpy==2.4.6
python -c "import numpy as np; print(np.__version__)"
```

Check for `2.4.6` before running either file.

If the version check fails, use the **Python: Select Interpreter**
command in VS Code. Open a new terminal and check which Python
executable it uses. See {ref}`Workspace help <course-packages>` for package
and interpreter checks. The browser runs its own Python environment.

Use `practice/lesson04.py` in **HW2** for the three practice activities.
The graded `lesson04.py` lives at the root of the repository.

## Vocabulary and built-ins

A list of room names lets you retrieve the second room by position.
A dictionary lets you look up room B by its label, regardless of
where it appears in the directory. A seating plan raises another
design choice. To try a new arrangement while keeping the original
plan, you need to know which objects your copy shares with it.

| Term | Meaning | Example |
|---|---|---|
| **Index** | A position in a sequence, starting at zero | `rooms[1]` selects the second room in a list. |
| **Key** | A value used to look up an entry in a dictionary | `rooms["B"]` looks up the room labeled B. |
| **Mutable** | An object can change in place. | `rooms.append("lab")` changes a list. |
| **Immutable** | An object’s own contents stay fixed. | A tuple keeps the same references in its slots. |
| **Hashable** | An object has a hash (an integer used for lookup) that stays fixed during its lifetime. Equal hashable objects have equal hashes. | A string can serve as a dictionary key or set member. |
| **Alias** | Another name for the same object | After `b = a`, both names refer to the same list. |
| **Shallow copy** | A new outer container with references to the original elements | `rows.copy()` shares the inner lists with `rows`. |
| **Shape** | The size of an array along each axis | `(2, 3)` means two rows and three columns. |

### Keywords and built-in functions

| Keyword or expression | Meaning |
|---|---|
| `"B" in rooms` | Tests for the element `"B"` in a list or set. For a dictionary, the test looks for a key. |
| `a is b` | Tests **identity**. Both names must refer to the same object. |
| `a == b` | Tests **equality**. Two lists are equal when their elements compare equal in the same order. |
| `import numpy as np` | Makes the NumPy module available under the name `np`. |

| Built-in call | Result |
|---|---|
| `len(["A", "A", "B"])` | `3`, the number of positions, counting repetitions |
| `set(["A", "A", "B"])` | A set with two distinct labels |
| `sorted({"B", "A"})` | A new list, `["A", "B"]`, in sorted order |
| `hash("B")` | An integer that Python uses during lookup. Its value can vary between runs. |

To experiment in this chapter, choose {ref}`Live Code <browser-live>`
from the rocket menu. You can run each cell independently.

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

Each program looks up `"studio"` in a different directory, then adds
`"store"`. Compare what the two lookups depend on.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Ordered sequence
:class-card: comparison-card

```python
rooms = ["lab", "studio", "office"]
print(rooms[1])       # studio
rooms.append("store")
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
`rooms.insert(0, "hall")` before the first `print` in the list example.
The room at index 1 becomes `"lab"`. In the dictionary example, adding
another key leaves `rooms["B"]` unchanged. Assigning to an existing key,
such as `rooms["B"] = "hall"`, replaces its value.

### Set membership and duplicates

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

In `rooms = {("B", 2): ["studio", "lab"]}`, the tuple is the **key**
and the list is the **value**. The statement
`rooms[("B", 2)].append("office")` edits the list. It leaves the key
unchanged. A tuple can hold a list without preventing edits to that list.
Try `hash(("B", 2))` and `hash(("B", [2, 3]))` in a Python terminal.
The second call raises `TypeError` because of the inner list.

[Python tutorial · Data structures](https://docs.python.org/3.11/tutorial/datastructures.html#dictionaries)
· [Python glossary · Hashable](https://docs.python.org/3.11/glossary.html#term-hashable)

## Aliases and copies

### The difference between editing a row and replacing it

A two-dimensional seating plan can be a list of rows. In
`original = [["A", "B"], ["C", "D"]]`, the expression `original[0]`
selects the first row. A second index, `original[0][1]`, selects the
second item in that row.

<div class="object-visual" role="group" aria-label="Original and shallow copy are different outer lists, but their first slots refer to the same inner row. A row-by-row copy has separate row objects.">
<div class="object-labels"><code>original</code><span>↘</span><code>shallow</code><span>↗</span></div>
<div class="object-list"><span class="visual-caption">shared inner row</span><div class="slots"><span><small>0</small><b>A</b></span><span><small>1</small><b>B</b></span></div></div>
<div class="object-binding"><code>row_copy</code><span>different outer list</span><strong>[A, B]</strong><span>different inner row</span></div>
</div>

Consider three ways to start a proposed revision. Trace from the outer
list to the row that holds `"B"`.

| Statement | Creates an outer list | Copies each row |
|---|---|---|
| `alias = original` | No | No |
| `shallow = original.copy()` | Yes | No |
| `row_copy = [row[:] for row in original]` | Yes | Yes |

The last expression is a **list comprehension**. It visits each row
and places `row[:]`, a full slice of that row, into a new list. For
this two-level list of strings, each row can now be edited independently.
The immutable strings can safely be shared.

:::{admonition} Browser experiment A · Follow both levels
:class: experiment

Predict which printed lists will contain `"Z"`. Run the cell, then
replace line 5 with `shallow[0] = ["P", "Q"]`. Compare the two
identity tests before and after the replacement.
:::

```{code-cell} python
original = [["A", "B"], ["C", "D"]]
alias = original
shallow = original.copy()
row_copy = [row[:] for row in original]
shallow[0][1] = "Z"  # Try replacing the entire row instead.

print("original:", original)
print("alias:", alias)
print("shallow:", shallow)
print("row copy:", row_copy)
print("same outer list:", original is shallow)
print("same first row:", original[0] is shallow[0])
```

The original line 5 follows the reference in `shallow[0]` and changes
an item in the shared row. The **original**, **alias** and **shallow**
lists all show `"Z"`. The row copy still has `"B"`.

The replacement line changes the reference in the first slot of
`shallow`. The original and its alias still point to the old row.
The first identity test remains `False` because the outer lists are
different. The second changes from `True` to `False` because the
first rows are now different objects too.

**Check a copy before editing it.** Immediately after line 4, compare
`original == row_copy` with `original is row_copy`. The first test
returns `True` because the contents match. The second returns `False`
because these are two lists. The test `original[0] is row_copy[0]`
also returns `False`, so an edit to that row in the copy stays local.

[Python · Shallow and deep copies](https://docs.python.org/3.11/library/copy.html)

<p class="l01-practice"><strong>Try P4.1</strong> in <code>practice/lesson04.md</code> to make a seating plan whose rows can be edited independently.</p>

## Indexing and slicing text

### Selecting one item or a slice

An **index** selects one item. A **slice** selects a sequence of
items. As in `range`, the stop is excluded.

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
and `-1` counts back from the end. The next line displays `DATA SET`.
The first slice ends before the space at position 4 and the second
starts at position 5. The space you see comes from `print` separating
its two arguments. Try `print(message[:4] + message[5:])`. Joining
the two slices produces `DATASET` because both slices skip position 4.

The final line displays `TES ATAD`. With step `-1` and both endpoints
omitted, Python starts at the last character and walks backward through
the entire string.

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

The first and last characters are `B` and `2`. The prefix `BIO`
uses positions 0 through 2. The suffix `0042` keeps its two leading
zeros because it remains text. Converting it to an integer would
give `42`.

Only `code[2:5]` includes the hyphen. Its three characters are
`"O-0"`. The step in `code[::2]` selects positions 0, 2, 4 and 6,
giving `"BO04"`.

The extra slice starts at `len(code)`, which is 8. The final character
is at index 7, so there are no characters left. The result is the empty
string, displayed as `''` by `repr`. A single index such as `code[8]`
requests a character that doesn't exist and raises `IndexError`.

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

<p class="l01-practice"><strong>Try P4.2</strong> in <code>practice/lesson04.md</code> to combine text slicing with a catalog lookup.</p>

## NumPy arrays

### Rows, columns and shape

An **array** stores elements with a common data type, its `dtype`.
A two-dimensional array has a row axis and a column axis. For shape
`(2, 3)`, row indices are 0–1 and column indices are 0–2. Use a comma
to separate the axis selections. A colon alone selects every position
along that axis.

<div class="object-visual" role="group" aria-label="A two-by-three array has two rows and three columns. Row zero contains 2, 4, 6 and row one contains 1, 3, 5."><div class="object-labels"><code>row 0</code><span>→</span><code>row 1</code><span>→</span></div><div class="object-list"><span class="visual-caption">column indices 0 · 1 · 2</span><div class="slots"><span><small>column 0</small><b>2 / 1</b></span><span><small>column 1</small><b>4 / 3</b></span><span><small>column 2</small><b>6 / 5</b></span></div></div><div class="object-binding"><code>array[:, 1]</code><strong>[4, 3]</strong><span>one value from each row</span></div></div>

Predict the value in the second row and third column. Then read down
the first column to predict the two values printed on line 5.

```{code-cell} python
import numpy as np

matrix = np.array([[2, 4, 6], [1, 3, 5]])
print(matrix[1, 2])
print(matrix[:, 0].tolist())
print((matrix + 10).tolist())
```

The second row has index 1, and the third column has index 2.
Their intersection, `matrix[1, 2]`, contains `5`. The selection
`matrix[:, 0]` takes column 0 from each row and gives a
one-dimensional array containing 2 and 1. The method `.tolist()`
converts an array to a Python list for display. Adding 10 to the
matrix gives `[[12, 14, 16], [11, 13, 15]]` because NumPy adds
the number to every element.

Compare these selections by printing their `.shape` attributes. A
single integer index removes that axis. A slice preserves it, even
when it includes only one column.

| Selection | Values shown as lists | Shape |
|---|---|---|
| `matrix[1, :]` | `[1, 3, 5]` | `(3,)` |
| `matrix[:, 1]` | `[4, 3]` | `(2,)` |
| `matrix[:, 1:2]` | `[[4], [3]]` | `(2, 1)` |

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

The grid has shape `(2, 3)`. The column has shape `(2,)`, and the
mask has shape `(2, 3)`. Its first row is `[False, True, True]`
and its second is `[False, False, True]`. The value **4** passes
because the comparison includes equality.

Line 5 uses a conditional expression. Python checks `copy_column`
first and evaluates just one of the two choices. Add
`print(column[0], grid[0, 1])` after line 8 to see the difference.

| Setting | What line 5 selects | After `column[0] = 99` |
|---|---|---|
| `False` | The view `grid[:, 1]` shares the grid's data. | The print shows `99 99` because both positions refer to the same storage. |
| `True` | The call `.copy()` gives the column its own storage. | The print shows `99 4` because the grid keeps its original value. |

[NumPy · Indexing](https://numpy.org/doc/2.4/user/basics.indexing.html)
· [NumPy · Copies and views](https://numpy.org/doc/2.4/user/basics.copies.html)

<p class="l01-practice"><strong>Try P4.3</strong> in <code>practice/lesson04.md</code> to create a Boolean availability map and update a whole row.</p>

## Troubleshooting

| Symptom | What to check |
|---|---|
| `IndexError` at the last item | Check `len(items)`. For a nonempty sequence the last nonnegative index is `len(items) - 1`. |
| `KeyError` on a lookup | Inspect the key and its type. Check membership before retrieving a value if the key may be absent. |
| `TypeError` about an unhashable key | Inspect every part of a tuple key for a list or another unhashable object. |
| Editing a copy changes the original | Compare the inner rows with `is`. For NumPy, check whether a slice shares the original data. |
| The values are right but the shape is wrong | Compare an integer index with a one-column slice. Inspect `.shape` after each selection. |

### Choosing a structure for a weekly schedule

Two study groups share a schedule. One group wants to try a change
while leaving the current schedule intact. The design depends on how
the group will use the data.

| Operation | Representation and reason |
|---|---|
| Find the room at a given day and time | Use a tuple such as `("Mon", "0900")` as a dictionary key. Both strings are hashable. With one booking per time slot, the key identifies one room. |
| Edit one day's list of room names | If the schedule is a list of daily lists, copy the outer list and each day's list. A shallow copy alone still shares the daily lists. |
| List the rooms used this week | Add the room names to a set. A room appears once even if both groups booked it. |

## Assignments and submission

Run the checks from the **HW2 root** after saving your edits.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson04.md` and `practice/lesson04.py` | `python check.py --practice 4` |
| Graded homework | `lesson04.md` and `lesson04.py` | `python check.py --lesson 4` |

Record assistance under **Lesson 4** in `DOCUMENTATION.md`. Commit
and push your progress. Verify the latest commit on GitHub. Finish
any remaining tasks outside class. **HW2 is due before class at Lesson 9.**

**Next lesson** · [Iteration and data-processing patterns](lesson05.ipynb).
Reopen HW2 to work with sequences, paired records and arrays.
