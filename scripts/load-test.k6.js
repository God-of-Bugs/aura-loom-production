// k6 load test (run against a deployed/staging URL before sale campaigns):
//   k6 run -e BASE=https://staging.example scripts/load-test.k6.js
import http from 'k6/http';
import { check, sleep } from 'k6';
export const options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '3m', target: 200 },
    { duration: '1m', target: 0 },
  ],
  thresholds: { http_req_duration: ['p(95)<800'], http_req_failed: ['rate<0.01'] },
};
const BASE = __ENV.BASE || 'http://localhost:3000';
const paths = ['/', '/shop', '/category/women', '/product/terracotta-linen-wrap-dress'];
export default function () {
  const path = paths[Math.floor(Math.random() * paths.length)];
  const res = http.get(BASE + path);
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
