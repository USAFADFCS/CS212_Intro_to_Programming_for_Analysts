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

Here `obj` is the object you want to inspect, `codes` is a Series of
text labels and `result` is the value returned by a call. For example,
`result = codes.str.contains("X")` checks each label for the letter X.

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

**Search by object and behavior.** For a text Series, search the pandas
documentation for “Series contains string”. Compare the first sentence
of each candidate.

<figure class="lesson-fork">
<figcaption>The requirement says “anywhere”. Can a mark appear in the middle?</figcaption>
<div>
<div><strong><code>str.startswith</code></strong><span>Checks the beginning only. A prefix before the mark would hide it.</span></div>
<div><strong><code>str.contains</code></strong><span>Can find the mark farther into the description. Check its defaults next.</span></div>
</div>
</figure>

**Match the documentation to the kernel.** Run `import pandas as pd`
and `print(pd.__version__)` in the notebook you will use. Choose
**2.2.3** for the course. If a search opens another release, switch
versions or use local `help`. Live Code may use a different environment.
Check your VS Code notebook before changing packages.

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

- **Module** · `pd` is a local alias. The module’s `__name__` stays `"pandas"`.
- **Object** · A Series provides `.str` for string operations on each value. Replace `pd.Series` with `pd.DataFrame` to see `False`. For `pods`, first select a text column such as `pods["description"]`.

The method’s parameters determine how a search treats the dot.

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

In `case: 'bool' = True`, `case` is the parameter, `'bool'` hints at
the type and `True` is the default. To override it, write `case=False`
in the call. Leave out the type hint.

Open [Series.str.contains for pandas 2.2.3](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.str.contains.html).
Scan the page in this order.

<figure class="lesson-flow">
<figcaption>Which parts of the documentation settle the question?</figcaption>
<ol>
<li><strong>Parameters</strong><span>Find the required pattern <code>pat</code>. Check what <code>regex</code> does with punctuation and <code>na</code> does with gaps.</span></li>
<li><strong>Returns</strong><span>Expect a Series with one result per input label.</span></li>
<li><strong>Examples</strong><span>Find punctuation. Would that example distinguish <code>"A.1"</code> from <code>"AB1"</code>?</span></li>
</ol>
</figure>

<div class="syntax-strip" role="group" aria-label="The pandas 2.2.3 contains method requires pat. The other four parameters have defaults."><code><span class="syntax-iterate">codes.str</span>.contains(<span class="syntax-select">pat</span>, case=True, flags=0, na=None, <span class="syntax-result">regex=True</span>)</code><div class="syntax-key"><span class="syntax-iterate">receiver</span><span class="syntax-select">required pattern</span><span class="syntax-result">default interpretation</span></div></div>

| Parameter | Meaning in this call | Input that exposes the choice |
|---|---|---|
| `pat` | Required search text or pattern | `"A.1"` |
| `case` | Distinguish uppercase and lowercase | `"a.1"` |
| `na` | Flag to use for missing entries | `None` |
| `regex` | Interpret the search as a pattern when true | `"AB1"` |

In the pandas 2.2.3 signature, `=` indicates a default. Leave `flags`
at zero for standard pattern settings. With `na=None`, the missing
result depends on the input dtype. Set `na=False` for one Boolean
decision per pod.

| Same pattern `"A.1"` | Meaning of the dot | Does `"AB1"` match? |
| --- | --- | --- |
| `regex=True` | Any single character except a newline by default. | Yes |
| `regex=False` | A printed dot. | No |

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

`Hill:IR` names the infrared channel at Hill. `Gate:RF` names the radio
channel at Gate. The technician needs site and channel separately.
`partition(":")` splits at the first colon and keeps the separator.

<figure class="lesson-fork">
<figcaption>Where do the three parts go?</figcaption>
<div>
<div><strong>Default</strong><span>Three columns in a DataFrame. Check <code>.shape</code>.</span></div>
<div><strong><code>expand=False</code></strong><span>One tuple per row of a Series. Read the first with <code>.iloc[0]</code>.</span></div>
</div>
</figure>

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

**Positions 0 and 2 match. What should travel back to the technician?**

