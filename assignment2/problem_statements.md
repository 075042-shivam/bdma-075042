# Business problem statements
| Element | P1 — Late delivery | P2 — Cancellation |
|---|---|---|
| Stakeholder | Head of delivery operations | Restaurant partnership manager |
| Decision | Which zones should receive a dispatch and SLA review first? | Which cuisine groups warrant a restaurant acceptance/cancellation review? |
| Population | Delivered, known actual and promised duration | All valid attempted orders, including cancelled |
| Period | 1–30 Nov 2026 | 1–30 Nov 2026 |
| Metric | Late % = count(actual_min > promised_min) / delivered count × 100 | Cancellation % = cancelled count / all attempts × 100 |
| Fields | order_date, status, zone, actual_min, promised_min | order_date, status, restaurant_id, restaurants._id and cuisine |
| Eligibility | >=30 delivered orders per zone | >=30 attempts per cuisine |
| Rank | Rate descending; then count descending, then name | Rate descending; then count descending, then name |
| Output | Delivered count, late count, rate %, mean actual minutes | Attempt count, cancelled count, rate % |

The minimum 30 observations is a practical teaching constraint to avoid prioritizing tiny samples; not a statistically validated threshold. Keep all groups and eligibility flag visible. Distinct problems: timeliness after successful delivery vs loss of attempted demand; populations and decisions differ.
