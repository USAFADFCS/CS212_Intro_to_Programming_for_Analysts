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

**PEX2 checkpoint today.** Open `practice/lesson21.md` and
`practice/lesson21.ipynb` in **HW5**. Select the same Python kernel
as in Lesson 20 using {ref}`notebook setup <local-kernel-setup>`.
Keep each input table visible in a separate cell. The chapter's
{ref}`Live Code <browser-live>` examples create their own inputs.

## Vocabulary and pandas syntax

| Term | Meaning | Example |
|---|---|---|
| **Key** | A field or combination of fields used to identify a record or a match | A tape code links a recording to its catalog entry. |
| **Composite key** | Several fields that work together to identify an item | Tape K in 2025 and tape K in 2021 are separate items. |
| **Lookup table** | A table used to retrieve attributes by key | A catalog gives a language for each tape. |
| **Cardinality** | How many rows on each side can carry a given key | Many clips can share one tape. |
| **Join** | A combination of rows according to a matching rule | Attach a tape's language to each clip on it. |
| **Unmatched row** | A row with no partner on the other side | A clip from a tape missing from the catalog |
| **Provenance** | Information about where a result came from | A match indicator tells which input tables supplied a row. |

### Reading a merge call

<div class="syntax-strip" role="group" aria-label="Use clips on the left and catalog on the right. Match by tape and keep every left row.">
<code><span class="syntax-iterate">clips</span>.merge(<span class="syntax-select">catalog</span>, on=<span class="syntax-result">"tape"</span>, how="left")</code>
<div class="syntax-key"><span class="syntax-iterate">left table</span><span class="syntax-select">right table</span><span class="syntax-result">matching column</span></div>
</div>

Read the call from left to right. `clips` is the **left** table because
it appears before `.merge`. The first argument, `catalog`, is the
**right** table. These names depend only on the order of the tables
in the call.

| Argument | Decision it controls |
|---|---|
| `on="tape"` | Match rows on the named column in both tables. |
| `left_on="ref", right_on="sku"` | Match keys stored under different names. |
| `how="left"` | Keep unmatched rows from the left in addition to all matched pairs. |
| `validate="many_to_one"` | Require unique keys in the right table. |
| `indicator=True` | Add a `_merge` column recording the origins of each result. |
| `suffixes=("_in", "_out")` | Distinguish overlapping data column names. |

If you omit the keys, a column-based merge can silently use **every**
shared column name as a key. If a new `date` column appears in both
exports, the program might suddenly require both tape and date to
agree. Naming the intended key documents the relationship.

(l21-review-joins)=
## Predict the pairs before merging

### Identify the key for each table

An archive has three recordings. Each clip number identifies one
recording. Each tape code identifies one catalog entry, but multiple
clips can share a tape. The tape code is the link between the tables.
Follow clip 42 through that link.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Recordings · one row per clip
:class-card: comparison-card

| Clip | Tape |
|---|---|
| 41 | K |
| 42 | K |
| 43 | J |

Two recordings share tape K.
:::
:::{grid-item-card} Catalog · one row per tape
:class-card: comparison-card

| Tape | Language |
|---|---|
| K | Thai |
| R | Czech |

No entry describes tape J.
:::
::::

Clip 42 points to tape K, which gives Thai. Reading across by **position**
would pair the second recording with the second catalog entry and assign
Czech. Reordering either file would change such a result.

### Count matched pairs and unmatched rows

Each matching pair produces one output row. If a key appears twice
on the left and three times on the right, the join produces 2 × 3 = 6
rows for that key. If a key occurs on only one side, `how` determines
whether the join keeps those unmatched rows.

:::{admonition} Browser experiment A · Change the relationship
:class: experiment

Predict the number of rows in `clips` and `linked`. Change tape R
to K in the catalog. Before rerunning the left join, count the rows
for clip 41 and then the rows in the whole result.
:::

