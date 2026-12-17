# Quality checks and audit
Fake scenario: fixed-seed synthetic generator creates 12 restaurants and 240 attempts across four zones with deliberate defects. Late probability varies by zone; cancellation probability varies by cuisine. All raw records are shareable fictional records.
| Check | Raw findings | Action | Clean findings |
|---|---|---|---|
| Duplicate business key | D001 repeated; 241 rows | Keep first | 236 unique |
| Category spelling | D002 " east " | Trim/normalize to East | 0 variant |
| Inconsistent numeric type | D003 basket string | Convert to integer | 0 |
| Date validity | D005 Nov 31 | Quarantine | 0 invalid |
| Referential integrity | D007 R999 | Quarantine | 0 orphans |
| Invalid ranges | D009 negative promise | Quarantine | 0 |
| Required missing field | D011 missing zone | Quarantine | 0 |
| Conditional null | Cancelled attempts have null actual_min | Retain legitimate null, exclude from P1 | 40 cancelled, 196 delivered, 0 invalid conditional nulls |
| Master keys | 12 unique restaurant keys, valid cuisines | Retain | 12 |
| Plausibility | high actual duration if late | Retain if valid; no arbitrary outlier deletion | 0 out-of-range |

241 - 1 duplicate - 4 quarantines = 236. Two field corrections retained. Invalid data kept in raw JSON and detailed keys in audit. The pipeline checks duplicate keys, date/calendar domain, number ranges, required fields, conditional nulls and orphan references. Atlas results confirm all exception sets empty. Source counts 40 cancelled and 196 delivered sum to 236. The period covers all clean records. 
