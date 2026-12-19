'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Art } from '@/components/brand/Art';
import { Icon } from '@/components/brand/Icons';
import { Alert, Button, Card, Field, Pill, Select, Spinner, TextArea, cx } from '@/components/ui';
import { ApiError, catalogApi, servicesApi, type CreatorService, type ServiceCategory } from '@/lib/api';
import { formatPaise, paiseToRupeesInput, rupeesToPaise } from '@/lib/money';
import { useCreatorOnly } from '../useCreatorOnly';

interface Draft {
  categoryId: string;
  title: string;
  description: string;
  price: string;
  deliveryDays: string;
  revisionsIncluded: string;
}

const EMPTY_DRAFT: Draft = { categoryId: '', title: '', description: '', price: '', deliveryDays: '3', revisionsIncluded: '1' };

function draftFrom(service: CreatorService): Draft {
  return {
    categoryId: service.categoryId,
    title: service.title,
    description: service.description ?? '',
    price: paiseToRupeesInput(service.pricePaise),
    deliveryDays: String(service.deliveryDays),
    revisionsIncluded: String(service.revisionsIncluded),
  };
}

export function ServicesManager() {
  const isCreator = useCreatorOnly();
  const [services, setServices] = useState<CreatorService[] | null>(null);
  const [limit, setLimit] = useState(20);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  /** null = form closed, 'new' = adding, otherwise the id being edited */
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    if (!isCreator) return;
    Promise.all([servicesApi.mine(), catalogApi.get()]).then(
      ([mine, catalog]) => {
        setServices(mine.data);
        setLimit(mine.limit);
        setCategories(catalog.serviceCategories);
      },
      (err: ApiError) => setLoadError(err.message),
    );
  }, [isCreator]);

  if (!isCreator) return null;

  const replace = (service: CreatorService) =>
    setServices((list) => (list ?? []).map((s) => (s.id === service.id ? { ...s, ...service, category: s.category } : s)));

  async function toggleStatus(service: CreatorService) {
    setNotice(null);
    try {
      const { service: updated } = await servicesApi.setStatus(service.id, service.status === 'active' ? 'paused' : 'active');
      replace(updated);
    } catch (err) {
      setNotice({ tone: 'error', text: (err as ApiError).message });
    }
  }

  async function archive(service: CreatorService) {
    if (!window.confirm(`Archive "${service.title}"? It will be removed from your menu for good.`)) return;
    setNotice(null);
    try {
      await servicesApi.archive(service.id);
      setServices((list) => (list ?? []).filter((s) => s.id !== service.id));
      setNotice({ tone: 'success', text: 'Service archived.' });
    } catch (err) {
      setNotice({ tone: 'error', text: (err as ApiError).message });
    }
  }

  const activeCount = services?.filter((s) => s.status === 'active').length ?? 0;
  const atLimit = (services?.length ?? 0) >= limit;

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-8">
      <Link href="/dashboard" className="text-sm font-semibold text-ink/60 hover:text-ink">
        ← Dashboard
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">Service menu</h1>
          <p className="mt-1 text-ink/65">Set your own prices and delivery times. Brands book exactly what you list here.</p>
        </div>
        {services && editing !== 'new' && (
          <Button onClick={() => setEditing('new')} disabled={atLimit}>
            <Icon name="plus" className="h-4 w-4" /> Add service
          </Button>
        )}
      </div>

      <div className="mt-6 space-y-5">
        {loadError && <Alert>{loadError}</Alert>}
        {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
        {atLimit && <Alert tone="info">You have reached the limit of {limit} services. Archive one to add another.</Alert>}
        {services && activeCount === 0 && services.length > 0 && (
          <Alert tone="info">All your services are paused, so brands cannot book you right now.</Alert>
        )}

        {!services && !loadError && (
          <div className="flex justify-center py-24 text-brand-600">
            <Spinner />
          </div>
        )}

        {editing === 'new' && (
          <ServiceForm
            categories={categories}
            initial={EMPTY_DRAFT}
            onCancel={() => setEditing(null)}
            onSave={async (body) => {
              const { service } = await servicesApi.create(body);
              const category = categories.find((c) => c.id === service.categoryId);
              setServices((list) => [...(list ?? []), { ...service, category }]);
              setEditing(null);
              setNotice({ tone: 'success', text: 'Service added.' });
            }}
          />
        )}

        {services?.length === 0 && editing !== 'new' && (
          <Card className="flex flex-col items-center gap-3 py-12 text-center">
            <Art name="equipment" float className="w-56" sizes="230px" />
            <h2 className="text-lg font-bold text-ink">No services yet</h2>
            <p className="max-w-sm text-sm text-ink/65">
              Add at least one service, like a Reel or Story, so brands know what they can book and for how much.
            </p>
            <Button className="mt-2" onClick={() => setEditing('new')}>
              Add your first service
            </Button>
          </Card>
        )}

        {services?.map((service) =>
          editing === service.id ? (
            <ServiceForm
              key={service.id}
              categories={categories}
              initial={draftFrom(service)}
              editing
              onCancel={() => setEditing(null)}
              onSave={async (body) => {
                const { service: updated } = await servicesApi.update(service.id, body);
                const category = categories.find((c) => c.id === updated.categoryId);
                setServices((list) => (list ?? []).map((s) => (s.id === updated.id ? { ...updated, category } : s)));
                setEditing(null);
                setNotice({ tone: 'success', text: 'Service updated.' });
              }}
            />
          ) : (
            <ServiceCard
              key={service.id}
              service={service}
              onEdit={() => setEditing(service.id)}
              onToggle={() => void toggleStatus(service)}
              onArchive={() => void archive(service)}
            />
          ),
        )}

        {services && services.length > 0 && (
          <p className="text-center text-xs text-ink/50">
            {services.length} of {limit} services · prices include everything the brand pays you for the deliverable
          </p>
        )}
      </div>
    </main>
  );
}

