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

## Vocabulary and API syntax

| Term | Meaning | Example |
|---|---|---|
| **API** (application programming interface) | Public operations a library or object provides | String methods on a pandas Series |
| **Receiver** | Object on which a method is called | `codes.str` in `codes.str.contains(...)` |
| **Signature** | Parameter names, order and defaults | `case=True` makes matching case sensitive by default. |
| **Contract** | Expected inputs, result and behavior at the boundaries | Return a flag at each input label, including missing codes. |
| **Literal** | Text interpreted exactly as written | A dot in a printed part number |
| **Regular expression** | Pattern in which some characters have special meanings | `.` can match a single character. |
| **Adapter** | Code that translates one interface into another | Convert a mask of matching rows into a list of record IDs. |
| **Default** | A setting used when the caller omits an argument | `regex=True` in a pandas string search |
| **Counterexample** | Input on which two plausible implementations disagree | `"AB1"` when searching for `"A.1"` |

### Keywords, functions and methods

The examples use {ref}`pandas 2.2.3 <setup-17>`. The name `pd` comes
from `import pandas as pd`. Recall the special method `__init__` from
{ref}`Lesson 12 on dunder methods <l12-how-python-calls-dunder-methods>`. A **dunder** name can also hold data.
`pd.__name__` and `pd.__version__` are module attributes containing
strings. Read them without parentheses.

| Inspection target | Tool | What the result tells you |
|---|---|---|
| Import and alias | `import pandas as pd` | The keywords `import` and `as` load a module and give it a local name. |
| Installed package | `pd.__name__`, `pd.__version__` | Check the module name and match the documentation version. |
| Result type and dimensions | `type(result)`, then `result.shape` for a table or array | Identify the object first. A Series has one dimension and a DataFrame has two. |
| Available attribute | `hasattr(obj, "name")` | `True` says the attribute is available. It may be data or a method. |
| Callable object | `callable(obj)` | A callable may still require arguments. |
| Accepted arguments | `help(codes.str.contains)` | Pass the method itself to `help` to see parameters, defaults, return type and examples. |

### Read a method chain

An **accessor** gives a Series a group of operations for a particular
kind of value. With a text column, `.str` provides string methods.
With timestamps, `.dt` provides date and time operations.

As in {ref}`Lesson 11 on method calls <l11-locate-the-operation-before-making-the-call>`,
you can refer to a method before calling it. Python lets you pass
that method to another function. Stop at
`codes.str.contains` to give `help` the method itself. Add parentheses
and arguments to run the search and get its result.

| Expression | Meaning |
|---|---|
| `codes.str` | The string accessor for a Series named `codes` |
| `codes.str.contains` | A method you can inspect with `help` |
| `codes.str.contains("X")` | A call that searches each entry for the pattern `"X"` |
| `result.tolist()` | Collect the resulting values in order, leaving their index labels behind. |

A **keyword argument** identifies a parameter by name.
In `codes.str.contains("A.1", regex=False)`, the first argument supplies
the search text. The second changes how the method interprets punctuation.
Look up the default before you decide whether to leave it out.

(l25-review-apis)=
## Evaluate an unfamiliar operation

Start with the answer the caller needs. Identify the object you have,
read the method’s signature, then try one input where two plausible
interpretations give **different** results.

In a simulated flight test, a technician needs the IDs of sensor pods
whose descriptions contain the printed mark `"A.1"` **anywhere**.
Capitalization and punctuation both matter. Skip missing descriptions.
These are training labels, with one row per pod.

| Pod ID | Description | What makes this a useful test? |
|---:|---|---|
| 53 | `A.1` | A clear match |
| 11 | `AB1` | The middle character is a letter. |
| 27 | `a.1` | The first character is lowercase. |
| 19 | `None` | The description is missing. |

The technician wants `[53]` for this sample. A search method might give
four yes-or-no answers instead. Plan how to connect those two results.

| Step | Decision to make | Evidence in the pod example |
|---|---|---|
| 1. Write the caller’s contract. | Specify the input and the result before looking for a method. | Descriptions indexed by pod ID go in. A list of matching IDs comes out. |
| 2. Locate a candidate. | Check the receiving object, installed version and signature. | A Series of descriptions provides string operations through `.str`. |
| 3. Predict a small result by hand. | Include a case that distinguishes two readings of the requirement. | `"A.1"` matches, `"AB1"` fails and `None` is skipped. |
| 4. Change one option at a time. | Check the values, labels and result type. | The search can produce one flag per pod. Changing the interpretation of the dot changes one flag. |
| 5. Adapt and verify. | Translate the library result into the caller’s result, then test the public function. | Use the flags to recover pod IDs. Confirm two pods with the same mark both appear. |

