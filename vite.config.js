import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// This portfolio is hosted at https://arnav-joshi27.github.io/updated-portfolio/ 
// Keep the repository subpath here: public assets are addressed with import.meta.env.BASE_URL.
export default defineConfig({
  base: '/updated-portfolio/',
  publicDir: 'public',
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
