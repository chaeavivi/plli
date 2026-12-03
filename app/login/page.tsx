import LoginForm from './login-form';
import { isConfigured } from '@/db';
export default async function Login({searchParams}:{searchParams:Promise<{return_to?:string}>}){
 const {return_to}=await searchParams;
 const destination=['/map','/admin','/account'].includes(return_to||'')||/^\/map\/(wonplli|kkamdol)(\?invite=[A-Za-z0-9_-]{32,100})?$/.test(return_to||'')?return_to!:'/map';
 return <LoginForm destination={destination} configured={isConfigured()}/>;
}
