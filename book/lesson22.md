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
| **Validation** | Checking data against stated requirements | A sensor accepts temperatures from −40 to 10 °C. A reading of −8 °C passes. A reading of 14 °C fails. |
| **Schema** | The expected structure and types of a table | A roster requires `id` as text and `year` as an integer. A file with only an `id` column fails that requirement. |
| **Missing value** | A representation of an absent observation | A survey response includes an age but leaves the optional city field blank. The city is unknown. |
| **Invalid value** | A supplied value that violates a rule | A recorded score of 104 violates a test’s allowed range of 0 through 100. |
| **Parsing** | Reading a value from text according to a format | Read `"14:30"` as 2:30 p.m. using the 24-hour clock. |
| **Casting** | Converting a value to a specified data type | Calling `str(7)` produces the text `"7"`, which can be joined to `"Room "` to form `"Room 7"`. |
| **Coercion** | Converting a value to a required type, with a rule for inputs that don’t convert | With `import pandas as pd`, `pd.to_numeric("offline", errors="coerce")` produces a missing numeric value so processing can continue. |
| **Timestamp** | A value representing a date and time | The timestamp `2024-02-29 14:30` places a reading at 2:30 p.m. on February 29, 2024. |
| **Normalization** | Converting equivalent inputs to a common form | If an ID ignores case and surrounding spaces, `" ab7 ".strip().upper()` and `"AB7".strip().upper()` both give `"AB7"`. |
| **Invariant** | A condition that must remain true across an operation | After converting prices from dollars to cents, the product IDs must still appear in their original order. |
| **Idempotence** | Applying the same operation again leaves its result unchanged | Trimming spaces from `" A7 "` gives `"A7"`. Trimming `"A7"` again changes nothing. |

### Keywords, functions and methods

Each piece of input text is a **token**. For instance, an instrument
may report `"0"` when it measures zero and `"OFF"` when powered down.
Keep the original tokens so you can check any conversions.

For dates, a format string specifies the order of the parts. Read `%Y`
as the four-digit year, `%m` as the month and `%d` as the day. The
slashes or hyphens are literal separators.

| Expression | Example and effect |
|---|---|
| `s.str.strip().str.lower()` | In a text Series `s`, `" OFF "` becomes `"off"` in the result. Pandas applies each string operation to every text entry. |
| `s.replace({"off": pd.NA})` | With `import pandas as pd`, replace `"off"` in Series `s` with pandas’ missing value. `"OFF"` stays unchanged because the match is exact. |
| `s.astype(int)` | For a Series `s` of digit strings, `"07"` becomes the integer `7`. Including `"off"` raises `ValueError`. |
| `pd.to_numeric(s, errors="coerce")` | With `import pandas as pd`, convert Series `s` containing `"7"`, `"OFF"` and `None`. The result contains 7 and two missing values. {ref}`Check the originals <l22-distinguish-missing-unreadable-and-out-of-range-data>` to tell the causes apart. |
| `pd.to_datetime(s, format="%Y-%m-%d")` | With `import pandas as pd`, convert a Series `s` of dates like `"2024-02-29"` to a Series of timestamps. By default, a nonexistent date like `"2023-02-29"` raises an error. |
| `dates.dt.strftime("%m/%d/%Y")` | For a Series `dates` of timestamps, `.dt` gives access to date operations. The `strftime` method formats February 29, 2024 as the text `"02/29/2024"` in a new Series. |
| `s.dropna()` or `s.fillna(0)` | If Series `s` contains 4 and a missing value, `dropna` returns just the row with 4. `fillna` returns both rows with values 4 and 0. |

These operations leave the original Series available for comparison.
A **mask** is a Series of flags, one per row. You can inspect individual
flags or reduce them to one answer for the entire column.

