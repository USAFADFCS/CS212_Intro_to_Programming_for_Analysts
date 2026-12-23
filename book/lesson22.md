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
| **Validation** | Checking data against stated requirements | A reading must be numeric and within the sensor’s specified range. |
| **Schema** | The expected structure and types of a table | A sample ID is text and a temperature is a number of degrees Celsius. |
| **Missing value** | A representation of an absent observation | A sensor may be offline at the sampling time. |
| **Invalid value** | A supplied value that violates a rule | A sensor rated for −40 to 10 °C reports −92 °C. |
| **Parsing** | Reading a value from text according to a format | Read `"-3.5"` as the number −3.5. |
| **Casting** | Requesting a particular data type | Read the text `"07"` as the integer 7. |
| **Coercion** | Converting inputs under a rule for handling failures | Keep an unreadable temperature as a missing number and flag the record. |
| **Timestamp** | A value representing a date and time | Parsing `"2024-02-29"` gives midnight at the start of leap day. |
| **Normalization** | Converting equivalent inputs to a common form | Treat `" c"` and `"C"` as the same unit code. |
| **Invariant** | A condition that must remain true across an operation | A unit correction keeps the sample IDs in the same order. |
| **Idempotence** | Applying the same operation again leaves its result unchanged | Trimming a label twice gives the same result as trimming it once. |

### Keywords, functions and methods

The name `pd` comes from `import pandas as pd`. Below, `s` is a
Series of raw entries. A **token** is one item of input text, such
as `"OFF"`. Choose how to handle each kind of token before deciding
which rows to keep.

| Expression | What you get back |
|---|---|
| `s.str.strip().str.lower()` | Text with outer whitespace removed and letters in lowercase. |
| `s.replace({"off": pd.NA})` | A Series with exact occurrences of `"off"` replaced by a missing value. |
| `s.astype(int)` | Integer values if each entry can be cast to an integer. A word like `"off"` raises an error. |
| `pd.to_numeric(s, errors="coerce")` | Numbers with failed conversions marked as missing. |
| `dates = pd.to_datetime(s, format="%Y-%m-%d")` | Save timestamps parsed as year, month, day. An impossible date raises an error by default. |
| `dates.dt.strftime("%m/%d/%Y")` | Text for displaying the dates, with month first. |
| `s.dropna()` or `s.fillna(0)` | The recorded entries only, or all entries with zero in each gap. |

These calls return new results. Keep `s` for comparison. A **mask**
is a Series of flags, one per row. Below, `bad` marks rows with
problems and `good` marks rows that pass a check.

- `allowed` lists permitted values. For a numeric Series, `low` and `high` are the limits.
- `table` is a DataFrame. Compare two versions, `before` and `after`, to see whether an edit changed the table.

| Expression | Result | Meaning of `True` |
|---|---|---|
| `s.isna()` | Boolean Series | The entry is missing. |
| `s.notna()` | Boolean Series | The entry is present, even if it is zero. |
| `s.isin(allowed)` | Boolean Series | The entry matches one of the allowed values. |
| `(s >= low) & (s <= high)` | Boolean Series | The value meets both limits. Equality at either end counts. |
| `s.duplicated(keep=False)` | Boolean Series | This value occurs more than once. |
| `bad.sum()` | Count | Each true flag adds one to the count. |
| `bad.any()` | One truth value | At least one row has a problem. |
| `good.all()` | One truth value | All rows pass, or there are no rows. |
| `table.empty` | One truth value | The table has no rows or no columns. |
| `before.equals(after)` | One truth value | The two objects have matching labels, order, values and data types for corresponding columns. |

Recall {ref}`Lesson 17’s rule for combining conditions <l17-combine-conditions-one-row-at-a-time>`.
Use `&` to require both conditions at the same row and `~` to reverse
each flag. Put parentheses around each comparison. Python’s `and` asks
for one truth value for the entire Series. Pandas raises an error
because “any row passes” and “every row passes” can differ.

Use `assert` to test an expectation. A false expectation raises
`AssertionError`. Two edge cases deserve separate checks.

- **Rows without measurements** · Three missing readings still occupy three records.
- **No rows** · `.all()` returns true on an empty Boolean Series. No entry failed. Check separately for a required observation.

**In VS Code** · Open `practice/lesson22.md` and `practice/lesson22.py`
in HW5. This time you’ll edit a Python script. The `lesson22.py` at the
repository root is for graded work.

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

### Keep the original evidence

In a simulated satellite ground test, a **probe** measures the temperature
of an instrument in a cooling chamber. A **logger** saves each sample.
Before averaging, decide what the team can use and what needs review.

The two logger versions follow different rules. **Version 1** uses
one field for two things.

- **Temperature** in degrees Celsius (°C).
- **Status** · `OFF` in any capitalization means the probe was switched off.

The spaces inside the quotes below belong to the original record.

