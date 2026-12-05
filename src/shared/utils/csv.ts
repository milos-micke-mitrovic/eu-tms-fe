/**
 * CSV for Excel in the region: `;` between fields (comma is the decimal
 * separator here, so Excel expects `;`) and a UTF-8 BOM so č/ć/š/ž/đ open
 * correctly.
 */
const SEPARATOR = ';'
const BOM = '﻿'

/** Quotes a field when needed and defuses spreadsheet formulas. */
export function csvField(value: string): string {
  // A leading = + @ (or - not starting a number) would run as a formula.
  const safe = /^[=+@\t\r]|^-(?![\d.,])/.test(value) ? `'${value}` : value
  return /[";\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function toCsv(rows: string[][]): string {
  return (
    BOM + rows.map((r) => r.map(csvField).join(SEPARATOR)).join('\r\n') + '\r\n'
  )
}

/** Saves a Blob as a download. */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Revoke later: some browsers read the URL after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** "Ture" → "ture-2026-12-05.csv" */
export function csvFilename(name: string, date = new Date()): string {
  const base =
    name
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '') || 'export'
  const day = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
  return `${base}-${day}.csv`
}
