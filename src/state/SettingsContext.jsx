import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import usePersisted from '../hooks/usePersisted.js';
import { normalizeSettings } from '../core/defaults.js';
import { applyAppearance } from '../core/themes.js';
import { configureSound } from '../core/sound.js';
import { mergeRules } from '../engine/rules.js';

const Ctx = createContext(null);
const initial = () => normalizeSettings({});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = usePersisted('settings', initial, normalizeSettings);

  const update = useCallback((patch) => {
    setSettings((s) => normalizeSettings({ ...s, ...patch, rules: { ...s.rules, ...(patch.rules || {}) } }));
  }, [setSettings]);
  const reset = useCallback(() => setSettings(normalizeSettings({})), [setSettings]);

  useEffect(() => {
    applyAppearance(settings);
    configureSound({ enabled: settings.sound, volume: settings.volume, haptics: settings.haptics });
  }, [settings]);

  const rules = useMemo(() => mergeRules(settings.rules), [settings.rules]);
  const value = useMemo(() => ({ settings, update, reset, rules }), [settings, update, reset, rules]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSettings outside SettingsProvider');
  return v;
}
