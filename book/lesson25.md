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

**Complete the controlled PEX2 code review first.** During the 20-minute
individual review, use only the assigned excerpts, question data and
provided Python quick reference. Type your answers in the response
document. Keep the book and repository closed until the review ends.
No code execution, AI or collaboration is permitted.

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
| **API** (application programming interface) | The public operations a library or object offers and how to call them | Python’s string API includes `upper()`. Calling `"den".upper()` returns `"DEN"`. |
| **Receiver** | Object on which a method is called | In `"Gate".lower()`, the string `"Gate"` receives the request and the method returns `"gate"`. |
| **Signature** | The parameters a function accepts, their order and any default values | In `def total(prices, tax=0):`, you must provide prices. If you omit `tax`, the function uses zero. |
| **Contract** | Expected inputs, result and behavior at the boundaries | A function that returns the first element of a list promises to return `None` for `[]`. A caller can rely on that behavior when no records arrive. |
| **Literal** | Text that a search should match exactly | A literal search for `"v1.2"` finds those four characters in `"v1.2 beta"` and rejects `"v1x2"`. |
| **Regular expression** | A search pattern in which some characters have special meanings | In the pattern `v1.2`, the dot can stand for one character. Both `"v1.2"` and `"v1x2"` match. |
| **Adapter** | Code that translates one interface into another | A package returns a speed in meters per second. An adapter multiplies 10 by 3.6 to give a dashboard the 36 km/h it expects. |
| **Default** | A setting used when the caller omits an argument | With `def greet(name="Guest"):`, calling `greet()` uses `"Guest"` for the name. |
| **Counterexample** | One input that disproves a claim | The claim “sorting always changes a list” fails for `[1, 2]`. Its values are already in order. |

### Keywords, functions and methods

The examples use {ref}`pandas 2.2.3 <setup-17>`. The name `pd` comes
from `import pandas as pd`. Recall the special method `__init__` from
{ref}`Lesson 12 on dunder methods <l12-how-python-calls-dunder-methods>`. A **dunder** name can also hold data.
`pd.__name__` and `pd.__version__` are module attributes containing
strings. Read them without parentheses.

| Inspection target | Tool | Example and effect |
|---|---|---|
| Import and alias | `import pandas as pd` | Python loads pandas and binds it to the name `pd`, so `pd.Series([4])` creates a Series with one value. |
| Installed package | `pd.__name__`, `pd.__version__` | After `import pandas as pd` in the course environment, these attributes give `"pandas"` and `"2.2.3"`. Use the version to choose the matching documentation. |
| Result type and dimensions | `type(result)`, `result.shape` | If `result` is a pandas Series containing `True` and `False`, the first expression identifies the Series class. The second gives `(2,)`, one dimension with two entries. |
| Available attribute | `hasattr(codes, "name")` | For an unnamed pandas Series `codes`, the result is `True`. The attribute exists even though `codes.name` is `None`. |
| Callable object | `callable(codes.str.contains)` | For a text Series `codes`, `.str` provides string operations. The search method `contains` is callable, so the result is `True`. Testing the Series itself with `callable(codes)` gives `False`. |
| Accepted arguments | `help(codes.str.contains)` | For a text Series `codes` in pandas, pass the method itself to `help`. Python displays documentation including the `regex` option without running a search. |

### Read a method chain

An **accessor** gives a Series a group of operations for a particular
kind of value. With a text column, `.str` provides string methods.
With timestamps, `.dt` provides date and time operations.

As in {ref}`Lesson 11 on method calls <l11-locate-the-operation-before-making-the-call>`,
you can refer to a method before calling it. Suppose the pandas Series
`codes` holds two text labels, `"X1"` and `"B2"`. Stop at `codes.str.contains`
to give `help` the method itself. Add parentheses and an argument to
search both labels.

| Expression | Example and effect |
|---|---|
| `codes.str` | For a pandas Series `codes` holding text, this accessor gives you string operations. For example, `codes.str.lower()` turns `"X1"` into `"x1"` in the returned Series. |
| `codes.str.contains` | For a pandas Series `codes` of text, this gives the search method. Save it as `find = codes.str.contains` to call it later with `find("X")`. |
| `codes.str.contains("X")` | For a pandas Series `codes` with `"X1"` at ID 53 and `"B2"` at ID 11, pandas tests each string and returns a Series with `True` at 53 and `False` at 11. |
| `result.tolist()` | For a pandas Series `result` with `True` at ID 53 and `False` at ID 11, this returns `[True, False]` in row order. The list omits the IDs. |

