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

**Begin in the PEX2 repository.** Show the pushed commit for Tasks 1–2
and where the catalog uses the supplied index. Run
`python check.py --student-tests --task 2` and explain how your tests
distinguish an overlap from an exact handoff. The scheduler may still be
unfinished. After the checkpoint, switch to HW5 and start a fresh kernel.

:::{admonition} Lesson objectives
:class: learning-objectives

1. Identify keys and relationships needed to combine multiple datasets.
2. Combine datasets using merge and join operations.
3. Predict the effect of common join types on the resulting rows.
4. Diagnose duplicate, missing, inconsistent, or incorrectly typed join keys.
5. Select and justify an appropriate data-combination strategy.
:::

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
| **Normalization** | Giving equivalent values the same representation | Trim spaces around a tape code when the archive ignores them. |

### Choose an operation for the question

| Expression | What the caller receives |
|---|---|
| `clips.merge(catalog, on="tape")` | By default, one row per matching pair. |
| `clips.join(keyed, on="tape")` | By default, each clip with any matches from the right table's index. |
| `codes.isin(other_codes)` | One membership flag per entry in the Series `codes`. |
| `codes.map(lookup)` | One value per entry, retrieved from a dictionary using the entry as its key. |
| `codes.str.strip()` | A new Series with surrounding spaces removed from each string. |
| `codes.duplicated(keep=False)` | A flag on every occurrence of a repeated code. |
| `codes.is_unique` | One Boolean for the entire Series. This attribute needs no parentheses. |

### Reading a merge call

An archive lists each recording and the tape it came from in `clips`.
The `catalog` table lists the language on each tape. Match the tape
codes to label each recording with its language, keeping recordings
even when the catalog has no entry.

Read the call from left to right. `clips` is the **left** table because
it appears before `.merge`. The first argument, `catalog`, is the
**right** table. Reversing the two tables changes which records
`how="left"` promises to keep.

<div class="syntax-strip" role="group" aria-label="Use clips on the left and catalog on the right. Match by tape and keep every left row.">
<code><span class="syntax-iterate">clips</span>.merge(<span class="syntax-select">catalog</span>, on=<span class="syntax-result">"tape"</span>, how="left")</code>
<div class="syntax-key"><span class="syntax-iterate">left table</span><span class="syntax-select">right table</span><span class="syntax-result">matching column</span></div>
</div>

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

### Plan a join from the report requirement

Suppose an archive needs one line per recording, including recordings
whose language is still unknown. Make four decisions before writing
the merge call.

| Decision | Archive report | How to verify it |
|---|---|---|
| Name what one output row represents. | A recording, identified by its clip number | Each original clip number appears once. |
| Choose the field that links the sources. | The tape code | Check that the codes mean the same thing in both files. |
| Specify how many partners are allowed. | Several clips may use a tape. A tape has at most one catalog entry. | Look for repeated codes in the catalog. |
| Decide which unmatched records matter. | A clip must remain visible even when its tape is missing from the catalog. | Check the clip numbers on rows with no match. |

The last two decisions answer different questions. A left join keeps
each clip **at least once**. A unique key on the right limits each
clip to **at most one** result. Together they guarantee one row per
input clip.

### Identify the key for each table

Each clip number identifies one recording. A tape code identifies
one row in this catalog, but it can appear on several recording rows.
Follow clip 42 from its clip number to its tape code and then to the
language. The next experiment constructs both tables.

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

Each row below names a specific pair after the change. Reading across
shows the ambiguity that a total row count alone cannot locate.

| Clip row | K · Thai | K · Czech | No matching tape |
|---|---|---|---|
| 41 · K | 41, Thai | 41, Czech | — |
| 42 · K | 42, Thai | 42, Czech | — |
| 43 · J | — | — | 43, unknown language |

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

Two tables can use different names for the same key. In a purchase
export the product code is `ref`. In the product table it is `sku`.
Without a `how` argument, `merge` uses an **inner join**, which keeps
only matching pairs. Predict which order survives.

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

Only DP has a match. The call `.to_dict("records")` turns each
result row into one dictionary.
Because the two key columns have different names, both survive.

Add `how="left"` to `merge(...)` on line 5. AX now appears with its
original `ref` and missing values for `sku` and `unit`. Keep `ref` in a
report of unmatched orders. A buyer can use AX to investigate the
missing product entry.

[Learning Data Science §6.3 · Joins](https://learningds.org/ch/06/pandas_joining.html) ·
[pandas · DataFrame.merge](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.merge.html)

<p class="l01-practice"><strong>Try P21.1</strong> · In <code>practice/lesson21.md</code>, match plantings to plots with known areas.</p>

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

Use `indicator=True` to have pandas create a column named `_merge`.
Read `both` as evidence that the key matched, even if a field is
missing. `left_only` and `right_only` tell you which table supplied
an unmatched row. Filter that column to investigate missing partners.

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

`keyed = b.set_index("tape")` gives you a copy of the catalog with K
and R as row labels. Now `a.join(keyed, on="tape")` can look up the code from
each row of `a` among those labels. The two rows for K use the same
catalog entry, even though its language is missing.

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

When the lookup supplies just one field, `join` can use a named
Series as the right table. This inventory uses letters as keys.
Trace the second row of `codes` to its matching index label in `names`.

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

### Look up one value in a dictionary

A dictionary already stores one value per key. For a small set of
known colors, use the Series method `map` to look up each letter.
Start with `codes` from the original example, before appending X.

```python
lookup = {"V": "violet", "F": "fawn"}
colors = codes["letter"].map(lookup)
print(colors.to_dict())
```

The output is `{0: 'violet', 1: 'fawn', 2: 'violet'}`. The lookup
uses the **letters** as keys, but the result retains the **row labels**
from the original Series. Remove F from the dictionary. Row 1 now
holds a missing value and the two V rows are unchanged. A dictionary
works when one value per key is enough. Use a table join when several
different records must survive a match.

[pandas · Merging and joining tables](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/merging.html)

<p class="l01-practice"><strong>Try P21.2</strong> · In <code>practice/lesson21.md</code>, find plots with no plantings.</p>

## Check the identity behind a key

### Make all parts of the key agree

Suppose the archive reuses tape codes each year. The 2021 and 2025
tapes both carry code K. The two recordings have different languages.
Run this setup before trying the two alternatives. Predict how many
languages each clip will receive.

```python
import pandas as pd

clips = pd.DataFrame({
    "clip": [41, 42], "year": [2021, 2025], "tape": ["K", "K"]
})
catalog = pd.DataFrame({
    "year": [2021, 2025], "tape": ["K", "K"], "language": ["Thai", "Czech"]
})
```

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} A partial key
:class-card: comparison-card

