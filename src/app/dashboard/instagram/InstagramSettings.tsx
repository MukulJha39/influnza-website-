'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Art } from '@/components/brand/Art';
import { Icon, InstagramGlyph } from '@/components/brand/Icons';
import { Alert, Button, Field, Pill, Spinner, cx } from '@/components/ui';
import {
  ApiError,
  creatorsApi,
  instagramApi,
  type InstagramConnection,
  type InstagramMedia,
  type InstagramStatus,
  type Verification,
} from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

/** Messages for ?result=error&reason=… from the OAuth callback. */
const CALLBACK_ERRORS: Record<string, string> = {
  access_denied: 'You cancelled the Instagram connection. You can try again whenever you are ready.',
  not_professional:
    'This is a personal Instagram account. Switch it to a Creator or Business account in the Instagram app (Settings → Account type and tools), then connect again.',
  account_in_use: 'This Instagram account is already linked to another Influnza creator. Contact support if this is your account.',
  invalid_state: 'The connection link was invalid or already used. Please start again.',
  expired_state: 'The connection took too long. Please start again.',
  code_exchange_failed: 'Instagram did not accept the connection. Please try again.',
  instagram_unavailable: 'Instagram is not responding right now. Please try again in a few minutes.',
  not_creator: 'Only creator accounts can connect Instagram.',
};

const fmt = (n?: number) =>
  n === undefined ? '—' : new Intl.NumberFormat('en-IN', { notation: n >= 10_000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(n);

const timeAgo = (iso?: string) => {
  if (!iso) return 'never';
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `${hours} h ago` : `${Math.round(hours / 24)} d ago`;
};

export function InstagramSettings() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<InstagramStatus | null>(null);
  const [loadError, setLoadError] = useState('');
  // Show the OAuth outcome from the callback redirect once
  const [banner, setBanner] = useState<{ tone: 'success' | 'error'; text: string } | null>(() => {
    const result = searchParams.get('result');
    if (result === 'connected') return { tone: 'success', text: 'Instagram connected. Your account is now waiting for verification.' };
    if (result) return { tone: 'error', text: CALLBACK_ERRORS[searchParams.get('reason') ?? ''] ?? 'Instagram connection failed. Please try again.' };
    return null;
  });

  // Clean the URL so a page refresh does not repeat the message
  useEffect(() => {
    if (searchParams.get('result')) router.replace('/dashboard/instagram');
  }, [searchParams, router]);

  const load = useCallback(
    () =>
      instagramApi.status().then(
        (next) => {
          setStatus(next);
          setLoadError('');
        },
        (err: ApiError) => setLoadError(err.message),
      ),
    [],
  );

  useEffect(() => {
    if (user?.role === 'buyer') router.replace('/dashboard');
    else if (user?.role === 'creator') void load();
  }, [user, router, load]);

  if (user?.role !== 'creator') return null;

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-8">
      <Link href="/dashboard" className="text-sm font-semibold text-ink/60 hover:text-ink">
        ← Dashboard
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink">Instagram &amp; verification</h1>
      <p className="mt-1 text-ink/65">Connect your Instagram professional account so buyers can trust your reach.</p>

      <div className="mt-6 space-y-5">
        {banner && <Alert tone={banner.tone}>{banner.text}</Alert>}
        {status?.provider === 'mock' && (
          <Alert tone="info">Development mode: connecting uses a demo Instagram account, not Meta.</Alert>
        )}
        {loadError && <Alert>{loadError}</Alert>}

        {!status && !loadError ? (
          <div className="flex justify-center py-16 text-brand-600">
            <Spinner />
          </div>
        ) : (
          status && (
            <>
              <VerificationCard verification={status.verification} />
              {status.connection ? (
                <ConnectionCard status={status} connection={status.connection} onChange={setStatus} onBanner={setBanner} reload={load} />
              ) : (
                <NotConnected status={status} onSubmitted={load} />
              )}
            </>
          )
        )}
      </div>
    </main>
  );
}

