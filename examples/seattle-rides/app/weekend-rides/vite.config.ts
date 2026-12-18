import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vite'

// singlefile: one dist/index.html with JS, CSS and data inlined, so it opens from disk
export default defineConfig({ base: './', plugins: [react(), tailwindcss(), viteSingleFile()] })
