const PASSCODE_DOMAIN_SALT = 'probakes:v1:';

export async function hashAdminPasscode(passcode: string): Promise<string> {
  const input = `${PASSCODE_DOMAIN_SALT}${passcode.trim()}`;
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
