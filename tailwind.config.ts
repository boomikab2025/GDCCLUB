import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#fffdfa",
        oat: "#f5f2ee",
        panel: "#f7f5f2",
        ink: {
          DEFAULT: "#101010",
          body: "#3f4348",
          muted: "#606369",
          code: "#1f2227",
          inverse: "#fffdfa",
          "inverse-muted": "#babec4",
          "inverse-subtle": "#95989f",
          "display-soft": "#9a9997",
        },
        primary: {
          DEFAULT: "#475bff",
          foreground: "#ffffff",
          raised: "#6172ff",
          light: "#adb6ff",
          wash: "#ccd0fb",
        },
        hairline: {
          DEFAULT: "#d4d3d0",
          soft: "#e2e1de",
          strong: "#a9a8a6",
          dark: "#2d2c2c",
          control: "#3b3b3a",
          "dark-strong": "#666564",
        },
        surface: {
          dark: "#101010",
          raised: "#1d1d1d",
          card: "#1e1e1e",
          row: "#232323",
          nav: "#171717",
        },
        background: "#fffdfa",
        foreground: "#101010",
        card: {
          DEFAULT: "#fffdfa",
          foreground: "#101010",
        },
        popover: {
          DEFAULT: "#fffdfa",
          foreground: "#101010",
        },
        secondary: {
          DEFAULT: "#f5f2ee",
          foreground: "#101010",
        },
        muted: {
          DEFAULT: "#f5f2ee",
          foreground: "#606369",
        },
        accent: {
          DEFAULT: "#475bff",
          foreground: "#ffffff",
          light: "#adb6ff",
          dark: "#475bff",
        },
        destructive: {
          DEFAULT: "#9f2d2d",
          foreground: "#fffdfa",
        },
        border: "#d4d3d0",
        input: "#d4d3d0",
        ring: "#475bff",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-tamil)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "var(--font-tamil)", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-hero": ["72px", { lineHeight: "74.88px", letterSpacing: "-2.16px", fontWeight: "400" }],
        "display-cta": ["80.64px", { lineHeight: "80.64px", letterSpacing: "-2.82px", fontWeight: "400" }],
        "heading-xl": ["51.84px", { lineHeight: "57.02px", letterSpacing: "-1.56px", fontWeight: "400" }],
        "heading-lg": ["44px", { lineHeight: "49.28px", letterSpacing: "-1.1px", fontWeight: "400" }],
        "heading-md": ["34px", { lineHeight: "39.1px", letterSpacing: "-0.68px", fontWeight: "400" }],
        "heading-sm": ["24px", { lineHeight: "28.8px", letterSpacing: "-0.48px", fontWeight: "400" }],
      },
      borderRadius: {
        xs: "2px",
        sm: "3px",
        md: "6px",
        lg: "8px",
        xl: "12px",
        xxl: "20px",
        column: "24px",
        band: "48px",
      },
      boxShadow: {
        nav: "0 4px 16px rgba(16, 16, 16, 0.06)",
        "nav-dark": "0 4px 16px rgba(0, 0, 0, 0.4)",
        panel: "0 4px 16px rgba(0, 0, 0, 0.4)",
      },
      maxWidth: {
        page: "1344px",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        marquee: "marquee 80s linear infinite",
        "marquee-wordmark": "marquee 36s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
