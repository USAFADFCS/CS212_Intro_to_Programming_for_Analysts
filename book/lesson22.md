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
| **Casting** | Converting a value to a specified data type | `int(8.9)` gives `8`. Casting a float to an integer drops the fraction even when rounding would give 9. |
| **Coercion** | Converting values to a required type, with a policy for failures | With `import pandas as pd`, `pd.to_numeric("jammed", errors="coerce")` produces a missing number. Keep the original text to distinguish a conversion failure from an absent value. |
| **Idempotence** | Applying an operation a second time leaves its result unchanged | Trimming spaces from `" A7 "` gives `"A7"`. Trimming `"A7"` again changes nothing. |
| **Invalid value** | A supplied value that violates a rule | A score of 104 violates a test’s allowed range of 0 through 100. |
| **Invariant** | A condition that must remain true across an operation | After converting prices from dollars to cents, the product IDs must still appear in their original order. |
| **Missing value** | A marker for an absent observation | A rain gauge sends `None` during an outage. Recording zero would falsely report that the gauge measured no rain. |
| **Outlier** | An observation unusually far from the others | After three deliveries of 9, 10 and 11 minutes, a 50-minute trip stands out. Check the route and traffic before deciding whether the time is wrong. |
| **Parsing** | Reading a value from text according to a format | Read `"14:30"` as 2:30 p.m. using the 24-hour clock. |
| **Schema** | The expected structure and types of a table | A roster requires `id` as text and `year` as an integer. A file with only an `id` column fails that requirement. |
| **Validation** | Checking data against stated requirements | A room holds 12 people. A booking for 13 fails the capacity check. |

### Keywords, functions and methods

A **timestamp** stores a date and time. A format string tells
pandas where to find the year (`%Y`), month (`%m`) and day (`%d`).
Slashes and hyphens stand for the separators in the text.

| Expression | Example and effect |
|---|---|
| `s.str.strip().str.lower()` | In a text Series `s`, `" BLUE "` becomes `"blue"` in the result. Pandas applies each string operation to every text entry. |
| `s.replace({"unknown": pd.NA})` | With `import pandas as pd`, replace `"unknown"` in Series `s` with pandas’ missing value. `"UNKNOWN"` stays unchanged because the match is exact. |
| `s.astype(int)` | For a Series `s` of digit strings, `"07"` becomes the integer `7`. Including `"N/A"` raises `ValueError`. |
| `pd.to_numeric(s, errors="coerce")` | With `import pandas as pd`, convert Series `s` containing `"7"`, `"none"` and `None`. The result contains 7 and two missing values. {ref}`Check the originals <l22-distinguish-missing-unreadable-and-out-of-range-data>` to tell the causes apart. |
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
| `(s >= 0) & (s <= 100)` | Boolean Series | For a Series `s` containing 0, 100 and 101, `&` requires both comparisons to pass for each entry. The flags are `True`, `True` and `False`. |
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

In a simulated satellite ground test, a probe measures the temperature
of an instrument in a cooling chamber. The device that saves each sample,
the **logger**, has two software versions. The same text can mean different
things in the two versions.

**Version 1** stores either a reading in degrees Celsius (°C) or `OFF`
in any capitalization when the probe is off. The spaces inside the
quotes are part of the original text.

| Sample ID | Raw entry | Evidence from the first export |
|---|---|---|
| 11 | `" 0 "` | The probe measured 0 °C. |
| 13 | `None` | No entry arrived. |
| 15 | `" OFF "` | The logger supplied a status code. |
| 17 | `"  "` | A text field contains only spaces. |

Keep the original text and sample ID. Normalize a copy before using `.replace`. Its dictionary matches complete entries, so `"off"` matches and `"offline"` stays unchanged.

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

After trimming, sample 17 is `""`. Pandas considers an empty string a
present value. Include `"": pd.NA` in the replacement dictionary if
the file rules treat blanks as missing. The last flag then becomes
`True`. Sample 11 remains the text `'0'`, and `raw` still records why
the team has no measurement for sample 15.

