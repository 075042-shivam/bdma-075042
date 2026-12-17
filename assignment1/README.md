# Assignment 1 — Electronics Retail: MongoDB Basics and Data Preparation
**Shivam Bajpai | 075042 | BDMA | 15 marks**

## Objective and scope
A fictional online electronics store needs understandable customer, product and order records. October 2026, 28 days with activity; generated 24 customers, 16 products and 120 distinct orders (121 raw rows including a duplicate). Each order is an attempted purchase containing one to three line items, including pending and cancelled orders. Data is synthetic, not observations from an actual business. Permission: self-generated educational data; shareable for this submission. The fixed seed is 75042. The generator intentionally plants documented defects to demonstrate cleaning. No personal data.

## Setup and execution
1. Install Node.js and MongoDB Shell (mongosh); run from repository root: `node generate_data.js` (optional; included JSONs are the generated files).
2. Set a local environment variable securely: `export MONGODB_URI='<your own Atlas URI>'` (do not commit it). A local .env file can be used with a shell that loads it.
3. `mongosh "$MONGODB_URI" --file assignment1/load.js` (loads/upserts 24 customers, 16 products, 115 clean orders in database bdma_075042_a1).
4. `mongosh "$MONGODB_URI" --file assignment1/validation.js` (counts and zero exceptions).
5. `mongosh "$MONGODB_URI" --file assignment1/queries.js`.
6. Compare to [actual Atlas output](results/atlas_query_outputs.json). The JSON captures execution in Atlas; sample outputs are not full source datasets.

## Model and field definitions
See [data dictionary](data_dictionary.md), [relationship model and sample documents](relationship_model.md) and [cleaning log](cleaning_log.md). Raw/cleaned files are in data/. [Audit trail](results/cleaning_audit.json) contains all corrections and removed/quarantined keys.

## Query results and interpretation
| Query | Technique | Verified result | Meaning |
|---|---|---|---|
| Q1 | find filter + projection + sort + limit | Top order O037: ₹33,594 | Five largest completed orders worth at least ₹5,000 |
| Q2 | countDocuments | 48 | 48/63 completed orders meet the chosen ₹5,000 threshold |
| Q3 | elemMatch + filter embedded array | First O001: P009, qty 3 at ₹8,999 | Both conditions must match the same item, not separate items |
| Q4 | lookup, unwind, group, sort | Professional 29 orders / ₹291,824; Family 18 / ₹175,272; Student 16 / ₹158,240 | Completed order value by customer segment; professional customers lead in simulated value |
| Q5 | group/count/sum | Completed 63 (₹625,336); Pending 25 (₹256,198); Cancelled 27 (₹305,438) | Status counts reconcile to 115; only completed value is a sales proxy |

Q4 reconciles 29+18+16=63 orders and ₹291,824+₹175,272+₹158,240=₹625,336, matching Q5. Pending and cancelled values are not recognized revenue. No tax, discounts, payment status, costs or actual revenue recognition are modeled. The results illustrate document modeling and query mechanics rather than a real market. Threshold ₹5,000 for illustrating filtering, not a statistical benchmark.

## Review and limitations
Data is one synthetic month, not representative. Prices are fixed snapshots; quantities are whole units. Date-only ISO strings are intentionally used and range-validated (not BSON timestamps). No real timestamps or time zones. Generated reference IDs and order statuses are not evidence of real behavior.

AI disclosure: ChatGPT assisted with synthetic generation, cleaning code, MongoDB queries, live Atlas execution, and documentation; all outputs must be understood and verified by the submitting student.
