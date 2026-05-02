/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Page background
        paper: '#FEF3A2',
        // Red margin line 
        margin: '#DC3545',
        // Body text / headings
        ink: '#1E1E1E',

        // Navigation tabs-> home page and groups
        'nav-pink': '#FFB6C1',
        'nav-blue': '#ADD8E6',

        // Sticky note colors
        'note-green': '#A7D2A7',
        'note-blue': '#82B3DE',
        'note-yellow': '#F0D582',
        'note-pink': '#FFC8C8',
        'note-cream': '#FFFDF5',

        //Primary action button (Join / Upload)
        accent: '#E57350',

        //Tape strips
        tape: '#FFD2A0',
        'rule-blue': '#A9C9DB',
      },
      fontFamily: {
        // Handwritten-feeling display font (for "Be Better")
        display: ['"Caveat"', '"Comic Sans MS"', 'cursive'],
        // Clean UI font for labels and body
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        // Subtle lift for sticky notes
        note: '2px 4px 8px rgba(0, 0, 0, 0.12)',
      },
      backgroundImage: {
        // Combined: red margin lines (left) + blue horizontal rules + yellow paper
        'notebook':
          'linear-gradient(to right, transparent 43px, #E04B4B 43px, #E04B4B 44px, transparent 44px, transparent 51px, #E04B4B 51px, #E04B4B 52px, transparent 52px), ' +
          'repeating-linear-gradient(to bottom, transparent 0, transparent 39px, #A9C9DB 39px, #A9C9DB 40px)',
      },
    },
  },
  plugins: [],
};