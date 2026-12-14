import { useCallback } from 'react';
import { useSettings } from './SettingsContext.jsx';
import { translate } from '../i18n/index.js';

export default function useT() {
  const { settings } = useSettings();
  const lang = settings.language;
  return useCallback((key, vars) => translate(lang, key, vars), [lang]);
}
