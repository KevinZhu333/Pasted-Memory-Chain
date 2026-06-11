export function chainUrlForCurrentLocation() {
  const path = window.location.pathname;
  const isDemo = !path.includes("/shares/");
  return { isDemo };
}

export function canonicalShareUrl(shareId: string) {
  const url = new URL(window.location.href);
  url.hash = "";
  url.pathname = `/shares/${shareId}`;
  return url.toString();
}