```{code-cell} python
import pandas as pd

clips = pd.DataFrame({"clip": [41, 42, 43], "tape": ["K", "K", "J"]})
catalog = pd.DataFrame({"tape": ["K", "R"], "language": ["Thai", "Czech"]})
linked = clips.merge(catalog, on="tape", how="left")
print(linked)
print(len(clips), len(linked))
```

| Key | Original match count | After replacing R with K |
|---|---:|---:|
| K | 2 clips × 1 catalog row = 2 | 2 clips × 2 catalog rows = 4 |
| J | 1 unmatched left row retained | 1 unmatched left row retained |
| R | 0 clips | No entry |
| **Left join result** | **3 rows** | **5 rows** |

Originally, each clip contributes one row. After the edit, clip 41
matches both language records for K, and clip 42 does too. The four
pairs plus the unmatched clip 43 give five rows. The archive still
has three recordings. Summing clip lengths from the joined table
would count both K clips twice.

### Ask pandas to check the relationship

Keep the repeated K in the catalog and replace the merge on line 5
with this call.

```python
linked = clips.merge(
    catalog, on="tape", how="left", validate="many_to_one"
)
```

The duplicate lookup key raises `pd.errors.MergeError`. Restore R
and run it again. The merge now succeeds, although clip 43 still lacks
a partner. Validation checks that a clip can match **at most one**
catalog entry. Use the match indicator below to check that every
clip actually **has** a catalog entry.

| Expected relationship | Left keys may repeat | Right keys may repeat |
|---|---|---|
| `"one_to_one"` | No | No |
| `"one_to_many"` | No | Yes |
| `"many_to_one"` | Yes | No |
| `"many_to_many"` | Yes | Yes |

The last option leaves both sides unchecked. Use it only when every
pair of rows with the same key represents a meaningful result.

### Match differently named keys

A purchase export stores a reference under `ref`. The product table
calls the same identifier `sku`. Predict which orders the default
join keeps and which columns appear in each result row.

```{code-cell} python
import pandas as pd

orders = pd.DataFrame({"ref": ["AX", "DP"]})
labels = pd.DataFrame({"sku": ["DP"], "unit": ["box"]})
print(orders.merge(labels, left_on="ref", right_on="sku").to_dict("records"))
```

Expected output

```text
[{'ref': 'DP', 'sku': 'DP', 'unit': 'box'}]
```

The default `merge` is an **inner join**. Only DP has a match. Each
result row becomes one dictionary under `.to_dict("records")`.
Because the two key columns have different names, both survive.

Add `how="left"` to `merge(...)` on line 5. AX now appears with its
original `ref` and missing values for `sku` and `unit`. Keep `ref` in a
report of unmatched orders. A buyer can use AX to investigate the
missing product entry.

