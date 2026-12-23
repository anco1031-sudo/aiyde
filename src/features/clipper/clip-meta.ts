export const buildClipTitle = (title: string, url: string): string => {
  const trimmed = title.trim()
  if (trimmed.length > 0) return trimmed
  try {
    return new URL(url).hostname
  } catch {
    return "clip"
  }
}
