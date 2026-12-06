import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DailySlotItem, DailyWorkoutPlan } from '../types/fitness';
import { FemaleMotionStage } from './FemaleMotionStage';

interface GuidedWorkoutModalProps {
  open: boolean;
  plan: DailyWorkoutPlan;
  onClose: () => void;
  onCompleteWorkout: (slotIds: string[]) => void;
}

interface TimelineSegment {
  slotIndex: number;
  slot: DailySlotItem;
  setNumber: number;
  kind: 'work' | 'rest' | 'transition';
  durationSec: number;
  titleTr: string;
  subtitleTr: string;
}

function buildWorkoutTimeline(plan: DailyWorkoutPlan): TimelineSegment[] {
  const segs: TimelineSegment[] = [];
  plan.slots.forEach((slot, slotIndex) => {
    const pres = slot.exercise.energyPrescriptions[plan.energyMode];
    if (slot.sets === 1) {
      segs.push({
        slotIndex,
        slot,
        setNumber: 1,
        kind: 'work',
        durationSec: slot.workSeconds,
        titleTr: slot.exercise.nameTr,
        subtitleTr: `${pres.equipmentLabelTr} · ${pres.repsOrTimeTr}`,
      });
      if (slot.transitionSeconds > 0 && slotIndex < plan.slots.length - 1) {
        const nextSlot = plan.slots[slotIndex + 1];
        const nextPres = nextSlot.exercise.energyPrescriptions[plan.energyMode];
        segs.push({
          slotIndex,
          slot,
          setNumber: 1,
          kind: 'transition',
          durationSec: slot.transitionSeconds,
          titleTr: 'Sıradaki Hareketi Hazırla',
          subtitleTr: `${nextSlot.exercise.nameTr} (${nextPres.equipmentLabelTr})`,
        });
      }
      return;
    }

    for (let s = 1; s <= slot.sets; s++) {
      segs.push({
        slotIndex,
        slot,
        setNumber: s,
        kind: 'work',
        durationSec: slot.workSeconds,
        titleTr: slot.exercise.nameTr,
        subtitleTr: `Set ${s}/${slot.sets} · ${pres.equipmentLabelTr}`,
      });
      if (slot.restSeconds > 0) {
        segs.push({
          slotIndex,
          slot,
          setNumber: s,
          kind: 'rest',
          durationSec: slot.restSeconds,
          titleTr: 'Kısa Dinlenme & Nefes',
          subtitleTr:
            s < slot.sets
              ? `Bir sonraki set (${s + 1}/${slot.sets}) için derin nefes al`
              : 'Hareket tamamlandı, ekipman değişimine geçiliyor',
        });
      }
    }

    if (slot.transitionSeconds > 0 && slotIndex < plan.slots.length - 1) {
      const nextSlot = plan.slots[slotIndex + 1];
      const nextPres = nextSlot.exercise.energyPrescriptions[plan.energyMode];
      segs.push({
        slotIndex,
        slot,
        setNumber: slot.sets,
        kind: 'transition',
        durationSec: slot.transitionSeconds,
        titleTr: 'Sıradaki Hareket İçin Ekipmanı Al',
        subtitleTr: `${nextSlot.exercise.nameTr} — ${nextPres.equipmentLabelTr}`,
      });
    }
  });
  return segs;
}

let sharedAudioCtx: AudioContext | null = null;

