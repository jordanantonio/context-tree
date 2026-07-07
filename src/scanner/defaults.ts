const excluded = new Set([
  ".git","node_modules",".hg",".svn",".venv","__pycache__",".next",
  "dist","coverage","build",".cache","vendor","package-lock.json","npm-shrinkwrap.json",
  "pnpm-lock.yaml","bun.lockb",".env",".DS_Store"
])
const binary = /\.(?:lock|png|jpe?g|gif|webp|avif|heic|ico|bmp|tiff?|mp[34]|wav|ogg|flac|mov|avi|mkv|webm|m4a|pdf|docx?|xlsx?|pptx?|woff2?|otf|ttf|eot|zip|gz|tar|bz2|xz|7z|rar|zst|exe|bin|dll|dylib|so|o|a|class|jar|wasm|pyc|db|sqlite3?)$/i

export function skipName(name:string) {
  return excluded.has(name) || name.startsWith(".env.") || binary.test(name)
}

export function isBinary(data: Buffer) {
  return data.includes(0)
}
