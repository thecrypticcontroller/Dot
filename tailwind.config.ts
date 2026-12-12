import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050b18',
          900: '#0a1426',
          850: '#0e1a31',
          800: '#13213c',
          700: '#1c2e50',
          600: '#2a3f66',
        },
        'cyan-glow': '#38d6ff',
        accent: {
          DEFAULT: '#4f8cff',
          soft: '#7aa8ff',
          deep: '#2f6bdf',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      maxWidth: { content: '72rem' },
    },
  },
  plugins: [],
} satisfies Config;