| Return | Before relabeling | After relabeling |
| --- | --- | --- |
| Pod IDs | `[53, 27]` | `[700, 500]` |
| Matching values with `codes[hit].tolist()` | `["A.1", "A.1"]` | Same marks, no IDs |

The second print still shows `["A.1", "AB1", "A.1"]`. Two pods can
carry the same mark. Only their IDs tell the technician which to pull.

<figure class="lesson-flow">
<figcaption>Test the adapter without a file or display</figcaption>
<ol>
<li><strong>Input</strong><span>A literal marker and a text Series indexed by pod ID.</span></li>
<li><strong>Select</strong><span>Find matches in source order.</span></li>
<li><strong>Return</strong><span>Give the caller the matching labels. A repeated matching ID appears twice.</span></li>
</ol>
</figure>

Document whether the caller should expect those repeats.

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

**Instructor demonstration · No installation for this lesson.**
The technician has located the pods and checked their timestamps.
How unusual are the readings? The same technique helps you compare
vehicles in different units in {ref}`Lesson 31 <setup-31>`.

| Measurement | Distance from the reference mean in standard deviations |
| --- | --- |
| At the mean | 0 |
| One standard deviation above | +1 |
| One standard deviation below | −1 |

Use the same reference tomorrow so a given measurement keeps its meaning.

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

<figure class="lesson-flow">
<figcaption>A value of 5 measured against the original reference</figcaption>
<ol>
<li><strong><code>fit</code></strong><span>Measure 2 and 4. Store mean 3 and scale 1 on <code>scaler</code>.</span></li>
<li><strong><code>transform</code></strong><span>Reuse those settings for 5. The result is <code>(5 - 3) / 1 = 2</code>.</span></li>
</ol>
</figure>

**Change one call.** Insert `scaler.fit([[5]])` before the last line.
The mean shifts to 5 and the result to `0.0`. The call succeeds even
though the comparison changed. Remove the extra fit and rerun.

**Check the input shape.**

- `[2, 4]` lacks a row dimension and raises `ValueError`.
- `[[2, 4]]` means one sample with two features.
- `[[2], [4]]` means two samples with one feature.

(l25-test-a-recommendation-before-adopting-it)=
## Test a recommendation before adopting it

**Apply the same review to the HW6 travel desk.** The technician
needed every matching pod ID. The desk analyst needs every matching
hour. Recall that an affected event is an arrival or departure
that was interrupted or at least 15 minutes late.

**Requirement** · Highlight every hour tied for the largest affected
count in the selected view (arrivals, departures or both). Keep the
chart in its original order. An easy case can make two rules look identical.

**Level 1 practice · 12 minutes** · Evaluate the instructor-written AI
suggestion below. Use the supplied suggestion without a live tool.
Open `practice/lesson25.md` in HW6 and record predictions and your
verdict in `practice/lesson25.py`.

Spend two minutes predicting, three checking the contract, four testing
a change in order and three defending your decision.

> Use `idxmax()`. It gives you every hour tied for the largest count.

(predict-the-users-answer-2-minutes)=
### Predict the user’s answer

| Local support hour | 07:00 | 08:00 | 09:00 |
|---|---:|---:|---:|
| Affected events | 8 | 12 | 12 |

Recall {ref}`Lesson 24 on plotted coordinates <l24-follow-a-row-into-the-figure>`.
Read the first entry three ways.

| Position | Index label | Value |
| --- | --- | --- |
| `0` · first entry | `7` · hour | `8` · affected events |

In the next entry `8` is an hour. Check the units before interpreting a number.

Write the labels a user expects to see highlighted. What should change
if the data arrive in reverse order? Decide whether the caller needs a
count, one label or a collection of labels.

(read-the-contract-3-minutes)=
### Read the contract

Read [pandas 2.2.3 · Series.idxmax](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.idxmax.html).
Find the rule for equal values. A Series has a value and an index label
at each position. Here `8` can mean a count or an hour. Which does the
method promise? Predict the type as well as the value before you run it.

<p class="l01-practice"><strong>Try P25.1</strong> · In <code>practice/lesson25.md</code>, probe which label the operation returns.</p>

(change-only-the-order-4-minutes)=
### Change only the order

