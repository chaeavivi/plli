import {context,config,json} from '@/lib/server';
import {getDb,isConfigured} from '@/db';
import {entries} from '@/db/schema';
import {and,eq} from 'drizzle-orm';
export async function GET(){try{const ctx=await context();const c=await config();if(!ctx.group&&!ctx.admin)return json({config:{...c,visibility:undefined},entries:[],signedIn:!!ctx.user,admin:false,invited:false,ready:isConfigured()});const result=await getDb().select().from(entries).where(c.visibility==='group'&&ctx.group?and(eq(entries.hidden,0),eq(entries.groupKey,ctx.group!)):eq(entries.hidden,0));return json({config:{...c,visibility:undefined},entries:result.map(r=>({id:r.id,eventId:r.eventId,nickname:r.nickname,color:r.color,section:r.section,row:r.row,attendance:r.attendance,arrival:r.arrival,note:r.note,mine:r.userId===ctx.user?.userId&&r.groupKey===ctx.group})),signedIn:!!ctx.user,admin:ctx.admin,invited:!!ctx.group,group:ctx.group});}catch{return json({error:'별 지도를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'},503);}}
