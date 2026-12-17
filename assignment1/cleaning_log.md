# Cleaning and data quality log
Generation: fixed seed 75042 (LCG); 120 orders, 24 customers, 16 products. Cyclic calendar day, synthetic segment/city, random basket size/status/quantity, product price snapshot. Defects were deliberately injected, not discovered in external data.
| Check | Before | Action | After |
|---|---:|---|---:|
| Unique order_id | 121 rows, 1 duplicate | Keep first O001, remove duplicate | 115 unique rows |
| Missing customer reference | 1 | Quarantine O016 | 0 |
| Noncanonical status | 1 | Trim and normalize O004 | 0 |
| Numeric total stored as string | 1 | Convert O006 | 0 |
| Invalid calendar date | 1 | Quarantine O008 | 0 |
| Negative qty and incompatible total | 1 (same O010) | Quarantine, no invented quantity | 0 |
| Broken nonmissing customer reference | 1 | Quarantine O012 | 0 |
| Broken product reference | 1 | Quarantine O014 | 0 |
| Master records | 24 customers; 16 products | Retain source, all generated keys unique and required values present | 24 + 16 |
| Valid high-value orders | no outlier rule | Retain: total matches component items | retained |

121 - 1 duplicate - 5 quarantined = 115 clean records. Two corrected records remain. An issue can occur in multiple checks; do not double-count O010. Raw data includes each rejected record; audit lists the key and cause. The generation/cleaning script is deterministic and retains raw unchanged. Actual Atlas validations returned no duplicate business keys, no missing/invalid rows, no line-total mismatch, and no orphan customers/products. Zero-count aggregation results are empty arrays, not missing evidence. See results/atlas_query_outputs.json.
