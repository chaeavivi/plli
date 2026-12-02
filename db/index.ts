import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { databaseUrl } from '@/lib/auth-options.mjs';
const state=globalThis as typeof globalThis & { starPool?:Pool };
export const isConfigured=()=>!!databaseUrl();
export function getPool(){
 if(!isConfigured())throw new Error('Database is not configured');
 return state.starPool??=new Pool({connectionString:databaseUrl(),max:3,idleTimeoutMillis:20000,connectionTimeoutMillis:10000});
}
export const getDb=()=>drizzle(getPool());