| Sample ID | Raw entry | Evidence from the first export |
|---|---|---|
| 11 | `" 0 "` | The probe measured 0 °C. |
| 13 | `None` | No entry arrived. |
| 15 | `" OFF "` | The logger supplied a status code. |
| 17 | `"  "` | A text field contains only spaces. |

Preserve each sample ID and original entry. If you save only the
numbers, the technician loses the distinction between a powered-down
probe and an unexplained gap.

| Question | Test | What it recognizes |
| --- | --- | --- |
| Missing? | `.isna()` | `None`, `NaN`, `pd.NA` or `NaT` for a missing timestamp |
| Measured zero? | `== 0` | A numeric zero |
| Empty text? | `== ""` | A string of length zero |

After `.str`, pandas applies a string operation to each entry. Use
`.str` again for the next operation. The dictionary in `.replace`
matches complete values.

<figure class="lesson-flow">
<figcaption>Follow sample 15 without losing the original</figcaption>
<ol>
<li><strong><code>.str.strip()</code></strong><span>Remove spaces around <code>" OFF "</code> to get <code>"OFF"</code>.</span></li>
<li><strong><code>.str.lower()</code></strong><span>Use the same spelling, <code>"off"</code>, regardless of case.</span></li>
<li><strong><code>.replace(...)</code></strong><span>Match <code>"off"</code> and record <code>pd.NA</code>.</span></li>
</ol>
</figure>

**Predict sample 17.** Does the dictionary entry for `"off"` also cover a string of spaces?

```{code-cell} python
import pandas as pd

raw = pd.Series([" 0 ", None, " OFF ", "  "], index=[11, 13, 15, 17])
text = raw.str.strip().str.lower()
clean = text.replace({"off": pd.NA})
print(text.tolist())
print(clean.isna().tolist())
print(raw.loc[text == "off"].to_dict())
```

Expected output

```text
['0', None, 'off', '']
[False, True, True, False]
{15: ' OFF '}
```

If Live Code shows a PyArrow warning on the first pandas import,
look below it for the printed result.

Stripping the spaces from sample 17 leaves a string of length zero.
That string still counts as present. The replacement changes only the
complete token `"off"`. Selecting from `raw` retrieves sample 15 with
the original spacing and capitalization intact.

Add `"": pd.NA` to the replacement dictionary if the file rules also
treat blanks as missing. The last flag becomes `True`. Sample 11
remains the text `'0'`. Keep the original text and ID even when the
report treats all three gaps alike.

### Choose a cast or a conversion with a failure policy

**Check the source type before casting.** A cast requests a particular
type. The same printed digits can behave differently.

| Input | Cast to integer | Consequence |
| --- | --- | --- |
| `pd.Series(["07", "12"])` | `.astype(int)` gives 7 and 12. | Keep `"07"` as text if its spelling identifies something. |
| Number `3.8` | `3` | The fractional part is discarded. |
| String `"3.8"` | `ValueError` | That spelling is not integer text. |

For a column that may contain malformed text, revisit
{ref}`numeric conversion in Lesson 17 <l17-recover-numbers-from-a-text-column>`.
A call to `pd.to_numeric` parses each entry without requiring all of
the numbers to be integers. Decide whether the first unreadable value
should stop the report or appear in a list for investigation.

(l22-distinguish-missing-unreadable-and-out-of-range-data)=
### Distinguish missing, unreadable and out-of-range data

A new logger puts status codes in a separate field. The temperature
field now accepts only numbers from −40 through 10 °C, **including**
both endpoints. An absent reading needs follow-up. An `"OFF"` in
this field indicates a problem with the export. Unlike the first
version, this file requires the technician to flag that text.

Start at the left of the diagram. For each sample, check whether
anything arrived, whether pandas can read a number and whether the
number meets the test limits.

<figure id="df-clean" class="df-trace" aria-label="Two missing results with different causes">
<figcaption>Two missing results with different causes</figcaption>
<div class="df-line">
<div class="df-step"><strong>Raw entries</strong>
<table aria-label="Raw entries"><thead><tr><th scope="col">ID</th><th scope="col">Text</th></tr></thead>
<tbody><tr><th scope="row">71</th><td>&quot;0&quot;</td></tr><tr class="df-other"><th scope="row">73</th><td>None</td></tr><tr class="df-match"><th scope="row">75</th><td>&quot;OFF&quot;</td></tr><tr class="df-alert"><th scope="row">77</th><td>&quot;-92&quot;</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">→</span>
<div class="df-step"><strong>Converted</strong>
<table aria-label="Converted"><thead><tr><th scope="col">ID</th><th scope="col">°C</th></tr></thead>
<tbody><tr><th scope="row">71</th><td>0.0</td></tr><tr class="df-other"><th scope="row">73</th><td>NaN</td></tr><tr class="df-match"><th scope="row">75</th><td>NaN</td></tr><tr class="df-alert"><th scope="row">77</th><td>−92.0</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">→</span>
<div class="df-step"><strong>Validation decision</strong>
<table aria-label="Range and status"><thead><tr><th scope="col">ID</th><th scope="col">Decision</th></tr></thead>
<tbody><tr><th scope="row">71</th><td>Keep zero</td></tr><tr class="df-other"><th scope="row">73</th><td>Absent</td></tr><tr class="df-match"><th scope="row">75</th><td>Unreadable</td></tr><tr class="df-alert"><th scope="row">77</th><td>Out of range</td></tr></tbody></table></div>
</div>
<div class="df-lesson">Compare IDs 73 and 75 with the raw column. Only 75 contained text that failed to convert.</div>
</figure>