| Expression | Result | Example and effect |
|---|---|---|
| `s.isna()` | Boolean Series | For a Series `s` containing 0 followed by a missing value, only the second entry gets `True`. |
| `s.notna()` | Boolean Series | For a Series `s` containing 0 followed by a missing value, only the first entry gets `True`. Zero is a recorded value. |
| `s.isin(["C", "F"])` | Boolean Series | For a Series `s` of units `"C"` and `"K"`, only `"C"` appears in the allowed list. The flags are `True` and `False`. |
| `(s >= -40) & (s <= 10)` | Boolean Series | For a Series `s` containing −40, 10 and 11, `&` requires both comparisons to pass for each entry. The flags are `True`, `True` and `False`. |
| `s.duplicated(keep=False)` | Boolean Series | If a Series `s` holds IDs 2, 2 and 3, both copies of 2 get `True`. ID 3 gets `False`. |
| `bad.sum()` | Count | A Boolean Series `bad` with flags `[True, False, True]` gives 2 because each true flag contributes one. |
| `bad.any()` | One truth value | A Boolean Series `bad` with flags `[False, True]` gives `True`. One flagged problem is enough. |
| `good.all()` | One truth value | A Boolean Series `good` with flags `[True, False]` gives `False`. Every entry must pass. An empty Boolean Series gives `True`. |
| `table.empty` | One truth value | A DataFrame `table` with column names and no rows gives `True`. A single row of missing values gives `False`. A table with no columns is also empty. |
| `before.equals(after)` | One truth value | If DataFrames `before` and `after` have identical rows with IDs 5 and 8 but in opposite order, the result is `False`. Pandas checks order, labels, values and column types. |

Recall {ref}`Lesson 17’s rule for combining conditions <l17-combine-conditions-one-row-at-a-time>`.
Use `&` to require both conditions at the same row and `~` to reverse
each flag. Put parentheses around each comparison. Python’s `and` asks
for one truth value for the entire Series. Pandas raises an error
because “any row passes” and “every row passes” can differ.

Use `assert` in a test to check an expectation. If a DataFrame `table`
must contain samples, `assert not table.empty` raises
`AssertionError` on an empty table. Two cases deserve separate checks.

- **Rows without measurements** · Three missing readings still occupy three records.
- **No rows** · `.all()` returns true on an empty Boolean Series. No entry failed.

Make sure flags represent actual decisions. If a comparison leaves a
missing flag (`pd.NA`), `.all()` skips it by default. A required field
needs a separate `.notna()` check.

**In VS Code** · Open `practice/lesson22.md` and `practice/lesson22.py`
in HW5. You’ll put each check in a Python function so you can apply
the same rule to a new export and test it with a few chosen inputs.
The `lesson22.py` at the repository root is for graded work.

(l22-review-validation)=
## Preserve the evidence when converting values

### Plan a validation check

<figure class="lesson-flow">
<figcaption>How can you tell whether a correction worked?</figcaption>
<ol>
<li><strong>State the rule</strong><span>Specify units, limits and whether a value may be absent.</span></li>
<li><strong>Keep the source</strong><span>Save the original text and its record ID.</span></li>
<li><strong>Diagnose</strong><span>Separate missing, unreadable and out-of-range values.</span></li>
<li><strong>Act and verify</strong><span>Apply the policy. Check what changed and what stayed fixed.</span></li>
</ol>
</figure>

### Keep the original evidence

In a simulated satellite ground test, a **probe** measures the temperature
of an instrument in a cooling chamber. A **logger** saves each sample.
Before averaging, decide what the team can use and what needs review.

The team receives files from two versions of the logger. In
**Version 1**, one field holds either a reading or a status code.

- **Temperature** · A number gives the reading in degrees Celsius (°C).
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

In `raw.str.strip().str.lower()`, `raw` holds the original entries.
The first `.str` lets you trim each string in the Series. The second
lets you lowercase the trimmed strings. The dictionary in `.replace`
matches complete values, so `"off"` will match and `"offline"` will stay
as written.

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

# Label the original text so suspect readings can be traced.
raw = pd.Series([" 0 ", None, " OFF ", "  "], index=[11, 13, 15, 17])

# Trim spaces and lowercase copies of the original text.
text = raw.str.strip().str.lower()

