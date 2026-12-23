import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import brand from './build/brand.ts'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), brand(loadEnv(mode, process.cwd(), 'VITE_'))],
  build: {
    rolldownOptions: {
      output: {
        // المكتبات الكبيرة في ملفات لوحدها: بتتخزن في كاش المتصفح
        // ومش بتتحمّل تاني لما نعدّل كود الصفحات
        advancedChunks: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ },
            { name: 'query', test: /node_modules[\\/]@tanstack[\\/]/ },
          ],
        },
      },
    },
  },
}))
