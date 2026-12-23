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

**HW3 was due before class.** Accept the **HW4** Classroom50 invitation
and open the new repository in VS Code for today’s practice and homework.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Analyze a problem's required operations and select data structures that support them effectively.
2. Implement common operations such as search, lookup, counting, and ordering.
3. Compare the computational cost of alternative approaches as data size changes.
4. Recognize common constant, linear, and quadratic growth patterns in code.
5. Refactor an inefficient solution by changing its algorithm or data structure.
:::

## Vocabulary and built-ins

| Term | Meaning | Route example |
|---|---|---|
| **Algorithm** | A sequence of steps for solving a problem | Examine stops in order until a name matches. |
| **Data structure** | A way to organize data so particular operations are convenient | A list keeps stops in order. A set supports membership tests. |
| **Linear search** | Inspect items one at a time | Look for Elm by starting at the first stop. |
| **Query** | One request for information | Where does the bus first stop at Oak? |
| **Index** | A structure built to retrieve related information by key | A dictionary maps each stop name to its first position on a route. |
| **Frequency** | The number of times a value occurs | Oak occurs twice in Oak, Elm, Oak, Ash. |
| **Sort key** | The value used to order a record | Order trips by total minutes. |
| **Stable sort** | Records with equal keys retain their input order | Two equally fast trips stay in the order listed. |
| **Time complexity** | How the work grows as the input grows | An unsuccessful linear search examines every stop. |
| **Big O** | A bound on how quickly work or storage can grow with input size | A scan that visits at most `n` stops takes `O(n)` time for fixed-cost comparisons. |
| **Test oracle** | A way to decide whether a result is correct | Check an index against a simple scan of the route. |
| **Auxiliary space** | Extra storage the algorithm needs | An index holds positions in addition to the original route. |

### Collection operations and sort keys

| Syntax | What it does |
|---|---|
| `for i, stop in enumerate(stops):` | Retrieve each position and stop name together. |
| `list(range(3))` | Collect the values `[0, 1, 2]`. The upper limit 3 is excluded. |
| `sum(flags)` | Count the `True` entries in a list of Booleans. Each `True` contributes 1 and each `False` contributes 0. |
| `target in stops` | Search a list from the start. Stop at the first match or the end. |
| `target in served` | Check a set of names. A dictionary uses the same syntax to check its keys. |
| `set(stops)` | Build a set of distinct names. It discards positions and frequencies. |
| `east & west` | Take the intersection of two sets. The result contains the members common to both. |
| `east - west` | Take the set difference. Keep members of `east` that are absent from `west`. |
| `first.get(stop)` | Return the first position or `None` if the key is absent. The lookup adds no key. |
| `visits["Elm"]["East"]` | In a two-route index, look up Elm first and the eastbound route second. |
| `sorted(trips, key=duration)` | Build a new list ordered by the values returned by `duration`. |
| `trips.sort(key=duration)` | Reorder the existing list in place and return `None`. |
| `lambda trip: trip[0]` | Create a function that returns the first field of a trip. |

## Searching a sequence

### Choose the information to keep

A bus route lists its stops in travel order. It visits Oak twice.

```python
stops = ["Oak", "Elm", "Oak", "Ash"]
```

Start by writing the answer the caller needs. The same list supports
several requests, and each one requires different work.

| Request | Answer | When the search can stop |
|---|---|---|
| Read the stop at position 1. | `"Elm"` | Use `stops[1]` directly. The position is already known. |
| Check whether the bus serves Oak. | `True` | Stop at the first Oak. |
| Find the first position of Oak. | `0` | Stop at the first Oak and keep its position. |
| Count visits to Oak. | `2` | Reach the end. A later stop could also be Oak. |
| Find every position of Oak. | `[0, 2]` | Reach the end and keep the position of each match. |

First look at the work behind a yes-or-no answer. Then use the
same route to decide what to save for the next request.

### Stop at the first match

**`target in stops` performs a linear search when `stops` is a list.**
Even the short test `if target in stops:` asks Python to inspect
elements in order. Each stop adds to the cost.

- **Match found.** Python can stop immediately, like `break` in
  {ref}`Lesson 5 on searching <l05-reporting-a-failed-search-once>`.
  Would that rule work if you needed every occurrence?
- **Target absent.** Python has to inspect the entire list before
  skipping the branch.

**Predict the number of stops visited to find Elm.** Line 3 asks
for the answer. The loop repeats the search and counts inspections.

