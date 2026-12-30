// Outbound mail: the only module that sends email. Two transports —
// Resend's HTTPS API when RESEND_API_KEY is set (plain fetch, no SDK
// dependency), otherwise the message is written to the server log so
// local development and tests can read the link without a provider.
// Every caller gets the same plain result; a provider failure throws
// so the feature can decide whether signup still succeeds.
import { serverEnv } from '@/lib/env';
import { APP_NAME } from '@/lib/app-name';

export interface OutgoingMail {
  to: string;
  subject: string;
  text: string;
}

export type MailResult =
  | { delivered: true; via: 'resend' | 'log' }
  | { delivered: false; reason: string };

/** Send one email. Never throws on provider errors — returns the
 *  outcome so callers can degrade gracefully. */
export async function sendMail(mail: OutgoingMail): Promise<MailResult> {
  const env = serverEnv();
  if (!env.resendApiKey) {
    // No provider configured: the "sent" mail is the dev loop — the
    // confirmation link is readable in the server log.
    console.log(
      `[mail:log] to=${mail.to} subject=${JSON.stringify(mail.subject)}\n${mail.text}`,
    );
    return { delivered: true, via: 'log' };
  }
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.mailFrom ?? `${APP_NAME} <no-reply@mo3dty.app>`,
        to: [mail.to],
        subject: mail.subject,
        text: mail.text,
      }),
    });
    if (!response.ok) {
      return { delivered: false, reason: `resend_http_${response.status}` };
    }
    return { delivered: true, via: 'resend' };
  } catch (error) {
    return {
      delivered: false,
      reason: error instanceof Error ? error.message : 'send_failed',
    };
  }
}
