import { configDefaults, defineConfig } from "vitest/config";

// Run the sources, not the compiled copies in dist/.
export default defineConfig({ test: { exclude: [...configDefaults.exclude, "**/dist/**"] } });
