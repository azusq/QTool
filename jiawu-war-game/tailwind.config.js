/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        // 水墨主题色板
        ink: {
          black: "#1a1a1a",       // 水墨黑
          deep: "#0d0d0d",        // 浓墨
          900: "#1c2e4a",         // 深海墨蓝
          700: "#2a3f5f",
          500: "#4a5d7a",
        },
        paper: {
          DEFAULT: "#e8dcc0",     // 旧宣纸米黄
          light: "#f2e8d0",
          dark: "#c9b890",
        },
        vermilion: {
          DEFAULT: "#c0392b",     // 朱砂红
          dark: "#8b2820",
          light: "#d65a4a",
        },
        bronze: "#b08d57",        // 铜金
        sea: {
          deep: "#0f1a2e",
          mid: "#1c2e4a",
          foam: "#3a5a7a",
        },
      },
      fontFamily: {
        // 标题：毛笔感衬线；正文：黑体
        kai: ['"Noto Serif SC"', '"STKaiti"', '"KaiTi"', 'serif'],
        song: ['"Noto Serif SC"', '"SimSun"', '"Songti SC"', 'serif'],
        hei: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scrollUnroll: {
          "0%": { maxHeight: "0", opacity: "0" },
          "100%": { maxHeight: "2000px", opacity: "1" },
        },
        inkSpread: {
          "0%": { transform: "scale(0.8)", opacity: "0.4" },
          "100%": { transform: "scale(1.1)", opacity: "0" },
        },
        sealStamp: {
          "0%": { transform: "scale(2) rotate(-15deg)", opacity: "0" },
          "60%": { transform: "scale(0.9) rotate(0deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(0deg)", opacity: "1" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
      animation: {
        "fade-in": "fadeIn 1.2s ease-out forwards",
        "scroll-unroll": "scrollUnroll 1.5s ease-out forwards",
        "ink-spread": "inkSpread 2s ease-out forwards",
        "seal-stamp": "sealStamp 0.6s ease-out forwards",
        "flicker": "flicker 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
