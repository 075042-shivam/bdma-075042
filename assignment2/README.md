# Assignment 2 — Food Delivery Operations: Two Business Problems
**Shivam Bajpai | 075042 | BDMA | 15 marks**

## Source, scope and preparation
Separate synthetic dataset (not retail data): fictional food delivery service, November 2026; 240 distinct attempted deliveries plus one duplicate, 12 fictional restaurants; 236 validated delivery orders. Activity occurs on days 1–28; window is November 1–30 inclusive. One document is an attempted delivery order; cancellation is terminal and has no actual delivery duration. Self-generated for education, permitted to share; not business observations. Fixed seed 75042, zone-specific late probabilities and cuisine-specific cancellation probabilities are simulation assumptions, not empirical estimates. See [dictionary](data_dictionary.md), [model](relationship_model.md), [cleaning evidence](cleaning_log.md) and [problem framing](problem_statements.md).

## Setup
From repository root:
1. `node generate_data.js` (optional; deterministic dataset already included).
2. Set your local MONGODB_URI environment variable; never commit it.
3. `mongosh "$MONGODB_URI" --file assignment2/load.js` (12 restaurants + 236 delivery orders; isolated database bdma_075042_a2).
4. `mongosh "$MONGODB_URI" --file assignment2/validation.js`.
5. `mongosh "$MONGODB_URI" --file assignment2/queries.js`.
6. Compare [live Atlas outputs](results/atlas_query_outputs.json) and [analysis](business_inferences.md).

## Summary of answers
- P1: East leads the eligible zones in late delivery rate: 24/48 = 50.00%; pilot a dispatch-capacity review there first.
- P2: Fast Food has the highest eligible cancellation rate: 15/57 = 26.32%; investigate cancellation reason and restaurant acceptance workflows.
- Both analyses use a minimum of 30 eligible observations per group as a transparent illustrative volume floor, not a statistical significance test. All reported groups meet the floor. All groups remain visible and flagged by eligibility.

Limits: actual minutes intentionally missing for cancelled orders, excluded from delivery duration and lateness analyses. Cancellation analysis includes all attempted orders. Synthetic one-month scenario, no causal evidence or actual cost/driver/restaurant capacity data. Recommendations are hypotheses for a pilot, not claims about a real service.

AI disclosure: ChatGPT assisted with synthetic generation, validation design, analysis pipelines, Atlas execution, interpretation and documentation. The student must be able to explain each result and verify the submission.
