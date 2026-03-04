import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

// Resolve tailwind config absolutely so Tailwind finds it regardless of
// which directory the Vite/PostCSS process is launched from.
const __dirname = dirname(fileURLToPath(import.meta.url))

export default {
  plugins: {
    tailwindcss: { config: join(__dirname, 'tailwind.config.js') },
    autoprefixer: {},
  },
}