The signature tells you which arguments a method accepts. The
documentation explains what those arguments mean. A small experiment
checks that your interpretation holds for the data you have.

### Locate the feature

Start with the behavior and the object in front of you. For a Series of
text, search the pandas documentation for “Series contains string”.
Read the first sentence of each candidate. `str.startswith` tests the
beginning of a string. `str.contains` can match a mark farther in.
One word in the requirement, **anywhere**, rules out the first method.

In the same VS Code kernel you will use for the experiment, run
`import pandas as pd` and `print(pd.__version__)`. For this course,
choose **2.2.3** in the documentation. If a search takes you to a
different release, use the version selector or check `help` locally.
A browser example can have its own environment. Check your notebook
before changing any installed package.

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

If Live Code shows a PyArrow warning on the first pandas import,
look below it for the printed result.

`pd` is a local alias. The module's `__name__` remains `"pandas"`.
The second line of output confirms that `pd.Series` provides `.str`,
a way to apply string operations to each value. Replacing `pd.Series`
with `pd.DataFrame` gives `False`. For a table named `pods`, select
a single text column such as `pods["description"]` before using `.str`.

Neither check establishes whether a dot in the search text has a
special meaning. That depends on the method's parameters.

(l25-read-a-signature-alongside-its-documentation)=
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

The first part of the help text identifies the method. Here is the
parameter list from pandas 2.2.3, wrapped to fit the page.

```text
Help on method contains in module pandas.core.strings.accessor:

contains(pat, case: 'bool' = True, flags: 'int' = 0,
         na=None, regex: 'bool' = True)
```

Read `case: 'bool' = True` as a parameter named `case`, a hint to pass
a Boolean and the value used when you omit it. In your call, write
`case=False` to override that default. Leave out the type hint.

Open [Series.str.contains for pandas 2.2.3](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.str.contains.html).
Scan **Parameters** for the settings that affect matching, **Returns** for the object
your caller receives and **Examples** for a case with punctuation.
Check the examples against your own requirement.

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
missing result depends on the input dtype. The technician needs one
Boolean decision per row. Setting `na=False` makes that rule explicit.

Python passes the same three characters in `"A.1"` on every call.
The search method decides how to interpret them. With `regex=True`,
the dot in the pattern matches any one character except a newline
by default. With `regex=False`, it matches only a printed dot.

:::{admonition} Browser experiment A · Probe the default
:class: experiment

Use all four descriptions in table order. For now we need just the flags. Run once with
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

Expected output

```text
[True, True, False, False]
```

Both the printed dot and the letter B satisfy the pattern in the
first run. Read each output position against one rule.

| Options | `"A.1"` | `"AB1"` | `"a.1"` | `None` |
|---|---|---|---|---|
| `regex=True, case=True, na=False` | True | True | False | False |
| `regex=False, case=True, na=False` | True | False | False | False |
| `regex=False, case=False, na=False` | True | False | True | False |

The middle row matches the technician's rule. With `regex=False` the
dot must be an actual dot, so `"AB1"` drops out. Leaving `case=True`
also excludes `"a.1"`. The third row accepts the lowercase code.
An exact match alone would pass all three tests, which is why the near
miss and the lowercase example matter.

**Which search would notice the edit?** Run both searches on the
same descriptions. Each flag is Boolean. Its contribution to `.sum()`
is 1 for true and 0 for false. A count tells you how many pods
matched. Keep the flags if you also need the IDs.

```{code-cell} python
import pandas as pd

codes = pd.Series(["A.1", "AB1", "a.1", None], index=[53, 11, 27, 19])
pattern = codes.str.contains("A.1", regex=True, na=False)
literal = codes.str.contains("A.1", regex=False, na=False)
print("Pattern", pattern.sum())
print("Literal", literal.sum())
```

Expected output

```text
Pattern 2
Literal 1
```

The extra pattern match is pod 11. In each step below, change one
description while keeping both searches fixed.

