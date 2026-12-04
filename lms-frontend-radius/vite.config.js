import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dotenv from "dotenv";
dotenv.config();

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  assetsInclude: ["**/*.zip"],
  server: {
    proxy: {
      "/content": `${process.env.VITE_LLM_BACKEND_BASE_URL_REST}`,
      "/upload": `${process.env.VITE_LLM_BACKEND_BASE_URL_REST}`,
      // '/judge0': {
      //   target: 'https://api.judge0.com',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/judge0/, ''),
      //   headers: {
      //     'Access-Control-Allow-Origin': 'http://localhost:5173',
      //     'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,PATCH,OPTIONS'
      //   }
      // }
    },
  },
});
