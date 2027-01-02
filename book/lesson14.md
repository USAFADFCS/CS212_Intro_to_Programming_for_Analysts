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

# Lesson 14 · Algorithms, data structures, and efficiency

:::{admonition} Lesson objectives
:class: learning-objectives

1. Analyze a problem's required operations and select data structures that support them effectively.
2. Implement common operations such as search, lookup, counting, and ordering.
3. Compare the computational cost of alternative approaches as data size changes.
4. Recognize common constant, linear, and quadratic growth patterns in code.
5. Refactor an inefficient solution by changing its algorithm or data structure.
:::

## Vocabulary and built-ins

| Term | Meaning | Example |
|---|---|---|
| **Algorithm** | A sequence of steps for solving a problem | To find the largest reading in a nonempty list, start with the first reading and replace it whenever a larger one appears. |
| **Auxiliary space** | Extra storage the algorithm needs | While reading a file, a program stores every distinct word in a set. The set needs more space as the number of distinct words grows. |
| **Big O** | An upper bound on how quickly work or storage can grow with input size | Scanning `n` numbers once costs `O(n)` time if each comparison costs the same. Doubling the list roughly doubles the worst-case work. |
| **Data structure** | A way to organize data so particular operations are convenient | A list keeps both entries in `["A", "A"]`. A set stores `"A"` just once, which helps when you only want distinct IDs. |
| **Greedy rule** | A rule that commits to the best available choice at each step | Using coins worth 1, 3 and 4 units, taking the largest coin that fits makes 6 as 4 + 1 + 1. Choosing 3 + 3 instead uses fewer coins. |
| **Index** | A structure built to retrieve related information by key | A dictionary `{"Li": 12, "Ortiz": 23}` lets you find Ortiz’s seat by name without scanning a seating chart. |
| **Linear search** | Inspect items one at a time | To find `9` in `[4, 7, 9]`, compare it with `4`, then `7`, then `9`. The match ends the search. |
| **Sort key** | The value used to order a record | To list names from shortest to longest, use `len` as the key. `"Jo"` has key 2 and precedes `"Kim"` with key 3. |
| **Stable sort** | Records with equal keys retain their input order | `sorted(["Li", "Jo", "A"], key=len)` returns `["A", "Li", "Jo"]`. Python preserves the order of the two names of length 2. |
| **Test oracle** | A way to decide whether a result is correct | Count the two zeros in `[0, 3, 0]` by hand. A function that reports one zero fails this independent check. |
| **Time complexity** | How the work grows as the input grows | Searching an unsorted list of 20 numbers for a missing value takes 20 comparisons. With 40 numbers it takes 40. |

### Collection operations and sort keys

| Syntax | What it does |
|---|---|
| `for i, name in enumerate(["Li", "Jo"]):` | Python supplies both the position and the item each time. The loop body sees `0` and `"Li"`, then `1` and `"Jo"`, without a separate counter. |
| `list(range(3))` | Collect the values `[0, 1, 2]`. The upper limit 3 is excluded. |
| `sum([True, False, True])` | Return `2`. Each `True` contributes 1, so the sum counts how many checks passed. |
| `7 in [4, 7, 3]` | Search the list from the start. Finding `7` in the second position gives `True`. |
| `7 in {4, 7, 3}` | Check membership in a set. This returns `True` but gives no position. |
| `set([2, 4, 2])` | Build a set containing just `2` and `4`. The set discards positions and frequencies. |
| `{1, 2} & {2, 3}` | The intersection `{2}` contains the value present in both sets. |
| `{1, 2} - {2, 3}` | The difference `{1}` contains values in the first set that are absent from the second. |
| `scores.get("Jo")` | With `scores = {"Jo": 9}`, this returns `9`. A missing key such as `"Li"` gives `None` by default. |
| `team["A"]["wins"]` | With `team = {"A": {"wins": 5}}`, the first key finds a dictionary and the second retrieves `5`. |

Python calls the key function once per item and orders the items by the values it returns.

| Syntax | How the ordering works |
|---|---|
| `sorted(names, key=len)` | With `names = ["Ava", "Jo"]`, get a new list `["Jo", "Ava"]` ordered by length. The original stays unchanged. |
| `names.sort(key=len)` | With `names = ["Ava", "Jo"]`, move the shorter name first in `names` itself. The method returns `None`. |
| `lambda pair: pair[0]` | `lambda` creates a function. The name before the colon is its parameter. The expression after the colon gives its return value. For the pair `(7, "Jo")`, this function returns `7`. |

## Searching a sequence

### Choose the information to keep

A bus route lists its stops in travel order. The bus visits Oak twice. To check whether the bus serves Oak, the first
visit is enough. To board on the return trip, you need the second visit.

```{code-cell} python
stops = ["Oak", "Elm", "Oak", "Ash"]

# The second stop and the first visit to Oak answer different questions.
print(stops[1])
print(stops.index("Oak"))
```

Expected output

```text
Elm
0
```

`stops[1]` finds a name by position. `stops.index("Oak")` finds the first
position by name and raises `ValueError` if the name is missing.

The **query** (the caller’s question) determines when a search can stop.

| Request | Answer | When the search can stop |
|---|---|---|
| Read position 1. | `"Elm"` | Use `stops[1]` directly. |
| Does the bus serve Oak? | `True` | At the first match. |
| Where is the first Oak? | `0` | At the first match. Save its position. |
| How many visits to Oak? | `2` | At the end. Count every match. |
| Where are all Oak visits? | `[0, 2]` | At the end. Save every matching position. |

