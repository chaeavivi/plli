import { notFound } from 'next/navigation';
import StarApp from '../../star-app';
import { groupBySlug } from '@/lib/shared';
export default async function GroupMapPage({params}:{params:Promise<{group:string}>}){if(!groupBySlug((await params).group))notFound();return <StarApp mode="map"/>}