### Choose a cast or a conversion with a failure policy

A cast requests a specific type. The same digits can represent an
identifier, a count or a measurement. Which meaning would an integer
conversion preserve?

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

**Version 2** records status separately. The temperature field now requires a number from −40 through 10 °C, **including** both endpoints. A missing reading needs follow-up. Reusing the Version 1 rule would hide an export error whenever `"OFF"` appears in the temperature field.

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

Both IDs 73 and 75 give `NaN`, a missing number. Which one started
with text that failed to convert? Keep the original Series in `raw`
and store the result of `pd.to_numeric(raw, errors="coerce")` in
`value`. Compare them at each sample ID.

<figure class="lesson-flow">
<figcaption>Trace a failed conversion at one index</figcaption>
<ol>
<li><strong>Before</strong><span><code>raw.notna()</code> asks whether the entry was present.</span></li>
<li><strong>After</strong><span><code>value.isna()</code> asks whether the number is missing.</span></li>
<li><strong>Combine</strong><span><code>&amp;</code> selects rows where both flags are true.</span></li>
</ol>
</figure>

Without `errors="coerce"`, `pd.to_numeric(raw)` raises `ValueError` at `"OFF"`. Coercion lets you find every problem in one run. Use `.index.tolist()` on a filtered Series to get the affected IDs.

:::{admonition} Browser experiment A · Locate the evidence
:class: experiment

Run the cell once. If you replace `"OFF"` with `None`, which printed lists will change?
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

The last line stays the same in both runs. Only the original entries explain the two gaps.

| ID 75 in the Series | Missing before · `absent` | Failed conversion · `failed` |
| --- | --- | --- |
| `"OFF"` | `[73]` | `[75]` |
| `None` | `[73, 75]` | `[]` |
| `""` | `[73]` | `[75]` |

For the third trial, replace the entry at ID 75 with `""`. An empty
string counts as present here. When reading a CSV, check whether the
reader already converted blank fields to missing values.

[pandas · Missing data](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/missing_data.html) · [Numeric conversion](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.to_numeric.html)

## Translate a requirement into a decision

(l22-include-or-exclude-each-endpoint-explicitly)=
### Include or exclude each endpoint explicitly

Check both ends of the allowed range. For a Series of temperatures
named `value`, `(value >= -40) & (value <= 10)` tests each reading against the chamber limits.
For a single inclusive interval, `value.between(-40, 10)` expresses
the same rule directly. Test each endpoint and a neighbor just outside it.

| Input in °C | −41 | −40 | 0 | 10 | 11 |
|---|---|---|---|---|---|
| At least −40 | No | Yes | Yes | Yes | Yes |
| At most 10 | Yes | Yes | Yes | Yes | No |
| Meets both limits | No | Yes | Yes | Yes | No |

Changing `>=` to `>` rejects −40. Testing only −41 and 0 would miss that change.

**Count failures by cause.** The mask `~within` reverses the range test. Require `value.notna()` too, so only a measured number can violate a limit. Predict each count.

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

