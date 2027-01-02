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

# Lesson 28 · SQL and database programming with Python

:::{admonition} Lesson objectives
:class: learning-objectives

1. Describe relational data using tables, keys and relationships.
2. Construct SQL queries to select, filter, sort and summarize records.
3. Combine related tables using appropriate SQL joins.
4. Execute parameterized queries from Python and process the returned results.
5. Justify whether a data-processing operation belongs in SQL or Python.
:::

(l28-sql)=
## Vocabulary and SQL syntax

| Term | Meaning | Example |
|---|---|---|
| **Connection** | A Python object that lets the program work with an open database | After `import sqlite3`, `sqlite3.connect(":memory:")` opens a fresh SQLite database that lasts for the life of that connection. |
| **Cursor** | An object that tracks a query and the rows left to read | If a result has three rows and `fetchone()` reads the first, `fetchall()` can still return the other two. |
| **Foreign key** | A field or combination of fields that refers to a key in another table | Three repairs can each list tail number `"T12"`. Each points to the same aircraft in the fleet register. |
| **NULL** | A missing or inapplicable value in SQL | An unmeasured distance is `NULL`. A recorded zero is a measurement and contributes to an average. |
| **Parameter** | A value supplied separately from the text of a query | With `WHERE miles >= ?`, passing `(8,)` selects distances of eight miles or more. The comma makes a one-item tuple. |
| **Primary key** | One or more fields that uniquely identify a row | In a roster, two cadets can share a surname. Their distinct cadet IDs identify their separate rows. |
| **Query** | A request for a result from a database | `SELECT name FROM teams ORDER BY name` returns team names in order and leaves the roster unchanged. |
| **Relational database** | A collection of tables whose rows can be related by shared values | A school stores each course once. A registration records the course ID instead of copying the course title for every student. |
| **Schema** | The structure and rules of a database, including table names, columns and constraints | In `trips(trip_id INTEGER PRIMARY KEY, miles REAL)`, each trip needs a unique integer ID. Distances can have a fractional part. |

### Keywords, functions and methods

| SQL or Python syntax | Purpose and example |
|---|---|
| `SELECT … FROM` | `SELECT trip_id, miles FROM trips` returns two columns in the order shown. |
| `WHERE` | `WHERE miles > 5` keeps 6 and drops 5. To find missing readings use `WHERE miles IS NULL`. |
| `ORDER BY` and `LIMIT` | `ORDER BY score DESC, name ASC LIMIT 2` chooses the two largest scores, breaking ties alphabetically. |
| `GROUP BY` | `SELECT team, COUNT(*) FROM roster GROUP BY team` returns one count for each team represented in the roster. |
| `COUNT`, `SUM`, `AVG` | For distances 4, 0 and `NULL`, `COUNT(*)` is 3, `COUNT(miles)` is 2, `SUM(miles)` is 4 and `AVG(miles)` is 2. |
| `HAVING` | After `GROUP BY team`, `HAVING COUNT(*) >= 2` keeps a three-person team and drops a one-person team from the result. |
| `JOIN … ON` | `routes AS r INNER JOIN cities AS c ON r.city_id = c.id` pairs each route with its matching city. A `LEFT JOIN` also keeps routes with no match. |
| `db.execute(sql, params)` | For an open SQLite connection `db`, `db.execute("SELECT ? + 1", (5,)).fetchone()` returns the tuple `(6,)`. |
| `pd.read_sql_query` | After `import pandas as pd`, with an open connection `db`, `pd.read_sql_query("SELECT 2 AS count", db)` returns a one-row DataFrame with a column named `count`. |

## Choose a data source for a pipeline

Suppose you need last week’s trips from a year of records. With a CSV export, your script can read the file and filter by date. With a relational database, you can ask for last week’s rows before transferring any results into Python.

<figure class="lesson-flow"><figcaption>Two ways to supply the same analysis</figcaption><ol>
<li><strong>Choose a source</strong>Read a CSV export or query the database directly.</li>
<li><strong>Check the result</strong>Verify the columns, types and meaning of a row.</li>
<li><strong>Reuse the analysis</strong>Pass the resulting DataFrame to the same calculation and chart.</li></ol></figure>

This is the extraction step in {ref}`Lesson 23 <l23-sources>`. SQL can also combine and summarize rows before they arrive. The choice depends on what the next function needs.

**SQL** (Structured Query Language) describes the result you want. **SQLite** is the database engine
that executes the query. Python includes the `sqlite3` module, so a
local database needs no separate server. Each Live Code example creates
its own database. A fresh run starts from the same records.

(l28-keys)=
## Read a relational schema

A dispatcher wants a weekly report with one row per vehicle, including
vehicles that made no trips. The fleet roster and the trip log share
a vehicle ID that lets us connect the two tables.

A motor pool records each vehicle once and each completed trip once.
One vehicle can appear on many trips. Storing its parking bay in
`vehicles` lets a dispatcher change the current bay in one place.
The log would need another column to preserve the bay used **at the
time of each trip**.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} vehicles
:class-card: comparison-card

| vehicle_id | bay |
|---|---|
| A | North |
| B | South |
| C | North |

Each vehicle ID occurs once.
:::
:::{grid-item-card} trips
:class-card: comparison-card

| trip_id | vehicle_id | miles |
|---:|---|---:|
| 41 | A | 8 |
| 42 | B | 9 |
| 43 | A | 12 |
| 44 | B | 9 |

