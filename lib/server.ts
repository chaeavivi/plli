import { cookies,headers } from 'next/headers';
import { currentUser } from './auth';
import { baseUrl } from './auth-options.mjs';
import { getDb,isConfigured } from '@/db';
import { settings,invitations } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { defaultConfig,groups,type Config } from './shared';
export async function groupFromToken(token:string|null|undefined){
 if(!isConfigured()||!token||!/^[A-Za-z0-9_-]{32,100}$/.test(token))return null;
 const [invite]=await getDb().select().from(invitations).where(eq(invitations.token,token)).limit(1);
 return invite?.groupKey||null;
}
export async function context(){
 const user=await currentUser();const c=await cookies();const h=await headers();
 // Membership comes only from invitation cookies; the requested group header just picks which joined group this page shows.
 const joined:string[]=[];for(const name of [...groups.map(g=>`star_invite_${g.key}`),'star_invite']){const g=await groupFromToken(c.get(name)?.value);if(g&&!joined.includes(g))joined.push(g);}
 const wanted=h.get('x-star-group');const last=c.get('star_group')?.value;
 const group=wanted?(joined.includes(wanted)?wanted:null):(last&&joined.includes(last)?last:joined[0]||null);
 // Privilege is bound to a server-configured immutable user ID, never a supplied email or header.
 return {user,group,joined,admin:!!(user&&process.env.ADMIN_USER_ID&&user.userId===process.env.ADMIN_USER_ID)};
}
export async function config():Promise<Config>{
 if(!isConfigured())return defaultConfig;
 const [row]=await getDb().select().from(settings).where(eq(settings.key,'config')).limit(1);
 return row?{...defaultConfig,...JSON.parse(row.value)}:defaultConfig;
}
export function json(data:unknown,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'}});}
export function sameOrigin(req:Request){const origin=req.headers.get('origin');return !!origin&&origin===new URL(baseUrl()).origin;}
export function cleanText(x:unknown,max:number){return typeof x==='string'?x.trim().slice(0,max):'';}
