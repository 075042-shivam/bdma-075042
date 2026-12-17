# Data dictionary (clean)
All identifiers are case-sensitive synthetic strings. Required fields may not be missing or null. All dates are calendar-date ISO 8601 strings (YYYY-MM-DD), not timestamps. Amounts are whole INR, excluding tax/discounts.
| Collection.field | Type | Meaning / units | Allowed values | Missing? |
|---|---|---|---|---|
| customers._id | string | Customer key | C001–C024 unique | No |
| customers.segment | string | Lifecycle segment | Student, Professional, Family | No |
| customers.city | string | Market | Gurugram, Delhi, Noida | No |
| products._id | string | Product key | P001–P016 unique | No |
| products.name | string | Item description | Listed names in catalog | No |
| products.category | string | Product group | Audio, Accessories, Power, Computing, Networking | No |
| products.price_inr | integer | Current list price INR | 1–10000 | No |
| orders._id | string | MongoDB primary key | equals order_id | No |
| orders.order_id | string | Order business key | O001–O120; unique after cleaning | No |
| orders.customer_id | string | Reference | exists in customers._id | No |
| orders.order_date | string | Order date | valid October 2026 date | No |
| orders.status | string | Order outcome/stage | Completed, Pending, Cancelled | No |
| orders.lines | array of objects | Embedded order items | 1–3 elements | No |
| orders.lines[].product_id | string | Product reference | exists in products._id | No |
| orders.lines[].qty | integer | Units | 1–3 | No |
| orders.lines[].unit_price_inr | integer | Historical price per unit, INR | 1–10000 | No |
| orders.total_inr | integer | Sum of line qty × unit price, INR | 1–100000 | No |

Raw order rows intentionally lack MongoDB _id and may contain type, category, range, date, missing or relationship defects. The cleaner creates the _id at export.