For a second example, see conversion and CSV files on page 3 of the
{download}`CS 212 pandas reference <downloads/pandas-cheat-sheet.pdf>`.

Only ID 71 passes. ID 75 fails conversion. ID 77 converts, then fails
the range check at −92 °C. Separate those checks to locate the fault.

**How can a missing number tell two stories?** Let `raw` hold the
original entries indexed by sample ID. With `errors="coerce"`,
`pd.to_numeric` marks unreadable text such as `"OFF"` missing.

<figure class="lesson-flow">
<figcaption>Trace a failed conversion at one index</figcaption>
<ol>
<li><strong>Before</strong><span><code>raw.notna()</code> asks whether the entry was present.</span></li>
<li><strong>After</strong><span><code>value.isna()</code> asks whether the number is missing.</span></li>
<li><strong>Combine</strong><span><code>&amp;</code> selects rows where both flags are true.</span></li>
</ol>
</figure>

Compare the alternatives on the same input.

```python
import pandas as pd

raw = pd.Series(["0", None, "OFF", "-92"], index=[71, 73, 75, 77])
```

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Reject an unreadable field
:class-card: comparison-card

```python
value = pd.to_numeric(raw)
```

Last line of the exception

```text
ValueError: Unable to parse string "OFF" at position 2
```

Position 2 holds sample 75.
Use this if the import must stop at that point.
:::
:::{grid-item-card} Collect rows to investigate
:class-card: comparison-card

```python
value = pd.to_numeric(
    raw, errors="coerce"
)
bad = raw.notna() & value.isna()
print(bad.tolist())
```

Python output

```text
[False, False, True, False]
```

Only sample 75 was present and became missing during conversion.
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

Expected output

```text
[73]
[75]
[0.0, nan, nan, -92.0]
```

Both runs print `[0.0, nan, nan, -92.0]`. Each `nan` is a missing number.
**Only the original entry explains why.**

| ID 75 in the Series | Missing before · line 5 | Failed conversion · line 6 |
| --- | --- | --- |
| `"OFF"` | `[73]` | `[75]` |
| `None` | `[73, 75]` | `[]` |
| `""` | `[73]` | `[75]` |

Try the last row. An empty string counts as present in this Series.
A CSV reader may already have converted an empty field to a missing
value. Inspect the input your function actually receives.

### Read a mask across a table

The test team compares two probes measuring the same chamber.
A row can be incomplete even when both columns contain some readings.
Decide whether you need one answer per probe or one per sample.

| Sample ID | Probe A (°C) | Probe B (°C) |
|---|---:|---:|
| 71 | 0 | 1 |
| 73 | 2 | Missing |

For `.any()`, the **axis** tells pandas which labels to combine.
`axis=0` goes down the rows of each sensor column and leaves one
answer per sensor. `axis=1` goes across the columns of each sample
row and leaves one answer per sample.

```{code-cell} python
import pandas as pd

readings = pd.DataFrame({"A": [0, 2], "B": [1, None]}, index=[71, 73])
gaps = readings.isna()
print(gaps.any(axis=0).to_dict())
print(gaps.any(axis=1).to_dict())
```

Expected output

```text
{'A': False, 'B': True}
{71: False, 73: True}
```

The first dictionary identifies B as the only probe with a gap.
The second identifies 73 as the only incomplete sample. Try
`gaps.all(axis=1)`. Both samples give `False` because each sample
has at least one recorded temperature.

### Check an allowed set

The chamber controller uses two phase codes, A for cooling and B
for holding the target temperature. The technician wants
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

## Translate a requirement into a decision

(l22-include-or-exclude-each-endpoint-explicitly)=
### Include or exclude each endpoint explicitly

Return to {ref}`the four chamber samples <l22-distinguish-missing-unreadable-and-out-of-range-data>`.
A reading is usable if it is numeric and within the specified range.
Append these lines to the original experiment A.

```python
recorded = value.notna()
within = (value >= -40) & (value <= 10)
usable = recorded & within
print(value.loc[usable].to_dict())
```

Python output

```text
{71: 0.0}
```

Each comparison produces one Boolean per reading. Parentheses group
each comparison so `&` combines the two results for the same reading.
Zero meets both limits. Sample 77 passes the upper limit but fails the
lower one because −92 is below −40.

Neither original number lies on a boundary. Test each endpoint and
a neighbor just outside it.

