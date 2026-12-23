/* Tailwind CDN theme tokens. Colours point at the CSS variables in assets/css/style.css,
   so light/dark and rebranding are controlled in one place. */
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        'surface-3': 'var(--surface-3)',
        ink: 'var(--text)',
        muted: 'var(--muted)',
        line: 'var(--border)',
        primary: 'var(--primary)',
        'primary-ink': 'var(--primary-ink)',
        steel: 'var(--steel)',
        'steel-ink': 'var(--steel-ink)',
        accent: 'var(--accent)',
        danger: 'var(--danger)',
        ok: 'var(--ok)'
      },
      fontFamily: {
        head: ['Archivo', '"Barlow Condensed"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      borderRadius: { card: '14px' },
      boxShadow: { soft: 'var(--shadow)', lift: 'var(--shadow-lg)' },
      maxWidth: { site: '1280px' }
    }
  }
};