# Mark the exact word off as missing.
clean = text.replace({"off": pd.NA})

# Compare the cleaned entries with their original text.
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
type. A number and a string can look alike when printed.
Try `pd.Series([3.8]).astype(int)`, then put quotes around `3.8`.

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

**Version 2** of the logger puts status codes in a separate field.
The temperature field now accepts only numbers from −40 through 10 °C,
**including** both endpoints. An absent reading needs follow-up.
`"OFF"` in the temperature field now signals an export error. If you
replace it with `pd.NA` using the Version 1 rule, the technician will
see an unexplained gap and miss the error.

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

**Why did two samples become missing numbers?** Keep the original
entries in `raw`, indexed by sample ID. Save the numbers in
`value = pd.to_numeric(raw, errors="coerce")`. The conversion keeps
the IDs, so you can compare each entry before and after conversion.

<figure class="lesson-flow">
<figcaption>Trace a failed conversion at one index</figcaption>
<ol>
<li><strong>Before</strong><span><code>raw.notna()</code> asks whether the entry was present.</span></li>
<li><strong>After</strong><span><code>value.isna()</code> asks whether the number is missing.</span></li>
<li><strong>Combine</strong><span><code>&amp;</code> selects rows where both flags are true.</span></li>
</ol>
</figure>

By default, `pd.to_numeric` stops at the first unreadable number.
Here `except` prints that error so you can also see the result of
`errors="coerce"` on exactly the same input. Which entry will the
mask flag?

```{code-cell} python
import pandas as pd

# Store the original strings under their sample IDs.
raw = pd.Series(["0", None, "OFF", "-92"], index=[71, 73, 75, 77])

# Report the first error under the default policy.
try:
    value = pd.to_numeric(raw)
except ValueError as error:
    print("ValueError:", error)

# Keep all rows and identify entries that failed to convert.
value = pd.to_numeric(raw, errors="coerce")
bad = raw.notna() & value.isna()

print(bad.tolist())
```

Expected output

```text
ValueError: Unable to parse string "OFF" at position 2
[False, False, True, False]
```

- **Reject an unreadable field.** Positions start at zero. Position 2 is the third entry, labeled 75. Use the default policy if the import must stop there.
- **Collect rows to investigate.** At ID 75, `"OFF"` makes `raw.notna()` true and the missing number makes `value.isna()` true. ID 73 was missing from the start, so it fails the first test.

:::{admonition} Browser experiment A · Locate the evidence
:class: experiment

The cell stores `raw.isna()` in `absent` to select missing entries.
The second mask, `failed`, flags recorded values that cannot be
converted to numbers. Each call to `.index.tolist()` gives the selected
sample IDs. Predict the IDs on the first two lines, then run the cell.
Change `"OFF"` to `None` and check which lists change.
:::

```{code-cell} python
import pandas as pd

# Use sample IDs so each issue points to its original row.
raw = pd.Series(["0", None, "OFF", "-92"], index=[71, 73, 75, 77])

# Ask pandas to mark unreadable numbers as missing.
value = pd.to_numeric(raw, errors="coerce")

# Separate missing inputs from values that failed conversion.
absent = raw.isna()
failed = raw.notna() & value.isna()

# Read the IDs for each problem before inspecting the numbers.
print(raw[absent].index.tolist())
print(raw[failed].index.tolist())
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

| ID 75 in the Series | Missing before · `absent` | Failed conversion · `failed` |
| --- | --- | --- |
| `"OFF"` | `[73]` | `[75]` |
| `None` | `[73, 75]` | `[]` |
| `""` | `[73]` | `[75]` |

For the last row, set the **third** entry in `raw` (ID 75) to `""`.
An empty string counts as present in this Series.
A CSV reader may already have converted an empty field to a missing
value. Inspect the input your function actually receives.

### Read a mask across a table

In a separate test, two probes measure the chamber at the same time.
To check the equipment, the technician needs the name of any probe
that missed a reading. To compare the probes, the analyst needs the
IDs of samples with a gap. Predict both answers from the table.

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

# Columns identify probes and row labels identify samples.
readings_data = {
    "A": [0, 2],
    "B": [1, None],
}
readings = pd.DataFrame(readings_data, index=[71, 73])

# Flag each missing measurement in its original position.
gaps = readings.isna()

# Check down each column, then across each row.
by_probe = gaps.any(axis=0)
by_sample = gaps.any(axis=1)

print(by_probe.to_dict())
print(by_sample.to_dict())
```

