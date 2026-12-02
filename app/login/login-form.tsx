'use client';
import { useState } from 'react';
import { Sparkles,ShieldCheck } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
const setupMessage='아직 사이트 연결 설정이 끝나지 않아 로그인과 계정 만들기를 사용할 수 없어요. 준비가 끝난 뒤 다시 방문해 주세요.';
function message(code?:string,status?:number){
 if(status===503)return '현재 로그인 서비스를 사용할 수 없어요. 운영자가 사이트 연결 설정을 확인한 뒤 다시 이용해 주세요.';
 if(status===403||code==='INVALID_ORIGIN')return '이 사이트 주소에서는 로그인을 진행할 수 없어요. 관리자에게 최신 접속 링크를 확인해 주세요.';
 if(code==='USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL'||code==='USER_ALREADY_EXISTS')return '이미 가입한 이메일이에요. 로그인해 주세요.';
 if(code==='INVALID_EMAIL_OR_PASSWORD')return '이메일과 비밀번호를 확인해 주세요.';
 if(code==='PASSWORD_TOO_SHORT')return '비밀번호를 10자 이상 입력해 주세요.';
 if(code==='TOO_MANY_REQUESTS')return '시도가 많아요. 잠시 후 다시 이용해 주세요.';
 return '로그인을 진행하지 못했어요. 잠시 후 다시 시도해 주세요.';
}
export default function LoginForm({destination,configured}:{destination:string;configured:boolean}){
 const [signup,setSignup]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(!configured){setError(setupMessage);return;}setBusy(true);setError('');const form=new FormData(e.currentTarget);
  try{
   const email=String(form.get('email')).trim(),password=String(form.get('password'));
   const result=signup?await authClient.signUp.email({email,password,name:String(form.get('name')).trim()}):await authClient.signIn.email({email,password});
   if(result.error){setError(message(result.error.code,result.error.status));return;}
   window.location.assign(destination);
  }catch{setError('사이트에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.');}finally{setBusy(false);}
 }
 return <main className="auth-page"><a href="/" className="brand"><span className="brand-symbol"><Sparkles/></span><span>OUR STAR MAP<small>우리의 별 지도</small></span></a><section className="panel auth-card"><div className="auth-hearts">{['blue','purple','pink','red','black'].map(c=><img key={c} src={`/hearts/${c}.png`} width={29} height={29} alt=""/>)}</div><span className="eyebrow">YOUR LITTLE SPACE</span><h1>{!configured?'사이트를 준비하고 있어요':signup?'함께할 준비를 해요':'다시 만나 반가워요'}</h1><p role={!configured?'status':undefined}>{!configured?setupMessage:signup?'내 자리를 등록하고 수정할 계정을 만들어요.':'나의 별을 남겼던 계정으로 로그인해 주세요.'}</p><form onSubmit={submit}>{signup&&<label className="field">닉네임<input name="name" disabled={!configured} required minLength={1} maxLength={20} autoComplete="nickname"/></label>}<label className="field">이메일<input name="email" type="email" disabled={!configured} required maxLength={254} autoComplete="email"/></label><label className="field">비밀번호<input name="password" type="password" disabled={!configured} required minLength={signup?10:1} maxLength={128} autoComplete={signup?'new-password':'current-password'}/>{signup&&<small>10자 이상 입력해 주세요.</small>}</label>{error&&<p className="form-error" role="alert">{error}</p>}<button className="button primary full" disabled={busy||!configured}>{!configured?'사이트 준비 중':busy?'잠시만 기다려 주세요…':signup?'가입하고 시작하기':'로그인'}</button></form><button className="auth-switch text-link" disabled={!configured||busy} onClick={()=>{setSignup(!signup);setError('');}}>{signup?'이미 계정이 있어요 · 로그인':'처음 오셨나요? · 계정 만들기'}</button><div className="auth-note"><ShieldCheck size={16}/><span>이메일은 다른 참여자에게 공개되지 않아요.<br/>좌석은 초대 링크로 입장한 뒤 등록할 수 있어요.</span></div></section><a className="text-link" href="/map">별 지도로 돌아가기</a></main>;
}
