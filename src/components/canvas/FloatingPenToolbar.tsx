import React, { useRef, useState } from 'react';
import { useAppStore, PenButtonAction } from '@/store/useAppStore';
import { BluebeamIcon } from '@/components/icons/BluebeamIcon';
import { GripHorizontal, Undo2, Redo2, X, PenTool, Lock, Unlock } from 'lucide-react';
import { MarkupType } from '@/types/markup';

const QUICK_TOOLS: Array<{ id: MarkupType; label: string; icon: string }> = [
  { id: 'select', label: 'Seleziona', icon: 'select' },
  { id: 'pan', label: 'Panoramica', icon: 'pan' },
  { id: 'pen', label: 'Penna', icon: 'pen' },
  { id: 'highlighter', label: 'Evidenziatore', icon: 'highlighter' },
  { id: 'eraser', label: 'Gomma', icon: 'eraser' },
  { id: 'cloud', label: 'Nuvola', icon: 'cloud' },
];

const QUICK_COLORS = ['#ff0000', '#0078d4', '#eab308', '#16a34a'];

export const FloatingPenToolbar: React.FC = () => {
  const {
    activeTool,
    setActiveTool,
    activeColor,
    setActiveColor,
    orthoEnabled,
    setOrthoEnabled,
    proportionalScale,
    setProportionalScale,
    undo,
    redo,
    undoStack,
    redoStack,
    penButtonAction,
    setPenButtonAction,
    showPenToolbar,
    setShowPenToolbar,
  } = useAppStore();

  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 16, y: 16 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  if (!showPenToolbar) {
    return (
      <button
        type="button"
        onClick={() => setShowPenToolbar(true)}
        onMouseDown={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute bottom-3 left-3 z-30 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#1e1e20]/90 hover:bg-[#0078d4] border border-white/15 text-xs text-white shadow-lg backdrop-blur cursor-pointer transition-colors"
        title="Apri tavolozza rapida Penna"
      >
        <PenTool size={13} className="text-[#4cc2ff]" />
        <span>Penna</span>
      </button>
    );
  }

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onMouseUp={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{ left: `${pos.x}px`, top: `${pos.y}px`, touchAction: 'none' }}
      className="absolute z-30 flex flex-col gap-1.5 p-1.5 rounded-xl bg-[#1c1c1e]/95 border border-white/15 shadow-2xl backdrop-blur select-none"
    >
      {/* Header trascinabile */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            const target = e.currentTarget;
            target.setPointerCapture(e.pointerId);
            dragRef.current = {
              startX: e.clientX,
              startY: e.clientY,
              origX: pos.x,
              origY: pos.y,
            };
            const onMove = (ev: PointerEvent) => {
              if (!dragRef.current) return;
              setPos({
                x: Math.max(4, dragRef.current.origX + (ev.clientX - dragRef.current.startX)),
                y: Math.max(4, dragRef.current.origY + (ev.clientY - dragRef.current.startY)),
              });
            };
            const onUp = () => {
              dragRef.current = null;
              target.removeEventListener('pointermove', onMove);
              target.removeEventListener('pointerup', onUp);
              target.removeEventListener('pointercancel', onUp);
            };
            target.addEventListener('pointermove', onMove);
            target.addEventListener('pointerup', onUp);
            target.addEventListener('pointercancel', onUp);
          }}
          className="flex items-center gap-1 text-[10px] text-[#999] hover:text-white cursor-grab active:cursor-grabbing flex-1"
          title="Trascina tavolozza penna"
        >
          <GripHorizontal size={13} />
          <span className="font-medium">Focus Pen</span>
        </div>

        <button
          type="button"
          onClick={() => setShowPenToolbar(false)}
          className="p-0.5 text-[#888] hover:text-white rounded cursor-pointer"
          title="Minimizza tavolozza penna"
        >
          <X size={12} />
        </button>
      </div>

      {/* Strumenti rapidi */}
      <div className="flex items-center gap-1">
        {QUICK_TOOLS.map((t) => {
          const active = activeTool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id)}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ${
                active
                  ? 'bg-[#0078d4] text-white ring-1 ring-white/40'
                  : 'bg-[#28282b] text-[#ccc] hover:bg-[#343438] hover:text-white'
              }`}
              title={t.label}
            >
              <BluebeamIcon name={t.icon} size={15} />
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setOrthoEnabled(!orthoEnabled)}
          className={`h-8 px-2 rounded-lg text-[11px] font-mono font-bold transition cursor-pointer ${
            orthoEnabled
              ? 'bg-[#0078d4]/30 border border-[#0078d4] text-[#4cc2ff]'
              : 'bg-[#28282b] text-[#999] hover:text-white'
          }`}
          title="Orto 0°/90°"
        >
          ⊥
        </button>

        <button
          type="button"
          onClick={() => setProportionalScale(!proportionalScale)}
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ${
            proportionalScale
              ? 'bg-[#0078d4]/30 border border-[#0078d4] text-[#4cc2ff]'
              : 'bg-[#28282b] text-[#999] hover:text-white'
          }`}
          title={proportionalScale ? 'Scala Proporzionale BLOCCATA (tocca per sbloccare)' : 'Scala Libera SBLOCCATA (tocca per proporzionale)'}
        >
          {proportionalScale ? <Lock size={13} /> : <Unlock size={13} />}
        </button>
      </div>

      {/* Riga Undo/Redo, Colori e Tasto Penna */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={() => undo()}
            className="w-7 h-7 rounded-md bg-[#28282b] hover:bg-[#343438] disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
            title="Annulla"
          >
            <Undo2 size={13} />
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={() => redo()}
            className="w-7 h-7 rounded-md bg-[#28282b] hover:bg-[#343438] disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
            title="Ripeti"
          >
            <Redo2 size={13} />
          </button>
        </div>

        <div className="flex items-center gap-1">
          {QUICK_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setActiveColor(c)}
              className={`w-4 h-4 rounded-full border cursor-pointer transition ${
                activeColor.toLowerCase() === c ? 'border-white scale-110' : 'border-white/25'
              }`}
              style={{ backgroundColor: c }}
              title={`Colore ${c}`}
            />
          ))}
        </div>

        <select
          value={penButtonAction}
          onChange={(e) => setPenButtonAction(e.target.value as PenButtonAction)}
          className="bg-[#28282b] border border-white/10 rounded px-1.5 py-0.5 text-[10px] text-[#ddd] focus:outline-none cursor-pointer"
          title="Azione quando tieni premuto il tasto laterale della Focus Pen"
        >
          <option value="eraser">Tasto: Gomma</option>
          <option value="pan">Tasto: Sposta</option>
          <option value="select">Tasto: Selez.</option>
        </select>
      </div>
    </div>
  );
};
