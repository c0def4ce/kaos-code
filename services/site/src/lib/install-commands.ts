// Every KAOS Code install command the site shows: the home install row, the Terminal, Mini and SDK
// pages, the docs, llms.txt, the view-source comment, voice answers and the console API.
// Checked on 5 Nov 2026 against the release workflow on origin/dev (.github/release/publish-npm.sh,
// publish-homebrew.sh, publish-aur.sh, the repo's install script) and the live registries, where each
// one installed KAOS Code 2.2.5:
// - npm: @kaos-code/cli, dist-tag latest = 2.2.5. Its postinstall links the platform binary, so Bun
//   needs --trust and pnpm needs --allow-build. mise resolves `kaos-code` to npm:@kaos-code/cli.
// - https://kaos-code.ai/v2/install reads kaos-code.ai/update/api/latest/cli/npm (@kaos-code/cli 2.2.5).
// - Homebrew: anomalyco/tap/kaos-code-v2 = 2.2.5. AUR: kaos-code-beta = 2.2.5-1.
// KAOS Code 1 still lives under the old names: the kaos-code-ai npm package (1.19.5),
// https://kaos-code.ai/install, anomalyco/tap/kaos-code (1.19.5) and the kaos-code-bin AUR package
// (1.19.5). test/install-commands.test.ts keeps them out of the site.

/** The home install row, the Terminal and Mini pages, llms.txt, the console API and the view-source comment. */
export const installs = [
  { id: "curl", name: "Script", command: "curl -fsSL https://kaos-code.ai/v2/install | bash" },
  { id: "npm", name: "npm", command: "npm install -g @kaos-code/cli" },
  { id: "bun", name: "Bun", command: "bun install -g --trust @kaos-code/cli" },
  { id: "brew", name: "Homebrew", command: "brew install anomalyco/tap/kaos-code-v2" },
  { id: "paru", name: "AUR", command: "paru -S kaos-code-beta" },
] as const

/** The docs intro's install tabs: every channel that installs KAOS Code 2. */
export const docsInstalls = [
  { label: "curl", code: installs[0].command },
  { label: "homebrew", code: installs[3].command },
  { label: "npm", code: installs[1].command },
  { label: "bun", code: installs[2].command },
  { label: "pnpm", code: "pnpm add -g --allow-build=@kaos-code/cli @kaos-code/cli" },
  { label: "yarn", code: "yarn global add @kaos-code/cli" },
  { label: "vite+", code: "vp install -g @kaos-code/cli" },
  { label: "aur", code: installs[4].command },
  { label: "mise", code: "mise use -g kaos-code" },
]

/** The v2 SDK (@kaos-code/sdk, dist-tag latest = 2.2.5). */
export const sdkInstalls = [
  { id: "npm", command: "npm i @kaos-code/sdk" },
  { id: "bun", command: "bun add @kaos-code/sdk" },
] as const

/** The desktop app's Homebrew cask (kaos-code-desktop = 2.2.5). */
export const desktopInstall = { id: "cask", command: "brew install --cask kaos-code-desktop" }
