import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{html,js,ts,jsx,tsx}', './public/**/*.html'],
  theme: {
    extend: {
      // 你的主题扩展
      colors: {
        primary: '#3b82f6',
        secondary: '#1e40af',
      },
    },
  },
  plugins: [],
} satisfies Config;