Trips 42 and 44 are distinct journeys.
:::
::::

The primary keys are `vehicle_id` in `vehicles` and `trip_id` in `trips`.
In `trips`, `vehicle_id` is a foreign key. The value `A` in trips 41
and 43 points back to a single row in `vehicles`. From vehicles to
trips the relationship is **one to many**. The two 9-mile trips for B
have the same vehicle and distance. Removing one as a duplicate would
understate the distance by 9 miles.

A column name can suggest a relationship. Confirm what it means against the schema or data guide. Compare the <a href="lesson21.html#rental-erd">rental diagram in Lesson 21</a>.
A vehicle can have several trips just as an inventory copy can have several rentals.

(l28-select)=
## Select, filter and order records

| Question | SQL | pandas equivalent |
|---|---|---|
| Which fields? | `SELECT trip_id, miles` | `trips[["trip_id", "miles"]]` |
| Which rows? | `WHERE miles >= 9` | `trips.loc[trips["miles"] >= 9]` |
| Which order? | `ORDER BY miles DESC` | `trips.sort_values("miles", ascending=False)` |
| How many? | `LIMIT 2` | `trips.head(2)` |
| Which groups? | `GROUP BY vehicle_id` | `trips.groupby("vehicle_id")` |
| Which pairs? | `LEFT JOIN` | `vehicles.merge(trips, how="left", on="vehicle_id")` |

The dispatcher asks for vehicle A’s trips, longest first. Write the
requested columns after `SELECT`, the source after `FROM` and the
row condition after `WHERE`. In SQL, `=` tests equality and single
quotes enclose text. Use `DESC` for decreasing order and `ASC` for
increasing order. The second sort key breaks a tie.

```sql
SELECT trip_id, miles
FROM trips
WHERE vehicle_id = 'A'
ORDER BY miles DESC, trip_id ASC
```

| trip_id | miles |
|---:|---:|
| 43 | 12 |
| 41 | 8 |

**Why start reading at `FROM` when `SELECT` comes first?** A database
needs a source before it can decide which rows to keep. This is the
*logical order* for reasoning about the answer. SQLite can choose a
different sequence of operations to produce it efficiently.

<figure class="lesson-flow"><figcaption>Trace the result of the query for A</figcaption><ol>
<li><strong>FROM → WHERE</strong>Start with four trips. Keep 41 and 43 because each belongs to A.</li>
<li><strong>SELECT</strong>Keep the trip ID and miles. The vehicle ID has already done its job.</li>
<li><strong>ORDER BY</strong>Put the 12-mile trip before the 8-mile trip. Both still appear.</li>
</ol></figure>

Add `LIMIT 1` after `ORDER BY` to return only trip 43. The original
table keeps all four trips. See {ref}`how grouping changes the order of work <l28-query-order>`
when the dispatcher wants a summary instead of individual trips.

Here is the same calculation on a pandas DataFrame. Trace the rows
with `vehicle_id` equal to `"A"` before tracing the sort. Each entry
in `ascending=[False, True]` applies to the column in the same position.
The final line uses `to_numpy()` to take just the table values and
`tolist()` to display one Python list per row.

```{code-cell} python
import pandas as pd

# Recreate the small trip log before selecting two columns.
trips = pd.DataFrame({
    "trip_id": [41, 42, 43, 44],
    "vehicle_id": ["A", "B", "A", "B"],
    "miles": [8, 9, 12, 9],
})

# Filter before sorting the remaining rows.
rows = trips.loc[trips["vehicle_id"] == "A", ["trip_id", "miles"]]
ordered = rows.sort_values(["miles", "trip_id"], ascending=[False, True])
print(ordered.to_numpy().tolist())
```

Expected output

```text
[[43, 12], [41, 8]]
```

Change the vehicle ID to `'B'`. Its two trips have equal distances,
so `trip_id ASC` breaks the tie in increasing
order. The result becomes `[[42, 9], [44, 9]]`. A SQL query without
`ORDER BY` gives no guarantee about which row arrives first.

(l28-python)=
## Execute a parameterized query from Python

<figure class="lesson-flow"><figcaption>When do you have the actual records?</figcaption><ol>
<li><strong>Connect</strong><code>sqlite3.connect</code> opens the database.</li>
<li><strong>Execute</strong><code>db.execute</code> sends SQL and parameter values. It returns a cursor.</li>
<li><strong>Fetch</strong><code>cursor.fetchall()</code> collects the remaining records as tuples.</li>
<li><strong>Close</strong>Release the connection. The collected list is still yours to use.</li></ol></figure>

This example needs only the `trips` table. It creates
an empty table with `CREATE TABLE`, then uses `executemany` to insert
the four trips before running the query. SQLite keeps this database
in memory until the connection closes. Using `closing` in the `with`
statement closes the connection even if a query raises an exception.

Two languages share this example. Python’s triple quotes store the
SQL as one multiline string. SQLite runs that string when Python
calls `db.execute`. Each `?` reserves a place for a **value**. The
insert has three placeholders for each trip. The query has one for
the vehicle ID. In `("A",)` the comma makes a one-item tuple so
SQLite receives one value to bind to that placeholder.

`execute` returns a **cursor** that keeps track of where you are in
the results. `fetchall()` reads all remaining rows into a Python list
of tuples. Notice which lines run before the connection closes and
which can still use that list afterward.

