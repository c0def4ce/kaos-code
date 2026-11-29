<p align="center">
  <a href="https://kaos-code.ai">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="KAOS Code logo">
    </picture>
  </a>
</p>
<p align="center">Den open source AI-kodeagent.</p>
<p align="center">
  <a href="https://kaos-code.ai/discord"><img alt="Discord" src="https://img.shields.io/discord/1391832426048651334?style=flat-square&label=discord" /></a>
  <a href="https://www.npmjs.com/package/@kaos-code/cli"><img alt="npm" src="https://img.shields.io/npm/v/@kaos-code/cli?style=flat-square" /></a>
  <a href="https://github.com/anomalyco/kaos-code/actions/workflows/release.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/anomalyco/kaos-code/release.yml?style=flat-square&branch=dev" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a> |
  <a href="README.vi.md">Tiếng Việt</a>
</p>

[![KAOS Code Terminal UI](services/site/public/v1/docs/assets/lander/screenshot.png)](https://kaos-code.ai)

---

### Installation

```bash
# YOLO
curl -fsSL https://kaos-code.ai/v2/install | bash

# Pakkehåndteringer
npm i -g @kaos-code/cli@latest      # eller bun/pnpm/yarn
brew install anomalyco/tap/kaos-code-v2 # macOS og Linux (anbefalet, altid up to date)
brew install kaos-code              # macOS og Linux (officiel brew formula, opdateres sjældnere)
sudo pacman -S kaos-code            # Arch Linux (Stable)
paru -S kaos-code-beta              # Arch Linux (Latest from AUR)
mise use -g kaos-code               # alle OS
nix run github:anomalyco/kaos-code  # Nix
```

> [!TIP]
> Fjern versioner ældre end 0.1.x før installation.

### Desktop-app (BETA)

KAOS Code findes også som desktop-app. Download fra [kaos-code.ai/download](https://kaos-code.ai/download).

| Platform              | Download                           |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `kaos-code-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `kaos-code-desktop-mac-x64.dmg`     |
| Windows               | `kaos-code-desktop-win-x64.exe`     |
| Linux                 | `.deb`, `.rpm`, eller AppImage     |

```bash
# macOS (Homebrew)
brew install --cask kaos-code-desktop
```

#### Installationsmappe

Installationsscriptet installerer KAOS Code i `$HOME/.kaos-code/bin`.

### Agents

KAOS Code har to indbyggede agents, som du kan skifte mellem med `Tab`-tasten.

- **build** - Standard, agent med fuld adgang til udviklingsarbejde
- **plan** - Skrivebeskyttet agent til analyse og kodeudforskning
  - Afviser filredigering som standard
  - Spørger om tilladelse før bash-kommandoer
  - Ideel til at udforske ukendte kodebaser eller planlægge ændringer

Derudover findes der en **general**-subagent til komplekse søgninger og flertrinsopgaver.
Den bruges internt og kan kaldes via `@general` i beskeder.

Læs mere om [agents](https://kaos-code.ai/docs/agents).

### Dokumentation

For mere info om konfiguration af KAOS Code, [**se vores docs**](https://kaos-code.ai/docs).

### Bidrag

Hvis du vil bidrage til KAOS Code, så læs vores [contributing docs](./CONTRIBUTING.md) før du sender en pull request.

### Bygget på KAOS Code

Hvis du arbejder på et projekt der er relateret til KAOS Code og bruger "kaos-code" som en del af navnet; f.eks. "kaos-code-dashboard" eller "kaos-code-mobile", så tilføj en note i din README, der tydeliggør at projektet ikke er bygget af KAOS Code-teamet og ikke er tilknyttet os på nogen måde.

---

**Bliv en del af vores community** [Discord](https://discord.gg/kaos-code) | [X.com](https://x.com/kaos-code)
