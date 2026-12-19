import { cx } from '@/components/ui';
import type { OrderStatus } from '@/lib/api';
import { ORDER_STATUS_CLASS, ORDER_STATUS_LABELS } from '@/lib/orders';

export function StatusPill({ status, late, disputed }: { status: OrderStatus; late?: boolean; disputed?: boolean }) {
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      <span className={cx('inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1', ORDER_STATUS_CLASS[status])}>
        {ORDER_STATUS_LABELS[status]}
      </span>
      {late && <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">Late</span>}
      {disputed && <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">Dispute open</span>}
    </span>
  );
}
