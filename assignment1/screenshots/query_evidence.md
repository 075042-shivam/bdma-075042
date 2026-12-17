# Assignment 1: recorded Atlas query evidence

Database: `bdma_075042_a1`. The following commands match the queries executed through the MongoDB Atlas connector on 17 December 2026. The results below are transcribed from the actual returned results, not a live Atlas UI capture. The complete original structured output is [here](../results/atlas_query_outputs.json).

## Q1 — Filter, projection and sort

**MongoDB command**

```javascript
db.orders.find({status: "Completed", total_inr: {$gte: 5000}},
  {_id: 0, order_id: 1, customer_id: 1, order_date: 1, total_inr: 1})
  .sort({total_inr: -1, order_id: 1}).limit(5)
```

**Recorded output**

```json
[
  {"order_id":"O037","customer_id":"C005","order_date":"2026-10-09","total_inr":33594},
  {"order_id":"O025","customer_id":"C005","order_date":"2026-10-25","total_inr":31395},
  {"order_id":"O001","customer_id":"C003","order_date":"2026-10-01","total_inr":31394},
  {"order_id":"O061","customer_id":"C007","order_date":"2026-10-05","total_inr":29945},
  {"order_id":"O072","customer_id":"C006","order_date":"2026-10-16","total_inr":26691}
]
```

## Q2 — Count matching documents

**MongoDB command**

```javascript
db.orders.countDocuments({status: "Completed", total_inr: {$gte: 5000}})
```

**Recorded output**

```json
48
```

## Q3 — Embedded line relationship

**MongoDB command**

```javascript
db.orders.aggregate([
  {"$match":{"lines":{"$elemMatch":{"qty":{"$gte":2},"unit_price_inr":{"$gte":2000}}}}},
  {"$sort":{"order_id":1}},
  {"$project":{"_id":0,"order_id":1,"total_inr":1,"matching_lines":{"$filter":{"input":"$lines","as":"l","cond":{"$and":[{"$gte":["$$l.qty",2]},{"$gte":["$$l.unit_price_inr",2000]}]}}}}},
  {"$limit":5}
])
```

**Recorded output**

```json
[
  {"order_id":"O001","total_inr":31394,"matching_lines":[{"product_id":"P009","qty":3,"unit_price_inr":8999}]},
  {"order_id":"O004","total_inr":7497,"matching_lines":[{"product_id":"P008","qty":3,"unit_price_inr":2499}]},
  {"order_id":"O006","total_inr":8844,"matching_lines":[{"product_id":"P008","qty":3,"unit_price_inr":2499}]},
  {"order_id":"O021","total_inr":6645,"matching_lines":[{"product_id":"P011","qty":2,"unit_price_inr":2199}]},
  {"order_id":"O022","total_inr":13896,"matching_lines":[{"product_id":"P010","qty":2,"unit_price_inr":4999}]}
]
```

## Q4 — Customer reference and segment analysis

**MongoDB command**

```javascript
db.orders.aggregate([
  {"$match":{"status":"Completed"}},
  {"$lookup":{"from":"customers","localField":"customer_id","foreignField":"_id","as":"customer"}},
  {"$unwind":"$customer"},
  {"$group":{"_id":"$customer.segment","orders":{"$sum":1},"sales_inr":{"$sum":"$total_inr"}}},
  {"$sort":{"sales_inr":-1,"_id":1}}
])
```

**Recorded output**

```json
[
  {"_id":"Professional","orders":29,"sales_inr":291824},
  {"_id":"Family","orders":18,"sales_inr":175272},
  {"_id":"Student","orders":16,"sales_inr":158240}
]
```

## Q5 — Status counts and values

**MongoDB command**

```javascript
db.orders.aggregate([
  {"$group":{"_id":"$status","orders":{"$sum":1},"order_value_inr":{"$sum":"$total_inr"}}},
  {"$sort":{"_id":1}}
])
```

**Recorded output**

```json
[
  {"_id":"Cancelled","orders":27,"order_value_inr":305438},
  {"_id":"Completed","orders":63,"order_value_inr":625336},
  {"_id":"Pending","orders":25,"order_value_inr":256198}
]
```
