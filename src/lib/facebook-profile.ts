export function facebookProfile(value: unknown): string | undefined {
  if (value === undefined || value === "") return;
  if (typeof value !== "string" || value.length > 500) throw new Error("Enter a valid Facebook profile URL.");
  const url = new URL(value);
  if (url.protocol !== "https:" || !["facebook.com", "www.facebook.com", "m.facebook.com"].includes(url.hostname) || url.port || url.username || url.password || url.pathname === "/") throw new Error("Enter a Facebook profile URL starting with https://.");
  return url.href;
}