| Input in °C | −41 | −40 | 0 | 10 | 11 |
|---|---|---|---|---|---|
| At least −40 | No | Yes | Yes | Yes | Yes |
| At most 10 | Yes | Yes | Yes | Yes | No |
| Meets both limits | No | Yes | Yes | Yes | No |

To require a reading **above** −40 but **at most** 10, write
`(value > -40) & (value <= 10)`. Only −40 changes from accepted
to rejected. Testing −41 and 0 alone would miss this change at the
lower boundary.

**Count failures by cause.** The team needs to know what to investigate.
Count each missing entry, failed conversion and out-of-range number
separately. The mask `~within` reverses the range test. Require
`value.notna()` as well so only an actual number can violate a limit.
Predict the three counts before running the cell.

```{code-cell} python
import pandas as pd

raw = pd.Series(["0", None, "OFF", "-92"], index=[71, 73, 75, 77])
value = pd.to_numeric(raw, errors="coerce")
absent = raw.isna()
unreadable = raw.notna() & value.isna()
within = (value >= -40) & (value <= 10)
outside = value.notna() & ~within
print(absent.sum(), unreadable.sum(), outside.sum())
```

Expected output

```text
1 1 1
```

Each check flags one sample. Sample 73 arrived empty, 75 contained
text that failed to convert and 77 converted to an out-of-range
number. The team can use 71 in its report, but a single reading
cannot establish that the chamber held its temperature over time.

**Predict the next audit.** Imagine the logger sends revised entries.
Each change carries forward in this model, independently of Live Code.
The table shows the original text without quotation marks. `None`
means there was no entry.

<div id="chamber-audit" class="predict-change" data-context="Chamber test" role="group" aria-label="Predict which temperature check changes">
<div class="predict-source">
<strong data-question>Which count changes for limits of −40 through 10 °C?</strong>
<table data-inputs aria-label="Original chamber samples">
<thead><tr><th scope="col">Sample</th><th scope="col">raw</th></tr></thead>
<tbody>
<tr><th scope="row">71</th><td>0</td></tr>
<tr><th scope="row">73</th><td>None</td></tr>
<tr><th scope="row">75</th><td>OFF</td></tr>
<tr><th scope="row">77</th><td>-92</td></tr>
</tbody>
</table>
<table data-measures aria-label="Starting counts of temperature problems">
<thead><tr><th scope="col">Problem</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>Absent</code></th><td><code>absent.sum()</code></td><td>1</td></tr>
<tr><th scope="row"><code>Unreadable</code></th><td><code>unreadable.sum()</code></td><td>1</td></tr>
<tr><th scope="row"><code>Out of range</code></th><td><code>outside.sum()</code></td><td>1</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="77" data-column="raw" data-value="-40" data-after="1 1 0">
<strong>Replace −92 with −40 for sample 77.</strong>
<span>Both entries convert to numbers. The lower limit includes −40 °C, so the out-of-range count drops from 1 to 0.</span>
</li>
<li data-row="73" data-column="raw" data-value="0" data-after="0 1 0">
<strong>Replace the gap at sample 73 with a measured zero.</strong>
<span>Zero is a recorded temperature inside the limits. The absent count falls from 1 to 0. Sample 75 still contains unreadable text.</span>
</li>
<li data-row="75" data-column="raw" data-value="10" data-after="0 0 0">
<strong>Replace OFF with 10 for sample 75.</strong>
<span>The revised text converts to 10 °C, so unreadable entries fall from 1 to 0. The upper limit includes 10 °C.</span>
</li>
<li data-row="75" data-column="raw" data-value="11" data-after="0 0 1">
<strong>Raise sample 75 from 10 to 11.</strong>
<span>Both entries convert successfully. Only 11 °C exceeds the upper limit, so the out-of-range count rises from 0 to 1.</span>
</li>
</ol>
</div>
</div>

**Check it in pandas.** In the original cell above, change `"-92"`
to `"-40"`. Run it, then replace `None` with `"0"` and compare the
counts with the first two predictions. Try `"-41"` for sample 77.
The counts become `0 1 1` because −41 is a number below the limit.

(l22-parse-dates)=
### Check how a parser represents failure

The team files **calibrations** by month. Each compares an instrument
with a known reference. Before filing, check two things.

1. **Can this date exist?** Correct separators can hide an impossible date.
2. **Which day does it mean?** Two conventions can accept the same text and assign it to different months.

`pd.to_datetime` converts a Series of strings into timestamps, keeping
the row labels. Match `format` to the source, including separators.

| `%Y` | `%m` | `%d` |
| --- | --- | --- |
| Four-digit year | Month | Day |

Predict which sample the calendar will reject. Change 2025 to 2028 and predict which flag changes.

```{code-cell} python
import pandas as pd

days = pd.Series(["2024-02-29", "2025-02-29"], index=[31, 42])
dates = pd.to_datetime(days, format="%Y-%m-%d", errors="coerce")
print(dates.isna().to_dict())
print(dates.loc[31], dates.loc[42])
```