A **keyword argument** identifies a parameter by name.
In `codes.str.contains("v1.2", regex=False)`, the first argument supplies
the search text. The keyword `regex=False` makes the dot a literal
period. Without that option, pandas uses a {ref}`regular expression <l25-read-a-signature-alongside-its-documentation>` by default. The dot can then match the x in `"v1x2"`.

(l25-review-apis)=
## Evaluate an unfamiliar operation

In Lesson 24, a chart could look reasonable even when you swapped
its axes. A library call can also succeed and answer the wrong
question. Write down the answer your caller needs before reading the
method’s signature. Then choose an input where two plausible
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

The technician wants `[53]` for this sample. A search method might
give you `[True, False, False, False]`. To recover pod 53, you need
the IDs in the same order as those four decisions.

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

# Check the loaded module and look for the Series text accessor.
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
- **Object** · A Series provides `.str` for string operations on each value. Replace `pd.Series` with `pd.DataFrame` to see `False`. If a DataFrame called `pods` holds the export, select `pods["description"]` to get a Series before using `.str`.

Finding `.str` settles where to look. The next question is how the
search treats the dot in `"A.1"`. It could mean a printed period or
stand for a character such as the B in pod 11’s `"AB1"`.

(l25-read-a-signature-alongside-its-documentation)=
### Read a signature alongside its documentation

Inspect the method on a short Series. Compare the signature in Live
Code with the one in your VS Code notebook if the versions differ.
Pass `codes.str.contains` to `help` without calling it. Writing
`help(codes.str.contains("A.1"))` would run the search first and
show help for the returned Series.

```{code-cell} python
import pandas as pd

# A text Series gives access to pandas string methods.
codes = pd.Series(["A.1", "AB1", None])

# Pass the method itself so Python displays its documentation.
help(codes.str.contains)
```

The first part of the help text identifies the method. Here is the
parameter list from pandas 2.2.3, wrapped to fit the page.

```text
Help on method contains in module pandas.core.strings.accessor:

contains(pat, case: 'bool' = True, flags: 'int' = 0,
         na=None, regex: 'bool' = True)
```

The parameter `pat` has no default, so you must supply a search
pattern. In `case: 'bool' = True`, `case` is the parameter, `'bool'`
hints at the type and `True` is the default. To ignore capitalization,
write `case=False` in the call. Leave out the type hint.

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

Run the cell as written. Set `regex=False` and rerun. Compare the
second flag, for `"AB1"`. Keep `regex=False` and change `case` to `False`.
What happens to the third flag, for `"a.1"`?
:::

```{code-cell} python
import pandas as pd

# Include punctuation, a letter, a change of case and a gap.
codes = pd.Series(["A.1", "AB1", "a.1", None])

# Search for a pattern and treat missing labels as nonmatches.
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
If you tried only `"A.1"`, all three searches would pass. The near
miss `"AB1"` exposes the punctuation rule. The lowercase `"a.1"`
exposes the capitalization rule.

**Which search would notice a correction to pod 11?** Run both
searches on the original descriptions first. In this cell, the Series index holds
the pod IDs. Each search keeps that index, and `.sum()` adds one
for every `True`.
Keep the flags as well as the count so you can trace a difference
back to a specific pod.

```{code-cell} python
import pandas as pd

# Keep each pod ID as the row label for its description.
codes = pd.Series(["A.1", "AB1", "a.1", None], index=[53, 11, 27, 19])

# Change one option and keep the test inputs fixed.
pattern = codes.str.contains("A.1", regex=True, na=False)
literal = codes.str.contains("A.1", regex=False, na=False)

# Count the true flags returned by each search.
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

In the Live Code cell, change pod 11’s `"AB1"` to `"A.1"` and rerun.
Both counts are now 2. Does that prove the two searches use the same
rule? Compare those counts with the original 2 and 1. Replacing
`"AB1"` removed the only description on which the searches disagreed.

## Adapt a result to its caller