A **probe** isolates one behavior. Reverse whole rows, keeping each
count with its hour. Recall {ref}`Lesson 17 on keeping labels aligned <swe-l17>`.

- **First after reversal** · Hour 9 moves to position 0 with its 12 affected events.
- **Last after reversal** · Hour 7 still has 8 affected events.

The desk’s question stayed the same. Record the method’s result in
each order before opening the self-check.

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

(decide-and-defend-3-minutes)=
### Decide and defend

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

(diagnose-an-unfamiliar-call)=
## Troubleshooting

| Symptom | First check | A small test to isolate the cause |
|---|---|---|
| Module cannot be imported | Interpreter and installed version | Run `import sys` and `print(sys.executable)` in both Python sessions. Compare the paths. |
| Attribute missing | Receiver and type | Inspect one column and the table separately. |
| Unexpected keyword | Installed method's signature | Compare `help(method)` to the documentation version. |
| Unexpected number of columns | Output representation | Change only the expansion option on a two-row sample. |
| Plausible but wrong result | Units, row labels, ties and defaults | Supply one case where two interpretations disagree. |

:::{dropdown} Optional example · Why do two charts change together?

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

## Assignments and submission

**Practice** · Finish the critique with your prediction, observations
and decision. **Graded work** uses `Series.rank`. Read the documentation
linked from `lesson25.md`.

**Check the handoff.** In practice the index held hours. In homework,
row `51` can describe hour `19` because `hour` is a separate column.
Check the hours you selected against the tie rule in the assignment.
Compare the original and marked charts side by side. Did the original
figure or any bar height change? Review
{ref}`Lesson 24 on changing a trace <l24-customize-one-trace-with-graph-objects>`.

| Work in HW6 | Files | Check from the repository root |
|---|---|---|
| Ungraded practice | `practice/lesson25.md` and `practice/lesson25.py` | `python check.py --practice 25` |
| Homework | `lesson25.md` and `lesson25.py` | `python check.py --lesson 25` |

Save before checking from the HW6 folder. For graded Level 3 work,
you may request feedback on your own reasoning. Record help in
`DOCUMENTATION.md` or enter `None` for this lesson. Commit and push
your graded work.

**HW6 is due before class at Lesson 28.**

**Next lesson** · [Interactive analytical applications](lesson26.ipynb) begins with **Check 6**.
Review how to trace a CSV field through a transformation, read a supplied
method signature and choose an input that exposes a default.

(l25-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-25">
<summary><strong>Can you check a call without running it?</strong><span>Optional · Ungraded · 3 min</span></summary>

The technician wants sensor pod 53 to take a reading every quarter
second. That’s 250 milliseconds. Before sending a command, check
whether the API accepts the proposed arguments.

`inspect.signature(configure)` reads the
{ref}`parameter list <l25-read-a-signature-alongside-its-documentation>`.
The bare `*` makes `interval_ms` **keyword-only**. You must name it
in the call. The signature’s `bind` method tries to match each argument
to a parameter. If the match fails, it raises `TypeError`.

**Predict** whether either attempt will print `Sending command`.

```{code-cell} python
import inspect

def configure(pod_id, *, interval_ms):
    print("Sending command", pod_id, interval_ms)

sig = inspect.signature(configure)
try:
    sig.bind(53, 250)
except TypeError:
    print("Check the arguments")

plan = sig.bind(53, interval_ms=250)
print(plan.arguments)
```

Expected output

```text
Check the arguments
{'pod_id': 53, 'interval_ms': 250}
```

The first attempt supplies two positional arguments. Only `pod_id`
accepts one. The second attempt names the interval, so `plan.arguments`
shows the assignment. Neither attempt runs the body of `configure`.

**Try it.** Replace `interval_ms=250` with `interval_ms=0.25`. Will
`bind` catch the change in units?

<details class="beyond-answer">
<summary>Check your prediction</summary>

The dictionary now shows `'interval_ms': 0.25`. The arguments still
fit the signature. A quarter of a millisecond is one thousandth
of the requested interval. Check the units in the documentation
and test the conversion separately.

</details>

[Python · Signature.bind](https://docs.python.org/3.11/library/inspect.html#inspect.Signature.bind)

</details>
