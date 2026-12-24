import { SITE_CONFIG } from '../config/site';

export interface ContactFormFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export interface EmailJsConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

export const CONTACT_COOLDOWN_MS = 60_000;
export const MESSAGE_MAX_LENGTH = 2000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Strip ASCII control characters including CR/LF to prevent email header injection
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

export function sanitizeSingleLine(value: string): string {
  return value.replace(CONTROL_CHARS_RE, ' ').replace(/\s+/g, ' ').trim();
}

export function sanitizeMessage(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function validateContactInput(fields: ContactFormFields): ContactValidationErrors {
  const errors: ContactValidationErrors = {};
  const name = sanitizeSingleLine(fields.name);
  const email = sanitizeSingleLine(fields.email);
  const subject = sanitizeSingleLine(fields.subject);
  const message = sanitizeMessage(fields.message);

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (name.length > 80) {
    errors.name = 'Name must be 80 characters or fewer.';
  }

  if (!EMAIL_PATTERN.test(email) || email.length > 120) {
    errors.email = 'Please enter a valid email address.';
  }

  if (subject.length < 2) {
    errors.subject = 'Please enter a short subject.';
  } else if (subject.length > 120) {
    errors.subject = 'Subject must be 120 characters or fewer.';
  }

  if (message.length < 10) {
    errors.message = 'Please write at least 10 characters in your message.';
  } else if (message.length > MESSAGE_MAX_LENGTH) {
    errors.message = `Message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`;
  }

  return errors;
}

export function getEmailJsConfig(): EmailJsConfig {
  const serviceId =
    (typeof import.meta.env.VITE_EMAILJS_SERVICE_ID === 'string'
      ? import.meta.env.VITE_EMAILJS_SERVICE_ID
      : '') || SITE_CONFIG.emailjs.serviceId;
  const templateId =
    (typeof import.meta.env.VITE_EMAILJS_TEMPLATE_ID === 'string'
      ? import.meta.env.VITE_EMAILJS_TEMPLATE_ID
      : '') || SITE_CONFIG.emailjs.templateId;
  const publicKey =
    (typeof import.meta.env.VITE_EMAILJS_PUBLIC_KEY === 'string'
      ? import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      : '') || SITE_CONFIG.emailjs.publicKey;

  return {
    serviceId: serviceId.trim(),
    templateId: templateId.trim(),
    publicKey: publicKey.trim(),
  };
}

export function isEmailJsConfigured(config: EmailJsConfig = getEmailJsConfig()): boolean {
  return Boolean(config.serviceId && config.templateId && config.publicKey);
}

export async function sendContactEmail(
  fields: ContactFormFields,
  config: EmailJsConfig = getEmailJsConfig()
): Promise<void> {
  const payload = {
    service_id: config.serviceId,
    template_id: config.templateId,
    user_id: config.publicKey,
    template_params: {
      from_name: sanitizeSingleLine(fields.name),
      from_email: sanitizeSingleLine(fields.email),
      reply_to: sanitizeSingleLine(fields.email),
      subject: sanitizeSingleLine(fields.subject),
      message: sanitizeMessage(fields.message),
      source_app: SITE_CONFIG.brandName,
    },
  };

  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Could not send your message right now. Please try again shortly.');
  }
}