The search returns one flag per description. The technician needs
the IDs of the pods to pull, in source order. A small function can
keep the pandas options and the selection rule together so that
other code can ask for IDs in a single call.

### Translate rows into identifiers

Use the **description** field to search for the literal mark `A.1`.
In a second export, pod 27 has the
uppercase mark and pod 19 is absent. Two pods can carry identical marks,
so returning their descriptions would leave the technician without
their IDs. Use the Boolean mask from `contains` to select the matching
labels from the Series index. The expression `codes.index[mask]`
keeps each label whose corresponding flag is true. Which IDs will the technician see
for the two `"A.1"` descriptions?

```{code-cell} python
import pandas as pd

# Use pod IDs as row labels, including repeated descriptions.
codes = pd.Series(["A.1", "AB1", "A.1"], index=[53, 11, 27])

# Treat the dot as punctuation.
mask = codes.str.contains("A.1", regex=False, na=False)

print(mask.tolist())

# Keep only the matching IDs.
ids = codes.index[mask].tolist()

print(ids)
```

Expected output

```text
[True, False, True]
[53, 27]
```

- **What the method supplies.** The first and third descriptions contain a printed dot. The middle one contains B, so its flag is `False`.
- **What the caller requests.** Positions 0 and 2 in `codes.index` hold 53 and 27. Those IDs tell the technician which pods to retrieve.

Use the same row order on both sides of `codes.index[mask]`.
`codes.index` is an Index object. It takes the Boolean values in
position order. In this example, `mask` comes directly from `codes`
and no rows move in between. If the Series may have been reordered,
use `codes.loc[mask].index` to align the flags by their unique labels
before reading the selected IDs.

For example, keep the original `mask` and set `ordered = codes.sort_index()`.
The new order is `[11, 27, 53]`. `ordered.index[mask]` takes the
first and third positions and gives IDs 11 and 53, including a pod
with `"AB1"`. `ordered.loc[mask].index` follows the original labels
and gives IDs 27 and 53 in the new order. For the technician’s list,
keep the original order throughout.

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
    # Search for the exact text, treating gaps as nonmatches.
    hit = codes.str.contains(marker, regex=False, na=False)

    # Read the matching IDs from the index in input order.
    return codes.index[hit].tolist()

# Give two different pods the same description.
pods = pd.Series(["A.1", "AB1", "A.1"], index=[53, 11, 27])

# Compare the returned IDs with the original descriptions.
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

**Positions 0 and 2 match. Which pod IDs should the technician see?**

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

For example, if the first and last rows both describe pod 53, the
same two flags would return `[53, 53]`. Document whether the caller
should expect repeated IDs. Before accepting the adapter, check the
word **anywhere** in the technician’s request.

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

# Place the marker at different positions in the text.
labels = pd.Series(["A.1-X", "C-A.1", "A-1"])

# Compare the starting position with all positions.
prefix = labels.str.startswith("A.1")
anywhere = labels.str.contains("A.1", regex=False)

# Show both tests side by side for each description.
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

**Must the entire label match?** Use `labels == "A.1"` to compare
each complete string with the marker. All three labels give `False`.
Even `"A.1-X"` has extra characters. The dot has no special meaning
in an equality test.

### Document the decision

A useful note tells the next programmer enough to reproduce the
choice. The dependency version belongs in the environment description.
Put the behavior a caller depends on next to the function. If a pod
appears twice in the index, should its ID appear twice in the result?

```{code-cell} python
import pandas as pd

def flagged_pods(codes, marker):
    """Return pod IDs in input order for a literal, case-sensitive match.

    The Series index holds pod IDs. Ignore missing descriptions.
    Preserve repeated IDs when more than one row matches.
    """

    # Use a literal search and explicitly exclude missing labels.
    hit = codes.str.contains(marker, regex=False, na=False)

    # Filter the index so each match keeps its original ID.
    return codes.index[hit].tolist()

# Pod 53 has two matching records. Pod 19 has no description.
codes = pd.Series(["A.1", None, "AB1", "A.1"], index=[53, 19, 11, 53])
print(flagged_pods(codes, "A.1"))
```

Expected output

```text
[53, 53]
```

Both matches for 53 survive. What happens if the technician leaves
the search box blank? The docstring says nothing about an empty
marker. Try `flagged_pods(codes, "")`. Every nonmissing description
matches, including `"AB1"`, so the result is `[53, 11, 53]`. If the technician must supply a
mark, have the caller reject an empty string before searching and
document that requirement.

