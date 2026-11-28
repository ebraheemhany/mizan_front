// components/deals/DealsBoard.tsx
'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
} from '@dnd-kit/core';
import { Trash2, TrendingDown, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { STAGES, type Deal, type DealStage } from '@/lib/deals/model';
import { cn } from '@/lib/utils';
import DealCard from './DealCard';
import DealColumn from './DealColumn';

const LOST_ID = 'lost';
const DELETE_ID = 'delete';

// بالماوس بنعتمد على مكان المؤشر، وبالكيبورد على تقاطع المستطيلات
const collision: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length ? hits : rectIntersection(args);
};

const ZONE_TONES = {
  lost: { idle: 'border-amber-400/70 text-amber-700', over: 'border-amber-500 bg-amber-50 text-amber-800' },
  delete: { idle: 'border-danger/40 text-danger/80', over: 'border-danger bg-danger-soft text-danger' },
};

function DropZone({ id, tone, icon: Icon, label }: { id: string; tone: keyof typeof ZONE_TONES; icon: LucideIcon; label: string }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'rounded-card pointer-events-auto flex min-w-0 flex-1 items-center justify-center gap-2 border-2 border-dashed px-4 py-5 text-center text-sm font-bold shadow-lg transition-colors',
        isOver ? ZONE_TONES[tone].over : cn(ZONE_TONES[tone].idle, 'bg-surface/95 backdrop-blur'),
      )}
    >
      <Icon className="size-4 shrink-0" />
      {label}
    </div>
  );
}

// "خسرنا" و"حذف": بيظهروا تحت الشاشة وإنت بتسحب بس. بيترسموا في body (portal) علشان أي
// عنصر فوقهم عليه transform أو حركة ما يخليهمش ينزلوا لآخر الصفحة بدل ما يبقوا عايمين.
function DropZones() {
  const t = useTranslations('Deals');
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 lg:ps-[calc(16rem+1rem)]">
      <div className="flex w-full max-w-2xl gap-3">
        <DropZone id={LOST_ID} tone="lost" icon={TrendingDown} label={t('lost.zone')} />
        <DropZone id={DELETE_ID} tone="delete" icon={Trash2} label={t('deleteZone.zone')} />
      </div>
    </div>,
    document.body,
  );
}

export default function DealsBoard({
  deals,
  onMove,
  onEdit,
  onDelete,
  onLose,
}: {
  deals: Deal[];
  onMove: (id: string, stage: DealStage) => void;
  onEdit: (deal: Deal) => void;
  onDelete: (deal: Deal) => void;
  onLose: (deal: Deal) => void;
}) {
  const t = useTranslations('Deals');
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
    useSensor(KeyboardSensor),
  );

  // Only open deals are dragged (DraggableDeal locks won ones), so both drops apply to it.
  const active = deals.find((d) => d.id === activeId) ?? null;

  const titleOf = (id: unknown) =>
    deals.find((d) => d.id === String(id))?.title ?? '';
  const stageOf = (id: unknown) =>
    String(id) === LOST_ID
      ? t('lost.zoneLabel')
      : String(id) === DELETE_ID
        ? t('deleteZone.label')
        : t(`stages.${String(id)}`);

  const announcements: Announcements = {
    onDragStart: ({ active }) => t('a11y.start', { title: titleOf(active.id) }),
    onDragOver: ({ active, over }) =>
      over
        ? t('a11y.over', { title: titleOf(active.id), stage: stageOf(over.id) })
        : undefined,
    onDragEnd: ({ active, over }) =>
      over
        ? t('a11y.end', { title: titleOf(active.id), stage: stageOf(over.id) })
        : t('a11y.cancel'),
    onDragCancel: () => t('a11y.cancel'),
  };

  function handleEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over) return;

    const deal = deals.find((d) => d.id === active.id);
    if (!deal) return;

    // الإفلات في منطقة "خسرنا" بيفتح نافذة السبب بدل ما يغيّر الصفقة على طول
    if (over.id === LOST_ID) {
      onLose(deal);
      return;
    }
    // و"حذف" بيسأل الأول (نفس تأكيد الحذف من قايمة الصفقة)
    if (over.id === DELETE_ID) {
      onDelete(deal);
      return;
    }

    const target = STAGES.find((stage) => stage.key === over.id)?.key;
    if (target && deal.stage !== target) onMove(deal.id, target);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collision}
      accessibility={{
        announcements,
        screenReaderInstructions: { draggable: t('a11y.instructions') },
      }}
      onDragStart={({ active }) => setActiveId(String(active.id))}
      onDragEnd={handleEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="rounded-card border-line bg-surface border p-3 shadow-sm sm:p-4">
        {/* اللوحة بتتحرك أفقياً، وأعمدتها بنفس الطول علشان الإفلات يبقى سهل */}
        <div className="-mx-3 overflow-x-auto px-3 pb-2 sm:-mx-4 sm:px-4">
          <div className="flex items-stretch gap-3 sm:gap-4">
            {STAGES.map((s) => (
              <DealColumn
                key={s.key}
                stage={s.key}
                dot={s.dot}
                deals={deals.filter((d) => d.stage === s.key)}
                onMove={onMove}
                onEdit={onEdit}
                onDelete={onDelete}
                onLose={onLose}
              />
            ))}
          </div>
        </div>
      </div>

      {active && <DropZones />}

      <DragOverlay dropAnimation={null}>
        {active ? <DealCard deal={active} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}