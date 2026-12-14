import { createContext, useCallback, useContext, useMemo } from 'react';
import usePersisted from '../hooks/usePersisted.js';
import { storage } from '../core/storage.js';
import { sanitize, uid, cleanName } from '../core/utils.js';
import { DEFAULT_STATS, DEFAULT_PROGRESS, MAX_HISTORY, defaultProfiles, normalizeProfiles } from '../core/defaults.js';

const Ctx = createContext(null);
const statsFix = (v) => sanitize(DEFAULT_STATS, v);
const progFix = (v) => sanitize(DEFAULT_PROGRESS, v);
const histFix = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object' && x.id).slice(0, MAX_HISTORY) : []);
const savedFix = (v) => (v && typeof v === 'object' && Array.isArray(v.paths) ? v : null);

export function ProfileProvider({ children }) {
  const [profiles, setProfiles] = usePersisted('profiles', defaultProfiles, normalizeProfiles);
  const pid = profiles.activeId;
  const [stats, setStats] = usePersisted('stats:' + pid, DEFAULT_STATS, statsFix);
  const [progress, setProgress] = usePersisted('progress:' + pid, DEFAULT_PROGRESS, progFix);
  const [history, setHistory] = usePersisted('history:' + pid, [], histFix);
  const [saved, setSaved] = usePersisted('saved:' + pid, null, savedFix);

  const profile = profiles.list.find((p) => p.id === pid) || profiles.list[0];

  const createProfile = useCallback((name, avatar) => {
    const id = uid('p');
    setProfiles((p) => ({ activeId: id, list: [...p.list, { id, name: cleanName(name), avatar: avatar || 'crown', createdAt: Date.now() }].slice(0, 12) }));
    return id;
  }, [setProfiles]);
  const switchProfile = useCallback((id) => setProfiles((p) => (p.list.some((x) => x.id === id) ? { ...p, activeId: id } : p)), [setProfiles]);
  const updateProfile = useCallback((patch, id) => setProfiles((p) => ({
    ...p,
    list: p.list.map((x) => (x.id === (id || p.activeId) ? { ...x, ...patch, name: patch.name !== undefined ? cleanName(patch.name) : x.name } : x)),
  })), [setProfiles]);
  const deleteProfile = useCallback((id) => {
    setProfiles((p) => {
      if (p.list.length <= 1) return p;
      const list = p.list.filter((x) => x.id !== id);
      return { activeId: p.activeId === id ? list[0].id : p.activeId, list };
    });
    ['stats', 'progress', 'history', 'saved'].forEach((k) => storage.remove(k + ':' + id));
  }, [setProfiles]);

  const updateStats = useCallback((fn) => setStats((s) => statsFix(fn(s))), [setStats]);
  const updateProgress = useCallback((fn) => setProgress((p) => progFix(fn(p))), [setProgress]);
  const addMatch = useCallback((m) => setHistory((h) => [m, ...h].slice(0, MAX_HISTORY)), [setHistory]);
  const deleteMatch = useCallback((id) => setHistory((h) => h.filter((m) => m.id !== id)), [setHistory]);
  const clearHistory = useCallback(() => setHistory([]), [setHistory]);
  const saveGame = useCallback((g) => setSaved(g), [setSaved]);
  const clearSaved = useCallback(() => { setSaved(null); storage.remove('saved:' + pid); }, [setSaved, pid]);
  const resetProgress = useCallback(() => { setStats(statsFix({})); setProgress(progFix({})); setHistory([]); clearSaved(); }, [setStats, setProgress, setHistory, clearSaved]);

  const value = useMemo(() => ({
    profiles, profile, createProfile, switchProfile, updateProfile, deleteProfile,
    stats, updateStats, progress, updateProgress, history, addMatch, deleteMatch, clearHistory,
    saved, saveGame, clearSaved, resetProgress,
  }), [profiles, profile, createProfile, switchProfile, updateProfile, deleteProfile, stats, updateStats, progress, updateProgress, history, addMatch, deleteMatch, clearHistory, saved, saveGame, clearSaved, resetProgress]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProfile() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useProfile outside ProfileProvider');
  return v;
}
