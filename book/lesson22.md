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

# Lesson 22 · Data quality and validation

:::{admonition} Lesson objectives
:class: learning-objectives

1. Identify common data-quality problems in analytical datasets.
2. Develop validation rules from stated data requirements.
3. Implement programmatic checks for invalid, inconsistent, or missing data.
4. Select and justify whether questionable data should be corrected, excluded, flagged, or cause processing to fail.
5. Verify that cleaning and validation steps preserve intended information and do not introduce unintended changes.
:::

## Vocabulary and pandas syntax

| Term | Meaning | Example |
|---|---|---|
| **Schema** | The expected structure and types of a table | Each sample has an ID, a temperature and a unit. |
| **Missing value** | A representation of an absent observation | `None` in a list supplied to a Series |
| **Invalid value** | A supplied value that violates a rule | `"OFF"` in a field that requires a numeric reading |
| **Coercion** | Converting values to another representation using a specified policy | Mark unparseable numbers as missing. |
| **Normalization** | Converting equivalent inputs to a common form | Treat `" c"` and `"C"` as the same unit code. |
| **Invariant** | A condition that must remain true across an operation | A unit correction keeps the sample IDs in the same order. |
| **Idempotence** | Applying the same operation again leaves its result unchanged | Trimming a label twice gives the same result as trimming it once. |

### Choosing a check

A row check identifies the readings that need attention. A report
check combines those decisions into one truth value. Here `s` is a
Series of readings, and `bad` and `good` are Boolean Series with one
`True` or `False` per row.

Each Boolean Series is a **mask**. Use `&` to require both conditions
at the same row and `~` to reverse each flag. Put parentheses around
each comparison before combining them. Python’s `and` would ask for
one truth value for the whole Series. Pandas raises an error because
“any row passes” and “every row passes” can give different answers.

| Expression | Result | Meaning of `True` |
|---|---|---|
| `s.isna()` | Boolean Series | The entry is missing. |
| `s.isin(allowed)` | Boolean Series | The entry matches one of the allowed values. |
| `(s >= low) & (s <= high)` | Boolean Series | The value meets both limits. Equality at either end counts. |
| `s.duplicated(keep=False)` | Boolean Series | This value occurs more than once. |
| `bad.any()` | One truth value | At least one row has a problem. |
| `good.all()` | One truth value | All rows pass, or there are no rows. |
| `table.empty` | One truth value | The table has no rows or no columns. |
| `before.equals(after)` | One truth value | The two objects have matching labels, order, values and data types for corresponding columns. |

A table with three rows of missing readings still has three records.
Likewise, `.all()` on an empty Boolean Series returns true because
there is no failing entry. If the report requires at least one
observation, check that condition separately.

### Read a mask across a table

Start with two temperature sensors. A row can be incomplete even
when both columns contain some readings. Decide whether you need
one answer per sensor or one per sample.

For `.any()`, the **axis** tells pandas which labels to combine.
`axis=0` goes down the rows of each sensor column and leaves one
answer per sensor. `axis=1` goes across the columns of each sample
row and leaves one answer per sample.

```python
import pandas as pd

readings = pd.DataFrame({"A": [0, 2], "B": [1, None]}, index=[71, 73])
gaps = readings.isna()
print(gaps.any(axis=0).to_dict())
print(gaps.any(axis=1).to_dict())
```

| Sample | A missing | B missing | Across the row · `axis=1` |
|---|---|---|---|
| 71 | False | False | False |
| 73 | False | True | True |
| **Down each column · `axis=0`** | **False** | **True** | |

Line 5 combines the rows, leaving the column labels in `{'A': False, 'B': True}`.
Line 6 combines the columns, leaving the sample IDs in
`{71: False, 73: True}`. With `.all(axis=1)` on the same flags,
both samples give `False`. Even sample 73 has a reading from sensor A.

(l22-review-validation)=
## Preserve the evidence when converting values

### Plan a validation check

Use the same sequence each time you investigate a field.

1. **State the rule.** Name the units, the allowed values and whether
   an observation may be absent.
2. **Preserve the input.** Keep both the original token and an identifier
   that will lead a reviewer back to it.
3. **Check one condition at a time.** Separate what was missing from
   what failed to parse and what parsed but fell outside the limits.
4. **Act and verify.** Apply the policy for each failure. Check that
   the correction preserved the information that had to stay constant.

### Distinguish missing, unreadable and out-of-range data

