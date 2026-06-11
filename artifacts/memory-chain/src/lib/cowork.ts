export function trustedCoworkReturnUrl() {
  const referrer = document.referrer;
  if (referrer && new URL(referrer).origin === window.location.origin) {
    return referrer;
  }
  return window.location.origin;
}

export function coworkSessionUrl(profileId: string, sessionId: string, projectId?: string | null) {
  let url = `${window.location.origin}/profile/${profileId}/sessions/${sessionId}`;
  if (projectId) {
    url += `?projectId=${projectId}`;
  }
  return url;
}
