import { cookies } from 'next/headers';
import { currentUser } from './auth';
import { baseUrl } from './auth-options.mjs';
import { getDb,isConfigured } from '@/db';
import { settings,invitations } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { defaultConfig,type Config } from './shared';
export async function groupFromToken(token:string|null|undefined){
 if(!isConfigured()||!token||!/^[A-Za-z0-9_-]{32,100}$/.test(token))return null;
 const [invite]=await getDb().select().from(invitations).where(eq(invitations.token,token)).limit(1);
 return invite?.groupKey||null;
}
export async function context(){
 const user=await currentUser();const c=await cookies();
 // Privilege is bound to a server-configured immutable user ID, never a supplied email or header.
 return {user,group:await groupFromToken(c.get('star_invite')?.value),admin:!!(user&&process.env.ADMIN_USER_ID&&user.userId===process.env.ADMIN_USER_ID)};
}
export async function config():Promise<Config>{
 if(!isConfigured())return defaultConfig;
 const [row]=await getDb().select().from(settings).where(eq(settings.key,'config')).limit(1);
 return row?{...defaultConfig,...JSON.parse(row.value)}:defaultConfig;
}
export function json(data:unknown,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'}});}
export function sameOrigin(req:Request){const origin=req.headers.get('origin');return !!origin&&origin===new URL(baseUrl()).origin;}
export function cleanText(x:unknown,max:number){return typeof x==='string'?x.trim().slice(0,max):'';}