function ServiceCard({
  service,
  onEdit,
  onToggle,
  onArchive,
}: {
  service: CreatorService;
  onEdit: () => void;
  onToggle: () => void;
  onArchive: () => void;
}) {
  const paused = service.status === 'paused';
  return (
    <Card className={cx('flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between', paused && 'opacity-75')}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Pill>{service.category?.name ?? 'Service'}</Pill>
          {paused && <Pill className="bg-amber-50 text-amber-700 ring-amber-200">Paused</Pill>}
        </div>
        <h2 className="mt-2 text-lg font-bold text-ink">{service.title}</h2>
        {service.description && <p className="mt-1 whitespace-pre-line text-sm text-ink/65">{service.description}</p>}
        <p className="mt-2 text-sm text-ink/60">
          Delivered in {service.deliveryDays} {service.deliveryDays === 1 ? 'day' : 'days'} ·{' '}
          {service.revisionsIncluded} {service.revisionsIncluded === 1 ? 'revision' : 'revisions'} included
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
        <span className="text-2xl font-extrabold text-ink">{formatPaise(service.pricePaise)}</span>
        <div className="flex flex-wrap gap-2">
          <Button variant="soft" className="px-4 py-2" onClick={onEdit}>
            Edit
          </Button>
          <Button variant="soft" className="px-4 py-2" onClick={onToggle}>
            {paused ? 'Activate' : 'Pause'}
          </Button>
          <Button variant="ghost" className="px-4 py-2 text-rose-600 hover:bg-rose-50" onClick={onArchive}>
            Archive
          </Button>
        </div>
      </div>
    </Card>
  );
}

function ServiceForm({
  categories,
  initial,
  editing = false,
  onSave,
  onCancel,
}: {
  categories: ServiceCategory[];
  initial: Draft;
  editing?: boolean;
  onSave: (body: { categoryId: string; title: string; description?: string; pricePaise: number; deliveryDays: number; revisionsIncluded: number }) => Promise<void>;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const category = categories.find((c) => c.id === draft.categoryId);
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const local: Record<string, string> = {};
    const pricePaise = rupeesToPaise(draft.price);
    if (!draft.categoryId) local.categoryId = 'Pick a service type';
    if (draft.title.trim().length < 3) local.title = 'Give the service a title (at least 3 characters)';
    if (pricePaise === null) local.pricePaise = 'Enter a price in rupees, like 2500';
    else if (category && (pricePaise < category.minPricePaise || pricePaise > category.maxPricePaise)) {
      local.pricePaise = `${category.name} must be priced between ${formatPaise(category.minPricePaise)} and ${formatPaise(category.maxPricePaise)}`;
    }
    const deliveryDays = Number(draft.deliveryDays);
    if (!Number.isInteger(deliveryDays) || deliveryDays < 1 || deliveryDays > 60) local.deliveryDays = 'Between 1 and 60 days';
    setErrors(local);
    setFormError('');
    if (Object.keys(local).length > 0 || pricePaise === null) return;

    setSaving(true);
    try {
      await onSave({
        categoryId: draft.categoryId,
        title: draft.title.trim(),
        description: draft.description.trim() || undefined,
        pricePaise,
        deliveryDays,
        revisionsIncluded: Number(draft.revisionsIncluded),
      });
    } catch (err) {
      const error = err as ApiError;
      setErrors(error.fieldErrors);
      setFormError(error.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <Card className="space-y-5 ring-2 ring-brand-200">
        <h2 className="text-lg font-bold text-ink">{editing ? 'Edit service' : 'New service'}</h2>
        {formError && <Alert>{formError}</Alert>}
        <Select
          id="service-category"
          label="Service type"
          value={draft.categoryId}
          onChange={(e) => set({ categoryId: e.target.value })}
          error={errors.categoryId}
          hint={
            category
              ? `${category.description ?? ''} Price range ${formatPaise(category.minPricePaise)} – ${formatPaise(category.maxPricePaise)}.`
              : undefined
          }
        >
          <option value="">Select…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Field
          id="service-title"
          label="Title"
          value={draft.title}
          maxLength={80}
          placeholder="e.g. 30-second product Reel with voiceover"
          onChange={(e) => set({ title: e.target.value })}
          error={errors.title}
        />
        <TextArea
          id="service-description"
          label="What's included (optional)"
          value={draft.description}
          maxLength={1000}
          placeholder="Format, length, usage rights, what you need from the brand…"
          onChange={(e) => set({ description: e.target.value })}
          error={errors.description}
          className="[&_textarea]:min-h-24"
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field
            id="service-price"
            label="Price"
            prefix="₹"
            inputMode="decimal"
            value={draft.price}
            placeholder="2500"
            onChange={(e) => set({ price: e.target.value })}
            error={errors.pricePaise}
          />
          <Field
            id="service-delivery"
            label="Delivery (days)"
            type="number"
            min={1}
            max={60}
            value={draft.deliveryDays}
            onChange={(e) => set({ deliveryDays: e.target.value })}
            error={errors.deliveryDays}
          />
          <Select
            id="service-revisions"
            label="Revisions"
            value={draft.revisionsIncluded}
            onChange={(e) => set({ revisionsIncluded: e.target.value })}
            error={errors.revisionsIncluded}
          >
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={saving}>
            {editing ? 'Save changes' : 'Add service'}
          </Button>
          <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
        </div>
      </Card>
    </form>
  );
}
