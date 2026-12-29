# Lesson 34 · Collaborative development with Git and GitHub

:::{admonition} Lesson objectives
:class: learning-objectives

1. Apply a branch-based development workflow to make isolated changes to a shared codebase.
2. Create and review pull requests using diffs to evaluate proposed changes.
3. Resolve simple merge conflicts while preserving intended behavior.
4. Use issues and task assignments to coordinate development responsibilities.
5. Evaluate repository and collaboration practices for their effect on traceability, integration risk, and maintainability.
:::

## Vocabulary for a shared repository

| Term | Meaning | Example |
|---|---|---|
| Issue | A change to make, with an owner and a way to check completion | Issue #7 asks the team to accept a vehicle that meets its reserve exactly. |
| Branch | A name pointing to a line of commits | Work on `reserve-boundary` while teammates continue on `main`. |
| Diff | A comparison showing removed and added lines | Replace `> 0` with `>= 0`. |
| Pull request (PR) | A proposal to merge changes from one branch into another | Ask a teammate to review `reserve-boundary` before merging it into `main`. |
| Merge conflict | Overlapping changes that Git needs a person to reconcile | Two branches rewrote the same sentence in the README. |

The motor pool repository contains `dispatch.py`, its tests and a README.
Here `main` is the shared branch and `origin` names the GitHub remote.
Substitute your team’s branch names, files and issue numbers when
applying the {ref}`Git commands <docs-git>` to your project.

## Start with a change a teammate can verify

The motor pool defines a vehicle's margin as the miles of range left
after a trip **minus** the required reserve. With a 10-mile reserve,
a vehicle expected to finish with 10 miles has a margin of zero.
The `range_margin` function from Lesson 33 returns zero for that case.
A separate function, `meets_reserve`, turns the margin into an accept
or reject decision. Its current rule rejects zero.

> **Issue #7 · Accept the exact reserve.** A margin of zero or more
> meets the range requirement. A negative margin still fails. Update
> the rule, its tests and the README.

Assign the issue to one teammate and choose another to review it.
Both can now predict the expected result before reading an implementation.

### Branch from the current shared version

Start in a clean clone. If `git status` shows unfinished changes, save
them on the branch where they belong before switching.

Think of a branch name as a movable label on a commit. `git switch main`
selects your **local** branch. The pull brings it up to date when
Git can move that label forward without merging separate lines of work.
This is a **fast-forward**. The `-c` in `git switch -c` creates and
selects a new branch at the current commit.

```bash
git status
git switch main
git pull --ff-only
git switch -c reserve-boundary
```

If `git pull --ff-only` stops because the histories diverged, inspect
`git log --oneline --graph --all` with your teammate before continuing.
After a successful switch, both labels point to the same commit.
Your next commit moves `reserve-boundary` while `main` stays where
it was. This branch for one change is called a **feature branch**.

### Write the test and inspect the change

In the example repository, `dispatch.py` also contains the decision rule.
The download below isolates that original rule for a scratch test. Use
a separate folder in VS Code so the example leaves your team’s files untouched.

<!-- module: studio34/dispatch.py -->

```python
def meets_reserve(margin_mi: int) -> bool:
    return margin_mi > 0
```

Add a test to `test_dispatch.py` beside `dispatch.py`. Predict which assertion fails before
running `python -m pytest -q`.

```python
from dispatch import meets_reserve


def test_meets_reserve():
    assert not meets_reserve(-1)
    assert meets_reserve(0)
    assert meets_reserve(1)
```

The first assertion passes. The second fails because `0 > 0` evaluates
to `False`. The test stops there. After the edit below all three
assertions run and pass. In a diff, `-` marks the old line and `+`
marks its replacement.

```diff
-    return margin_mi > 0
+    return margin_mi >= 0
```

In `README.md`, replace “Check the margin” with “A margin of zero
meets the reserve.” Inspect the files you intend to share.

`git diff` shows unstaged edits to tracked files. A new test file can
be missing from that view. `git status` identifies untracked files.
After `git add`, use `git diff --staged` to inspect the exact changes
the next commit will include. If you edit a file again, stage the
new edits you want to include and recheck the diff before committing.

The last command publishes the branch on GitHub. The `-u` option
records the remote branch as its **upstream**, so a later `git push`
from `reserve-boundary` knows where to send new commits.

```bash
python -m pytest -q
git status
git diff
git add dispatch.py test_dispatch.py README.md
git diff --staged
git commit -m "Accept the exact reserve and test both sides of zero"
git push -u origin reserve-boundary
```

After the push, a teammate can inspect your new commit on
`reserve-boundary`. The shared `main` branch still uses the original rule.

## Review the pull request against the issue