```{code-cell} python
import sqlite3
from contextlib import closing

query = """
    SELECT trip_id, miles
    FROM trips
    WHERE vehicle_id = ?
    ORDER BY miles DESC, trip_id ASC
"""

# Create a fresh trip log for the query.
with closing(sqlite3.connect(":memory:")) as db:
    db.execute("""
        CREATE TABLE trips (
            trip_id INTEGER PRIMARY KEY,
            vehicle_id TEXT,
            miles REAL
        )
    """)
    db.executemany("INSERT INTO trips VALUES (?, ?, ?)", [
        (41, "A", 8), (42, "B", 9), (43, "A", 12), (44, "B", 9)
    ])

    # Collect the rows while the connection is open.
    cursor = db.execute(query, ("A",))
    rows = cursor.fetchall()

print(rows)
print(sum(miles for trip_id, miles in rows))
```

Expected output

```text
[(43, 12.0), (41, 8.0)]
20.0
```

The generator expression unpacks each tuple in `SELECT` order and passes
only the miles to `sum`. A second `cursor.fetchall()` **inside** the `with` block
would return `[]` because the first call consumed every row. Outside
the block the connection is closed, but `rows` still holds both trips.

For a new request, change the value passed to `execute` and keep
the SQL text fixed. Binding the value separately also works for a
vehicle ID containing a quote.

