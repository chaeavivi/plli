import { betterAuth } from 'better-auth';
import { headers } from 'next/headers';
import { getPool,isConfigured } from '@/db';
import { authOptions } from './auth-options.mjs';
let auth:ReturnType<typeof betterAuth>|undefined;
export function getAuth(){return auth??=betterAuth(authOptions(getPool()));}
export async function currentUser(){
 if(!isConfigured())return null;
 const session=await getAuth().api.getSession({headers:await headers()});
 return session?{userId:session.user.id,displayName:session.user.name,email:session.user.email}:null;
}
