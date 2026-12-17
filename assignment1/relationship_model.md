# Relationships and sample documents
```mermaid
erDiagram
 CUSTOMERS ||--o{ ORDERS : places
 ORDERS ||--|{ ORDER_LINES : embeds
 PRODUCTS ||--o{ ORDER_LINES : references
```
| Link | Cardinality | Design reason |
|---|---|---|
| customers._id → orders.customer_id | 1:M | A customer can place many orders; profile is reused and kept in a separate collection. |
| orders → lines[] | 1:M embedded | Lines belong only to their order; one read retrieves the full basket, and array updates are atomic per document. |
| products._id → orders.lines[].product_id | 1:M | Catalog changes independently; price at purchase is embedded as a historical snapshot, not joined to current list price for revenue. |

Example real generated documents from cleaned JSON:
```json
{
  "customer": {
    "_id": "C001",
    "segment": "Student",
    "city": "Gurugram"
  },
  "product": {
    "_id": "P001",
    "name": "Earbuds",
    "category": "Audio",
    "price_inr": 1499
  },
  "order": {
    "order_id": "O001",
    "customer_id": "C003",
    "order_date": "2026-10-01",
    "status": "Completed",
    "lines": [
      {
        "product_id": "P005",
        "qty": 1,
        "unit_price_inr": 999
      },
      {
        "product_id": "P007",
        "qty": 2,
        "unit_price_inr": 1699
      },
      {
        "product_id": "P009",
        "qty": 3,
        "unit_price_inr": 8999
      }
    ],
    "total_inr": 31394,
    "_id": "O001"
  }
}
```
The order above references customers and products by their own unique synthetic keys. MongoDB does not enforce foreign keys automatically; validation uses $lookup to check unmatched references. Duplicate product lines are permissible (separate line entries); duplicates of order_id are not.
