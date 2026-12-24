import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import {
  CONTACT_COOLDOWN_MS,
  MESSAGE_MAX_LENGTH,
  isEmailJsConfigured,
  sendContactEmail,
  validateContactInput,
  type ContactFormFields,
  type ContactValidationErrors,
} from '../utils/contactForm';

const COOLDOWN_KEY = 'invoiceonline_contact_last_sent';

const inputClass =
  'w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:border-[#0F4C3A] focus:ring-2 focus:ring-[#0F4C3A]/15 focus:outline-none transition-colors';
const labelClass = 'block text-xs font-medium text-slate-600 mb-1.5';

function getRemainingCooldownSeconds(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(COOLDOWN_KEY);
    if (!raw) return 0;
    const elapsed = Date.now() - Number(raw);
    if (!Number.isFinite(elapsed) || elapsed >= CONTACT_COOLDOWN_MS) return 0;
    return Math.ceil((CONTACT_COOLDOWN_MS - elapsed) / 1000);
  } catch {
    return 0;
  }
}

function markSentNow(): void {
  try {
    window.localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

const INITIAL_FIELDS: ContactFormFields = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function ContactForm() {
  const [fields, setFields] = useState<ContactFormFields>(INITIAL_FIELDS);
  // Hidden honeypot trap for automated spam bots
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const configured = isEmailJsConfigured();

  const patch = (key: keyof ContactFormFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (status === 'error' || status === 'success') {
      setStatus('idle');
      setFeedback('');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Silently ignore automated bot submissions filling the hidden honeypot field
    if (honeypot.trim().length > 0) {
      setStatus('success');
      setFeedback('Thanks! Your message has been sent.');
      setFields(INITIAL_FIELDS);
      return;
    }

    const validation = validateContactInput(fields);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setStatus('error');
      setFeedback('Please check the highlighted fields and try again.');
      return;
    }

    const remaining = getRemainingCooldownSeconds();
    if (remaining > 0) {
      setStatus('error');
      setFeedback(`Please wait ${remaining} seconds before sending another message.`);
      return;
    }

    if (!configured) {
      setStatus('error');
      setFeedback(
        'Email delivery is not connected yet. Add your EmailJS Service ID, Template ID, and Public Key to enable sending.'
      );
      return;
    }

    setStatus('sending');
    setFeedback('');

    try {
      await sendContactEmail(fields);
      markSentNow();
      setFields(INITIAL_FIELDS);
      setErrors({});
      setStatus('success');
      setFeedback('Thank you! Your message has been sent successfully.');
    } catch (err) {
      setStatus('error');
      setFeedback(
        err instanceof Error
          ? err.message
          : 'Could not send your message right now. Please try again shortly.'
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="p-6 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4"
      aria-label="Contact form"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900 font-display">Send a message</h2>
        <p className="text-xs text-slate-500 mt-1">
          Fill out the form below and your message goes directly to our inbox.
        </p>
      </div>

      {/* Off-screen honeypot input hidden from users and screen readers */}
      <div
        className="absolute left-[-9999px] top-auto w-px h-px overflow-hidden"
        aria-hidden="true"
      >
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-name" className={labelClass}>
            Your name *
          </label>
          <input
            id="contact-name"
            name="from_name"
            type="text"
            required
            maxLength={80}
            autoComplete="name"
            placeholder="Alex Morgan"
            value={fields.name}
            onChange={(e) => patch('name', e.target.value)}
            aria-invalid={Boolean(errors.name)}
            className={`${inputClass} ${errors.name ? 'border-red-400' : ''}`}
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="contact-email" className={labelClass}>
            Email address *
          </label>
          <input
            id="contact-email"
            name="from_email"
            type="email"
            required
            maxLength={120}
            autoComplete="email"
            placeholder="you@example.com"
            value={fields.email}
            onChange={(e) => patch('email', e.target.value)}
            aria-invalid={Boolean(errors.email)}
            className={`${inputClass} ${errors.email ? 'border-red-400' : ''}`}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className={labelClass}>
          Subject *
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          required
          maxLength={120}
          placeholder="Feature suggestion, bug report, or inquiry"
          value={fields.subject}
          onChange={(e) => patch('subject', e.target.value)}
          aria-invalid={Boolean(errors.subject)}
          className={`${inputClass} ${errors.subject ? 'border-red-400' : ''}`}
        />
        {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label htmlFor="contact-message" className="text-xs font-medium text-slate-600">
            Message *
          </label>
          <span className="text-[11px] font-mono text-slate-400 tabular-nums">
            {fields.message.length} / {MESSAGE_MAX_LENGTH}
          </span>
        </div>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          maxLength={MESSAGE_MAX_LENGTH}
          placeholder="How can we help?"
          value={fields.message}
          onChange={(e) => patch('message', e.target.value)}
          aria-invalid={Boolean(errors.message)}
          className={`${inputClass} resize-y ${errors.message ? 'border-red-400' : ''}`}
        />
        {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
      </div>

      {status === 'success' && (
        <div
          role="status"
          className="flex items-start gap-2 px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {status === 'error' && feedback && (
        <p
          role="alert"
          className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
        >
          {feedback}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-[11px] text-slate-500">
          Please avoid sending sensitive client invoices or bank numbers.
        </p>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C] disabled:opacity-60 transition-colors whitespace-nowrap"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          {status === 'sending' ? 'Sending...' : 'Send message'}
        </button>
      </div>
    </form>
  );
}
