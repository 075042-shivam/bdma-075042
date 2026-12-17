// Reproducible synthetic data, generated with an explicit seed. No personal or real company records.
function generate(){
 let seed=75042; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const pick=a=>a[rand(a.length)], id=(prefix,n)=>prefix+String(n).padStart(3,'0'), date=(month,i)=>'2026-'+month+'-'+String(1+(i%28)).padStart(2,'0');
 const customers=Array.from({length:24},(_,i)=>({_id:id('C',i+1),segment:['Student','Professional','Family'][i%3],city:['Gurugram','Delhi','Noida'][Math.floor(i/3)%3]}));
 const products=Array.from({length:16},(_,i)=>({_id:id('P',i+1),name:['Earbuds','Mouse','Keyboard','USB Hub','Charger','Webcam','Power Bank','Headset','Monitor','SSD','Router','Speaker','Tablet Stand','HDMI Cable','Laptop Sleeve','Microphone'][i],category:['Audio','Accessories','Accessories','Accessories','Power','Accessories','Power','Audio','Computing','Computing','Networking','Audio','Accessories','Accessories','Accessories','Audio'][i],price_inr:[1499,699,1199,899,999,1899,1699,2499,8999,4999,2199,1999,749,449,599,2999][i]}));
 const orders=Array.from({length:120},(_,i)=>{
  const lines=Array.from({length:1+rand(3)},()=>{let p=pick(products);return {product_id:p._id,qty:1+rand(3),unit_price_inr:p.price_inr}});
  return {order_id:id('O',i+1),customer_id:pick(customers)._id,order_date:date('10',i),status:pick(['Completed','Completed','Completed','Pending','Cancelled']),lines,total_inr:lines.reduce((s,l)=>s+l.qty*l.unit_price_inr,0)}
 });
 orders[3].status=' completed '; orders[5].total_inr=String(orders[5].total_inr); orders[7].order_date='2026-10-32';orders[9].lines[0].qty=-1;orders[11].customer_id='C999';orders[13].lines[0].product_id='P999';orders[15].customer_id=null; orders.push(JSON.parse(JSON.stringify(orders[0])));
 const cuisines=['North Indian','Continental','South Indian','Fast Food'];
 const restaurants=Array.from({length:12},(_,i)=>({_id:id('R',i+1),cuisine:cuisines[i%4],name:'Restaurant '+String(i+1).padStart(2,'0')}));
 const zones=['Central','East','South','West'];
 const deliveries=Array.from({length:240},(_,i)=>{
  const zone=zones[i%4], r=restaurants[(Math.floor(i/4)+rand(12))%12], cp={'North Indian':8,'Continental':12,'South Indian':7,'Fast Food':25}[r.cuisine], cancelled=rand(100)<cp;
  const promised=30+5*rand(3), late=rand(100)<({Central:12,East:48,South:21,West:34}[zone]), actual=cancelled?null:late?promised+1+rand(24):Math.max(8,promised-rand(16));
  return {delivery_id:id('D',i+1),restaurant_id:r._id,order_date:date('11',i),zone,status:cancelled?'Cancelled':'Delivered',promised_min:promised,actual_min:actual,basket_inr:150+rand(1000)};
 });
 deliveries[1].zone=' east ';deliveries[2].basket_inr=String(deliveries[2].basket_inr);deliveries[4].order_date='2026-11-31';deliveries[6].restaurant_id='R999';deliveries[8].promised_min=-5;deliveries[10].zone=null;deliveries.push(JSON.parse(JSON.stringify(deliveries[0])));
 return {customers,products,orders,restaurants,deliveries};
}
function prepare(raw){
 const norm=(v)=>typeof v==='string'?v.trim().toLowerCase():v, validDate=(v,month)=>typeof v==='string'&&new RegExp('^2026-'+month+'-(0[1-9]|1[0-9]|2[0-9]|30|31)$').test(v)&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
 const clean=(rows,key,fix,validate)=>{
  const seen=new Set(), kept=[], audit=[];
  for(const original of rows){
   const d=JSON.parse(JSON.stringify(original)), k=d[key];
   if(seen.has(k)){audit.push({id:k,action:'remove',reason:'duplicate business key'});continue;} seen.add(k);
   for(const change of fix(d)) audit.push({id:k,action:'correct',reason:change});
   const errors=validate(d);
   if(errors.length){audit.push({id:k,action:'quarantine',reason:errors.join('; ')});continue;}
   kept.push(d);
  }
  return {kept,audit};
 };
 const cust=new Set(raw.customers.map(x=>x._id)), prod=new Set(raw.products.map(x=>x._id)), rest=new Set(raw.restaurants.map(x=>x._id));
 const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 const canonical=(d,k,values,log)=>{const val=values.find(v=>norm(v)===norm(d[k]));if(val&&val!==d[k]){d[k]=val;log.push('normalize '+k)}};
 const cast=(d,k,log)=>{if(typeof d[k]==='string'&&/^\d+$/.test(d[k])){d[k]=Number(d[k]);log.push('cast '+k+' to integer')}};
 const a1=clean(raw.orders,'order_id',d=>{let l=[];canonical(d,'status',['Completed','Pending','Cancelled'],l);cast(d,'total_inr',l);return l},d=>{
  let l=[];if(!cust.has(d.customer_id))l.push(d.customer_id==null?'missing customer ID':'broken customer reference');
  if(!validDate(d.order_date,'10'))l.push('invalid October date');
  if(!['Completed','Pending','Cancelled'].includes(d.status))l.push('invalid status');
  if(!Array.isArray(d.lines)||!d.lines.length)l.push('missing lines');
  else {if(d.lines.some(x=>!prod.has(x.product_id)))l.push('broken product reference');if(d.lines.some(x=>!integer(x.qty,1,3)||!integer(x.unit_price_inr,1,10000)))l.push('invalid line range');if(d.lines.reduce((s,x)=>s+x.qty*x.unit_price_inr,0)!==d.total_inr)l.push('incompatible total')}
  if(!integer(d.total_inr,1,100000))l.push('invalid total');
  return l;
 });
 const a2=clean(raw.deliveries,'delivery_id',d=>{let l=[];canonical(d,'zone',['Central','East','South','West'],l);cast(d,'basket_inr',l);return l},d=>{
  let l=[];if(!rest.has(d.restaurant_id))l.push('broken restaurant reference');
  if(!validDate(d.order_date,'11'))l.push('invalid November date');
  if(!['Central','East','South','West'].includes(d.zone))l.push(d.zone==null?'missing zone':'invalid zone');
  if(!['Delivered','Cancelled'].includes(d.status))l.push('invalid status');
  if(!integer(d.promised_min,1,120))l.push('invalid promised minutes');
  if(d.status==='Delivered'&&!integer(d.actual_min,1,180))l.push('missing or invalid actual minutes on delivered order');
  if(d.status==='Cancelled'&&d.actual_min!==null)l.push('cancelled delivery has actual minutes');
  if(!integer(d.basket_inr,150,1149))l.push('invalid basket value');
  return l;
 });
 return {orders:a1.kept,deliveries:a2.kept,audit1:a1.audit,audit2:a2.audit};
}

// Run from repository root: node generate_data.js
const fs=require('node:fs'), path=require('node:path');
const raw=generate(), c=prepare(raw);
function save(file,data){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n')}
for(const [assignment, names, tx, cleaned, audit, key] of [
 ['assignment1',['customers','products'],'orders',c.orders,c.audit1,'order_id'],
 ['assignment2',['restaurants'],'deliveries',c.deliveries,c.audit2,'delivery_id']
]){
 for(const n of names){save(assignment+'/data/raw/'+n+'.json',raw[n]);save(assignment+'/data/cleaned/'+n+'.json',raw[n]);}
 save(assignment+'/data/raw/'+tx+'.json',raw[tx]);
 save(assignment+'/data/cleaned/'+tx+'.json',cleaned.map(d=>({...d,_id:d[key]})));
 save(assignment+'/results/cleaning_audit.json',audit);
 console.log(assignment, 'raw',raw[tx].length,'cleaned',cleaned.length,'audit',audit.length);
}
