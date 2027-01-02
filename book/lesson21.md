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

# Lesson 21 · Combining data

:::{admonition} Lesson objectives
:class: learning-objectives

1. Identify keys and relationships needed to combine multiple datasets.
2. Combine datasets using merge and join operations.
3. Predict the effect of common join types on the resulting rows.
4. Diagnose duplicate, missing, inconsistent, or incorrectly typed join keys.
5. Select and justify an appropriate data-combination strategy.
:::

(l21-start)=
## Vocabulary and pandas syntax

| Term | Meaning | Example |
|---|---|---|
| **Cardinality** | How many rows on each side can carry a given key | Three exam scores with student ID 17 match one roster row for student 17. That is a many-to-one relationship. |
| **Composite key** | Several fields that identify an item together | A weather station reports once a day. The station ID and date together identify one report, even when several stations report on the same date. |
| **Concatenation** | Placing tables one after another along an axis | Stack a table of three morning readings above a table of two afternoon readings to get five rows. |
| **Entity relationship diagram (ERD)** | A map of the types of records in a system and how they connect | A line from one class to many enrollments explains why class ID 17 can appear on 25 enrollment records. |
| **Foreign key** | One or more fields that refer to a unique key in another table | In a maintenance log, several repairs can list vehicle ID 42. That ID refers to the unique row for vehicle 42 in the fleet register. |
| **Join** | Combining rows according to a matching rule | A flight row gives the destination code `"DEN"`. A directory matches `"DEN"` to Denver. Joining on the code adds Denver to the flight row. |
| **Lookup table** | A table used to retrieve attributes by key | A table of unit codes maps `"kt"` to `"knots"`. A report can use it to print the full unit name. |
| **Primary key** | A key that identifies each row uniquely and has no missing values | In an airport directory, each airport has one row with a unique code. The code `"DEN"` identifies Denver’s row. |

### Keywords, functions and methods

| Expression | Example and effect |
|---|---|
| `pd.concat([a, b], ignore_index=True)` | With `import pandas as pd`, stack DataFrames `a` (two rows) and `b` (one row). Pandas aligns columns by name and assigns row labels 0, 1 and 2. |
| `orders.merge(prices, on="id")` | If `orders` has an `id` column with 4 and 7 and `prices` has an `id` column with just 4, `merge` matches the two columns. Its default **inner join** keeps only the order for 4 and adds its price. |
| `roster.set_index("id")` | If DataFrame `roster` has an `id` column containing 4 and 7, this returns a table with 4 and 7 as row labels. The original keeps its `id` column. |
| `orders.join(prices, on="id")` | If the `id` column in `orders` holds 4 and 7, `join` looks for each ID in the **index** of `prices`. Its default **left join** keeps both orders. If only label 4 exists, the price for 7 is missing. |
| `codes.isin(["A", "B"])` | For a Series `codes` containing `"B"` and `"C"`, this returns a Boolean Series with `True` and `False`. Only B is in the list. |
| `levels.map({"H": "High"})` | For a Series `levels` containing `"H"` and `"L"`, pandas returns `"High"` and a missing value. The dictionary has no entry for L. |
| `cities.str.strip()` | For a Series `cities` containing `" Denver "`, this returns a new Series with `"Denver"`. Internal spaces in `"New York"` survive. |
| `ids.duplicated(keep=False)` | For a Series `ids` containing 5, 8 and 5, the result flags both copies of 5 with `[True, False, True]`. |
| `ids.is_unique` | For a Series `ids` containing 5, 8 and 5, this attribute gives a single `False` because 5 repeats. Read it without parentheses. |

Compare {ref}`matching columns <reading-a-merge-call>` with
{ref}`looking up an index label <look-up-a-color-by-index>`. Deciding
which rows to keep is a separate choice from deciding where to find the keys.

## Choose a way to combine tables

Ask what each row in the next table contributes. A new rental adds
an observation. An inventory record tells us **which copy** a customer
borrowed and **where it belongs**. Those are different operations.

| What do you have? | What do you need? | Operation |
|---|---|---|
| January rentals and February rentals | A longer history | Stack rows with `pd.concat`. |
| Rentals and an inventory list | More facts about each rental | Match keys with `merge`. |

### Read an entity relationship diagram

A film rental store owns several copies of one movie. Customers can
rent the same copy repeatedly. If every transaction carried the movie
title, a spelling correction could require thousands of edits. Keeping
one **film** record lets the store correct the title in one place. Separate
**inventory** and **rental** records preserve which copy went out each time.

An **entity relationship diagram** (ERD) is a map of the records and
their connections. Read each box as a table. A **key** is a field or
combination of fields used to identify or match records. A table’s
**primary key** (PK) identifies one row. A **foreign key** (FK) refers to a row in another
table. The symbols 1 and ∞ mark the one and many ends of a relationship.
A film can have many copies. Each copy can have zero, one or many rentals.

<figure class="df-trace" id="rental-erd" aria-label="One film can have many copies. Each copy can have many rentals.">
<figcaption>One film → many physical copies → many rental transactions</figcaption>
<div class="df-line">
<div class="df-step"><strong>FILM · one title</strong>
<table aria-label="Film fields"><thead><tr><th scope="col">Key</th><th scope="col">Field</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">PK</th><td>film_id</td></tr><tr><td></td><td>title</td></tr><tr><td></td><td>rating</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">1 <span>→</span> ∞</span>
<div class="df-step"><strong>INVENTORY · one copy</strong>
<table aria-label="Inventory fields"><thead><tr><th scope="col">Key</th><th scope="col">Field</th></tr></thead>
<tbody><tr class="df-other"><th scope="row">PK</th><td>inventory_id</td></tr><tr class="df-match"><th scope="row">FK</th><td>film_id</td></tr><tr><td></td><td>store_id</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">1 <span>→</span> ∞</span>
<div class="df-step"><strong>RENTAL · one loan</strong>
<table aria-label="Rental fields"><thead><tr><th scope="col">Key</th><th scope="col">Field</th></tr></thead>
<tbody><tr><th scope="row">PK</th><td>rental_id</td></tr><tr class="df-other"><th scope="row">FK</th><td>inventory_id</td></tr><tr><td></td><td>return_date</td></tr></tbody></table></div>
</div>
<div class="df-lesson">Follow a rental back to its title. Find the copy by inventory_id. That copy supplies the film_id for the final lookup.</div>
</figure>

