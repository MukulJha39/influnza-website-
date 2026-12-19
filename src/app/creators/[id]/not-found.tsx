import Link from 'next/link';
import { Art } from '@/components/brand/Art';
import { buttonClass } from '@/components/ui';

export default function CreatorNotFound() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-16">
      <div className="glass mx-auto flex max-w-lg flex-col items-center rounded-[28px] p-8 text-center">
        <div className="relative mb-2 h-44 w-56" aria-hidden="true">
          <Art name="cloud" float className="absolute left-0 top-2 w-32 opacity-90" sizes="130px" />
          <Art name="girlBust" className="absolute bottom-0 right-2 w-36" sizes="150px" />
        </div>
        <h1 className="text-2xl font-extrabold text-ink">This creator isn&apos;t available</h1>
        <p className="mt-2 text-ink/70">
          The link may be wrong, or the creator is not taking bookings on Influnza right now.
        </p>
        <Link href="/creators" className={buttonClass('primary', 'mt-6')}>
          Browse creators
        </Link>
      </div>
    </main>
  );
}
