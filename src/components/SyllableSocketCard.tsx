import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import {
  AksaraBlock,
  SocketZone,
  SyllableSlotState,
  composeSyllableUnicode,
  decodeSyllablePhonetics,
} from '../data/aksara';
import { GameMode } from '../utils/storage';

interface SyllableSocketCardProps {
  slot: SyllableSlotState;
  slotIndex: number;
  mode: GameMode;
  activeBlock: AksaraBlock | null;
  canRemoveSlot: boolean;
  onDropBlock: (slotId: string, zone: SocketZone, blockId: string) => void;
  onClickSocket: (slotId: string, zone: SocketZone) => void;
  onRemovePlacedBlock: (slotId: string, zone: SocketZone, blockIndex?: number) => void;
  onRemoveSlot: (slotId: string) => void;
  onSwaraLockAttempt: (slotId: string) => void;
  shakingSlotId: string | null;
}

export const SyllableSocketCard: React.FC<SyllableSocketCardProps> = ({
  slot,
  slotIndex,
  mode,
  activeBlock,
  canRemoveSlot,
  onDropBlock,
  onClickSocket,
  onRemovePlacedBlock,
  onRemoveSlot,
  onSwaraLockAttempt,
  shakingSlotId,
}) => {
  const [hoverZone, setHoverZone] = useState<SocketZone | null>(null);

  const isSwaraLocked = slot.base?.category === 'swara';
  const composedUnicode = composeSyllableUnicode(slot);
  const decoded = decodeSyllablePhonetics(slot);
  const isShaking = shakingSlotId === slot.id;

  const isGhostHighlighted = (zone: SocketZone): boolean => {
    if (mode !== 'latihan' || !activeBlock) return false;
    if (zone === 'base') {
      return activeBlock.category === 'swara' || activeBlock.category === 'ngalagena';
    }
    if (isSwaraLocked) return false;
    return activeBlock.category === 'rarangken' && activeBlock.zone === zone;
  };

  const handleDragOver = (e: React.DragEvent, zone: SocketZone) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = isSwaraLocked && zone !== 'base' ? 'none' : 'move';
    if (hoverZone !== zone) setHoverZone(zone);
  };

  const handleDragLeave = () => {
    setHoverZone(null);
  };

  const handleDrop = (e: React.DragEvent, zone: SocketZone) => {
    e.preventDefault();
    setHoverZone(null);
    const blockId = e.dataTransfer.getData('text/plain');
    if (!blockId) return;
    onDropBlock(slot.id, zone, blockId);
  };

  const renderRarangkenSocket = (
    zone: 'luhur' | 'handap' | 'gigir',
    placed: AksaraBlock[],
    label: string,
    compactLabel: string
  ) => {
    const ghost = isGhostHighlighted(zone);
    const isHovered = hoverZone === zone;

    return (
      <div
        onDragOver={(e) => handleDragOver(e, zone)}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, zone)}
        onClick={() => {
          if (isSwaraLocked) {
            onSwaraLockAttempt(slot.id);
            return;
          }
          onClickSocket(slot.id, zone);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (isSwaraLocked) onSwaraLockAttempt(slot.id);
            else onClickSocket(slot.id, zone);
          }
        }}
        aria-label={`Soket ${label} suku kata ${slotIndex + 1}${isSwaraLocked ? ' terkunci karena Aksara Swara' : ''}`}
        className={`relative flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 transition-all select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A2B] ${
          isSwaraLocked
            ? 'border-dashed border-[#CBD5E1] bg-[#E8E4DA]/70 text-[#7A7468] cursor-not-allowed'
            : ghost
              ? 'border-2 border-dashed border-[#D97706] bg-[#FEF3C7]/70 text-[#92400E]'
              : isHovered
                ? 'border-2 border-[#D97706] bg-[#FEF3C7]/50'
                : placed.length > 0
                  ? 'border-[#D97706]/50 bg-[#FFFDF8]'
                  : 'border-dashed border-[#C7C1B5] bg-[#F3EFE6] hover:border-[#9E9689]'
        }`}
      >
        {isSwaraLocked ? (
          <span className="flex items-center gap-1 text-[11px] font-medium text-[#7A7468]">
            <Lock className="h-3 w-3" />
            <span>Terkunci</span>
          </span>
        ) : placed.length > 0 ? (
          <div className="flex flex-wrap items-center justify-center gap-1">
            {placed.map((item, idx) => (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemovePlacedBlock(slot.id, zone, idx);
                }}
                title={`Lepas ${item.name}`}
                className="animate-snap-pop flex items-center gap-1 rounded-md border border-[#D97706]/40 bg-[#FEF3C7] px-2 py-0.5 text-xs font-semibold text-[#1E1B18] transition-colors hover:bg-[#FDE68A]"
              >
                <span className="font-sunda text-base leading-none">{`\u25CC${item.glyph}`}</span>
                <span className="text-[11px]">{item.name}</span>
                <X className="h-3 w-3 text-[#78350F]" />
              </button>
            ))}
          </div>
        ) : (
          <span className="text-[11px] font-medium text-[#6B655B] whitespace-nowrap">
            {ghost ? `+ ${label}` : compactLabel}
          </span>
        )}
      </div>
    );
  };

  return (
    <div
      className={`relative flex w-[238px] shrink-0 flex-col rounded-2xl border border-[#D7D1C5] bg-[#FAF8F3] p-3.5 text-[#1A1D1F] shadow-sm transition-transform ${
        isShaking ? 'animate-socket-shake border-[#DC2626]' : ''
      }`}
    >
      {/* Top Slot Header: Index + Live Composed Preview */}
      <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[#E7E2D8] pb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular text-xs font-semibold text-[#6B655B]">
            Suku {slotIndex + 1}
          </span>
          <span className="text-[#C7C1B5]" aria-hidden="true">·</span>
          <span className="font-mono-tabular text-xs font-semibold text-[#1A1D1F]">
            {decoded.phonetic ? `/${decoded.phonetic}/` : '/—/'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {composedUnicode && (
            <span
              className="font-sunda text-xl font-semibold leading-none text-[#0F5132]"
              title="Pratinjau Aksara Sunda"
            >
              {composedUnicode}
            </span>
          )}
          {canRemoveSlot && (
            <button
              type="button"
              onClick={() => onRemoveSlot(slot.id)}
              aria-label={`Hapus slot suku kata ${slotIndex + 1}`}
              className="flex h-6 w-6 items-center justify-center rounded-md text-[#6B655B] transition-colors hover:bg-[#E7E2D8] hover:text-[#DC2626]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 4-Socket Spatial Assembly Cross */}
      <div className="flex flex-col gap-2">
        {/* Soket Atas (Luhur) */}
        {renderRarangkenSocket('luhur', slot.luhur, 'Soket Atas (Luhur)', 'Atas · Luhur')}

        {/* Center Row: Soket Utama (Base) + Soket Samping (Gigir) */}
        <div className="grid grid-cols-[1fr_92px] gap-2">
          {/* Soket Utama */}
          <div
            onDragOver={(e) => handleDragOver(e, 'base')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'base')}
            onClick={() => {
              if (slot.base && !activeBlock) {
                onRemovePlacedBlock(slot.id, 'base');
              } else {
                onClickSocket(slot.id, 'base');
              }
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (slot.base && !activeBlock) onRemovePlacedBlock(slot.id, 'base');
                else onClickSocket(slot.id, 'base');
              }
            }}
            aria-label={`Soket Utama suku kata ${slotIndex + 1}`}
            className={`relative flex min-h-[88px] flex-col items-center justify-center rounded-xl border-2 p-2 transition-all cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A2B] ${
              isGhostHighlighted('base')
                ? 'border-dashed border-[#D97706] bg-[#FEF3C7]/60'
                : hoverZone === 'base'
                  ? 'border-[#D97706] bg-[#FEF3C7]/40'
                  : slot.base
                    ? slot.base.category === 'swara'
                      ? 'border-[#0F5132] bg-[#ECFDF5]'
                      : 'border-[#334155] bg-white'
                    : 'border-dashed border-[#B8B2A6] bg-[#F3EFE6] hover:border-[#7A7468]'
            }`}
          >
            {slot.base ? (
              <div className="animate-snap-pop flex flex-col items-center">
                <span className="text-[10px] font-semibold text-[#6B655B]">
                  {slot.base.category === 'swara' ? 'Swara' : 'Ngalagena'}
                </span>
                <span className="font-sunda my-0.5 text-3xl font-bold leading-none text-[#1A1D1F]">
                  {slot.base.glyph}
                </span>
                <span className="text-xs font-semibold text-[#334155]">{slot.base.latin}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemovePlacedBlock(slot.id, 'base');
                  }}
                  aria-label={`Lepas ${slot.base.name}`}
                  className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded text-[#6B655B] hover:bg-[#E7E2D8] hover:text-[#DC2626]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center">
                <span className="text-xs font-semibold text-[#475569]">Soket Utama</span>
                <span className="mt-0.5 text-[11px] text-[#6B655B]">Swara / Ngalagena</span>
              </div>
            )}
          </div>

          {/* Soket Samping (Gigir) */}
          {renderRarangkenSocket('gigir', slot.gigir, 'Soket Samping (Gigir)', 'Samping')}
        </div>

        {/* Soket Bawah (Handap) */}
        {renderRarangkenSocket('handap', slot.handap, 'Soket Bawah (Handap)', 'Bawah · Handap')}
      </div>
    </div>
  );
};
