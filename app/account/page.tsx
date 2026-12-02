import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import AccountForm from './account-form';
export const dynamic='force-dynamic';
export default async function Account(){const user=await currentUser();if(!user)redirect('/login?return_to=/account');return <AccountForm user={user} setupPending={!process.env.ADMIN_USER_ID} admin={user.userId===process.env.ADMIN_USER_ID}/>;}