# Count each kind of problem and display the usable measurements.
usable = value.notna() & within
print(absent.sum(), unreadable.sum(), outside.sum())
print(value[usable].to_dict())
```

Expected output

```text
1 1 1
{71: 0.0}
```

ID 71 has a measured zero. Try `outside = ~within`. The third count rises from one to three because both `NaN` values fail the comparisons. Only ID 77 has a measured value outside the range.

**Predict the next audit.** In the interactive table, edits carry over to the next step. The table and Live Code have separate data. `None` means no entry arrived.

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

**Check it in pandas.** Use the original `outside = value.notna() & ~within`
so each failure counts once. In `raw` change `"-92"` to `"-40"`, rerun,
then change `None` to `"0"` and rerun. Compare those counts with the first
two predictions. Keeping both edits, try `"-41"` for sample 77. The counts
become `0 1 1` because −41 is numeric and below the limit.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P22.1</strong></a> · The chamber’s upper limit rises to 15 °C. Which samples become acceptable, and which entries cannot be read?</p>

### Check an allowed set

The controller accepts A for cooling and B for holding the target temperature. `~phase.isin(["A", "B"])` flags everything outside that set. How does `phase.notna()` help distinguish a gap from a wrong code?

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

Remove `phase.notna() &` to get `['Q', None]`. Both entries fall outside
the allowed set. Q may be a typing error. For `None`, first find out why
no code was recorded.

(l22-parse-dates)=
(check-how-a-parser-represents-failure)=
### Reject impossible calendar dates

A **calibration** compares an instrument’s reading with a known reference. To file calibrations by month, first check whether each date exists. `pd.to_datetime` parses timestamps while preserving row labels. Match `format` to the source, including separators.

A date can match the required format yet fail the calendar check. Which sample will fail? What changes if you replace `2025` with `2028`?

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

Pandas supplies midnight because the input has no time. The day
exists in 2024. The invalid date in 2025 produces `NaT`, the missing
timestamp. With `2028` in its place, both flags are `False`.
For the original `"2025-02-29"`, choosing `errors="raise"` stops
execution with a `ValueError` before either print statement runs.

(l22-format-dates)=
(check-the-direction-of-a-conversion)=
### Distinguish parsing dates from formatting dates

A supplier sends `"03/04/2027"`. Which month should receive this calibration? Use `.dt` for date operations on a Series of timestamps. `.dt.month` retrieves each parsed month number. `.dt.strftime("%Y-%m-%d")` displays each timestamp as year, month and day.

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

Both interpretations succeed. Ask the supplier which one applies. Formatting changes the display and leaves the timestamp available for calculations.

**Change `03` to `13`.** A month of 13 raises `ValueError` before the second call runs. Add `errors="coerce"` to the `us` call to let the first date become missing. The second call now reads April 13.

Check any width requirement on the original text. Even `%m` and `%d` can accept single digits.

[pandas · Converting dates and times](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.to_datetime.html) · [Formatting timestamps](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.dt.strftime.html)

### Filter before ranking

Stopped probes still display their last reading. Which operating probe comes closest to the reference thermometer’s **−3 °C**?

<figure class="lesson-flow">
<figcaption>Decide who can win before ranking</figcaption>
<ol>
<li><strong>Eligible?</strong><span>Exclude stopped probes even if their displays match exactly. Missing readings have no distance.</span></li>
<li><strong>How far?</strong><span>For each of the two eligible probes, subtract −3 from its reading.</span></li>
<li><strong>Which is closer?</strong><span>Use <code>.abs()</code> on the signed differences. The smaller distance wins.</span></li>
</ol>
</figure>

Probe A’s signed difference is −4.5 − (−3) = −1.5 °C. Its distance from the reference is 1.5 °C.

| Probe | Reading (°C) | Running | Eligible | Distance used (°C) |
|---|---:|---|---|---:|
| A | −4.5 | Yes | Yes | 1.5 |
| B | −1 | Yes | Yes | 2 |
| C | missing | Yes | No | — |
| D | −3 | No | No | — |

`list("ABCD")` gives the probe labels. Use `.idxmin()` to find the label
of the smallest distance and `.min()` to find the distance itself.
Check `.empty` first because an empty Series has no winner.

:::{admonition} Browser experiment B · Choose a working probe
:class: experiment

Predict the winner. Change D’s flag to `True` and rerun. For a separate
tie test, set D back to `False` so it cannot win, then change B’s
reading to `-1.5`. Which label will pandas choose?
:::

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

| Change from the original | Result | Why |
|---|---|---|
| None | A | C has no reading and D’s is stale. A is closer than B. |
| D is running | D | D is exactly at the reference. |
| B reads −1.5 | A | Both distances are 1.5. `idxmin()` returns the first label in that order. |
| All flags are false | `{}` then `No probe` | No eligible measurements remain. The guard prevents looking up a minimum in an empty Series. |

[pandas · Finding the label of a minimum](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.idxmin.html)

## Correct, exclude, flag or stop

### Choose a policy with a reason

Match the response to the risk. One unreadable entry affects one sample. A missing units column can undermine the entire report.

| Observation | Response | Evidence to retain |
|---|---|---|
| A documented spelling variant | Correct the spelling. | Original label and mapping |
| A missing measurement | Exclude it from an average if the policy permits. | Number omitted and final denominator |
| Conflicting records for one sample | Flag both and ask which one is correct. | Both raw entries and their IDs |
| Required column absent | Stop before producing a misleading report. | Source name and missing column |

### Validate the schema even with zero rows

Even an empty chamber log must declare its units column. A **set difference** keeps names in the first set that are absent from the second. Which required field is missing?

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

Add `"unit"` to the column names and leave the table empty.
The result becomes `[]`. The required columns are present, yet the
file contains no samples. Test for these cases separately.

- **No rows.** In a test, `assert not table.empty` fails on an empty
  table. Calling `.all()` on an empty Boolean Series gives `True`
  because no entry failed.
- **Rows with missing readings.** A row of gaps still counts as a record.
  Use `.notna()` to check for a required measurement. A comparison can
  leave a missing flag (`pd.NA`), which `.all()` skips by default.

### Read a mask across a table

Two probes now measure the chamber simultaneously. Which probe missed a reading? Which sample lacks a complete pair?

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

The one gap sits at sample 73, probe B. Change `gaps.any(axis=1)`
to `gaps.all(axis=1)`. Each sample has at least one measurement,
so neither row now passes the test for a completely missing pair.

(check-which-observations-disappear-after-a-correction)=
(keep-missing-measurements-visible-until-a-policy-is-chosen)=
### Decide how to handle missing measurements

Comparing probes requires a pair. Reporting on A alone requires only A. Each operation returns a new table.

| Selection | Sample IDs retained | Reason |
|---|---|---|
| `readings.dropna()` | `[71]` | Drop a row if any column is missing a value. |
| `readings.dropna(subset=["A"])` | `[71, 73]` | Only A must be recorded. |
| `readings.fillna(0)` | `[71, 73]` | Retain both rows and replace the missing reading with zero. |

Probe B recorded just 1 °C. Filling the gap with zero changes its
mean from 1 °C to 0.5 °C and implies a second measurement.
For A, dropping sample 73 loses a real reading. Its mean changes
from 1 °C to 0 °C.

**Check which samples disappear.** If a probe cuts out during every
cold hold, the remaining mean describes the warmer part of the
trial. Report how many readings were available in each phase. If you estimate
missing values, mark them as estimates and explain the assumption.
See [Learning Data Science on missing data](https://learningds.org/ch/09/wrangling_missing.html).

### Distinguish an outlier from an invalid value

Four consecutive readings are **−21, −20, −19 and +8 °C**.
The last is an outlier. Unlike −92 °C, it passes the chamber’s
−40 to 10 °C rule. How much does the decision to keep it matter?

| Readings used | Mean | What the result describes |
|---|---:|---|
| All four | −13 °C | The entire recorded sequence |
| First three | −20 °C | The period before the temperature jumped |

Flag +8 °C and check the units, timestamp and test log. A door opening could explain the sudden warming. Discarding it could hide the event under investigation. Preserve the original and justify any exclusion.
[NIST on identifying outliers](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm) explains why the cause matters.

(distinguish-repetition-from-disagreement)=
### Choose which fields establish a duplicate

On one test day the logger reports one value per device per hour. It sometimes resends a record. As in {ref}`Lesson 21 <l21-check-uniqueness-after-cleaning>`, `subset` selects the comparison fields and `keep` controls which copies survive. Should identical readings in different hours count as duplicates?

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

Rows 0 and 1 match despite different index labels. Row 2 records A at a later hour.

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

To check many device-hour pairs, group by the two identifying fields
and use {ref}`Lesson 20’s distinct count <l20-count-records-measurements-or-categories>`.
In the edited example, `log.groupby(["device", "hour"])["reading"].nunique()`
returns a count of two for A at 8. By default `nunique()` skips gaps,
so a count of one cannot prove that both readings arrived.

[Learning Data Science · Checking related fields](https://learningds.org/ch/09/wrangling_checks.html) · [pandas · Duplicate detection](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.duplicated.html)

**What if the ID is the index?** `DataFrame.drop_duplicates()` ignores row
labels. Use `Index.duplicated()` to check the labels themselves. For
`pd.Index([8, 3, 8])`, `.duplicated(keep="last")` gives
`[True, False, False]`. It flags the earlier 8 even with 3 in between.
“Last” means last in row order. Only treat it as newest when the rows
are in time order.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P22.2</strong></a> · Compare the probes using the last complete pair for each sample. What if the next attempt has a gap?</p>

(check-that-a-second-pass-makes-no-further-changes)=
(compare-the-values-that-must-stay-fixed)=
(l22-verify-what-a-correction-is-allowed-to-change)=
### Verify what a correction is allowed to change

The chamber export uses `" c"` and `"C"` for Celsius. Standardize the spelling without changing the measurements or relabeling Fahrenheit readings. Use `.equals()` to check three things. Did the source stay intact? Did sample IDs keep their order (**invariant**)? Did a second pass leave the cleaned table unchanged (**idempotence**)?

:::{admonition} Browser experiment C · Check an invariant
:class: experiment

Predict which of the three flags changes if you replace `clean = raw.copy()`
with `clean = raw`. Then test a different mistake. Put back `clean = raw.copy()`
to protect the input. Insert `clean = clean.iloc[:-1]` just before
`again = clean.copy()` to drop the last sample. Will a second pass
detect the loss?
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

# Repeat the operation on the cleaned table.
again = clean.copy()
again["unit"] = again["unit"].str.strip().str.upper()

# Check the labels, source, ID sequence and effect of the second pass.
print(clean["unit"].tolist())
print(raw.equals(before))
print(clean["sample"].equals(before["sample"]))
print(again.equals(clean))
```

