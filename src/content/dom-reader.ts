/** Max characters to extract from the page */
const MAX_TEXT_LENGTH = 15000

/** Extract visible text content from the page, truncated to MAX_TEXT_LENGTH */
export function readPageText(): string {
  // Remove script/style/noscript elements from consideration
  const clone = document.body.cloneNode(true) as HTMLElement
  const removeTags = ['script', 'style', 'noscript', 'svg', 'iframe']
  for (const tag of removeTags) {
    const elements = clone.querySelectorAll(tag)
    elements.forEach((el) => el.remove())
  }

  // Get text content and clean up whitespace
  const raw = clone.innerText || clone.textContent || ''
  const cleaned = raw
    .replace(/\n{3,}/g, '\n\n')   // collapse multiple newlines
    .replace(/[ \t]{2,}/g, ' ')    // collapse multiple spaces
    .trim()

  if (cleaned.length <= MAX_TEXT_LENGTH) return cleaned
  return cleaned.slice(0, MAX_TEXT_LENGTH) + '\n\n[...content truncated]'
}

/** Get page metadata (title, URL, meta description) */
export function readPageMeta(): { title: string; url: string; description: string } {
  const metaDesc = document.querySelector('meta[name="description"]')
  return {
    title: document.title,
    url: window.location.href,
    description: metaDesc?.getAttribute('content') ?? '',
  }
}
