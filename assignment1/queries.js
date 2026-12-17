// Execute in mongosh from repo root. Named results match results/atlas_query_outputs.json.
const target=db.getSiblingDB('bdma_075042_a1');
const tx=target.getCollection('orders');
print('Q1: filter, projection, sort, limit (find)'); printjson(tx.find({status:'Completed',total_inr:{$gte:5000}},{_id:0,order_id:1,customer_id:1,order_date:1,total_inr:1}).sort({total_inr:-1,order_id:1}).limit(5).toArray());
print('Q2: countDocuments');printjson({matching_orders:tx.countDocuments({status:'Completed',total_inr:{$gte:5000}})});
const pipelines={
  "Q1_completed_high_value": [
    {
      "$match": {
        "status": "Completed",
        "total_inr": {
          "$gte": 5000
        }
      }
    },
    {
      "$sort": {
        "total_inr": -1,
        "order_id": 1
      }
    },
    {
      "$project": {
        "_id": 0,
        "order_id": 1,
        "customer_id": 1,
        "order_date": 1,
        "total_inr": 1
      }
    },
    {
      "$limit": 5
    }
  ],
  "Q2_completed_high_value_count": [
    {
      "$match": {
        "status": "Completed",
        "total_inr": {
          "$gte": 5000
        }
      }
    },
    {
      "$count": "matching_orders"
    }
  ],
  "Q3_embedded_lines": [
    {
      "$match": {
        "lines": {
          "$elemMatch": {
            "qty": {
              "$gte": 2
            },
            "unit_price_inr": {
              "$gte": 2000
            }
          }
        }
      }
    },
    {
      "$sort": {
        "order_id": 1
      }
    },
    {
      "$project": {
        "_id": 0,
        "order_id": 1,
        "total_inr": 1,
        "matching_lines": {
          "$filter": {
            "input": "$lines",
            "as": "l",
            "cond": {
              "$and": [
                {
                  "$gte": [
                    "$$l.qty",
                    2
                  ]
                },
                {
                  "$gte": [
                    "$$l.unit_price_inr",
                    2000
                  ]
                }
              ]
            }
          }
        }
      }
    },
    {
      "$limit": 5
    }
  ],
  "Q4_customer_join": [
    {
      "$match": {
        "status": "Completed"
      }
    },
    {
      "$lookup": {
        "from": "customers",
        "localField": "customer_id",
        "foreignField": "_id",
        "as": "customer"
      }
    },
    {
      "$unwind": "$customer"
    },
    {
      "$group": {
        "_id": "$customer.segment",
        "orders": {
          "$sum": 1
        },
        "sales_inr": {
          "$sum": "$total_inr"
        }
      }
    },
    {
      "$sort": {
        "sales_inr": -1,
        "_id": 1
      }
    }
  ],
  "Q5_status_counts": [
    {
      "$group": {
        "_id": "$status",
        "orders": {
          "$sum": 1
        },
        "order_value_inr": {
          "$sum": "$total_inr"
        }
      }
    },
    {
      "$sort": {
        "_id": 1
      }
    }
  ]
};
for (const [query,pipeline] of Object.entries(pipelines)){print(query);printjson(tx.aggregate(pipeline).toArray());}
