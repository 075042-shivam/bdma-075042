// MongoDB post-cleaning checks and reconciliations; [] means zero exceptions.
const target=db.getSiblingDB('bdma_075042_a1');
const tx=target.getCollection('orders');
const validation={
  "V_count": [
    {
      "$count": "orders"
    }
  ],
  "V_duplicate": [
    {
      "$group": {
        "_id": "$order_id",
        "n": {
          "$sum": 1
        }
      }
    },
    {
      "$match": {
        "n": {
          "$gt": 1
        }
      }
    }
  ],
  "V_missing_or_invalid": [
    {
      "$match": {
        "$or": [
          {
            "customer_id": null
          },
          {
            "order_date": {
              "$nin": [
                "2026-10-01",
                "2026-10-02",
                "2026-10-03",
                "2026-10-04",
                "2026-10-05",
                "2026-10-06",
                "2026-10-07",
                "2026-10-08",
                "2026-10-09",
                "2026-10-10",
                "2026-10-11",
                "2026-10-12",
                "2026-10-13",
                "2026-10-14",
                "2026-10-15",
                "2026-10-16",
                "2026-10-17",
                "2026-10-18",
                "2026-10-19",
                "2026-10-20",
                "2026-10-21",
                "2026-10-22",
                "2026-10-23",
                "2026-10-24",
                "2026-10-25",
                "2026-10-26",
                "2026-10-27",
                "2026-10-28",
                "2026-10-29",
                "2026-10-30",
                "2026-10-31"
              ]
            }
          },
          {
            "status": {
              "$nin": [
                "Completed",
                "Pending",
                "Cancelled"
              ]
            }
          },
          {
            "total_inr": {
              "$not": {
                "$type": "number"
              }
            }
          },
          {
            "total_inr": {
              "$lte": 0
            }
          },
          {
            "lines": {
              "$elemMatch": {
                "$or": [
                  {
                    "qty": {
                      "$lt": 1
                    }
                  },
                  {
                    "qty": {
                      "$gt": 3
                    }
                  },
                  {
                    "unit_price_inr": {
                      "$lt": 1
                    }
                  }
                ]
              }
            }
          }
        ]
      }
    },
    {
      "$count": "issues"
    }
  ],
  "V_total_mismatch": [
    {
      "$match": {
        "$expr": {
          "$ne": [
            "$total_inr",
            {
              "$sum": {
                "$map": {
                  "input": "$lines",
                  "as": "l",
                  "in": {
                    "$multiply": [
                      "$$l.qty",
                      "$$l.unit_price_inr"
                    ]
                  }
                }
              }
            }
          ]
        }
      }
    },
    {
      "$count": "issues"
    }
  ],
  "V_orphan_customer": [
    {
      "$lookup": {
        "from": "customers",
        "localField": "customer_id",
        "foreignField": "_id",
        "as": "c"
      }
    },
    {
      "$match": {
        "c": {
          "$size": 0
        }
      }
    },
    {
      "$count": "issues"
    }
  ],
  "V_orphan_product": [
    {
      "$unwind": "$lines"
    },
    {
      "$lookup": {
        "from": "products",
        "localField": "lines.product_id",
        "foreignField": "_id",
        "as": "p"
      }
    },
    {
      "$match": {
        "p": {
          "$size": 0
        }
      }
    },
    {
      "$count": "issues"
    }
  ]
};
const checks=tx.aggregate([{$facet:validation}]).toArray()[0];
printjson(checks);
const counts={"customers":24,"products":16,"orders":115};
for(const [name,expected] of Object.entries(counts)){
 const actual=target.getCollection(name).countDocuments({});
 printjson({collection:name,actual,expected,pass:actual===expected});
 if(actual!==expected)throw Error('count mismatch: '+name);
}
for(const [key,rows] of Object.entries(checks)){
 if(!['V_count','V_source_status','V_direct_late'].includes(key)&&rows.length)throw Error('Validation failed: '+key);
}