<div id="pod-search" class="predict-change" data-context="Sensor pod labels" role="group" aria-label="Sensor pod labels prediction">
<div class="predict-source">
<strong data-question>Which match count changes?</strong>
<table data-inputs aria-label="Sensor pod labels">
<thead><tr><th scope="col">ID</th><th scope="col">description</th></tr></thead>
<tbody>
<tr><th scope="row">53</th><td>A.1</td></tr>
<tr><th scope="row">11</th><td>AB1</td></tr>
<tr><th scope="row">27</th><td>a.1</td></tr>
<tr><th scope="row">19</th><td>None</td></tr>
</tbody>
</table>
<table data-measures aria-label="Starting results">
<thead><tr><th scope="col">Result</th><th scope="col">Calculation</th><th scope="col">Before</th></tr></thead>
<tbody>
<tr><th scope="row"><code>Pattern</code></th><td><code>pattern.sum()</code></td><td>2</td></tr>
<tr><th scope="row"><code>Literal</code></th><td><code>literal.sum()</code></td><td>1</td></tr>
</tbody>
</table>
<ol data-edits>
<li data-row="11" data-column="description" data-value="A.1" data-after="2 2">
<strong>Replace AB1 on pod 11 with A.1.</strong>
<span>The literal count rises to 2. Either middle character matches the pattern, so its count stays at 2.</span>
</li>
<li data-row="27" data-column="description" data-value="AX1" data-after="3 2">
<strong>Replace a.1 on pod 27 with AX1.</strong>
<span>The uppercase A and the X satisfy the pattern, raising its count to 3. The literal search still needs a dot.</span>
</li>
<li data-row="53" data-column="description" data-value="A-1" data-after="3 1">
<strong>Replace A.1 on pod 53 with A-1.</strong>
<span>Only pod 11 retains a printed dot after the A. The pattern also accepts the hyphen, so it still finds 3 pods.</span>
</li>
<li data-row="27" data-column="description" data-value="A12" data-after="2 1">
<strong>Replace AX1 on pod 27 with A12.</strong>
<span>The pattern needs a final 1 after its middle character. A12 ends in 2, so the pattern count falls to 2. Pod 11 remains the only literal match.</span>
</li>
</ol>
</div>
</div>

Reproduce the first edit in the cell. When both counts are 2, would
that single test establish that the searches mean the same thing?
Restore `"AB1"` to test your answer.

## Adapt a result to its caller

The technician wants pod IDs in the original order. A method can
return one flag per row, several columns per row or a single value.
Check the result’s shape before using it to retrieve the IDs. First
inspect a second field in the pod log. Then use the flags from the
description search to build the list of IDs.

### Watch for a change in shape

Each pod has a site and channel label in addition to its description.
For example, `Hill:IR` means the infrared channel at Hill and
`Gate:RF` means the radio channel at Gate. A technician wants to
display site and channel separately. The string method
`partition(":")` splits the text at the first
colon and keeps the separator. By default it produces three columns.
With `expand=False` each row holds one tuple. Use `.shape` to inspect
the dimensions and `.iloc[0]` to read the first result by position.
Predict both lines for these two labels.

```{code-cell} python
import pandas as pd

labels = pd.Series(["Hill:IR", "Gate:RF"])
print(labels.str.partition(":").shape)
print(labels.str.partition(":", expand=False).iloc[0])
```

Expected output

```text
(2, 3)
('Hill', ':', 'IR')
```

By default, `partition` expands each label into three columns of a
DataFrame. The separator occupies the middle column. Two input labels
therefore produce shape `(2, 3)`. With `expand=False`, the method instead
returns a Series of tuples. `.iloc[0]` retrieves the first tuple by position.

| Input | Before `:` | Separator | After `:` |
|---|---|---|---|
| `"Hill:IR"` | `"Hill"` | `":"` | `"IR"` |
| `"Gate:RF"` | `"Gate"` | `":"` | `"RF"` |
| `"Gate:RF:2"` | `"Gate"` | `":"` | `"RF:2"` |
| `"Ramp"` | `"Ramp"` | `""` | `""` |

Only the first colon acts as the separator, so `"RF:2"` stays
together. The labels `"Ramp:"` and `"Ramp"` both have an empty channel.
Check the middle component to distinguish them. It contains `":"`
for `"Ramp:"` and `""` when there is no separator.

### Translate rows into identifiers

Use the **description** field to search for the literal mark `A.1`.
In a second export, pod 27 has the
uppercase mark and pod 19 is absent. Two pods can carry identical marks,
so returning their descriptions would leave the technician without
their IDs. Use the Boolean mask from `contains` to select the matching
labels from the Series index. The expression `codes.index[mask]`
keeps each label whose corresponding flag is true. Read the two
snippets from left to right, starting with this Series.

