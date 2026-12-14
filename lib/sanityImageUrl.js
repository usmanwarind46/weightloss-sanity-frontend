// Sanity CDN serves the original upload (often 2-17 MB) unless a size is requested.
// These helpers ask for a resized copy; Sanity never upscales or crops with only `w`.
const isSanityCdn = (url) =>
  typeof url === "string" && url.includes("cdn.sanity.io") && !url.includes("?");

export function sanityImg(url, width) {
  if (!isSanityCdn(url)) return url;
  return `${url}?w=${width}&auto=format&q=85`;
}

export function sanitySrcSet(url, widths) {
  if (!isSanityCdn(url)) return undefined;
  return widths.map((w) => `${sanityImg(url, w)} ${w}w`).join(", ");
}