Expected output

```text
{'A': False, 'B': True}
{71: False, 73: True}
```

There is just one `True` in `gaps`, where row 73 meets column B.
Looking down each column singles out probe B. Looking across each
row singles out sample 73. In the `by_sample` assignment, replace
`gaps.any(axis=1)` with `gaps.all(axis=1)`. Both samples give `False`
because each sample has at least one recorded temperature. Only sample 71 has the pair
needed to calculate a difference between probes.

### Check an allowed set

The chamber controller uses two phase codes, A for cooling and B
for holding the target temperature. The technician wants
to find unexpected labels in one report and examine missing codes
separately. Read `~phase.isin(["A", "B"])` as “outside the allowed
set.” The `~` flips each membership flag. Predict which entries pass
both conditions in `unexpected`.

```{code-cell} python
import pandas as pd

# Keep the supplied codes, including gaps.
phase = pd.Series(["A", "B", "Q", None])

# Reverse the membership flags and exclude missing codes.
unexpected = phase.notna() & ~phase.isin(["A", "B"])

print(phase[unexpected].tolist())
```

Expected output

```text
['Q']
```

The `&` in `unexpected` selects a code only when it was recorded and falls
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
Which sample IDs will survive both checks?

```{code-cell} python
import pandas as pd

# Store the original strings under their sample IDs.
raw = pd.Series(["0", None, "OFF", "-92"], index=[71, 73, 75, 77])

# Convert unreadable readings to missing numbers.
value = pd.to_numeric(raw, errors="coerce")

# Require a recorded number within the allowed interval.
recorded = value.notna()
within = (value >= -40) & (value <= 10)
usable = recorded & within

# Show the selected readings by sample ID.
print(value.loc[usable].to_dict())
```

Expected output

```text
{71: 0.0}
```

Each comparison produces one Boolean per reading. Parentheses group
each comparison so `&` combines the two results for the same reading.
Zero meets both limits. Sample 77 passes the upper limit but fails the
lower one because −92 is below −40.

For a single interval, `value.between(-40, 10)` produces the same
flags here. By default it includes both endpoints. Writing out the two
comparisons lets you check each limit separately.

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

# Keep both the original text and the numeric result.
raw = pd.Series(["0", None, "OFF", "-92"], index=[71, 73, 75, 77])
value = pd.to_numeric(raw, errors="coerce")

# Separate missing inputs from unsuccessful conversions.
absent = raw.isna()
unreadable = raw.notna() & value.isna()

# Only numeric readings can violate a temperature limit.
within = (value >= -40) & (value <= 10)
outside = value.notna() & ~within

# Sum the true flags in each category separately.
print(absent.sum(), unreadable.sum(), outside.sum())
```

Expected output

```text
1 1 1
```

Each check flags one sample. Sample 73 arrived empty, 75 contained
text that failed to convert and 77 converted to an out-of-range
number. Try `outside = ~within` on these same inputs. Both `nan`
entries fail the range comparisons, so the count rises to three.
Including `value.notna()` prevents those two failures from counting
a second time.

Only sample 71 remains usable. Its temperature of 0 °C tells you
what the probe measured at one instant. To tell whether the chamber
held its temperature, the team needs readings over time.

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

**Check it in pandas.** Use `outside = value.notna() & ~within` so
the three counts stay separate. In `raw`, change `"-92"` to `"-40"`.
Run the cell, then replace `None` with `"0"` and rerun. Compare both
results with the first two predictions. Try `"-41"` for sample 77.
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

Predict which sample the calendar will reject, then run the cell.
Which flag will change if you replace `2025` with `2028`?

```{code-cell} python
import pandas as pd