```python
import pandas as pd

codes = pd.Series(["A.1", "AB1", "A.1"], index=[53, 11, 27])
```

::::{grid} 1 1 2 2
:gutter: 3
:class-container: comparison-grid

:::{grid-item-card} What the method supplies
:class-card: comparison-card

```python
mask = codes.str.contains(
    "A.1", regex=False, na=False
)
print(mask.tolist())
```

Python output

```text
[True, False, True]
```

One decision per description.
:::
:::{grid-item-card} What the caller requests
:class-card: comparison-card

```python
ids = codes.index[mask].tolist()
print(ids)
```

Python output

```text
[53, 27]
```

Only the IDs with true flags remain.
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

The Series index holds pod IDs. The function uses the literal search, then
returns the labels at true positions. Predict which IDs will
appear in the first printed list. Then change the index to
`[700, 200, 500]` without changing the descriptions.
:::

```{code-cell} python
import pandas as pd

def flagged_pods(codes, marker):
    hit = codes.str.contains(marker, regex=False, na=False)
    return codes.index[hit].tolist()

pods = pd.Series(["A.1", "AB1", "A.1"], index=[53, 11, 27])
print(flagged_pods(pods, "A.1"))
print(pods.tolist())
```

Expected output

```text
[53, 27]
['A.1', 'AB1', 'A.1']
```

<figure id="df-mask" class="df-trace" aria-label="What survives a Boolean selection?">
<figcaption>What survives a Boolean selection?</figcaption>
<div class="df-line">
<div class="df-step"><strong>Descriptions</strong>
<table aria-label="Descriptions"><thead><tr><th scope="col">Position</th><th scope="col">ID</th><th scope="col">Mark</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">0</th><td>53</td><td>A.1</td></tr><tr><th scope="row">1</th><td>11</td><td>AB1</td></tr><tr class="df-match"><th scope="row">2</th><td>27</td><td>A.1</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">→</span>
<div class="df-step"><strong>Literal search</strong>
<table aria-label="Literal search"><thead><tr><th scope="col">ID</th><th scope="col">Flag</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">53</th><td>True</td></tr><tr><th scope="row">11</th><td>False</td></tr><tr class="df-match"><th scope="row">27</th><td>True</td></tr></tbody></table></div>
<span class="df-arrow" data-down="" aria-hidden="true">→</span>
<div class="df-step"><strong>Returned list</strong>
<table aria-label="Returned list"><thead><tr><th scope="col">Position</th><th scope="col">ID</th></tr></thead>
<tbody><tr class="df-match"><th scope="row">0</th><td>53</td></tr><tr class="df-match"><th scope="row">1</th><td>27</td></tr></tbody></table></div>
</div>
<div class="df-lesson">Pod 27 moves from position 2 to position 1. Its ID remains 27.</div>
</figure>

For a second example, see labels and masks on page 1 of the
{download}`CS 212 pandas reference <downloads/pandas-cheat-sheet.pdf>`.

Positions 0 and 2 match. The first print shows the IDs at those
positions, `[53, 27]`. Changing the index gives `[700, 500]`.
The second print still shows `["A.1", "AB1", "A.1"]`.

If line 5 used `codes[hit].tolist()`, the technician would receive
`["A.1", "A.1"]`. Those values describe the same mark on two pods.
The IDs tell the technician which physical pods to pull.

Keep the adapter narrow. Require a text Series indexed by pod ID,
accept a literal marker and return matching labels in source order.
Test the adapter directly with a short Series, without reading a file
or displaying a report. If two matching rows carry the same ID, the
current function returns that ID twice. Document that behavior so a
caller knows whether to expect repeats.

### Check how a parser represents failure

The technician has the IDs. Before reporting how long each selected
pod ran, check its start and end timestamps. What should the report
do if the end date reads `2025-02-29`?

Read the **Raises** and **Returns** sections together. Recall
{ref}`the leap-year test in Lesson 22 <l22-parse-dates>`. Passing
that impossible date to `pd.to_datetime` with `errors="raise"`
interrupts the call. With `errors="coerce"` the result is a missing
timestamp. Keep the pod ID so the technician can investigate why
the duration is missing.

### Check which units a method returns