A freezer reports temperatures in degrees Celsius. Its sensor is
rated from −40 through 10, **including** both endpoints. A separate
status field records whether the freezer is running. Keep the original
entries when converting temperatures to numbers. A missing reading and
a misplaced status code can look identical after conversion.

| ID | Original entry | Parsed number | Decision |
|---|---|---:|---|
| 71 | `"0"` | 0 | A valid measurement |
| 73 | `None` | missing | No observation supplied |
| 75 | `"OFF"` | missing | A status appeared in the numeric field. |
| 77 | `"-92"` | −92 | Numeric, outside the sensor's range |

Only ID 71 supplies a temperature the sensor could measure. ID 75
cannot be read as a number. ID 77 converts successfully, but −92
lies outside the rated range. Keep the conversion and range checks
separate so a failure identifies the rule that was broken.

Let `raw` be a Series of the original entries, indexed by sample ID.
Choose how `pd.to_numeric` should handle a value like `"OFF"`.
With `errors="coerce"`, pandas marks an unreadable value as missing.
To find conversion failures, test the same row twice. `.notna()` on
the original checks that a value was present. `.isna()` on the result
checks that the value is now missing.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Reject an unreadable field
:class-card: comparison-card

```python
value = pd.to_numeric(raw)
```

By default, an unparseable token such as `"OFF"` raises `ValueError`.
Use this if the import must stop at that point.
:::
:::{grid-item-card} Collect rows to investigate
:class-card: comparison-card

```python
value = pd.to_numeric(
    raw, errors="coerce"
)
bad = raw.notna() & value.isna()
```

The mask `bad` flags entries that were present in `raw` and became
missing during conversion. Keep `raw` to see the original text.
:::
::::

:::{admonition} Browser experiment A · Locate the evidence
:class: experiment

Predict the IDs on the first two output lines. Change `"OFF"` to
`None` and compare the two lists of IDs with the final numeric list.
:::

```{code-cell} python
import pandas as pd

raw = pd.Series(["0", None, "OFF", "-92"], index=[71, 73, 75, 77])
value = pd.to_numeric(raw, errors="coerce")
print(raw[raw.isna()].index.tolist())
print(raw[raw.notna() & value.isna()].index.tolist())
print(value.tolist())
```

Line 5 prints `[73]`. Line 6 prints `[75]` because `"OFF"` was
present before conversion but could not be read as a number.
After the edit, the first list becomes `[73, 75]` and the second
becomes `[]`. Both versions print `[0.0, nan, nan, -92.0]`.
Here `nan` marks a missing number. The numeric list alone cannot
tell you whether an entry was absent or failed to convert.

Try `""` in place of `"OFF"`. An empty string in this in-memory Series
counts as present and becomes missing during conversion. Line 6
therefore flags ID 75 again. A CSV reader may already have converted
an empty field to a missing value. Inspect the values your function
receives before classifying them.

### Check an allowed set

A lab controller uses two phase codes, A and B. The technician wants
to find unexpected labels in one report and examine missing codes
separately. Read `~phase.isin(["A", "B"])` as “outside the allowed
set.” The `~` flips each membership flag. Predict which entries pass
both conditions on line 4.

```{code-cell} python
import pandas as pd

phase = pd.Series(["A", "B", "Q", None])
print(phase[phase.notna() & ~phase.isin(["A", "B"])].tolist())
```

Expected output

```text
['Q']
```

On line 4, `&` selects a code only when it was recorded and falls
outside the allowed set.

| Entry | Present | Outside A and B | Flagged in this report |
|---|---|---|---|
| A | True | False | No |
| B | True | False | No |
| Q | True | True | Yes |
| `None` | False | True | No |

Remove `phase.notna() &` to get `['Q', None]`. Both entries fall outside
the allowed set. The technician can investigate the recorded Q as a
possible typing error. For `None`, the first step is to find out why
no code was recorded.

[pandas · Missing data](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/missing_data.html) · [Numeric conversion](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.to_numeric.html)

<p class="l01-practice"><strong>Try P22.1</strong> · In <code>practice/lesson22.md</code>, identify incomplete registrations.</p>

## Translate a requirement into a decision

### Include or exclude each endpoint explicitly

Return to the freezer readings from experiment A. To use a reading,
require a number within the sensor's range. Of the two numbers
recorded, 0 is within range and −92 is too low.

```python
recorded = value.notna()
within = (value >= -40) & (value <= 10)
usable = recorded & within
print(value.loc[usable].to_dict())  # {71: 0.0}
```

