import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import vm from "node:vm"
import * as esbuild from "esbuild"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")
const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, "plugin.json"), "utf8"))

if (manifest.apiVersion !== "2.0" || !manifest.runtime?.backend) {
  throw new Error("plugin.json must declare apiVersion 2.0 and runtime.backend")
}

const outfile = path.resolve(rootDir, manifest.runtime.backend)
fs.mkdirSync(path.dirname(outfile), { recursive: true })

await esbuild.build({
  entryPoints: [path.join(rootDir, "src/backend.mjs")],
  outfile,
  bundle: true,
  format: "cjs",
  platform: "neutral",
  mainFields: ["module", "main"],
  conditions: ["import", "default"],
  target: ["es2022"],
  charset: "utf8",
  legalComments: "none",
})

const code = fs.readFileSync(outfile, "utf8")
new vm.Script(`(function() {\n  const module = { exports: {} };\n  const exports = module.exports;\n${code}\n  return module.exports;\n});`, {
  filename: outfile,
})
