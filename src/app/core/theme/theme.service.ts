import {Injectable, computed, effect, signal} from '@angular/core';

type Theme = 'light' | 'dark';

// With prefix, because all GitHub Pages of a user share the same storage
export const THEME_STORAGE_KEY = 'sudoku.theme';
export const DARK_THEME_CLASS = 'dark-theme';

/**
 * Holds the color theme: the choice of the player or, as long as there is none,
 * the preference of the operating system. A class on <html> switches the colors.
 */
@Injectable({providedIn: 'root'})
export class ThemeService {
    private readonly theme = signal<Theme>(loadTheme() ?? getPreferredTheme());

    public readonly isDark = computed(() => this.theme() === 'dark');

    constructor() {
        effect(() => {
            document.documentElement.classList.toggle(DARK_THEME_CLASS, this.isDark());
        });
    }

    public toggle(): void {
        const theme = this.isDark() ? 'light' : 'dark';
        this.theme.set(theme);
        saveTheme(theme);
    }
}

function getPreferredTheme(): Theme {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function loadTheme(): Theme | null {
    try {
        const theme = localStorage.getItem(THEME_STORAGE_KEY);

        return theme === 'light' || theme === 'dark' ? theme : null;
    } catch {
        return null;
    }
}

function saveTheme(theme: Theme): void {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // Without storage (e.g. private mode) the choice only applies until the page is closed
    }
}
