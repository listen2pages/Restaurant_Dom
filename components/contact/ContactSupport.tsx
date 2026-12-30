'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Headphones, Send, X } from 'lucide-react';
import { useLocale } from '@/i18n/navigation';
import { createClient } from '@/utils/supabase/client';

const COPY = {
  en: {
    modalTitle: 'Contact Support',
    modalSubtitle: 'Send us a message — a real person will reply within 24 hours.',
    nameLabel: 'Your name (optional)',
    namePlaceholder: 'Alex Morgan',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@restaurant.com',
    topicLabel: 'Topic',
    topics: [
      { value: 'support', label: 'General support' },
      { value: 'sales', label: 'Sales & onboarding' },
      { value: 'billing', label: 'Subscription & billing' },
      { value: 'technical', label: 'Technical issue' },
    ],
    messageLabel: 'How can we help?',
    messagePlaceholder: 'Tell us about your restaurant, question, or issue…',
    submit: 'Send message',
    sending: 'Sending…',
    sentTitle: 'Message sent!',
    sentBody: 'Thank you — your message has been saved and a real person will reply within 24 hours.',
    sendAnother: 'Send another message',
    close: 'Close',
    fallbackError: 'Could not send your message. Please try again.',
  },
  pl: {
    modalTitle: 'Kontakt ze wsparciem',
    modalSubtitle: 'Napisz do nas — prawdziwa osoba odpowie w ciągu 24 godzin.',
    nameLabel: 'Imię i nazwisko (opcjonalnie)',
    namePlaceholder: 'Anna Kowalska',
    emailLabel: 'Adres e-mail',
    emailPlaceholder: 'twoj@lokal.pl',
    topicLabel: 'Temat',
    topics: [
      { value: 'support', label: 'Wsparcie ogólne' },
      { value: 'sales', label: 'Sprzedaż i wdrożenie' },
      { value: 'billing', label: 'Subskrypcja i płatności' },
      { value: 'technical', label: 'Problem techniczny' },
    ],
    messageLabel: 'W czym możemy pomóc?',
    messagePlaceholder: 'Opisz krótko swój lokal, pytanie lub sprawę…',
    submit: 'Wyślij wiadomość',
    sending: 'Wysyłanie…',
    sentTitle: 'Wiadomość wysłana!',
    sentBody: 'Dziękujemy — Twoja wiadomość została zapisana, a prawdziwa osoba odpowie w ciągu 24 godzin.',
    sendAnother: 'Wyślij kolejną wiadomość',
    close: 'Zamknij',
    fallbackError: 'Nie udało się wysłać wiadomości. Spróbuj ponownie.',
  },
  ru: {
    modalTitle: 'Связаться с поддержкой',
    modalSubtitle: 'Напишите нам — живой специалист ответит в течение 24 часов.',
    nameLabel: 'Ваше имя (необязательно)',
    namePlaceholder: 'Алексей Смирнов',
    emailLabel: 'Электронная почта',
    emailPlaceholder: 'you@restaurant.com',
    topicLabel: 'Тема',
    topics: [
      { value: 'support', label: 'Общая поддержка' },
      { value: 'sales', label: 'Продажи и запуск' },
      { value: 'billing', label: 'Подписка и оплата' },
      { value: 'technical', label: 'Технический вопрос' },
    ],
    messageLabel: 'Чем мы можем помочь?',
    messagePlaceholder: 'Расскажите о вашем ресторане, вопросе или проблеме…',
    submit: 'Отправить сообщение',
    sending: 'Отправка…',
    sentTitle: 'Сообщение отправлено!',
    sentBody: 'Спасибо — ваш запрос сохранён, и живой специалист ответит в течение 24 часов.',
    sendAnother: 'Отправить ещё сообщение',
    close: 'Закрыть',
    fallbackError: 'Не удалось отправить сообщение. Попробуйте ещё раз.',
  },
} as const;

export type ContactTopic = 'support' | 'sales' | 'billing' | 'technical';

