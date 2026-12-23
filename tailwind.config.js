/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        'surface-3': 'var(--surface-3)',
        ink: { 1: 'var(--text-1)', 2: 'var(--text-2)', 3: 'var(--text-3)' },
        line: 'var(--line)',
        accent: 'var(--accent)',
        'accent-ink': 'var(--accent-ink)',
        violet: { DEFAULT: 'var(--violet)', ink: 'var(--violet-ink)' },
        magenta: { DEFAULT: 'var(--magenta)', ink: 'var(--magenta-ink)' },
        coral: { DEFAULT: 'var(--coral)', ink: 'var(--coral-ink)' },
        amber: { DEFAULT: 'var(--amber)', ink: 'var(--amber-ink)' },
        teal: { DEFAULT: 'var(--teal)', ink: 'var(--teal-ink)' },
        cyan: { DEFAULT: 'var(--cyan)' },
      },
      // Shift with the text weight setting (0 at Regular)
      fontWeight: Object.fromEntries(
        Object.entries({ light: 300, normal: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800 })
          .map(([name, weight]) => [name, `calc(${weight} + var(--type-shift, 0))`]),
      ),
      borderRadius: { card: 'var(--radius-lg)' },
    },
  },
};
