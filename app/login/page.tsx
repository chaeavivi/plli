import LoginForm from './login-form';
import { isConfigured } from '@/db';
export default async function Login({searchParams}:{searchParams:Promise<{return_to?:string}>}){
 const {return_to}=await searchParams;
 const destination=['/map','/admin','/account'].includes(return_to||'')?return_to!:'/map';
 return <LoginForm destination={destination} configured={isConfigured()}/>;
}
