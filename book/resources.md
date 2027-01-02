# Resources

## Downloads

{download}`Windows setup guide (PDF) <downloads/cs212-setup.pdf>`

Complete pages 1–2 before Lesson 1 and page 3 in class.

(course-syntax)=
## Syntax reminders

{download}`Python quick reference (PDF, 2 pages) <downloads/python-quick-reference.pdf>`

Core Python syntax for Blocks 1 and 2. Print both sides of one sheet.

{download}`CS 212 pandas reference (PDF, 3 pages) <downloads/pandas-cheat-sheet.pdf>`

Use page 1 for labels, positions and masks, page 2 for groups and joins,
and page 3 for conversion, missing values and CSV files.

The miniature tables in Block 3 adapt the highlighted rows in this
course reference and the before-and-after diagrams in the
[pandas Data Wrangling cheat sheet, pages 1–2](https://pandas.pydata.org/Pandas_Cheat_Sheet.pdf).
Follow the labels across the tables to see whether an operation keeps
an observation, changes it or combines it with other observations.

{download}`Plotly quick reference (PDF, 2 pages) <downloads/plotly-quick-reference.pdf>`

Page 1 shows how to build a figure and change its traces and axes.
Page 2 pairs 18 more charts with sample code and explains when to use each one.

For a check or programming assessment, use only the reference authorized
in the assessment instructions.

(readings-by-block)=
## Optional readings by block

| Block | Book | Sections to try |
|---|---|---|
| 2 · Software development | [Software Engineering: Standing on the Shoulders of Giants](https://www.swebook.org/) | {ref}`Design, testing and review by lesson <swe-by-lesson>` |
| 3 · Programming with data | [Learning Data Science](https://learningds.org/intro.html) | [Aggregation](https://learningds.org/ch/06/pandas_aggregating.html) · [Joins](https://learningds.org/ch/06/pandas_joining.html) · [Data quality](https://learningds.org/ch/09/wrangling_checks.html) · [Plotly](https://learningds.org/ch/11/viz_plotly.html) · [Exploration](https://learningds.org/ch/10/eda_guidelines.html) |
| 4 · Analytical applications | [Scientific Python Lectures](https://lectures.scientific-python.org/) | [Finding documentation](https://lectures.scientific-python.org/intro/help/help.html) · [Runge–Kutta methods](https://web.mit.edu/10.001/Web/Course_Notes/Differential_Equations_Notes/node5.html) · [Constraints](https://lectures.scientific-python.org/advanced/mathematical_optimization/index.html#optimization-with-constraints) · [Profiling](https://lectures.scientific-python.org/advanced/optimizing/index.html#profiling-python-code) |

For Block 3, read [SWEBook section 7.4.1 on pipes and filters](https://www.swebook.org/chapters/07-architectural-patterns/index.html#741-dataflow-pipelines--pipes-and-filters)
with Lesson 23. For Lesson 24 compare
[exploration and explanation](https://www.storytellingwithdata.com/blog/2014/04/exploratory-vs-explanatory-analysis),
[Tufte’s approach to quantitative graphics](https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/)
and [UC Davis on visual grouping](https://ucdavisdatalab.github.io/adventures_in_data_science/chapters/week05/data-visualization-principles.html).
Use the [Plotly histogram examples](https://plotly.com/python/histograms/) to try another bin width.

For {ref}`Lesson 28 <l28-sql>` and Block 4, see the [Python SQLite tutorial](https://docs.python.org/3.11/library/sqlite3.html#tutorial)
and [CP-SAT model and solver](https://developers.google.com/optimization/cp/cp_solver).

(swe-by-lesson)=
### SWEBook sections for Block 2

| Lesson | Worked example | Further reading |
|---|---|---|
| [L11](lesson11.ipynb) | {ref}`Changing the omission mark on two displays <swe-l11>` | [Modularity and information hiding](https://www.swebook.org/chapters/06-design-and-architecture/index.html#621-the-modularity-principle) · [Characterization tests](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#152-characterization-tests) · [Refactoring under green tests](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#153-refactoring-under-green-tests) |
| [L12](lesson12.ipynb) | {ref}`Designing a pen <l12-design>` · {ref}`Rejecting an invalid brush width <swe-l12>` | [Modularity and information hiding](https://www.swebook.org/chapters/06-design-and-architecture/index.html#621-the-modularity-principle) · [Representing a class](https://www.swebook.org/chapters/06-design-and-architecture/index.html#631-representing-a-class) |
| [L13](lesson13.ipynb) | {ref}`Drawing interchangeable tiles <swe-l13>` | [Design guidelines](https://www.swebook.org/chapters/06-design-and-architecture/index.html#623-design-guidelines-for-modules) · [Relationships between classes](https://www.swebook.org/chapters/06-design-and-architecture/index.html#632-relationships-between-classes) |
| [L14](lesson14.ipynb) | {ref}`Comparing a route index with a scan <swe-l14>` | [Test oracles](https://www.swebook.org/chapters/10-testing/index.html#1014-test-oracles-evaluating-the-response-to-a-test) |
| [L15](lesson15.ipynb) | {ref}`Testing a print job at the sheet limit <swe-l15>` | [Equivalence classes](https://www.swebook.org/chapters/10-testing/index.html#1041-equivalence-class-coverage) · [Boundary values](https://www.swebook.org/chapters/10-testing/index.html#1042-boundary-value-coverage) · [Regression tests](https://www.swebook.org/chapters/10-testing/index.html#1017-debugging-from-failure-to-regression-test) |
| [L16](lesson16.ipynb) | {ref}`Sharing a caption rule across two callers <swe-l16>` | [Coupling and cohesion](https://www.swebook.org/chapters/06-design-and-architecture/index.html#622-coupling-and-cohesion) · [Refactoring](https://www.swebook.org/chapters/15-maintenance-evolution/index.html#153-refactoring-under-green-tests) |
| [L17](lesson17.ipynb) | {ref}`Checking IDs after reordering rows <swe-l17>` | [Test oracles](https://www.swebook.org/chapters/10-testing/index.html#1014-test-oracles-evaluating-the-response-to-a-test) |
| [L18](lesson18.ipynb) | {ref}`Reviewing the room planner <swe-l18>` | [Code review](https://www.swebook.org/chapters/09-static-checking/index.html#93-code-reviews-check-intent-and-trust) |

(reference-links)=
(docs-numpy)=
(course-package-list)=
## Package references

| Package | Documentation | First use |
|---|---|---|
| **Ruff** | [Rule index](https://docs.astral.sh/ruff/rules/) · [Linter](https://docs.astral.sh/ruff/linter/) | {ref}`Lesson 1 <setup-01>` |
| **NumPy** | [API reference](https://numpy.org/doc/2.4/reference/index.html) · [Basics](https://numpy.org/doc/2.4/user/quickstart.html#basic-operations) · [Indexing](https://numpy.org/doc/2.4/user/basics.indexing.html) · [Copies vs. views](https://numpy.org/doc/2.4/user/basics.copies.html) · [`tolist`](https://numpy.org/doc/2.4/reference/generated/numpy.ndarray.tolist.html) | {ref}`Lesson 4 <setup-04>` |
| **pytest** | [API reference](https://docs.pytest.org/en/8.4.x/reference/reference.html) · [Assertions](https://docs.pytest.org/en/8.4.x/how-to/assert.html) · [Fixtures](https://docs.pytest.org/en/8.4.x/how-to/fixtures.html) · [Run selected tests](https://docs.pytest.org/en/8.4.x/how-to/usage.html) | {ref}`Lesson 15 <setup-15>` |
| **pandas** | [API reference](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/index.html) · [10 minutes to pandas](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/10min.html) · [Selection](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/indexing.html) · [Missing values](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/missing_data.html) · [`to_numeric`](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.to_numeric.html) | {ref}`Lesson 17 <setup-17>` |
| **Jupyter and ipykernel** | [Notebook tools](https://pypi.org/project/jupyter/1.1.1/) · [Kernel documentation](https://ipykernel.readthedocs.io/en/stable/) · [Jupyter in VS Code](https://code.visualstudio.com/docs/datascience/jupyter-notebooks) | {ref}`Lesson 20 <setup-20>` |
| **Plotly** | [Plotly Express](https://plotly.com/python/plotly-express/) · [Line charts](https://plotly.com/python/line-charts/) · [Bar charts](https://plotly.com/python/bar-charts/) · [Graph objects](https://plotly.com/python/graph-objects/) · [Updating figures](https://plotly.com/python/creating-and-updating-figures/) · [Annotations](https://plotly.com/python/text-and-annotations/) | {ref}`Lesson 24 <setup-24>` |
| **ipywidgets** | [Using interact](https://ipywidgets.readthedocs.io/en/stable/examples/Using%20Interact.html) · [Widget events and callbacks](https://ipywidgets.readthedocs.io/en/latest/examples/Widget%20Events.html) · [Widget and output reference](https://ipywidgets.readthedocs.io/en/latest/reference/ipywidgets.html) | {ref}`Lesson 25 <setup-25>` |
| **Streamlit** | [API reference](https://docs.streamlit.io/develop/api-reference) · [Input widgets](https://docs.streamlit.io/develop/api-reference/widgets) · [Plotly charts](https://docs.streamlit.io/develop/api-reference/charts/st.plotly_chart) | {ref}`Lesson 26 <setup-26>` and PEX3 |
| **SciPy** | [Solve an initial value problem](https://docs.scipy.org/doc/scipy/reference/generated/scipy.integrate.solve_ivp.html) | [Lesson 32](lesson32.md) |
| **OR-Tools** | [Python guide](https://developers.google.com/optimization/introduction/python) · [Network assignment](https://developers.google.com/optimization/flow/assignment_min_cost_flow) · [Solver statuses](https://developers.google.com/optimization/cp/cp_solver#cp-sat_return_values) | [Lesson 36](lesson36.md) |
| **bayesian-optimization** | [Optimizer tutorial](https://bayesian-optimization.github.io/BayesianOptimization/3.1.0/basic-tour.html) · [Constraints](https://bayesian-optimization.github.io/BayesianOptimization/3.1.0/constraints.html) | [Lesson 37](lesson37.md) |

**Other tools** · [Jupyter](https://docs.jupyter.org/en/latest/) · [SciPy](https://docs.scipy.org/doc/scipy-1.17.0/reference/index.html)

**Dependencies** · [nbformat](https://nbformat.readthedocs.io/en/latest/) · [Protocol Buffers](https://protobuf.dev/reference/python/)

(analytical-programming)=
## Analytical applications

| Topic | Reference |
|---|---|
| SQL | [Parameter binding](https://docs.python.org/3.11/library/sqlite3.html#how-to-use-placeholders-to-bind-values-in-sql-queries) · [SELECT](https://www.sqlite.org/lang_select.html) · [Aggregate functions](https://www.sqlite.org/lang_aggfunc.html) · [Query to DataFrame](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_query.html) |
| Prediction | [Fitting polynomials](https://numpy.org/doc/stable/reference/generated/numpy.polynomial.polynomial.Polynomial.fit.html) · [Underfitting and overfitting](https://scikit-learn.org/stable/auto_examples/model_selection/plot_underfitting_overfitting.html) · [Data leakage](https://scikit-learn.org/stable/common_pitfalls.html#data-leakage) |
| Simulation and measurement | [Random number generators](https://numpy.org/doc/stable/reference/random/generator.html) · [Python profilers](https://docs.python.org/3.11/library/profile.html) |

## Working with data in pandas

| Task | Reference |
|---|---|
| Files and ordering | [read_csv](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.read_csv.html) · [DataFrame.to_csv](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.to_csv.html) · [DataFrame.sort_values](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.sort_values.html) |
| Validation | [DataFrame.duplicated](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.duplicated.html) · [DataFrame.equals](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.equals.html) · [testing.assert_frame_equal](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.testing.assert_frame_equal.html) |
| Group and combine | [Group by](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/groupby.html) · [Merge guide](https://pandas.pydata.org/pandas-docs/version/2.2.3/user_guide/merging.html) · [DataFrame.merge](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.merge.html) |
| Search and select | [Series.str.contains](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.str.contains.html) · [Series.where](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.where.html) · [Series.idxmax](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.idxmax.html) |
| Explore distributions | [DataFrame.describe](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.DataFrame.describe.html) · [Series.quantile](https://pandas.pydata.org/pandas-docs/version/2.2.3/reference/api/pandas.Series.quantile.html) |

(docs-python)=
## Python 3.11

[Tutorial](https://docs.python.org/3.11/tutorial/index.html) · [Built-in functions](https://docs.python.org/3.11/library/functions.html) · [Standard library](https://docs.python.org/3.11/library/index.html)

| Topic | Documentation |
|---|---|
| Values and types | [Numbers](https://docs.python.org/3.11/tutorial/introduction.html#numbers) · [Text](https://docs.python.org/3.11/tutorial/introduction.html#text) · [`type`](https://docs.python.org/3.11/library/functions.html#type) · [`isinstance`](https://docs.python.org/3.11/library/functions.html#isinstance) · [`bool`](https://docs.python.org/3.11/library/functions.html#bool) |
| Decisions | [Operator precedence](https://docs.python.org/3.11/reference/expressions.html#operator-precedence) · [Truth values](https://docs.python.org/3.11/library/stdtypes.html#truth-value-testing) · [Boolean operators](https://docs.python.org/3.11/library/stdtypes.html#boolean-operations-and-or-not) · [`if` statements](https://docs.python.org/3.11/tutorial/controlflow.html#if-statements) |
| Functions | [`help()`](https://docs.python.org/3.11/library/functions.html#help) · [Definitions](https://docs.python.org/3.11/tutorial/controlflow.html#defining-functions) · [Type hints](https://docs.python.org/3.11/tutorial/controlflow.html#function-annotations) · [Scope](https://docs.python.org/3.11/tutorial/classes.html#python-scopes-and-namespaces) · [Callables](https://docs.python.org/3.11/library/collections.abc.html#collections.abc.Callable) · [The main guard](https://docs.python.org/3.11/library/__main__.html) |
| Modules | [Importing modules](https://docs.python.org/3.11/tutorial/modules.html) · [Text wrapping](https://docs.python.org/3.11/library/textwrap.html) · [`Counter`](https://docs.python.org/3.11/library/collections.html#collections.Counter) · [Docstrings](https://peps.python.org/pep-0257/) |
| Classes and objects | [Classes](https://docs.python.org/3.11/tutorial/classes.html) · [Class and instance variables](https://docs.python.org/3.11/tutorial/classes.html#class-and-instance-variables) · [`__str__`](https://docs.python.org/3.11/reference/datamodel.html#object.__str__) · [Inheritance](https://docs.python.org/3.11/tutorial/classes.html#inheritance) · [`super`](https://docs.python.org/3.11/library/functions.html#super) |
| Loops | [`break`, `continue` and loop `else`](https://docs.python.org/3.11/tutorial/controlflow.html#break-and-continue-statements-and-else-clauses-on-loops) · [`range`](https://docs.python.org/3.11/tutorial/controlflow.html#the-range-function) · [`enumerate`](https://docs.python.org/3.11/library/functions.html#enumerate) · [`zip`](https://docs.python.org/3.11/library/functions.html#zip) · [`next`](https://docs.python.org/3.11/library/functions.html#next) · [List comprehensions](https://docs.python.org/3.11/tutorial/datastructures.html#list-comprehensions) |
| Sequences | [Indexing and slicing](https://docs.python.org/3.11/library/stdtypes.html#common-sequence-operations) · [Tuples and unpacking](https://docs.python.org/3.11/tutorial/datastructures.html#tuples-and-sequences) · [`sorted`](https://docs.python.org/3.11/library/functions.html#sorted) · [`sum`](https://docs.python.org/3.11/library/functions.html#sum) |
| Sorting and selection | [Stable sorting](https://docs.python.org/3.11/howto/sorting.html#sort-stability-and-complex-sorts) · [Lambda expressions](https://docs.python.org/3.11/tutorial/controlflow.html#lambda-expressions) |
| Computation and formatting | [`divmod`](https://docs.python.org/3.11/library/functions.html#divmod) · [`math.isclose`](https://docs.python.org/3.11/library/math.html#math.isclose) · [Format specifications](https://docs.python.org/3.11/library/string.html#format-specification-mini-language) |
| Dictionaries and copies | [Dictionaries](https://docs.python.org/3.11/tutorial/datastructures.html#dictionaries) · [`dict.get`](https://docs.python.org/3.11/library/stdtypes.html#dict.get) · [Hashable keys](https://docs.python.org/3.11/glossary.html#term-hashable) · [Shallow and deep copies](https://docs.python.org/3.11/library/copy.html) |
| Files and CSV | [Paths](https://docs.python.org/3.11/library/pathlib.html) · [Reading and writing files](https://docs.python.org/3.11/tutorial/inputoutput.html#reading-and-writing-files) · [CSV readers](https://docs.python.org/3.11/library/csv.html#csv.reader) · [CSV writers](https://docs.python.org/3.11/library/csv.html#csv.writer) |
| Diagnosing errors | [Read error messages](https://docs.python.org/3.11/tutorial/errors.html) · [Exceptions](https://docs.python.org/3.11/tutorial/errors.html#exceptions) · [Format a traceback](https://docs.python.org/3.11/library/traceback.html#traceback.format_exc) · [`RecursionError`](https://docs.python.org/3.11/library/exceptions.html#RecursionError) |
| Testing and error handling | [`assert`](https://docs.python.org/3.11/reference/simple_stmts.html#the-assert-statement) · [Handle exceptions](https://docs.python.org/3.11/tutorial/errors.html#handling-exceptions) · [Raise exceptions](https://docs.python.org/3.11/tutorial/errors.html#raising-exceptions) |

(docs-git)=
## Git, GitHub and VS Code

| Task | Documentation |
|---|---|
| Configure Git | [Set your author identity](https://git-scm.com/book/en/v2/Getting-Started-First-Time-Git-Setup#_your_identity) · [Git cheat sheet](https://git-scm.com/cheat-sheet) |
| GitHub | [Create an account](https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github) · [Review repository activity](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/using-the-activity-view-to-see-changes-to-a-repository) |
| Review code changes | [Compare versions with `git diff`](https://git-scm.com/docs/git-diff) · [Inspect a commit with `git show`](https://git-scm.com/docs/git-show) |
| Save and share work | [Record changes in Git](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository) · [Stage and commit in VS Code](https://code.visualstudio.com/docs/sourcecontrol/staging-commits) · [Work with remotes](https://code.visualstudio.com/docs/sourcecontrol/repos-remotes) |
| Run and debug Python | [Python environments](https://code.visualstudio.com/docs/python/environments) · [Debug controls](https://code.visualstudio.com/docs/debugtest/debugging) · [Python debugger](https://code.visualstudio.com/docs/python/debugging) |

(workspaces-and-browser-help)=
## Course guides

[Workspace help](workspace.md) · <span id="browser-live"></span>{ref}`Live Code <browser-live>` · <span id="local-kernel-setup"></span>{ref}`Notebook setup <local-kernel-setup>`