function VerificationCard({ verification }: { verification: Verification }) {
  const tones = {
    unverified: { label: 'Not verified', cls: 'bg-white text-ink/70 ring-brand-100', text: 'Connect Instagram to start verification.' },
    pending: { label: 'Under review', cls: 'bg-amber-50 text-amber-700 ring-amber-200', text: 'Our team is reviewing your account. This usually takes 1–2 working days.' },
    approved: { label: 'Verified', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200', text: 'Your Instagram account is verified.' },
    rejected: { label: 'Not approved', cls: 'bg-rose-50 text-rose-700 ring-rose-200', text: 'Your verification was not approved.' },
  }[verification.status];

  return (
    <section className="glass flex flex-col gap-3 rounded-[28px] p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <span className="icon-tile flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
          <Icon name="shield" />
        </span>
        <div>
          <p className="font-bold text-ink">Creator verification</p>
          <p className="text-sm text-ink/65">{tones.text}</p>
          {verification.status === 'rejected' && verification.reason && (
            <p className="mt-1 text-sm text-rose-700">Reason: {verification.reason}</p>
          )}
        </div>
      </div>
      <span className={cx('self-start rounded-full px-3 py-1 text-sm font-semibold ring-1 sm:self-center', tones.cls)}>{tones.label}</span>
    </section>
  );
}

function useConnect() {
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');
  const start = async () => {
    setConnecting(true);
    setError('');
    try {
      const { authorizeUrl } = await instagramApi.connect();
      window.location.assign(authorizeUrl);
    } catch (err) {
      setError((err as ApiError).message);
      setConnecting(false);
    }
  };
  return { connecting, error, start };
}

function NotConnected({ status, onSubmitted }: { status: InstagramStatus; onSubmitted: () => void }) {
  const { connecting, error, start } = useConnect();
  const [showManual, setShowManual] = useState(false);
  const manual = status.manualVerification;

  return (
    <>
      <section className="hero-panel relative overflow-hidden rounded-[32px] p-7 sm:p-9">
        <Pill>
          <Icon name="star" className="h-3.5 w-3.5" /> Recommended
        </Pill>
        <h2 className="mt-4 max-w-md text-2xl font-extrabold leading-tight text-ink sm:text-3xl">Connect your Instagram</h2>
        <ul className="mt-4 max-w-md space-y-2 text-sm text-ink/75">
          <li>• Needs a Creator or Business (professional) Instagram account</li>
          <li>• We read your profile, followers, recent posts and account insights</li>
          <li>• We never post for you or read your messages</li>
          <li>• You can disconnect at any time</li>
        </ul>
        {error && (
          <div className="mt-4 max-w-md">
            <Alert>{error}</Alert>
          </div>
        )}
        <Button className="mt-6 px-6 py-3 text-base" loading={connecting} onClick={start}>
          Connect Instagram <span aria-hidden="true">→</span>
        </Button>
        <Art name="instagram" float className="absolute bottom-8 right-8 hidden w-36 rotate-[10deg] sm:block" sizes="150px" />
        <Art name="likes" float delay={1.8} className="absolute right-36 top-6 hidden w-32 lg:block" sizes="130px" />
      </section>

      <section className="glass rounded-[28px] p-6">
        {manual?.submittedAt && status.verification.method === 'manual' ? (
          <p className="text-sm text-ink/70">
            You asked us to verify <strong className="text-ink">@{manual.instagramHandle}</strong> manually. You can still
            connect Instagram above for faster verification.
          </p>
        ) : showManual ? (
          <ManualForm onSubmitted={onSubmitted} />
        ) : (
          <button className="text-sm font-semibold text-brand-700 hover:text-brand-800" onClick={() => setShowManual(true)}>
            Can&apos;t connect? Ask us to verify you manually →
          </button>
        )}
      </section>
    </>
  );
}

function ManualForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [handle, setHandle] = useState('');
  const [followers, setFollowers] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!handle.trim()) {
      setErrors({ instagramHandle: 'Enter your Instagram username' });
      return;
    }
    setSubmitting(true);
    setErrors({});
    setError('');
    try {
      await creatorsApi.submitManualVerification({
        instagramHandle: handle,
        followersClaimed: followers ? Number(followers.replace(/\D/g, '')) : undefined,
        note: note || undefined,
      });
      onSubmitted();
    } catch (err) {
      const apiError = err as ApiError;
      if (apiError.code === 'VALIDATION_ERROR') setErrors(apiError.fieldErrors);
      else setError(apiError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-ink">Manual verification</h2>
        <p className="text-sm text-ink/65">Our team will check your public profile. This is slower than connecting Instagram.</p>
      </div>
      {error && <Alert>{error}</Alert>}
      <Field
        id="instagramHandle"
        label="Instagram username or profile link"
        prefix="@"
        placeholder="yourhandle"
        value={handle}
        onChange={(e) => setHandle(e.target.value)}
        error={errors.instagramHandle}
      />
      <Field
        id="followersClaimed"
        label="Followers (approximate)"
        inputMode="numeric"
        placeholder="12000"
        value={followers}
        onChange={(e) => setFollowers(e.target.value)}
        error={errors.followersClaimed}
      />
      <Field id="note" label="Anything we should know? (optional)" value={note} onChange={(e) => setNote(e.target.value)} error={errors.note} />
      <Button type="submit" loading={submitting}>
        Submit for review
      </Button>
    </form>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/70 p-4 text-center">
      <p className="text-xl font-extrabold text-ink">{value}</p>
      <p className="text-xs text-ink/60">{label}</p>
    </div>
  );
}

