/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        // Phase 9: thay hẳn thang bo góc mặc định — UI chỉ có góc vuông.
        borderRadius: {
            none: '0',
            DEFAULT: 'var(--radius)',
        },
        extend: {
            colors: {
                // DESIGN.md canonical tokens (with RGB alpha support)
                'bg': 'rgb(var(--bg-rgb) / <alpha-value>)',
                'surface': 'rgb(var(--surface-rgb) / <alpha-value>)',
                'surface-muted': 'rgb(var(--surface-muted-rgb) / <alpha-value>)',
                'text': 'rgb(var(--text-rgb) / <alpha-value>)',
                'text-muted': 'rgb(var(--text-muted-rgb) / <alpha-value>)',
                'text-faint': 'rgb(var(--text-faint-rgb) / <alpha-value>)',
                'border': 'rgb(var(--border-rgb) / <alpha-value>)',
                'border-strong': 'rgb(var(--border-strong-rgb) / <alpha-value>)',
                'accent': 'rgb(var(--accent-rgb) / <alpha-value>)',
                'accent-hover': 'rgb(var(--accent-hover-rgb) / <alpha-value>)',
                'accent-soft': 'var(--accent-soft)',
                'action': 'rgb(var(--action-rgb) / <alpha-value>)',
                'action-hover': 'rgb(var(--action-hover-rgb) / <alpha-value>)',
                'success': 'rgb(var(--success-rgb) / <alpha-value>)',
                'warning': 'rgb(var(--warning-rgb) / <alpha-value>)',
                'danger': 'rgb(var(--danger-rgb) / <alpha-value>)',

                // Transition aliases for legacy / admin classes
                'primary': 'rgb(var(--accent-rgb) / <alpha-value>)',
                'primary-dark': 'rgb(var(--accent-hover-rgb) / <alpha-value>)',
                'background-light': 'rgb(var(--bg-rgb) / <alpha-value>)',
                'background-dark': 'rgb(var(--bg-rgb) / <alpha-value>)',
                'surface-light': 'rgb(var(--surface-rgb) / <alpha-value>)',
                'surface-dark': 'rgb(var(--surface-rgb) / <alpha-value>)',
                'text-main': 'rgb(var(--text-rgb) / <alpha-value>)',
                'text-sub': 'rgb(var(--text-muted-rgb) / <alpha-value>)',
                'border-dark': 'rgb(var(--border-rgb) / <alpha-value>)',

                // Code block palette (kept for compatibility until Phase 5)
                'code-bg': 'rgb(var(--code-bg-rgb) / <alpha-value>)',
                'code-header': '#0f172a',
                'code-border': 'rgb(var(--border-rgb) / <alpha-value>)',
                'code-text': '#e2e8f0',
                'code-label': '#6f84a1',
                'code-muted': '#9dabb9',
                'dot-red': '#ff5f56',
                'dot-yellow': '#ffbd2e',
                'dot-green': '#27c93f',
            },
            fontFamily: {
                'sans': ['var(--font-sans)'],
                'display': ['var(--font-sans)'],
                'body': ['var(--font-sans)'],
                'mono': ['var(--font-mono)'],
            },
            maxWidth: {
                'page': 'var(--width-page)',
                'article': 'var(--width-article)',
                'wide': 'var(--width-wide)',
            },
            boxShadow: {
                'control': 'var(--shadow-control)',
                'control-hover': 'var(--shadow-control-hover)',
                'panel': 'var(--shadow-panel)',
            },
        },
    },
    plugins: [],
};
