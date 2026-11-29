/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#FFF8E7",
          50: "#FFFDF7",
          100: "#FFF8E7",
          200: "#FEF0CE",
        },
        teal: {
          DEFAULT: "#0F766E",
          hover: "#115E59",
          50: "#F0FDFA",
          100: "#CCFBF1",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
          800: "#115E59",
        },
        gold: {
          DEFAULT: "#F5B301",
          light: "#FEF3C7",
          50: "#FFFBEB",
          100: "#FEF3C7",
          200: "#FDE68A",
          300: "#FCD34D",
          400: "#FBBF24",
          500: "#F5B301",
          600: "#D97706",
          700: "#B45309",
        },
        ink: {
          DEFAULT: "#1F2937",
          light: "#4B5563",
          lighter: "#9CA3AF",
        },
        mint: {
          DEFAULT: "#CFF3EA",
          50: "#ECFDF5",
          100: "#CFF3EA",
          500: "#10B981",
        },
        sky: {
          DEFAULT: "#DCEFFF",
          50: "#F0F9FF",
          100: "#DCEFFF",
          500: "#0EA5E9",
        },
      },
      fontFamily: {
        sans: ["var(--font-nunito)", "Nunito", "system-ui", "sans-serif"],
        arabic: ["var(--font-cairo)", "Cairo", "'Amiri'", "Tahoma", "sans-serif"],
      },
      boxShadow: {
        'card-warm': '0 10px 25px -5px rgba(15, 118, 110, 0.06), 0 8px 10px -6px rgba(15, 118, 110, 0.04)',
        'card-gold': '0 10px 25px -5px rgba(245, 179, 1, 0.15)',
        'bubbly': '0 6px 0 0 rgba(15, 118, 110, 0.2)',
        'bubbly-gold': '0 6px 0 0 rgba(245, 179, 1, 0.3)',
      },
      borderRadius: {
        'card': '20px',
      },
    },
  },
  plugins: [],
};
