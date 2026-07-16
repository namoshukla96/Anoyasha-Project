/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  safelist: [
    // Dynamic tone/color classes built with template strings in the dashboard
    // (e.g. `bg-${e.tone}-500`, `text-${e.tone}-600`) so Tailwind's JIT
    // scanner doesn't purge them.
    { pattern: /bg-(indigo|amber|emerald|rose|sky|slate)-(50|500|600)/ },
    { pattern: /text-(indigo|amber|emerald|rose|sky|slate)-(400|500|600|700)/ },
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
