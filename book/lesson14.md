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

A route visits Oak, Elm and Oak again. A timetable needs both Oak
positions, `0` and `2`. A map of the neighborhoods served needs Oak
only once. Choose a collection that preserves the information your
program must report.

| Term | Meaning | Route example |
|---|---|---|
| **Algorithm** | A sequence of steps for solving a problem | Examine stops in order until a name matches. |
| **Linear search** | Inspect items one at a time | Look for Elm by starting at the first stop. |
| **Index** | A structure built to retrieve related information by key | Look up `"Oak"` to find positions `[0, 2]`. |
| **Frequency** | The number of times a value occurs | Oak occurs twice. |
| **Sort key** | The value used to order a record | Compare fares while keeping each fare attached to its zone. |
| **Stable sort** | Records with equal keys retain their input order | Two equal fares stay in the order advertised. |
| **Time complexity** | How the work grows as the input grows | An unsuccessful linear search examines every stop. |
| **Auxiliary space** | Extra storage the algorithm needs | An index holds positions in addition to the original route. |

### Keywords and built-in functions

| Syntax | What it does |
|---|---|
| `for i, stop in enumerate(stops):` | Retrieve each position and stop name together. |
| `stop in served` | Test membership. For a dictionary this checks its keys. |
| `set(stops)` | Build a set of distinct names. It discards positions and frequencies. |
| `visits.get(stop, [])` | Return the stored value or an empty list if the key is absent. The lookup adds no key. |
| `sorted(offers, key=...)` | Return a new list of the original records ordered by the chosen key. |
| `lambda offer: offer[0]` | Define a function that takes one record and returns its first field. |

Run each example independently with {ref}`Live Code <browser-live>`.
For practice, open **HW4** in VS Code and edit `practice/lesson14.py`.
See {ref}`Repository and setup help <course-homework>` if needed.

## Searching a sequence

### Stop at the first match

A queue holds labels in the order they arrived. Count one inspection
each time a label reaches the comparison, including the successful
comparison. Predict the inspection count for the **first** E.

```{code-cell} python
queue = ["C", "E", "B", "A"]
target = "E"
inspected = 0
for label in queue:
    inspected += 1
    if label == target:
        break
print(inspected)
```

Expected output

```text
2
```

Line 5 counts the current label **before** line 6 checks it. The first
comparison fails. The second succeeds, so `break` leaves the loop and
line 8 prints `2`. That is the number of inspections. The matching
element’s zero-based position is `1`.

| Target on line 2 | Labels inspected | Count | Found |
|---|---|---:|---|
| `"C"` | C | 1 | Yes |
| `"E"` | C, E | 2 | Yes |
| `"A"` | C, E, B, A | 4 | Yes |
| `"G"` | C, E, B, A | 4 | No |

Try the last two targets. The counts agree even though the searches
end differently. An `else` aligned with `for` runs for G when the loop
exhausts the queue. The `break` that finds A skips that `else` even
though A is last. Review {ref}`how a loop ends <l05-loop-else>`.

Restore `target = "E"` and add a second E at the end of the queue.
Line 7 still exits at position 1. To find **every** match, record
each matching position and continue scanning to the end. For this
queue, the recorded positions would be `[1, 4]`.

### Match the collection to the required operation

Return to the route that visits Oak twice. The word *index* has two
related meanings here. The integer `2` names a position in a list. A
dictionary mapping names to lists of positions is a **lookup index**
for that route.

<div class="object-visual" role="group" aria-label="Oak occurs at positions zero and two. A dictionary with key Oak retains both indices.">
  <div class="object-labels"><code>stops</code><span>→</span></div>
  <div class="object-list"><span class="visual-caption">position → name</span><div class="slots"><span><small>0</small><b>Oak</b></span><span><small>1</small><b>Elm</b></span><span><small>2</small><b>Oak</b></span></div></div>
  <div class="object-binding"><code>visits["Oak"]</code><strong>[0, 2]</strong><span>name → positions</span></div>
</div>

| Information needed | Representation | Result for this route |
|---|---|---|
| Third stop | A list of stops in order | `stops[2]` gives `"Oak"`. |
| Whether the route serves Oak | A set of names | `"Oak" in served` gives `True`. |
| Visit count for Oak | A dictionary of counts | `counts["Oak"]` gives `2`. |
| Every position of Oak | A dictionary of position lists | `visits["Oak"]` gives `[0, 2]`. |

A set is sufficient for membership tests. If you discard the original
list after creating that set, you cannot recover the order of stops or
how often they appear.

## Building and using an index

### Distinguish a valid zero from a missing key

