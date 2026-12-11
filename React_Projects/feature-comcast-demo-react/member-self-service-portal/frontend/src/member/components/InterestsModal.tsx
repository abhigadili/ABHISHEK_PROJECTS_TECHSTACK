import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Check, Gamepad2, Clapperboard, Trophy, Music4, MonitorPlay, Sparkles } from 'lucide-react';
import type { Interest, Member } from '@/services/rcx/types';
import { INTEREST_LABEL } from '@/lib/utils';

const OPTIONS: { id: Interest; Icon: typeof Gamepad2; blurb: string; hex: string; soft: string }[] = [
  { id: 'movies',    Icon: Clapperboard, blurb: 'Film, drama, new releases',   hex: '#e6004a', soft: '#f2d9e1' },
  { id: 'streaming', Icon: MonitorPlay,  blurb: 'Peacock, apps, on-demand',    hex: '#0d7c8c', soft: '#d9eef0' },
  { id: 'gaming',    Icon: Gamepad2,     blurb: 'Consoles, PC, cloud gaming',  hex: '#008558', soft: '#d9f2ea' },
  { id: 'sports',    Icon: Trophy,       blurb: 'Live games and highlights',   hex: '#1f69ff', soft: '#d9e1f2' },
  { id: 'music',     Icon: Music4,       blurb: 'Concerts, audio, live sets',  hex: '#5a23b9', soft: '#f1ecf8' },
];

export function InterestsModal({ member, onClose, onSave }: {
  member: Member;
  onClose: () => void;
  onSave: (i: Interest[]) => void;
}) {
  const [sel, setSel] = useState<Interest[]>(member.interests?.length ? member.interests : [member.affinity]);
  const toggle = (i: Interest) => setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));

  return (
    <motion.div className="fixed inset-0 z-[60] grid place-items-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-grey-90/45 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 18, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: .34, ease: [.2, .7, .3, 1] }}
        className="relative w-full max-w-[560px] overflow-hidden rounded-xl bg-white shadow-xfinLg"
      >
        <button onClick={onClose} aria-label="Close"
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full text-grey-50 hover:bg-grey-10 hover:text-grey-90">
          <X size={16} />
        </button>

        <div className="bg-expressive-br px-7 pb-6 pt-7 text-white">
          <div className="mb-2 flex items-center gap-2">
            <Sparkles size={13} className="text-white/80" />
            <span className="micro text-white/80">Personalisation</span>
          </div>
          <h3 className="t-h2">What are you into?</h3>
          <p className="t-sm mt-1.5 text-white/75">
            Pick what you like and we'll tune which rewards show up for you.
          </p>
        </div>

        <div className="p-7">
          <div className="grid gap-3 sm:grid-cols-2">
            {OPTIONS.map(({ id, Icon, blurb, hex, soft }) => {
              const on = sel.includes(id);
              return (
                <button key={id} onClick={() => toggle(id)} aria-pressed={on}
                  className={`relative flex items-start gap-3 rounded-lg p-4 text-left transition-all ${
                    on ? 'ring-2' : 'ring-1 ring-line hover:ring-grey-30'
                  }`}
                  style={on ? { background: soft, boxShadow: `0 0 0 2px ${hex}` } : undefined}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md"
                    style={{ background: on ? hex : '#ececf2' }}>
                    <Icon size={17} color={on ? '#fff' : '#62626c'} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block t-sm font-semibold text-grey-90">{INTEREST_LABEL[id]}</span>
                    <span className="block text-[12px] text-grey-50">{blurb}</span>
                  </span>
                  {on && (
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full" style={{ background: hex }}>
                      <Check size={12} color="#fff" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {(member.signals?.length ?? 0) > 0 && (
            <div className="mt-6 rounded-lg bg-grey-5 p-4">
              <div className="micro mb-2.5 text-grey-50">Also observed on your account</div>
              <ul className="space-y-2">
                {member.signals.slice(0, 3).map((s) => (
                  <li key={s.label} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-grey-40" />
                    <div>
                      <div className="t-xs font-medium text-grey-80">{s.label}</div>
                      <div className="text-[11.5px] text-grey-50">{s.detail}</div>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] text-grey-40">
                Used to personalise rewards only. Manage this in Privacy settings.
              </p>
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <button onClick={onClose} className="btn-outline flex-1">Cancel</button>
            <button onClick={() => { onSave(sel); onClose(); }} className="btn-accent flex-1">
              Save interests
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
