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

# Lesson 31 · Relational data and SQL for programmers

:::{admonition} Lesson objectives
:class: learning-objectives

1. Describe relational data using tables, rows, columns, keys, and relationships.
2. Construct SQL queries using `SELECT`, `WHERE`, `ORDER BY`, `GROUP BY`, and aggregate functions.
3. Combine related tables using joins.
4. Execute SQL queries from Python and consume the returned results.
5. Compare database-side and pandas-side processing and select an appropriate location for a task.
:::

**Local practice** · Open `practice/lesson31.md` and
`practice/lesson31.ipynb` in your existing HW6 folder in VS Code. Use
the course kernel. Save your work locally. There is no new submission.

## Vocabulary and tools

| Term | Meaning in the motor pool |
|---|---|
| Table | A collection of rows with the same named columns, such as the trip log |
| Primary key | A column or combination of columns that uniquely identifies a row |
| Foreign key | A reference to a key in another table, such as the vehicle assigned to a trip |
| Query | A request for a result, such as the distances traveled by one vehicle |
| Join | An operation that pairs rows from two tables according to a condition |
| Aggregate | A calculation over several rows, such as a count or a mean |
| `NULL` | A missing or inapplicable SQL value, such as the mean distance for a vehicle with no trips |
| Feature | A measurement used to compare observations, such as trips per week |
| Cluster | A set of observations grouped by similarity in the chosen features |

(setup-31)=
### Install scikit-learn

Install scikit-learn for the clustering exercise using Python 3.11.4.

```sh
python -m pip install scikit-learn==1.7.2
python -c "import sklearn; print(sklearn.__version__)"
```

The distribution is named `scikit-learn` and the Python import is `sklearn`.
Expect `1.7.2`. Restart the {ref}`course kernel <local-kernel-setup>`
after installation.

Python includes `sqlite3` for working with SQLite databases. The browser
examples compare a SQL query on an in-memory database with the same
row operations in pandas. The practice notebook supplies its own database.

## Read a trip log by key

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

### Filter rows and choose columns

SQL stands for Structured Query Language. In a query you describe
the result you want. The database chooses how to find the rows.
To trace this query, start with `FROM trips` and apply the `WHERE`
condition to each row. In SQL, `=` tests equality and single quotes
enclose text. Keep the trips where the vehicle ID equals `'A'`.

Now read the `SELECT` list to find the two columns to return.
`ORDER BY` sorts the result by decreasing miles (`DESC`), breaking
ties by increasing trip ID (`ASC`).

```sql
SELECT trip_id, miles
FROM trips
WHERE vehicle_id = 'A'
ORDER BY miles DESC, trip_id ASC
```

The table storing the data keeps all four rows. The result has two.
Here is the same calculation on a pandas DataFrame. Trace the rows
with `vehicle_id` equal to `"A"` before tracing the sort. Each entry
in `ascending=[False, True]` applies to the column in the same position.
The final line uses `to_numpy()` to take just the table values and
`tolist()` to display one Python list per row.

```{code-cell} python
import pandas as pd

trips = pd.DataFrame({
    "trip_id": [41, 42, 43, 44],
    "vehicle_id": ["A", "B", "A", "B"],
    "miles": [8, 9, 12, 9],
})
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

### Execute a query from Python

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

# Create a new in-memory database each time the cell runs.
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

The example prints `[(43, 12.0), (41, 8.0)]` and then `20.0`. The
generator expression unpacks each tuple in `SELECT` order and passes
only the miles to `sum`. A second `cursor.fetchall()` **inside** the `with` block
would return `[]` because the first call consumed every row. Outside
the block the connection is closed, but `rows` still holds both trips.

For a new request, change the value passed to `execute` and keep
the SQL text fixed. Binding the value separately also works for a
vehicle ID containing a quote.

[Python · SQLite parameters and cursors](https://docs.python.org/3.11/library/sqlite3.html#how-to-use-placeholders-to-bind-values-in-sql-queries)

### Keep a trip count distinct from a distance count

:::{admonition} Browser experiment A · Count repeated measurements
:class: experiment

The two trips for B both cover 9 miles. Predict the number of trips,
the number of distinct distances and the total distance. Then change
the second 9 to 10.
:::

```{code-cell} python
import pandas as pd

