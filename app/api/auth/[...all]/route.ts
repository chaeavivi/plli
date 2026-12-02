import { getAuth } from '@/lib/auth';
import { isConfigured } from '@/db';
import { json,sameOrigin } from '@/lib/server';
export const runtime='nodejs';
async function handle(req:Request){
 if(!isConfigured())return json({message:'사이트 준비 중이에요. 잠시 후 다시 이용해 주세요.'},503);
 if(req.method!=='GET'&&!sameOrigin(req))return json({message:'허용되지 않은 요청이에요.'},403);
 if(Number(req.headers.get('content-length')||0)>16384)return json({message:'입력 내용이 너무 길어요.'},413);
 return getAuth().handler(req);
}
export {handle as GET,handle as POST};
