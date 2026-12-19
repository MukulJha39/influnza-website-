'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Stars } from '@/components/discovery/Stars';
import { Alert, Button, Card, Field, ProgressBar, Select, Spinner, TextArea, cx } from '@/components/ui';
import { ApiError, ordersApi, type Dispute, type DisputeReason, type DraftFile, type OrderDetail } from '@/lib/api';
import { formatPaise } from '@/lib/money';
import { DISPUTE_REASONS, formatDateTime } from '@/lib/orders';

type Viewer = 'buyer' | 'creator';

// ---------------------------------------------------------------------------
// Draft uploads
// ---------------------------------------------------------------------------

const MAX_FILES = 5;
const MB = 1024 * 1024;
const FILE_RULES: Record<string, number> = {
  'video/mp4': 500 * MB,
  'video/quicktime': 500 * MB,
  'video/webm': 500 * MB,
  'image/jpeg': 25 * MB,
  'image/png': 25 * MB,
  'image/webp': 25 * MB,
};
const ACCEPT = Object.keys(FILE_RULES).join(',');

export function formatBytes(bytes: number) {
  if (bytes >= MB) return `${(bytes / MB).toFixed(bytes >= 100 * MB ? 0 : 1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

type UploadItem = { key: string; file: File; progress: number; uploadId?: string; error?: string };

/** PUTs a file straight to storage (S3, or the API's disk in development), reporting progress. */
function putFile(url: string, headers: Record<string, string>, file: File, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    for (const [name, value] of Object.entries(headers)) xhr.setRequestHeader(name, value);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status}). Please try again.`)));
    xhr.onerror = () => reject(new Error('Upload failed. Check your connection and try again.'));
    xhr.send(file);
  });
}

