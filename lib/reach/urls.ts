export function normalizeCommunityUrl(value: string) {
  const candidate = value.trim();
  if (!candidate) throw new Error("URL-ul este obligatoriu.");
  const url = new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
  if (!["http:", "https:"].includes(url.protocol) || !url.hostname) throw new Error("URL-ul trebuie să fie HTTP sau HTTPS.");
  url.hash = "";
  url.search = "";
  url.hostname = url.hostname.toLowerCase();
  url.pathname = url.pathname.replace(/\/+$/, "") || "/";
  return url.toString();
}

export function stableUrlKey(value: string) {
  return normalizeCommunityUrl(value).replace(/^https?:\/\//, "").replace(/^www\./, "").toLowerCase();
}