# Keep the sample IDs attached to the date strings.
days = pd.Series(["2024-02-29", "2025-02-29"], index=[31, 42])

# Mark dates that cannot be parsed as missing.
dates = pd.to_datetime(days, format="%Y-%m-%d", errors="coerce")

# Compare the missing flags with the parsed dates.
print(dates.isna().to_dict())
print(dates.loc[31], dates.loc[42])
```

Expected output

```text
{31: False, 42: True}
2024-02-29 00:00:00 NaT
```

The input gives a day without a time, so pandas uses midnight for
sample 31. The logger supplies no evidence about the hour. Only 2024
is a leap year in the original pair, so sample 42 gets `NaT`, the
missing timestamp. The next leap year is 2028, so after the edit both
flags are `False`. To test the other error policy, use the invalid
date `"2025-02-29"` with `errors="raise"`. The call raises `ValueError`
before either print statement runs.

(l22-format-dates)=
(check-the-direction-of-a-conversion)=
### Distinguish parsing dates from formatting dates

A probe supplier sends a calibration date of `"03/04/2027"`. Both calls below succeed.
Before running them, predict the month each call will read. The
`.dt` accessor on a datetime Series gives you date operations. Its
`.month` attribute retrieves one month number per row.
For a display, `.dt.strftime("%Y-%m-%d")` formats each timestamp as
year, month and day.

```{code-cell} python
import pandas as pd

# Use a date whose first two numbers could both be months.
raw = pd.Series(["03/04/2027"])

# Read the same text using two different conventions.
us = pd.to_datetime(raw, format="%m/%d/%Y")
uk = pd.to_datetime(raw, format="%d/%m/%Y")

# Check the month number before displaying each full date.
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

**Ask the supplier which convention to use** before assigning this
calibration to a monthly report. Both interpretations are possible.

- **Parse** · `pd.to_datetime` reads the input using the supplier’s convention. With the month first, `us.dt.month` gives 3.
- **Format** · `us.dt.strftime("%Y-%m-%d")` turns March 4 into the display string `"2027-03-04"`. The timestamp in `us` stays available for calculations.

**Change `03` to `13`.** With `%m` first, pandas tries to read 13
as a month and raises `ValueError` before the day-first call runs.
Add `errors="coerce"` to the call that assigns `us`. Its date becomes
missing and the day-first call reads `13/04/2027` as April 13.

Keep the original text to check exact widths. Even with `%m` and `%d`,
a parser can accept a single digit.

[pandas · Converting dates and times](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.to_datetime.html) · [Formatting timestamps](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.dt.strftime.html)

### Filter before ranking

During calibration the reference thermometer reads **−3 °C**.
All displayed temperatures are within the test limits, but stopped
probes still show their last reading. Which operating probe comes
closest to the reference now?

<figure class="lesson-flow">
<figcaption>Decide who can win before ranking</figcaption>
<ol>
<li><strong>Eligible?</strong><span>Exclude stopped probes even if their displays match exactly. Missing readings have no distance.</span></li>
<li><strong>How far?</strong><span>For each of the two eligible probes, subtract −3 from its reading.</span></li>
<li><strong>Which is closer?</strong><span>Use <code>.abs()</code> on the signed differences. The smaller distance wins.</span></li>
</ol>
</figure>

Start with A and B, the two running probes with readings. Compare
the sign of each difference with its distance from the reference.

```{code-cell} python
import pandas as pd

# Compare both probes with a reference temperature in Celsius.
reading = pd.Series([-4.5, -1.0], index=["A", "B"])
reference = -3

# Keep the sign of the difference.
delta = reading - reference

print(delta.tolist())

# Measure the gap either way.
distance = delta.abs()

print(distance.tolist())
```

Expected output

```text
[-1.5, 2.0]
[1.5, 2.0]
```