(watch-for-a-change-in-shape)=
### Check whether an option changes the result type

A second field on each selected pod describes its site and channel.
`Hill:IR` names the infrared channel at Hill. `Gate:RF` names the radio
channel at Gate. The technician needs site and channel separately.
For a Series named `labels`, `labels.str.partition(":")` splits
each entry at the first colon. The result has three parts, the
site, the separator itself and the channel. The `expand` option
determines where those parts appear.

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

# Each label has a site and a sensor type separated by a colon.
labels = pd.Series(["Hill:IR", "Gate:RF"])

# Split at the first colon with and without expansion.
columns = labels.str.partition(":")
tuples = labels.str.partition(":", expand=False)

# Check the table dimensions and inspect the first tuple.
print(columns.shape)
print(tuples.iloc[0])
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

### Check how a parser represents failure

The technician also needs to know how long each selected pod ran.
Check its start and end timestamps. What should the report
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

# Choose an interval that spans a whole day plus one second.
delta = pd.Timedelta(days=1, seconds=1)

# Compare the total duration with the seconds attribute.
print(delta.total_seconds())
print(delta.seconds)
```

Expected output

```text
86401.0
1
```

The method counts 24 × 60 × 60 + 1 = 86,401 seconds. The attribute
`delta.seconds` gives the one second left after counting full days.
Replace `days=1` with `days=0`. Both results now describe the same
duration, `1.0` and `1` seconds. A test confined to short runs would
miss the lost day.

[pandas · Total seconds in an interval](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Timedelta.total_seconds.html)

(leave-a-small-contract-at-the-boundary)=
### Specify the adapter’s inputs and outputs

The technician’s report pairs a pod ID with its test duration in
**minutes**. The search adapter already supplies the IDs. A second
adapter can take each valid interval and divide `delta.total_seconds()`
by 60. Give the result a name that carries its unit, such as
`elapsed_minutes`, so every chart and report uses the same conversion.
For a 90-second interval the adapter should deliver 1.5 minutes.
A whole-minute display may round for the reader. Rounding in the
adapter would lose the half minute for every other caller.

(l25-preview-standardscaler)=
## Read the documentation for a new package

**Instructor demonstration · No installation for this lesson.**
The technician has located the pods and checked their timestamps.
Pod 53 also measures vibration amplitude in millimetres. How far
is a new reading from the average of two earlier tests?
A `StandardScaler` object stores the reference mean and a measure
of spread called the **standard deviation**. You can then express
a new reading’s distance from the mean in standard deviations.
You’ll use this idea to compare measurements in different units
in {ref}`Lesson 31 <setup-31>`.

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

The technician uses runs A and B to establish the reference for
pod 53. Run C supplies a new reading to compare against it.

| Run | Role | Amplitude (mm) |
|---|---|---:|
| A | Reference | 2 |
| B | Reference | 4 |
| C | New observation | 5 |

The reference mean is (2 + 4) ÷ 2 = 3 mm. Both readings are exactly
1 mm from the mean, so the scale used by `StandardScaler` is 1 mm.
The call to `fit` saves those two numbers. Each call to `transform`
subtracts the saved mean and divides by the saved scale.
Predict the results for 2, 4 and a new measurement of 5. Compare
your prediction with the instructor’s run using scikit-learn 1.7.2.

```python
from sklearn.preprocessing import StandardScaler

# Fit one feature using two reference observations.
reference = [[2], [4]]
scaler = StandardScaler()
scaler.fit(reference)

# Inspect the learned center and scale, then transform the inputs.
print(scaler.mean_[0], scaler.scale_[0])
print(scaler.transform(reference).tolist())

# Transform another point with the current fitted scale.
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

**Predict a change to the demonstration.** What would happen if the
instructor inserted `scaler.fit([[5]])` before the last line?
That second `fit` replaces the reference with a single reading of 5.
The mean is now 5 and there is no spread. For a constant column,
`StandardScaler` uses a scale of 1, so the result is (5 − 5) ÷ 1 =
`0.0`. The new observation is now compared with itself. Using the
original reference gave `2.0` for the same observation. Two
reference readings illustrate the calculation. More evidence would
be needed to call a vibration unusual for this pod.