miles = pd.Series([9, 9], index=[42, 44])
print("Trips", miles.size)
print("Different distances", miles.nunique())
print("Total miles", miles.sum())
```

Two trips give one distinct distance and 18 total miles. After the edit
the count of trips stays at 2, the count of distinct distances rises to
2 and the total becomes 19. The SQL expressions for these quantities
are `COUNT(*)`, `COUNT(DISTINCT miles)` and `SUM(miles)` on B’s trip
rows. Counting distinct distances would discard information about how
often the vehicle was used.

<p class="l01-practice"><strong>Try P31.1</strong> · In <code>practice/lesson31.md</code>, filter trips by mileage.</p>

## Combine vehicle and trip records

Return to the two tables at the start of the chapter. The trip log
alone has no record of C. To report on **every vehicle**, start with
the complete `vehicles` table and look for matching trips. The first
query shows the matches. A second query will summarize them.

### Trace the rows of a left join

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

A gets two trips with mean
`(8 + 12) / 2 = 10` miles. B also gets two trips, with mean 9 miles.
C gets a count of zero and a `NULL` mean. Python’s SQLite cursor returns
that missing mean as `None`. Writing zero miles would imply that C
made a measurable trip.

### Put the filter where it preserves the fleet

A report for trips of at least 10 miles should still include B and C.
With `WHERE t.miles >= 10` **after** joining, B loses both rows and
C loses its only row. A missing distance cannot satisfy the comparison.
Adding `AND t.miles >= 10` to the `ON` condition instead limits the
eligible matches. The left join then supplies an unmatched row for
each vehicle with no qualifying trips.

:::{admonition} Browser experiment B · Filter before matching
:class: experiment

Use pandas to limit which trips can match a vehicle. Predict the counts
at 10 miles, then lower `cutoff` to 9. Trace B’s two equal readings.
:::

```{code-cell} python
import pandas as pd

fleet = pd.DataFrame({"vehicle_id": ["A", "B", "C"]})
log = pd.DataFrame({"vehicle_id": ["A", "B", "A", "B"],
                    "trip_id": [41, 42, 43, 44], "miles": [8, 9, 12, 9]})
cutoff = 10
eligible = log.loc[log["miles"] >= cutoff]
pairs = fleet.merge(eligible, on="vehicle_id", how="left")
report = pairs.groupby("vehicle_id").agg(
    trips=("trip_id", "count"), mean_miles=("miles", "mean")
)
print(report)
```

| Vehicle | Trips at 10 miles | Mean at 10 | Trips at 9 miles | Mean at 9 |
|---|---:|---:|---:|---:|
| A | 1 | 12 | 1 | 12 |
| B | 0 | Missing | 2 | 9 |
| C | 0 | Missing | 0 | Missing |

At 9 miles both of B’s trips qualify. A’s 8-mile trip still falls
below the cutoff. The missing means appear as `NaN` in this DataFrame.
Even at a cutoff of zero, C has no matching trip.

### Decide where to do the work

If the database holds a million trips for 80 vehicles, the grouped SQL
query can return 80 rows. Fetching every trip and grouping in pandas
would first move a million rows into Python. With `db` connected to
both tables and `query` set to the grouped SQL statement,
`pd.read_sql_query(query, db)` returns the summary as a DataFrame.
If the join includes `AND t.miles >= ?`, supply the cutoff with
`params=(cutoff,)`.

When the complete table already fits in a notebook, pandas makes it
easy to inspect intermediate rows and change the filter. For a large
database, filter, join and aggregate there first. Bring the small
summary into Python for plotting or modeling. Both approaches should
agree on the keys, qualifying rows and treatment of missing values.

[SQLite · SELECT and joins](https://www.sqlite.org/lang_select.html) ·
[SQLite · Aggregate functions](https://www.sqlite.org/lang_aggfunc.html) ·
[pandas · Reading a SQL query](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_query.html)

<p class="l01-practice"><strong>Try P31.2</strong> · In <code>practice/lesson31.md</code>, summarize trips for every vehicle.</p>

## Find similar patterns of vehicle use

`GROUP BY vehicle_id` uses a known key. Now suppose the dispatcher has
one summary per active vehicle and wants to distinguish patterns such as
frequent short trips and occasional long trips. The log has no column
naming those patterns. **Clustering** groups vehicles by similarity in
their measured features. This is an example of **unsupervised learning**.
There is no supplied answer label for each vehicle.

### Trace one step of K-means

K-means starts with `k` candidate centers, assigns each observation
to its nearest center and replaces each center with the mean of
its assigned observations. It repeats these steps until the centers
settle or a stopping limit is reached. A center is also called a
**centroid**. It need not describe an actual vehicle.

Consider four active vehicles with 2, 4, 8 and 10 trips in one week.
Start with two centers at 2 and 8 trips. The halfway point is 5.
Predict which counts go to each center before running the cell.

In `min(centers, key=lambda c: abs(n - c))`, the `lambda` defines a
small function. For the current count `n`, it takes one center `c`
and returns the distance to it. `min` compares the distances and
returns the **center** that produced the smallest one.

```{code-cell} python
from statistics import mean

counts = [2, 4, 8, 10]
centers = [2, 8]
for center in centers:
    members = [n for n in counts
               if min(centers, key=lambda c: abs(n - c)) == center]
    print(members, mean(members))
