import { useCallback, useRef } from 'react';
import { useProfile } from '../state/ProfileContext.jsx';
import { useToast } from '../state/ToastContext.jsx';
import useT from '../state/useT.js';
import { applyMatch, unlockAchievements } from '../core/progression.js';
import { ACH_BY_ID } from '../core/achievements.js';
import { playSfx } from '../core/sound.js';

export default function useProgression() {
  const { stats, progress, updateStats, updateProgress, addMatch, clearSaved } = useProfile();
  const toast = useToast();
  const t = useT();
  const ref = useRef({ stats, progress });
  ref.current = { stats, progress };

  const announce = useCallback((ids) => {
    ids.forEach((id) => {
      const a = ACH_BY_ID[id];
      if (a) toast.push({ type: 'success', duration: 4200, message: t('ach.unlocked|Unlocked') + ': ' + t('ach.' + id + '|' + a.name) });
    });
    if (ids.length) playSfx('king');
  }, [toast, t]);

  const finishMatch = useCallback((match) => {
    const out = applyMatch(ref.current.stats, ref.current.progress, match);
    ref.current = { stats: out.stats, progress: out.progress };
    updateStats(() => out.stats);
    updateProgress(() => out.progress);
    addMatch(match);
    clearSaved();
    announce(out.unlocked);
    return out;
  }, [updateStats, updateProgress, addMatch, clearSaved, announce]);

  const award = useCallback(({ lesson, puzzle, xp = 0 }) => {
    let p = ref.current.progress;
    if (lesson) { if (p.lessons[lesson]) return false; p = { ...p, lessons: { ...p.lessons, [lesson]: true } }; }
    if (puzzle) { if (p.puzzles[puzzle]) return false; p = { ...p, puzzles: { ...p.puzzles, [puzzle]: true } }; }
    p = { ...p, xp: p.xp + xp };
    const r = unlockAchievements(ref.current.stats, p);
    ref.current = { stats: ref.current.stats, progress: r.progress };
    updateProgress(() => r.progress);
    announce(r.unlocked);
    return true;
  }, [updateProgress, announce]);

  return { finishMatch, award };
}