Subtracting two valid timestamps gives a `Timedelta`, an interval.
Suppose pod 53 ran from 08:00:00 one day until 08:00:01 the next.
Build that interval directly with `pd.Timedelta(days=1, seconds=1)`.
Which result includes the 86,400 seconds in the full day?

Use the method `.total_seconds()` for the entire interval and the
attribute `.seconds` for the seconds component after counting full days.

```{code-cell} python
import pandas as pd

delta = pd.Timedelta(days=1, seconds=1)
print(delta.total_seconds())
print(delta.seconds)
```

Expected output

```text
86401.0
1
```

The first result includes the full day. The attribute
`delta.seconds` gives only the one second left after counting full
days. The two answers agree for a short interval of whole seconds,
which makes a longer interval a useful test.

[pandas · Total seconds in an interval](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Timedelta.total_seconds.html)

### Separate a prefix from a search

A reviewer proposes a shortcut for choosing which pods reach the
report. They use `startswith("A.1")` to test only the **beginning**
of each description. The technician needs the literal mark `A.1`
**anywhere** in the description. Which of the three test labels
below would make the shortcut leave out a required pod?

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

Expected output

```text
   prefix  anywhere
0    True      True
1   False      True
2   False     False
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
def flagged_pods(codes, marker):
    """Return pod IDs in input order for a literal, case-sensitive match.

    The Series index holds pod IDs. Ignore missing descriptions.
    Preserve repeated IDs when more than one row matches.
    """
    hit = codes.str.contains(marker, regex=False, na=False)
    return codes.index[hit].tolist()
```

The docstring describes the matching rule but leaves the empty
marker unspecified. With `marker=""`, every nonmissing description
matches. A blank search could send the technician every pod with
a description. If the technician must supply a mark, have the caller
reject an empty string before searching and document that precondition.

### Leave a small contract at the boundary

The technician’s report pairs a pod ID with its test duration in
**minutes**. The search adapter already supplies the IDs. A second
adapter can take each valid interval and divide `delta.total_seconds()`
by 60. Give the result a name that carries its unit, such as
`elapsed_minutes`, so every chart and report uses the same conversion.
For a 90-second interval the adapter should deliver 1.5 minutes. A whole-minute display may round for
the reader, but rounding in the adapter would lose the half minute for
every other caller.

(l25-preview-standardscaler)=
## Read the documentation for a new package

**Instructor demonstration · No installation for this lesson.** The
technician has found the right pods and checked their timestamps.
How unusual are the readings? This is a chance to practice the same
documentation checks on a new package. You will use the technique
again in {ref}`Lesson 31 <setup-31>` when you compare vehicles with
measurements in different units.

Suppose we want to express a measurement as its
distance above or below a reference mean in standard deviations.
A reading at the mean should become zero. A reading one standard
deviation above it should become one. Use the same reference for
tomorrow's measurements so that a given value keeps its meaning.