Expected output

```text
['C', 'C', 'F']
True
True
True
```

| Version | Source unchanged | IDs preserved | Second pass stable |
|---|---|---|---|
| Separate copy | True | True | True |
| Two names for one table | False | True | True |
| Separate copy missing its last row | True | False | True |

A second pass starts with what survived the first. Even replacing every unit with `"C"` would be stable. Check that `"F"` survives too.

`.equals()` treats matching gaps as equal. If a comparison surprises you, check column types with `.dtypes` and inspect the order of the labels.

[pandas · Comparing frames with equals](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.equals.html)

(apply-the-checks-to-a-flight-feed)=
## Validate clock text before converting it

The same risk arises in a flight log. Each row describes one scheduled
arrival or departure. Both `"0759"` and `"759"` convert to the integer
`759`. Only the original text can show whether a four-digit field
met the file’s requirements.

### Check the original clock text

1. Check for a missing entry before calling string methods. `None` has no `.strip()` method.
2. Look for a blank field. `"  ".strip()` gives `""`. Keep the original text for the format check if even one extra space would make a time invalid.
3. Check the required length and the characters separately. Both `"0759"` and `"-759"` have length four. Only `"0759".isdecimal()` gives `True` because the minus sign in the other string is not a digit.

For a whole Series, revisit {ref}`Lesson 21 on cleaning text <l21-check-uniqueness-after-cleaning>`.

