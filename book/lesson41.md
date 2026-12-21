# Lesson 41 · Final project presentations and course synthesis

:::{admonition} Lesson objectives
:class: learning-objectives

1. Demonstrate a functioning analytical software product and explain how it addresses the stated problem and user need.
2. Justify major software-design, data, testing, and tool-selection decisions.
3. Evaluate the reliability, limitations, and appropriate use of the completed software product.
4. Communicate technical results, design choices, and limitations clearly to an audience.
5. Reflect on and synthesize how programming, software engineering, data work, and adaptation to unfamiliar tools contribute to analytical problem solving.
:::

## Vocabulary for a technical defense

| Term | Meaning | Example |
|---|---|---|
| Claim | The conclusion a user can act on. | Vehicle B meets the specified reserve. |
| Evidence | A checkable observation supporting the claim. | Its estimated range exceeds the route and reserve by 2 miles. |
| Assumption | A condition required for the reasoning to hold. | The distance includes the return journey. |
| Limitation | A condition the evidence does not resolve. | A new detour could change that distance. |

**Submit the team project before class** using the assigned submission
instructions. Present the version you submitted. The project is worth
150 points including the presentation and technical defense.

## Lead with the decision

Imagine a dispatcher has one trip and two candidate vehicles. A chart of
estimated range shows that B has more range. The user needs to know
whether either vehicle can make the trip with the required reserve.

Separate **ranking** from **feasibility**. To rank the vehicles by
range, compare their estimates. To check feasibility, subtract the
trip and the reserve from each estimate. A vehicle qualifies when
its margin is zero or positive.

| Vehicle | Estimated range | Complete trip | Reserve | Margin |
|---|---:|---:|---:|---:|
| A | 35 mi | 26 mi | 10 mi | −1 mi |
| B | 38 mi | 26 mi | 10 mi | +2 mi |

A useful opening is **“Choose B for the 26-mile trip. It leaves two miles
above the required reserve. A falls one mile short.”** The user can
check the arithmetic and see how much room there is for error.

Now add a three-mile detour. B's margin falls to −1 mile and A's to
−4 miles. B still has the longer range, yet neither meets the rule.
The ranking stayed the same. The recommendation changed because the
detour made both vehicles infeasible for this trip.

## Defend a design choice with evidence

Take a claim from the demonstration and trace it through the software.

| Design choice | Evidence a reviewer can inspect | What that evidence leaves open |
|---|---|---|
| Keep the signed margin in a shared function. | The dashboard and report agree on values just above and below zero. | Both could use an incorrect route length. |
| Keep a missing range distinct from zero. | A test checks for a warning on missing data and a shortfall on zero. | An outdated estimate may still look valid. |
| Record the input version with the output. | A teammate reproduced the result from a clean start. | A successful replay alone cannot establish that today's route is unchanged. |

A strong explanation connects an alternative to a consequence. For
example, returning only a Boolean would still support a yes/no display.
It would lose the size of the shortfall needed to evaluate a detour.
Keeping the margin lets the same calculation serve both uses.

## Present and respond as a team

Start with the user and the decision. Show the information that changed
the recommendation, then follow one input through the software. Demonstrate
the check that gave you confidence in the result. Change a condition and
explain what the user should do next.

Each teammate should be ready to explain an interface, an implementation
choice and a test. When asked about a case outside the evidence, distinguish
what you ran from what you predict. Identify the smallest test that could
resolve the uncertainty. Use the [rehearsal record](lesson40.md) to
identify the exact version behind any saved results.

## Connect the course to the next problem

The vehicle example used a conditional at a boundary, a shared function
with a contract, records whose units had to agree and a comparison that
changed under a new constraint. Each earlier skill protects a different
part of the same decision.

As you listen to another team, identify a decision that could change
if one assumption failed. Trace the evidence they gave. Then name one
practice from their project that you would carry into your next codebase,
where you would use it and which failure it could catch. Use this
reflection for the closing discussion.
