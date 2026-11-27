import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta basada en tu prototipo
        'fondo': '#0b1120',       // Azul marino muy oscuro
        'tarjeta': '#1e293b',     // Fondo de las tarjetas
        'borde': '#334155',       // Bordes sutiles
        'primario': '#f97316',    // Naranja (botones principales)
        'exito': '#10b981',       // Verde (disponible, listo)
        'alerta': '#ef4444',      // Rojo (llamado mozo, eliminar)
        'info': '#3b82f6',        // Azul (links, llamar mozo)
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Tipografía moderna
      },
      backgroundImage: {
        'login-pattern': "url('/fondo-login.jpg')", // Opcional, si tienes una foto
      }
    },
  },
  plugins: [],
};
export default config;