(l22-test-meaning-as-well-as-format)=
### Test meaning as well as format

For a clock, distinguish the **shape** of the text from the **range**
of the value. A local time written as `HHMM` needs four digits. The
first pair represents an hour from 00 through 23. The second represents
a minute from 00 through 59.

**Predict before checking.** This file requires exactly four digits
as supplied. Consider `"759"`, `"0759"`, `"0769"` and `" 0759 "`.
The last string includes a space at each end. Which strings fail the format
check? Which have the right shape but an impossible time?

:::{dropdown} Check the four clock readings

| Clock text | Four digits? | Possible clock time? |
|---|---|---|
| `"759"` | No | The field fails the format check. Its meaning needs confirmation. |
| `"0759"` | Yes | Yes. This is the last minute of the 07:00 hour. |
| `"0769"` | Yes | No. Changing one digit gave minute 69. |
| `" 0759 "` | No | The spaces break the file rule even though the inner digits describe 07:59. |
:::

Check each pair of digits independently. A comparison with 2400 alone
would admit `"0769"`. Review {ref}`Lesson 20 on slicing a clock value <l20-repair-a-selection-from-lesson-17>`.
Adding a leading zero to `"759"` assumes you know which digit went
missing. Check the source before making a correction.

(does-the-report-count-an-event-twice)=
(which-events-need-support-at-the-travel-desk)=
## Separate measured values from decision flags