The [GitHub guide to reviewing changes](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/reviewing-proposed-changes-in-a-pull-request)
shows where to inspect **Files changed** and comment on a line.
Leave the reviewer a way to reproduce the claimed change.

On GitHub, open a pull request. Choose `main` as the **base**, the
branch that will receive the changes. Choose `reserve-boundary` as
the **compare** branch, the source of the proposed changes. Refer to
issue #7 and describe the failing case and the result after the repair.
Request a teammate's review.

In **Files changed**, read the implementation and the test together.
A reviewer can distinguish three competing rules with the same inputs.

| Proposed rule | −1 mi | 0 mi | +1 mi |
|---|---|---|---|
| `margin_mi > 0` | Reject | Reject | Accept |
| `margin_mi == 0` | Reject | Accept | Reject |
| `margin_mi >= 0` | Reject | Accept | Accept |

Testing zero alone lets both of the last two rules pass. The positive
case exposes the mistake in `== 0`. A useful review comment names the
consequence and the evidence, for example, “Equality alone rejects a
vehicle with one mile to spare. Please keep the positive case in the test.”

If you revise the change, commit and push on the same branch. The pull
request updates. Ask the reviewer to check the revised diff.

## Resolve a conflict without losing either change

While the pull request is open, another teammate merges a clarification
about units into `main`. Both branches replaced “Check the margin”
in `README.md`. With a clean working tree on `reserve-boundary`, bring
the new shared commits into the feature branch.

`origin/main` is your clone’s record of the shared `main` branch
as of the last update. `git fetch origin` refreshes that record and
leaves your files alone. `git merge origin/main` then tries to
combine those commits with the branch you are on. Check the current
branch first because it receives the changes.

```bash
git fetch origin
git merge origin/main
git status
```

If Git reports a conflict, open the file it names. For this merge,
`HEAD` marks the version on your feature branch. The line of equals
signs separates it from the incoming version on `origin/main`.

```text
<<<<<<< HEAD
A margin of zero meets the reserve.
=======
The margin is measured in miles after subtracting the reserve.
>>>>>>> origin/main
```

Keeping only the first line loses the units. Keeping only the second
leaves the boundary unclear. Replace the entire marked region,
including the markers, with a statement that preserves both meanings.

> The margin is measured in miles after subtracting the reserve.
> A margin of zero or more meets the reserve.

Save the file and stage it with `git add` to mark the conflict resolved.
Inspect the staged diff and rerun the tests. Stop before `git commit`
if `git status` still lists unmerged paths or a check fails.

```bash
git add README.md
git diff --staged
git diff --staged --check
git status
python -m pytest -q
git commit -m "Keep both the margin units and the reserve rule"
git push
```

The commit finishes the local merge. Pushing updates the pull request
for a teammate to review before merging it into `main` on GitHub.
Git can also merge two files cleanly even when their behavior disagrees.
For example, a caller might pass the range before subtracting the
reserve. A test that exercises the caller and the function together
can detect that error.

Git can combine edits on different lines even if they disagree about
a requirement. For example, one branch changes the unit returned by
a function to miles and another adds a report labeled kilometers.
The merge can succeed while the display is wrong. Run one known
conversion through the merged program and read the label alongside
the number. See [GitHub’s guide to merge conflicts](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/addressing-merge-conflicts/about-merge-conflicts)
for the cases where Git itself needs a decision.

## Collaborate in your project repository

This is ungraded practice on your actual project. Start with your design
from Lesson 33.

1. **Agree on the shared starting point.** Establish one repository
   with an initial commit and confirm that everyone has access. Agree
   where the modules, tests, sample data and run instructions belong.
   Open the same project in each member’s own clone.
2. **Divide the work into issues.** Give each member a small change,
   a reviewer and an expected result. A pair might split input
   validation and calculation, each with a test. Agree on the values
   passed between them before you branch.
3. **Open one PR per member.** Use a separate feature branch for each
   change. Include the issue, the changed behavior and the evidence
   from a local check. Keep unrelated formatting and generated files
   out of the diff.
4. **Review and merge a working change with a test.** Compare the diff
   with the issue. Check an ordinary input and a boundary together.
   Resolve any conflicts and review the final version before merging.
5. **Verify the shared result.** After saving your branch work, switch
   to `main`, run `git pull --ff-only` and run the project tests from
   that updated version.

**Stopping point** · Each member can point to a PR. A teammate can
follow one issue to its reviewed change on `main` and reproduce the
passing test. Identify the next two components to connect for the
Lesson 36 checkpoint.

**Next lesson** · [Simulation and the PEX3 code review](lesson35.ipynb).
The controlled PEX3 review comes first.