Each comparison produces one Boolean per reading. The parentheses
group each comparison so `&` combines the two results for the same
reading. A value of −92 passes the upper limit but fails the lower
limit, so it fails the combined test.

Neither original number lies on a boundary. Test each endpoint and
a neighbor just outside it.

| Input | −41 | −40 | 0 | 10 | 11 |
|---|---|---|---|---|---|
| At least −40 | No | Yes | Yes | Yes | Yes |
| At most 10 | Yes | Yes | Yes | Yes | No |
| Meets both limits | No | Yes | Yes | Yes | No |

To require a reading **above** −40 but **at most** 10, write
`(value > -40) & (value <= 10)`. Only −40 changes from accepted
to rejected. Testing −41 and 0 alone would miss this change at the
lower boundary.

### Filter before ranking

Now compare several probes against a reference temperature of −3 °C.
Choose the operating probe nearest to that temperature. A probe
undergoing service cannot win, even if it reads exactly −3. Missing
measurements provide no distance to compare. In the expressions below,
`reading` is a Series of temperatures and `reference` is `-3`.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Direction
:class-card: comparison-card

```python
delta = reading - reference
```

A, at −4.5, gives −1.5. B, at −1, gives +2. The sign tells you
which side of the reference each probe is on.
:::
:::{grid-item-card} Distance
:class-card: comparison-card

```python
distance = delta.abs()
```

The distances are 1.5 and 2. Readings equally far above and below
the reference give the same distance.
:::
::::

| Probe | Reading | Running | Eligible | Distance used |
|---|---:|---|---|---:|
| A | −4.5 | Yes | Yes | 1.5 |
| B | −1 | Yes | Yes | 2 |
| C | missing | Yes | No | — |
| D | −3 | No | No | — |

:::{admonition} Browser experiment B · Choose a working probe
:class: experiment

Predict the winning probe label. Set D's flag to `True` and rerun the
cell. Then restore D to `False` and change B's reading to `-1.5` to
create a tie.
:::

Read `list("ABCD")` as `["A", "B", "C", "D"]`. The Series uses these
letters as labels. On the last line, `.empty` is an attribute that
tells whether the Series has zero entries. `.idxmin()` finds the row
label of the smallest value. Python checks `not distance.empty` first
and only calls `.idxmin()` if there is a distance to compare.

```{code-cell} python
import pandas as pd

reading = pd.Series([-4.5, -1.0, None, -3], index=list("ABCD"))
running = pd.Series([True, True, True, False], index=reading.index)
usable = reading.loc[running & reading.notna()]
distance = (usable - (-3)).abs()
print(distance.to_dict())
print(distance.idxmin() if not distance.empty else "No probe")
```

Line 5 keeps A and B. Line 6 computes the absolute distances from −3.
For A, `abs(-4.5 - (-3))` gives 1.5. For B, `abs(-1 - (-3))` gives 2.
On line 8, `distance.idxmin()` returns the **label** A.
`distance.min()` would return the **distance** 1.5.

| Change from the original | Result | Why |
|---|---|---|
| None | A | A is closer than B. |
| D is running | D | D is exactly at the reference. |
| B reads −1.5 | A | Both distances are 1.5. `idxmin()` returns the first label in that order. |
| All flags are false | `No probe` | The guard prevents a lookup on an empty Series. |

Set all four flags to `False`. Line 7 now prints `{}` and line 8
prints `No probe`. The message lets a person reading the display
distinguish an empty selection from a real measurement. If a function
receives this result, agree on a value it can recognize as missing.

[pandas · Finding the label of a minimum](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.idxmin.html)

### Distinguish repetition from disagreement

A data logger can resend a measurement. Each key is supposed to refer
to one measurement. Both keys below appear twice. Predict how many
**different** values each key reports.

```{code-cell} python
import pandas as pd

d = pd.DataFrame({"key": [1, 1, 2, 2], "v": [3, 3, 1, 9]})
print(d.groupby("key")["v"].nunique().to_dict())
```

Expected output

```text
{1: 1, 2: 2}
```

Line 4 counts distinct recorded values in each group. Key 1 repeats
the same reading. Key 2 has two readings that disagree. Neither
a row count of two nor the existence of a duplicate key tells you
which situation you have.

Replace 9 with `None`. The second group now has one recorded value
and one missing observation. The default `nunique()` reports one,
the same as for the two identical readings. Both groups still have
`.size()` equal to 2. Only the second group's `.count()` drops to 1
because it skips the missing reading.

