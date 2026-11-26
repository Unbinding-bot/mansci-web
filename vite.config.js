import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Root site for Mandaue City Science National High School.
// Deploys at the domain root (/) — no BASE_PATH needed here.
// The sibling Librarity project handles /library/* via the external
// rewrite in vercel.json (see PLANS.md §1).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
  },
});