**Check the input shape.**

- `[2, 4]` lacks a row dimension and raises `ValueError`.
- `[[2, 4]]` means one sample with two features.
- `[[2], [4]]` means two samples with one feature.

(l25-test-a-recommendation-before-adopting-it)=
## Test a recommendation before adopting it

When several inputs can tie, check how many answers the caller
needs. The technician needed every matching pod ID. A travel desk
analyst needs every matching hour. Recall that an affected event is an arrival or departure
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
(predict-the-users-answer)=
### Distinguish positions, labels and values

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
(read-the-contract)=
### Check the documented tie rule for idxmax()

Read [pandas 2.2.3 · Series.idxmax](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.idxmax.html).
Find the rule for equal values. A Series has a value and an index label
at each position. Here `8` can mean a count or an hour. Which does the
method promise? Predict the type as well as the value before you run it.

<p class="l01-practice"><strong>Try P25.1</strong> · In <code>practice/lesson25.md</code>, probe which label the operation returns.</p>

(change-only-the-order-4-minutes)=
(change-only-the-order)=
### Test whether row order changes the result

Here a **probe** is a small test of one behavior. Reverse whole rows,
keeping each count with its hour. Recall {ref}`Lesson 17 on keeping labels aligned <swe-l17>`.

- **First after reversal** · Hour 9 moves to position 0 with its 12 affected events.
- **Last after reversal** · Hour 7 still has 8 affected events.

The desk’s question stayed the same. Record the method’s result in
each order before opening the self-check.

<p class="l01-practice"><strong>Try P25.2</strong> · In <code>practice/lesson25.md</code>, repeat the probe with the order reversed.</p>

:::{dropdown} Self-check after P25.2

The desk needs the hours 8 **and** 9. The maximum count is 12 in both
runs. `idxmax()` returns a single index label, the first one whose
value reaches that maximum. The label is 8 in the original order and
9 after reversal. The method followed its documented rule both times.

Change the count at hour 9 to 11. Hour 8 is now the only leader, so the
method returns 8 in both orders. That easier case can check the value of
one label. It cannot show whether a second leader would be preserved.
:::

(decide-and-defend-3-minutes)=
(decide-and-defend)=
### Evaluate the method against the requirement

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

| Symptom | Likely cause | How to check |
|---|---|---|
| A module imports in the terminal but fails in the notebook | The two sessions use different Python environments. | Run `import sys` and `print(sys.executable)` in both sessions. Compare the paths. |
| The `.str` attribute is missing | The search received a table instead of a text Series. | Check `type` on the table and on the selected column. |
| A method rejects a keyword | The installed version has a different signature. | Compare `help(method)` with the documentation for the installed version. |
| Splitting text gives an unexpected number of columns | The `expand` setting changed the result type. | Change only `expand` on a two-row sample. Compare `type` and `.shape`. |
| A search for `"A.1"` finds extra records | The search treated the dot as part of a pattern. | Test `"AB1"` with `regex=True` and `regex=False`. |

:::{dropdown} Optional example · Why do two charts change together?

If two charts change when you edit just one, isolate the issue in
a VS Code scratch notebook with Plotly. Rebuild the {ref}`Lesson 24 site chart <l24-change-an-axis-without-editing-the-table>`
with one morning reading per site. Use `help(fig.update_yaxes)` to
look up the range option. Predict which printed value will change.

```python
import plotly.express as px

# Keep a record of the bar heights and the first axis range.
fig = px.bar(x=["Gate", "Hill", "Ramp"], y=[18, 21, 24])
fig.update_yaxes(range=[0, 30])
print(fig.data[0].y.tolist(), fig.layout.yaxis.range)

# Change the axis and check whether the data changed.
fig.update_yaxes(range=[15, 30])
print(fig.data[0].y.tolist(), fig.layout.yaxis.range)
```

Notebook output

```text
[18, 21, 24] (0, 30)
[18, 21, 24] (15, 30)
```

The second call to `update_yaxes` changes the lower limit from
0 to 15 on the existing figure. The trace still holds all three
measurements, `[18, 21, 24]`.