Platform numbers start at zero. Predict the result of each lookup.
Use the membership test on line 4 to check whether the lookup adds a key.

```{code-cell} python
platforms = {"Hill": 0, "Lake": 2}
print(platforms.get("Hill"))
print(platforms.get("Oak"))
print("Oak" in platforms)
```

Expected output

```text
0
None
False
```

The key `"Hill"` exists with value `0`. The key `"Oak"` is absent, so
`get` returns its default, `None`. The final `False` confirms that the
lookup left the dictionary unchanged. Both `0` and `None` are false in
a Boolean condition. A test such as
`if platforms.get(name):` would wrongly reject Hill.

When valid values are integers, `platforms.get(name) is None` can detect
a missing station. If `None` is itself allowed as a value, test
`name in platforms` to check for the key directly.

Change line 3 to `print(platforms.get("Oak", 0))`. The first two
outputs now agree, but the last still says `False`. A passenger who
saw only the returned number would go to platform zero. Keeping
`None` for missing stations lets the display report an unknown station
without confusing it with Hill.

### Compare one scan with a reusable index

Both snippets find every position where the route stops at Oak. Predict
their output, then consider what work you would repeat for Elm.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} One scan
:class-card: comparison-card

```python
stops = ["Oak", "Elm", "Oak"]
hits = []
for i, stop in enumerate(stops):
    if stop == "Oak":
        hits.append(i)
print(hits)
```

Store positions only for Oak. Asking about Elm takes another scan.
:::
:::{grid-item-card} A reusable index
:class-card: comparison-card

```python
stops = ["Oak", "Elm", "Oak"]
visits = {}
for i, stop in enumerate(stops):
    if stop not in visits:
        visits[stop] = []
    visits[stop].append(i)
print(visits.get("Oak", []))
```

Store positions for every name. The next lookup, `visits["Elm"]`, immediately returns `[1]`.
:::
::::

Both print `[0, 2]`. In the right example, line 5 creates a fresh list
only on the first visit to a stop. Line 6 runs on **every** visit.
If line 6 were indented one more level, the second visit to Oak would
never reach `append`.

The index describes the route at the time you built it. Append
`"Oak"` to `stops` after the loop. Until you update or rebuild the
index, it will still report two visits.

:::{admonition} Browser experiment A · Replace a position or keep a history
:class: experiment

Predict what each dictionary stores for Oak. Add a final visit to Elm,
then change `query` to `"Elm"`. Try a name outside the route as well.
Compare the positions retained for each stop.
:::

```{code-cell} python
stops = ["Oak", "Elm", "Oak", "Ash"]
query = "Oak"
last = {}
visits = {}
for index, stop in enumerate(stops):
    last[stop] = index
    if stop not in visits:
        visits[stop] = []
    visits[stop].append(index)
print(last)
print(visits)
print(last.get(query), visits.get(query, []))
```

For the original input, track just the entry under `"Oak"`.

| Position processed | Stop | `last["Oak"]` | `visits["Oak"]` |
|---:|---|---:|---|
| 0 | Oak | 0 | `[0]` |
| 1 | Elm | 0 | `[0]` |
| 2 | Oak | 2 | `[0, 2]` |
| 3 | Ash | 2 | `[0, 2]` |

Line 6 replaces the value for an existing key. Line 9 extends the
list already stored there. Line 12 prints `2 [0, 2]`. Adding Elm at
position 4 and looking it up produces `4 [1, 4]`. A missing name
produces `None []`. The lists in `visits` preserve every position.
Placing each stop name back at its recorded positions reconstructs
the route. The single value `last["Oak"]` has lost the visit at 0.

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
really has zero visits so far.