export function ContactSupportForm({
  source,
  defaultTopic = 'support',
  compact = false,
  onSuccess,
  onCancel,
}: {
  source: string;
  defaultTopic?: ContactTopic;
  compact?: boolean;
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const locale = useLocale();
  const t = COPY[locale] || COPY.en;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<ContactTopic>(defaultTopic);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return;
    }
    let active = true;
    const supabase = createClient();
    void supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active || !data?.user) return;
        if (data.user.email) {
          setEmail(prev => prev || data.user!.email || '');
        }
        const metaName =
          (data.user.user_metadata?.full_name as string | undefined) ||
          (data.user.user_metadata?.name as string | undefined);
        if (metaName) {
          setName(prev => prev || metaName);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const topicLabel = t.topics.find(item => item.value === topic)?.label || topic;
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: topicLabel,
          message: message.trim(),
          source,
          locale,
          website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || t.fallbackError);
      }
      setSent(true);
      setMessage('');
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.fallbackError);
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div
        role="status"
        style={{
          padding: compact ? '14px' : '18px',
          borderRadius: 12,
          border: '1px solid #b8d8bd',
          background: '#edf7ef',
          color: '#174e31',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
          <CheckCircle2 size={18} />
          <span>{t.sentTitle}</span>
        </div>
        <p style={{ margin: '6px 0 12px', fontSize: 12.5, lineHeight: 1.55, color: '#27553b' }}>
          {t.sentBody}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setSent(false)}
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              border: '1px solid #9cc7a4',
              background: '#ffffff',
              color: '#174e31',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {t.sendAnother}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              style={{
                padding: '7px 12px',
                borderRadius: 8,
                border: '1px solid #d5d0c3',
                background: 'transparent',
                color: '#524b40',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {t.close}
            </button>
          )}
        </div>
      </div>
    );
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: compact ? '8px 10px' : '9px 12px',
    borderRadius: 9,
    border: '1px solid #d8d3c5',
    background: '#ffffff',
    color: '#2e2720',
    fontSize: 13,
    outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
    fontSize: 11.5,
    fontWeight: 700,
    color: '#4e483e',
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: compact ? 9 : 12 }}>
      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={e => setWebsite(e.target.value)}
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: compact ? '1fr' : 'repeat(auto-fit, minmax(175px, 1fr))',
          gap: compact ? 8 : 10,
        }}
      >
        <label style={labelStyle}>
          {t.emailLabel} *
          <input
            type="email"
            required
            maxLength={254}
            placeholder={t.emailPlaceholder}
            value={email}
            onChange={e => setEmail(e.target.value)}
            style={inputStyle}
          />
        </label>

        {!compact && (
          <label style={labelStyle}>
            {t.nameLabel}
            <input
              type="text"
              maxLength={150}
              placeholder={t.namePlaceholder}
              value={name}
              onChange={e => setName(e.target.value)}
              style={inputStyle}
            />
          </label>
        )}
      </div>

      {!compact && (
        <label style={labelStyle}>
          {t.topicLabel}
          <select
            value={topic}
            onChange={e => setTopic(e.target.value as ContactTopic)}
            style={inputStyle}
          >
            {t.topics.map(item => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      )}

      <label style={labelStyle}>
        {t.messageLabel} *
        <textarea
          required
          minLength={5}
          maxLength={4000}
          rows={compact ? 3 : 4}
          placeholder={t.messagePlaceholder}
          value={message}
          onChange={e => setMessage(e.target.value)}
          style={{ ...inputStyle, resize: 'vertical', minHeight: compact ? 74 : 96 }}
        />
      </label>

      {error && (
        <p
          role="alert"
          style={{
            margin: 0,
            padding: '8px 10px',
            borderRadius: 8,
            background: '#fdecec',
            border: '1px solid #f4c2c2',
            color: '#9e2626',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {error}
        </p>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="submit"
          disabled={submitting}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            padding: compact ? '9px 14px' : '11px 18px',
            borderRadius: 9,
            border: '1px solid #19613e',
            background: '#19613e',
            color: '#ffffff',
            fontSize: 12.5,
            fontWeight: 750,
            cursor: submitting ? 'not-allowed' : 'pointer',
            opacity: submitting ? 0.7 : 1,
          }}
        >
          <Send size={14} />
          <span>{submitting ? t.sending : t.submit}</span>
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            style={{
              padding: compact ? '9px 12px' : '11px 14px',
              borderRadius: 9,
              border: '1px solid #d8d3c5',
              background: '#ffffff',
              color: '#5a5247',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {t.close}
          </button>
        )}
      </div>
    </form>
  );
}

export function ContactSupportModal({
  open,
  onClose,
  source,
  defaultTopic = 'support',
}: {
  open: boolean;
  onClose: () => void;
  source: string;
  defaultTopic?: ContactTopic;
}) {
  const locale = useLocale();
  const t = COPY[locale] || COPY.en;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-support-modal-title"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 250,
        background: 'rgba(18, 36, 25, 0.56)',
        backdropFilter: 'blur(4px)',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
      }}
    >
      <div
        style={{
          width: 'min(520px, 100%)',
          maxHeight: '92dvh',
          overflowY: 'auto',
          borderRadius: 18,
          border: '1px solid #dcd6c7',
          background: '#fffefa',
          padding: '22px 24px',
          boxShadow: '0 24px 70px rgba(15, 34, 24, 0.28)',
          color: '#322b22',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <span
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: '#e9f3eb',
                color: '#19613e',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Headphones size={18} />
            </span>
            <div>
              <h2 id="contact-support-modal-title" style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#243525' }}>
                {t.modalTitle}
              </h2>
              <p style={{ margin: '3px 0 0', fontSize: 12, color: '#6b655a' }}>{t.modalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: '1px solid #e1dcd0',
              background: '#f7f5ee',
              color: '#5a5348',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <ContactSupportForm source={source} defaultTopic={defaultTopic} onCancel={onClose} />
      </div>
    </div>
  );
}