Expected output

```text
{31: False, 42: True}
2024-02-29 00:00:00 NaT
```

The timestamp at midnight belongs to sample 31. Only 2024 is
a leap year in the original pair, so sample 42 gets `NaT`. The next leap year is 2028, so after the edit both flags are
`False`. Restore 2025 and use `errors="raise"`. The invalid date
raises `ValueError` and the call never returns a Series.

(l22-format-dates)=
### Check the direction of a conversion

A probe supplier sends a calibration date of `"03/04/2027"`. Both calls below succeed.
Before running them, predict the month each call will read. The
`.dt` accessor on a datetime Series gives you date operations. Its
`.month` attribute retrieves one month number per row.
For a display, `.dt.strftime("%Y-%m-%d")` formats each timestamp as
year, month and day.

```{code-cell} python
import pandas as pd

raw = pd.Series(["03/04/2027"])
us = pd.to_datetime(raw, format="%m/%d/%Y")
uk = pd.to_datetime(raw, format="%d/%m/%Y")
print(us.dt.month.tolist(), uk.dt.month.tolist())
print(us.dt.strftime("%Y-%m-%d").tolist())
print(uk.dt.strftime("%Y-%m-%d").tolist())
```

Expected output

```text
[3] [4]
['2027-03-04']
['2027-04-03']
```

<figure class="lesson-fork">
<figcaption>Same input · <code>03/04/2027</code></figcaption>
<div>
<div><strong>Month first · <code>%m/%d/%Y</code></strong><span>March 4 → <code>2027-03-04</code></span></div>
<div><strong>Day first · <code>%d/%m/%Y</code></strong><span>April 3 → <code>2027-04-03</code></span></div>
</div>
</figure>

Both calls succeed. **Ask the supplier which convention to use** before
assigning this calibration to a monthly report.

- **Parse** · Turn text into timestamps for calculations.
- **Format** · `dates.dt.strftime(format)` creates display strings and leaves the timestamps available. An absent date stays missing until you choose a label.

**Change `03` to `13`.** Month-first now raises `ValueError` and stops
execution. With `errors="coerce"` on that call, you get a missing date
and the day-first call can still return April 13.

Keep the original text to check exact widths. Even with `%m` and `%d`,
a parser can accept a single digit.

[pandas · Converting dates and times](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.to_datetime.html) · [Formatting timestamps](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.dt.strftime.html)

### Filter before ranking

The reference thermometer reads **−3 °C**. All recorded measurements
are within the test limits. Which operating probe comes closest?

<figure class="lesson-flow">
<figcaption>Decide who can win before ranking</figcaption>
<ol>
<li><strong>Eligible?</strong><span>Exclude probes in service, even an exact match. Missing readings have no distance.</span></li>
<li><strong>How far?</strong><span>For each of the two eligible probes, subtract −3 from its reading.</span></li>
<li><strong>Which is closer?</strong><span>Use <code>.abs()</code> on the signed differences. The smaller distance wins.</span></li>
</ol>
</figure>

```python
import pandas as pd

reading = pd.Series([-4.5, -1.0], index=["A", "B"])
reference = -3
```

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} Direction
:class-card: comparison-card

```python
delta = reading - reference
print(delta.tolist())
```

Python output

```text
[-1.5, 2.0]
```

A is below the reference. B is above it.
:::
:::{grid-item-card} Distance
:class-card: comparison-card

```python
distance = delta.abs()
print(distance.tolist())
```

Python output

```text
[1.5, 2.0]
```

A is closer. A tie is possible if the distances are equal.
:::
::::

| Probe | Reading (°C) | Running | Eligible | Distance used (°C) |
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

Expected output

```text
{'A': 1.5, 'B': 2.0}
A
```

Line 5 keeps A and B. The call to `.abs()` on line 6 takes the
absolute value of each difference from −3 °C.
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

The chamber logger can resend a sample after a connection drops.
Each sample ID should describe one temperature. Recall how
{ref}`Lesson 20 counts distinct values <l20-count-records-measurements-or-categories>`.
Group by sample ID and apply `.nunique()` to the temperature column.
Both IDs appear twice. Predict how many **different** values each
reports.

```{code-cell} python
import pandas as pd

log = pd.DataFrame({"sample": [1, 1, 2, 2], "temp_c": [3, 3, 1, 9]})
print(log.groupby("sample")["temp_c"].nunique().to_dict())
```

Expected output

```text
{1: 1, 2: 2}
```

Sample 2 reports two different temperatures for the same instant.
Both are in range. **Replace 9 with `None`** and compare three counts.

| Readings | `size()` · rows | `count()` · present | `nunique()` · distinct |
| --- | --- | --- | --- |
| Sample 1 · 3, 3 | 2 | 2 | 1 |
| Sample 2 · 1, 9 | 2 | 2 | 2 |
| Edited · 1, missing | 2 | 1 | 1 |