### Stop at the first match

For a list, `target in stops` performs a **linear search**. Python checks
stops in order until it finds a match or runs out of stops.

**How many stops will Python inspect to find Elm?** The loop repeats the
membership test with a counter. As in
{ref}`Lesson 5 on searching <l05-reporting-a-failed-search-once>`, `break`
ends the search. The `else` aligned with `for` runs only if the loop
finishes without a `break`.

```{code-cell} python
stops = ["Oak", "Elm", "Oak", "Ash"]
target = "Elm"

# Check whether the list contains the target.
print(target in stops)

# Repeat the search with a counter so the cost is visible.
inspected = 0
for stop in stops:
    inspected += 1
    if stop == target:
        print(True, inspected)
        break
else:
    # Report a miss only after exhausting the list.
    print(False, inspected)
```

Expected output

```text
True
True 2
```

In `target in stops`, `in` tests membership and returns a Boolean. In
`for stop in stops:`, it introduces the iterable. The loop inspects Oak
and Elm, so position `1` takes **two** inspections to find.

| Value of `target` | Stops inspected by each search | Inspections | Result |
|---|---|---:|---|
| `"Oak"` | Oak | 1 | `True` |
| `"Elm"` | Oak, Elm | 2 | `True` |
| `"Ash"` | Oak, Elm, Oak, Ash | 4 | `True` |
| `"Hill"` | Oak, Elm, Oak, Ash | 4 | `False` |

Try `"Ash"` and `"Hill"`. Both take four inspections. For Ash, `break`
skips the loop’s `else`. For Hill, `else` prints `False 4`. Review
{ref}`how a loop ends <l05-loop-else>`.

With `"Oak"`, the search stops before the second visit.

