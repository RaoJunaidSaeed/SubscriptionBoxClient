/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // The "Gold" from the buttons/active states
        primary: {
          DEFAULT: '#FEAF00', // Main Button Color
          hover: '#E59D00', // Hover State
          light: '#FFF8E1', // Light background for active menu items
        },
        // The "Cream" backgrounds
        cream: {
          DEFAULT: '#FEFDF5', // Main App Background
          dark: '#F8F5F2', // Sidebar Background
        },
        // The "Charcoal" text
        charcoal: {
          DEFAULT: '#333333',
          light: '#888888',
        },
      },
      fontFamily: {
        // The font in the image looks like 'Montserrat' or 'Poppins'
        sans: ['Montserrat', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   content: ['./src/**/*.{js,jsx,ts,tsx}'],
//   theme: {
//     extend: {
//       colors: {
//         primary: '#4F46E5', // Beautiful Indigo (Buttons/Links)
//         secondary: '#10B981', // Emerald (Success/Money)
//         dark: '#1E293B', // Slate (Text/Nav)
//         light: '#F1F5F9', // Light Gray (Backgrounds)
//         danger: '#EF4444', // Red (Delete)
//       },
//       fontFamily: {
//         sans: ['Inter', 'sans-serif'],
//       },
//     },
//   },
//   plugins: [],
// };
