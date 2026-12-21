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

# Lesson 25 · Learning an unfamiliar API

**Complete the controlled PEX2 code review first.**

:::{admonition} Lesson objectives
:class: learning-objectives

1. Formulate an efficient strategy for learning an unfamiliar library or API from documentation, examples, and experimentation.
2. Integrate unfamiliar third-party functionality into an existing codebase while preserving separation of concerns.
3. Diagnose dependency, interface, configuration, and data-format errors during integration.
4. Evaluate example code and external recommendations before incorporating them into a software product.
5. Document assumptions, dependencies, and limitations introduced by an external library or API.
:::

## Vocabulary and inspection tools

| Term | Meaning | Example |
|---|---|---|
| **API** (application programming interface) | Public operations a library or object provides | String methods on a pandas Series |
| **Receiver** | Object on which a method is called | `codes.str` in `codes.str.contains(...)` |
| **Signature** | Parameter names, order and defaults | `case=True` makes matching case sensitive by default. |
| **Contract** | Expected inputs, result and behavior at the boundaries | Return a flag at each input label, including missing codes. |
| **Literal** | Text interpreted exactly as written | A dot in a printed part number |
| **Regular expression** | Pattern in which some characters have special meanings | `.` can match a single character. |
| **Adapter** | Code that translates one interface into another | Convert a mask of matching rows into a list of record IDs. |
| **Counterexample** | Input on which two plausible implementations disagree | `"AB1"` when searching for `"A.1"` |

### Choose what to inspect

The examples use {ref}`pandas 2.2.3 <setup-17>`. The name `pd` comes
from `import pandas as pd`. Recall the double underscores in the name
of the special method `__init__`. A **dunder** name can also hold data.
`pd.__name__` and `pd.__version__` are module attributes containing
strings. Read them without parentheses.

| Inspection target | Tool | What the result tells you |
|---|---|---|
| Installed package | `pd.__name__`, `pd.__version__` | Check the module name and match the documentation version. |
| Result type and dimensions | `type(result)`, then `result.shape` for a table or array | Identify the object first. A Series has one dimension and a DataFrame has two. |
| Available attribute | `hasattr(obj, "name")` | `True` says the attribute is available. It may be data or a method. |
| Callable object | `callable(obj)` | A callable may still require arguments. |
| Accepted arguments | `help(codes.str.contains)` | Pass the method itself to `help` to see parameters, defaults, return type and examples. |

### Read a method chain

An **accessor** gives a Series a group of operations for a particular
kind of value. With a text column, `.str` provides string methods.
With timestamps, `.dt` provides date and time operations.

Python lets you pass a method to another function. Stop at
`codes.str.contains` to give `help` the method itself. Add parentheses
and arguments to run the search and get its result.

| Expression | Meaning |
|---|---|
| `codes.str` | The string accessor for a Series named `codes` |
| `codes.str.contains` | A method you can inspect with `help` |
| `codes.str.contains("X")` | A call that searches each entry for the pattern `"X"` |
| `result.tolist()` | Collect the resulting values in order, leaving their index labels behind. |

(l25-review-apis)=
## Evaluate an unfamiliar operation

A fabric inspector needs the IDs of rolls marked `"A.1"` anywhere in
their descriptions. The dot and capitalization matter. Including `"AB1"`
would send the inspector to the wrong roll. A missing description
means the roll should be skipped. The library may supply a different
kind of result from the one the inspector needs.

| Step | Decision to make | Evidence in the roll example |
|---|---|---|
| 1. Write the caller’s contract. | Specify the input and the result before looking for a method. | Descriptions indexed by roll ID go in. A list of matching IDs comes out. |
| 2. Locate a candidate. | Check the receiving object, installed version and signature. | A Series of descriptions provides string operations through `.str`. |
| 3. Predict a small result by hand. | Include a case that distinguishes two readings of the requirement. | `"A.1"` matches, `"AB1"` fails and `None` is skipped. |
| 4. Change one option at a time. | Check the values, labels and result type. | The search can produce one flag per roll. Changing the interpretation of the dot changes one flag. |
| 5. Adapt and verify. | Translate the library result into the caller’s result, then test the public function. | Use the flags to recover roll IDs. Confirm two rolls with the same mark both appear. |