[Python · Dictionaries](https://docs.python.org/3.11/tutorial/datastructures.html#dictionaries)
· [Defaults with `dict.get`](https://docs.python.org/3.11/library/stdtypes.html#dict.get)

<p class="l01-practice"><strong>Try P14.1</strong> in <code>practice/lesson14.md</code> to decide what you must remember before the next detection arrives.</p>

(l14-review-selection)=
## Selecting one record or ordering them all

### Keep a candidate and its score together

Three routes connect the same stops. Each route lists ride times in
minutes. A traveler spends **three minutes transferring** between
successive rides. Include those transfers when comparing travel times.

A route with three rides has two gaps between rides. The number of
transfers for a nonempty route is `len(rides) - 1`. First compute
the total for one route, then compare it with the best complete trip
seen so far.

| Route | Rides | On board | Transfers | Total minutes | Best so far |
|---|---|---:|---:|---:|---|
| Cedar | 7, 6, 4 | 17 | 2 | 23 | Cedar |
| Pine | 20 | 20 | 0 | 20 | Pine |
| Birch | 8, 10 | 18 | 1 | 21 | Pine |

Cedar has the fewest minutes on board, yet Pine wins after transfers.
Keep the route name attached to its score in a tuple such as
`("Cedar", 23)` so that replacing the candidate updates both values.

:::{admonition} Browser experiment B · Compare complete trips
:class: experiment

Trace the first comparison before running the cell. Change the transfer
time to one minute and predict which route wins the tie. Then add a
route with no rides. Trace the branch that handles the empty list.
:::

```{code-cell} python
trips = {"Cedar": [7, 6, 4], "Pine": [20], "Birch": [8, 10]}
transfer = 3
best = None
for route, rides in trips.items():
    if not rides:
        continue
    minutes = 0
    for ride in rides:
        minutes += ride
    minutes += (len(rides) - 1) * transfer
    if best is None or minutes < best[1]:
        best = (route, minutes)
    print(route, minutes, "best so far", best)
print("quickest", best)
```

The last line prints `quickest ('Pine', 20)` with the original times.
Three decisions make that result reliable.

| Lines | Decision | Error this prevents |
|---|---|---|
| 3 and 7 | Initialize `best` once and `minutes` once per valid route. | Resetting `best` for every route loses the previous winner. Keeping `minutes` across routes adds other trips to the score. |
| 5–6 | Skip a route with no rides. | With zero rides, `len(rides) - 1` is −1. At three minutes per transfer, an impossible trip would win with −3 minutes. |
| 11–12 | Replace the candidate on the first valid trip or a strictly shorter one. | With `<=` a later tie would replace the earlier winner. |

On the first valid trip, `best is None` is true. Python short-circuits
the `or`, so it never tries to evaluate `best[1]` on `None`. If every
route is empty, line 14 prints `quickest None`.

With `transfer = 1`, Cedar and Birch each take 19 minutes. Dictionaries
iterate in insertion order, so Cedar appears first here. Change `<` to
`<=` and run that input again. The winning time stays at 19, but Birch
now wins. A test that checked only the time would miss that change.

### Specify how to order tied records

A traveler wants to see all offers from cheapest to most expensive.
Each tuple holds a fare and a zone. For equal fares, compare two
policies. The first orders the offers by zone. The second preserves
the order in which the offers arrived.

```{code-cell} python
offers = [(8, "W"), (4, "N"), (8, "A")]
print(sorted(offers))
print(sorted(offers, key=lambda offer: offer[0]))
```

Expected output

```text
[(4, 'N'), (8, 'A'), (8, 'W')]
[(4, 'N'), (8, 'W'), (8, 'A')]
```

The first call compares tuples from left to right. The two fares of 8
tie on the first field, so the second field places `"A"` before `"W"`.
The second call compares only fares. The two keys of 8 are equal,
so a stable sort leaves their offers in the original order, W before A.

### Use a key function to choose a field

On line 3, `key=` supplies a function for `sorted` to call once per
record. The input to the function is one complete offer. Its output
is the value used for the comparison.

<div class="syntax-strip" role="group" aria-label="For an offer of eight in zone W, the key function returns eight and the sorted list retains the whole offer.">
<code>lambda <span class="syntax-iterate">offer</span>: <span class="syntax-result">offer[0]</span></code>
<div class="syntax-key"><span class="syntax-iterate">one record, such as (8, "W")</span><span class="syntax-result">its comparison key, 8</span></div>
</div>

You can give this function a name instead. Add the following lines
to the offers example and compare the result with line 3.

```python
def fare(offer):
    return offer[0]

print(sorted(offers, key=fare))
print(offers)
```

Pass `fare` itself so `sorted` can supply each offer. That gives the
same order as the lambda on line 3. Writing `fare()` would try to call
the function immediately without a record, raising `TypeError`.

Change the key function to return `offer[1]`. The new list starts with
`(8, "A")` because the zones sort alphabetically as A, N, W. The fare
stays with its zone. The last print still shows the original offers in
the order W, N, A because `sorted` builds a separate list.

[Python · Lambda expressions](https://docs.python.org/3.11/tutorial/controlflow.html#lambda-expressions)
· [The `sorted` built-in](https://docs.python.org/3.11/library/functions.html#sorted)
· [Stable sorting](https://docs.python.org/3.11/howto/sorting.html#sort-stability-and-complex-sorts)

<p class="l01-practice"><strong>Try P14.2</strong> in <code>practice/lesson14.md</code> to rank complete records using an explicit rule for ties.</p>

## Counting how work grows

### Compare growth rates by doubling the input

Let `n` be the number of stops. Pick one operation to count in each row.
Doubling the input reveals differences that are hard to see on a clock
with only a few stops.

| Work counted | 4 stops | 8 stops | 16 stops | Growth |
|---|---:|---:|---:|---|
| Read one known position | 1 | 1 | 1 | Constant, `O(1)` |
| Examine every stop once | 4 | 8 | 16 | Linear, `O(n)` |
| Compare each stop with every stop, including itself | 16 | 64 | 256 | Quadratic, `O(n²)` |

**Big O** describes an upper bound on growth. We use the tightest
simple bound for the work under discussion. Two complete scans inspect
`2n` items, still linear. Sorting an arbitrary list can take
`O(n log n)` comparisons. When you only need the shortest trip, a
single pass over the scored trips avoids ordering all of them.

### Count the total work across nested loops

In the trip example, the inner loop visits each ride in its own route.
The three routes contain six rides altogether. The inner loop therefore
adds six ride times, regardless of how those rides are divided among
the routes. For `r` routes and `m` total rides, this takes `O(r + m)`
work. Nesting alone cannot tell you the cost.

Now ask about `q` different stop names on a route with `n` stops.
If every search misses, each one examines all `n` stops. This time
the inner work repeats in full, for `q × n` comparisons.

:::{admonition} Browser experiment C · Compare repeated scans with one index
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

index = set(stops)
found = [query in index for query in queries]
print("scan comparisons", comparisons)
print("items indexed", len(stops), "membership queries", len(found))
print("matches", sum(found))
```

| Stops | Missing queries | Scan comparisons | Items given to `set` | Membership requests |
|---:|---:|---:|---:|---:|
| 8 | 8 | 64 | 8 | 8 |
| 16 | 16 | 256 | 16 | 16 |
| 16 | 1 | 16 | 16 | 1 |

Doubling **both** the number of stops and the number of queries
quadruples the scan comparisons. Holding the number of queries at one
makes the scan linear. Line 15 prints `matches 0` in all three cases
because summing Boolean results counts the true values.

Building the set takes a pass through the stops. For ordinary keys,
set membership and dictionary lookup take constant time **on average**.
The indexed approach therefore takes `O(n + q)` time on average and
stores up to `n` distinct names in addition to the results. The table
counts requests to the set. It cannot tell you the exact number of
internal comparisons per request.

Try `queries = [0]` with `n = 16`. The first comparison succeeds and
the final line prints `matches 1`. A scan finds this particular answer
in one comparison. Building the set still processes all 16 stops.

For hundreds of membership requests about the same route, the work
of building the set can pay off. For example, 100 missing queries need
1,600 scan comparisons. The indexed version processes the 16 stops
once and makes 100 membership requests.

<p class="l01-practice"><strong>Try P14.3</strong> in <code>practice/lesson14.md</code> to count equal detections without rescanning all earlier positions.</p>

## Troubleshooting

| Symptom | First thing to inspect |
|---|---|
| The first position is reported missing | Check whether a valid `0` was treated as false. |
| Only the last position survives | An assignment to an existing key replaces the previous position. Inspect the update for a missing append. |
| A route edit fails to appear in the lookup | Check when the index was last built or updated. |
| The last candidate always wins | Check the placement of the initialization and the comparison used for ties. |
| Tied records appear in an unexpected order | Write out each sort key. Equal first fields can still yield unequal tuples. |
| A search is slow despite a set lookup | Count how often you build the set and how many items go into it. |

Before changing an algorithm, pick a repeated value, a missing value
and a tie. Decide which outputs must stay the same. Then count the
work on those cases and one larger input. Record the extra storage
alongside the count. For a lookup index, that might mean one stored
key per distinct stop plus a list entry for each visit.

## Assignments and submission

Save your edits and run the checks from the **HW4 root**.

| Work | Instructions and code | Check |
|---|---|---|
| Practice | `practice/lesson14.md` and `practice/lesson14.py` | `python check.py --practice 14` |
| Graded homework | `lesson14.md` and `lesson14.py` | `python check.py --lesson 14` |

Record help in the Lesson 14 entry of `DOCUMENTATION.md`. Commit and
push your progress, then verify the commit on GitHub. Finish any
remaining work outside class. **HW4 is due before class at Lesson 18.**

**Next lesson** · [Unit testing with pytest](lesson15.ipynb).
**PEX1 is due before class at Lesson 15.** Verify your submission in
the PEX1 repository.
