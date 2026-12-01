/** Page lists such as "1,3,5-9", or "2n+1" formulas. */
export function isPageList(value: string): boolean {
  const compact = value.replace(/\s/g, "");
  if (compact === "") return false;
  return compact.split(",").every((item) => /^(all|\d+(-\d*)?|\d*n([+-]\d+)?)$/i.test(item));
}

/** Page numbers such as "2,5". */
export function isSplitPoints(value: string): boolean {
  return /^[1-9]\d*(,[1-9]\d*)*$/.test(value.replace(/\s/g, ""));
}

/** The server needs ascending split points. */
export function sortSplitPoints(value: string): string {
  return [...new Set(value.split(",").map(Number))].sort((a, b) => a - b).join(",");
}

export function isSize(value: string): boolean {
  return /^\d+(\.\d+)?\s*(KB|MB|GB)?$/i.test(value.trim()) && Number.parseFloat(value) > 0;
}

export function isPositiveInteger(value: string): boolean {
  return /^[1-9]\d*$/.test(value.trim());
}
