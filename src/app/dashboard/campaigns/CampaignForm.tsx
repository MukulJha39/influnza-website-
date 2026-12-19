'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Art } from '@/components/brand/Art';
import { Alert, Button, Chip, Field, Spinner, TextArea, cx } from '@/components/ui';
import { ApiError, campaignsApi, catalogApi, type Catalog, type CampaignInput, type OwnCampaign } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { budgetText, endOfDayIst, istDateInput } from '@/lib/campaigns';
import { formatPaise, paiseToRupeesInput, rupeesToPaise } from '@/lib/money';
import { formatDate } from '@/lib/orders';
import { BackLink, BrandAvatar, TagChip } from './CampaignUi';

const MAX_LINKS = 5;
const MAX_NICHES = 3;
const MAX_LANGUAGES = 5;
const MAX_CREATORS = 20;
const DAY_MS = 24 * 60 * 60 * 1000;
const DEADLINE_PRESETS = [3, 7, 14, 30];

type Errors = Partial<Record<keyof CampaignInput | 'form', string>>;

/** Create a post, or edit one that is waiting for approval or was sent back. */
export function CampaignForm({ id }: { id?: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [existing, setExisting] = useState<OwnCampaign | null>(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    catalogApi.get().then(setCatalog, (err: ApiError) => setLoadError(err.message));
    if (id) {
      campaignsApi.getMine(id).then(
        ({ campaign }) => setExisting(campaign),
        (err: ApiError) => setLoadError(err.status === 404 ? 'We could not find this post.' : err.message),
      );
    }
  }, [id]);

  if (!user) return null;
  if (user.role !== 'buyer') {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-10">
        <Alert tone="info">Only brands can post requirements. See open brand posts under Brand posts.</Alert>
      </main>
    );
  }
  if (loadError) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-10">
        <Alert>{loadError}</Alert>
      </main>
    );
  }
  if (!catalog || (id && !existing)) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
        <Spinner />
      </div>
    );
  }
  if (existing && !['pending_review', 'rejected'].includes(existing.status)) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-10">
        <Alert tone="info">Live and closed posts cannot be edited. Close this post and create a new one instead.</Alert>
        <Link href={`/dashboard/campaigns/${existing.id}`} className="mt-4 inline-block text-sm font-semibold text-brand-700">
          ← Back to the post
        </Link>
      </main>
    );
  }
  return (
    <FormBody
      catalog={catalog}
      existing={existing}
      brandName={user.name}
      onSaved={(campaignId) => router.push(`/dashboard/campaigns/${campaignId}`)}
    />
  );
}