[Learning Data Science §6.3 · Joins](https://learningds.org/ch/06/pandas_joining.html) ·
[pandas · DataFrame.merge](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.merge.html)

<p class="l01-practice"><strong>Try P21.1</strong> in <code>practice/lesson21.md</code> to locate plantings with known plots and explain why an area can appear twice.</p>

## Choose the records to keep

### Four joins on the same inputs

Return to the original clips and catalog, with K and R in the catalog.
First identify the rows the report must account for, then choose `how`.

| Join | Records to include | K · matches | J · clips only | R · catalog only | Rows |
|---|---|---:|---:|---:|---:|
| `inner` | Clips with a catalog match | 2 | 0 | 0 | 2 |
| `left` | Every clip, with catalog details when available | 2 | 1 | 0 | 3 |
| `right` | Every catalog tape, with its clips when available | 2 | 0 | 1 | 3 |
| `outer` | All clips and all catalog tapes | 2 | 1 | 1 | 4 |

Both a left join and a right join give three rows here. The left join
keeps clip 43 from J. The right join drops that clip and adds an unused
catalog entry for R. A length check alone would miss the substitution.

### Distinguish a missing field from a missing record

Now suppose the catalog has a row for K but its language is unknown.
Filtering for a missing language will collect both K and J. The two
cases call for different repairs.

:::{admonition} Browser experiment B · Look for a partner
:class: experiment

Use `_merge` to find the tape with a recording and no catalog record.
Change `"outer"` to `"inner"` and predict which tapes remain in
`audit` and in the final list.
:::

```{code-cell} python
import pandas as pd

a = pd.DataFrame({"tape": ["K", "K", "J"]})
b = pd.DataFrame({"tape": ["K", "R"], "language": [None, "Czech"]})
audit = a.merge(b, on="tape", how="outer", indicator=True)
print(audit)
print(audit.loc[audit["_merge"] == "left_only", "tape"].tolist())
```

| Tape | `_merge` | Meaning | Action |
|---|---|---|---|
| K, twice | `both` | Matching record with a missing field | Research the tape's language. |
| J | `left_only` | Clip without a catalog entry | Look for an entry under another spelling. |
| R | `right_only` | Entry without a clip | Verify whether its recordings have been digitized. |

The outer join exposes J as the only tape with `left_only` in
`_merge`, so line 7 prints `['J']`. An inner join discards unmatched
rows before that filter runs. Only K remains and the filter returns
`[]`. J still needs investigation. Audit a left or outer join when you
need to identify missing catalog entries.

If the report needs a common display label for unknown languages,
`audit["language"].fillna("Unknown")` returns a Series with those
gaps filled. Keep `_merge` until you finish diagnosing their causes.

### Retrieve a field or ask about membership

Use `join` to look up a field by another table's index. Use `isin`
to check membership without copying fields. Compare the results using
the frames `a` and `b` from the experiment.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Attach fields
:class-card: comparison-card

```python
keyed = b.set_index("tape")
linked = a.join(keyed, on="tape")
print(linked.columns.tolist())
# ['tape', 'language']
```

`join` uses the right table's index and defaults to a left join.
:::
:::{grid-item-card} Ask if each key exists
:class-card: comparison-card

```python
known = a["tape"].isin(b["tape"])
print(known.tolist())
# [True, True, False]
```

This mask has exactly one flag per clip, even if the catalog repeats a key.
:::
::::

### Look up a color by index

An inventory codes each color with a letter. Trace the second row of
`codes` to its matching index label in `names`.

```{code-cell} python
import pandas as pd

codes = pd.DataFrame({"letter": ["V", "F", "V"]})
names = pd.Series(["violet", "fawn"], index=["V", "F"], name="color")
print(codes.join(names, on="letter")["color"].tolist())
```

Expected output

```text
['violet', 'fawn', 'violet']
```

The second row of `codes` contains F. On line 4, F is the index label
for `"fawn"`. The Series name `"color"` becomes the new column name.
The two V rows both receive `"violet"`.

Append `"X"` to the list of letters in `codes`. The default left join
keeps all four rows and shows a missing color for X, which makes the
gap easy to spot. With `how="inner"`, only the three rows with known
colors remain.

[pandas · Merging and joining tables](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/merging.html)

<p class="l01-practice"><strong>Try P21.2</strong> in <code>practice/lesson21.md</code> to find unused plots and decide which table must retain unmatched rows.</p>

## Check the identity behind a key

### Make all parts of the key agree

Suppose the archive reuses tape codes each year. In the next comparison,
each table has a `year` column and one K row from 2021 and one from 2025.
Matching on tape alone creates four pairs. Requiring the year to match
too leaves just the two pairs that describe the same tape.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} A partial key
:class-card: comparison-card

```python
clips.merge(catalog, on="tape")
```

A K clip from 2021 can match K from 2025.
:::
:::{grid-item-card} A composite key
:class-card: comparison-card

```python
key = ["year", "tape"]
clips.merge(catalog, on=key)
```

Both tables need both fields. Every field in the pair must agree.
:::
::::