Suppose a colleague wants both scales on screen at once. Recall
{ref}`Lesson 12 on aliases <l12-trace-a-method-call-through-an-alias>`. If you write `trial = fig`, changing
`trial` also changes `fig`. Both names refer to one object.
Would the copying technique from {ref}`Lesson 4 <l04-which-objects-does-a-copy-share>` work here?

Try these lines in the next cell of the same scratch notebook.

```python
from copy import deepcopy

# Copy the whole figure so the trial can be inspected separately.
trial = deepcopy(fig)

# Compare the stored y values on the original and its copy.
print(list(fig.data[0].y))
print(list(trial.data[0].y))
```

Notebook output with Plotly 7.2.0

```text
[np.int64(18), np.int64(21), np.int64(24)]
['dtype', 'bdata']
```

The first line shows the three heights. Here `np.int64` denotes a
NumPy integer. The second lists two dictionary keys,
`"dtype"` and `"bdata"`. Plotly has stored the numbers in an encoded
form. A caller expecting three numbers can no longer read them
the same way. Other figures can behave differently.

For this chart in Plotly 7.2.0, try `import plotly.graph_objects as go`
and `trial = go.Figure(fig)`. Check two promises separately.

1. Compare `fig.data[0].y.tolist()` and `trial.data[0].y.tolist()`. Both should give `[18, 21, 24]`. This catches a change in how the heights are stored.
2. Run `trial.update_yaxes(range=[0, 30])`. Check that `fig.layout.yaxis.range` remains `(15, 30)`. This catches an alias such as `trial = fig`.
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
method signature and choose an input that exposes a default. After
the check, you’ll connect a user’s selection to a function and trace
which results need to change.

(l25-beyond)=
## Beyond the Lesson

<details class="beyond-lesson" id="beyond-25">
<summary><strong>Can a closer match be a worse suggestion?</strong><span>Optional · Ungraded · 3 min</span></summary>

A flight test tool reads measurements from sensor pod 53. When a
technician requests an unknown field, the tool suggests a similar name.
Here is one record from the pod.

| `pod_id` | `altitude_m` | `speed_mps` |
|---:|---:|---:|
| 53 | 2400 | 135 |

Two requests fail. In `altitdue_m`, the technician swapped the **u**
and **d**. In `altitude_km`, the technician wants kilometers.
The pod reports altitude in meters.

Python’s `difflib` module includes `get_close_matches`. It compares
the **spelling** of a requested name with a list of choices.
`n=1` asks for at most one suggestion. The `cutoff` is the minimum
similarity score, from 0 to 1. A score of 1 means the strings match
exactly. An empty list means no choice reached the cutoff.

**Predict** which requests will receive a suggestion at `0.90`.

```{code-cell} python
from difflib import get_close_matches

# Use the valid column names as candidates for a close match.
fields = ["pod_id", "altitude_m", "speed_mps"]
cutoff = 0.90

# Request the closest name only if it meets the cutoff.
for name in ["altitdue_m", "altitude_km"]:
    matches = get_close_matches(name, fields, n=1, cutoff=cutoff)
    print(name, "->", matches)
```

Expected output

```text
altitdue_m -> ['altitude_m']
altitude_km -> ['altitude_m']
```

<figure class="lesson-fork">
<figcaption>Both requests point to <code>altitude_m</code>. What should the tool do?</figcaption>
<div>
<div><strong>Spelling error</strong><span>Confirm the intended field. The technician can use the reading of 2,400 meters directly.</span></div>
<div><strong>Different units</strong><span>Confirm the requested units. Divide 2,400 by 1,000 to report 2.4 kilometers.</span></div>
</div>
</figure>

**Try it.** Raise `cutoff` to `0.95`. Which suggestion survives?

<details class="beyond-answer">
<summary>Check your prediction</summary>

```text
altitdue_m -> []
altitude_km -> ['altitude_m']
```

The real typo scores 0.90. The request for kilometers scores about
0.952 because deleting just the `k` produces `altitude_m`.
The stricter cutoff keeps the suggestion that needs a unit conversion.
Using the suggested value unchanged would report 2,400 km for an
altitude of just 2.4 km.

A similarity score can help you find a field to look up. Check its
meaning and units in the API documentation before using the value.

</details>

[Python · difflib.get_close_matches](https://docs.python.org/3.11/library/difflib.html#difflib.get_close_matches)

</details>
