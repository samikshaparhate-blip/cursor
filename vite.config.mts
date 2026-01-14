import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// Vite configuration for the Habit Tracker app
export default defineConfig({
  plugins: [react()],
})