The signature tells you which arguments a method accepts. The
documentation explains what those arguments mean. A small experiment
checks that your interpretation holds for the data you have.

### Locate the feature

Verify the library name and locate the string interface before
testing the search rule.

```{code-cell} python
import pandas as pd

print(pd.__name__)
print(hasattr(pd.Series, "str"))
```

Expected output

```text
pandas
True
```

`pd` is a local alias. The module's `__name__` remains `"pandas"`.
The second line of output confirms that `pd.Series` provides `.str`,
a way to apply string operations to each value. Replacing `pd.Series`
with `pd.DataFrame` gives `False`. For a table named `rolls`, select
a single text column such as `rolls["description"]` before using `.str`.

Neither check establishes whether a dot in the search text has a
special meaning. That depends on the method's parameters.

### Read a signature alongside its documentation

In a VS Code Python session, inspect the method on a short Series.
Pass `codes.str.contains` to `help` without calling it. Writing
`help(codes.str.contains("A.1"))` would run the search first and
show help for the returned Series.

```python
import pandas as pd

codes = pd.Series(["A.1", "AB1", None])
help(codes.str.contains)
```

The method `contains` searches each entry and returns a Series with
one result per input label. Its signature lists the required search
argument, `pat`, and optional parameters. Two options matter even
for this short list. The `regex` setting controls whether the dot has
a special meaning, and `na` sets the result for a missing entry.

<div class="syntax-strip" role="group" aria-label="The pandas 2.2.3 contains method requires pat. The other four parameters have defaults."><code><span class="syntax-iterate">codes.str</span>.contains(<span class="syntax-select">pat</span>, case=True, flags=0, na=None, <span class="syntax-result">regex=True</span>)</code><div class="syntax-key"><span class="syntax-iterate">receiver</span><span class="syntax-select">required pattern</span><span class="syntax-result">default interpretation</span></div></div>

| Parameter | Meaning in this call | Input that exposes the choice |
|---|---|---|
| `pat` | Required search text or pattern | `"A.1"` |
| `case` | Distinguish uppercase and lowercase | `"a.1"` |
| `na` | Flag to use for missing entries | `None` |
| `regex` | Interpret the search as a pattern when true | `"AB1"` |

The strip shows the parameters in pandas 2.2.3. A parameter followed
by `=` has a default, so you can omit it. Leave `flags` at zero to
use the standard pattern settings. With `na=None`, the default
missing result depends on the input dtype. The inspector needs one
Boolean decision per row. Setting `na=False` makes that rule explicit.

Python passes the same three characters in `"A.1"` on every call.
The search method decides how to interpret them. With `regex=True`,
the dot in the pattern matches any one character except a newline
by default. With `regex=False`, it matches only a printed dot.

:::{admonition} Browser experiment A · Probe the default
:class: experiment

The list now includes `"a.1"` to test capitalization. Run once with
`case=True` and `regex=True`. Set `regex=False` and compare the second
flag. Keep that setting, change `case` to `False` and compare the third
flag. Leave `na=False` throughout.
:::

```{code-cell} python
import pandas as pd

codes = pd.Series(["A.1", "AB1", "a.1", None])
found = codes.str.contains("A.1", case=True, na=False, regex=True)
print(found.tolist())
```

Both the printed dot and the letter B satisfy the pattern in the
first run. Read each output position against one rule.

| Options | `"A.1"` | `"AB1"` | `"a.1"` | `None` |
|---|---|---|---|---|
| `regex=True, case=True, na=False` | True | True | False | False |
| `regex=False, case=True, na=False` | True | False | False | False |
| `regex=False, case=False, na=False` | True | False | True | False |