Read the [StandardScaler reference for scikit-learn 1.7.2](https://scikit-learn.org/1.7/modules/generated/sklearn.preprocessing.StandardScaler.html)
as a programmer. First identify the names, then find what the object
remembers between calls.

| Where to look | What you learn | Decision in the example |
|---|---|---|
| Page heading and import example | The package is distributed as `scikit-learn`. The import starts with `sklearn`. | Import the class from its `preprocessing` module. |
| Constructor | `StandardScaler()` makes an object. Its defaults center and scale each column. | Keep this object for later calls. |
| `fit(X)` parameters | The shape is (samples, features). Each sample is a row. A feature is a measurement column. | Use `[[2], [4]]` for two observations of one feature. |
| Attributes | `mean_` and `scale_` hold one reference value per column after fitting. The final underscore belongs to the name. | Inspect the first entry of each with `[0]`. |
| `transform(X)` return value | For these lists, the method returns an array with the input dimensions. | Read `[0, 0]` as row zero, column zero. |

Use the same flight test. Pod 53 measures vibration amplitude in
millimetres. The technician has two reference readings and one
later observation.

| Run | Role | Amplitude (mm) |
|---|---|---:|
| A | Reference | 2 |
| B | Reference | 4 |
| C | New observation | 5 |

Only A and B set the reference. The mean is 3. Both values are one
unit from 3, so the scale used here is 1. Subtract 3 and divide by 1.
Predict the results for 2, 4 and a new measurement of 5.

```python
from sklearn.preprocessing import StandardScaler

reference = [[2], [4]]
scaler = StandardScaler()
scaler.fit(reference)
print(scaler.mean_[0], scaler.scale_[0])
print(scaler.transform(reference).tolist())
print(scaler.transform([[5]])[0, 0])
```

Instructor demonstration output

```text
3.0 1.0
[[-1.0], [1.0]]
2.0
```

`fit` measures the reference and stores the results on `scaler`.
`transform` uses those stored numbers. If you insert `scaler.fit([[5]])`
before the last line, the new reference mean is 5. That same measurement
now becomes `0.0`. The call succeeds, but you changed the comparison.
Remove the extra fit and rerun the entire example to restore the original
reference.

A second probe tests the input contract. `[2, 4]` lacks a row dimension
and raises `ValueError` here. `[[2, 4]]` describes **one** sample with
**two** features. A caller expecting two observations should check
the input shape before interpreting the result.

## Diagnose an unfamiliar call

| Symptom | First check | A small test to isolate the cause |
|---|---|---|
| Module cannot be imported | Interpreter and installed version | Run `import sys` and `print(sys.executable)` in both Python sessions. Compare the paths. |
| Attribute missing | Receiver and type | Inspect one column and the table separately. |
| Unexpected keyword | Installed method's signature | Compare `help(method)` to the documentation version. |
| Unexpected number of columns | Output representation | Change only the expansion option on a two-row sample. |
| Plausible but wrong result | Units, row labels, ties and defaults | Supply one case where two interpretations disagree. |

:::{dropdown} Optional homework check · Why do two charts change together?

If two charts change when you edit just one, isolate the issue in
a scratch notebook. Rebuild the {ref}`Lesson 24 site chart <l24-change-an-axis-without-editing-the-table>`
with one morning reading per site. Use `help(fig.update_yaxes)` to
look up the range option. Predict which printed value will change.

```python
import plotly.express as px

fig = px.bar(x=["Gate", "Hill", "Ramp"], y=[18, 21, 24])
fig.update_yaxes(range=[0, 30])
print(fig.data[0].y.tolist(), fig.layout.yaxis.range)
fig.update_yaxes(range=[15, 30])
print(fig.data[0].y.tolist(), fig.layout.yaxis.range)
```

Notebook output

```text
[18, 21, 24] (0, 30)
[18, 21, 24] (15, 30)
```

The axis limits change. All three measurements stay fixed.

Suppose a colleague wants both scales on screen at once. Recall
{ref}`Lesson 12 on aliases <l12-trace-a-method-call-through-an-alias>`. If you write `trial = fig`, changing
`trial` also changes `fig`. Both names refer to one object.
Would the copying technique from {ref}`Lesson 4 <l04-which-objects-does-a-copy-share>` work here?

Try these lines in the next cell of the same scratch notebook.

```python
from copy import deepcopy

trial = deepcopy(fig)
print(list(fig.data[0].y))
print(list(trial.data[0].y))
```

Notebook output with Plotly 7.2.0

```text
[np.int64(18), np.int64(21), np.int64(24)]
['dtype', 'bdata']
```

The first line shows the three heights. Here `np.int64` denotes a
NumPy integer. The second lists dictionary keys,
`"dtype"` and `"bdata"`. Plotly has stored the numbers in an encoded
form. A caller expecting three numbers can no longer read them
the same way. Other figures can behave differently.

Investigate another option in the notebook. Can Plotly’s `Figure`
constructor start from an existing figure? Test two promises. You
should still be able to read the same three heights from both figures.
Changing the vertical range on the new figure alone should leave
`fig.layout.yaxis.range` at `(15, 30)`.
:::

(l25-test-a-recommendation-before-adopting-it)=
## Test a recommendation before adopting it

**Apply the same review to the HW6 travel desk.** The technician
needed every matching pod ID. The desk analyst needs every matching
hour. Recall that an affected event is an arrival or departure
that was interrupted or at least 15 minutes late.

The analyst can view arrivals, departures or both. In the chosen
view, highlight **every hour tied for the largest affected count**
without rearranging the chart. As with the pod search, an easy case
can make two different rules appear to agree. Use the next 12 minutes
to evaluate this instructor-written example of AI advice. For this
Level 1 practice, use the supplied suggestion. No live tool is needed.
Open `practice/lesson25.md` in HW6 and record your predictions and verdict
in `practice/lesson25.py`.

> Use `idxmax()`. It gives you every hour tied for the largest count.

### Predict the user’s answer · 2 minutes

| Local support hour | 07:00 | 08:00 | 09:00 |
|---|---:|---:|---:|
| Affected events | 8 | 12 | 12 |

In {ref}`Lesson 24 on plotted coordinates <l24-follow-a-row-into-the-figure>`,
a point’s position in a list could differ from its x coordinate.
The same distinction matters here. In the practice Series, the
first entry is at **position** `0`, its **index label** is hour `7`
and its **value** is `8` affected events. In the next column, `8`
is an hour. The label and the count have different units.

Write the labels a user expects to see highlighted. What should change
if the data arrive in reverse order? Decide whether the caller needs a
count, one label or a collection of labels.

### Read the contract · 3 minutes

Read [pandas 2.2.3 · Series.idxmax](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.idxmax.html).
Find the rule for equal values. A Series has a value and an index label
at each position. Here `8` can mean a count or an hour. Which does the
method promise? Predict the type as well as the value before you run it.

<p class="l01-practice"><strong>Try P25.1</strong> · In <code>practice/lesson25.md</code>, probe which label the operation returns.</p>

### Change only the order · 4 minutes

Recall {ref}`Lesson 17 on keeping labels aligned <swe-l17>`.
Reversing the observations moves each hour with its count. For
example, if the last hour moves to the front, its label stays the
same even though its new position is zero.

A **probe** is a small experiment that isolates one behavior. Reverse
whole rows so the counts stay paired with the same hours. In the reversed
input the first entry is hour 9 with 12 affected events and the last is
hour 7 with 8. The desk’s question has stayed the same. Record what
the method returns for each order before opening the self-check.

<p class="l01-practice"><strong>Try P25.2</strong> · In <code>practice/lesson25.md</code>, repeat the probe with the order reversed.</p>

:::{dropdown} Self-check after P25.2

The desk needs the hours 8 **and** 9. The maximum count is 12 in both
runs. The method returns the first label whose value reaches that maximum,
so it returns 8 in the original order and 9 after reversal. It followed its
documented rule both times.

Change the count at hour 9 to 11. Hour 8 is now the only leader, so the
method returns 8 in both orders. That easier case can check the value of
one label. It cannot show whether a second leader would be preserved.
:::

### Decide and defend · 3 minutes

Accept, revise or reject the recommendation for this caller. Cite one
line of evidence. State a different requirement for which the recommendation
would work. Now specify a regression test, including what stays fixed if
the rows arrive in another order.

<p class="l01-practice"><strong>Try P25.3</strong> · In <code>practice/lesson25.md</code>, create your own counterexample with a different set of labels.</p>

There are two different questions to settle before reusing an API.
Does the library follow its own contract? Does that contract meet the
caller’s need? Compare your recorded observations with both predictions.
A call that finishes without an exception can still answer a
different question from the one the user asked.

## Assignments and submission

Complete the critique in the **practice** file, including your prediction,
observations and decision. The graded adapter uses a different operation,
`Series.rank`. Read its documentation from `lesson25.md`. Decide how to
handle ties, preserve row labels and put the selected hours in clock order.
Keep those decisions separate from the code that marks the bars.

In practice, the Series index labels were hours. In the homework table,
`hour` is a column of its own. The row labeled `51` can describe hour
`19`. Check which identifier the caller needs at each step.

Use the same airport and direction view as the chart in Lesson 24. A peak
in arrivals can disappear when departures are included. Compare the
original and marked figures side by side. Changing the markings should
leave the original figure and the heights of the bars intact.

Apply the two checks from the site chart. Review
{ref}`Lesson 24 on changing a trace <l24-customize-one-trace-with-graph-objects>`.
A bar’s `marker` controls its appearance, including the pattern drawn
on its surface. After marking one chart, which properties would you
inspect on the original to detect an unintended change?

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Ungraded practice | `practice/lesson25.md` and `practice/lesson25.py` | `python check.py --practice 25` |
| Homework | `lesson25.md` and `lesson25.py` | `python check.py --lesson 25` |

Save before checking from the HW6 folder. For graded Level 3 work,
you may request feedback on your own reasoning. Record help in
`DOCUMENTATION.md` or enter `None` for this lesson. Commit and push
your graded work.

**Check 6 starts Lesson 26.** Review how to trace a CSV field through
a transformation, read a supplied method signature and choose an input
that exposes a default. **HW6 is due before class at Lesson 28.**
