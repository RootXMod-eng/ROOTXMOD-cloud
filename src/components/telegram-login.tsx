'use client';
import Script from 'next/script';
import { useEffect, useState } from 'react';
declare global { interface Window { onTelegramAuth?: (user: Record<string, string | number>) => void } }
export function TelegramLogin() {
  const [error, setError] = useState('');
  useEffect(() => {
    window.onTelegramAuth = async (user) => {
      const form = new FormData();
      Object.entries(user).forEach(([key, value]) => form.append(key, String(value)));
      const response = await fetch('/api/auth/telegram', { method: 'POST', body: form });
      if (response.redirected) window.location.assign(response.url);
      else { const body = await response.json(); setError(body.error ?? 'Login failed.'); }
    };
    return () => { delete window.onTelegramAuth; };
  }, []);
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
  if (!bot) return <p className="login-note">Telegram login button will appear after the bot username is configured.</p>;
  return <div className="telegram-wrap"><Script src="https://telegram.org/js/telegram-widget.js?22" strategy="afterInteractive" data-telegram-login={bot} data-size="large" data-radius="12" data-userpic="false" data-request-access="write" data-onauth="onTelegramAuth(user)" /><noscript>Enable JavaScript to sign in with Telegram.</noscript>{error && <p role="alert" className="form-error">{error}</p>}</div>;
}