The middle row matches the inspector's rule. With `regex=False` the
dot must be an actual dot, so `"AB1"` drops out. Leaving `case=True`
also excludes `"a.1"`. The third row accepts the lowercase code.
An exact match alone would pass all three tests, which is why the near
miss and the lowercase example matter.

[pandas · Series.str.contains](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.str.contains.html)

### Check how a parser represents failure

The same experiment works for a parser. Here the rule is a calendar
date with the year first. The format codes `%Y`, `%m` and `%d` stand
for year, month and day. `errors="coerce"` asks the parser to mark
invalid dates as missing so you can find them with `.isna()`. Predict
which row the parser will reject.

```python
import pandas as pd

days = pd.Series(["2024-02-29", "2025-02-29"], index=[31, 42])
dates = pd.to_datetime(days, format="%Y-%m-%d", errors="coerce")
print(dates.isna().to_dict())
```

The output is `{31: False, 42: True}`. Both entries have the requested
shape, but only 2024 is a leap year. The valid entry becomes a
`Timestamp`, a date and time value. The invalid entry becomes `NaT`,
the missing value for a timestamp. Both row labels survive. With
`errors="raise"`, the invalid date raises `ValueError` and the call
never returns a Series.

[pandas · Converting dates and times](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.to_datetime.html)

<p class="l01-practice"><strong>Try P25.1</strong> · In <code>practice/lesson25.md</code>, check how a time parser handles an impossible reading.</p>

## Adapt a result to its caller

### Watch for a change in shape

A method's options can also change the shape of its result. The string
method `partition` splits a shelf label at the first separator. For
`"XY:blue"`, the caller wants the location, the colon and the color.
Predict the shape of the expanded table and the first tuple returned
with `expand=False`.

```{code-cell} python
import pandas as pd

labels = pd.Series(["XY:blue", "Z:green"])
print(labels.str.partition(":").shape)
print(labels.str.partition(":", expand=False).iloc[0])
```

Expected output

```text
(2, 3)
('XY', ':', 'blue')
```

By default, `partition` expands each label into three columns of a
DataFrame. The separator occupies the middle column. Two input labels
therefore produce shape `(2, 3)`. With `expand=False`, the method instead
returns a Series of tuples. `.iloc[0]` retrieves the first tuple by position.

| Input | Before `:` | Separator | After `:` |
|---|---|---|---|
| `"XY:blue"` | `"XY"` | `":"` | `"blue"` |
| `"Z:green"` | `"Z"` | `":"` | `"green"` |
| `"rack:dark:blue"` | `"rack"` | `":"` | `"dark:blue"` |
| `"shelf"` | `"shelf"` | `""` | `""` |

Only the first colon acts as the separator, so `"dark:blue"` stays
together. The labels `"shelf:"` and `"shelf"` both have an empty color.
Check the middle component to distinguish them. It contains `":"`
for `"shelf:"` and `""` when there is no separator.

### Translate rows into identifiers

Return to the fabric inspector. Two rolls can carry identical marks,
so returning their descriptions would leave the inspector without
their IDs. Use the Boolean mask from `contains` to select the matching
labels from the Series index.

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} What the method supplies
:class-card: comparison-card

```python
mask = codes.str.contains(
    "A.1", regex=False, na=False
)
```

A labeled Series of decisions.
:::
:::{grid-item-card} What the caller requests
:class-card: comparison-card

```python
ids = codes.index[mask].tolist()
```

A plain list of row labels, in source order.
:::
::::

Use the same row order on both sides of `codes.index[mask]`.
`codes.index` is an Index object. It takes the Boolean values in
position order. In this example, `mask` comes directly from `codes`
and no rows move in between. If the Series may have been reordered,
use `codes.loc[mask].index` to align the flags by their unique labels
before reading the selected IDs.

:::{admonition} Browser experiment B · Change the labels
:class: experiment

