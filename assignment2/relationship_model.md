# Model
```mermaid
erDiagram
 RESTAURANTS ||--o{ DELIVERIES : receives
```
A restaurant may serve many attempted delivery orders; each delivery has exactly one restaurant. Reference restaurant_id → restaurants._id because cuisine/name are restaurant attributes reused across deliveries. Delivery facts (zone, status, promised/actual minutes, basket) are stored on the delivery itself: they belong to a single attempt. $lookup retrieves cuisine for P2. Validation confirms no orphan references and unique order keys.
```json
{
  "restaurant": {
    "_id": "R006",
    "cuisine": "Continental",
    "name": "Restaurant 06"
  },
  "delivery": {
    "delivery_id": "D001",
    "restaurant_id": "R006",
    "order_date": "2026-11-01",
    "zone": "Central",
    "status": "Delivered",
    "promised_min": 40,
    "actual_min": 31,
    "basket_inr": 906,
    "_id": "D001"
  }
}
```
