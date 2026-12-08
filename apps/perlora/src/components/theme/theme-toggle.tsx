'use client';
import {ThemeToggle as SharedThemeToggle} from '@faedra/navigation/theme';
import * as m from '@/paraglide/messages';
import {getLocale} from '@/lib/i18n/locale-path';
export function ThemeToggle() {
  return <SharedThemeToggle language={getLocale()} labels={{light:m.theme_label_light(),dark:m.theme_label_dark(),system:m.theme_label_system()}}/>;
}
