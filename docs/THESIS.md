# Research thesis / What makes a simulated result robust?

[Project Genesis](../README.md) · [Evidence](../evidence/summary.json) · [Evaluation protocol](ADA.md)

A team evaluating an autonomous policy sees it finish first in a simulated environment. The practical question is how much that result depends on the starting state. If one small edit changes the ranking, the team needs a way to replay the failure, locate the first split and quantify its frequency.

Project Genesis explores this problem in a setting where every rule can be inspected. One hundred small changes are easy to describe. The difficult part is ensuring the other actors still face comparable noise and turning all those replays into a decision a researcher can audit.

## What this release establishes

| Capability | Evidence | Boundary |
|---|---|---|
| Paired execution | 1,056 runs, 5.28 million simulated steps, archived family counts | One 2D ecology, a fixed panel of interventions and a population cap |
| Event inspection | A tested first divergence at tick 75 and an interactive terminal replay | Rendered frames sample every ten ticks. The test checks individual ticks. |
| Model evaluation | A fixed forecast contract, a trainable comparator and three measured scores | One held-out split. External model performance remains unmeasured. |
| Communication | A replay film and rotating geometry from recorded trajectories | A path is a measurement of simulated motion. It does not explain causality by itself. |

## A possible first product

A simulation team would supply a seeded environment, a set of allowed edits and a definition of success. A batch runner would return the distribution of changes, representative failures and replayable cases. The natural starting point is a paid evaluation pilot with an existing simulation team. Pricing, demand and willingness to pay have yet to be established.

Three engineering questions determine whether the approach travels beyond this repository.

1. **Portability.** Can a second environment expose stable actor identities and controllable random inputs without rewriting its dynamics?
2. **Predictive value.** Can a forecast prioritize useful counterexamples on new seeds under a fixed simulation budget? Compare against random selection and an inexpensive fitted baseline.
3. **Reliability.** Do the same failures recur on another machine and under alternate update orders? Publish disagreements alongside successes.

## Decision rule

Before expanding the system, choose a second environment, freeze an intervention protocol, and preregister a full-run budget. Measure unique failures found per thousand simulated steps. If a guided search fails to beat uniform sampling across repeated seed groups, keep exhaustive paired replay as the reference method and revise the forecasting approach.

The current result supports a reproducible question about sensitivity in one simulator. A commercial deployment, a general prediction advantage and an external model score each require separate evidence.
