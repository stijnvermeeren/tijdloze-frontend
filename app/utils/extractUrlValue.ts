export function extractUrlValue(
  value: string,
  isSupportedHost: (hostname: string) => boolean,
  extract: (url: URL, hostname: string) => string | undefined,
  fallback?: () => string | undefined,
): string | undefined {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return fallback?.()
  }

  const hostname = url.hostname.toLowerCase().replace(/^www\./, '')
  return isSupportedHost(hostname) ? extract(url, hostname) : undefined
}