Inspect `.dtypes` and sample values on both sides before matching.
The string `"07"` may represent a distinct code from `"7"`. Parsing
both as numbers destroys that distinction. Check whether case and
spaces matter before normalizing text.

A missing key on each side can form a match in pandas. When unknown
identifiers cannot establish identity, set those rows aside for
investigation before joining the rest.

### Check uniqueness after cleaning

:::{admonition} Browser experiment C · Normalize, then audit
:class: experiment

Compare the duplicate flags with and without the call to `str.strip()`.
Restore the call and change the second year to 2024. Predict which
rows still share a key.
:::

```{code-cell} python
import pandas as pd

tapes = pd.DataFrame({"year": [2025, 2025, 2023], "code": [" K", "K ", "K"]})
tapes["code"] = tapes["code"].str.strip()
key = ["year", "code"]
print(tapes.duplicated(subset=key, keep=False).tolist())
print(tapes.set_index(key).index.is_unique)
```

Line 4 removes surrounding whitespace. Line 6 uses `keep=False` to
mark **every row** belonging to a repeated pair. Line 7 asks whether
the resulting two-part index is unique.

| Input | Repeated pairs by row | `index.is_unique` |
|---|---|---|
| Skip trimming | `[False, False, False]` | True |
| Trim codes, keep both 2025 rows | `[True, True, False]` | False |
| Trim codes, use three different years | `[False, False, False]` | True |

Trimming turns both 2025 codes into `"K"`, leaving two distinct keys
among three rows. Changing the second year to 2024 gives three distinct
keys even though all three codes are the same.

Inspect the marked records before deleting any. The export could
contain a transmission error, two conflicting descriptions or two
legitimate records requiring a third key field.

### Keep two measurements with the same name

A device records depth at entry and exit. Both tables have `id` and
`depth`. Use the device ID to identify the pair. Predict how pandas
will label the two measurements in the merged table.

```{code-cell} python
import pandas as pd

first = pd.DataFrame({"id": [8], "depth": [11]})
last = pd.DataFrame({"id": [8], "depth": [14]})
print(first.merge(last, on="id", suffixes=("_in", "_out")).columns.tolist())
```

Expected output

```text
['id', 'depth_in', 'depth_out']
```

The matching `id` appears once. The first suffix, `"_in"`, identifies
the left table's reading of 11. The second, `"_out"`, identifies the
right table's reading of 14. The change in depth is 14 − 11 = 3.

To see what happens if you omit the key, try `print(first.merge(last))`.
Pandas then matches on both shared column names. Device 8 has different
depths, so the result is empty. In a larger table, only unchanged
measurements would match. That would hide every change in depth.

<p class="l01-practice"><strong>Try P21.3</strong> in <code>practice/lesson21.md</code> to identify repeated lookup codes that could multiply planting rows.</p>

## Troubleshooting

| Symptom | Inspect | Next step |
|---|---|---|
| More rows than expected | Repeated keys in each input | Count the pairs for one key and validate the intended relationship. |
| Too few matches | Key fields, dtypes and raw text | Specify the key explicitly. Use `repr` to expose trailing spaces. |
| Missing information after a merge | `_merge` from an outer audit | Distinguish an unmatched row from a matched row with a missing attribute. |
| Valid keys vanish after cleaning | The mapping from original to standardized values | Check for collisions in the new key. |
| Unexpected row order | The join type and original identifiers | Retain a stable row ID or original position before combining tables. |

## Assignments and submission

Save your HW5 notebook, restart its kernel and run all cells. From
the HW5 root, run `python check.py --practice 21`.

Complete **HW5 Lesson 21** in `lesson21.md` and `lesson21.py`. Run
`python check.py --lesson 21` and update `DOCUMENTATION.md`.
Commit, push and check your progress in GitHub.

[Lesson 22](lesson22.ipynb) covers validation and correction.
**HW5 and PEX2 are due before Lesson 23**, which begins with Check 5.
