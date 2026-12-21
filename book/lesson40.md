# Lesson 40 · Final project studio

:::{admonition} Lesson objectives
:class: learning-objectives

1. Integrate major project components into a functioning analytical software product.
2. Diagnose and resolve defects involving interfaces, dependencies, data flow, or component integration.
3. Evaluate the project against stated requirements, test results, and validation criteria.
4. Improve project documentation, reproducibility, and usability in preparation for handoff or demonstration.
5. Prioritize and complete remaining work based on technical risk, user value, and available time.
:::

## Vocabulary for rehearsal

| Term | What it means in a project | What to look for |
|---|---|---|
| Clean start | Run the shared version without relying on the author's open session. | Can a teammate reproduce the result from the README? |
| Fixture | A small input held fixed for a check. | Can you establish the right answer without your program? |
| Release candidate | The exact version the team proposes to hand over. | Which Git commit did you test? |
| Blocker | A fault that keeps the user from getting a trustworthy result. | Would you advise the user to act on this output? |

Today’s rehearsal is **ungraded**. Use the team repository. Change drivers
so someone other than the author runs the software.

## Reproduce a decision from a clean start

In [Lesson 39](lesson39.md), the dispatcher needed a vehicle with enough
range for the complete trip plus a 10-mile reserve. A teammate runs the
same demonstration and sees a different decision. Before editing code,
compare the two runs. Compute the **signed margin** for each run by
subtracting the complete trip and the reserve from the available range.
A zero margin meets the reserve exactly. A negative margin indicates
a shortfall. A margin of −1 mile means the vehicle is 1 mile short.

| Evidence | Author's demonstration | Teammate's run |
|---|---|---|
| Version | Same commit | Same commit |
| Vehicle range | 35 mi | 35 mi |
| Input file | Local draft | Shared fixture |
| Complete trip | 25 mi | 26 mi |
| Reserve | 10 mi | 10 mi |
| Margin | 0 mi | −1 mi |
| Display | Meets reserve | Short by 1 mi |

The local draft leaves exactly 10 miles on return. The shared fixture
adds one mile to the trip, leaving only 9 miles.
Both displays agree with their inputs. Reinstalling Python would leave
that difference untouched. When both drivers select the shared 26-mile
fixture, both should see **Short by 1 mi**.

Use the [GitHub README guide](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)
to check whether a new teammate can find the purpose, the first command
and a way to get help.

In VS Code, open a fresh copy of the team’s shared commit in a separate
folder. Leave ongoing work in its original folder. Follow only the README.
Check the selected interpreter, install the documented dependencies,
then run the tests and product from a new terminal. Restart any notebook
kernel before running all cells. Record the version, input, settings,
expected decision and actual display. A missing setup step belongs in
the README even if the author knows it by heart.

## Locate the first disagreement

Now suppose both runs use the 26-mile fixture. A summary panel says
**Meets reserve** for a vehicle whose details show **Short by 1 mi**.
Inspect the values passed between components.

| Boundary | Expected | Observed |
|---|---|---|
| Reader → calculation | Range 35, trip 26, reserve 10 | Range 35, trip 26, reserve 10 |
| Calculation → report | Signed margin −1 | Signed margin −1 |
| Report → panel | Short by 1 mi | Meets reserve |

A helper in the report uses `abs(margin)` to prepare a display distance.
The panel tests that unsigned value against zero. Both −1 and +1 become
1, so the panel can no longer distinguish a shortfall from a surplus.
Keep the signed margin through the decision and format the distance
afterward. A test of the calculation alone would still pass before the fix.

**Try a controlled change.** Increase the range from 35 to 36 miles.
The margin is now zero and both panels should accept the trip. Testing
only that input would hide the original fault. Keep the failing example
and the boundary example together when checking a repair.

## Decide which problem to fix first

The team has one working period left. A wrong recommendation on a valid
input threatens the decision. A missing data file prevents the demonstration.
A chart with a crowded legend may still be usable if the units and values
are clear. Fix the decision and the reproducible start before polishing
the chart. If the legend makes two options indistinguishable, it becomes
a decision problem too.

For each remaining issue, name the affected user action, the smallest
reproduction and a check that would show the fix worked. Assign one owner.
When a limitation cannot be removed, show its effect and identify the
conditions under which the user should withhold judgment.

## Run the team rehearsal

1. **Start from the shared version.** A teammate follows the README without
   coaching. Record every step that needed an explanation.
2. **Exercise two paths.** Show one normal decision and one changed input
   that tests a boundary or an assumption. Compare the output with a
   hand calculation or independent check.
3. **Repair and retest.** Isolate the first disagreement, add a focused
   check, review the change and rerun the suite. Have the other driver
   repeat the demonstration on the shared revision.
4. **Rehearse a handoff.** Each member explains a design choice and the
   evidence supporting it. Agree on a saved example to show if the live
   interface becomes unavailable. Identify saved output as a prior run.

Leave with a tested commit, a usable README and one clear statement
about what the software cannot establish. Keep rehearsal notes with the
team. There is no additional submission today.

**Next lesson** · Submit the project before class and prepare for
[the presentation and technical defense](lesson41.md).