function ConnectionCard({
  status,
  connection,
  onChange,
  onBanner,
  reload,
}: {
  status: InstagramStatus;
  connection: InstagramConnection;
  onChange: (s: InstagramStatus) => void;
  onBanner: (b: { tone: 'success' | 'error'; text: string }) => void;
  reload: () => Promise<void>;
}) {
  const { connecting, error: connectError, start } = useConnect();
  const [syncing, setSyncing] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const active = connection.status === 'active';

  async function sync() {
    setSyncing(true);
    try {
      const result = await instagramApi.sync();
      onChange(result.status);
      onBanner({ tone: 'success', text: result.queued ? 'Refresh started. New numbers will appear shortly.' : 'Instagram data refreshed.' });
    } catch (err) {
      onBanner({ tone: 'error', text: (err as ApiError).message });
    } finally {
      setSyncing(false);
    }
  }

  async function disconnect() {
    setDisconnecting(true);
    try {
      await instagramApi.disconnect();
      onBanner({ tone: 'success', text: 'Instagram disconnected. We deleted your access token and post copies.' });
      await reload();
    } catch (err) {
      onBanner({ tone: 'error', text: (err as ApiError).message });
    } finally {
      setDisconnecting(false);
      setConfirmDisconnect(false);
    }
  }

  const insights = status.insights?.insights;
  const engagement = connection.engagementRateBp !== undefined ? `${(connection.engagementRateBp / 100).toFixed(2)}%` : '—';

  return (
    <>
      {!active && (
        <Alert>
          {connection.status === 'expired'
            ? 'Your Instagram connection expired. Reconnect to keep your stats up to date.'
            : 'Instagram access was removed or is no longer valid. Reconnect your account to stay verified.'}
          {connectError && <span className="mt-1 block">{connectError}</span>}
        </Alert>
      )}

      <section className="glass rounded-[28px] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {connection.profilePictureUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- Instagram CDN URLs expire; not worth optimising
              <img src={connection.profilePictureUrl} alt="" className="h-16 w-16 rounded-full object-cover ring-2 ring-white" />
            ) : (
              <InstagramGlyph className="h-16 w-16" />
            )}
            <div>
              <p className="text-lg font-bold text-ink">@{connection.username}</p>
              <p className="text-sm text-ink/60">
                {connection.name} · {connection.accountType === 'BUSINESS' ? 'Business' : 'Creator'} account
              </p>
              <p className="mt-1 text-xs text-ink/50">
                {active ? `Updated ${timeAgo(connection.lastSyncedAt)}` : `Status: ${connection.status}`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {active ? (
              <Button variant="soft" loading={syncing} onClick={sync}>
                Refresh data
              </Button>
            ) : (
              <Button loading={connecting} onClick={start}>
                Reconnect Instagram
              </Button>
            )}
            {!confirmDisconnect ? (
              <Button variant="ghost" onClick={() => setConfirmDisconnect(true)}>
                Disconnect
              </Button>
            ) : (
              <span className="flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-sm text-rose-700 ring-1 ring-rose-200">
                Disconnect?
                <button className="font-semibold underline" disabled={disconnecting} onClick={disconnect}>
                  {disconnecting ? 'Removing…' : 'Yes'}
                </button>
                <button className="font-semibold" onClick={() => setConfirmDisconnect(false)}>
                  No
                </button>
              </span>
            )}
          </div>
        </div>

        {active && connection.lastSyncError && (
          <p className="mt-4 text-sm text-amber-700">The last refresh failed; we will retry automatically.</p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat value={fmt(connection.followersCount)} label="Followers" />
          <Stat value={fmt(connection.mediaCount)} label="Posts" />
          <Stat value={engagement} label="Engagement" />
          <Stat value={fmt(connection.avgLikes)} label="Avg. likes" />
        </div>

        {active && (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {connection.insightsUnavailable || !insights ? (
              <p className="col-span-full text-xs text-ink/55">
                Account insights are not available{connection.insightsUnavailable ? ' (permission not granted)' : ' yet'}.
              </p>
            ) : (
              <>
                <Stat value={fmt(insights.reach)} label={`Reach (${status.insights?.insightsPeriodDays ?? 28} days)`} />
                <Stat value={fmt(insights.views)} label="Views" />
                <Stat value={fmt(insights.accounts_engaged)} label="Accounts engaged" />
                <Stat value={fmt(insights.total_interactions)} label="Interactions" />
              </>
            )}
          </div>
        )}
      </section>

      {active && status.recentMedia.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-ink">Recent posts</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {status.recentMedia.map((m) => (
              <MediaTile key={m.igMediaId} media={m} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function MediaTile({ media }: { media: InstagramMedia }) {
  const image = media.thumbnailUrl ?? (media.mediaType === 'IMAGE' ? media.mediaUrl : undefined);
  return (
    <a
      href={media.permalink}
      target="_blank"
      rel="noopener noreferrer"
      className="glass group block overflow-hidden rounded-2xl"
    >
      <div className="flex aspect-square items-center justify-center bg-brand-50">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- Instagram CDN URLs expire
          <img src={image} alt={media.caption?.slice(0, 80) ?? 'Instagram post'} className="h-full w-full object-cover" />
        ) : (
          <span className="text-xs font-semibold text-brand-700">{media.mediaProductType === 'REELS' ? 'Reel' : media.mediaType ?? 'Post'}</span>
        )}
      </div>
      <div className="flex justify-between px-3 py-2 text-xs text-ink/65">
        <span>♥ {fmt(media.likeCount)}</span>
        <span>💬 {fmt(media.commentsCount)}</span>
      </div>
    </a>
  );
}
