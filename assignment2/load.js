// Run from the repository root with mongosh "$MONGODB_URI" --file assignment2/load.js
// Use only the assignment database. Replace/upsert the generated IDs; never drop existing data.
const fs=require('fs');
const target=db.getSiblingDB('bdma_075042_a2');
for(const name of ["restaurants","deliveries"]){
 const docs=JSON.parse(fs.readFileSync('assignment2/data/cleaned/'+name+'.json','utf8'));
 const result=target.getCollection(name).bulkWrite(docs.map(d=>({replaceOne:{filter:{_id:d._id},replacement:d,upsert:true}})));
 printjson({collection:name,upserted:result.upsertedCount,matched:result.matchedCount,count:target.getCollection(name).countDocuments({})});
 if(target.getCollection(name).countDocuments({})!==docs.length)throw Error('Unexpected extra records; use a fresh assignment database.');
}