```python
result = clips.merge(
    catalog, on="tape"
)
print(result[["clip", "language"]])
```

Both 41 and 42 match Thai and Czech. Two rows describe the wrong year.
:::
:::{grid-item-card} A composite key
:class-card: comparison-card

```python
key = ["year", "tape"]
result = clips.merge(
    catalog, on=key
)
print(result[["clip", "language"]])
```

Only 41 matches Thai. Only 42 matches Czech. The year and code must both agree.
:::
::::

Inspect `.dtypes` and sample values on both sides before matching.
The string `"07"` may represent a distinct code from `"7"`. Parsing
both as numbers destroys that distinction. Check whether case and
spaces matter before **normalizing** text, which means giving
equivalent spellings a common form.

### Inspect a match on missing keys

Unknown tape codes do not establish that two recordings share a tape.
Pandas can still pair missing keys. Replace the inputs with these two
tables and predict the language that clip 43 will receive.

```python
import pandas as pd

clips = pd.DataFrame({"clip": [41, 43], "tape": ["K", None]})
catalog = pd.DataFrame({"tape": ["K", None], "language": ["Thai", "Czech"]})
print(clips.merge(catalog, on="tape", how="left", indicator=True))
```

Both rows have `_merge` equal to `"both"`. Clip 43 now appears to be
in Czech solely because both codes were missing. Even a uniqueness
check would pass here. Each catalog key appears once.

If only a known tape can supply a language, replace the right table
in the call with `catalog.loc[catalog["tape"].notna()]`. Keep the
left join. Clip 43 stays in the report with a missing language and
`"left_only"`. Keep the excluded catalog entry for investigation.

### Check uniqueness after cleaning

`" K".strip()` acts on one string. To apply a string method to every
text entry in a Series, use its **string accessor** `.str`. Each call
returns a Series that retains the index. For example, if the archive
ignores case, `codes.str.strip().str.upper()` applies two operations.
The second `.str` gives access to string methods on the first result.

| Input | After `.str.strip()` | After the additional `.str.upper()` |
|---|---|---|
| `" k "` | `"k"` | `"K"` |
| `"K"` | `"K"` | `"K"` |
| `"  "` | `""` | `""` |
| Missing | Missing | Missing |

The last two rows still differ. An empty string is a text value and
passes `.notna()`. Decide which codes the archive accepts before using
them as keys. The following experiment changes whitespace only.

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

Compare `tapes.duplicated(subset=key, keep=False)` with
`tapes.drop_duplicates(subset=key, keep="first")` on the original
trimmed example. The first call returns three flags. The second
returns a table with rows 0 and 2. The `subset` gives the columns
to compare. Keeping the first occurrence discards row 1, even if the
two records disagree in another column. Use this only when there
is a reason to keep that particular row.

[pandas · Working with text data](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/text.html)
· [pandas · Detecting duplicate rows](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.duplicated.html)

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

<p class="l01-practice"><strong>Try P21.3</strong> · In <code>practice/lesson21.md</code>, identify repeated plot codes that could multiply plantings.</p>

### Check coverage separately from uniqueness

A lookup table has one row for K and no row for Z. Two clips carry
those codes, one each. A left merge with `validate="many_to_one"`
can pass and return two rows even though Z has no lookup. The check
asks whether any key on the right is repeated. It cannot guarantee
that every left key is present. Inspect the merge indicator as a
separate coverage check. The [pandas merge contract](https://pandas.pydata.org/pandas-docs/version/2.2/reference/api/pandas.DataFrame.merge.html)
lists the distinct guarantees of `validate` and `indicator`.

## Troubleshooting

| Symptom | Inspect | Next step |
|---|---|---|
| More rows than expected | Repeated keys in each input | Count the pairs for one key and validate the intended relationship. |
| Too few matches | Key fields, dtypes and raw text | Specify the key explicitly. Use `repr` to expose trailing spaces. |
| Missing information after a merge | `_merge` from an outer audit | Distinguish an unmatched row from a matched row with a missing attribute. |
| Valid keys vanish after cleaning | The mapping from original to standardized values | Check for collisions in the new key. |
| Unexpected row order | The join type and original identifiers | Retain a stable row ID or original position before combining tables. |

## Assignments and submission

| Work in HW5 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson21.md` and `practice/lesson21.ipynb` | `python check.py --practice 21` |
| Homework | `lesson21.md` and `lesson21.py` | `python check.py --lesson 21` |

[Lesson 22](lesson22.ipynb) covers validation and correction.
**HW5 and PEX2 are due before Lesson 23**, which begins with Check 5.
