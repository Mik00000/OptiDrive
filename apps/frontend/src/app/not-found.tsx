import Link from 'next/link';
import { PublicPage } from '@/components/PublicPage';
import { PRIMARY_LINK, TEXT_LINK } from '@/lib/public-styles';

export default function NotFound() {
  return (
    <PublicPage title="There is no page at this address" lead="The link may be old, or the address may have a typo.">
      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
        <Link href="/" className={PRIMARY_LINK}>Go to the home page</Link>
        <Link href="/api-docs" className={TEXT_LINK}>Read the API docs</Link>
      </div>
    </PublicPage>
  );
}
