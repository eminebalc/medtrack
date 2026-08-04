/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./public/**/*.{html,js}",
    "./index.js"
  ],
  theme: {
    extend: {
      colors: {
        "surface-dim": "#d8dadc",
        "on-secondary": "#ffffff",
        "primary-container": "#005eb8",
        "error": "#ba1a1a",
        "tertiary-fixed-dim": "#88d982",
        "outline": "#727783",
        "surface-tint": "#005db6",
        "surface-container": "#eceef0",
        "on-primary": "#ffffff",
        "surface-container-high": "#e6e8ea",
        "tertiary": "#005412",
        "secondary": "#566067",
        "on-primary-fixed": "#001b3d",
        "on-error": "#ffffff",
        "tertiary-fixed": "#a3f69c",
        "on-secondary-container": "#5c666d",
        "error-container": "#ffdad6",
        "tertiary-container": "#1d6e25",
        "secondary-fixed-dim": "#bec8d0",
        "inverse-primary": "#a9c7ff",
        "on-surface": "#191c1e",
        "on-primary-fixed-variant": "#00468c",
        "on-tertiary-container": "#9bee94",
        "primary-fixed": "#d6e3ff",
        "surface-bright": "#f7f9fb",
        "on-tertiary-fixed": "#002204",
        "surface-container-low": "#f2f4f6",
        "secondary-container": "#dae4ed",
        "surface": "#f7f9fb",
        "on-surface-variant": "#424752",
        "primary-fixed-dim": "#a9c7ff",
        "on-error-container": "#93000a",
        "background": "#f7f9fb",
        "surface-container-lowest": "#ffffff",
        "inverse-on-surface": "#eff1f3",
        "surface-variant": "#e0e3e5",
        "secondary-fixed": "#dae4ed",
        "outline-variant": "#c2c6d4",
        "on-secondary-fixed-variant": "#3e484f",
        "on-primary-container": "#c8daff",
        "surface-container-highest": "#e0e3e5",
        "on-secondary-fixed": "#131d23",
        "on-tertiary": "#ffffff",
        "on-background": "#191c1e",
        "inverse-surface": "#2d3133",
        "on-tertiary-fixed-variant": "#005312",
        "primary": "#00478d"
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      spacing: {
        "row-height-default": "56px",
        "unit": "4px",
        "container-padding": "24px",
        "row-height-dense": "40px",
        "gutter": "16px"
      },
      fontFamily: {
        "display": ["Inter"],
        "body-lg": ["Inter"],
        "label-md": ["Inter"],
        "headline-lg": ["Inter"],
        "table-data": ["Inter"],
        "headline-md": ["Inter"],
        "body-md": ["Inter"]
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
}
