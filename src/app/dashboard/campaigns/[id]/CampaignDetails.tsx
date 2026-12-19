import type { OpenCampaign, OwnCampaign } from '@/lib/api';
import { budgetText } from '@/lib/campaigns';
import { formatDateTime } from '@/lib/orders';
import { Countdown, FactTile, SpotsBar, TagChip } from '../CampaignUi';

type AnyCampaign = OwnCampaign | OpenCampaign;

/** Budget, deadline, spots and applications as a row of tiles. */
export function CampaignFacts({ campaign: c, budget }: { campaign: AnyCampaign; budget: { min?: number; max?: number; label: string } }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <FactTile icon="wallet" label={budget.label} value={budgetText(budget.min, budget.max) ?? 'Open to quotes'} />
      <FactTile icon="calendar" label="Apply by" value={formatDateTime(c.applyBy)} hint={<Countdown iso={c.applyBy} />} />
      <div className="rounded-3xl bg-white/75 p-4 ring-1 ring-white">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/55">Creators</p>
        <p className="mt-1 text-lg font-extrabold leading-tight text-ink">{c.creatorsNeeded} needed</p>
        <div className="mt-2">
          <SpotsBar hired={c.hiredCount} needed={c.creatorsNeeded} />
        </div>
      </div>
      <FactTile icon="send" label="Applications" value={c.applicationsCount} hint={c.applicationsCount === 0 ? 'Be the first' : undefined} />
    </div>
  );
}

/** The brief, reference links and who the brand is looking for. */
export function BriefCard({ campaign: c, title = 'The brief' }: { campaign: AnyCampaign; title?: string }) {
  const targeting = c.niches.length > 0 || c.languages.length > 0 || c.city;
  return (
    <section className="glass rounded-[28px] p-6">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/80">{c.description}</p>

      {c.links && c.links.length > 0 && (
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/55">References</p>
          <ul className="mt-2 flex flex-col gap-2">
            {c.links.map((link) => (
              <li key={link}>
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="flex items-center gap-2 rounded-2xl bg-white/80 px-3 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-100 transition hover:bg-white hover:ring-brand-300"
                >
                  <span aria-hidden="true">🔗</span>
                  <span className="truncate">{link.replace(/^https:\/\//, '')}</span>
                  <span aria-hidden="true" className="ml-auto">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(c.category || targeting) && (
        <div className="mt-5 border-t border-brand-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/55">Looking for</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {c.category && <TagChip icon="🎬">{c.category.name}</TagChip>}
            {c.niches.map((n) => (
              <TagChip key={n.slug} icon="✨">
                {n.name}
              </TagChip>
            ))}
            {c.languages.length > 0 && <TagChip icon="🗣️">{c.languages.join(', ')}</TagChip>}
            {c.city && <TagChip icon="📍">{c.city}</TagChip>}
          </div>
        </div>
      )}
    </section>
  );
}