By default `nunique()` skips missing observations. One distinct reading alone cannot prove both readings were present.

For a column of unit labels, `" c"` and `"C"` would also count as two
values. Decide which spelling changes the file contract permits before
using that count to claim disagreement.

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

In the two-sensor table from the mask example, sensor A supplied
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

A logger reports one value per device per hour on one test day. It sometimes
resends a record after a dropped connection. Device A reports
the same reading at two different hours. Recall
{ref}`Lesson 21’s duplicate check <l21-check-uniqueness-after-cleaning>`.
The `subset` argument selects the columns used for comparison. The
`keep` argument decides which copy survives in the current order.
Predict which rows each operation keeps.

```{code-cell} python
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

Expected output

```text
[True, True, False, False]
[0, 2, 3]
[0, 3]
```

Rows 0 and 1 match on every field. The index labels differ. Row 2
records a later hour for A. **Which evidence survives each rule?**

| `log.drop_duplicates(...)` | Retained row labels | What it means |
| --- | --- | --- |
| Defaults | 0, 2, 3 | Keep one complete copy and the new hour. |
| `keep="last"` | 1, 2, 3 | Keep the later copy of the repeated row. |
| `keep=False` | 2, 3 | Lose both copies of A at 8. |
| `subset=["device"]` | 0, 3 | Lose A at 9 as well as the extra copy at 8. |

**Now change the second reading to 5.** The full rows are distinct,
but `["device", "hour"]` repeats. Order cannot tell you which reading
is accurate. Preserve both for investigation.

[Learning Data Science §9.2 · Quality checks](https://learningds.org/ch/09/wrangling_checks.html) shows how to check related fields together. If a device takes several
measurements a day, compare the timestamp along with the serial number.
The same device can legitimately report different values at different times.

[pandas · Duplicate detection](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.duplicated.html)

(l22-verify-what-a-correction-is-allowed-to-change)=
### Verify what a correction is allowed to change

The chamber export uses `" c"` and `"C"` for Celsius. The unit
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

Expected output

```text
['C', 'C', 'F']
True True
```

Line 4 saves a snapshot of the input. Working on a separate copy
preserves sample 18’s Fahrenheit label while removing its leading space.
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

Python output

```text
True
```

Once every code is uppercase and has no
surrounding spaces, another pass leaves the table unchanged. This
is **idempotence**. Subtracting a calibration offset of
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

A chamber log must name the unit used for each temperature. Even
if an interrupted test produces no samples, the team can check the
file’s header. A **set difference** keeps the names that occur in the
first set and are absent from the second. Predict which required
field the program will identify.

```{code-cell} python
import pandas as pd

