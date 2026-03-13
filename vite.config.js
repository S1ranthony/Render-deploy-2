import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    hmr: {
      overlay: false // Temporarily disable overlay to see errors in console
    }
  },
  optimizeDeps: {
    force: true, // Force re-optimization
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'socket.io-client',
      'uuid',
      'lucide-react',
      'framer-motion',
      'firebase/app',
      'firebase/auth',
      'firebase/firestore'
    ]
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})