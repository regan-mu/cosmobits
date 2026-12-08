/** Server-side reCAPTCHA v3 check, shared by the contact and job application routes. */
export async function verifyRecaptcha(token: string): Promise<{ success: boolean; score?: number }> {
  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      secret: process.env.RECAPTCHA_SECRET_KEY!,
      response: token,
    }),
  });

  const data = await response.json();
  return { success: data.success && data.score >= 0.5, score: data.score };
}