A travel desk counts an event as **affected** if it was interrupted
(canceled or diverted) or if its delay reached **15 minutes**. An
arrival and a departure each have their own ID. One event can meet
both conditions. The desk still has just one event to support.

Inspect five invented events at Colorado Springs (COS). The delay
field contains the original text.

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

The mask selects C’s blank and D’s unreadable word. Suppose the
source confirms D left one minute early. Replace `"late"` with `"-1"`
and check which event still has no measurement.

Output after correcting D

```text
[False, False, True, False, False]
{'C': ''}
```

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

**Change one field.** Suppose the export loses A’s zero.
It flags events only when it finds evidence of an interruption or a
delay of at least 15 minutes. Which count would detect the lost value?

| Check | Corrected source | After losing A’s zero |
|---|---|---|
| Events flagged for support | C, E (2) | C, E (2) |
| Events with a measured delay | A, B, D, E (4) | B, D, E (3) |

The new export can no longer tell us whether A arrived on time.
The count of affected events stays the same, so a test that checks
only that count would miss the defect. A regression test should
protect the measurement itself, including zero and early arrivals.

Recall {ref}`Lesson 9 on passing a function <l09-passing-a-function-and-calling-it>`
and {ref}`Lesson 15 on tests <l15-review-tests>`. When a test receives
a function as an argument, you can run the same assertions against
several versions. Choose an input where a faulty version would
give a different answer.

**Check for double counting.** In {ref}`Lesson 21 <l21-review-joins>`
a join could repeat an ID. Here a single row can meet several
conditions. Trace one event through those conditions and ask how
many times it contributes to the final tally.

<p class="l01-practice"><a href="#practice-and-preparation"><strong>Try P22.3</strong></a> · Write a regression test for recorded delays. Explain which mistake each assertion catches.</p>

(prepare-for-check-5)=
## Self-check for data quality and validation

Predict the result for each small input, then compare your reasoning
with the last column.

| Skill | Small input | Result and reason |
|---|---|---|
| Aggregate | Three rows with keys A, A, B | Summing by key produces two rows, one per distinct key. |
| Match records | Two K rows on the left and two K rows on the right | Joining on K produces four pairs. Each left row matches both right rows. |
| Diagnose a conversion | `"0"`, `"OFF"`, `None` | Zero is valid. The supplied word cannot be parsed as a number. The last value was missing from the start. |
| Check an inclusive limit | −41, −40, −39 with a minimum of −40 | The last two pass. Using `>` instead of `>=` would reject −40. |
| Verify a correction | Replace the last ID in `[54, 22, 18]` with 54 | The count stays at three. Comparing the ID sequence exposes the replacement. |

## Troubleshooting

