import { expect, test } from "bun:test"
import { isCollidingDevShortcut, resolveIdentity } from "./identity"

test.each([
  {
    channel: "dev",
    packaged: true,
    appName: "KAOS Code Dev",
    appID: "ai.kaos-code.desktop.dev",
    appUserModelID: "ai.kaos-code.desktop.dev",
  },
  {
    channel: "beta",
    packaged: true,
    appName: "KAOS Code Beta",
    appID: "ai.kaos-code.desktop.beta",
    appUserModelID: "ai.kaos-code.desktop.beta",
  },
  {
    channel: "prod",
    packaged: true,
    appName: "KAOS Code",
    appID: "ai.kaos-code.desktop",
    appUserModelID: "ai.kaos-code.desktop",
  },
  {
    channel: "local",
    packaged: false,
    appName: "KAOS Code Dev",
    appID: "ai.kaos-code.desktop.dev",
    appUserModelID: "ai.kaos-code.desktop.local",
  },
  {
    channel: "dev",
    packaged: false,
    appName: "KAOS Code Dev",
    appID: "ai.kaos-code.desktop.dev",
    appUserModelID: "ai.kaos-code.desktop.local",
  },
] as const)(
  "identity for $channel (packaged=$packaged) isolates unpackaged AUMID from installed channels",
  ({ channel, packaged, appName, appID, appUserModelID }) => {
    expect(resolveIdentity(channel, packaged)).toEqual({ appName, appID, appUserModelID })
  },
)

const installedExe = "C:\\Users\\user\\AppData\\Local\\Programs\\ai.kaos-code.desktop.dev\\KAOS Code Dev.exe"

const devElectron = "D:\\repo\\node_modules\\electron\\dist\\electron.exe"

test.each([
  {
    name: "unpackaged Electron.lnk claiming the installed dev AUMID",
    shortcut: { appUserModelId: "ai.kaos-code.desktop.dev", target: devElectron },
    expected: true,
  },
  {
    name: "case-insensitive AUMID match",
    shortcut: { appUserModelId: "AI.KAOS-CODE.DESKTOP.DEV", target: devElectron },
    expected: true,
  },
  {
    name: "unpackaged Electron.lnk with the isolated local AUMID",
    shortcut: { appUserModelId: "ai.kaos-code.desktop.local", target: devElectron },
    expected: false,
  },
  {
    name: "unrelated app shortcut",
    shortcut: { appUserModelId: "com.example.other", target: devElectron },
    expected: false,
  },
  {
    name: "shortcut without an AUMID",
    shortcut: { target: devElectron },
    expected: false,
  },
  {
    name: "shortcut targeting the installed executable itself",
    shortcut: { appUserModelId: "ai.kaos-code.desktop.dev", target: installedExe.toLowerCase() },
    expected: false,
  },
])("isCollidingDevShortcut returns $expected for $name", ({ shortcut, expected }) => {
  expect(isCollidingDevShortcut(shortcut, "ai.kaos-code.desktop.dev", installedExe)).toBe(expected)
})