function getOrCreateAudioCtx(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/** Unlocks WebAudio on iOS Safari / WKWebView inside a direct user tap handler. */
export function unlockStudioAudio(): void {
  try {
    const ctx = getOrCreateAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // ignore iOS WebAudio restrictions
  }
}

function playStudioTone(freq: number, duration = 0.14, gainLevel = 0.08): void {
  try {
    const ctx = getOrCreateAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainLevel, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore audio restrictions
  }
}

export const GuidedWorkoutModal: React.FC<GuidedWorkoutModalProps> = ({
  open,
  plan,
  onClose,
  onCompleteWorkout,
}) => {
  const timeline = useMemo(() => buildWorkoutTimeline(plan), [plan]);
  const [segIdx, setSegIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(timeline[0]?.durationSec ?? 40);
  const [running, setRunning] = useState(false);
  const [muted, setMuted] = useState(false);
  const [finished, setFinished] = useState(false);

  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    if (open) {
      setSegIdx(0);
      setSecondsLeft(timeline[0]?.durationSec ?? 40);
      setRunning(false);
      setFinished(false);
    }
  }, [open, timeline]);

  // Keep iPhone/mobile screen awake during active 30-min guided workout
  useEffect(() => {
    if (!open || !running || finished) return;
    type WakeLockSentinelLike = { release: () => Promise<void> };
    type WakeLockNav = Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
    };
    const nav = navigator as WakeLockNav;
    if (!nav.wakeLock?.request) return;

    let cancelled = false;
    let sentinel: WakeLockSentinelLike | null = null;

    const acquire = async () => {
      try {
        const next = await nav.wakeLock!.request('screen');
        if (cancelled) {
          void next.release().catch(() => {});
          return;
        }
        sentinel = next;
      } catch {
        // graceful fallback if Wake Lock denied/unsupported
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && !cancelled) {
        void acquire();
      }
    };

    void acquire();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (sentinel) {
        void sentinel.release().catch(() => {});
        sentinel = null;
      }
    };
  }, [open, running, finished]);

  useEffect(() => {
    if (!open || !running || finished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 4 && prev > 1 && !mutedRef.current) {
          playStudioTone(520, 0.09, 0.05);
        }
        if (prev <= 1) {
          setSegIdx((curIdx) => {
            const nextIdx = curIdx + 1;
            if (nextIdx >= timeline.length) {
              setRunning(false);
              setFinished(true);
              if (!mutedRef.current) {
                playStudioTone(660, 0.2, 0.09);
                setTimeout(() => playStudioTone(880, 0.3, 0.09), 180);
              }
              onCompleteWorkout(plan.slots.map((s) => s.slotId));
              return curIdx;
            }
            const nextSeg = timeline[nextIdx];
            setSecondsLeft(nextSeg.durationSec);
            if (!mutedRef.current) {
              playStudioTone(nextSeg.kind === 'work' ? 740 : 440, 0.16, 0.08);
            }
            return nextIdx;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, running, finished, timeline, plan.slots, onCompleteWorkout]);

  if (!open) return null;

  const currentSeg = timeline[segIdx] ?? timeline[0];
  const elapsedTotal =
    timeline.slice(0, segIdx).reduce((s, x) => s + x.durationSec, 0) +
    ((currentSeg?.durationSec ?? 0) - secondsLeft);
  const totalPct = Math.min(100, Math.round((elapsedTotal / Math.max(1, plan.totalSeconds)) * 100));

  const formatMmSs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0712]/95 backdrop-blur-xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="safe-pt shrink-0 flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/30">
        <div>
          <div className="text-[11px] font-bold text-rose-300 uppercase tracking-wider">
            Canlı 30 Dk Rehberli Antrenman · {plan.dayNameTr}
          </div>
          <div className="text-sm font-extrabold text-white">{plan.themeTitleTr}</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300"
            title={muted ? 'Sesi Aç' : 'Sesi Kapat'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/30 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="h-1.5 bg-white/10 shrink-0">
        <div
          className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-teal-400 transition-all duration-500"
          style={{ width: `${finished ? 100 : totalPct}%` }}
        />
      </div>

      {finished ? (
        <div className="safe-pb flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center shadow-xl shadow-teal-500/30">
            <CheckCircle2 className="w-9 h-9 text-slate-950" />
          </div>
          <h2 className="text-2xl font-black text-white">Harikasın Çiğdem!</h2>
          <p className="text-sm text-slate-300 max-w-md">
            Bugünkü 30 dakikalık Tüm Vücut antrenmanını başarıyla tamamladın. Günlük serin güncellendi!
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-sm font-bold text-white shadow-lg"
          >
            Stüdyoya Dön
          </button>
        </div>
      ) : (
        <div className="safe-pb flex-1 overflow-y-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center max-w-6xl mx-auto w-full">
          {/* Left: Timer & Controls */}
          <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                currentSeg.kind === 'work'
                  ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                  : currentSeg.kind === 'rest'
                    ? 'bg-teal-500/20 border-teal-400/50 text-teal-200'
                    : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
              }`}
            >
              {currentSeg.kind === 'work'
                ? 'AKTİF ÇALIŞMA'
                : currentSeg.kind === 'rest'
                  ? 'DİNLENME'
                  : 'EKİPMAN GEÇİŞİ'}
            </span>

            <div className="text-6xl sm:text-7xl font-black tracking-tight text-white tabular-nums">
              {formatMmSs(secondsLeft)}
            </div>

            <div className="space-y-1 max-w-md">
              <h3 className="text-lg font-extrabold text-white">{currentSeg.titleTr}</h3>
              <p className="text-xs text-rose-200/90 font-medium">{currentSeg.subtitleTr}</p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  unlockStudioAudio();
                  if (!running && !muted) playStudioTone(660, 0.14, 0.08);
                  setRunning((r) => !r);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:brightness-110 text-sm font-extrabold text-white shadow-xl shadow-rose-500/30"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{running ? 'Duraklat' : 'Başlat / Devam Et'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  unlockStudioAudio();
                  const nextIdx = segIdx + 1;
                  if (nextIdx >= timeline.length) {
                    setFinished(true);
                    setRunning(false);
                    onCompleteWorkout(plan.slots.map((s) => s.slotId));
                  } else {
                    setSegIdx(nextIdx);
                    setSecondsLeft(timeline[nextIdx].durationSec);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white"
              >
                <SkipForward className="w-4 h-4" />
                <span>Sonraki</span>
              </button>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>
                Bölüm {currentSeg.slotIndex + 1}/{plan.slots.length} · Genel İlerleme %{totalPct}
              </span>
            </div>
          </div>

          {/* Right: Live 3D Coach */}
          <div className="lg:col-span-7">
            <FemaleMotionStage
              exercise={
                currentSeg.kind === 'transition' && plan.slots[currentSeg.slotIndex + 1]
                  ? plan.slots[currentSeg.slotIndex + 1].exercise
                  : currentSeg.slot.exercise
              }
              prescription={
                (currentSeg.kind === 'transition' && plan.slots[currentSeg.slotIndex + 1]
                  ? plan.slots[currentSeg.slotIndex + 1].exercise
                  : currentSeg.slot.exercise
                ).energyPrescriptions[plan.energyMode]
              }
            />
          </div>
        </div>
      )}
    </div>
  );
};