[Python · SQLite parameters and cursors](https://docs.python.org/3.11/library/sqlite3.html#how-to-use-placeholders-to-bind-values-in-sql-queries)

### Open a database file safely

A report often reads a database that someone else maintains.
An ordinary connection can silently create an empty database at a
misspelled path. Open an existing file **read-only** to catch a missing
file at connection time and avoid writing to the source.

For an absolute `Path` named `database`, `database.as_uri()` gives the
file address. Append `?mode=ro` and pass `uri=True` so SQLite reads
the option. Try that with one saved trip. `TemporaryDirectory()` supplies
a scratch folder. The first connection creates the file and `commit()`
saves the new row so the second connection can read it. On the second
connection, `fetchone()` returns the next row as a tuple, or `None`
if there are no more rows.

```{code-cell} python
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory() as folder:
    # Build a disposable file containing just trip 42.
    database = Path(folder).resolve() / "fleet.db"
    with closing(sqlite3.connect(database)) as writer:
        writer.execute("""
            CREATE TABLE trips (
                trip_id INTEGER PRIMARY KEY,
                miles REAL
            )
        """)
        writer.execute("INSERT INTO trips VALUES (42, 9.0)")
        writer.commit()

    # Read the saved file without permission to change it.
    address = database.as_uri() + "?mode=ro"
    with closing(sqlite3.connect(address, uri=True)) as db:
        sql = "SELECT miles FROM trips WHERE trip_id = ?"
        record = db.execute(sql, (42,)).fetchone()

print(record)
```

Expected output

```text
(9.0,)
```

The query selects one column, so the row is a one-element tuple.
Change only the query parameter from `(42,)` to `(999,)`. The file
still opens, but `fetchone()` returns `None` because no row matches.
The temporary directory and file disappear when the outer block finishes.

**Who closes the connection?** The function that opens it usually owns it. A function receiving `db` as an argument should leave it available for the next query. A bare `with db:` manages a transaction in Python's SQLite library. Use `closing` when the goal is to release the connection.

**Bind values separately.** Use a placeholder for each input and pass the values in the same order as the placeholders. Building SQL with an f-string mixes user data with SQL syntax. Placeholders stand for values, so use a fixed column name in the query.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P28.1</strong></a> · Bind a mileage cutoff and return the qualifying trips in order. How will you break a tie?</p>

(l28-group)=
## Group rows and calculate summaries

Return to vehicles A–C in the {ref}`fleet example <l28-keys>`.
How many trips did each vehicle make? `GROUP BY vehicle_id` collects
rows that share a vehicle ID. An **aggregate** summarizes one group.
In `COUNT(*) AS trips`, `COUNT(*)` counts the rows and `AS` names
that result column `trips`.

### Count rows and distinct values

For each vehicle, compare the number of trips with the number of
different distances. `COUNT(DISTINCT miles)` counts each recorded
distance once within the group.

```sql
SELECT vehicle_id, COUNT(*) AS trips, COUNT(DISTINCT miles) AS distances,
       SUM(miles) AS total_miles, AVG(miles) AS mean_miles
FROM trips
GROUP BY vehicle_id
ORDER BY vehicle_id
```

| vehicle_id | trips | distances | total_miles | mean_miles |
|---|---:|---:|---:|---:|
| A | 2 | 2 | 20 | 10 |
| B | 2 | 1 | 18 | 9 |

Both trips by B contribute to `SUM(miles)`, even though they cover the
same distance. The `DISTINCT` inside `COUNT` affects only that count.
Compare {ref}`counting records and measurements in pandas <l20-count-records-measurements-or-categories>`.

:::{admonition} Browser experiment A · Count repeated measurements
:class: experiment

Run the cell for B’s two 9-mile trips. Suppose trip 44 actually
covered 10 miles. Which of the three results would change?
Replace `[9, 9]` with `[9, 10]` and check your prediction.
:::

```{code-cell} python
import pandas as pd

# The index identifies the trip even when the distances match.
miles = pd.Series([9, 9], index=[42, 44])
print("Trips", miles.size)
print("Different distances", miles.nunique())
print("Total miles", miles.sum())
```

Expected output

```text
Trips 2
Different distances 1
Total miles 18
```

Two trips give one distinct distance and 18 total miles. After the edit
the count of trips stays at 2, the count of distinct distances rises to
2 and the total becomes 19. The SQL expressions for these quantities
are `COUNT(*)`, `COUNT(DISTINCT miles)` and `SUM(miles)` on B’s trip
rows. Counting distinct distances would discard information about how
often the vehicle was used.

(l28-query-order)=
### Read SQL clauses in logical order

Which vehicle made the most trips of **at least 9 miles**? The dispatcher
wants one vehicle, requires **at least two qualifying trips** and breaks
ties by choosing the first vehicle ID alphabetically.

<figure class="lesson-fork"><figcaption>Which condition can you check on a single trip?</figcaption><div>
<div><strong>WHERE filters rows</strong><code>miles &gt;= 9</code> needs one distance. Check it before grouping.</div>
<div><strong>HAVING filters groups</strong><code>COUNT(*) &gt;= 2</code> needs a count for each vehicle. Check it after grouping.</div>
</div></figure>

A **clause** is a part of the query such as `WHERE miles >= ?`.
Since `WHERE` runs before the groups exist in the logical order,
`WHERE COUNT(*) >= 2` cannot check the group size.

The **written order** starts with the columns to display. The first `?`
takes the minimum distance. The second takes the minimum trip count.

```{code-cell} python
import sqlite3
from contextlib import closing

min_miles = 9
min_trips = 2
query = """
    SELECT vehicle_id, COUNT(*) AS trips_made
    FROM trips
    WHERE miles >= ?
    GROUP BY vehicle_id
    HAVING COUNT(*) >= ?
    ORDER BY trips_made DESC, vehicle_id ASC
    LIMIT 1
"""

# Each tuple records the trip ID, vehicle ID and miles.
log = [(41, "A", 8), (42, "B", 9), (43, "A", 12), (44, "B", 9)]
with closing(sqlite3.connect(":memory:")) as db:
    db.execute("""
        CREATE TABLE trips (
            trip_id INTEGER, vehicle_id TEXT, miles REAL
        )
    """)
    db.executemany("INSERT INTO trips VALUES (?, ?, ?)", log)

    # Bind the two thresholds in the order the placeholders appear.
    rows = db.execute(query, (min_miles, min_trips)).fetchall()

print(rows)
```

Expected output

```text
[('B', 2)]
```

**Trace the same query in logical order.** Follow trip 41 to see
why A’s two trips produce no result for A. Skip clauses that are
absent from the query.

| Step | Clause | What survives |
|---|---|---|
| 1 | `FROM`, including any `JOIN … ON` | Four trips. This query uses only `trips`. |
| 2 | `WHERE` | Trips 42, 43 and 44. Trip 41 is only 8 miles. |
| 3 | `GROUP BY` and aggregates | A has trip 43, so its count is 1. B has 42 and 44, so its count is 2. |
| 4 | `HAVING` | Only B meets the minimum of two trips. |
| 5 | `SELECT` | The result columns are `vehicle_id` and `trips_made`. The row is `('B', 2)`. |
| 6 | `DISTINCT`, if requested | `SELECT DISTINCT` removes duplicate result rows. This query skips that step. |
| 7 | `ORDER BY` | Rank by count, then by ID. Only B remains. |
| 8 | `LIMIT` | Return at most one row. |

**Change `min_miles` to 8.** Both vehicles now qualify with two trips.
`vehicle_id ASC` puts A first, so `LIMIT 1` returns `[('A', 2)]`.
Change just `LIMIT 1` to `LIMIT 2` to see both. The tie rule determines
which vehicle appears when the report has room for only one.

For another worked pattern, see SQLBolt on
[filtering groups](https://sqlbolt.com/lesson/select_queries_with_aggregates_pt_2)
and [query order](https://sqlbolt.com/lesson/select_queries_order_of_execution).
[SQLite’s SELECT reference](https://www.sqlite.org/lang_select.html)
explains how the clauses determine a result.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Trace by hand</strong></a> · Use the practice fleet V1–V5. Which vehicles made at least two trips of 12 miles or more? Change only the distance to 15 miles. Which test needs a group?</p>

(l28-join)=
## Combine tables with inner and left joins

Return to the two tables at the start of the chapter. The trip log
alone has no record of C. To report on **every vehicle**, start with
the complete `vehicles` table and look for matching trips. The first
query shows the matches. A second query will summarize them.

### Trace the rows of a left join

<figure class="lesson-fork"><figcaption>Should a vehicle with no trips appear?</figcaption><div>
<div><strong>INNER JOIN</strong>Show only matches. The four actual trips are enough for a mileage log.</div>
<div><strong>LEFT JOIN</strong>Keep every row of the table on the left. An idle vehicle still needs a place in a fleet report.</div>
</div></figure>

In a **left join**, the table after `FROM` supplies the rows to keep.
For each vehicle, the `ON` condition finds every trip with the same
vehicle ID. A vehicle with no match still gets one row, with `NULL`
in the trip columns.

`AS v` and `AS t` give the tables short names within this query.
Both tables have a `vehicle_id` column. The prefix in `v.vehicle_id`
tells SQLite to read it from `vehicles`.

```sql
SELECT v.vehicle_id, v.bay, t.trip_id, t.miles
FROM vehicles AS v
LEFT JOIN trips AS t ON v.vehicle_id = t.vehicle_id
ORDER BY v.vehicle_id, t.trip_id
```

| vehicle_id | bay | trip_id | miles |
|---|---|---:|---:|
| A | North | 41 | 8 |
| A | North | 43 | 12 |
| B | South | 42 | 9 |
| B | South | 44 | 9 |
| C | North | `NULL` | `NULL` |

Both A and B appear twice. An **inner join** would keep only the four
matching pairs, dropping C. In pandas, `size()` counts all joined rows
in a group and `count()` counts the nonmissing values of a column.
Predict how many rows and how many trip IDs C has with `how="left"`.
Then change `how` to `"inner"` to see how the choice affects the counts.

```{code-cell} python
import pandas as pd

vehicles = pd.DataFrame({"vehicle_id": ["A", "B", "C"]})
trips = pd.DataFrame({"vehicle_id": ["A", "B", "A", "B"],
                      "trip_id": [41, 42, 43, 44]})

# Compare a row count with a count of present trip IDs.
joined = vehicles.merge(trips, on="vehicle_id", how="left")
groups = joined.groupby("vehicle_id")
print(groups.size().to_dict())
print(groups["trip_id"].count().to_dict())
```

Expected output

```text
{'A': 2, 'B': 2, 'C': 1}
{'A': 2, 'B': 2, 'C': 0}
```

The row for C exists, so its size is 1. Its missing trip ID contributes
zero to the trip count.
An inner join removes C from **both** dictionaries. It also prevents
a later aggregation from reporting that C was idle.

### Collapse the pairs to one row per vehicle

`GROUP BY` collects the joined rows that share a vehicle ID. Within
each group, `COUNT(t.trip_id)` counts nonmissing IDs and `AVG(t.miles)`
averages the recorded distances. The `AS` after each calculation names
the result column. Predict how the row for C affects each calculation.

```sql
SELECT v.vehicle_id, COUNT(t.trip_id) AS trips, AVG(t.miles) AS mean_miles
FROM vehicles AS v
LEFT JOIN trips AS t ON v.vehicle_id = t.vehicle_id
GROUP BY v.vehicle_id
ORDER BY v.vehicle_id
```

| vehicle_id | trips | mean_miles |
|---|---:|---:|
| A | 2 | 10 |
| B | 2 | 9 |
| C | 0 | `NULL` |

A gets two trips with mean
`(8 + 12) / 2 = 10` miles. B also gets two trips, with mean 9 miles.
C gets a count of zero and a `NULL` mean. Python’s SQLite cursor returns
that missing mean as `None`. Writing zero miles would imply that C
made a measurable trip.

### Put the filter where it preserves the fleet

Recall {ref}`the order of the clauses <l28-query-order>`. The join
builds the input to `WHERE`. A report for trips of at least 10 miles
should still include B and C.
With `WHERE t.miles >= 10` **after** joining, B loses both rows and
C loses its only row. A missing distance cannot satisfy the comparison.
Adding `AND t.miles >= 10` to the `ON` condition instead limits the
eligible matches. The left join then supplies an unmatched row for
each vehicle with no qualifying trips.

:::{admonition} Browser experiment B · Filter before matching
:class: experiment

Start with `cutoff = 10`. Predict the trip ID beside each vehicle.
Change only `cutoff` to `9`. Which vehicle will now appear twice?
:::

The setup creates just the columns used by the query. `executemany` repeats an insertion for a sequence of tuples. Focus on the location of the distance test in the SQL.

```{code-cell} python
import sqlite3
from contextlib import closing

# Prepare the two small tables shown earlier.
fleet = [("A",), ("B",), ("C",)]
log = [(41, "A", 8), (42, "B", 9), (43, "A", 12), (44, "B", 9)]
cutoff = 10

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE vehicles (vehicle_id TEXT PRIMARY KEY)")
    db.execute("""
        CREATE TABLE trips (
            trip_id INTEGER, vehicle_id TEXT, miles REAL
        )
    """)
    db.executemany("INSERT INTO vehicles VALUES (?)", fleet)
    db.executemany("INSERT INTO trips VALUES (?, ?, ?)", log)

    # Keep each vehicle and show the ID of every qualifying trip.
    query = """
        SELECT v.vehicle_id, t.trip_id
        FROM vehicles AS v
        LEFT JOIN trips AS t
            ON v.vehicle_id = t.vehicle_id AND t.miles >= ?
        ORDER BY v.vehicle_id, t.trip_id
    """

    # Bind the distance and collect the pairs while the connection is open.
    pairs = db.execute(query, (cutoff,)).fetchall()

print(pairs)
```

Expected output

```text
[('A', 43), ('B', None), ('C', None)]
```

Each pair contains a vehicle ID and a qualifying trip ID. At 10 miles,
Python's `None` represents SQL's `NULL`. B took two shorter trips.
C stayed parked. The pairs alone cannot tell those cases apart.

| Vehicle | Trip IDs at 10 miles | Trip IDs at 9 miles |
|---|---|---|
| A | 43 | 43 |
| B | `None` | 42 and 44, each on its own row |
| C | `None` | `None` |

Lowering the cutoff to 9 replaces B’s placeholder with two records.
The distances match, but the trip IDs differ. The result now has four
rows for three vehicles. Which field would you count to avoid treating
C’s placeholder as a trip?

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P28.2</strong></a> · Return to V1–V5. This report includes every vehicle. As you lower the cutoff, what distinguishes a parked vehicle from one that made only short trips?</p>

(l28-frame)=
## Read a query directly into a DataFrame

Suppose a chart needs named columns for vehicle ID and total miles.
Use `pd.read_sql_query(sql, db, params=values)` to read a query result
directly into a DataFrame. The `params` tuple supplies the values for
the SQL placeholders. No separate `fetchall()` is needed.

Return to the four trips for A and B. Use `AS` in SQL to name the total
so the chart can find it in pandas.

```{code-cell} python
import sqlite3
from contextlib import closing

import pandas as pd

with closing(sqlite3.connect(":memory:")) as db:
    # Recreate the trip log in a fresh connection.
    db.execute("""
        CREATE TABLE trips (
            trip_id INTEGER, vehicle_id TEXT, miles REAL
        )
    """)
    db.executemany("INSERT INTO trips VALUES (?, ?, ?)", [
        (41, "A", 8), (42, "B", 9), (43, "A", 12), (44, "B", 9)
    ])

    # Give the calculated field a name the next function can use.
    sql = """
        SELECT vehicle_id, SUM(miles) AS total_miles
        FROM trips WHERE miles >= ?
        GROUP BY vehicle_id ORDER BY vehicle_id
    """
    summary = pd.read_sql_query(sql, db, params=(9,))

# The summary is still available after the connection closes.
print(summary.columns.tolist())
print(summary.values.tolist())
```

Expected output

```text
['vehicle_id', 'total_miles']
[['A', 12.0], ['B', 18.0]]
```

The 8-mile trip is excluded. B contributes two trips to one summary row. Raising the cutoff to 13 leaves the same column names and an empty list of rows. A downstream chart can check `summary.empty` before trying to find the largest value.

### Decide where to do the work

If the database holds a million trips for 80 vehicles, the grouped SQL
query can return 80 rows. Fetching every trip and grouping in pandas
would first move a million rows into Python. In the example above, `pd.read_sql_query(sql, db, params=(9,))` runs inside the open connection. Python receives two summary rows and can use them after the connection closes.

When the complete table already fits in a notebook, pandas makes it
easy to inspect intermediate rows and change the filter. For a large
database, filter, join and aggregate there first. Bring the small
summary into Python for plotting or modeling. Both approaches should
agree on the keys, qualifying rows and treatment of missing values.

**What if several reports need the same summary?** A database can give
a query a name. This is a [**view**](https://www.sqlite.org/lang_createview.html).
For example, a view called `fleet_totals` could return one row per vehicle.
A caller can use `SELECT * FROM fleet_totals` just as it would read a
table. Look up what the view counts before using it. If its query
excludes short trips, those trips cannot be recovered from the totals.

[SQLBolt · Outer join examples](https://sqlbolt.com/lesson/select_queries_with_outer_joins) ·
[SQLite · Aggregate functions](https://www.sqlite.org/lang_aggfunc.html) ·
[pandas · Reading a SQL query](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_query.html)

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P28.3</strong></a> · Which trips made up one vehicle’s mean? Change the vehicle, then the distance cutoff. Check the columns when no trips qualify.</p>

(l28-pa3-self-check)=
## PA3 review and self-check

**PA3 covers the data workflow through Lesson 27. SQL is outside its scope.**
Set the fleet notebook aside. Trace the recording log on paper, then
write and test one function independently. Each task receives its own
input. You can check a result without reading a file or running an
earlier task.

### Trace a small data problem without running it

For this independent rehearsal, use a new wind tunnel recording log.
Each row represents one recording attempt. The code identifies the
**recorder**, so the same code can appear on several attempts.
A second table should assign each recorder to one room. The three
rows for `005` are separate attempts, so a repeated recorder code in
this log is expected. A repeated code in the room table is a problem.

| Recorder | Elapsed seconds |
|---|---:|
| 005 | 6 |
| 005 | 0 |
| 005 | missing |
| 011 | 3 |

For `005`, predict the number of attempts, the number of measured
times and their mean. Then suppose
the room table lists `005` twice and `011` once. Predict both the
number of rows for `005` and the total number of rows after joining
the **original attempts**. Could the mean stay the same even if the
number of rows changed?

:::{dropdown} Self-check · Compare your predictions with the recording log

| Step | Check | Result and reasoning |
|---|---|---|
| Read | Preserve `005`. | Read the recorder column as text. An integer would lose the two leading zeros. |
| Summarize | Compare size, count and mean. | All three attempts count toward size. Two have measured times, so the mean is `(6 + 0) / 2 = 3` seconds. |
| Join | Give `005` two room matches. | The three attempts for `005` produce six rows. Recorder `011` adds one more, for seven rows total. The four measured times for `005` still average `(6 + 6 + 0 + 0) / 4 = 3`. |
| Break a tie | Put `011` first in the input. | Both means are 3. If the smaller code must win a tie, `005` should still appear first. Reversing the input tests whether the sort depends on input order. |
| Assign | Attach a returned Series to the table. | pandas matches index labels. A Series indexed by recorder code can have the expected length and still misalign with numbered rows. Check the labels, data type and one known value. |

**Would a total catch a lost recording?** Isolate the second attempt
for `005`. Compare the correct report with one that lost this row.

| Report | Rows | Recorded times | Total seconds |
|---|---:|---:|---:|
| The zero-second attempt is present. | 1 | 1 | 0 |
| The attempt has disappeared. | 0 | 0 | 0 |

Both totals are zero. Checking the row count catches the lost attempt.
If the row remained but the value went missing, the row count would
still be one and the count of recorded times would fall to zero.
Check all three quantities when the distinction changes your decision.

:::

(pick-a-skill-to-rehearse)=
### Make a decision from a supplied table

<p class="l01-practice"><a href="#practice-and-preparation"><strong>PA3 rehearsal</strong></a> · Work in a separate scratch file. Predict which recorders qualify before writing the function. Use the four original attempts.</p>

The lab accepts a recorder for the next trial if it has **at least
two measured durations** and their **mean is at most the limit** in
seconds. A measured zero counts. A missing duration does not.
The limit applies to the recorder’s mean across all its measurements.

Complete `qualifying_recorders(rows, limit)`. Return the qualifying
recorder IDs as a list of strings, once each in ascending order.
Return `[]` when none qualify. Leave the input unchanged.

```{code-cell} python
import pandas as pd


def qualifying_recorders(
    rows: pd.DataFrame,
    limit: float,
) -> list[str]:
    # Decide which IDs qualify.
    raise NotImplementedError


# Each row is one attempt.
attempts = pd.DataFrame({
    "recorder": [
        "005", "005",
        "005", "011",
    ],
    "seconds": [6, 0, None, 3],
})
print(attempts)
```

Expected output

```text
  recorder  seconds
0      005      6.0
1      005      0.0
2      005      NaN
3      011      3.0
```

The starter displays the input without calling the unfinished function.
Here `NaN` marks the missing measurement. Predict the returned list at
3 seconds, then 2, then 3 again. After implementing the function, call
it with the same `attempts` table each time. Assert each prediction.
Compare the table with a copy saved before the first call.

:::{dropdown} Self-check · Which step explains the change?
At 3 seconds, expect `["005"]`. Its two measurements average exactly
3 seconds. Recorder `011` has the same mean but only one measurement.
At 2 seconds, expect `[]`. Returning to 3 should restore `["005"]`.
If the first result is empty, check whether you discarded the 6-second
measurement before computing the mean. What other input would check
the ordering of two qualifying recorders?
:::

(l28-rehearse-a-control-change)=
### Rehearse a control change

For an alternative chart rehearsal, predict the labels and heights
when a chart shows one bar per clip lasting **at least** a selected
number of seconds. Clip `007` lasts 68 seconds, `008` has no measured
duration and `009` lasts zero seconds. Change the minimum from 68 to
69 and back to 68.

<details><summary>Optional · Inspect the three clip records</summary>

The question mark denotes a missing duration. You can trace the chart
directly from the records.

<!-- sample: lesson28_clips.csv -->

</details>

:::{dropdown} Self-check · Compare the empty and restored views
At 68, only `007` qualifies. At 69, the chart is empty. Returning to
68 should restore the 68-second bar for `007`. If it stays empty,
check whether the function filtered the previous result instead of
starting from the complete table.
:::

(preserve-information-at-the-first-read)=
### Revisit a skill

| Skill | What to check | Revisit |
|---|---|---|
| Summaries | Did you count the right observations before applying a group rule? | {ref}`Counting rows and readings <l20-count-records-measurements-or-categories>` |
| Joining | Is a key absent or does the matching row have a missing field? | {ref}`Comparing joins <l21-four-joins-on-the-same-inputs>` |
| Validation | Which fields in a repeated record were observed together? | {ref}`Checking a correction <l22-verify-what-a-correction-is-allowed-to-change>` |
| Empty results | Does an empty selection still have the required columns? | {ref}`An empty report <l23-distinguish-a-failed-refresh-from-an-empty-report>` |
| Figures | Are the units, sample labels and top category correct? | {ref}`Reading a trace <l24-check-the-figure-itself>` |
| API use | Does the result have the expected type, name and index? | {ref}`Reading a signature <l25-read-a-signature-alongside-its-documentation>` |
| Interaction | Does changing one input leave the earlier figure intact? | {ref}`Replaying a request <l26-widget-callback>` |
| Testing | Can you reproduce the defect before you make the repair? | {ref}`A regression test <l27-protect-the-repair>` |

For a refresher on reading text IDs and missing values from CSV, see
{ref}`Lesson 23 <read-the-contract-at-the-door>`.

### Rehearse the workflow

Check the result against your prediction. If they differ, find the
first step where they disagree. After a repair, rerun the same test
and one nearby case that worked before. Review names, comments and
the {ref}`submission steps <l29-submit>`. Identify which files you
would check and how you would verify the submitted commit. Keep the
rehearsal local.

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| SQLite reports an incorrect number of bindings | The value sequence has the wrong length. | Count the `?` placeholders. For one value, compare `(8,)` with `(8)`. |
| A query rejects `WHERE COUNT(*) >= 2` | The trip count requires a group. | Filter individual trips in `WHERE`. Put the condition on the group count in `HAVING`. |
| A vehicle with no trips has a count of 1 | A left join kept a row with no matching trip. | Inspect that row. Compare `COUNT(*)` with a count of the trip ID. |
| Vehicles disappear at higher cutoffs | A condition in `WHERE` removed rows without a match. | Compare the roster when the condition restricts matches in `ON` instead. |
| A second read returns an empty list | The first read consumed the cursor. | Run the query again and compare the first fetch with the saved result. |

## Practice and preparation

**Ungraded practice.** In your existing HW6 clone, follow `practice/lesson28.md`. Run the setup cell in `practice/lesson28.ipynb` to create the fleet database. Save locally.

**PA3 rehearsal.** After SQL practice, use the {ref}`self-check <l28-pa3-self-check>` and a separate scratch file. There is nothing to submit.

**PEX3.** Open the new repository only after PA3 closes in Lesson 29.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW6 | Keep the submitted commit unchanged. | Due before class at Lesson 28 |
| PA3 | Review the {ref}`assessment scope <l29-scope>` and {ref}`submission steps <l29-submit>`. | Lesson 29 |

(l28-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-28">
<summary><strong>When should an AI agent run the reporting scripts?</strong><span>Optional · Ungraded · 5 min</span></summary>

A simulator lab booked **three sessions totaling 60 minutes**.
The usage report shows three records but **80 minutes**. The lab
manager asks, “Did any session run longer than 30 minutes, or did
the import repeat a session ID?” Each session should have a unique ID.

| Session ID | Recorded minutes |
|---|---:|
| 71 | 20 |
| 72 | 30 |
| 72 | 30 |

A **deterministic script** gives the same result each time you run it
with the same input, settings and environment. Use one for the daily
total. If the same checks are required every day, schedule them together.

An AI agent can choose which scripts to run and in what order as it
investigates a new question. This is **orchestration**.

**AI agents are not deterministic by default.** Give an agent the same
question and the same export twice. It might check for repeated IDs
first on one run and long sessions first on the next. It might even
skip a check.

<figure class="lesson-flow"><figcaption>Who does what when a report looks wrong?</figcaption><ol>
<li><strong>Analyst or agent</strong>Read the question and choose which approved checks to run.</li>
<li><strong>Scripts</strong>Run fixed queries on the same records. Return IDs, counts and minutes.</li>
<li><strong>Data owner</strong>Compare suspicious records with the original session log and decide what to correct.</li>
</ol></figure>

**First act as the analyst.** In the cell, each name stands for a
read-only command in the lab’s reporting tool. The dictionary maps
a command to its SQL. `daily` returns the row count and total minutes.
`over30` lists individual sessions. `repeats` groups rows by ID and
keeps IDs that occur more than once.
Predict the results of `over30` and `repeats` before running them.

```{code-cell} python
import sqlite3
from contextlib import closing

# Each command runs a fixed query. The caller chooses the sequence.
checks = {
    "daily": "SELECT COUNT(*), SUM(minutes) FROM sessions",
    "over30": """
        SELECT id, minutes FROM sessions
        WHERE minutes > 30 ORDER BY id, minutes
    """,
    "repeats": """
        SELECT id, COUNT(*) FROM sessions
        GROUP BY id HAVING COUNT(*) > 1 ORDER BY id
    """,
}
plan = ["daily", "over30", "repeats"]

# Set up a private copy of the three imported records.
records = [(71, 20), (72, 30), (72, 30)]
with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE sessions (id INTEGER, minutes INTEGER)")
    db.executemany("INSERT INTO sessions VALUES (?, ?)", records)

    # Keep the command name with the evidence it returned.
    for name in plan:
        print(name, db.execute(checks[name]).fetchall())
```

Expected output

```text
daily [(3, 80)]
over30 []
repeats [(72, 2)]
```

No recorded session exceeded 30 minutes. ID 72 appears twice. Deleting one
row would give 50 minutes and only two records. The correct third
session is still unknown.

**Now delegate the investigation.** An analyst could give an agent
access to those same three commands. If the manager only asks
“Which session IDs occur more than once?”, `repeats` alone suffices.
The broader question calls for all three checks.

> Investigate the 80-minute total on the saved lab export. Check for
> sessions longer than 30 minutes and repeated IDs. Use only the
> existing read-only checks, at most once each. Show each command
> and its results. Flag any unexplained difference for my review
> and stop. Leave the data, scripts and report unchanged.

A defensible handoff would say, “`daily` confirms 3 rows and 80 minutes. `over30` returned no sessions. `repeats` found ID 72 twice. I need the original log to determine how long the third session lasted.”

**Why use both?** The agent can adapt its investigation to the question.
The scripts let you verify each result. Save the commands and their
outputs so you can spot a missing check and rerun any command against
the same export. Here the cell replays `plan` without calling an AI service.

As in {ref}`Lesson 27 <l27-prompt>`, make the requested evidence and stopping point explicit.

**Try it.** Replace the last `(72, 30)` with `(73, 30)` and rerun.
Which answers change? Can the agent explain all 20 extra minutes?

<details class="beyond-answer">
<summary>Check your prediction</summary>

`repeats` now returns `[]`. The total is still 80 and `over30` is
still empty. Neither proposed cause explains the discrepancy. Ask
the manager for the original booking and usage records. If these are
always the first checks, automate them in the daily script and save
the investigation for questions that still need judgment.

</details>

[Anthropic · Choosing between predefined workflows and agents](https://www.anthropic.com/engineering/building-effective-agents)

</details>