The index contains the inspector's roll IDs. Predict which IDs will
appear in the first printed list. Then change the index to
`[700, 200, 500]` without changing the descriptions.
:::

```{code-cell} python
import pandas as pd

def flagged_rolls(codes, marker):
    hit = codes.str.contains(marker, regex=False, na=False)
    return codes.index[hit].tolist()

rolls = pd.Series(["A.1", "AB1", "A.1"], index=[53, 11, 27])
print(flagged_rolls(rolls, "A.1"))
print(rolls.tolist())
```

| Position | Roll ID | Mark | Flag | Sent to inspector |
|---:|---:|---|---|---|
| 0 | 53 | A.1 | True | 53 |
| 1 | 11 | AB1 | False | — |
| 2 | 27 | A.1 | True | 27 |

Positions 0 and 2 match. The first print shows the IDs at those
positions, `[53, 27]`. Changing the index gives `[700, 500]`.
The second print still shows `["A.1", "AB1", "A.1"]`.

If line 5 used `codes[hit].tolist()`, the inspector would receive
`["A.1", "A.1"]`. Those values describe the same mark on two rolls.
The IDs tell the inspector which physical rolls to pull.

Keep the adapter narrow. Require a text Series indexed by roll ID,
accept a literal marker and return matching labels in source order.
Test the adapter directly with a short Series, without reading a file
or displaying a report. If two matching rows carry the same ID, the
current function returns that ID twice. Document that behavior so a
caller knows whether to expect repeats.

### Check which units a method returns

Subtracting two timestamps gives a `Timedelta`, an interval.
For example, after `import pandas as pd`, set
`delta = pd.Timedelta(days=1, seconds=1)`. Predict which result
includes the 86,400 seconds in the full day.

The method `delta.total_seconds()` gives `86401.0`. The attribute
`delta.seconds` gives only the one second left after counting full
days. The two answers agree for a short interval of whole seconds,
which makes a longer interval a useful test.

[pandas · Total seconds in an interval](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Timedelta.total_seconds.html)

<p class="l01-practice"><strong>Try P25.2</strong> · In <code>practice/lesson25.md</code>, check the units returned for a time interval.</p>

## Test a recommendation before adopting it

### Decide whether ties matter

A report requires **every** label tied for first. Compare a method
that returns one label with a filter that keeps all rows equal to
the maximum. Predict each result with the two equal maxima below.

```{code-cell} python
import pandas as pd

d = pd.Series([8, 12, 12], index=["k", "r", "s"])
print(d.idxmax())
print(d[d == d.max()].index.tolist())
```

Expected output

```text
r
['r', 's']
```

`d.max()` returns the value `12`. `d.idxmax()` returns the first
label with that value. The expression `d == d.max()` gives the flags
`[False, True, True]`. Indexing `d` with those flags retains both
maxima, and `.index.tolist()` collects their labels. Reverse the Series with
`d = d.iloc[::-1]` before the two print calls. The first answer becomes
`"s"` and the second becomes `["s", "r"]`. The maximum stays 12.

If the specification says “the first maximum in input order,” sorting
by label first can change which occurrence wins. With the reversed
input, sorting by label would move `"r"` ahead of `"s"` again.
On an empty Series there is no maximum to locate. For a caller that
expects a list of matching labels, returning `[]` is one way to
represent an empty result.

[pandas · Series.idxmax](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.idxmax.html)

### Separate a prefix from a search

An example uses `startswith` to locate the inspector's mark. It works
for the first roll. Decide which row in the following experiment will
disprove that recommendation under the original requirement.

:::{admonition} Browser experiment C · Find the counterexample
:class: experiment

Compare the two flags for `"C-A.1"`. Then evaluate the same flags
under a new rule that requires the mark at the beginning of the code.
:::