```

Expected output

```text
[2, 4] 3
[8, 10] 9
```

For a count of 4, the distances are `abs(4 - 2) = 2` and
`abs(4 - 8) = 4`. The closer center is 2.
The first new center is `(2 + 4) / 2 = 3`. The second moves to 9. The new midpoint is 6,
so the next assignment keeps the same members. Changing 4 to 7 in
the original list gives the first center just one member, 2. The
other center moves to `(7 + 8 + 10) / 3`, about 8.33.

### Compare two features on a common scale

With two features the squared distance to a center is the sum of
the squared differences in each feature. One feature can dominate
simply because its numerical spread is larger. **Standardization**
subtracts a column’s mean and divides by its standard deviation.
A difference of one standardized unit is one standard deviation
along that feature.

:::{admonition} Browser experiment C · Trace a vehicle to a center
:class: experiment

A vehicle made 3 trips averaging 15 miles. Compare it with two proposed
centers. First use the raw numbers. Then use fleet standard deviations
of 2 trips and 20 miles. The column means cancel when taking differences.
:::

Each row of `centers` holds a trip count and a mileage. NumPy uses
**broadcasting** to subtract each row from the same two values in
`vehicle`. The first row of differences is `[3 - 10, 15 - 5]`.
Division uses the same two spreads on every row.

The operator `**` raises a number to a power. On a NumPy array,
`differences ** 2` squares each entry separately. With the first
spread, `[-7, 10]` becomes `[49, 100]`. The call `sum(axis=1)` adds
across each row, giving the first center a score of 149.
`argmin()` returns the position of the lowest score.

```{code-cell} python
import numpy as np

vehicle = np.array([3, 15])
centers = np.array([[10, 5], [2, 40]])
for spread in ([1, 1], [2, 20]):
    differences = (vehicle - centers) / spread
    squared = (differences ** 2).sum(axis=1)
    print(squared.tolist(), int(squared.argmin()))
```

| Distance calculation | Center 0 · 10 trips, 5 miles | Center 1 · 2 trips, 40 miles | Closest |
|---|---:|---:|---|
| Raw squared distance | 149 | 626 | Center 0 |
| Scaled squared distance | 12.5 | 1.8125 | Center 1 |

In the raw units, a 25-mile gap adds `25 ** 2 = 625` to the distance
from center 1. In standardized units that gap contributes only
`(25 / 20) ** 2 = 1.5625`. The seven-trip gap from center 0 now
contributes `(7 / 2) ** 2 = 12.25` on its own. The closer center changes
even though the vehicle record stays fixed.

Replace `[2, 20]` with `[2, 4]`. The squared distances become 18.5
and 39.3125. In a fleet where four miles is a full standard deviation,
a 25-mile difference makes the second center much farther away.

### Interpret a fitted group in the original units

`StandardScaler().fit_transform(features)` learns the
column means and spreads, then returns the scaled rows. Use active
vehicles only. There is no observed mean trip distance for a vehicle
with zero trips. `KMeans(n_clusters=2, n_init=10, random_state=212)`
requests two groups, tries ten initial arrangements and uses a fixed
random seed. Its `fit_predict` method returns one label per input row.

Join the labels back to the **original** counts and distances by
vehicle ID. A group averaging 9 trips and 6 miles per trip has an
interpretation a dispatcher can use. The label `0` has no such
meaning. Two fits can exchange labels while keeping the same members.
When changing `k`, compare which vehicles stay together and describe
the new groups in trips and miles. More groups can split a useful
category into smaller pieces without improving a dispatch decision.

[scikit-learn · K-means](https://scikit-learn.org/stable/modules/clustering.html#k-means) ·
[scikit-learn · StandardScaler](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html)

<p class="l01-practice"><strong>Try P31.3</strong> · In <code>practice/lesson31.md</code>, compare two and three clusters on a second fleet.</p>

### Follow a vehicle through both analyses

A vehicle with no trips belongs in a report of the whole fleet. Its
trip count is zero. Its mean trip length is unknown. Replacing that
mean with zero before clustering would create a vehicle that appears
to make unusually short trips. Preserve the vehicle in the fleet
report and identify it as outside a comparison that requires observed
trip lengths. Reconcile the number of active and excluded vehicles
against the original fleet before interpreting the groups.

## Troubleshooting

| Symptom | Check | Repair |
|---|---|---|
| SQLite reports an incorrect number of bindings | Inspect the object passed after the query | Pass one parameter as `(value,)` |
| A vehicle with no trips has a count of 1 | Compare the joined row with its trip ID | Count the nonmissing trip IDs |
| Vehicles disappear at higher cutoffs | Look for a right-table condition in `WHERE` | Restrict eligible matches in `ON` when every vehicle must remain |
| A cluster appears to move after sorting | Compare vehicle IDs before and after assigning labels | Attach the original active vehicle IDs to the returned labels |

## Practice check and PEX3 checkpoint

**HW6 practice** · `python check.py --practice 31`

For the **PEX3 checkpoint**, switch to the PEX3 repository. Save
`analysis.ipynb` with your hand prediction and verification. Run
`python check.py --checkpoint` and check `hourly` and `rank_windows`
against your prediction. Push the working code and saved notebook.
Be prepared to trace one arrival and one departure to their local
support hours. Explain why adjacent candidates may count the same hour.
You can finish selecting shifts and building the dashboard afterward.

[Lesson 32](lesson32.ipynb) covers fitting curves and predicting which
vehicles will return with low charge. PEX3 is due before class at Lesson 33.
