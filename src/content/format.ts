/** A Zod issue path for people: `['exercises', 2, 'options', 1]` → `exercises[2].options[1]`. */
export function formatField(path: readonly PropertyKey[]): string {
  if (path.length === 0) return '(root)';
  return path
    .map((part, i) =>
      typeof part === 'number' ? `[${part}]` : `${i > 0 ? '.' : ''}${String(part)}`,
    )
    .join('');
}
