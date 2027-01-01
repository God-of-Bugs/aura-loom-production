// Simple in-memory limiter for preview; production: move to Redis/edge rules.
const hits=new Map<string,number[]>();
export function rateLimited(key:string,max=10,windowMs=60000){const now=Date.now();const arr=(hits.get(key)||[]).filter(t=>now-t<windowMs);arr.push(now);hits.set(key,arr);return arr.length>max;}