```{code-cell} python
stops = ["Oak", "Elm", "Oak", "Ash"]
target = "Elm"
print(target in stops)

inspected = 0
for stop in stops:
    inspected += 1
    if stop == target:
        print(True, inspected)
        break
else:
    print(False, inspected)
```

Expected output

```text
True
True 2
```

The two uses of `in` have different jobs. In `target in stops` it
asks a membership question and produces a Boolean. In
`for stop in stops:` it introduces the iterable that supplies one
stop per iteration. Line 8 makes the comparison explicit.

The loop inspects Oak and then Elm. Elm is at position `1`, so
finding it takes **two** inspections. Reading `stops[1]` would go
directly to that position, but only if you already knew where to look.

| Target on line 2 | Stops inspected by each search | Inspections | Result |
|---|---|---:|---|
| `"Oak"` | Oak | 1 | `True` |
| `"Elm"` | Oak, Elm | 2 | `True` |
| `"Ash"` | Oak, Elm, Oak, Ash | 4 | `True` |
| `"Hill"` | Oak, Elm, Oak, Ash | 4 | `False` |

Change the target to `"Ash"`, then `"Hill"`. Both searches inspect all
four stops. For Ash, `break` skips the loop’s `else`. For Hill, the
loop exhausts the list and the `else` prints `False 4`. Review
{ref}`how a loop ends <l05-loop-else>`.

Now try `"Oak"`. The second Oak never gets inspected. To return
`[0, 2]`, a search must keep going after the first match.

