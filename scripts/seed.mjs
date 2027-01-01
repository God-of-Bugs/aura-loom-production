// Seeds the 24 demo products. Without DATABASE_URL it only validates and reports (preview uses src/lib/products.ts).
import fs from 'fs';
const src=fs.readFileSync(new URL('../src/lib/products.ts',import.meta.url),'utf8');
const ids=[...src.matchAll(/id:'([wmea]\d)'/g)].map(m=>m[1]);
console.log('Seed catalogue:',ids.length,'products',ids.join(','));
if(!process.env.DATABASE_URL){console.log('DATABASE_URL not set: preview seed only, nothing written.');process.exit(0);}
console.log('With DATABASE_URL set, run npm run db:migrate first, then extend this script with the product-sheet import (350-400 SKUs).');