[Python · Membership tests](https://docs.python.org/3.11/reference/expressions.html#membership-test-operations)

### Match the collection to the required operation

A route map needs one marker per stop. A timetable needs every visit in order.

| Collection built from the route | What it retains for Oak | What it tells you |
|---|---|---|
| Set of names | One member, `"Oak"` | Whether the bus serves Oak |
| Dictionary of counts | `"Oak": 2` | How often the bus visits Oak |
| Dictionary of first positions | `"Oak": 0` | Where the bus first visits Oak |
| Dictionary of visit histories | `"Oak": [0, 2]` | Where each visit occurs |

For 100 visits to Oak, a count needs one integer. A full history needs
100 positions. That extra storage is **auxiliary space**.

(compare-sets-of-stop-names)=
### Find shared and unique values with set operations

Where can a rider transfer between two routes? A set of names for each
route ignores repeated visits. The eastbound bus visits Oak, Elm, Oak
and Ash. The westbound bus visits Elm and Hill. Predict the transfer
stops and the eastbound-only stops.

- `east & west` gives the **intersection**, stops on both routes.
- `east - west` gives the **difference**, stops in `east` missing from `west`.

Both operations return new sets.

```{code-cell} python
stops = ["Oak", "Elm", "Oak", "Ash"]

# Keep just the distinct names in each direction.
east = set(stops)
west = set(["Elm", "Hill"])

# Compare shared stops with stops served only eastbound.
print(east & west)
print(east - west)
```

One possible output

```text
{'Elm'}
{'Oak', 'Ash'}
```

Riders can transfer at Elm. Only the eastbound bus serves Oak and Ash,
which can print in either order. Reversing the difference gives
`west - east == {"Hill"}`.

Building `east` visits all four entries and loses the second Oak.
Afterward, a membership test uses a **hash**, a number computed from
the name, to narrow the search. Python checks the name itself to resolve
ambiguity. For short names, a set lookup takes constant time on average.
Doubling the number of stops need not double the work of a lookup.

[Python tutorial §5.4 · Sets](https://docs.python.org/3.11/tutorial/datastructures.html#sets)

(l14-building-and-using-an-index)=
## Building and using an index

### Distinguish a valid zero from a missing key

A list index is a position. A **lookup index** stores answers by key.
Here each key gives a stop’s first position. How will `get` distinguish
Oak at position zero from Hill, which is absent?

```{code-cell} python
# Store the position of each name's first appearance.
first = {"Oak": 0, "Elm": 1, "Ash": 3}

# Compare a lookup at position zero with an absent key.
print(first.get("Oak"))
print(first.get("Hill"))
print("Hill" in first)
```

Expected output

```text
0
None
False
```

Oak’s position is `0`. The missing Hill key gives `None`. Both values
count as false, so `if first.get(name):` would reject Oak. Test
`name in first` to check whether a key exists. The final `False`
confirms that `get` did not add Hill.

Change the second lookup to `first.get("Hill", 0)`. Both lookups now
give `0`. The caller can no longer distinguish an absent stop from
the first stop.

### Compare one scan with a reusable index

Return the first position of a stop, or `None` if it’s absent. Unlike
`stops.index(name)`, neither approach below raises `ValueError` on a miss.
How many stops does each read to find Oak?

```{code-cell} python
stops = ["Oak", "Elm", "Oak", "Ash"]

# Use None for an absent stop.
answer = None
for i, stop in enumerate(stops):
    if stop == "Oak":
        answer = i
        break
print(answer)

# Save the first index per stop.
first = {}
for i, stop in enumerate(stops):
    if stop not in first:
        first[stop] = i

print(first.get("Oak"))
```

Expected output

```text
0
0
```

The scan stops immediately. Building `first` visits all four stops.
At position 2, `if stop not in first` protects the earlier entry `"Oak": 0`.
A later lookup such as `first.get("Elm")` needs no new scan.

| Requests on the same route | Stops inspected by separate scans | Work with an index |
|---|---|---|
| Oak | 1 | Read 4 stops, then look up 1 name |
| Oak, Elm, Ash, Hill | 1 + 2 + 4 + 4 = 11 | Read 4 stops, then look up 4 names |

A scan is cheap for one early match. For repeated requests on a fixed
route, a dictionary stores one position per distinct stop and uses a
hash for constant-time lookups on average. If the route changes, the
index must change too.

(swe-l14)=
### Check that a faster lookup answers the same question

Use the original scan as a **test oracle**. It computes the expected
position independently of the dictionary. Which names would expose a
mistake in the index?

```{code-cell} python
def scan(stops, name):
    # Return as soon as the search finds a match.
    for i, stop in enumerate(stops):
        if stop == name:
            return i
    return None


stops = ["Oak", "Elm", "Oak", "Ash"]
first = {}

# Record a position only on the first visit to a stop.
for i, stop in enumerate(stops):
    if stop not in first:
        first[stop] = i

# Use the original scan to check each lookup.
for name in ["Oak", "Elm", "Ash", "Hill"]:
    expected = scan(stops, name)
    found = first.get(name)
    print(name, expected, found, expected == found)
```

Expected output

```text
Oak 0 0 True
Elm 1 1 True
Ash 3 3 True
Hill None None True
```

Every comparison passes. Check Oak by hand too. If both implementations
kept the last visit, they would agree on `2` and both be wrong.

| Query | What the query checks |
|---|---|
| Oak | First of two visits, at position zero |
| Elm | Single visit in the middle |
| Ash | Match at the last stop |
| Hill | Missing stop |

[SWEBook §10.1.4 · Test oracles](https://www.swebook.org/chapters/10-testing/index.html#1014-test-oracles-evaluating-the-response-to-a-test)
describes checking one implementation against another.

### Detect an outdated index

In the previous cell, add `stops.insert(0, "Ash")` **after building
the index** and before the loop beginning `for name in`. Predict
the two positions printed for Ash.

```text
Oak 1 0 False
Elm 2 1 False
Ash 0 3 False
Hill None None True
```

The scan sees Ash at 0. The index still reports 3. Oak and Elm also
shifted, but Hill remains absent. Testing only Hill would miss the error.

Move the insertion **above** `first = {}`. Building the index after the
edit restores agreement. On a frequently edited route, rebuilding may
cost more than occasional scans.

### Match the update to the information needed

:::{admonition} Browser experiment A · First visit or last visit
:class: experiment

Predict which Oak position each dictionary keeps. Then append `"Elm"`
to the list and set `query = "Elm"`.
:::

```{code-cell} python
stops = ["Oak", "Elm", "Oak", "Ash"]
query = "Oak"

first = {}
last = {}

# Compare saving the first visit with updating on every visit.
for i, stop in enumerate(stops):
    if stop not in first:
        first[stop] = i
    last[stop] = i

# Inspect both indexes and compare one stop's positions.
print(first)
print(last)
print(first.get(query), last.get(query))
```

Expected output

```text
{'Oak': 0, 'Elm': 1, 'Ash': 3}
{'Oak': 2, 'Elm': 1, 'Ash': 3}
0 2
```

`first[stop] = i` runs only for new names. `last[stop] = i` runs on every visit.

| Position | Stop | `first["Oak"]` | `last["Oak"]` | All Oak visits so far |
|---:|---|---:|---:|---|
| 0 | Oak | 0 | 0 | `[0]` |
| 1 | Elm | 0 | 0 | `[0]` |
| 2 | Oak | 0 | 2 | `[0, 2]` |
| 3 | Ash | 0 | 2 | `[0, 2]` |

The edit gives `1 4` for Elm. A missing name gives `None None`.
First and last positions alone would lose any visits in between.

To count visits, keep one integer per name. `get` supplies the previous
count or zero for a new stop.

```{code-cell} python
counts = {}
for stop in ["Oak", "Elm", "Oak", "Ash"]:
    # Start at zero on the first visit to each stop.
    counts[stop] = counts.get(stop, 0) + 1
print(counts)
```

The program prints `{'Oak': 2, 'Elm': 1, 'Ash': 1}`. Zero works as
a default here because an unseen stop has zero visits. For final counts
alone, consider `Counter` from
{ref}`Lesson 11 on counting by key <l11-count-in-one-order-and-report-in-another>`.

[Python · Dictionaries](https://docs.python.org/3.11/tutorial/datastructures.html#dictionaries)
· [Defaults with `dict.get`](https://docs.python.org/3.11/library/stdtypes.html#dict.get)

(l14-read-a-nested-dictionary-one-key-at-a-time)=
### Read a nested dictionary one key at a time

Elm is at position 1 eastbound and 0 westbound. Storing `[1, 0]`
leaves the directions unclear. A **nested dictionary** lets you look
up a stop, then a direction, to get its list of positions. For example,
`visits["Oak"]["East"]` gives `[0, 2]`.

```{code-cell} python
# Look up the stop first, then the direction and its visit positions.
visits = {
    "Oak": {"East": [0, 2]},
    "Elm": {"East": [1], "West": [0]},
    "Ash": {"East": [3]},
    "Hill": {"West": [1]},
}
print(visits["Elm"])
print(visits["Elm"]["East"])
print(visits["Elm"]["East"][0])
```

Expected output

```text
{'East': [1], 'West': [0]}
[1]
1
```

Read the type hint `dict[str, dict[str, list[int]]]` from the outside
in. Each bracketed lookup takes you one level deeper.

| Expression | Value | Type |
|---|---|---|
| `visits["Elm"]` | `{"East": [1], "West": [0]}` | `dict[str, list[int]]` |
| `visits["Elm"]["East"]` | `[1]` | `list[int]` |
| `visits["Elm"]["East"][0]` | `1` | `int` |

The first two lookups select dictionary **keys**. The last selects a
**position** in a list.
Try `"Hill"` instead of `"Elm"`. The second lookup raises `KeyError`.
Check the direction first with `"East" in visits["Hill"]`, which gives `False`.

### Recognize a repeat during a scan

`"Oak" in stops` is true at both visits. To flag a repeat on arrival,
check a set of **earlier** stops. At position 0 the set is empty.
At position 2 it contains Oak and Elm. Adding each name before checking
would make even the first Oak look like a repeat.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P14.1</strong></a> · Find the first runner whose bib number a gate records twice.</p>

(l14-review-selection)=
## Selecting one record or ordering them all

(l14-keep-a-candidate-and-its-score-together)=
### Keep a candidate and its score together

**Which of three routes between the same stops is quickest?**
Each trip lists ride times in minutes. Add three minutes per transfer.
A nonempty trip has `len(rides) - 1` transfers, one per gap between rides.

<figure class="lesson-flow">
<figcaption>Score Cedar before comparing it with the other routes</figcaption>
<ol>
<li><strong>Add ride times</strong><span><code>7 + 6 + 4 = 17</code> minutes on board.</span></li>
<li><strong>Count the gaps</strong><span>Three rides mean two transfers. Add <code>2 × 3 = 6</code> minutes.</span></li>
<li><strong>Save the trip</strong><span>Keep the total and name together as <code>(23, "Cedar")</code>.</span></li>
</ol>
</figure>

Recall {ref}`Lesson 5 on tracking a best value <l05-current-and-best-values>`
and the tied notices in {ref}`Lesson 11 <l11-reuse-settings-for-multiple-calls>`.
A tie goes to the first trip offered.

| Route | Rides | On board | Transfers | Total minutes | Best so far |
|---|---|---:|---:|---:|---|
| Cedar | 7, 6, 4 | 17 | 2 | 23 | Cedar |
| Pine | 20 | 20 | 0 | 20 | Pine |
| Birch | 8, 10 | 18 | 1 | 21 | Pine |

Cedar has the shortest ride time. **Pine wins after transfers.**
Store each candidate as `(minutes, route)` to keep the score and name together.

As in {ref}`Lesson 13 on nested loops <l13-visit-a-board-one-row-at-a-time>`,
the outer loop selects a row, here a route and its rides. The inner loop
adds ride times. You could use `minutes = sum(rides)` instead, then add
transfer time.

**Why is `best is None or minutes < best[0]` safe?** Python evaluates
`or` from left to right. On the first valid trip, `best is None` is true,
so Python skips the lookup. This is **short-circuit evaluation**. On later
trips, `best` holds a tuple and `best[0]` gives the winning time so far.

:::{admonition} Browser experiment B · Compare complete trips
:class: experiment

Trace the first comparison. Set `transfer = 1` and predict who wins
the tie. Then add `"Maple": []`. Will Maple get a line of output?
:::

```{code-cell} python
# Each list gives ride times in minutes for one route.
rides_by_route = {"Cedar": [7, 6, 4], "Pine": [20], "Birch": [8, 10]}
transfer = 3
best = None

for route, rides in rides_by_route.items():
    # Skip routes with no rides to score.
    if not rides:
        continue

    # Count travel time from scratch for this route.
    minutes = 0
    for ride in rides:
        minutes += ride
    # A transfer occurs between successive rides.
    minutes += (len(rides) - 1) * transfer

    # Keep the route name with its score whenever the leader changes.
    if best is None or minutes < best[0]:
        best = (minutes, route)
    print(route, minutes, "best so far", best)

print("quickest", best)
```

Expected output

```text
Cedar 23 best so far (23, 'Cedar')
Pine 20 best so far (20, 'Pine')
Birch 21 best so far (20, 'Pine')
quickest (20, 'Pine')
```

`rides_by_route.items()` supplies Pine and `[20]` together. With no
transfers, Pine’s score is 20. The test `20 < 23` replaces Cedar.

| Look for | Decision | Error this prevents |
|---|---|---|
| `best = None` and `minutes = 0` | Keep `best` across routes. Reset `minutes` per route. | Otherwise you lose the leader or add earlier rides to a new trip. |
| `if not rides:` | `continue` skips scoring and printing Maple. | Zero rides would give −1 transfers and a winning time of −3 minutes. |
| `minutes < best[0]` | Replace the leader only for a shorter trip. | With `<=` the last tied trip wins. |

Reversing the two tests around `or` raises `TypeError` on the first
valid trip because `best[0]` tries to index `None`. With only empty
routes, the loop skips all comparisons and prints `quickest None` at the end.

With `transfer = 1`, Cedar and Birch tie at 19 minutes. Dictionaries
preserve insertion order, so Cedar wins. Changing `<` to `<=` gives
Birch the win. Checking only the time would miss the change.

### Specify how to order tied records

To rank all trips, `sorted(trips)` compares each `(minutes, route_name)`
tuple by time, then by name. To compare times alone, pass a **sort key**.
As in {ref}`Lesson 9 on passing a function <l09-passing-a-function-and-calling-it>`,
`key=duration` gives `sorted` a function to call once per trip.

<figure class="lesson-flow">
<figcaption>Which part of a record determines its place?</figcaption>
<ol>
<li><strong>Read one trip</strong><span>Start with <code>(19, "Cedar")</code>.</span></li>
<li><strong>Compare keys</strong><span><code>duration</code> supplies <code>19</code>. Trips with equal times keep their input order.</span></li>
<li><strong>Keep the record</strong><span>The result includes the full tuple <code>(19, "Cedar")</code>.</span></li>
</ol>
</figure>

Predict whether Cedar or Birch comes first in each result.

```{code-cell} python
def duration(trip):
    # Compare trips by minutes alone.
    return trip[0]


trips = [(19, "Cedar"), (20, "Pine"), (19, "Birch")]

# Compare the whole tuple with a key that uses only the time.
print(sorted(trips))
print(sorted(trips, key=duration))
```

Expected output

```text
[(19, 'Birch'), (19, 'Cedar'), (20, 'Pine')]
[(19, 'Cedar'), (19, 'Birch'), (20, 'Pine')]
```

| Rule | Comparison for the two fastest trips | First trip |
|---|---|---|
| `sorted(trips)` | Times tie. Birch comes first alphabetically. | Birch |
| `sorted(trips, key=duration)` | Both keys are `19`. A stable sort preserves their input order. | Cedar |

The stable sort keeps the same winner as experiment B’s strict `<`.
Writing `key=duration()` would call the function without a trip and
raise `TypeError` before sorting.

**Try these edits in order.** Keep the first change for the second run.

| Change | `sorted(trips)` | `sorted(trips, key=duration)` |
|---|---|---|
| Lower Pine’s time to 15. | Pine first | Pine first |
| Return `trip[1]` in `duration`. | Pine first | Birch, Cedar, Pine |

After the second edit, `route_name` would better describe the function.

**String order is case-sensitive.** Python compares Unicode values at
the first differing character. Uppercase English letters precede lowercase
ones, so `sorted(["cedar", "Pine", "Birch"])` gives `["Birch", "Pine", "cedar"]`.
A prefix like `"Oak"` precedes `"Oakland"`.

**Can you reverse just one field?** A bus display lists routes by
number of open seats, largest first. Break ties alphabetically.
Predict the order for
`routes = [(4, "Pine"), (7, "Elm"), (7, "Ash")]`.

| Rule | First | Second | Third |
|---|---|---|---|
| Ascending by both fields | Pine | Ash | Elm |
| Reverse that entire list | Elm | Ash | Pine |
| Seats descending, name ascending | Ash | Elm | Pine |

`sorted(routes, reverse=True)` reverses both comparisons, putting
Elm ahead of Ash. Instead, use `(-seats, name)` as the key.
Because `-7 < -4`, both seven-seat routes come first. Their names
still compare alphabetically.

```{code-cell} python
routes = [(4, "Pine"), (7, "Elm"), (7, "Ash")]

def by_availability(route):
    seats, name = route
    # Sort larger seat counts first, then names alphabetically.
    return (-seats, name)

# Python calls the key function once per route.
print(sorted(routes, key=by_availability))
```

Expected output

```text
[(7, 'Ash'), (7, 'Elm'), (4, 'Pine')]
```

Only the keys use negative numbers. The returned records keep their original counts.

### Read a lambda as a short function

Use `lambda` for a one-expression function needed only here.
Use a named function if you’ll reuse the rule. Compare the two ways
to sort by minutes.

```{code-cell} python
trips = [(19, "Cedar"), (20, "Pine"), (19, "Birch")]

def duration(trip):
    # Use time as the key.
    return trip[0]

by_time = sorted(trips, key=duration)
print(by_time)

# Use an unnamed key function.
by_time = sorted(trips, key=lambda trip: trip[0])
print(by_time)
```

Expected output

```text
[(19, 'Cedar'), (19, 'Birch'), (20, 'Pine')]
[(19, 'Cedar'), (19, 'Birch'), (20, 'Pine')]
```

<div class="syntax-strip" role="group" aria-label="For the trip Cedar lasting 19 minutes, the key function returns 19. The sorted list retains the entire trip.">
<code>lambda <span class="syntax-iterate">trip</span>: <span class="syntax-result">trip[0]</span></code>
<div class="syntax-key"><span class="syntax-iterate">One trip, such as (19, "Cedar")</span><span class="syntax-result">Its comparison key, 19</span></div>
</div>

The expression after the colon returns the key. Both sorts preserve Cedar’s lead on a tie.

(l14-keep-the-original-order-or-sort-in-place)=
### Keep the original order or sort in place

Can a rider switch back to the original order after `trips.sort(key=duration)`?
Compare `result` with `trips`.

```{code-cell} python
trips = [(19, "Cedar"), (20, "Pine"), (19, "Birch")]

def duration(trip):
    # Use time as the key.
    return trip[0]

# Compare the list before and after sorting with the call's result.
print(trips)
result = trips.sort(key=duration)
print(result)
print(trips)
```

Expected output

```text
[(19, 'Cedar'), (20, 'Pine'), (19, 'Birch')]
None
[(19, 'Cedar'), (19, 'Birch'), (20, 'Pine')]
```

Like `reverse()`, `sort()` returns `None` and changes the list for every
caller sharing it. Use `sorted(trips, key=duration)` to keep the original order.

[Python · Lambda expressions](https://docs.python.org/3.11/tutorial/controlflow.html#lambda-expressions)
· [The `sorted` built-in](https://docs.python.org/3.11/library/functions.html#sorted)
· [Stable sorting](https://docs.python.org/3.11/howto/sorting.html#sort-stability-and-complex-sorts)

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P14.2</strong></a> · Rank race finishers and resolve ties using the stated rule.</p>

(l14-when-an-early-choice-closes-off-a-later-one)=
(when-an-early-choice-closes-off-a-later-one)=
### Check a greedy choice against other combinations

For the bus ride, choosing the quickest trip finished the job.
What if each choice limits the next?
A lab has **six minutes** to collect as many readings as possible.
Each sample can run once and must finish in full.

| Sample | Minutes | Useful readings |
|---|---:|---:|
| Amber | 5 | 9 |
| Blue | 3 | 6 |
| Copper | 3 | 5 |

A **greedy rule** commits to the best run by one measure, then
repeats with the remaining time. Compare two rules, giving ties
to the first sample listed.

| Give priority to | First run | Time left | What still fits? | Total readings |
|---|---|---:|---|---:|
| Most readings per run | Amber | 1 min | Neither remaining run | 9 |
| Short runs | Blue | 3 min | Copper | 11 |

**Do shorter runs always win?** Raise Amber’s yield to **12**.
Now Amber alone beats Blue and Copper, the only pair that fits.
A stable sort makes ties predictable, but neither greedy rule
guarantees the best combination.

## Counting how work grows

### Compare growth rates by doubling the input

Finding Oak at the first stop takes one inspection on any route.
Ruling out Hill takes 4,000 inspections on a 4,000-stop route.

**Set up a fair comparison.**

1. **Size.** Let `n` count all stops, including repeat visits.
2. **Operation.** Count list accesses or name comparisons. Assume a fixed cost per operation.
3. **Case.** State where the target occurs or whether it’s absent.

**Big O** gives an upper bound on how work grows with input size.
The table gives a tight bound for each case. A faster computer
may finish sooner, but the operation counts stay the same.

| Work counted | 4 stops | 8 stops | 16 stops | Growth |
|---|---:|---:|---:|---|
| Read one known position | 1 | 1 | 1 | Constant, `O(1)` |
| Look for one absent stop in the list | 4 | 8 | 16 | Linear, `O(n)` |
| Look for `n` absent stops in the list | 16 | 64 | 256 | Quadratic, `O(n²)` |

**Double the input.** A direct lookup still takes one access.
One complete scan (`n`) and two scans (`2n`) both double in cost,
so both are linear. Double both the list length and the number
of failed searches and total work quadruples.

Sorting can take `O(n log n)` comparisons. For powers of two, `log₂ n`
counts halvings to reach 1. For example, 16 → 8 → 4 → 2 → 1 takes four.
If you need only the quickest of 16 scored trips, tracking a winner
takes 15 comparisons and avoids sorting the rest.

[Problem Solving with Algorithms and Data Structures §2.3 · Big O notation](https://runestone.academy/ns/books/published/pythonds3/AlgorithmAnalysis/BigONotation.html)

(l14-count-the-total-work-across-nested-loops)=
### Count the total work across nested loops

**Count inner iterations across all outer iterations.** The trip
example has three routes and six rides. The inner loop adds each ride
once, regardless of how the rides are divided among routes. For `r`
routes and `m` total rides, the work is `O(r + m)`.

Now check several names against one route. Which approach repeats
a search of the whole list for each missing name?

```{code-cell} python
stops = ["Oak", "Elm", "Oak", "Ash"]
queries = ["Elm", "Hill", "Oak"]

# Search the list once for each requested stop.
by_scan = [target in stops for target in queries]

# Build a set once and reuse it across the same queries.
served = set(stops)
by_set = [target in served for target in queries]
print(by_scan, by_set)
```

Both lists are `[True, False, True]`. The comprehension for `by_scan`
hides an inner search in `target in stops`.

| Query | List entries inspected | Inspections |
|---|---|---:|
| Elm | Oak, Elm | 2 |
| Hill | Oak, Elm, Oak, Ash | 4 |
| Oak | Oak | 1 |
| **Total** | | **7** |

A set lookup can avoid the inner search. Include the cost of
building the set when comparing the two approaches.

| Approach | Work for these requests | Cost for `q` queries and `n` stops |
|---|---|---|
| Scan each time | 7 list inspections | `q × n` inspections if all miss. |
| Build `served` once | Process 4 entries and make 3 set lookups | Extra memory and `O(n + q)` time on average. |

With `n` stops and `n` misses, the scan makes `n²` comparisons. On
this short route, processing four entries and making three set lookups
also adds up to seven operations. They differ in cost from seven list
comparisons, so the counts alone cannot tell you which is faster.

(l14-keep-a-decision-for-every-query-or-keep-only-the-matches)=
### Keep a decision for every query or keep only the matches

Use numeric stop IDs as labels. Given `served = {0, 1, 2}` and
`queries = [2, 7, 0]`, where does each comprehension test membership?

<div class="syntax-strip" role="group" aria-label="In the first comprehension, the membership test supplies the value. In the second, the test filters which queries to keep.">
<code>[<span class="syntax-result">code in served</span> <span class="syntax-iterate">for code in queries</span>]<br>[<span class="syntax-result">code</span> <span class="syntax-iterate">for code in queries</span> <span class="syntax-select">if code in served</span>]</code>
<div class="syntax-key"><span class="syntax-result">Value to append</span><span class="syntax-iterate">Inputs to visit</span><span class="syntax-select">Condition for keeping an input</span></div>
</div>

| Query | Append the test result | Append the query only if it matches |
|---:|---|---|
| 2 | `True` | `2` |
| 7 | `False` | Skip this query |
| 0 | `True` | `0` |
| Result | `[True, False, True]` | `[2, 0]` |

Call the first list `found`. Count matches with `sum(found)` because
the flags add up to `1 + 0 + 1`. For the list of matching IDs, use
`len`. Summing the IDs also gives 2 here by coincidence. Replace
the last query with 1. The IDs now sum to 3 even though only two
queries match.

### Compare repeated searches with one set

Give both searches identical queries. At `n = 8`, `list(range(n))`
numbers stops 0 through 7. The queries from `range(n, 2 * n)` run
from 8 through 15, so all miss.

:::{admonition} Browser experiment C · Compare repeated scans with one set
:class: experiment

Predict the scan count at `n = 8`, then double `n`. With `n = 16`,
try a single miss by setting `queries = [n]`.
:::

```{code-cell} python
n = 8
stops = list(range(n))

# Choose a separate range of numbers for the queries.
queries = list(range(n, 2 * n))

# Count the comparisons made by repeated list searches.
comparisons = 0
for query in queries:
    for stop in stops:
        comparisons += 1
        if stop == query:
            break

# Build one set for the whole batch of queries.
served = set(stops)
found = [query in served for query in queries]

# Compare the work done by the two approaches.
print("scan comparisons", comparisons)
print("items indexed", len(stops), "membership queries", len(found))
print("matches", sum(found))
```

Expected output

```text
scan comparisons 64
items indexed 8 membership queries 8
matches 0
```

The loops expose the comparisons behind `query in stops`. Eight
misses cost `8 × 8 = 64` comparisons. The set processes eight
entries once, then handles eight requests.

Each square below represents one comparison. Each row represents
one query. Compare a single miss with a first-stop match.

<div class="l04-map b2-lab" data-scan-demo role="group" aria-label="Work done by a repeated scan and a set index">
<div class="l04-controls" hidden>
<div role="group" aria-label="Choose the stops and searches"><button type="button">8 stops · 8 misses</button><button type="button">16 stops · 16 misses</button><button type="button">16 stops · 1 miss</button><button type="button">16 stops · first hit</button></div>
</div>
<div class="b2-scan">
<div><strong>Scan comparisons</strong><div class="b2-grid" aria-hidden="true"></div><code data-count>8 × 8 = 64</code></div>
<div><strong>Build a set and query it</strong><div>Stops processed once <b data-index>8</b></div><div>Membership requests <b data-requests>8</b></div><div>Matches <b data-matches>0</b></div></div>
</div>
<div role="status" aria-atomic="true">Each of eight failed searches checks all eight stops.</div>
</div>

In the first three cases, every flag is `False`, so `sum(found)` gives zero.

| What you try | Scan comparisons | What happens |
|---|---:|---|
| Double both stops and misses from 8 to 16. | 64 → 256 | Twice as many queries each take twice as much work. |
| Keep 16 stops and ask one missing query. | 16 | Every stop gets checked once. |
| Set `queries = [0]` with `n = 16`. | 1 | The first stop matches. The final line prints `matches 1`. |

Even for one early match, building the set processes all 16 stops.
It stores up to `n` distinct IDs. One request can involve several internal operations.

### Move repeated work outside the loop

Searching 16 stops for 100 absent IDs takes 1,600 comparisons.
The IDs in `range(16, 116)` run from 16 through 115. Compare where
each loop builds its set. Each line prints builds, then misses.

```{code-cell} python
stops = list(range(16))
queries = list(range(16, 116))

builds = 0
found = []
for query in queries:
    # Build a set per query.
    served = set(stops)
    builds += 1
    found.append(query in served)
print(builds, found.count(False))

builds = 0
found = []
# Build once for all queries.
served = set(stops)
builds += 1
for query in queries:
    found.append(query in served)
print(builds, found.count(False))
```

Expected output

```text
100 100
1 100
```

Building inside the loop processes 1,600 entries. Building once
processes 16. Both versions report 100 misses.

Move work outside a loop when its inputs stay fixed and reusing
the result preserves the required behavior. Here `stops` stays
fixed and membership tests leave the set unchanged.

**Try hits and misses together.** In experiment C, set `n = 16` and
`queries = [0, 16, 15]`.

<figure class="lesson-flow">
<figcaption>Read the scan in query order</figcaption>
<ol>
<li><strong>Find 0</strong><span><code>True</code> after 1 inspection.</span></li>
<li><strong>Find 16</strong><span><code>False</code> after 16 inspections.</span></li>
<li><strong>Find 15</strong><span><code>True</code> after 16 inspections.</span></li>
</ol>
</figure>

The scan takes 33 inspections. Add `assert found == [True, False, True]`
at the end of experiment C. It passes silently. Swapping the first two
flags fails the check even though `sum(found)` stays 2.

Reversing all three flags would escape detection because the ends
match. Try `queries = [0, 16]` and `assert found == [True, False]`.
Now reversing the flags fails the check.

[Problem Solving with Algorithms and Data Structures §2.7 · Dictionary lookup costs](https://runestone.academy/ns/books/published/pythonds3/AlgorithmAnalysis/Dictionaries.html)

### Count comparisons with earlier entries

Compare each stop with every earlier stop. Four stops take
`0 + 1 + 2 + 3 = 6` comparisons. Eight take 28. Each of `n` stops
can pair with `n - 1` others. Counting each pair once instead of
twice gives `n × (n - 1) / 2` comparisons, still quadratic.

In Oak, Elm, Oak, Ash, only one pair matches. Append another Oak.
It forms two new pairs, one with each earlier Oak, bringing the total
to three. If you need only the total, the earlier visit count tells
you how many pairs to add without searching for their positions.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P14.3</strong></a> · Count matching detections across two gates and explain which searches you avoided.</p>

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| The first position is reported missing | Position `0` is false in a condition. | Compare `"Oak" in first` with `first.get("Oak")` for a route starting at Oak. |
| A return visit changes the first position | An assignment overwrites the earlier value. | Trace both Oak visits. Check that `if stop not in first:` guards the assignment. |
| A lookup misses a route edit | The index still describes the old route. | Compare the lookup with a fresh scan, then rebuild the index and repeat. |
| The last candidate always wins | Each iteration resets `best`. | Trace `best` as the second trip begins. Initialize it before the loop. |
| Tied records appear in an unexpected order | A second tuple field breaks the tie. | Write out the keys. Compare `sorted(trips)` with `sorted(trips, key=duration)`. |
| A sorted result is `None` | `trips.sort()` changed the list in place. | Inspect `trips` after the call. Use `sorted(trips)` for a new list. |
| A membership test slows as the list grows | An absent value requires a complete scan. | Count comparisons for a missing stop, then double the route length. |
| A set lookup still seems slow | The loop rebuilds the set for each request. | Count how often `set(stops)` runs. If the stops stay fixed, compare the cost of building the set once. |

## Practice and preparation

**Ungraded practice.** Accept the HW4 invitation in Classroom50 and clone the repository. Follow `practice/lesson14.md` and edit `practice/lesson14.py`.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW3 | Submit Lessons 11–13 together. | Due before class at Lesson 14 |
| PEX1 | Use the PEX1 `README.md` checklist. Include `DESIGN.md` and `DOCUMENTATION.md`. | Due before class at [Lesson 15](lesson15.ipynb) |
| HW4 | Follow `lesson14.md` and complete `lesson14.py`. | Due before class at Lesson 18 |

(l14-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-14">
<summary><strong>Which bus can you catch next?</strong><span>Optional · Ungraded · 5 min</span></summary>

A bus stop lists departures as minutes after 08:00 in **sorted order**.
You reach the stop at 08:12. Two buses leave at that minute, and
you may board either. Which index gives the first available bus?

For repeated searches of a sorted list, Python’s `bisect` module can
skip half the remaining candidates at each step. Given departure times
`times` and your arrival minute `ready`, the function
`bisect_left(times, ready)` finds the first position at which `ready`
could be inserted while keeping the list sorted. Every value to its
left is earlier. If several values equal `ready`, it picks the left
edge of that group. It leaves the list unchanged.

```{code-cell} python
from bisect import bisect_left

# Keep departure times sorted, including tied departures.
times = [0, 5, 12, 12, 19, 25, 32]
ready = 12

# Find where the requested time would fit before any equal values.
i = bisect_left(times, ready)
# An insertion point may be just past the final departure.
if i < len(times):
    print("Index", i, "· Minute", times[i])
else:
    print("No departure left")
```

Expected output

```text
Index 2 · Minute 12
```

**Trace the search.** Select an arrival time in the diagram, then
step through the comparisons. The diagram uses the original timetable
even if you edit the cell. A linear scan starts at index 0.
A binary search inspects the middle of the remaining range. If that
bus is too early, skip it and everything to its left. Otherwise keep
its index as the upper boundary and look further left. Predict
which half you can skip when the first comparison is a tie.

Start with `left = 0` and `right = len(times)`, one past the end.
The middle index is `(left + right) // 2`. For seven departures,
check index 3 first. Each step shows the bounds **before** the move.
Stop when both bounds meet.

<div class="algorithm-trace" data-trace="bus" role="group" aria-label="Binary search of the departures at Oak">
<p>At minute 12, inspect index 3 (12), then 1 (5), then 2 (12). The first match is at index 2. At minute 13 the first available bus is at index 4. By minute 35 all seven have left.</p>
</div>

At minute 12 the first comparison finds a match at index 3. All
positions to its right can be skipped, but the earliest match could
still be to the left. Index 1 is too early, so checking index 2 resolves
the tie. Both searches make three comparisons. For a rider
arriving after the last departure, binary search still makes three
and a linear scan makes seven. At `ready = 0` the linear scan wins,
finding the first departure in one comparison. Binary search still checks indices 3, 1 and 0.
Sorting an unsorted list just for one lookup also takes work.

**Try it.** Set `ready = 35`. What index does the search return, and why is the `if` needed?

<details class="beyond-answer">
<summary>Check your prediction</summary>

It returns `7`, the insertion position just beyond the last
element. Valid indices run from 0 through 6. The guard prevents
`times[7]` from raising `IndexError` and you see `No departure left`.
For an empty timetable the same guard works with index `0`.

</details>

[Python · bisect_left](https://docs.python.org/3.11/library/bisect.html#bisect.bisect_left)

</details>
