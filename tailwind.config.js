/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts,scss}'],
  theme: {
    extend: {
      colors: {
        void: '#050508',
        abyss: '#0a0a12',
        deep: '#0f0f1a',
        surface: '#141420',
        panel: '#1a1a2e',
        border: '#ffffff12',
        purple: '#7c3aed',
        'purple-bright': '#9d5cf6',
        'purple-glow': '#a855f7',
        red: '#dc2626',
        'red-bright': '#ef4444',
        'red-neon': '#ff3333',
        accent: '#c084fc',
        'text-primary': '#f0f0f8',
        'text-secondary': '#9090b0',
        'text-muted': '#505068'
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #7c3aed, #dc2626)',
        'hero-gradient':
          'linear-gradient(135deg, #0a0014 0%, #14001e 30%, #1a000a 70%, #0a0008 100%)'
      }
    }
  },
  plugins: []
};
