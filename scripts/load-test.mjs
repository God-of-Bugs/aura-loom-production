// Simple localhost load test. Usage: node scripts/load-test.mjs [baseUrl] [seconds] [concurrency]
const base=process.argv[2]||'http://localhost:3000';
const seconds=Number(process.argv[3]||10), conc=Number(process.argv[4]||20);
const paths=['/','/shop','/product/terracotta-linen-wrap-dress','/category/women'];
async function bench(path){
 const lat=[];let errors=0;const end=Date.now()+seconds*1000;
 async function worker(){while(Date.now()<end){const t=performance.now();
  try{const r=await fetch(base+path);await r.text();if(!r.ok)errors++;lat.push(performance.now()-t);}
  catch{errors++;}}}
 await Promise.all(Array.from({length:conc},worker));
 lat.sort((a,b)=>a-b);
 const p=q=>lat.length?Math.round(lat[Math.min(lat.length-1,Math.floor(lat.length*q))]):0;
 console.log(`${path}  req=${lat.length}  ${(lat.length/seconds).toFixed(1)} req/s  p50=${p(.5)}ms  p95=${p(.95)}ms  errors=${errors}`);}
console.log(`Load test ${base} · ${seconds}s/path · concurrency ${conc} (localhost numbers only)`);
for(const p of paths)await bench(p);
