export const available = true

export async function resolveBinary() {
  return process.env.KAOS_CODE_PTY_BIN || "kaos-code-pty"
}