This simplified diagram follows the [MySQL Sakila sample database](https://dev.mysql.com/doc/sakila/en/sakila-structure.html).
The tables below use invented records. They represent extracts, so a
copy referenced in one file can be absent from another. The same
relationships will guide {ref}`SQL joins in Lesson 28 <l28-join>`.

| Film ID | Title | Inventory IDs for that film | Rental IDs in the history |
|---|---|---|---|
| 1 | Lunar Crossing | 11 and 12 | 401 and 402 for copy 11, 403 for copy 12 |
| 2 | Night Flight | 13 | 404 |
| 3 | Sea Ice | 14 | None |

Rental 402 and rental 403 refer to the same film. The store needs
the **copy ID** to tell which physical item should come back.

### Stack batches of the same kind of row

`pd.concat([first, second], ignore_index=True)` places the rows of
`second` below those of `first`. With the default `axis=0`, pandas
aligns columns by **name**, even when the second file reverses them.
`ignore_index=True` assigns fresh row labels. The rental IDs are
ordinary data and keep their values.

<figure id="df-concat" class="df-trace">
<figcaption>Follow rental 403 through the stack</figcaption>
<div class="df-line">
<div class="df-step"><strong>January</strong>
<table aria-label="January IDs"><thead><tr><th scope="col">Rental</th><th scope="col">Copy</th></tr></thead>
<tbody><tr><td>401</td><td>11</td></tr><tr><td>402</td><td>11</td></tr></tbody></table></div>
<span class="df-arrow" aria-hidden="true">+</span>
<div class="df-step"><strong>February</strong>
<table aria-label="February IDs"><thead><tr><th scope="col">Copy</th><th scope="col">Rental</th></tr></thead>
<tbody><tr class="df-match"><td>12</td><td>403</td></tr><tr><td>13</td><td>404</td></tr><tr><td>99</td><td>405</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">→</span>
<div class="df-step"><strong>Combined</strong>
<table aria-label="Stacked IDs"><thead><tr><th scope="col">Index</th><th scope="col">Rental</th><th scope="col">Copy</th></tr></thead>
<tbody><tr><th scope="row">0</th><td>401</td><td>11</td></tr><tr><th scope="row">1</th><td>402</td><td>11</td></tr><tr class="df-match"><th scope="row">2</th><td>403</td><td>12</td></tr><tr><th scope="row">3</th><td>404</td><td>13</td></tr><tr><th scope="row">4</th><td>405</td><td>99</td></tr></tbody></table></div>
</div>
<div class="df-lesson">Copy 12 stays with rental 403. Its new row label is 2.</div>
</figure>

The code uses the full column names from the diagram. IDs are text,
so an ID keeps its exact spelling. The return date travels with each row.

```{code-cell} python
import pandas as pd

# Each month starts its own row numbering at zero.
january = pd.DataFrame({
    "rental_id": ["401", "402"],
    "inventory_id": ["11", "11"],
    "return_date": ["Jan 4", "Jan 19"],
})
february = pd.DataFrame({
    "inventory_id": ["12", "13", "99"],
    "rental_id": ["403", "404", "405"],
    "return_date": ["Feb 7", "Feb 21", "Feb 25"],
})

# Stack the rows and check the identifiers separately.
rentals = pd.concat([january, february], ignore_index=True)
print(rentals)
print(rentals["rental_id"].is_unique)
```

Expected output

```text
  rental_id inventory_id return_date
0       401           11       Jan 4
1       402           11      Jan 19
2       403           12       Feb 7
3       404           13      Feb 21
4       405           99      Feb 25
True
```

| Change | Consequence |
|---|---|
| Omit `ignore_index=True` | The original row labels are `[0, 1, 0, 1, 2]`. The five rental IDs remain unique. |
| Stack `[january, february, february]` | Eight rows have eight new labels, but three rental IDs repeat. The final check gives `False`. |
| Change one file’s `inventory_id` to `Inventory_ID` | Pandas creates two columns, leaving gaps where a header is absent. |
| Use `axis=1` | Pandas places columns side by side and aligns rows by index. Label 0 pairs two unrelated transactions. |

[pandas · concat](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.concat.html)

(reading-a-merge-call)=
### Read the inputs and result of merge()

To attach a store to each rental, use the copy ID shared by the two
tables. A call to `merge` compares the key values and returns a new
DataFrame with one row for each matching pair. The join type determines
which unpaired rows also appear.

<div class="syntax-strip" role="group" aria-label="Match the rentals on the left to inventory on the right by copy ID, keeping every rental.">
<code><span class="syntax-iterate">rentals</span>.merge(<span class="syntax-select">inventory</span>, on=<span class="syntax-result">"inventory_id"</span>, how="left")</code>
<div class="syntax-key"><span class="syntax-iterate">left table</span><span class="syntax-select">right table</span><span class="syntax-result">shared key column</span></div>
</div>

The object before the dot is the **left** table. The table passed
as the first argument is the **right** table. Here the left join keeps
every rental. Reversing the call would keep every inventory item instead.

(l21-review-joins)=
## Predict the pairs before merging

### Plan a join from the report requirement

Suppose the store manager wants **one line per rental**, including
rentals whose store is unknown. What could invalidate this report?

| Decision | Choice | Evidence |
|---|---|---|
| What must survive? | Each rental | Every original `rental_id` appears once. |
| What identifies the same item in both files? | Physical copy | Each rental’s `inventory_id` can match at most one inventory record. |
| What happens to a missing match? | Preserve the rental | A left join keeps it with the store unknown. |

### Identify the key for each table

Read the extracts from the manager’s perspective. A customer can
borrow copy 11 and return it before another customer borrows it.
Repeating 11 in the rental history is expected. Two inventory entries
for copy 11 would make its location ambiguous.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Left · rentals
:class-card: comparison-card

| Rental | Copy | Returned |
|---|---|---|
| 401 | 11 | Jan 4 |
| 402 | 11 | Jan 19 |
| 403 | 12 | Feb 7 |
| 404 | 13 | Feb 21 |
| 405 | 99 | Feb 25 |
:::
:::{grid-item-card} Right · inventory
:class-card: comparison-card

| Copy | Film | Store |
|---|---|---|
| 11 | 1 | 1 |
| 12 | 1 | 2 |
| 13 | 2 | 1 |
| 14 | 3 | 2 |
:::
::::

In the left table `rental_id` is the primary key and `inventory_id`
is a foreign key. In the right table `inventory_id` is the primary
key. This **many-to-one** pattern describes the expected cardinality.
A DataFrame accepts both extracts without checking that relationship.

(l21-count-matched-pairs-and-unmatched-rows)=
### Count matched pairs and unmatched rows

For one key, multiply its number of left rows by its number of right
rows. Two rentals of copy 11 times one inventory record give two
pairs. A key present on only one side gives zero pairs.

| Copy | Left rows | Right rows | Pairs | What a left join keeps |
|---|---:|---:|---:|---|
| 11 | 2 | 1 | 2 | Rentals 401 and 402 |
| 12 | 1 | 1 | 1 | Rental 403 |
| 13 | 1 | 1 | 1 | Rental 404 |
| 14 | 0 | 1 | 0 | Nothing |
| 99 | 1 | 0 | 0 | Rental 405, without a store |

:::{admonition} Browser experiment A · Duplicate a lookup key
:class: experiment

Run the cell once. Change the last inventory ID from `"14"` to `"11"`
in the right table. Which rentals will appear twice?
:::

```{code-cell} python
import pandas as pd

# One row per rental, including two loans of copy 11.
rentals = pd.DataFrame({
    "rental_id": ["401", "402", "403", "404", "405"],
    "inventory_id": ["11", "11", "12", "13", "99"],
})

# Each copy should have one assigned store.
inventory = pd.DataFrame({
    "inventory_id": ["11", "12", "13", "14"],
    "store_id": ["1", "2", "1", "2"],
})

# Keep all rentals and inspect the ID of each result.
report = rentals.merge(inventory, on="inventory_id", how="left")
print(report)
print(len(report), report["rental_id"].is_unique)
```

Expected output

```text
  rental_id inventory_id store_id
0       401           11        1
1       402           11        1
2       403           12        2
3       404           13        1
4       405           99      NaN
5 True
```

Initially the left join has four pairs plus rental 405. Its `NaN`
marks a missing store because copy 99 has no entry. With the edited
ID, copy 11 has two store records. Rentals 401 and 402 each match
both records. The report has **seven rows for five rentals** and
the uniqueness check returns `False`.

In the travel desk data, `row_id` identifies one flight event,
`OtherAirportID` identifies the airport at the far end and `OtherAirport`
is its code, such as `"DEN"`.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P21.1</strong></a> · Draw all matches for one repeated airport ID, then count the matched pairs.</p>

### Ask pandas to check the relationship

Use `validate="many_to_one"` when the left key may repeat but the
right key must be unique. Pandas checks the right table before it
returns any results. Here a second entry for copy 11 would inflate
the rental count, so the program should stop.

The example catches `pd.errors.MergeError` so you can see the failed
check. Only that error triggers the message. Other errors still surface.

```{code-cell} python
import pandas as pd

rentals = pd.DataFrame({
    "rental_id": ["401", "402", "403"],
    "inventory_id": ["11", "11", "12"],
})
inventory = pd.DataFrame({
    "inventory_id": ["11", "12", "11"],
    "store_id": ["1", "2", "3"],
})

# Reject a lookup that could give one rental two stores.
try:
    report = rentals.merge(
        inventory, on="inventory_id", how="left", validate="many_to_one"
    )
    print(report["store_id"].tolist())
except pd.errors.MergeError:
    print("Check for repeated copy IDs in inventory.")
```

Expected output

```text
Check for repeated copy IDs in inventory.
```

Change the final inventory key to `"13"`. With one record per copy,
the result is `['1', '1', '2']`. The two loans of copy 11 are legal.
For a comparison of two unique lists, `validate="one_to_one"` checks
both sides. Reversing the many-to-one relationship calls for
`validate="one_to_many"`.

### Match differently named keys

If the rental file calls the copy ID `copy`, give pandas both names.
Use `left_on` and `right_on` in place of `on`. The result keeps both
columns so you can inspect the pairing.

```{code-cell} python
import pandas as pd

# The files use different names for the same identifier.
rentals = pd.DataFrame({
    "rental_id": ["402", "403"], "copy": ["11", "12"]
})
inventory = pd.DataFrame({
    "inventory_id": ["12", "11"], "store_id": ["2", "1"]
})

# Match by value even when the row orders differ.
result = rentals.merge(inventory, left_on="copy", right_on="inventory_id")
print(result)
```

Expected output

```text
  rental_id copy inventory_id store_id
0       402   11           11        1
1       403   12           12        2
```

Rental 402 matches the second inventory entry. Without an explicit
`how`, `merge` uses an inner join, keeping only matching pairs.
If you omit the key arguments too, pandas tries **all shared column
names**. An extra shared field such as a date could change the result.

[Learning Data Science 6.3 · Joins](https://learningds.org/ch/06/pandas_joining.html) ·
[pandas · DataFrame.merge](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.merge.html)

## Choose the records to keep

(l21-four-joins-on-the-same-inputs)=
### Four joins on the same inputs

Suppose you want to audit both extracts. Rental 405 refers to copy
99, which is absent from inventory. Copy 14 exists in inventory but
has no rentals in these two months. Pick `how` according to the
unmatched records the report should retain.

<figure class="df-trace" id="df-joins">
<figcaption>All four joins include the four matched pairs</figcaption>
<div class="df-step">
<table aria-label="Rows retained by each join">
<thead><tr><th scope="col">how</th><th scope="col">Rentals 401–404</th><th scope="col">Rental 405</th><th scope="col">Unused copy 14</th><th scope="col">Rows</th></tr></thead>
<tbody>
<tr><th scope="row">inner</th><td class="df-match">Keep</td><td>Omit</td><td>Omit</td><td>4</td></tr>
<tr><th scope="row">left</th><td class="df-match">Keep</td><td class="df-alert">Keep</td><td>Omit</td><td>5</td></tr>
<tr><th scope="row">right</th><td class="df-match">Keep</td><td>Omit</td><td class="df-alert">Keep</td><td>5</td></tr>
<tr><th scope="row">outer</th><td class="df-match">Keep</td><td class="df-alert">Keep</td><td class="df-alert">Keep</td><td>6</td></tr>
</tbody></table>
</div>
<div class="df-lesson">Left and right both give five rows. Only the left join preserves every rental.</div>
</figure>

The optional argument `indicator=True` adds a column named `_merge`.
Each label tells you where that row came from.

| Label | Which inputs supplied a row? | Example |
|---|---|---|
| `both` | A pair of records matched on the key. | Rental 401 and copy 11 |
| `left_only` | A rental has no inventory match. | Rental 405 |
| `right_only` | An inventory item has no rental match. | Copy 14 |

:::{admonition} Browser experiment B · Trace unmatched rows
:class: experiment

Run the outer join. Identify the missing information for copies 14
and 99. Which blanks remain if you change `"outer"` to `"left"`?
:::

```{code-cell} python
import pandas as pd

# Every source row has a value in every field.
rentals = pd.DataFrame({
    "rental_id": ["401", "402", "403", "404", "405"],
    "inventory_id": ["11", "11", "12", "13", "99"],
    "return_date": ["Jan 4", "Jan 19", "Feb 7", "Feb 21", "Feb 25"],
})
inventory = pd.DataFrame({
    "inventory_id": ["11", "12", "13", "14"],
    "film_id": ["1", "1", "2", "3"],
    "store_id": ["1", "2", "1", "2"],
})

# Preserve evidence from either extract.
audit = rentals.merge(
    inventory, on="inventory_id", how="outer", indicator=True
)
print(audit)
```

Expected output

```text
  rental_id inventory_id return_date film_id store_id      _merge
0       401           11       Jan 4       1        1        both
1       402           11      Jan 19       1        1        both
2       403           12       Feb 7       1        2        both
3       404           13      Feb 21       2        1        both
4       NaN           14         NaN       3        2  right_only
5       405           99      Feb 25     NaN      NaN   left_only
```

All the gaps came from the join. With `how="left"`, the row for
copy 14 disappears. Rental 405 still has missing film and store IDs.
An inner join would hide both gaps.

**Try a second change.** In the explorer, add an entry for copy 11 at store 3.
How many additional pairs will each join produce? The explorer uses
fixed extracts, independent of edits in Live Code. It groups rows by
rental for comparison. Follow the IDs if pandas displays a different order.

<figure id="rental-joins" class="df-trace" hidden>
<figcaption>Explore the rental and inventory extracts</figcaption>
<div class="rental-controls">
<label>Join type <select><option>inner</option><option>left</option><option>right</option><option selected>outer</option></select></label>
<label><input type="checkbox"> Add copy 11 at store 3</label>
<button type="button">Reset</button>
</div>
<div class="df-step"><table aria-label="Joined rows by rental, copy and store"><thead><tr><th scope="col">Rental</th><th scope="col">Copy</th><th scope="col">Store</th><th scope="col">_merge</th></tr></thead><tbody></tbody></table></div>
<div role="status" aria-live="polite"></div>
</figure>

Each of the two rentals of copy 11 gains one match. The inner, left,
right and outer counts increase to 6, 7, 7 and 8. A duplicate on one
side can affect many rows on the other.

### Distinguish a missing field from a missing record

Rental 403 has no return date. Copy 14 has no rental in this extract.
Both rows have a blank `return_date`. Do they require the same follow-up?

Use `.isna()` to flag missing dates, then
{ref}`.loc from Lesson 17 <l17-read-row-and-column-selectors-from-left-to-right>`
to select the flagged rows and the columns you need.

```{code-cell} python
import pandas as pd

# Rental 403 exists, but its return date is unknown.
rentals = pd.DataFrame({
    "rental_id": ["401", "402", "403", "404", "405"],
    "inventory_id": ["11", "11", "12", "13", "99"],
    "return_date": ["Jan 4", "Jan 19", None, "Feb 21", "Feb 25"],
})
inventory = pd.DataFrame({
    "inventory_id": ["11", "12", "13", "14"],
    "film_id": ["1", "1", "2", "3"],
    "store_id": ["1", "2", "1", "2"],
})

# Show who contributed to each row with a missing date.
audit = rentals.merge(
    inventory, on="inventory_id", how="outer", indicator=True
)
missing = audit["return_date"].isna()
columns = ["rental_id", "inventory_id", "return_date", "_merge"]
print(audit.loc[missing, columns])
```

Expected output

```text
  rental_id inventory_id return_date      _merge
2       403           12        None        both
4       NaN           14         NaN  right_only
```

- **Copy 12** matched rental 403. Is the loan still open, or did someone forget to record the return?
- **Copy 14** has no date to correct. Check how much history the extract covers before concluding nobody borrowed it.

#### Predict what a change to the inventory list will do

A left join keeps unmatched rentals. Compare `len(report)` with the number
of unmatched rentals. Summing the Boolean Series `report["_merge"] == "left_only"`
counts one for each true entry.

```{code-cell} python
import pandas as pd

# Keep these five rentals fixed while editing the inventory list.
rentals = pd.DataFrame({
    "rental_id": ["401", "402", "403", "404", "405"],
    "inventory_id": ["11", "11", "12", "13", "99"],
})

# Each pair gives a copy ID and its store ID.
entries = [("11", "1"), ("12", "2"), ("13", "1"), ("14", "2")]
inventory = pd.DataFrame(entries, columns=["inventory_id", "store_id"])

# Count the report rows and then the rentals with no partner.
report = rentals.merge(
    inventory, on="inventory_id", how="left", indicator=True
)
missing = report["_merge"] == "left_only"
print(len(report), missing.sum())
```

Expected output

```text
5 1
```

Labels A–D distinguish entries even when IDs repeat. Track copies 11 and 99
as each change builds on the last.

<div id="antenna-roster" class="predict-change" data-context="Inventory" role="group" aria-label="Predict the effect of changing a copy ID in the inventory list">
<div class="predict-source">
<strong data-question>Which count changes for rentals of copies 11, 11, 12, 13 and 99?</strong>
<table data-inputs aria-label="Inventory extracts">
<thead><tr><th scope="col">Entry</th><th scope="col">Copy</th><th scope="col">Store</th></tr></thead>
<tbody>
<tr><th scope="row">A</th><td>11</td><td>1</td></tr>
<tr><th scope="row">B</th><td>12</td><td>2</td></tr>
<tr><th scope="row">C</th><td>13</td><td>1</td></tr>
<tr><th scope="row">D</th><td>14</td><td>2</td></tr>
</tbody>
</table>
<table data-measures aria-label="Starting left join counts">
<thead><tr><th scope="col">Count</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>Report rows</code></th><td><code>len(report)</code></td><td>5</td></tr>
<tr><th scope="row"><code>Unmatched</code></th><td><code>missing.sum()</code></td><td>1</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="D" data-column="Copy" data-value="99" data-after="5 0">
<strong>Change entry D from copy 14 to 99.</strong>
<span>Rental 405 gains its first match. Unmatched rentals fall to 0. The left join already kept 405, so there are still 5 rows.</span>
</li>
<li data-add='["E","11","3"]' data-after="7 0">
<strong>Add entry E for copy 11 at store 3.</strong>
<span>Rentals 401 and 402 each match two entries. The two extra pairs raise the count to 7 rows. All rentals still have a partner.</span>
</li>
<li data-row="D" data-column="Copy" data-value="14" data-after="7 1">
<strong>Change D back to copy 14.</strong>
<span>Rental 405 loses its partner and stays in the left join. There is 1 unmatched rental and the report still contains 7 rows.</span>
</li>
<li data-row="E" data-column="Copy" data-value="15" data-after="5 1">
<strong>Change E from copy 11 to 15.</strong>
<span>Each loan of copy 11 loses one extra match. The count falls to 5 rows. Rental 405 still lacks a partner.</span>
</li>
</ol>
</div>
</div>

**Verify in code.** Replace `("14", "2")` with `("99", "2")`, then append
`("11", "3")`. The counts go from `5 1` to `5 0` to `7 0`. Which two rentals
now appear twice?

### Retrieve a field or ask about membership

A complete merge is useful when several columns matter. A simpler
question may need only one new value or a yes/no answer.

| Question about a copy | Tool | Result |
|---|---|---|
| Which fields belong to the matching record? | `merge` on columns or `join` against an index | A DataFrame |
| Does this copy occur anywhere in the list? | `Series.isin` | One Boolean per input row |
| What label corresponds to this code? | `Series.map` with a dictionary | One value per input row |

A directory can list airport ID `"11292"` but leave its code blank.
The ID still has a match. A missing code alone cannot prove a missing record.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P21.2</strong></a> · Find events with no directory entry. How can you distinguish an absent ID from a listed ID with a missing code?</p>

(look-up-a-color-by-index)=
### Match a column to an index with join()

`inventory.set_index("inventory_id")` makes the copy IDs row labels
in a new table. In `rentals.join(indexed, on="inventory_id")`,
`on` names a **left column**. Pandas looks up each value in the
**right index**. The default for `join` is a left join.

```{code-cell} python
import pandas as pd

rentals = pd.DataFrame({
    "rental_id": ["402", "403", "405"],
    "inventory_id": ["11", "12", "99"],
})
inventory = pd.DataFrame({
    "inventory_id": ["11", "12", "13"],
    "store_id": ["1", "2", "1"],
})

# Make each copy ID a row label in the inventory table.
indexed = inventory.set_index("inventory_id")
print(rentals.join(indexed, on="inventory_id"))

# Check membership without adding columns or creating extra pairs.
known = rentals["inventory_id"].isin(indexed.index)
print(known.tolist())
```

Expected output

```text
  rental_id inventory_id store_id
0       402           11        1
1       403           12        2
2       405           99      NaN
[True, True, False]
```

Rental 405 keeps its place and has a missing store. The final
`False` answers only whether copy 99 occurs in the index. If
copy 11 appeared twice, `isin` would still return one `True` for
rental 402 while `join` would return two rows for it.

[pandas · DataFrame.join](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.join.html)

### Look up one value in a dictionary

When one store code always means one location, a dictionary gives
a compact lookup. Recall {ref}`Lesson 4’s dictionary keys <l04-get>`
and {ref}`Lesson 20 on deriving labels <l20-map>`. A dictionary
keeps only one value for each key. Check an unfamiliar lookup
table for conflicting entries before converting it to a dictionary.

```{code-cell} python
import pandas as pd

# Keep each rental ID attached to its store.
stores = pd.Series(
    ["1", "2", "1", "9"], index=["401", "403", "404", "410"]
)
names = {"1": "East", "2": "West"}

# A code missing from the dictionary gives a missing label.
print(stores.map(names))
```

Expected output

```text
401    East
403    West
404    East
410     NaN
dtype: object
```

The output index still identifies the rental. Store 9 has no
name in this dictionary, so rental 410 receives `NaN`.

[pandas · Merging and joining tables](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/merging.html)

## Check the identity behind a key

### Make all parts of the key agree

For a stock count, the same movie can appear at several stores, and
each store can carry several movies. Suppose the company sets a target
number of copies for each **store and film together**. Either column
alone can repeat. The pair is the composite key for that target.

Pass a list of names to `on` to require agreement on every field.
The example compares an incomplete match with a complete one.

```{code-cell} python
import pandas as pd

# Store 1 carries two films. Two locations rent film 1.
stock = pd.DataFrame({
    "store_id": ["1", "1", "2"],
    "film_id": ["1", "2", "1"],
    "copies": [1, 1, 1],
})
targets = pd.DataFrame({
    "store_id": ["1", "1", "2"],
    "film_id": ["1", "2", "1"],
    "target": [3, 1, 2],
})

# Compare a match on film alone with one on both fields.
by_film = stock.merge(targets, on="film_id")
key = ["store_id", "film_id"]
by_store = stock.merge(targets, on=key, validate="one_to_one")
print(len(by_film))
print(by_store)
```

Expected output

```text
5
  store_id film_id  copies  target
0        1       1       1       3
1        1       2       1       1
2        2       1       1       2
```

Film 1 appears twice in each table. Matching on film alone produces
four pairs for that film and one for film 2. Store 1 would see
both targets for film 1. Matching on the pair gives that store only
its own target of three copies.

### Check how each file stores a key

Suppose the store assigns shelf codes. One export stores `"07"`
as text and another stores `7` as a number. Check the column types
with `.dtypes` and inspect the original values before guessing
which representation to use.

| Keys | Possible consequence |
|---|---|
| Text `"07"` and integer `7` | A merge can reject incompatible types. |
| Convert `7` to text | `"7"` still differs from `"07"`. |
| Convert both to numbers | Both become `7`. Distinct shelf codes could collapse into one. |

If shelf `07` is different from shelf `7`, the numeric import has
already lost information. Read the original file again with
`dtype={"code": "string"}` in `pd.read_csv` when the column is named
`code`. The `dtype` argument preserves the text during import.

### Inspect a match on missing keys

An unidentified copy on a rental cannot tell us which store supplied
it. Yet pandas can pair two missing keys. Here a damaged export lost
one identifier on each side. `.notna()` marks known IDs. The loop
runs the merge twice. It prints row 2 (the third rental) each time.

```{code-cell} python
import pandas as pd

rentals = pd.DataFrame({
    "rental_id": ["401", "402", "403"],
    "inventory_id": ["11", "11", None],
})
inventory = pd.DataFrame({
    "inventory_id": ["11", None, "14"],
    "store_id": ["1", "2", "2"],
})

# Compare the matches before and after excluding unknown lookup keys.
known = inventory["inventory_id"].notna()
for lookup in [inventory, inventory.loc[known]]:
    audit = rentals.merge(
        lookup, on="inventory_id", how="left", indicator=True
    )
    columns = ["rental_id", "store_id", "_merge"]
    print(audit.loc[2, columns].tolist())
```

Expected output

```text
['403', '2', 'both']
['403', nan, 'left_only']
```

The first merge gives rental 403 a
store solely because two IDs are missing. In the second merge
the lookup contains only known IDs, so rental 403 survives with
its store unknown. Keep the excluded inventory record for investigation.
The word `both` describes the match pandas made. It cannot certify
that two unknown keys represent the same object.

(l21-check-uniqueness-after-cleaning)=
### Check uniqueness after cleaning

A store labels its shelves with a single letter. The store number
and shelf code together should identify one shelf. The same shelf
code can recur at a different store. How many records describe
shelf K at store 1?

The `.str` accessor on a Series gives access to string methods on a column.
`.str.strip()` removes outer spaces from each entry and `.str.upper()`
converts letters to uppercase. Follow the store’s naming rules
before changing either spaces or case. If case distinguishes two
shelves, uppercasing their labels merges their identities.

`duplicated(subset=key, keep=False)` flags **all** rows that share
the chosen key. `set_index(key)` creates row labels from those fields
so `index.is_unique` can check the whole table at once.

:::{admonition} Browser experiment C · Normalize, then audit
:class: experiment

Predict the flags with and without trimming. Then test whether
a different store can use the same shelf code.
:::

```{code-cell} python
import pandas as pd

# The source treats outer spaces as insignificant.
shelves = pd.DataFrame({
    "store": ["1", "1", "2"],
    "code": [" K", "K ", "K"],
    "capacity": [16, 18, 12],
})

# Check the IDs as the merge will see them.
shelves["code"] = shelves["code"].str.strip()
key = ["store", "code"]
repeats = shelves.duplicated(subset=key, keep=False)

# Inspect every conflicting record, then check the index.
print(repeats.tolist())
print(shelves.loc[repeats])
print(shelves.set_index(key).index.is_unique)
```

Expected output

```text
[True, True, False]
  store code  capacity
0     1    K        16
1     1    K        18
False
```

The two entries for shelf K at store 1 disagree on capacity.
`shelves.drop_duplicates(subset=key, keep="first")` would keep 16
and discard 18. The order in the file gives no evidence that
16 is correct. Check the source before deciding which value to use.

| Input change | Repeated pairs by row | `index.is_unique` |
|---|---|---|
| Skip the trimming line | `[False, False, False]` | True |
| Trim codes with the original stores | `[True, True, False]` | False |
| Trim and change the second store to `"3"` | `[False, False, False]` | True |

[pandas · Working with text data](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/text.html)
· [pandas · Detecting duplicate rows](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.duplicated.html)

(keep-two-measurements-with-the-same-name)=
### Label overlapping columns with suffixes

Two snapshots of the film catalog both have a `rate` column,
measured in dollars per rental. Supply two endings with `suffixes`
to identify the source of each rate. Pandas adds the first ending
to the left column name and the second to the right column name.

```{code-cell} python
import pandas as pd

# Film IDs stay fixed even when the rates change.
old = pd.DataFrame({"film_id": ["1", "2"], "rate": [3, 5]})
new = pd.DataFrame({"film_id": ["2", "1"], "rate": [4, 3]})

# Match the catalogs before computing the price changes.
rates = old.merge(new, on="film_id", suffixes=("_old", "_new"))
rates["change"] = rates["rate_new"] - rates["rate_old"]
print(rates)
```

Expected output

```text
  film_id  rate_old  rate_new  change
0       1         3         3       0
1       2         5         4      -1
```

Film 2 costs one dollar less per rental. If a film disappears from
the new catalog, the default inner join omits it. An outer join
with an indicator can distinguish a removed film from a price change.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P21.3</strong></a> · Compare two airport directories with unique IDs and complete codes. Which codes changed? Explain why one other change is excluded.</p>

### Check coverage separately from uniqueness

Return to the rental report. To find exactly one store per rental, ask two questions.

| Check | What it proves | What it can miss |
|---|---|---|
| `validate="many_to_one"` | Each key appears at most once in the right table. | Copy 99 can still be absent. |
| Left join with `indicator=True` and no `left_only` rows | Every rental has a partner. | Copy 11 could still have two partners. |

Use both checks when the report needs exactly one match.
Read the [pandas merge contract](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.merge.html)
for the other relationship checks.

(which-airport-supplies-the-state)=
## Choose the lookup key for each row

The Colorado Springs (COS) desk counts trips involving Texas. Looking up COS
always gives Colorado. Looking up the destination misses inbound trips.
Which airport should you look up for each direction?

| Local airport | Direction | Route | Airport to look up |
|---|---|---|---|
| COS | Departure | COS → Dallas | Dallas |
| COS | Arrival | Dallas → COS | Dallas |

As with rentals and inventory, expect a **many-to-one** relationship.
Keep every event, even when the directory lacks its airport.

| Field | Question | What can repeat? |
| --- | --- | --- |
| `row_id` | Which event am I tracking? | Each arrival or departure needs its own ID. |
| `OtherAirportID` | Which airport is at the far end? | Ten events may share an airport ID. Repeating it in the directory makes the label ambiguous. |

<figure class="lesson-flow">
<figcaption>Follow a Dallas arrival at COS</figcaption>
<ol>
<li><strong>Event</strong><span>The far end is the origin, Dallas.</span></li>
<li><strong>Lookup</strong><span>The directory supplies Texas.</span></li>
<li><strong>Hourly report</strong><span>This event can now count toward Texas trips.</span></li>
</ol>
</figure>

**Why look up the state before {ref}`grouping by hour <l20-review-aggregation>`?**
Two flights in one hour can serve different states. An hourly total loses that distinction.

### Count matches before combining tables

Here `key` identifies the other airport. The directory lists two states for
key `"1"` and none for `"9"`. A left merge produces one row per match and
keeps unmatched events. Predict the event IDs in order.

```{code-cell} python
import pandas as pd

# Keep event IDs so repeated matches are visible.
board = pd.DataFrame({
    "event": ["A", "B", "C"],
    "key": ["1", "1", "9"],
})

# One lookup key appears with two different states.
lookup = pd.DataFrame({
    "key": ["1", "1"],
    "state": ["TX", "CO"],
})

# Retain every event and record how each row matched.
joined = board.merge(lookup, how="left", on="key", indicator=True)

# Check both event identity and the source of each row.
print(joined["event"].tolist())
print(joined["_merge"].tolist())
```

Expected output

```text
['A', 'A', 'B', 'B', 'C']
['both', 'both', 'both', 'both', 'left_only']
```

**Change only the lookup keys** from `["1", "1"]` to `["1", "2"]`.
Predict the new length before rerunning.

| Key list | Matched pairs (`both`) | Unmatched (`left_only`) | Output IDs |
| --- | --- | --- | --- |
| `["1", "1"]` | A twice, B twice | C | A, A, B, B, C |
| `["1", "2"]` | A once, B once | C | A, B, C |

With the corrected keys, A and B match Texas. C stays unmatched.
That gives **two matches and three rows**. No event uses Colorado.

(a-blank-state-can-mean-two-things)=
### Distinguish missing attributes from unmatched keys

For the same three events, use the corrected lookup keys `["1", "2"]`
and change the states to `[None, "CO"]`. Inspect the result with
`print(joined)`. All three state entries now look
missing. Which airport ID needs a new directory entry?

| Event | Lookup key | `_merge` | What needs attention |
|---|---|---|---|
| A | `"1"` | `both` | The existing entry lacks its state. |
| B | `"1"` | `both` | The same entry affects a second event. |
| C | `"9"` | `left_only` | No directory entry has key `"9"`. |

A blank state alone cannot tell you which repair to make. Confirming
`"TX"` for key `"1"` fixes A and B. Only C needs a new entry.

### Decide when to stop

In this new example, predict which event IDs survive an inner join.
Would checking the row count catch a mistake?

<figure class="lesson-flow">
<figcaption>Can three input rows and three output rows hide an error?</figcaption>
<ol>
<li><strong>Board keys</strong><span>A → 1, B → 2, C → 9. These keys are strings.</span></li>
<li><strong>Directory matches</strong><span>Two for 1, one for 2, none for 9.</span></li>
<li><strong>Inner join</strong><span>A, A, B. The extra A hides the missing C.</span></li>
</ol>
</figure>

Compare event IDs before reporting totals. Stop if any event repeats or disappears.

Return to the original board with keys `"1"` and `"9"`. Start with one
directory entry for each. When the directory changes, compare IDs first,
then compare labels for IDs present in both versions.

| Change in the directory | Effect on a board using keys 1 and 9 |
|---|---|
| The label for 1 changes | Each event using 1 receives the new label. |
| The entry for 9 disappears | Events using 9 lose their match. |
| A new key 8 appears | No event currently uses 8, so the board is unchanged. |

Even a duplicate of the unused key `"8"` fails `validate="many_to_one"`.
The check covers the entire directory. A future event could use that key.

**Which gaps deserve attention first?** A blank label on six events
might require just one directory correction. Count affected events by ID
before applying a minimum count. A cutoff of two keeps an ID with exactly
two events. Use {ref}`Lesson 20’s multi-column sort <sort-a-summary-and-resolve-ties>`
when a tie needs a predictable order.

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| More rows than expected | A key matches several rows in the other table. | Count each side’s rows for one repeated key. Compare the number of pairs with the intended relationship. |
| Too few matches | The tables store the key differently or the merge used an extra shared column. | Check `on=` and both key types. Use `repr` on a missed key to expose spaces. |
| A field is missing after a left join | The key has no partner or the matching record lacks that field. | Merge with `indicator=True`. Compare `left_only` with `both` for the affected rows. |
| Distinct keys disappear after cleaning | Trimming spaces made two codes identical. | Compare the original spellings for each repeated cleaned key. |
| Unexpected row order | The join type or a sort changed the sequence. | Keep the original row IDs. Compare their order before and after the merge. |

(l21-checkpoint)=
(pex2-checkpoint-at-the-start-of-class)=
## Practice and preparation

**PEX2 checkpoint · Ungraded.** At the start of Lesson 21, show Tasks 1–2 and both tests in your PEX2 repository. Run the checks and explain how you find a crew and distinguish an overlap from an exact handoff.

**Ungraded practice.** In HW5, follow `practice/lesson21.md` and edit `practice/lesson21.ipynb`.

**PEX2 · Task 3B.** Predict which flights get support under each policy. Record both predictions in `DESIGN.md` before implementing `by_finish`. Aim to finish Task 3 by Lesson 22.

(hw5-after-the-checkpoint)=
(hw5-after-practice)=
(before-the-next-lesson)=
## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW5 | Follow `lesson21.md` and complete `lesson21.py`. | Due before class at Lesson 23 |
| PEX2 | Submit the completed exercise in its own repository. | Due before class at Lesson 23 |

(l21-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-21">
<summary><strong>Which calibration was in effect?</strong><span>Optional · Ungraded · 4 min</span></summary>

A satellite ground station checks its antenna three times. Each check
produces a new **calibration**, a setting that corrects its measurements.
A satellite passes into range at minute 7. Which setting was available
when this contact began? The check at minute 8 is closer than the one at
minute 2, yet its setting had not been issued.

| Minutes since the shift began | 2 | 8 | 18 |
|---|---:|---:|---:|
| Calibration issued | A | B | C |

An exact join would miss minute 7. A **backward time join** looks for
the latest check **at or before** the contact. A **tolerance** sets
the maximum age you will accept. Here a setting exactly five minutes
old still counts.

**Move the contact** from 7 to 8. Then leave it at 8 and reduce the
maximum age to zero. Which setting still qualifies? The blue point
marks the contact. A filled circle on the lower line marks a match.
The time window extends **back** from the contact.

<div class="algorithm-trace" data-trace="calibration" role="group" aria-label="Match a contact to an earlier antenna calibration">
<p>At minute 7, A is five minutes old. B is still in the future. At minute 8, B is exactly on time and works even with a maximum age of zero.</p>
</div>

**Match a time to the latest available record.** `pd.merge_asof`
adds information from at most one qualifying check to each contact. The `on` column
supplies the two times to compare. Both tables must be sorted by
`minute` from earliest to latest, as they are here. With
`direction="backward"`, pandas starts at the contact time and looks
back for the latest check. With `tolerance=5`, a check more than five
minutes old is too old to use.

```{code-cell} python
import pandas as pd

# List contact times and calibration times in ascending order.
contacts = pd.DataFrame({"minute": [7, 8, 24]})

checks = pd.DataFrame({
    "minute": [2, 8, 18],
    "setting": ["A", "B", "C"],
})

# A later calibration cannot apply to an earlier contact.
matched = pd.merge_asof(
    contacts, checks,
    on="minute",
    direction="backward",
    tolerance=5,
)

# Label any gaps where no calibration met the time rule.
print(matched["setting"].fillna("no match").tolist())
```

Expected output

```text
['A', 'B', 'no match']
```

At minute 7 the latest available check was A at minute 2. Its age
is exactly five minutes, so it qualifies. At minute 8 the station
can use B immediately. At minute 24, C is six minutes old. The row
stays in the result with a missing setting, which `fillna` displays
as `"no match"`.

**Try it.** Change `tolerance` to `0` in the cell. Predict all three
results, then check each minute in the diagram.

<details class="beyond-answer">
<summary>Check your prediction</summary>

`['no match', 'B', 'no match']`. Only minute 8 coincides with a check.
A zero tolerance requires an exact time match. With a tolerance of 6,
the last contact would receive C.

</details>

[pandas · merge_asof](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.merge_asof.html)

</details>
