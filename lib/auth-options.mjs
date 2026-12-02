import { createHash } from 'node:crypto';

export function databaseUrl() {
 return process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
}
export function authSecret() {
 if (process.env.BETTER_AUTH_SECRET) return process.env.BETTER_AUTH_SECRET;
 const url=databaseUrl();
 if (!url) throw new Error('Database is not configured');
 // Domain-separated key derived from the private, high-entropy database credential.
 // An explicit BETTER_AUTH_SECRET can be used to rotate sessions independently.
 return createHash('sha256').update('our-star-map/session/v1\0').update(url).digest('base64url');
}
export function baseUrl() {
 if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
 const host=process.env.VERCEL_ENV==='preview' ? process.env.VERCEL_URL : process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
 return host ? `https://${host}` : 'http://localhost:3000';
}
/** @param {import('pg').Pool} pool @returns {import('better-auth').BetterAuthOptions} */
export function authOptions(pool) {
 return {
  appName:'우리의 별 지도', database:pool, secret:authSecret(),baseURL:baseUrl(),trustedOrigins:[baseUrl()],
  emailAndPassword:{enabled:true,minPasswordLength:10,maxPasswordLength:128},
  session:{expiresIn:60*60*24*14,updateAge:60*60*24},
  rateLimit:{enabled:true,storage:'database',window:60,max:100,customRules:{'/sign-in/email':{window:60,max:8},'/sign-up/email':{window:60,max:5},'/change-password':{window:60,max:5}}},
  advanced:{ipAddress:{ipAddressHeaders:process.env.VERCEL?['x-vercel-forwarded-for']:[]}},
 };
}
