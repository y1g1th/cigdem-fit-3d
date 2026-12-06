import React from 'react';
import { Award, CheckCircle2, X } from 'lucide-react';
import { COUNCIL_CONSENSUS_SUMMARY, COUNCIL_PERSONAS } from '../data/councilPersonas';

interface ExpertCouncilModalProps {
  open: boolean;
  onClose: () => void;
}

export const ExpertCouncilModal: React.FC<ExpertCouncilModalProps> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-4xl max-h-[88vh] rounded-2xl bg-[#140f24] border border-white/15 shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-black/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center">
              <Award className="w-5 h-5 text-purple-300" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                Çiğdem Fit 3D — 6 Kişilik Uzman Heyeti & Mimari Kararlar
              </h2>
              <p className="text-[11px] text-slate-400">
                Program bilimini, 3B kadın anatomisini ve kullanıcı deneyimini tasarlayan ideal personalar
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="p-4 rounded-xl bg-rose-950/35 border border-rose-400/30 text-xs text-rose-100 leading-relaxed">
            <strong className="text-rose-300 block mb-1">
              Uzman Heyeti Ortak Mutabakat Kararı:
            </strong>
            {COUNCIL_CONSENSUS_SUMMARY}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {COUNCIL_PERSONAS.map((persona) => (
              <div
                key={persona.id}
                className="p-4 rounded-xl bg-black/35 border border-white/10 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl font-bold text-xs flex items-center justify-center text-slate-950 shrink-0"
                      style={{ backgroundColor: persona.accentColor }}
                    >
                      {persona.avatarCode}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{persona.name}</h3>
                      <p className="text-[11px] font-medium text-amber-300">
                        {persona.title}
                      </p>
                      <p className="text-[10px] text-slate-400">{persona.specialty}</p>
                    </div>
                  </div>

                  <ul className="space-y-1.5 pt-1">
                    {persona.keyDecisions.map((dec, idx) => (
                      <li
                        key={idx}
                        className="text-[11px] text-slate-300 leading-relaxed flex items-start gap-2"
                      >
                        <CheckCircle2
                          className="w-3.5 h-3.5 shrink-0 mt-0.5"
                          style={{ color: persona.accentColor }}
                        />
                        <span>{dec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-white/10 text-[10px] text-slate-400">
                  <strong className="text-slate-200">Mimari Katkı:</strong>{' '}
                  {persona.architecturalImpact}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