| Symptom | Likely cause | How to check |
|---|---|---|
| A blank and a word receive the same diagnosis | Both became missing during conversion. | Inspect the original values at the flagged IDs. |
| A valid date appears in the wrong monthly report | Both day-first and month-first readings were possible. | Check the documented format and the original text. Inspect the parsed month with `.dt.month`. |
| An impossible clock is accepted | Only its length or characters were checked. | Compare 07:59 with a four-digit value whose minute is 60. |
| A recorded zero disappears | The test treated a false value as missing. | Trace a zero and a missing observation separately. |
| A correction passes a count check but the wrong rows remain | A row was replaced or duplicated. | Compare the original and final ID sequences. |

## Practice and preparation

**Ungraded practice.** In HW5, follow `practice/lesson22.md` and edit `practice/lesson22.py`.

## Assignments and submission

| Work | Where and what to do | When |
|---|---|---|
| HW5 | Follow `lesson22.md` and complete `lesson22.py`. Record your prediction in `DOCUMENTATION.md` before checking the supplied suggestion. | Due before class at Lesson 23 |
| PEX2 | Follow the Task 5 checklist in `README.md`. Check both reports for the full 36-request shift. Submit separately from HW5. | Due before class at Lesson 23 |
| Check 5 | Review the five self-check examples. | Start of [Lesson 23](lesson23.ipynb) |

(l22-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-22">
<summary><strong>How many people waited ten minutes or less?</strong><span>Optional · Ungraded · 4 min</span></summary>

A service desk aims to help each visitor within ten minutes. The log
shows six waits of **0, 10, 11, 27, 45 and 65 minutes**. A seventh
visitor has no recorded time. The supervisor wants counts for three
time bands up to one hour, plus a separate account of longer waits
and missing times.

**Use `pd.cut` to group measurements into intervals.** With pandas
imported as `pd`, pass the waiting times as a Series, the edges in
`bins` and one name per interval in `labels`. You get a new Series
with a band label for each wait that fits. Four edges define three
bands.

| Label | Interval in minutes | Rule |
|---|---|---|
| Short | `[0, 10]` | Zero through ten, including both ends |
| Medium | `(10, 30]` | More than ten through thirty |
| Long | `(30, 60]` | More than thirty through sixty |

A square bracket includes an endpoint and a parenthesis excludes it.
`right=True` includes the right edge of each interval.
`include_lowest=True` also includes the first edge, zero.
`value_counts(sort=False)` counts the assigned labels in band order
and skips missing labels. Which two entries will have no band?
Use `minutes.notna() & band.isna()` to find visitors with a recorded
wait and no label. The `&` requires both conditions on the same row.

```{code-cell} python
import pandas as pd

# Keep one entry per visitor, even when no time was recorded.
minutes = pd.Series([0, 10, 11, 27, 45, 65, None])

# Assign a label using the service desk’s time limits.
band = pd.cut(
    minutes,
    bins=[0, 10, 30, 60],
    labels=["Short", "Medium", "Long"],
    right=True,
    include_lowest=True,
)

# Separate recorded waits outside the bands from gaps in the log.
outside = minutes.notna() & band.isna()

# Count visitors in each band and account for the remaining entries.
print(band.value_counts(sort=False).to_dict())
print(minutes[outside].tolist())
print(minutes.isna().sum())
```

Expected output

```text
{'Short': 2, 'Medium': 2, 'Long': 1}
[65.0]
1
```

Two people waited ten minutes or less. The bands account for five
visitors. The sixth waited 65 minutes and the seventh has no recorded
time. Both lack labels. Only the 65-minute wait has a recorded value
that falls outside the bands.

**Try it.** Change `right=True` to `right=False` to include the left edge and exclude the right. Which count loses a
visitor and which gains one? Predict the new counts, then run the cell.

<details class="beyond-answer">
<summary>Check your prediction</summary>

The first interval becomes `[0, 10)` and the second becomes `[10, 30)`.
The ten-minute wait moves to Medium. The counts become 1, 3 and 1.
The new rule would undercount visitors who met the ten-minute target.

</details>

[pandas · Assigning values to intervals with cut](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.cut.html)

</details>