- **Direction.** Subtracting −3 gives −4.5 − (−3) = −1.5 for A and −1 − (−3) = 2 for B. A reads below the reference and B reads above.
- **Distance.** A is closer. Try changing A to −6 °C. Its signed difference becomes −3 °C, smaller than B’s +2 °C. Its distance is now 3 °C, so B wins.

Now include C and D. C is running but has no reading. D’s display
matches the reference exactly. Predict what would happen if the
calculation ignored the `running` flags.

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
letters as labels. The `.empty` attribute tells you whether a Series
has zero entries. `.idxmin()` finds the row
label of the smallest value. Check `distance.empty` first so
`.idxmin()` runs only when there is a distance to compare.

```{code-cell} python
import pandas as pd

# Align operating status with temperature by probe ID.
reading = pd.Series([-4.5, -1.0, None, -3], index=list("ABCD"))
running = pd.Series([True, True, True, False], index=reading.index)

# Only compare running probes with recorded temperatures.
usable = reading.loc[running & reading.notna()]

# Measure each candidate’s distance from the reference.
reference = -3
distance = (usable - reference).abs()

print(distance.to_dict())

# A minimum needs at least one candidate.
if distance.empty:
    print("No probe")
else:
    # Read the label of the first minimum in row order.
    print(distance.idxmin())
```

Expected output

```text
{'A': 1.5, 'B': 2.0}
A
```

The mask `running & reading.notna()` rules out C because its reading
is missing and D because it stopped. Checking only `reading.notna()`
would let D win with a stale reading. For the two working probes,
`.abs()` gives distances of 1.5 °C for A and 2 °C for B.
`distance.idxmin()` returns the **label** A. Use `distance.min()`
if you need the **distance** 1.5.

| Change from the original | Result | Why |
|---|---|---|
| None | A | A is closer than B. |
| D is running | D | D is exactly at the reference. |
| B reads −1.5 | A | Both distances are 1.5. `idxmin()` returns the first label in that order. |
| All flags are false | `No probe` | The guard prevents a lookup on an empty Series. |

Set all four flags to `False`. The distance dictionary is now `{}`,
so the empty branch prints `No probe`. The message lets a person reading the display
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

# Keep repeated sample IDs so we can compare their readings.
log = pd.DataFrame({
    "sample": [1, 1, 2, 2],
    "temp_c": [3, 3, 1, 9],
})

# Count distinct recorded temperatures within each sample ID.
by_sample = log.groupby("sample")["temp_c"]
unique_readings = by_sample.nunique()

# Check how many different values each ID carries.
print(unique_readings.to_dict())
```

Expected output

```text
{1: 1, 2: 2}
```

Sample 2 reports two different temperatures for the same instant.
Both are in range. **Replace 9 with `None`** and check the distinct count.
The table compares that result with the row count and the number of
recorded temperatures.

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

All three return a new DataFrame by default. B’s only recorded
reading was 1 °C. Filling the gap with zero would change B’s mean
from 1 °C to 0.5 °C and imply a second measurement. A’s zero at
sample 71 came from the probe and belongs in A’s mean.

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

# A device can report the same value in different hours.
log = pd.DataFrame({
    "device": ["A", "A", "A", "B"],
    "hour": [8, 8, 9, 8],
    "reading": [4, 4, 4, 6],
})

# Compare two definitions of a duplicate.
repeated = log.duplicated(keep=False)
whole_rows = log.drop_duplicates()
first_per_device = log.drop_duplicates(subset=["device"])

# Compare the flags with the row labels each rule keeps.
print(repeated.tolist())
print(whole_rows.index.tolist())
print(first_per_device.index.tolist())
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

**Now change the second reading to 5.** The first line becomes
`[False, False, False, False]`. All four rows survive the default
check. Yet `log.duplicated(subset=["device", "hour"], keep=False)`
flags rows 0 and 1. Both claim to be A at 8, one with 4 and one
with 5. Preserve both for investigation. Their order cannot tell
you which reading is accurate.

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

Predict the two flags on the last line. The first compares the source
with a saved copy. The second compares the sample IDs.

1. Run the cell, then replace `clean = raw.copy()` with `clean = raw` and rerun. Which check detects a change to the source?
2. To test a missing row separately, use `clean = raw.copy()` again. Insert `clean = clean.iloc[:-1]` before the print calls and rerun. The slice drops the last row.
:::

```{code-cell} python
import pandas as pd