table = pd.DataFrame(columns=["sample", "reading"])
required = {"sample", "reading", "unit"}
print(sorted(required - set(table.columns)))
```

Expected output

```text
['unit']
```

Subtracting the available column names from the required ones
identifies the missing unit column. Sorting makes the diagnostic
predictable when several names are absent.

Add `"unit"` to the table's columns and leave the table empty.
The result becomes `[]`. The names now meet the contract. Use
`table.empty` to detect the separate problem that no samples
arrived. A report cannot infer a temperature from the header.

### Check who disappears after a correction

Suppose a probe goes offline during the coldest part of every trial.
Dropping missing values leaves plausible readings but gives the
warmer parts of the trial more influence. Count the samples retained
in each phase. If no measurements survive the cold hold, report the
average for the cooling phase alone. The surviving data cannot tell
you whether the instrument stayed at the target temperature.

[Learning Data Science §9.2](https://learningds.org/ch/09/wrangling_checks.html)
discusses how a quality decision changes the population a result describes.

## Apply the checks to a flight feed

The chamber test is complete. Apply the same checks to the HW5
travel desk. The **unit of observation** changes from one temperature
sample to one scheduled arrival or departure. Keep the ID and the
original text in both cases. A reading of 0 °C was evidence. So is a
recorded delay of zero minutes.

First check the scheduled clock text in P22.1 and P22.2. Then examine
the delay field in P22.3.

### Check the original clock text

The strings `"07"` and `"7"` become the same integer. Check the text
first. For a single string, `len(" 7".strip())` gives 1,
`"7".isdecimal()` gives `True` and `"-7".isdecimal()` gives `False`
because of the minus sign. Check for missing values before calling a
string method. `None` has no `.strip()` method. For a whole Series,
revisit {ref}`Lesson 21 on cleaning text <l21-check-uniqueness-after-cleaning>`.

<p class="l01-practice"><strong>Try P22.1</strong> · In <code>practice/lesson22.md</code>, distinguish blank clock fields from malformed values.</p>

(l22-test-meaning-as-well-as-format)=
### Test meaning as well as format

For a clock, distinguish the **shape** of the text from the **range**
of the value. A local time written as `HHMM` needs four digits. The
first pair represents an hour from 00 through 23. The second represents
a minute from 00 through 59.

| Clock text | Four digits? | Possible clock time? |
|---|---|---|
| `"759"` | No | The field fails the format check. Its meaning needs confirmation. |
| `"0759"` | Yes | Yes. This is the last minute of the 07:00 hour. |
| `"0769"` | Yes | No. Changing one digit gave minute 69. |
| `"0800"` | Yes | Yes. This is the next minute after 07:59. |

A spelling like `"759"` might mean 07:59. Silently adding a zero
assumes you know why a digit is absent. Keep the original spelling
and follow the file’s stated policy for malformed input.

Once the spelling passes, revisit {ref}`Lesson 20 on slicing a clock value <l20-repair-a-selection-from-lesson-17>`.
Read the two parts separately. For example, `"0769"` is below 2400
when read as an integer. The minute field is 69, so the clock time
is impossible. One comparison on the whole number misses that error.

<p class="l01-practice"><strong>Try P22.2</strong> · In <code>practice/lesson22.md</code>, check whether a four-digit time is possible.</p>

(does-the-report-count-an-event-twice)=
## Which events need support at the travel desk?

A travel desk counts an event as **affected** if it was interrupted
(canceled or diverted) or if its delay reached **15 minutes**. An
arrival and a departure each have their own ID. One event can meet
both conditions. The desk still has just one event to support.

Follow the same five invented events at Colorado Springs (COS)
through the next three examples. First read the delay column as text.

| Event ID | Local event | Interrupted? | Raw delay (minutes) |
|---|---|---|---|
| A | Arrival | No | `"0"` |
| B | Departure | No | `"-3"` |
| C | Arrival | Yes, diverted | `""` |
| D | Departure | No | `"late"` |
| E | Departure | No | `"15"` |

Ask two questions about each row. **Was a delay measured?** Zero
means on time and a negative value means early. **Does the event
need support?** The diversion answers that question for C even
without a measured delay. D needs a correction before the analyst
can decide whether it reached the threshold.

### Protect measured delays

Use `pd.to_numeric` on the five entries. With `errors="coerce"`,
an entry that cannot be converted becomes missing. Use `.isna()`
to locate those results, then use the same mask on the original
Series. Which two entries look alike after conversion?

```{code-cell} python
import pandas as pd

