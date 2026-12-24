import { defineConfig } from 'vite'

// Relative paths, so that the site works in any folder, such as /galaxy/. What is in public/ is shipped as it is
export default defineConfig({ base: './' })
