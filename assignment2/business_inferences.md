# Analysis, reconciliation and recommendations

## P1 — Delivery punctuality
The pipeline first matches delivered records in the period with numeric durations; this excludes cancellation nulls so $avg does not silently change the population. $group calculates delivery denominator, late numerator using $cond, and average actual minutes. $set computes percentage (rounded to 2 decimals), mean and eligibility; $sort ranks eligible groups first.
| Zone | Delivered | Late | Late % | Mean actual min | Eligible? |
|---|---:|---:|---:|---:|---|
| East | 48 | 24 | 50.00% | 37.90 | Yes |
| West | 52 | 16 | 30.77% | 35.17 | Yes |
| South | 52 | 11 | 21.15% | 31.88 | Yes |
| Central | 44 | 5 | 11.36% | 29.98 | Yes |
| Total | 196 | 56 | 28.57% | — | — |

**Verification:** 48+52+52+44=196 delivered, matching source status counts. 24+16+11+5=56 late, matching independent direct filter count. Overall late rate 56/196=28.57% (not arithmetic mean of group rates). East accounts for 24/56=42.86% of late orders and is 21.43 percentage points above overall rate. **Recommendation:** pilot dispatch review in East, then West; collect rider availability, route distance, prep time and shift data; compare late rate in a subsequent matched period to 50% baseline. Do not assume cause; the data only shows simulated association.

## P2 — Order cancellations
The pipeline matches all attempted orders in the period, then $lookup joins restaurant master by restaurant_id and $unwind makes the cuisine field available. Post-cleaning orphan count is zero, so no attempted rows are lost. $group calculates total attempts and conditional cancelled count; $set computes rate and eligibility; $sort ranks eligible categories.
| Cuisine | All attempts | Cancelled | Cancellation % | Eligible? |
|---|---:|---:|---:|---|
| Fast Food | 57 | 15 | 26.32% | Yes |
| Continental | 52 | 11 | 21.15% | Yes |
| North Indian | 63 | 7 | 11.11% | Yes |
| South Indian | 64 | 7 | 10.94% | Yes |
| Total | 236 | 40 | 16.95% | — |

**Verification:** 57+52+63+64=236; 15+11+7+7=40, matching status totals. Overall 40/236=16.95%. Fast Food has 37.5% of cancellations on 24.15% of attempts; rate is 9.37 percentage points above overall. **Recommendation:** start with Fast Food partners; capture cancellation reason, time to acceptance, stockouts and demand spikes. Pilot menu availability reminders or acceptance monitoring only after identifying reasons; track cancellation rate and attempt volume against baseline. Continental is second priority.

## Reconciled source
196 delivered + 40 cancelled = 236 orders. Basket value (not revenue): ₹129,983 delivered + ₹26,054 cancelled = ₹156,037. Both analysis denominators refer to the same cleaned period but are intentionally different. All 4 zones and cuisine groups pass the volume floor. There are no missing duration fields among delivered records.
## Limitations
The synthetic generator intentionally creates variation; rates are illustrative and cannot establish real customer behavior, profitability, causes or significance. This is one month and 12 restaurants. No time of day, distance, weather, driver capacity or cancellation reason. Days 29–30 contain no generated orders; no inference about these dates. Confirm with real permissioned operational data and a measured pilot before any actual resource allocation.