What if the disagreement is in the spelling of a label? Before
counting distinct event codes, predict which spellings the registration
desk treats as the same event. Check whether repeating the cleanup
can change the result a second time.

<p class="l01-practice"><strong>Try P22.2</strong> · In <code>practice/lesson22.md</code>, normalize event codes and check a second pass.</p>

## Correct, exclude, flag or stop

### Choose a policy with a reason

An isolated unreadable reading may allow the rest of a report to
proceed. Losing the entire units column can leave every measurement
ambiguous. Match the response to the consequence of being wrong.

| Observation | Response | Evidence to retain |
|---|---|---|
| A documented spelling variant | Correct the spelling. | Original label and mapping |
| A missing measurement | Exclude it from an average if the policy permits. | Number omitted and final denominator |
| Conflicting records for one sample | Flag both and ask which one is correct. | Both raw entries and their IDs |
| Required column absent | Stop before producing a misleading report. | Source name and missing column |

### Keep missing measurements visible until a policy is chosen

On the two-sensor table at the start of this chapter, sensor A supplied
both readings and sensor B missed sample 73. A comparison of sensors
needs **paired** measurements. A report about A alone can use both rows.

| Selection | Sample IDs retained | Reason |
|---|---|---|
| `readings.dropna()` | `[71]` | Drop a row if any column is missing a value. |
| `readings.dropna(subset=["A"])` | `[71, 73]` | Only A must be recorded. |
| `readings.fillna(0)` | `[71, 73]` | Retain both rows and replace the missing reading with zero. |

All three return a new DataFrame by default. The last choice would
claim B recorded a temperature of zero at sample 73. That claim has
no support in the log. A zero recorded by A at sample 71, however,
is an observation worth keeping.

### Choose which fields establish a duplicate

A logger reports one value per device per hour. It sometimes
resends a record after a dropped connection. Device A reports
the same reading at two different hours. Predict which rows each
operation keeps.

```python
import pandas as pd

log = pd.DataFrame({
    "device": ["A", "A", "A", "B"],
    "hour": [8, 8, 9, 8],
    "reading": [4, 4, 4, 6],
})
print(log.duplicated(keep=False).tolist())
print(log.drop_duplicates().index.tolist())
print(log.drop_duplicates(subset=["device"]).index.tolist())
```

| Operation | Result | Why |
|---|---|---|
| Mark all exact repeats | `[True, True, False, False]` | Rows 0 and 1 agree on all three fields despite different index labels. |
| Keep the first copy of each complete row | `[0, 2, 3]` | Row 2 is evidence of a new hour. |
| Keep only the first row per device | `[0, 3]` | Row 2 disappears because A has already appeared. |

The `subset` argument selects the columns used for comparison. The
`keep` argument decides which copy survives in the current order.
Try `log.drop_duplicates(keep="last")`. Row 1 survives in place of
row 0. With `keep=False`, **both** copies disappear, leaving only
rows 2 and 3. That would erase all evidence of A's measurement at
8. Remove an extra copy only after confirming what it represents.

Now change the second reading to 5. The complete rows are distinct,
but the pair `["device", "hour"]` still repeats. Neither keeping the
first nor keeping the last tells you which measurement is accurate.
Flag the disagreement and preserve both readings for investigation.