/** The creator's "share a draft" form: upload files, paste a link, or both. */
export function DraftForm({
  order,
  busy,
  fieldError,
  onSubmit,
  extra,
}: {
  order: OrderDetail;
  busy: boolean;
  fieldError: string;
  onSubmit: (body: { url?: string; uploadIds?: string[]; note?: string }) => Promise<boolean>;
  extra?: ReactNode;
}) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const update = (key: string, patch: Partial<UploadItem>) => setItems((list) => list.map((item) => (item.key === key ? { ...item, ...patch } : item)));

  async function upload(item: UploadItem) {
    try {
      const slot = await ordersApi.startUpload(order.id, { fileName: item.file.name, contentType: item.file.type, sizeBytes: item.file.size });
      await putFile(slot.target.url, slot.target.headers, item.file, (progress) => update(item.key, { progress }));
      update(item.key, { progress: 100, uploadId: slot.upload.id });
    } catch (err) {
      update(item.key, { error: (err as Error).message });
    }
  }

  function addFiles(files: FileList | null) {
    setError('');
    if (!files) return;
    const room = MAX_FILES - items.length;
    const picked = Array.from(files);
    if (picked.length > room) setError(`You can attach up to ${MAX_FILES} files to a draft.`);
    const added: UploadItem[] = [];
    for (const file of picked.slice(0, Math.max(0, room))) {
      const limit = FILE_RULES[file.type];
      if (!limit) {
        setError(`${file.name}: use MP4, MOV or WebM videos, or JPG, PNG or WebP images.`);
        continue;
      }
      if (file.size > limit) {
        setError(`${file.name} is larger than ${formatBytes(limit)}.`);
        continue;
      }
      added.push({ key: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`, file, progress: 0 });
    }
    setItems((list) => [...list, ...added]);
    added.forEach((item) => void upload(item));
    if (input.current) input.current.value = '';
  }

  const uploading = items.some((item) => !item.uploadId && !item.error);
  const ready = items.filter((item) => item.uploadId).map((item) => item.uploadId as string);
  const canSubmit = !busy && !uploading && (ready.length > 0 || url.trim().length > 0);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const ok = await onSubmit({ url: url.trim() || undefined, uploadIds: ready.length ? ready : undefined, note: note.trim() || undefined });
    if (ok) {
      setItems([]);
      setUrl('');
      setNote('');
    }
  }

  return (
    <form onSubmit={submit} className="mt-3 space-y-3" noValidate>
      <p className="text-sm text-ink/75">
        {order.status === 'revision_requested'
          ? 'The brand asked for changes. Share the updated draft.'
          : 'Upload your draft or share a link to it. The brand has 72 hours to review it.'}
      </p>

      <div className="rounded-2xl border-2 border-dashed border-brand-200 bg-white/60 p-4">
        <input ref={input} id="draft-files" type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => addFiles(e.target.files)} />
        <label htmlFor="draft-files" className={cx('block cursor-pointer text-center text-sm', items.length >= MAX_FILES && 'pointer-events-none opacity-50')}>
          <span className="font-semibold text-brand-700">Choose files</span>
          <span className="block text-xs text-ink/55">Videos up to 500 MB, images up to 25 MB, {MAX_FILES} files at most</span>
        </label>
        {items.length > 0 && (
          <ul className="mt-3 space-y-2">
            {items.map((item) => (
              <li key={item.key} className="rounded-xl bg-white/80 p-3 text-sm ring-1 ring-brand-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate font-semibold text-ink">{item.file.name}</span>
                  <span className="flex shrink-0 items-center gap-3 text-xs text-ink/55">
                    {formatBytes(item.file.size)}
                    {(item.uploadId || item.error) && (
                      <button type="button" className="font-semibold text-rose-600 hover:underline" onClick={() => setItems((list) => list.filter((i) => i.key !== item.key))}>
                        Remove
                      </button>
                    )}
                  </span>
                </div>
                {item.error ? (
                  <p className="mt-1 text-xs text-rose-600">{item.error}</p>
                ) : item.uploadId ? (
                  <p className="mt-1 text-xs font-semibold text-emerald-700">Uploaded</p>
                ) : (
                  <div className="mt-2">
                    <ProgressBar value={item.progress} label={`Uploading ${item.file.name}`} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && <Alert>{error}</Alert>}

      <Field
        id="draft-url"
        label={items.length ? 'Link (optional)' : 'Or share a link'}
        type="url"
        inputMode="url"
        placeholder="Google Drive, Dropbox or WeTransfer link"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        error={fieldError}
      />
      <TextArea id="draft-note" label="Note to the brand (optional)" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} className="[&_textarea]:min-h-20" />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy} disabled={!canSubmit}>
          {uploading ? 'Uploading…' : 'Share draft'}
        </Button>
        {extra}
      </div>
    </form>
  );
}

/** Uploaded draft files, opened through short-lived links. */
export function DraftFiles({ orderId, draftId, files }: { orderId: string; draftId: string; files: DraftFile[] }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  async function open(file: DraftFile, download: boolean) {
    setError('');
    setBusy(`${file.index}-${download}`);
    // Open the tab first so pop-up blockers allow it, then point it at the signed link
    const tab = download ? null : window.open('', '_blank');
    try {
      const link = await ordersApi.fileLink(orderId, draftId, file.index, download);
      if (tab) {
        tab.opener = null;
        tab.location.href = link.url;
      } else {
        window.location.assign(link.url);
      }
    } catch (err) {
      tab?.close();
      setError((err as ApiError).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-2">
      <ul className="space-y-1.5">
        {files.map((file) => (
          <li key={file.index} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-sm ring-1 ring-brand-100">
            <span className="min-w-0 truncate">
              <span className="font-semibold text-ink">{file.name}</span>
              <span className="ml-2 text-xs text-ink/55">{formatBytes(file.sizeBytes)}</span>
            </span>
            <span className="flex gap-3 text-xs font-semibold">
              <button type="button" className="text-brand-700 hover:underline disabled:opacity-50" disabled={!!busy} onClick={() => open(file, false)}>
                View
              </button>
              <button type="button" className="text-brand-700 hover:underline disabled:opacity-50" disabled={!!busy} onClick={() => open(file, true)}>
                Download
              </button>
            </span>
          </li>
        ))}
      </ul>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Disputes
// ---------------------------------------------------------------------------

const splitLinks = (text: string) =>
  text
    .split(/\s+/)
    .map((link) => link.trim())
    .filter(Boolean);

const OUTCOME_TEXT: Record<NonNullable<Dispute['resolution']>['outcome'], string> = {
  continue: 'The order continues with new deadlines.',
  complete: 'The order was completed and the creator is paid.',
  refund: 'The order was cancelled.',
};

export function DisputePanel({ order, viewer, onOrder }: { order: OrderDetail; viewer: Viewer; onOrder: (order: OrderDetail) => void }) {
  const canOpen = order.actions.includes('open_dispute');
  const canMessage = order.actions.includes('dispute_message');
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [loading, setLoading] = useState(Boolean(order.dispute));
  const [formOpen, setFormOpen] = useState(false);
  const [reason, setReason] = useState<DisputeReason | ''>('');
  const [text, setText] = useState('');
  const [links, setLinks] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const disputeId = order.dispute?.id;
  const disputeStatus = order.dispute?.status;
  useEffect(() => {
    if (!disputeId) return;
    let cancelled = false;
    ordersApi.dispute(order.id).then(
      ({ dispute: next }) => {
        if (!cancelled) {
          setDispute(next);
          setLoading(false);
        }
      },
      () => !cancelled && setLoading(false),
    );
    return () => {
      cancelled = true;
    };
  }, [order.id, disputeId, disputeStatus]);

  if (!order.dispute && !canOpen) return null;

  async function openDispute(event: FormEvent) {
    event.preventDefault();
    if (!reason) return;
    setBusy(true);
    setError('');
    try {
      const result = await ordersApi.openDispute(order.id, { reason, description: text.trim(), links: splitLinks(links) });
      setDispute(result.dispute);
      onOrder(result.order);
      setText('');
      setLinks('');
      setFormOpen(false);
    } catch (err) {
      const apiError = err as ApiError;
      setError(Object.values(apiError.fieldErrors)[0] ?? apiError.message);
    } finally {
      setBusy(false);
    }
  }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await ordersApi.disputeMessage(order.id, { text: text.trim(), links: splitLinks(links) });
      setDispute(result.dispute);
      setText('');
      setLinks('');
    } catch (err) {
      const apiError = err as ApiError;
      setError(Object.values(apiError.fieldErrors)[0] ?? apiError.message);
      if (apiError.status === 409) ordersApi.get(order.id).then(({ order: fresh }) => onOrder(fresh), () => undefined);
    } finally {
      setBusy(false);
    }
  }

  const reasons = DISPUTE_REASONS.filter((option) => option.for.includes(viewer));
  const other = viewer === 'buyer' ? 'creator' : 'brand';

  return (
    <Card className={cx(order.dispute?.status === 'open' && 'ring-2 ring-amber-200')}>
      <h2 className="text-lg font-bold text-ink">{order.dispute ? 'Dispute' : 'Problem with this order?'}</h2>
      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}

      {!order.dispute && (
        <>
          <p className="mt-2 text-sm text-ink/70">
            If you can’t sort it out with the {other}, our team will look at the order and decide what happens next. The order is paused while the dispute is open.
          </p>
          {!formOpen ? (
            <Button variant="soft" className="mt-3" onClick={() => setFormOpen(true)}>
              Report a problem
            </Button>
          ) : (
            <form onSubmit={openDispute} className="mt-3 space-y-3" noValidate>
              <Select id="dispute-reason" label="What is wrong?" value={reason} onChange={(e) => setReason(e.target.value as DisputeReason)}>
                <option value="">Choose a reason</option>
                {reasons.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <TextArea
                id="dispute-text"
                label="Describe the problem"
                value={text}
                maxLength={2000}
                onChange={(e) => setText(e.target.value)}
                hint={`The ${other} and our team can read this.`}
              />
              <Field id="dispute-links" label="Links (optional)" placeholder="Screenshots or files, separated by spaces" value={links} onChange={(e) => setLinks(e.target.value)} />
              <div className="flex gap-2">
                <Button type="submit" loading={busy} disabled={busy || !reason || text.trim().length < 20}>
                  Open dispute
                </Button>
                <Button type="button" variant="ghost" disabled={busy} onClick={() => setFormOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </>
      )}

      {order.dispute && loading && (
        <div className="flex justify-center py-6 text-brand-600">
          <Spinner />
        </div>
      )}

      {dispute && (
        <>
          <p className="mt-2 text-sm text-ink/70">
            Opened by {dispute.openedBy === viewer ? 'you' : `the ${other}`} on {formatDateTime(dispute.openedAt)}: <strong>{dispute.reasonLabel}</strong>
          </p>
          {dispute.status === 'open' && (
            <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
              The order is paused while our team reviews it. Deadlines and payouts are on hold. Add anything that helps below.
            </p>
          )}
          <ol className="mt-4 space-y-3">
            {dispute.messages.map((message) => (
              <li
                key={message.id}
                className={cx(
                  'rounded-2xl p-3 text-sm ring-1',
                  message.by === 'admin' ? 'bg-brand-50 ring-brand-200' : message.mine ? 'ml-6 bg-white/90 ring-brand-100' : 'mr-6 bg-white/60 ring-brand-100',
                )}
              >
                <p className="text-xs font-semibold text-ink/60">
                  {message.by === 'admin' ? 'Influnza team' : message.mine ? 'You' : message.by === 'buyer' ? 'Brand' : 'Creator'} · {formatDateTime(message.at)}
                </p>
                <p className="mt-1 whitespace-pre-line text-ink/85">{message.text}</p>
                {message.links.length > 0 && (
                  <ul className="mt-1 space-y-0.5">
                    {message.links.map((link) => (
                      <li key={link}>
                        <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-xs font-semibold text-brand-700 hover:underline">
                          {link}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>

          {dispute.resolution && (
            <div className="mt-4 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-900 ring-1 ring-emerald-200">
              <p className="font-semibold">Resolved {formatDateTime(dispute.resolution.at)}</p>
              <p className="mt-1">
                {OUTCOME_TEXT[dispute.resolution.outcome]}
                {dispute.resolution.outcome === 'refund' && viewer === 'buyer' && ` ${formatPaise(dispute.resolution.refundPaise ?? 0)} is refunded to you.`}
              </p>
              {dispute.resolution.note && <p className="mt-1 whitespace-pre-line text-emerald-800">“{dispute.resolution.note}”</p>}
            </div>
          )}

          {canMessage && dispute.status === 'open' && (
            <form onSubmit={sendMessage} className="mt-4 space-y-3" noValidate>
              <TextArea id="dispute-message" label="Add a message" value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} className="[&_textarea]:min-h-20" />
              <Field id="dispute-message-links" label="Links (optional)" placeholder="Separated by spaces" value={links} onChange={(e) => setLinks(e.target.value)} />
              <Button type="submit" loading={busy} disabled={busy || !text.trim()}>
                Send
              </Button>
            </form>
          )}
        </>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Rating the creator
// ---------------------------------------------------------------------------

export function ReviewPanel({ order, viewer, onReviewed }: { order: OrderDetail; viewer: Viewer; onReviewed: (order: OrderDetail) => void }) {
  const canReview = order.actions.includes('review');
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (order.review) {
    return (
      <Card>
        <h2 className="text-lg font-bold text-ink">{viewer === 'buyer' ? 'Your rating' : 'Brand’s rating'}</h2>
        <p className="mt-2 text-xl">
          <Stars value={order.review.rating} />
          <span className="sr-only">{order.review.rating} out of 5 stars</span>
        </p>
        <p className="mt-1 text-xs text-ink/55">{formatDateTime(order.review.at)}</p>
      </Card>
    );
  }
  if (!canReview || viewer !== 'buyer') return null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await ordersApi.review(order.id, { rating, comment: comment.trim() || undefined });
      const { order: fresh } = await ordersApi.get(order.id);
      onReviewed(fresh);
    } catch (err) {
      const apiError = err as ApiError;
      setError(Object.values(apiError.fieldErrors)[0] ?? apiError.message);
    } finally {
      setBusy(false);
    }
  }

  const shown = hover || rating;
  return (
    <Card className="ring-2 ring-brand-200">
      <h2 className="text-lg font-bold text-ink">Rate {order.creator.name}</h2>
      <p className="mt-1 text-sm text-ink/65">Your rating appears on their profile with your first name. You can rate an order once.</p>
      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}
      <form onSubmit={submit} className="mt-3 space-y-3" noValidate>
        <div role="radiogroup" aria-label="Rating" className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value > 1 ? 's' : ''}`}
              onMouseEnter={() => setHover(value)}
              onClick={() => setRating(value)}
              className={cx('text-3xl leading-none transition', value <= shown ? 'text-amber-400' : 'text-ink/20 hover:text-amber-200')}
            >
              ★
            </button>
          ))}
        </div>
        <TextArea id="review-comment" label="Comment (optional)" value={comment} maxLength={1000} onChange={(e) => setComment(e.target.value)} className="[&_textarea]:min-h-20" />
        <Button type="submit" loading={busy} disabled={busy || !rating}>
          Submit rating
        </Button>
      </form>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Receipts
// ---------------------------------------------------------------------------

export function ReceiptLinks({ order }: { order: OrderDetail }) {
  if (!order.paymentId && !order.balancePaymentId) return null;
  return (
    <div className="mt-4 border-t border-brand-100 pt-3 text-sm">
      <p className="font-semibold text-ink">Receipts</p>
      <ul className="mt-1 space-y-1">
        {order.paymentId && (
          <li>
            <Link href={`/dashboard/receipts/${order.paymentId}`} className="font-semibold text-brand-700 hover:underline">
              Booking payment receipt
            </Link>
          </li>
        )}
        {order.balancePaymentId && (
          <li>
            <Link href={`/dashboard/receipts/${order.balancePaymentId}`} className="font-semibold text-brand-700 hover:underline">
              Balance payment receipt
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
}
