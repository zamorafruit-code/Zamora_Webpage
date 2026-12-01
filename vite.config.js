import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // The large intro video is a static asset, not source — don't watch it.
      ignored: ['**/public/intro.mp4'],
    },
  },
})
