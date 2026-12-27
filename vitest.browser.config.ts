import path from "path"

import react from "@vitejs/plugin-react"
import { playwright } from "@vitest/browser-playwright"
import wyw from "@wyw-in-js/vite"
import { defineConfig } from "vitest/config"

const frontendRoot = path.resolve(import.meta.dirname, "app", "frontend")

const browserHeaded = ["1", "true", "yes"].includes(
	String(process.env.BROWSER_HEADED ?? "").toLowerCase(),
)

export default defineConfig({
	root: frontendRoot,
	base: "/",
	plugins: [
		react(),
		// Compiles the .css.ts files, so tests see the real styles.
		wyw({
			include: ["**/*.{ts,tsx}"],
		}),
	],
	resolve: {
		dedupe: ["axios"],
		tsconfigPaths: true,
		alias: {
			"@": frontendRoot,
		},
	},
	server: {
		fs: {
			strict: false,
		},
	},
	// Finds every dependency before the tests start. Finding one later reloads the page and fails the test.
	optimizeDeps: {
		entries: ["tests/**/*.browser.test.{ts,tsx}", "tests/helpers/browserSetup.ts"],
		// The scan misses this one.
		include: ["@linaria/core"],
	},
	css: { devSourcemap: false },
	test: {
		globals: true,
		fileParallelism: false,
		browser: {
			enabled: true,
			connectTimeout: 120_000,
			provider: playwright({
				launchOptions: {
					channel: "chromium",
					args: ["--disable-dev-shm-usage"],
				},
			}),
			headless: !browserHeaded,
			trace: "retain-on-failure",
			instances: [
				{ browser: "chromium" },
			],
		},
		setupFiles: ["tests/helpers/browserSetup.ts"],
		include: ["tests/**/*.browser.test.{ts,tsx}"],
	},
})
