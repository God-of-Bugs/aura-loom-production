import fs from 'fs';
if(!process.env.DATABASE_URL){console.log('DATABASE_URL not set: preview mode, migrations skipped. Files: db/migrations/001_init.sql, 002_inbox_scheduling.sql, 003_spec_alignment.sql');process.exit(0);}
const {default:pg}=await import('pg'); const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});
for(const f of ['001_init.sql','002_inbox_scheduling.sql','003_spec_alignment.sql']){
  await pool.query(fs.readFileSync(new URL('../db/migrations/'+f,import.meta.url),'utf8'));
  console.log('Applied',f);}
await pool.end();