raw = pd.Series(["0", "-3", "", "late", "15"], index=list("ABCDE"))
minutes = pd.to_numeric(raw, errors="coerce")
print(minutes.isna().tolist())
print(raw[minutes.isna()].to_dict())
```

Expected output

```text
[False, False, True, True, False]
{'C': '', 'D': 'late'}
```

`list("ABCDE")` labels the entries with the five event IDs. The
mask selects C and D. Reading the original text shows that C had
a blank field and D had a word where the report needs minutes.

Suppose the source confirms that D left **one minute early**.
Replace `"late"` with `"-1"` and run the cell again.

Output after correcting D

```text
[False, False, True, False, False]
{'C': ''}
```

Only C remains in the dictionary. Keep D’s correction for the rest
of the example. Four events now have measured delays, including A,
which arrived exactly on time.

(challenge-the-advice-with-an-independent-count)=
### Can an unchanged total hide a lost measurement?

A travel desk analyst suggests a shortcut for checking a cleaned
export. “If the same number of events need support, the delay data
must still be correct.” Test that claim on the five COS events.
Keep the correction to D from the previous cell.

**Make two lists by hand.** For each row, decide whether the desk
has a measurement and whether the event needs support. Cover the
last two columns while you decide.

| ID | Interrupted? | Delay (minutes) | Measured? | Needs support? |
|---|---|---:|---|---|
| A | No | 0 | Yes | No |
| B | No | −3 | Yes | No |
| C | Yes | Missing | No | Yes |
| D | No | −1 | Yes | No |
| E | No | 15 | Yes | Yes |

C needs support because of the diversion. E meets the delay threshold.
The desk has **two affected events**, C and E, and **four measured
delays**, A, B, D and E.

**Change one field.** Suppose an export drops A’s zero and leaves the
delay blank. The report flags an event only when it has evidence
of an interruption or a delay of at least 15 minutes. It still flags
C and E. Can you tell from the new export whether A arrived on time?

| Check | Corrected source | After losing A’s zero |
|---|---|---|
| Events flagged for support | C, E (2) | C, E (2) |
| Events with a measured delay | A, B, D, E (4) | B, D, E (3) |

**A’s zero was evidence.** The source records an on-time arrival.
The export leaves its delay unknown. The analyst’s support check
still passes.

<figure class="lesson-flow">
<figcaption>Protect the measurement independently</figcaption>
<ol>
<li><strong>Read the source</strong><span>Count four recorded delays by hand.</span></li>
<li><strong>Check the export</strong><span>Only three measurements remain, even though C and E still need help.</span></li>
<li><strong>Keep the test</strong><span>A regression test catches a future edit that loses the same evidence.</span></li>
</ol>
</figure>

In P22.3, decide whether a delay was **reported** before calling the
function. This independent expectation answers a different question
from the decision to send support.

Recall {ref}`Lesson 9 on passing a function <l09-passing-a-function-and-calling-it>`
and {ref}`Lesson 15 on tests <l15-review-tests>`. In
`test_evidence(reported)`, the checker supplies the function as an
argument. Calling `reported(minutes)` asks that version for its answer
on one input. The checker can run your same test with a different
version to see which mistakes your assertions catch.

<p class="l01-practice"><strong>Try P22.3</strong> · In <code>practice/lesson22.md</code>, write a regression test that protects a measured delay at or below zero.</p>

**HW5.** The homework asks a different question about the same desk.
Can a proposed tally count one event twice? In {ref}`Lesson 21 <l21-review-joins>`
a join could repeat an ID. Here you also need to consider how many
conditions a single row can meet. Use the original records to test
the suggestion.

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| A blank and a word receive the same diagnosis | Both became missing during conversion. | Inspect the original values at the flagged IDs. |
| A valid date appears in the wrong monthly report | Both day-first and month-first readings were possible. | Check the documented format and the original text. Inspect the parsed month with `.dt.month`. |
| An impossible clock is accepted | Only its length or characters were checked. | Compare 07:59 with a four-digit value whose minute is 60. |
| A recorded zero disappears | The test treated a false value as missing. | Trace a zero and a missing observation separately. |
| A correction passes a count check but the wrong rows remain | A row was replaced or duplicated. | Compare the original and final ID sequences. |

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

**HW5.** Before checking the supplied AI suggestion, write your
prediction in `DOCUMENTATION.md`. Work independently. Level 3 allows
feedback on your own reasoning. You can complete the critique without
a live AI tool. Save your files and run these commands from the HW5 root.

| Work in HW5 | Files | Check from the repository root |
|---|---|---|
| Ungraded practice | `practice/lesson22.md` and `practice/lesson22.py` | `python check.py --practice 22` |
| Homework | `lesson22.md` and `lesson22.py` | `python check.py --lesson 22` |
| Try it on the supplied events | `brief.py` | `python brief.py 22` |
| Rebuild the full audit | All three lessons | `python brief.py all` |
| Full homework | All graded lessons | `python check.py` |

Compare the draft with your independent count. Record the evidence
from a real event ID, your decision about the suggestion and any help
received in `DOCUMENTATION.md`.

**HW5 and PEX2 are due before class at Lesson 23.**
Commit and push each assignment separately. Check both remote repositories.

- **HW5** should contain `lesson20.py`, `lesson21.py`, `lesson22.py`
  and `DOCUMENTATION.md`.
- **PEX2** should contain `equipment.py`, `scheduler.py`, `test_student.py`,
  `DESIGN.md` and its own `DOCUMENTATION.md`. Follow the PEX2 README
  for the final run and checks.

**Next lesson** · [ETL and reproducible data pipelines](lesson23.ipynb) begins with **Check 5**.
Open HW6 after the check.

(l22-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-22">
<summary><strong>Which temperature band includes exactly 0 °C?</strong><span>Optional · Ungraded · 4 min</span></summary>

The {ref}`cooling chamber <l22-include-or-exclude-each-endpoint-explicitly>`
accepts readings from −40 °C through 10 °C. The test team wants two
bands for its report. A reading of **0 °C belongs in band A**.

`pd.cut` assigns values to intervals. Three edges in `bins` define
two intervals. Read a square bracket as “include this end” and a
parenthesis as “exclude this end.”

| Band | Interval | Rule |
|---|---|---|
| A | `[-40, 0]` | −40 ≤ temperature ≤ 0 |
| B | `(0, 10]` | 0 < temperature ≤ 10 |

`right=True` includes the right edge of each band. `include_lowest=True`
also includes the very first edge, −40. Predict which entries will
have **no label**.

```{code-cell} python
import pandas as pd

degrees = pd.Series([-40, 0, 10, 11, None])
band = pd.cut(
    degrees, bins=[-40, 0, 10], labels=["A", "B"],
    right=True, include_lowest=True,
)
print(band.tolist())
outside = degrees.notna() & band.isna()
print(degrees[outside].tolist())
```

Expected output

```text
['A', 'A', 'B', nan, nan]
[11.0]
```

The two `nan` entries mean no band was assigned. Only **11 °C** was
actually measured outside the limits. Keeping the source readings
lets you distinguish that case from the missing sample.

**Try it.** Set `right=False`. Which band gets zero now? What happens to 10 °C?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The bands become `[-40, 0)` and `[0, 10)`. Zero moves to B. The
second line becomes `[10.0, 11.0]` because the last interval now
excludes 10. The chamber still permits 10 °C, so the revised bands
would wrongly flag a valid reading.

</details>

[pandas · Assigning values to intervals with cut](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.cut.html)

</details>
