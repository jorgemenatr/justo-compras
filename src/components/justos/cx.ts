/** Une clases ignorando valores vacíos (igual que `cx` en bundle.js). */
export function cx(...clases: Array<string | false | null | undefined>): string {
  return clases.filter(Boolean).join(' ')
}