function Section({ step, title, text, children }: { step: number; title: string; text?: string; children: ReactNode }) {
  return (
    <section className="glass rounded-[28px] p-5 sm:p-7">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-brand-600 to-fuchsia-500 text-sm font-extrabold text-white shadow-md">
          {step}
        </span>
        <div>
          <h2 className="text-lg font-bold text-ink">{title}</h2>
          {text && <p className="text-sm text-ink/60">{text}</p>}
        </div>
      </div>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Label({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
      <span className="text-sm font-semibold text-ink">{children}</span>
      {hint && <span className="text-xs text-ink/55">{hint}</span>}
    </div>
  );
}

function FormBody({ catalog, existing, brandName, onSaved }: { catalog: Catalog; existing: OwnCampaign | null; brandName: string; onSaved: (id: string) => void }) {
  const [title, setTitle] = useState(existing?.title ?? '');
  const [categorySlug, setCategorySlug] = useState(existing?.category?.slug ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [links, setLinks] = useState((existing?.links ?? []).join('\n'));
  const [nicheSlugs, setNicheSlugs] = useState<string[]>(existing?.niches.map((n) => n.slug) ?? []);
  const [languages, setLanguages] = useState<string[]>(existing?.languages ?? []);
  const [city, setCity] = useState(existing?.city ?? '');
  const [budgetMin, setBudgetMin] = useState(existing?.budgetMinPaise !== undefined ? paiseToRupeesInput(existing.budgetMinPaise) : '');
  const [budgetMax, setBudgetMax] = useState(existing?.budgetMaxPaise !== undefined ? paiseToRupeesInput(existing.budgetMaxPaise) : '');
  const [applyBy, setApplyBy] = useState(() => {
    const saved = existing?.applyBy && new Date(existing.applyBy).getTime() > Date.now() ? existing.applyBy : null;
    return istDateInput(saved ?? new Date(Date.now() + 7 * DAY_MS));
  });
  const [creatorsNeeded, setCreatorsNeeded] = useState(existing?.creatorsNeeded ?? 1);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  // Fixed for the life of the form: the date limits only guide the picker, the API checks the real window
  const [{ today, lastDay, presets }] = useState(() => ({
    today: istDateInput(new Date()),
    lastDay: istDateInput(new Date(Date.now() + 60 * DAY_MS)),
    presets: DEADLINE_PRESETS.map((days) => ({ days, date: istDateInput(new Date(Date.now() + days * DAY_MS)) })),
  }));

  const toggle = (list: string[], value: string, max: number) =>
    list.includes(value) ? list.filter((v) => v !== value) : list.length >= max ? list : [...list, value];

  const category = catalog.serviceCategories.find((c) => c.slug === categorySlug);
  const linkList = links.split(/\s+/).map((l) => l.trim()).filter(Boolean);
  const minPreview = budgetMin.trim() ? rupeesToPaise(budgetMin) : undefined;
  const maxPreview = budgetMax.trim() ? rupeesToPaise(budgetMax) : undefined;
  const budgetPreview = budgetText(minPreview ?? undefined, maxPreview ?? undefined);

  const checklist = [
    { done: title.trim().length >= 5, label: 'A clear title' },
    { done: Boolean(category), label: 'Type of content' },
    { done: description.trim().length >= 30, label: 'The brief (30+ characters)' },
    { done: Boolean(applyBy), label: 'Last date to apply' },
  ];
  const ready = checklist.every((c) => c.done);

  function build(): CampaignInput | null {
    const next: Errors = {};
    if (title.trim().length < 5) next.title = 'Give the post a title (at least 5 characters)';
    if (!category) next.categoryId = 'Pick a type of content';
    if (description.trim().length < 30) next.description = 'Describe what you need in at least 30 characters';
    if (linkList.length > MAX_LINKS) next.links = `Add up to ${MAX_LINKS} links`;
    else if (linkList.some((l) => !/^https:\/\/\S+$/i.test(l))) next.links = 'Each link must start with https://';
    if (minPreview === null) next.budgetMinPaise = 'Enter an amount in rupees, like 5000';
    if (maxPreview === null) next.budgetMaxPaise = 'Enter an amount in rupees, like 15000';
    if (typeof minPreview === 'number' && typeof maxPreview === 'number' && minPreview > maxPreview) next.budgetMaxPaise = 'Must be at least the lowest budget';
    if (!applyBy) next.applyBy = 'Pick the last date to apply';
    if (creatorsNeeded < 1 || creatorsNeeded > MAX_CREATORS) next.creatorsNeeded = `Between 1 and ${MAX_CREATORS} creators`;
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(Object.keys(next)[0] === 'categoryId' ? 'category-0' : Object.keys(next)[0])?.focus();
      return null;
    }
    return {
      title: title.trim(),
      categoryId: category!.id,
      description: description.trim(),
      links: linkList,
      nicheIds: nicheSlugs.map((slug) => catalog.niches.find((n) => n.slug === slug)!.id),
      ...(city.trim() ? { city: city.trim() } : {}),
      languages,
      ...(typeof minPreview === 'number' ? { budgetMinPaise: minPreview } : {}),
      ...(typeof maxPreview === 'number' ? { budgetMaxPaise: maxPreview } : {}),
      applyBy: endOfDayIst(applyBy),
      creatorsNeeded,
    };
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const body = build();
    if (!body) return;
    setSaving(true);
    try {
      const { campaign } = existing ? await campaignsApi.update(existing.id, body) : await campaignsApi.create(body);
      onSaved(campaign.id);
    } catch (err) {
      const apiError = err as ApiError;
      const fields = apiError.fieldErrors;
      const fieldFor = (prefix: string) => Object.entries(fields).find(([path]) => path === prefix || path.startsWith(`${prefix}.`))?.[1];
      const mapped: Errors = {
        title: fieldFor('title'),
        categoryId: fieldFor('categoryId'),
        description: fieldFor('description'),
        links: fieldFor('links'),
        nicheIds: fieldFor('nicheIds'),
        languages: fieldFor('languages'),
        budgetMinPaise: fieldFor('budgetMinPaise'),
        budgetMaxPaise: fieldFor('budgetMaxPaise'),
        applyBy: fieldFor('applyBy'),
        creatorsNeeded: fieldFor('creatorsNeeded'),
      };
      const anyField = Object.values(mapped).some(Boolean);
      setErrors({ ...mapped, form: anyField ? undefined : apiError.message });
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <BackLink href={existing ? `/dashboard/campaigns/${existing.id}` : '/dashboard/campaigns'}>{existing ? 'Back to the post' : 'My campaign posts'}</BackLink>

      <section className="hero-panel relative mt-3 overflow-hidden rounded-[32px] p-7 sm:p-8">
        <p className="text-sm font-semibold text-brand-700">{existing ? 'Edit and resend' : 'New campaign post'}</p>
        <h1 className="mt-1 max-w-xl text-3xl font-extrabold leading-tight text-ink sm:text-4xl">{existing ? 'Edit your post' : 'Tell creators what you need'}</h1>
        <p className="mt-2 max-w-lg text-ink/75">
          It takes about 2 minutes. Our team checks every post, usually within a day, then approved creators send you their price and pitch.
        </p>
        <Art name="boyCamera" eager float className="absolute -bottom-4 right-8 hidden w-60 lg:block" sizes="260px" />
      </section>

      {existing?.status === 'rejected' && existing.rejection?.reason && (
        <div className="mt-4">
          <Alert>Our team asked for changes: “{existing.rejection.reason}”. Saving sends the post for review again.</Alert>
        </div>
      )}

      <form onSubmit={submit} noValidate className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <Section step={1} title="The basics" text="What should creators make for you?">
            <Field
              id="title"
              label="Post title"
              value={title}
              maxLength={120}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
              placeholder="e.g. Monsoon jacket launch reel"
              hint={`${title.trim().length}/120 · A short headline creators will see first.`}
            />
            <fieldset>
              <legend className="w-full">
                <Label>Type of content</Label>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {catalog.serviceCategories.map((c, i) => {
                  const selected = c.slug === categorySlug;
                  return (
                    <label
                      key={c.id}
                      className={cx(
                        'flex cursor-pointer items-start gap-3 rounded-2xl p-4 ring-1 transition',
                        'has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-300/60',
                        selected ? 'bg-brand-50 ring-2 ring-brand-500' : 'bg-white/80 ring-brand-100 hover:bg-white hover:ring-brand-300',
                      )}
                    >
                      <input
                        id={`category-${i}`}
                        type="radio"
                        name="category"
                        value={c.slug}
                        checked={selected}
                        onChange={() => setCategorySlug(c.slug)}
                        className="mt-1 h-4 w-4 accent-brand-600"
                      />
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink">{c.name}</span>
                        <span className="block text-xs text-ink/60">
                          {c.description ? `${c.description} · ` : ''}
                          Usually {formatPaise(c.minPricePaise)} – {formatPaise(c.maxPricePaise)}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.categoryId && <p className="mt-1.5 text-sm text-rose-600">{errors.categoryId}</p>}
            </fieldset>
          </Section>

          <Section step={2} title="The brief" text="Creators read this before they apply, and the one you hire works from it.">
            <TextArea
              id="description"
              label="What do you need?"
              value={description}
              maxLength={3000}
              onChange={(e) => setDescription(e.target.value)}
              error={errors.description}
              hint={`${description.trim().length}/3000`}
              placeholder={
                'We are launching a waterproof jacket.\n\n• Show it on a rainy day out\n• Mention free shipping\n• Tag @ourbrand\n• No competitor products in frame'
              }
              className="[&_textarea]:min-h-44"
            />
            <div className="flex flex-wrap gap-1.5 text-xs text-ink/60">
              <span className="font-semibold text-ink/70">Good briefs mention:</span>
              {['the product', 'key message', "do's & don'ts", 'tags & hashtags', 'go-live date'].map((t) => (
                <span key={t} className="rounded-full bg-brand-50 px-2 py-0.5 text-brand-700">
                  {t}
                </span>
              ))}
            </div>
            <TextArea
              id="links"
              label="Reference links (optional)"
              value={links}
              onChange={(e) => setLinks(e.target.value)}
              error={errors.links}
              hint={`Product page, mood board or example posts. One per line, up to ${MAX_LINKS}.`}
              placeholder="https://"
              className="[&_textarea]:min-h-20"
            />
          </Section>

          <Section step={3} title="Budget and timing" text="Creators still quote their own price; a budget helps the right ones apply.">
            <div>
              <Label hint="Optional · per creator, everything included">Budget</Label>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field id="budgetMinPaise" label="From" prefix="₹" inputMode="decimal" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} error={errors.budgetMinPaise} placeholder="5,000" />
                <Field id="budgetMaxPaise" label="Up to" prefix="₹" inputMode="decimal" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} error={errors.budgetMaxPaise} placeholder="15,000" />
              </div>
            </div>

            <div>
              <Label hint="Applications close at 11:59 pm that day">Last date to apply</Label>
              <div className="mb-2 flex flex-wrap gap-2">
                {presets.map((p) => (
                  <Chip key={p.days} selected={applyBy === p.date} onClick={() => setApplyBy(p.date)}>
                    {p.days} days
                  </Chip>
                ))}
              </div>
              <Field id="applyBy" label="Or pick a date" type="date" min={today} max={lastDay} value={applyBy} onChange={(e) => setApplyBy(e.target.value)} error={errors.applyBy} className="[&>label]:sr-only" />
            </div>

            <div>
              <Label hint="The post closes once you’ve hired this many">Creators needed</Label>
              <div className="inline-flex items-center gap-1 rounded-full bg-white/90 p-1 ring-1 ring-brand-100">
                <button
                  type="button"
                  aria-label="One fewer creator"
                  disabled={creatorsNeeded <= 1}
                  onClick={() => setCreatorsNeeded((n) => Math.max(1, n - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-xl font-bold text-brand-700 transition hover:bg-brand-50 disabled:opacity-40"
                >
                  −
                </button>
                <output id="creatorsNeeded" aria-live="polite" className="min-w-16 text-center text-lg font-extrabold text-ink">
                  {creatorsNeeded}
                </output>
                <button
                  type="button"
                  aria-label="One more creator"
                  disabled={creatorsNeeded >= MAX_CREATORS}
                  onClick={() => setCreatorsNeeded((n) => Math.min(MAX_CREATORS, n + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-xl font-bold text-brand-700 transition hover:bg-brand-50 disabled:opacity-40"
                >
                  +
                </button>
              </div>
              {errors.creatorsNeeded && <p className="mt-1.5 text-sm text-rose-600">{errors.creatorsNeeded}</p>}
            </div>
          </Section>

          <Section step={4} title="Who you’re looking for" text="Optional. Helps the right creators find your post.">
            <fieldset>
              <legend className="w-full">
                <Label hint={`${nicheSlugs.length}/${MAX_NICHES}`}>Niches</Label>
              </legend>
              <div className="flex flex-wrap gap-2">
                {catalog.niches.map((n) => (
                  <Chip
                    key={n.id}
                    selected={nicheSlugs.includes(n.slug)}
                    disabled={nicheSlugs.length >= MAX_NICHES}
                    onClick={() => setNicheSlugs((list) => toggle(list, n.slug, MAX_NICHES))}
                  >
                    {n.name}
                  </Chip>
                ))}
              </div>
              {errors.nicheIds && <p className="mt-1.5 text-sm text-rose-600">{errors.nicheIds}</p>}
            </fieldset>

            <fieldset>
              <legend className="w-full">
                <Label hint={`${languages.length}/${MAX_LANGUAGES}`}>Languages</Label>
              </legend>
              <div className="flex flex-wrap gap-2">
                {catalog.languages.map((l) => (
                  <Chip key={l} selected={languages.includes(l)} disabled={languages.length >= MAX_LANGUAGES} onClick={() => setLanguages((list) => toggle(list, l, MAX_LANGUAGES))}>
                    {l}
                  </Chip>
                ))}
              </div>
              {errors.languages && <p className="mt-1.5 text-sm text-rose-600">{errors.languages}</p>}
            </fieldset>

            <Field id="city" label="Preferred city" value={city} maxLength={80} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Mumbai" />
          </Section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink/55">How creators will see it</p>
            <div className="glass rounded-[28px] p-5">
              <div className="flex items-center gap-3">
                <BrandAvatar name={brandName} size="h-10 w-10 text-base" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{brandName}</p>
                  <p className="text-xs text-ink/55">Apply by {applyBy ? formatDate(endOfDayIst(applyBy)) : '—'}</p>
                </div>
              </div>
              <p className={cx('mt-3 line-clamp-2 text-lg font-extrabold leading-snug', title.trim() ? 'text-ink' : 'text-ink/30')}>{title.trim() || 'Your post title'}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {category ? <TagChip icon="🎬">{category.name}</TagChip> : <TagChip>Type of content</TagChip>}
                {nicheSlugs.slice(0, 2).map((slug) => (
                  <TagChip key={slug}>{catalog.niches.find((n) => n.slug === slug)?.name}</TagChip>
                ))}
                {city.trim() && <TagChip icon="📍">{city.trim()}</TagChip>}
              </div>
              <p className={cx('mt-3 line-clamp-3 whitespace-pre-line text-sm', description.trim() ? 'text-ink/70' : 'text-ink/30')}>
                {description.trim() || 'Your brief appears here.'}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-brand-100">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/55">Budget</p>
                  <p className="font-extrabold text-ink">{budgetPreview ?? 'Open to quotes'}</p>
                </div>
                <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-brand-100">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/55">Creators</p>
                  <p className="font-extrabold text-ink">{creatorsNeeded}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass rounded-[28px] p-5">
            <p className="text-sm font-bold text-ink">Before you send</p>
            <ul className="mt-3 space-y-2 text-sm">
              {checklist.map((c) => (
                <li key={c.label} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cx(
                      'flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold',
                      c.done ? 'bg-emerald-500 text-white' : 'bg-brand-100 text-brand-400',
                    )}
                  >
                    {c.done ? '✓' : ''}
                  </span>
                  <span className={c.done ? 'text-ink' : 'text-ink/55'}>
                    {c.label}
                    <span className="sr-only">{c.done ? ' (done)' : ' (to do)'}</span>
                  </span>
                </li>
              ))}
            </ul>
            {errors.form && (
              <div className="mt-4">
                <Alert>{errors.form}</Alert>
              </div>
            )}
            <Button type="submit" className={cx('mt-5 w-full', !ready && 'opacity-80')} loading={saving}>
              {existing ? 'Save and send for review' : 'Send for review'} →
            </Button>
            <p className="mt-2 text-center text-xs text-ink/55">Free to post. You only pay when you hire.</p>
          </div>
        </aside>
      </form>
    </main>
  );
}
