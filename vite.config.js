import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // Keep third-party code in its own cacheable chunks.
        codeSplitting: {
          groups: [
            { name: 'charts', test: /node_modules.(recharts|d3-|victory-vendor)/, priority: 2 },
            { name: 'vendor', test: /node_modules.*\.m?jsx?$/, priority: 1 },
          ],
        },
      },
    },
  },
})
