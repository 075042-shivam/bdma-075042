// MongoDB post-cleaning checks and reconciliations; [] means zero exceptions.
const target=db.getSiblingDB('bdma_075042_a2');
const tx=target.getCollection('deliveries');
const validation={
  "V_source_status": [
    {
      "$match": {
        "order_date": {
          "$gte": "2026-11-01",
          "$lte": "2026-11-30"
        }
      }
    },
    {
      "$group": {
        "_id": "$status",
        "orders": {
          "$sum": 1
        },
        "basket_inr": {
          "$sum": "$basket_inr"
        }
      }
    },
    {
      "$sort": {
        "_id": 1
      }
    }
  ],
  "V_direct_late": [
    {
      "$match": {
        "order_date": {
          "$gte": "2026-11-01",
          "$lte": "2026-11-30"
        },
        "status": "Delivered",
        "$expr": {
          "$gt": [
            "$actual_min",
            "$promised_min"
          ]
        }
      }
    },
    {
      "$count": "late"
    }
  ],
  "V_count": [
    {
      "$count": "deliveries"
    }
  ],
  "V_duplicate": [
    {
      "$group": {
        "_id": "$delivery_id",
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
  "V_invalid": [
    {
      "$match": {
        "$or": [
          {
            "restaurant_id": null
          },
          {
            "zone": {
              "$nin": [
                "Central",
                "East",
                "South",
                "West"
              ]
            }
          },
          {
            "status": {
              "$nin": [
                "Delivered",
                "Cancelled"
              ]
            }
          },
          {
            "order_date": {
              "$nin": [
                "2026-11-01",
                "2026-11-02",
                "2026-11-03",
                "2026-11-04",
                "2026-11-05",
                "2026-11-06",
                "2026-11-07",
                "2026-11-08",
                "2026-11-09",
                "2026-11-10",
                "2026-11-11",
                "2026-11-12",
                "2026-11-13",
                "2026-11-14",
                "2026-11-15",
                "2026-11-16",
                "2026-11-17",
                "2026-11-18",
                "2026-11-19",
                "2026-11-20",
                "2026-11-21",
                "2026-11-22",
                "2026-11-23",
                "2026-11-24",
                "2026-11-25",
                "2026-11-26",
                "2026-11-27",
                "2026-11-28",
                "2026-11-29",
                "2026-11-30"
              ]
            }
          },
          {
            "promised_min": {
              "$not": {
                "$type": "number"
              }
            }
          },
          {
            "promised_min": {
              "$lt": 1
            }
          },
          {
            "promised_min": {
              "$gt": 120
            }
          },
          {
            "basket_inr": {
              "$not": {
                "$type": "number"
              }
            }
          },
          {
            "basket_inr": {
              "$lt": 150
            }
          },
          {
            "basket_inr": {
              "$gt": 1149
            }
          },
          {
            "$and": [
              {
                "status": "Delivered"
              },
              {
                "$or": [
                  {
                    "actual_min": {
                      "$not": {
                        "$type": "number"
                      }
                    }
                  },
                  {
                    "actual_min": {
                      "$lt": 1
                    }
                  },
                  {
                    "actual_min": {
                      "$gt": 180
                    }
                  }
                ]
              }
            ]
          },
          {
            "$and": [
              {
                "status": "Cancelled"
              },
              {
                "actual_min": {
                  "$ne": null
                }
              }
            ]
          }
        ]
      }
    },
    {
      "$count": "issues"
    }
  ],
  "V_orphan_restaurant": [
    {
      "$lookup": {
        "from": "restaurants",
        "localField": "restaurant_id",
        "foreignField": "_id",
        "as": "r"
      }
    },
    {
      "$match": {
        "r": {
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
const counts={"restaurants":12,"deliveries":236};
for(const [name,expected] of Object.entries(counts)){
 const actual=target.getCollection(name).countDocuments({});
 printjson({collection:name,actual,expected,pass:actual===expected});
 if(actual!==expected)throw Error('count mismatch: '+name);
}
for(const [key,rows] of Object.entries(checks)){
 if(!['V_count','V_source_status','V_direct_late'].includes(key)&&rows.length)throw Error('Validation failed: '+key);
}