[Learning Data Science §9.2 · Quality checks](https://learningds.org/ch/09/wrangling_checks.html) shows how to check related fields together. If a device takes several
measurements a day, compare the timestamp along with the serial number.
The same device can legitimately report different values at different times.

[pandas · Duplicate detection](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.duplicated.html)

### Verify what a correction is allowed to change

The freezer export uses `" c"` and `"C"` for Celsius. The unit
codes can be standardized without changing the measurements. A
Fahrenheit code must remain distinguishable. Changing the spelling
of a unit and converting a numeric measurement are separate operations.

:::{admonition} Browser experiment C · Check an invariant
:class: experiment

Predict both truth values. Replace `clean = raw.copy()` with
`clean = raw` and run again. Restore the copy. Then insert
`clean = clean.iloc[:-1]` before the print calls.
:::

```{code-cell} python
import pandas as pd

raw = pd.DataFrame({"sample": [54, 22, 18], "unit": [" c", "C", " F"]})
before = raw.copy()
clean = raw.copy()
clean["unit"] = clean["unit"].str.strip().str.upper()
print(clean["unit"].tolist())
print(raw.equals(before), clean["sample"].equals(before["sample"]))
```

Line 4 saves a snapshot of the input. With a separate copy on
line 5, cleaning gives `['C', 'C', 'F']` and leaves `raw` untouched.
The first check compares `raw` with its snapshot. The second checks
that `clean` still has the same sample IDs in the original order.

| Version | Source equals snapshot | Sample IDs preserved |
|---|---|---|
| Separate copy | True | True |
| Second name for the same object | False | True |
| Copy with last sample removed | True | False |

With `clean = raw`, both names refer to one table, so correcting
`clean` also changes `raw`. With `clean.iloc[:-1]`, the source stays
intact but sample 18 disappears from the result.

### Check that a second pass makes no further changes

An automated import might rerun after an interruption. Restore the
original example and append the following lines. Predict whether
the second pass changes a unit code.

```python
again = clean.copy()
again["unit"] = again["unit"].str.strip().str.upper()
print(again.equals(clean))
```

The check prints `True`. Once every code is uppercase and has no
surrounding spaces, another pass leaves the table unchanged. This
is **idempotence**. In contrast, subtracting a calibration offset of
2 from every reading on every run would turn 8 into 6 and then 4.
The program would need the original observations or a record of
which readings had already been adjusted.

Idempotence alone cannot establish correctness. Replacing every unit
with `"C"` also gives a stable second result, but it loses the evidence
that sample 18 was reported in Fahrenheit.

### Compare the values that must stay fixed

Return to the original unit correction in experiment C. Add
`clean.loc[2, "sample"] = 54` immediately before the print calls.
The row label 2 identifies the third record. Both tables still have three
rows. The second check fails because one sample replaced another.

For pandas objects, `.equals()` regards missing values in corresponding
positions as equal. It also checks the data types of the corresponding
columns. If a comparison surprises you, inspect `.dtypes` and the order
of the labels before changing the test.

[pandas · Comparing frames with equals](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.equals.html)

### Validate the schema even with zero rows

A receipt export must name the currency used in the amount field.
Predict which required field the program can identify as missing
even when the table has no purchases.

```{code-cell} python
import pandas as pd

table = pd.DataFrame(columns=["id", "amount"])
required = {"id", "amount", "currency"}
print(sorted(required - set(table.columns)))
```

Expected output

```text
['currency']
```

Line 5 computes a **set difference**. Subtracting the available
column names from the required ones leaves each missing field.
Sorting makes the diagnostic predictable when several are absent.

Add `"currency"` to the table's columns and leave the table empty.
The result becomes `[]`. The names now meet the contract. The test
has established nothing about the validity of a future amount.

<p class="l01-practice"><strong>Try P22.3</strong> · In <code>practice/lesson22.md</code>, check for changed, reordered or lost registrations.</p>

### Check who disappears after a correction

Suppose a sensor drops its last two readings every evening. Removing
missing values leaves plausible numbers but gives daytime observations
more influence. Compare the number of retained records by time of day
before interpreting a daily average. If all evening observations vanish,
describe the result as a daytime average. A successful conversion alone
does not establish that the retained records represent a whole day.

[Learning Data Science §9.2](https://learningds.org/ch/09/wrangling_checks.html)
discusses how a quality decision changes the population a result describes.

## Prepare for Check 5

Predict the result for each small input, then compare your reasoning
with the last column.

| Skill | Small input | Result and reason |
|---|---|---|
| Aggregate | Three rows with keys A, A, B | Summing by key produces two rows, one per distinct key. |
| Match records | Two K rows on the left and two K rows on the right | Joining on K produces four pairs. Each left row matches both right rows. |
| Diagnose a conversion | `"0"`, `"OFF"`, `None` | Zero is valid. The status fails conversion. The last value was missing from the start. |
| Check an inclusive limit | −41, −40, −39 with a minimum of −40 | The last two pass. Using `>` instead of `>=` would reject −40. |
| Verify a correction | Replace the last ID in `[54, 22, 18]` with 54 | The count stays at three. Comparing the ID sequence exposes the replacement. |

If a result differs, inspect the first intermediate table where the
operation could have changed the relevant values, labels or row count.

## Assignments and submission

| Work in HW5 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson22.md` and `practice/lesson22.py` | `python check.py --practice 22` |
| Homework | `lesson22.md` and `lesson22.py` | `python check.py --lesson 22` |
| Full homework | All graded lessons | `python check.py` |

**HW5 and PEX2 are due before Lesson 23** in separate repositories.

[Lesson 23](lesson23.ipynb) begins with Check 5. Open HW6 afterward.
