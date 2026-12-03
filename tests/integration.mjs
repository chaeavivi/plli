import assert from 'node:assert/strict';
import {mkdtemp,rm,chmod} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import EmbeddedPostgres from 'embedded-postgres';
import {Pool} from 'pg';
const data=await mkdtemp(join(tmpdir(),'star-map-test-'));
// PostgreSQL refuses to run as root; in root containers it runs as a separate postgres user that must reach the data directory.
const asRoot=process.getuid?.()===0;if(asRoot)await chmod(data,0o755);
const origin='http://127.0.0.1:39871';
const password='test-only-password-2027';
const env={...process.env,DATABASE_URL:'postgresql://postgres:test-only-db-password@127.0.0.1:54329/postgres',BETTER_AUTH_SECRET:'integration-test-secret-not-for-any-deployment',BETTER_AUTH_URL:origin,ADMIN_USER_ID:'',NODE_ENV:'production'};
delete env.POSTGRES_URL;delete env.VERCEL;
const postgres=new EmbeddedPostgres({databaseDir:join(data,'db'),user:'postgres',password:'test-only-db-password',port:54329,persistent:false,autoRehydrateSymlinks:true,createPostgresUser:asRoot,postgresFlags:['-k',''],onLog:()=>{},onError:m=>console.error(String(m))});
let server;let serverLog='';let db;let checks=0;
function check(value,label){assert.ok(value,label);checks++;console.log('PASS',label);}
async function run(command,args){const child=spawn(command,args,{env,stdio:['ignore','pipe','pipe']});let out='';child.stdout.on('data',s=>out+=s);child.stderr.on('data',s=>out+=s);const [code]=await once(child,'exit');assert.equal(code,0,out);}
async function stop(){if(server&&server.exitCode===null){server.kill();await once(server,'exit');}server=null;}
async function start(){server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','39871'],{env,stdio:['ignore','pipe','pipe']});server.stdout.on('data',s=>serverLog+=s);server.stderr.on('data',s=>serverLog+=s);for(let n=0;n<100;n++){try{if((await fetch(origin)).ok)return;}catch{}if(server.exitCode!==null)throw new Error(serverLog);await new Promise(r=>setTimeout(r,150));}throw new Error('Local test server did not start');}
const jar=()=>new Map();
async function request(path,{method='GET',body,cookies=jar(),headers={}}={}){
 const response=await fetch(origin+path,{method,redirect:'manual',headers:{'Content-Type':'application/json',Origin:origin,Cookie:[...cookies].map(([k,v])=>`${k}=${v}`).join('; '),...headers},...(body?{body:JSON.stringify(body)}:{})});
 for(const c of response.headers.getSetCookie()){const pair=c.split(';')[0],at=pair.indexOf('=');const name=pair.slice(0,at),value=pair.slice(at+1);if(value)cookies.set(name,value);else cookies.delete(name);}
 const raw=await response.text();let result;try{result=JSON.parse(raw);}catch{result=raw;}
 return {status:response.status,body:result,headers:response.headers};
}
try{
 await postgres.initialise();await postgres.start();db=new Pool({connectionString:env.DATABASE_URL});
 await run(process.execPath,['scripts/migrate.mjs']);const before=(await db.query('SELECT * FROM invitations ORDER BY group_key')).rows;
 await run(process.execPath,['scripts/migrate.mjs']);check(JSON.stringify(before)===JSON.stringify((await db.query('SELECT * FROM invitations ORDER BY group_key')).rows),'repeat migration preserves invitation links');
 await start();const admin=jar(),alice=jar(),bob=jar();
 async function signup(name,cookies){const r=await request('/api/auth/sign-up/email',{method:'POST',cookies,body:{name,email:`${name}@example.test`,password}});assert.equal(r.status,200,JSON.stringify(r.body));return r.body.user.id;}
 const ownerId=await signup('owner',admin);await signup('alice',alice);await signup('bob',bob);
 check((await request('/api/admin',{cookies:admin})).status===403,'first signup does not automatically become administrator');
 await stop();env.ADMIN_USER_ID=ownerId;await start();
 const initial=await request('/api/admin',{cookies:admin});assert.equal(initial.status,200,JSON.stringify(initial.body));const cfg=initial.body.config;
 check(cfg.sections.length===99&&cfg.events.length===3,'all seat sections and three concert days are available');
 check((await request('/api/admin',{headers:{'oai-authenticated-user-id':ownerId,'oai-authenticated-user-email':'owner@example.test'}})).status===403,'forged legacy ChatGPT headers do not grant administrator access');
 check((await request('/api/admin',{cookies:alice})).status===403,'ordinary session cannot read group labels or invitation links');
 const aLink=initial.body.links.find(l=>l.name==='WONPLLI').path,bLink=initial.body.links.find(l=>l.name==='KKAMDOL').path;
 const joinA=await request(aLink,{cookies:alice});await request(bLink,{cookies:bob});
 check(joinA.status===303&&joinA.headers.getSetCookie().some(c=>c.includes('HttpOnly')&&c.includes('SameSite=Lax')),'invitation establishes a protected group cookie');
 check((await request('/join/invalid')).status===404,'invalid invitation is rejected');
 const entry={eventId:'first',nickname:'테스트 별',color:'purple',section:'F3',row:'12',attendance:'attending',arrival:'16:00',note:'test fixture only'};
 check((await request('/api/entries',{method:'POST',body:entry})).status===401,'anonymous entry write is rejected');
 check((await request('/api/entries',{method:'POST',body:entry,cookies:admin})).status===403,'signed-in write still requires group invitation');
 check((await request('/api/entries',{method:'POST',body:entry,cookies:alice,headers:{Origin:'https://untrusted.example'}})).status===403,'cross-origin entry write is rejected');
 check((await request('/api/entries',{method:'POST',body:entry,cookies:alice})).status===200,'first group entry saves in PostgreSQL');
 check((await request('/api/entries',{method:'POST',body:{...entry,nickname:'다른 그룹',section:'424'},cookies:bob})).status===200,'outer-tier entry saves in second group');
 let a=await request('/api/board',{cookies:alice}),b=await request('/api/board',{cookies:bob});
 check(a.body.entries.length===1&&b.body.entries.length===1&&a.body.entries[0].nickname!==b.body.entries[0].nickname,'both groups are isolated');
 check(!JSON.stringify(a.body).includes('WONPLLI')&&!JSON.stringify(a.body).includes('KKAMDOL')&&!('userId' in a.body.entries[0]),'participant data contains no group names or account IDs');
 check((await request('/api/admin',{cookies:admin})).body.entries.length===2,'administrator sees both groups');
 await request(`/api/entries?id=${a.body.entries[0].id}`,{method:'DELETE',cookies:bob});
 check((await request('/api/board',{cookies:alice})).body.entries.length===1,'cannot delete another participant’s record');
 await request('/api/entries',{method:'POST',body:{...entry,section:'T06'},cookies:alice});
 check((await request('/api/board',{cookies:alice})).body.entries.length===1,'editing a seat does not create duplicates');
 check((await request('/api/admin',{method:'POST',cookies:admin,body:{config:{...cfg,visibility:'all'}}})).status===200,'admin saves full 99-section schedule configuration');
 a=await request('/api/board',{cookies:alice});check(a.body.entries.length===2&&a.body.entries.every(x=>!('group' in x)),'shared visibility still hides group labels');
 await request('/api/admin',{method:'POST',cookies:admin,body:{action:'visibility',id:a.body.entries[0].id,hidden:true}});
 check((await request('/api/board',{cookies:alice})).body.entries.length===1,'administrator hiding removes a record from participant view');
 await stop();await start();check((await request('/api/admin',{cookies:admin})).body.entries.length===2,'records and real auth sessions survive server restart');
 check((await request('/api/auth/sign-out',{method:'POST',body:{},cookies:alice})).status===200,'user can sign out');
 check((await request('/api/entries',{method:'POST',body:entry,cookies:alice})).status===401,'sign-out revokes write access');
 const invalid=await request('/api/auth/sign-in/email',{method:'POST',body:{email:'alice@example.test',password:'not-correct-password'}});check(invalid.status===401,'invalid password cannot sign in');
 await request('/api/admin',{method:'POST',cookies:admin,body:{config:{...cfg,visibility:'group'}}});
 const both=jar();await signup('carol',both);const jw=await request(aLink,{cookies:both}),jk=await request(bLink,{cookies:both});
 check(jw.headers.get('location').startsWith('/map/wonplli?invite=')&&jk.headers.get('location').startsWith('/map/kkamdol?invite='),'each invitation opens its own group map address');
 const saveW=await request('/api/entries',{method:'POST',body:{...entry,nickname:'원플리 닉'},cookies:both,headers:{'x-star-group':'W'}}),saveK=await request('/api/entries',{method:'POST',body:{...entry,nickname:'깜돌 닉'},cookies:both,headers:{'x-star-group':'K'}});
 check(saveW.status===200&&saveK.status===200,'one person in both groups saves a separate nickname in each');
 const bw=await request('/api/board',{cookies:both,headers:{'x-star-group':'W'}}),bk=await request('/api/board',{cookies:both,headers:{'x-star-group':'K'}});
 check(bw.body.entries.some(x=>x.mine&&x.nickname==='원플리 닉')&&!bw.body.entries.some(x=>x.nickname==='깜돌 닉')&&bk.body.entries.some(x=>x.mine&&x.nickname==='깜돌 닉')&&!bk.body.entries.some(x=>x.nickname==='원플리 닉'),'each group map shows only that group and its own nickname');
 const asK=await request('/api/board',{cookies:bob,headers:{'x-star-group':'W'}});check(asK.body.invited===false&&asK.body.entries.length===0,'asking for a group without its invitation grants nothing');
 const other=jar();const sIn=await request('/api/auth/sign-in/email',{method:'POST',cookies:other,body:{email:'carol@example.test',password}});assert.equal(sIn.status,200,JSON.stringify(sIn.body));
 const ob=await request('/api/board',{cookies:other,headers:{'x-star-group':'K'}});check(ob.body.invited===true&&ob.body.entries.some(x=>x.mine&&x.nickname==='깜돌 닉'),'a joined group follows the account into a browser without the invitation cookie');
 const fresh=jar();await signup('dave',fresh);check((await request('/api/board',{cookies:fresh})).body.invited===false,'signing in alone still grants no group');
 const noCookie=fresh;const wToken=aLink.split('/').pop();
 const nb=await request('/api/board',{cookies:noCookie,headers:{'x-star-group':'W','x-star-invite':wToken}});check(nb.body.invited===true,'the invitation in the map address works even when the browser kept no cookie');
 check((await request('/api/board',{cookies:noCookie,headers:{'x-star-group':'K','x-star-invite':wToken}})).body.invited===false,'one group invitation does not open the other group');
 console.log(`${checks} PostgreSQL and authentication checks passed`);
}catch(e){console.error(serverLog.slice(-5000));throw e;}finally{await stop();await db?.end();await postgres.stop().catch(()=>{});await rm(data,{recursive:true,force:true});}
