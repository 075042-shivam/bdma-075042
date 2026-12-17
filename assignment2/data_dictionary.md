# Data dictionary (clean)
| Collection.field | Type | Meaning/unit | Allowed | Missing? |
|---|---|---|---|---|
| restaurants._id | string | Restaurant key | R001–R012 unique | No |
| restaurants.name | string | Fictional restaurant name | Restaurant 01–12 | No |
| restaurants.cuisine | string | Restaurant category | North Indian, Continental, South Indian, Fast Food | No |
| deliveries._id | string | MongoDB primary key | equals delivery_id | No |
| deliveries.delivery_id | string | Attempted order key | D001–D240 unique post-cleaning | No |
| deliveries.restaurant_id | string | Restaurant reference | exists in restaurants._id | No |
| deliveries.order_date | string | Calendar date (ISO YYYY-MM-DD, no time zone) | Nov 1–30, 2026 | No |
| deliveries.zone | string | Delivery service area | Central, East, South, West | No |
| deliveries.status | string | Outcome | Delivered, Cancelled | No |
| deliveries.promised_min | integer | Promised delivery duration, minutes | 1–120 (generated 30/35/40) | No |
| deliveries.actual_min | integer or null | Actual elapsed minutes | 1–180 for Delivered; null for Cancelled | Null valid only for Cancelled |
| deliveries.basket_inr | integer | Attempted basket amount, INR | 150–1149 | No |

Basket value is not collected revenue, especially for cancelled orders. Dates are intentionally ISO date-only strings. No driver/customer identity or timestamp is generated.
