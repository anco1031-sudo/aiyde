import { defineConfig } from "wxt"
import react from "@vitejs/plugin-react"
import topLevelAwait from "vite-plugin-top-level-await"

const chromeMV3Permissions = [
  "storage",
  "sidePanel",
  "activeTab",
  "scripting",
  "declarativeNetRequest",
  "action",
  "unlimitedStorage",
  "contextMenus",
  "tts",
  "notifications"
]

const firefoxMV2Permissions = [
  "storage",
  "activeTab",
  "scripting",
  "unlimitedStorage",
  "contextMenus",
  "webRequest",
  "webRequestBlocking",
  "notifications",
  "http://*/*",
  "https://*/*",
  "file://*/*"
]

// See https://wxt.dev/api/config.html
export default defineConfig({
  vite: () => ({
    plugins: [
      react(),
      topLevelAwait({
        promiseExportName: "__tla",
        promiseImportName: (i) => `__tla_${i}`
      }) as any
    ],
    build: {
      rollupOptions: {
        external: ["langchain", "@langchain/community"]
      }
    }
  }),
  entrypointsDir:
    process.env.TARGET === "firefox" ? "entries-firefox" : "entries",
  srcDir: "src",
  outDir: "build",

  manifest: {
    version: "1.0.0",
    key:
      "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAtn1/qrhVa3tQcg7/YMjlWzani6oD6DxAlqmVVrzyoKlriZdVo1QFWLjQnw/HCnJbaMJmiPlpVClRoMoNblcaxmdSQba2ZceTrRXb1W3F/FNzW1ZNgQpYQZhzsuZtzCuY7oTN4rMQ3I+2xpLqsfK5zYsbdqzqAvHiyZU3EZ0MAWTo+ft82mqiFo6IYX3gcuWtwNlM+M4+OUPPlQ7/GmGTcAzVMVWO8tZjAhxorWo0oifjdgx+azKlt4LdHZg3t6b9ofxemQbWE5GJzu1kj/Jl++Kx0zDMiDQxsgXM5LN4Yxgc327dHprvTbG03G+tmIKDfEQ4MnJkwY11s6BYdDP5pwIDAQAB",
    name:
      process.env.TARGET === "firefox"
        ? "Aiyde - Aiy's Assist for Local AI"
        : "__MSG_extName__",
    description: "__MSG_extDescription__",
    default_locale: "en",
    action: {},
    author: "n4ze3m",
    browser_specific_settings:
      process.env.TARGET === "firefox"
        ? {
          gecko: {
            id: "page-assist@nazeem"
          }
        }
        : undefined,
    host_permissions:
      process.env.TARGET !== "firefox"
        ? ["http://*/*", "https://*/*", "file://*/*"]
        : undefined,
    commands: {
      _execute_action: {
        description: "Open the Web UI",
        suggested_key: {
          default: "Ctrl+Shift+L"
        }
      },
      execute_side_panel: {
        description: "Open the side panel",
        suggested_key: {
          default: "Ctrl+Shift+Y"
        }
      }
    },
    content_security_policy:
      process.env.TARGET !== "firefox" ?
        {
          extension_pages:
            "script-src 'self' 'wasm-unsafe-eval'; object-src 'self';"
        } :  "script-src 'self' 'wasm-unsafe-eval' blob:; object-src 'self'; worker-src 'self' blob:;",
    permissions:
      process.env.TARGET === "firefox"
        ? firefoxMV2Permissions
        : chromeMV3Permissions
    // `key` pins the extension id but is not in WXT's manifest type
  } as any
}) as any