```{code-cell} python
import pandas as pd

labels = pd.Series(["A.1-X", "C-A.1", "A-1"])
prefix = labels.str.startswith("A.1")
anywhere = labels.str.contains("A.1", regex=False)
print(pd.DataFrame({"prefix": prefix, "anywhere": anywhere}))
```

| Description | Prefix | Anywhere | Why |
|---|---|---|---|
| `"A.1-X"` | True | True | The mark starts at position zero. |
| `"C-A.1"` | False | True | The mark follows other characters. |
| `"A-1"` | False | False | The punctuation differs. |

For the original rule, use `labels.str.contains("A.1", regex=False)`.
The second label qualifies because the mark appears after `"C-"`.
If the mark must begin at position zero, use `labels.str.startswith("A.1")`.
Only the second label's expected flag changes, from `True` to `False`.
For either rule, include `na=False` when missing descriptions are
possible.

### Document the decision

A useful note tells the next programmer enough to reproduce the
choice. The dependency version belongs in the environment description.
Put the behavior a caller depends on next to the function.

```python
def flagged_rolls(codes, marker):
    """Return roll IDs in input order for a literal, case-sensitive match.

    The Series index holds roll IDs. Ignore missing descriptions.
    Preserve repeated IDs when more than one row matches.
    """
    hit = codes.str.contains(marker, regex=False, na=False)
    return codes.index[hit].tolist()
```

The docstring describes the matching rule but leaves the empty
marker unspecified. With `marker=""`, every nonmissing description
matches. A blank search could send the inspector every roll with
a description. If the inspector must supply a mark, have the caller
reject an empty string before searching and document that precondition.

### Check the direction of a conversion

`pd.to_datetime` turns text into timestamps. For a display, the
conversion runs the other way. After the calendar example above,
`dates.dt.strftime("%m/%d/%Y").iloc[0]` gives the string
`"02/29/2024"`. The original timestamp is still available for
calculations. A missing timestamp stays missing in the formatted
result until the caller chooses a display label.

[pandas · Formatting timestamps](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.dt.strftime.html)

<p class="l01-practice"><strong>Try P25.3</strong> · In <code>practice/lesson25.md</code>, format clock labels and handle missing times.</p>

### Leave a small contract at the boundary

A client expects elapsed **minutes**. The library returns a duration.
If every chart and report performs its own conversion, one display can
quietly drift into seconds. Let one adapter own the conversion and give
the result a name that carries its unit. For a 90-second interval the
adapter should deliver 1.5 minutes. A whole-minute display may round for
the reader, but rounding in the adapter would lose the half minute for
every other caller.

## Diagnose an unfamiliar call

| Symptom | First check | A small test to isolate the cause |
|---|---|---|
| Module cannot be imported | Interpreter and installed version | Run `import sys` and `print(sys.executable)` in both Python sessions. Compare the paths. |
| Attribute missing | Receiver and type | Inspect one column and the table separately. |
| Unexpected keyword | Installed method's signature | Compare `help(method)` to the documentation version. |
| Unexpected number of columns | Output representation | Change only the expansion option on a two-row sample. |
| Plausible but wrong result | Units, row labels, ties and defaults | Supply one case where two interpretations disagree. |

In a notebook, return to the site bar chart from
{ref}`Lesson 24 <l24-review-charts>`. Use `help(fig.update_yaxes)` to
look up the range option. Run `fig.update_yaxes(range=[15, 30])`.
The axis setting `fig.layout.yaxis.range` changes from `(0, 30)` to
`(15, 30)`, but the trace `fig.data[0].y` still holds 18, 21 and 24.
The method changes the displayed scale and leaves the measurements
intact.

## Assignments and submission

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Practice | `practice/lesson25.md` and `practice/lesson25.py` | `python check.py --practice 25` |
| Homework | `lesson25.md` and `lesson25.py` | `python check.py --lesson 25` |

**Check 6 starts Lesson 26.** Review how to trace a CSV field through
a transformation, read a supplied method signature and choose an input
that exposes a default. **HW6 is due before Lesson 28.**
