import { Pool } from 'pg';
import { randomBytes } from 'node:crypto';
import { getMigrations } from 'better-auth/db/migration';
import { databaseUrl,authOptions } from '../lib/auth-options.mjs';
const url=databaseUrl();
if(!url){
 if(process.argv.includes('--if-configured')){console.log('Database not connected yet; building the setup-ready app.');process.exit(0);}
 throw new Error('Set DATABASE_URL or POSTGRES_URL before migration.');
}
const pool=new Pool({connectionString:url,max:2});
const client=await pool.connect();
try{
 await client.query("SELECT pg_advisory_lock(794202701)");
 const {runMigrations}=await getMigrations(authOptions(pool));
 await runMigrations();
 await client.query(`CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY,value text NOT NULL)`);
 await client.query(`CREATE TABLE IF NOT EXISTS invitations (group_key text PRIMARY KEY,token text NOT NULL UNIQUE)`);
 await client.query(`CREATE TABLE IF NOT EXISTS entries (
 id text PRIMARY KEY,user_id text NOT NULL,group_key text NOT NULL,event_id text NOT NULL,
 nickname text NOT NULL,color text NOT NULL,section text NOT NULL,"row" text NOT NULL,
 attendance text NOT NULL,arrival text NOT NULL,note text NOT NULL,hidden integer NOT NULL DEFAULT 0,
 created_at text NOT NULL,updated_at text NOT NULL,CONSTRAINT entry_user_group_event UNIQUE(user_id,group_key,event_id))`);
 await client.query(`CREATE TABLE IF NOT EXISTS memberships (user_id text NOT NULL,group_key text NOT NULL,PRIMARY KEY(user_id,group_key))`);
 // Anyone who already saved a star in a group joined it through that group's invitation.
 await client.query(`INSERT INTO memberships (user_id,group_key) SELECT DISTINCT user_id,group_key FROM entries ON CONFLICT DO NOTHING`);
 for(const group of ['W','K'])await client.query('INSERT INTO invitations (group_key,token) VALUES ($1,$2) ON CONFLICT(group_key) DO NOTHING',[group,randomBytes(32).toString('base64url')]);
 console.log('Authentication, invitation and seat tables are ready.');
}finally{await client.query('SELECT pg_advisory_unlock(794202701)').catch(()=>{});client.release();await pool.end();}
