// Execute in mongosh from repo root. Named results match results/atlas_query_outputs.json.
const target=db.getSiblingDB('bdma_075042_a2');
const tx=target.getCollection('deliveries');
const pipelines={
  "P1_zone_late_rate": [
    {
      "$match": {
        "order_date": {
          "$gte": "2026-11-01",
          "$lte": "2026-11-30"
        },
        "status": "Delivered",
        "actual_min": {
          "$type": "number"
        },
        "promised_min": {
          "$type": "number"
        }
      }
    },
    {
      "$group": {
        "_id": "$zone",
        "delivered": {
          "$sum": 1
        },
        "late": {
          "$sum": {
            "$cond": [
              {
                "$gt": [
                  "$actual_min",
                  "$promised_min"
                ]
              },
              1,
              0
            ]
          }
        },
        "avg_actual_min": {
          "$avg": "$actual_min"
        }
      }
    },
    {
      "$set": {
        "late_pct": {
          "$round": [
            {
              "$multiply": [
                100,
                {
                  "$divide": [
                    "$late",
                    "$delivered"
                  ]
                }
              ]
            },
            2
          ]
        },
        "avg_actual_min": {
          "$round": [
            "$avg_actual_min",
            2
          ]
        },
        "eligible": {
          "$gte": [
            "$delivered",
            30
          ]
        }
      }
    },
    {
      "$sort": {
        "eligible": -1,
        "late_pct": -1,
        "delivered": -1,
        "_id": 1
      }
    }
  ],
  "P2_cancellation_by_cuisine": [
    {
      "$match": {
        "order_date": {
          "$gte": "2026-11-01",
          "$lte": "2026-11-30"
        }
      }
    },
    {
      "$lookup": {
        "from": "restaurants",
        "localField": "restaurant_id",
        "foreignField": "_id",
        "as": "r"
      }
    },
    {
      "$unwind": "$r"
    },
    {
      "$group": {
        "_id": "$r.cuisine",
        "orders": {
          "$sum": 1
        },
        "cancelled": {
          "$sum": {
            "$cond": [
              {
                "$eq": [
                  "$status",
                  "Cancelled"
                ]
              },
              1,
              0
            ]
          }
        }
      }
    },
    {
      "$set": {
        "cancel_pct": {
          "$round": [
            {
              "$multiply": [
                100,
                {
                  "$divide": [
                    "$cancelled",
                    "$orders"
                  ]
                }
              ]
            },
            2
          ]
        },
        "eligible": {
          "$gte": [
            "$orders",
            30
          ]
        }
      }
    },
    {
      "$sort": {
        "eligible": -1,
        "cancel_pct": -1,
        "orders": -1,
        "_id": 1
      }
    }
  ]
};
for (const [query,pipeline] of Object.entries(pipelines)){print(query);printjson(tx.aggregate(pipeline).toArray());}
