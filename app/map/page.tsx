import { redirect } from 'next/navigation';
import StarApp from '../star-app';
import { context } from '@/lib/server';
import { groupByKey } from '@/lib/shared';
export const dynamic='force-dynamic';
// Older links and sign-in redirects land here; send joined members to their group's own address.
export default async function MapPage(){const g=groupByKey((await context()).group);if(g)redirect(`/map/${g.slug}`);return <StarApp mode="map"/>}