# Keep the original row order so we can check it later.
raw = pd.DataFrame({
    "sample": [54, 22, 18],
    "unit": [" c", "C", " F"],
})
before = raw.copy()

# Standardize the spelling of the units on a separate copy.
clean = raw.copy()
clean["unit"] = clean["unit"].str.strip().str.upper()

# Check the new labels, the source and the sample order.
print(clean["unit"].tolist())
print(raw.equals(before), clean["sample"].equals(before["sample"]))
```

Expected output

```text
['C', 'C', 'F']
True True
```

`before = raw.copy()` saves a snapshot of the input. Working on a separate copy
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

An automated import might rerun after an interruption. Predict
whether a second pass changes any of the unit codes in `clean`.

```{code-cell} python
import pandas as pd

# Strip spaces and capitalize each original unit code.
clean = pd.DataFrame({
    "sample": [54, 22, 18],
    "unit": [" c", "C", " F"],
})
clean["unit"] = clean["unit"].str.strip().str.upper()

# Apply the same cleaning rule to the already cleaned data.
again = clean.copy()
again["unit"] = again["unit"].str.strip().str.upper()

# Check whether a second pass made any change.
print(again.equals(clean))
```

Expected output

```text
True
```

Once every code is uppercase and has no
surrounding spaces, another pass leaves the table unchanged. This
is **idempotence**. Subtracting a calibration offset of 2 °C on
every pass would turn 8 °C into 6 °C and then 4 °C.
The program would need the original observations or a record of
which readings had already been adjusted.

Idempotence alone cannot establish correctness. Replacing every unit
with `"C"` also gives a stable second result, but it loses the evidence
that sample 18 was reported in Fahrenheit.

### Compare the values that must stay fixed

What if the first pass accidentally changes an ID? Insert
`clean.loc[2, "sample"] = 54` just before `again = clean.copy()`.
Row label 2 identifies the third record. The IDs change from
`[54, 22, 18]` to `[54, 22, 54]`. The second pass still prints `True`
because it starts with the damaged data. Experiment C’s comparison
of the original and cleaned ID columns would catch the loss of sample 18.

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

# An empty file can still declare its columns.
table = pd.DataFrame(columns=["sample", "reading"])
required = {"sample", "reading", "unit"}

# Remove the available names from the required set.
missing = required - set(table.columns)

print(sorted(missing))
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

### Check which observations disappear after a correction

Suppose a probe goes offline during the coldest part of every trial.
Dropping missing values leaves plausible readings but gives the
warmer parts of the trial more influence. Count the samples retained
in each phase. If no measurements survive the cold hold, report the
average for the cooling phase alone. The surviving data cannot tell
you whether the instrument stayed at the target temperature.

[Learning Data Science §9.2](https://learningds.org/ch/09/wrangling_checks.html)
discusses how a quality decision changes the population a result describes.

(apply-the-checks-to-a-flight-feed)=
## Validate clock text before converting it

An early conversion can erase the evidence you need for a check.
In a flight log, `"0759"` and `"759"` both become the integer `759`.
If the file requires four digits, only the original text reveals
the difference.

Each row now describes one scheduled arrival or departure.
Keep its ID and original text together. As with a temperature of
0 °C, a recorded delay of zero minutes is a measurement.

First check the scheduled clock text in P22.1 and P22.2. Then examine
the delay field in P22.3.

### Check the original clock text

Preserve leading zeros by checking the original text first.

1. Check for a missing entry before calling string methods. `None` has no `.strip()` method.
2. Look for a blank field. `"  ".strip()` gives `""`, while `" 7".strip()` still contains one digit.
3. Check the required length and the characters separately. Both `"0759"` and `"-759"` have length four. Only `"0759".isdecimal()` gives `True` because the minus sign in the other string is not a digit.

For a whole Series, revisit {ref}`Lesson 21 on cleaning text <l21-check-uniqueness-after-cleaning>`.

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
(which-events-need-support-at-the-travel-desk)=
## Separate measured values from decision flags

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

# Keep the original delay text next to each event ID.
raw = pd.Series(["0", "-3", "", "late", "15"], index=list("ABCDE"))

# Try to convert every entry, preserving failed rows.
minutes = pd.to_numeric(raw, errors="coerce")

# Flag each missing number and recover its original text.
no_number = minutes.isna()

print(no_number.tolist())
print(raw[no_number].to_dict())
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

Only C remains in the dictionary. Four events now have measured
delays, including A, which arrived exactly on time.

(challenge-the-advice-with-an-independent-count)=
(can-an-unchanged-total-hide-a-lost-measurement)=
### Check individual measurements as well as totals

A travel desk analyst suggests a shortcut for checking a cleaned
export. “If the same number of events need support, the delay data
must still be correct.” Test that claim on the five COS events.
The table includes D’s corrected delay of −1 minute.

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
still passes. A missing delay on an uninterrupted flight means the
desk lacks enough information to decide. Counting flags alone hides
that uncertainty.

<figure class="lesson-flow">
<figcaption>Protect the measurement independently</figcaption>
<ol>
<li><strong>Read the source</strong><span>Count four recorded delays by hand.</span></li>
<li><strong>Check the export</strong><span>Only three measurements remain, even though C and E still need help.</span></li>
<li><strong>Keep the test</strong><span>A regression test catches a future edit that loses the same evidence.</span></li>
</ol>
</figure>

In P22.3, decide whether a delay was **reported** before calling the
function. Event B left three minutes early. That gives you a measured
delay of −3 minutes, even though B needs no support.

Recall {ref}`Lesson 9 on passing a function <l09-passing-a-function-and-calling-it>`
and {ref}`Lesson 15 on tests <l15-review-tests>`. In
`test_evidence(reported)`, the checker supplies the function as an
argument. Calling `reported(minutes)` asks that version for its answer
on one input. The checker can run your same test with a different
version to see which mistakes your assertions catch.

<p class="l01-practice"><strong>Try P22.3</strong> · In <code>practice/lesson22.md</code>, write a regression test that protects a measured delay at or below zero.</p>

**Check for double counting.** In {ref}`Lesson 21 <l21-review-joins>`
a join could repeat an ID. Here a single row can meet several
conditions. Trace one event through those conditions and ask how
many times it contributes to the final tally.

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
  `DESIGN.md` and its own `DOCUMENTATION.md`. Follow the final run in
  the PEX2 `README.md`. One run of `python check.py` covers the supplied
  examples and your five test groups. Compare both reports with `EXAMPLES.md`.
  The application processes requests in file order, even after you add `by_finish`.
  Leave generated reports out of your commit.

**Next lesson** · [ETL and reproducible data pipelines](lesson23.ipynb)
begins with **Check 5**. Open HW6 after the check. You’ll decide where
to run validation so a bad export cannot replace a good report.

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

# Include endpoints, an extra reading and a missing value.
degrees = pd.Series([-40, 0, 10, 11, None])

# Assign each temperature to a band using the stated edges.
band = pd.cut(
    degrees,
    bins=[-40, 0, 10],
    labels=["A", "B"],
    right=True,
    include_lowest=True,
)

# Only a recorded reading can be out of range.
outside = degrees.notna() & band.isna()

# Inspect both the labels and the readings needing review.
print(band.tolist())
print(degrees[outside].tolist())
```

Expected output

```text
['A', 'A', 'B', nan, nan]
[11.0]
```

Both 11 °C and the missing sample have no band, so `band.isna()`
marks them both. Only **11 °C** also passes `degrees.notna()`. That
is why the second list contains one reading even though the first
list contains two `nan` entries.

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