[Python · Membership tests](https://docs.python.org/3.11/reference/expressions.html#membership-test-operations)

### Match the collection to the required operation

A route map needs one marker per distinct stop. A timetable needs
every visit in travel order. Before changing the collection, check
what information the change would discard.

| Collection built from the route | What it retains for Oak | What it tells you |
|---|---|---|
| Set of names | One member, `"Oak"` | Whether the bus serves Oak |
| Dictionary of counts | `"Oak": 2` | How often the bus visits Oak |
| Dictionary of first positions | `"Oak": 0` | Where the bus first visits Oak |
| Dictionary of visit histories | `"Oak": [0, 2]` | Where each visit occurs |

For 100 visits to Oak, one integer still suffices for the frequency.
Returning every position requires 100 entries.

### Compare sets of stop names

A rider can transfer where two routes share a stop. Use the original
route for `east` and a second route, Elm then Hill, for `west`. A transfer map needs
each shared stop just once. Predict which names the routes share
and which occur only on the eastbound route.

The types of the operands determine what an operator does. With
numbers, `-` subtracts. With sets, `east - west` keeps the members of
`east` missing from `west`. The expression `east & west` keeps the
members shared by both. Each expression produces a new set.

```python
stops = ["Oak", "Elm", "Oak", "Ash"]
east = set(stops)
west = set(["Elm", "Hill"])
print(east & west)
print(east - west)
```

The intersection contains Elm. The difference contains Oak and Ash,
which can print in either order. Reversing the operands gives
`west - east == {"Hill"}`. Neither operation changes the original sets.

For repeated membership tests, you can reuse `east`. A set uses a
hash of the target to locate possible matches. For ordinary stop names,
a lookup takes constant time on average. Building `east` still required
visiting all four entries. The set alone cannot recover the second Oak.

[Python tutorial §5.4 · Sets](https://docs.python.org/3.11/tutorial/datastructures.html#sets)

(l14-building-and-using-an-index)=
## Building and using an index

### Distinguish a valid zero from a missing key

The word *index* has two related meanings. An integer index gives a
position in a list. A **lookup index** organizes data by key so a
caller can retrieve an answer without scanning the original list again.

Start with an index that stores only the **first** position of each stop
in `["Oak", "Elm", "Oak", "Ash"]`. Predict what the lookup returns for
Oak, which is first, and Hill, which is absent.

```{code-cell} python
first = {"Oak": 0, "Elm": 1, "Ash": 3}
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

Oak’s position is `0`. The missing Hill key gives `None`. Both are
false in a Boolean condition, so `if first.get(name):` would incorrectly
reject Oak. Test `name in first` to check whether the key exists.
Line 4 confirms that `get` did not add Hill.

Change line 3 to `print(first.get("Hill", 0))`. Now both lookups
return `0`. A display that treats the result as a position would send
the rider to Oak for a stop the route never visits.

### Compare one scan with a reusable index

A rider wants the **first position** of a stop on the route. Oak occurs
twice, so the answer for Oak is `0`. Return `None` for a stop the bus
never visits. Compare how much of the route each example reads before
it can print the answer.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} One scan
:class-card: comparison-card

```python
stops = ["Oak", "Elm", "Oak", "Ash"]
answer = None
for i, stop in enumerate(stops):
    if stop == "Oak":
        answer = i
        break
print(answer)
```

The first stop is Oak. The loop ends after one comparison. A new
question about Elm starts another search.
:::
:::{grid-item-card} A reusable index
:class-card: comparison-card

```python
stops = ["Oak", "Elm", "Oak", "Ash"]
first = {}
for i, stop in enumerate(stops):
    if stop not in first:
        first[stop] = i
print(first.get("Oak"))
```

The loop reads all four stops once. It also records where Elm and Ash
first occur. The next lookup, `first.get("Elm")`, returns `1`.
:::
::::

Both examples print `0`. On the right, the first visit to Oak creates
the entry `"Oak": 0`. At position 2 the key already exists, so line 4
prevents the second visit from overwriting the first.

| Requests on the same route | Stops inspected by separate scans | Work with an index |
|---|---|---|
| Oak | 1 | Read 4 stops, then look up 1 name |
| Oak, Elm, Ash, Hill | 1 + 2 + 4 + 4 = 11 | Read 4 stops, then look up 4 names |

For one early match, a scan does very little work. For many requests
on a fixed route, the index can save repeated trips through the list.
It costs one pass to build and stores one position per distinct stop.
A dictionary lookup takes constant time on average.

(swe-l14)=
### Check that a faster lookup answers the same question

Before replacing the scan, use it as a **test oracle**. An oracle
provides the expected answer for a test. Here the scan and the index
find the first position in different ways, so comparing them can reveal
a mistake in the new code.

```{code-cell} python
def scan(stops, name):
    for i, stop in enumerate(stops):
        if stop == name:
            return i
    return None

stops = ["Oak", "Elm", "Oak", "Ash"]
first = {}
for i, stop in enumerate(stops):
    if stop not in first:
        first[stop] = i

for name in ["Oak", "Elm", "Ash", "Hill"]:
    expected = scan(stops, name)
    found = first.get(name)
    print(name, expected, found, expected == found)
```

Every comparison prints `True`. Check the first row by hand as well.
If both implementations accidentally kept the last position, they
would agree on `2` for Oak and both would be wrong.

| Query | Scan | Index | What the query checks |
|---|---|---|---|
| Oak | `0` | `0` | First of two visits, at position zero |
| Elm | `1` | `1` | One visit in the middle |
| Ash | `3` | `3` | A match at the last stop |
| Hill | `None` | `None` | A stop outside the route |

[SWEBook §10.1.4 · Test oracles](https://www.swebook.org/chapters/10-testing/index.html#1014-test-oracles-evaluating-the-response-to-a-test)
describes checking one implementation against another.

### Detect an outdated index

Add `stops.insert(0, "Ash")` just **before the query loop** in the
previous cell. The new route starts at Ash. Predict the two positions
printed for Ash before rerunning the cell.

```text
Oak 1 0 False
Elm 2 1 False
Ash 0 3 False
Hill None None True
```

The scan sees `["Ash", "Oak", "Elm", "Oak", "Ash"]`. The dictionary
still holds positions from the original route. Ash now appears twice.
Its first visit changed from position 3 to 0. Oak and Elm each shifted
one place. Hill is still absent, so testing Hill alone would miss the
problem.

Move the insertion just **above** `first = {}` and rerun the cell.
The index now describes the changed route and all four comparisons
pass. If the route changes often, rebuilding the index after each edit
can cost more than scanning it for the occasional request.

### Match the update to the information needed

:::{admonition} Browser experiment A · First visit or last visit
:class: experiment

Compare the two assignments below. Predict which position each
dictionary keeps for Oak. Then add another `"Elm"` at the end of the
list and change `query` to `"Elm"`.
:::

```{code-cell} python
stops = ["Oak", "Elm", "Oak", "Ash"]
query = "Oak"
first = {}
last = {}
for i, stop in enumerate(stops):
    if stop not in first:
        first[stop] = i
    last[stop] = i
print(first)
print(last)
print(first.get(query), last.get(query))
```

Line 7 runs only when the name is new. Line 8 runs on every visit.
Trace the original route and compare the two values with the full
history a timetable would need.

| Position | Stop | `first["Oak"]` | `last["Oak"]` | All Oak visits so far |
|---:|---|---:|---:|---|
| 0 | Oak | 0 | 0 | `[0]` |
| 1 | Elm | 0 | 0 | `[0]` |
| 2 | Oak | 0 | 2 | `[0, 2]` |
| 3 | Ash | 0 | 2 | `[0, 2]` |

The last line prints `0 2` for Oak. After the edit it prints `1 4`
for Elm. A missing name gives `None None`. If the bus visits a stop
three times, the first and last positions alone cannot tell you
where the middle visit occurred.

If you only need visit counts, one integer per distinct name is enough.
Start with an empty dictionary. On the first visit, `get` supplies
zero. On a return visit, it supplies the count already recorded.

```python
counts = {}
for stop in ["Oak", "Elm", "Oak", "Ash"]:
    counts[stop] = counts.get(stop, 0) + 1
print(counts)
```

Oak’s count goes from 0 to 1 to 2. The program prints
`{'Oak': 2, 'Elm': 1, 'Ash': 1}`. You save space by giving up the
individual positions. Before the first Elm visit, `counts.get("Elm", 0)`
returns `0`. Here zero is an appropriate default because an unseen stop
really has zero visits so far. If you only need the final counts,
the `Counter` from
{ref}`Lesson 11 on counting by key <l11-count-in-one-order-and-report-in-another>`
does this counting for you.

[Python · Dictionaries](https://docs.python.org/3.11/tutorial/datastructures.html#dictionaries)
· [Defaults with `dict.get`](https://docs.python.org/3.11/library/stdtypes.html#dict.get)

(l14-read-a-nested-dictionary-one-key-at-a-time)=
### Read a nested dictionary one key at a time

Extend the timetable to cover the two routes from the transfer map.
The eastbound bus visits Oak, Elm, Oak, Ash. The westbound bus visits
Elm, Hill. Elm belongs to both routes, at position 1 going east and
position 0 going west. A list such as `[1, 0]` would leave the
direction of each visit unclear.

Use a **nested dictionary** to look up a stop, then a direction.
Each list still holds positions in travel order for that route.

```python
visits = {
    "Oak": {"East": [0, 2]},
    "Elm": {"East": [1], "West": [0]},
    "Ash": {"East": [3]},
    "Hill": {"West": [1]},
}
```

Read the hint `dict[str, dict[str, list[int]]]` from the outside in.
Each lookup takes you one level deeper.

| Expression | Value | Type |
|---|---|---|
| `visits["Elm"]` | `{"East": [1], "West": [0]}` | `dict[str, list[int]]` |
| `visits["Elm"]["East"]` | `[1]` | `list[int]` |
| `visits["Elm"]["East"][0]` | `1` | `int` |

The first two brackets select **keys**. The last selects a **position**
in the list of visits. Changing `"Elm"` to `"Hill"` makes the second
lookup raise `KeyError` because Hill has no eastbound service. Use
`"East" in visits["Hill"]` to check for that direction first. It
returns `False`.

### Recognize a repeat during a scan

The timetable describes the complete route. A display that flags a
repeat as the bus arrives can use only the stops already visited.
At position 0, Oak is new. At position 2, Oak has appeared before.
A membership test against the entire route gives `True` both times.
The useful collection here is the set of **earlier** stops.

<p class="l01-practice"><strong>Try P14.1</strong> · In <code>practice/lesson14.md</code>, identify the first repeat while scanning race detections in order.</p>

(l14-review-selection)=
## Selecting one record or ordering them all

(l14-keep-a-candidate-and-its-score-together)=
### Keep a candidate and its score together

**Which of three trips between the same stops is quickest?** Each
trip lists the minutes on each bus. Add **three minutes** for every
transfer. A nonempty trip has `len(rides) - 1` transfers because each
gap between rides counts once.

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

Cedar has the fewest minutes on board. **Pine wins after transfers.**
Keeping the candidate in a tuple lets you replace the name and score together.

Follow {ref}`Lesson 13 on nested loops <l13-visit-a-board-one-row-at-a-time>`.
Each route takes the place of one row. Which value starts over for
each route? Which must survive the switch from Cedar to Pine?

**How can you safely read `best[0]`?** Python evaluates
`best is None or minutes < best[0]` from left to right.

- **Before the first valid trip**, `best is None` is true. Python skips
  the second test. This is called **short-circuit** evaluation.
- **Once `best` holds a tuple**, Python compares `minutes` with its
  stored time at `best[0]`.

:::{admonition} Browser experiment B · Compare complete trips
:class: experiment

Trace the first comparison before running the cell. Change the transfer
time to one minute and predict which route wins the tie. Then add a
route with no rides. Trace the branch that handles the empty list.
:::

```{code-cell} python
rides_by_route = {"Cedar": [7, 6, 4], "Pine": [20], "Birch": [8, 10]}
transfer = 3
best = None
for route, rides in rides_by_route.items():
    if not rides:
        continue
    minutes = 0
    for ride in rides:
        minutes += ride
    minutes += (len(rides) - 1) * transfer
    if best is None or minutes < best[0]:
        best = (minutes, route)
    print(route, minutes, "best so far", best)
print("quickest", best)
```

The last line prints `quickest (20, 'Pine')` with the original times.
Three decisions make that result reliable.

| Lines | Decision | Error this prevents |
|---|---|---|
| 3 and 7 | Initialize `best` once and `minutes` once per valid route. | Resetting `best` for every route loses the previous winner. Keeping `minutes` across routes adds other trips to the score. |
| 5–6 | Skip a route with no rides. | With zero rides, `len(rides) - 1` is −1. At three minutes per transfer, an impossible trip would win with −3 minutes. |
| 11–12 | Replace the candidate on the first valid trip or a strictly shorter one. | With `<=` a later tie would replace the earlier winner. |

Try reversing the two conditions on line 11. The first valid trip
now raises `TypeError` because Python tries to read `best[0]` while
`best` is still `None`. Restore the original order. If every route
is empty, line 14 prints `quickest None`.

With `transfer = 1`, Cedar and Birch each take 19 minutes. Dictionaries
iterate in insertion order, so Cedar appears first here. Change `<` to
`<=` and run that input again. The winning time stays at 19, but Birch
now wins. A test that checked only the time would miss that change.

### Specify how to order tied records

Keep the one-minute transfer time from experiment B. Cedar and Birch
each take 19 minutes, and Pine takes 20. The rider now wants **all
three trips in order**, with the quickest first.

Each trip is still a `(minutes, route_name)` tuple. Python compares
the times first and uses the names to break a tie. A **sort key**
lets you choose which part controls the comparison.

Recall {ref}`Lesson 9 on passing a function <l09-passing-a-function-and-calling-it>`.
`key=duration` gives `sorted` the function to call once per trip.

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
    return trip[0]

trips = [(19, "Cedar"), (20, "Pine"), (19, "Birch")]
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
| `sorted(trips)` | The times tie, so compare the names. Birch comes before Cedar alphabetically. | Birch |
| `sorted(trips, key=duration)` | Both keys are `19`. A stable sort keeps Cedar ahead of Birch because Cedar came first in the input. | Cedar |

The second result agrees with experiment B’s strict `<` comparison.
Both give priority to the first trip listed when times tie.

Writing `key=duration()` would call the function immediately without
a trip and raise `TypeError` before sorting could begin.

**Make one edit at a time.** Keep the first change while trying the second.

| Change | `sorted(trips)` | `sorted(trips, key=duration)` |
|---|---|---|
| Lower Pine’s time to 15. | Pine first | Pine first |
| Return `trip[1]` in `duration`. | Pine first | Birch, Cedar, Pine |

The second edit makes the function return a name. A clearer name for
that function would be `route_name`.

**String order is case-sensitive.** Python compares Unicode values at
the first differing character. Uppercase English letters precede
lowercase ones. For example, `sorted(["cedar", "Pine", "Birch"])` gives
`["Birch", "Pine", "cedar"]`. A shorter prefix comes first, so `"Oak"`
precedes `"Oakland"`.

**What if the two fields go in different directions?** A bus display
lists routes by number of open seats, largest first. When two buses
have the same number of seats, list their route names alphabetically.
Predict the order for `routes = [(4, "Pine"), (7, "Elm"), (7, "Ash")]`.

| Rule | First | Second | Third |
|---|---|---|---|
| Ascending by both fields | Pine | Ash | Elm |
| Reverse that entire list | Elm | Ash | Pine |
| Seats descending, name ascending | Ash | Elm | Pine |

With the original pairs, `sorted(routes, reverse=True)` sorts both
fields in descending order. That puts Elm ahead of Ash. To change just the
numeric comparison, use the negative seat count as the first part
of the key. The keys `(-7, "Ash")` and `(-7, "Elm")` both come before
`(-4, "Pine")` because `-7 < -4`. The names still compare alphabetically.
The display still shows the original counts.

### Read a lambda as a short function

The keyword `lambda` creates a function from one expression.
Both examples order the original trips by duration. A named function
lets you reuse the rule elsewhere. A short rule used only here can
sit beside the call to `sorted`.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Named function
:class-card: comparison-card

```python
def duration(trip):
    return trip[0]

by_time = sorted(trips, key=duration)
```
:::
:::{grid-item-card} Lambda expression
:class-card: comparison-card

```python
by_time = sorted(
    trips,
    key=lambda trip: trip[0]
)
```
:::
::::

<div class="syntax-strip" role="group" aria-label="For the trip Cedar lasting 19 minutes, the key function returns 19. The sorted list retains the entire trip.">
<code>lambda <span class="syntax-iterate">trip</span>: <span class="syntax-result">trip[0]</span></code>
<div class="syntax-key"><span class="syntax-iterate">One trip, such as (19, "Cedar")</span><span class="syntax-result">Its comparison key, 19</span></div>
</div>

Restore the original example. Replace `key=duration` with
`key=lambda trip: trip[0]`. The second line of output still orders
the trips Cedar, Birch, Pine. The expression to the right of the
colon supplies the value the function returns.

(l14-keep-the-original-order-or-sort-in-place)=
### Keep the original order or sort in place

The rider may want to switch back to the original order. Add these
lines below the unmodified trip example. Watch what happens to `trips`
and to the value returned by `sort`.

```python
print(trips)
result = trips.sort(key=duration)
print(result)
print(trips)
```

Both calls to `sorted` built new lists, so the first line still shows
Cedar, Pine, Birch. The next line prints `None`. Like the `reverse()`
method in Lesson 13, `sort()` changes a list in place and returns
`None`. The final line shows Cedar, Birch, Pine. Every caller holding
that same list sees the new order.

[Python · Lambda expressions](https://docs.python.org/3.11/tutorial/controlflow.html#lambda-expressions)
· [The `sorted` built-in](https://docs.python.org/3.11/library/functions.html#sorted)
· [Stable sorting](https://docs.python.org/3.11/howto/sorting.html#sort-stability-and-complex-sorts)

<p class="l01-practice"><strong>Try P14.2</strong> · In <code>practice/lesson14.md</code>, rank race finishers and use the stated rule to resolve ties.</p>

(l14-when-an-early-choice-closes-off-a-later-one)=
### When an early choice closes off a later one

A lab can use **six minutes** of a shared instrument. A run must finish
in full. Three samples are waiting.

| Sample | Minutes | Useful readings |
|---|---:|---:|
| Amber | 5 | 9 |
| Blue | 3 | 6 |
| Copper | 3 | 5 |

A **greedy rule** takes the best available choice by one measure and
keeps it. Compare the time left after each first choice.

| Give priority to | First run | Time left | What still fits? | Total readings |
|---|---|---:|---|---:|
| Most readings per run | Amber | 1 min | Neither remaining run | 9 |
| Short runs | Blue | 3 min | Copper | 11 |

**Do shorter runs always win?** Change Amber’s yield to **12** and leave
the durations alone. Now Amber beats Blue and Copper together. A stable
sort makes ties predictable. The ranking rule still needs to serve the
lab’s goal.

## Counting how work grows

### Compare growth rates by doubling the input

For `"Hill" in stops`, a miss costs four inspections on a four-stop
route and 4,000 on a 4,000-stop route. Finding Oak first still costs one.

**Set up a fair comparison.**

1. **Input size.** Count all `n` entries, including repeat visits.
2. **Operation.** Count stop-name comparisons. Assume each takes
   roughly the same effort.
3. **Case.** Specify whether the stop is first, absent or somewhere else.

**Big O** notation describes an upper bound on how fast work grows
as the input grows. The table gives a tight bound for each operation.
The numbers are operation counts. The same counts apply on a faster
computer, even though the elapsed times may change.

| Work counted | 4 stops | 8 stops | 16 stops | Growth |
|---|---:|---:|---:|---|
| Read one known position | 1 | 1 | 1 | Constant, `O(1)` |
| Look for one absent stop in the list | 4 | 8 | 16 | Linear, `O(n)` |
| Look for `n` absent stops in the list | 16 | 64 | 256 | Quadratic, `O(n²)` |

**Double the input. What changes?**

- **Known position.** One lookup at every size is constant work.
- **One or two complete scans.** Both `n` and `2n` double, so both are linear.
- **Double the list and the searches.** Each search costs twice as much
  and there are twice as many. The total grows by a factor of four.

Sorting an arbitrary list can take `O(n log n)` comparisons.
For a power of two, `log₂ n` counts the halvings needed to reach 1.
For example, 16 → 8 → 4 → 2 → 1 takes four halvings. If you need
only the shortest trip, one pass over the scored trips avoids sorting.

[Problem Solving with Algorithms and Data Structures §2.3 · Big O notation](https://runestone.academy/ns/books/published/pythonds3/AlgorithmAnalysis/BigONotation.html)

(l14-count-the-total-work-across-nested-loops)=
### Count the total work across nested loops

In the trip example, the inner loop visits each ride in its own route.
The three routes contain six rides altogether. The inner loop therefore
adds six ride times, regardless of how those rides are divided among
the routes. For `r` routes and `m` total rides, this takes `O(r + m)`
work. Nesting alone cannot tell you the cost.

Now a rider checks several stop names on one route. Both expressions
below produce the same list of Booleans.

- **Scan.** Search the stops again for each query.
- **Set.** Build once, then look up each name.

```python
stops = ["Oak", "Elm", "Oak", "Ash"]
queries = ["Elm", "Hill", "Oak"]
by_scan = [target in stops for target in queries]

served = set(stops)
by_set = [target in served for target in queries]
print(by_scan, by_set)
```

Both lists are `[True, False, True]`. Line 3 looks like one loop.
Trace the **inner search** performed by `target in stops`.

| Query | List entries inspected | Inspections |
|---|---|---:|
| Elm | Oak, Elm | 2 |
| Hill | Oak, Elm, Oak, Ash | 4 |
| Oak | Oak | 1 |
| **Total** | | **7** |

Both approaches have a count of seven here. **What work did you count?**

| Approach | Work for these requests | Cost for `q` queries and `n` stops |
|---|---|---|
| Scan each time | 7 list inspections | If all miss, `q × n` inspections. |
| Build `served` once | 4 entries to process, then 3 set lookups | One pass and extra memory, then constant time per lookup on average. Total `O(n + q)` on average. |

For list searches that all miss, one query costs `n` inspections and
`n` queries cost `n²`. A list inspection and a set lookup do different
work, so the counts alone cannot tell you which is faster on four stops.

(l14-keep-a-decision-for-every-query-or-keep-only-the-matches)=
### Keep a decision for every query or keep only the matches

To test longer routes without typing every name, give each stop
a numeric ID. The ID is a label, even when it happens to match
a position. Start with `served = {0, 1, 2}` and `queries = [2, 7, 0]`.
The location of the membership test determines what you keep.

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

Save the first list as `found`. Then `sum(found)` counts two matches
because the flags add up to `1 + 0 + 1`. For the second list, use
`len` to count matches. Summing the matching IDs also gives 2 here,
purely by coincidence. Replace the last query with 1. There are
still two matches, but the matching IDs now add up to 3.

### Compare repeated searches with one set

The next cell uses `list(range(n))` to make a list of numbered stops.
At `n = 8`, the stops run from 0 to 7. The expression `range(n, 2 * n)`
supplies the eight query values from 8 to 15, so none can match.

:::{admonition} Browser experiment C · Compare repeated scans with one set
:class: experiment

All queries miss. Predict the comparison count at `n = 8`, then try
`n = 16`. Finally, replace line 3 with `queries = [n]` to hold the
number of queries at one. Compare the scan count with the size of the set.
:::

```{code-cell} python
n = 8
stops = list(range(n))
queries = list(range(n, 2 * n))
comparisons = 0
for query in queries:
    for stop in stops:
        comparisons += 1
        if stop == query:
            break

served = set(stops)
found = [query in served for query in queries]
print("scan comparisons", comparisons)
print("items indexed", len(stops), "membership queries", len(found))
print("matches", sum(found))
```

Lines 5–9 spell out the search that `query in stops` would perform
so you can count its comparisons. Lines 11–12 answer the same
membership questions with one set. For eight misses the first part
reports `64` comparisons. The second processes `8` entries, makes `8`
membership requests and reports `0` matches.

Each small square represents **one comparison** in the scan. Each row
represents one query. Compare a single miss with several misses, then
try a query that matches the first stop.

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

**Change the size of the search.** The first three choices all print
`matches 0` on line 15 because the sum of the Boolean results counts
true values.

| What you try | Scan comparisons | What happens |
|---|---:|---|
| Double both stops and misses from 8 to 16. | 64 → 256 | Twice as many queries each take twice as much work. |
| Keep 16 stops and ask one missing query. | 16 | Every stop gets checked once. |
| Set `queries = [0]` with `n = 16`. | 1 | The first stop matches. The final line prints `matches 1`. |

Building the set still processes all 16 stops in the last case.
It stores up to `n` distinct IDs. One membership request in the
diagram can involve several internal operations. Dictionary lookups
also take constant time on average.

### Move repeated work outside the loop

For 100 missing queries on the same 16 stops, set `n = 16` and
`queries = list(range(16, 116))` in experiment C. The range starts
at 16 and stops before 116. Scanning for each query costs 1,600
comparisons. Switching to a set can save work, but where you build
it matters. Compare these replacements for lines 11–12.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Build on every query
:class-card: comparison-card

```python
found = []
for query in queries:
    served = set(stops)
    found.append(query in served)
```

100 builds process 1,600 stop entries. The loop also makes 100 membership requests.
:::
:::{grid-item-card} Build once
:class-card: comparison-card

```python
found = []
served = set(stops)
for query in queries:
    found.append(query in served)
```

One build processes 16 stop entries. The loop still makes 100 membership requests.
:::
::::

Both versions produce 100 `False` values. Move an operation outside
a loop when its inputs stay fixed and reusing its result preserves
the behavior callers need. In this case `stops` stays fixed and the
membership test leaves the set unchanged.

**Try both hits and misses.** In experiment C, set `n = 16` and
`queries = [0, 16, 15]`.

<figure class="lesson-flow">
<figcaption>Read the scan in query order</figcaption>
<ol>
<li><strong>Find 0</strong><span><code>True</code> after 1 inspection.</span></li>
<li><strong>Find 16</strong><span><code>False</code> after 16 inspections.</span></li>
<li><strong>Find 15</strong><span><code>True</code> after 16 inspections.</span></li>
</ol>
</figure>

The scan takes 33 inspections in total. Add
`assert found == [True, False, True]` to either loop’s check.
This catches an ordering error that `sum(found)` alone would miss.

[Problem Solving with Algorithms and Data Structures §2.7 · Dictionary lookup costs](https://runestone.academy/ns/books/published/pythonds3/AlgorithmAnalysis/Dictionaries.html)

### Count comparisons with earlier entries

Suppose you compare each new stop with every earlier stop. The first
has no earlier stops, the second has one and the third has two.
Four stops take `0 + 1 + 2 + 3 = 6` comparisons. Eight take 28.
Each pair is checked once, so the total is `n × (n - 1) / 2`.
The growth is still quadratic. When the required answer is a count, consider what you
could remember about earlier entries to avoid scanning them again.

<p class="l01-practice"><strong>Try P14.3</strong> · In <code>practice/lesson14.md</code>, count pairs of matching detections and explain which earlier work you avoid.</p>

## Troubleshooting

| Symptom | First thing to inspect |
|---|---|
| The first position is reported missing | A valid `0` is false in a condition. Use a key membership test to distinguish it from a missing value. |
| The first position changes on a return visit | An unconditional assignment overwrites the old value. Check that the key is absent before storing the first position. |
| A route edit fails to appear in the lookup | An old index still describes the previous route. Compare with a fresh scan, then rebuild or update the index. |
| The last candidate always wins | Initializing `best` inside the loop forgets the previous winner. Set it once before the loop. |
| Tied records appear in an unexpected order | Write out each sort key. Equal first fields can still yield unequal tuples. |
| A sorted result is `None` | Check for `result = trips.sort()`. To keep the input and get a new list, use `result = sorted(trips)`. |
| A one-line membership test gets slower as the list grows | Check the collection after `in`. A missing value requires a complete list scan. |
| A search is slow despite a set lookup | Count how often the set is built. Reuse it across requests when the input stays fixed. |

## Assignments and submission

| Work in HW4 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson14.md` and `practice/lesson14.py` | `python check.py --practice 14` |
| Homework | `lesson14.md` and `lesson14.py` | `python check.py --lesson 14` |

**HW4 is due before class at Lesson 18.**

**Next lesson** · [Unit testing with pytest](lesson15.ipynb).
**PEX1 is due before class at Lesson 15.**

(l14-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-14">
<summary><strong>Which bus can you catch next?</strong><span>Optional · Ungraded · 5 min</span></summary>

The timetable at Oak lists minutes after 08:00 in **sorted order**.
You reach the stop at 08:12. Two buses leave at that minute, and
you may board either. Which index gives the first available bus?

`bisect_left(times, ready)` finds the first position at which `ready`
could be inserted while keeping the list sorted. Every value to its
left is earlier. If several values equal `ready`, it picks the left
edge of that group. It leaves the list unchanged.

```{code-cell} python
from bisect import bisect_left

times = [0, 5, 12, 12, 19, 25, 32]
ready = 12
i = bisect_left(times, ready)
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

At minute 12 both searches make three comparisons. For a rider
arriving after the last departure, binary search still makes three
and a linear scan makes seven. The saving depends on the query.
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
