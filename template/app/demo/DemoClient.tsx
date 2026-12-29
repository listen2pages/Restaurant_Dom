'use client';
import { getSettings } from '@/utils/global-settings';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Download, FileSpreadsheet, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { DemoFooter, SubscribeDialog, modules } from '@/components/demo/DemoExperience';
import LiveLaunchCard from '@/components/live/LiveLaunchCard';
import type { UploadedFile } from '@/utils/uploads';

export default function DemoClient({ files }: { files: UploadedFile[] }) {
  const [feature, setFeature] = useState<string | null>(null);
  const [showContact, setShowContact] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <main className="demo-shell">
      <div className="demo-container">
        <h1 className="sr-only">Oprogramowanie do zarządzania restauracją w Polsce</h1>
        <section aria-label="Moduły restauracji">
          <div className="demo-modules">
            {modules.map((module, index) => (
              <Link
                id={`demo-${module.key}`}
                key={module.key}
                href={module.href}
                className="demo-module-card"
              >
                <div className="demo-module-top">
                  <span className={'demo-feature-icon ' + module.color}>
                    <module.icon size={25} />
                  </span>
                  <span className="demo-module-number">0{index + 1} / 04</span>
                </div>
                <h3>{module.name}</h3>
                <p>{module.description}</p>
                <span className="demo-module-open">
                  Otwórz {module.name.toLowerCase()} <ArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
          <LiveLaunchCard mode="demo" />
        </section>

        <section className="demo-workspace" aria-label="Przykładowa przestrzeń robocza">
          <div className="demo-card">
            <div className="workspace-file-head">
              <div>
                <p className="demo-eyebrow">Dane przykładowe</p>
                <h2 style={{ margin: '6px 0' }}>Moje pliki</h2>
              </div>
              <span className="workspace-file-count">{files.length} / 100</span>
            </div>
            <p className="demo-muted">
              Prześlij raporty POS i wygeneruj analizę swojej restauracji. CSV, XLSX, XLS lub PDF · do 100 plików / 50 MB.
            </p>
            <div className="workspace-file-list">
              {files.length === 0 ? (
                <p className="demo-empty" style={{ marginTop: 12 }}>
                  Brak przykładowych plików.
                </p>
              ) : (
                files.map(file => (
                  <div className="demo-file" key={file.path}>
                    <FileSpreadsheet size={22} color="#46794a" />
                    <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                      <strong>{file.name}</strong>
                      <small>
                        {(file.size / 1024).toFixed(1)} KB
                        {file.uploaded_at
                          ? ' · ' +
                            new Date(file.uploaded_at).toLocaleDateString('pl-PL', {
                              timeZone: getSettings().timeZone,
                            })
                          : ''}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="demo-icon-button"
                      aria-label={'Pobierz ' + file.name}
                      onClick={() => setFeature('Pobieranie własnych plików')}
                    >
                      <Download size={16} />
                    </button>
                    <button
                      type="button"
                      className="demo-icon-button"
                      aria-label={'Usuń ' + file.name}
                      onClick={() => setFeature('Zarządzanie plikami')}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="demo-actions">
              <button
                type="button"
                className="demo-button demo-button-secondary"
                onClick={() => setFeature('Import własnych plików')}
              >
                <Plus size={17} /> Dodaj plik
              </button>
              <Link className="demo-button" href="/demo/panel">
                Otwórz analizę miesięczną <ArrowRight size={18} />
              </Link>
            </div>
            <p className="demo-muted" style={{ marginTop: 12, fontSize: 11 }}>
              Demo nie przesyła plików i nie zapisuje zmian. Twoje raporty pozostają na Twoim urządzeniu.
            </p>
          </div>

          <aside className="workspace-guide">
            <span className="demo-eyebrow">Następny krok</span>
            <h2>Od pliku do odpowiedzi.</h2>
            <ol>
              <li>
                Dodaj raporty
                <small>Jeden lub kilka eksportów z Twojego POS.</small>
              </li>
              <li>
                Sprawdź kolumny
                <small>Połącz produkty, paragony i płatności.</small>
              </li>
              <li>
                Poznaj wyniki
                <small>Sprzedaż, trendy i szczegóły w jednym miejscu.</small>
              </li>
            </ol>
            <Link href="/demo/panel" className="demo-button demo-button-secondary">
              Przejdź do analizy <ArrowRight size={15} />
            </Link>

            <div className="workspace-demo-contact">
              <p className="demo-muted" style={{ fontSize: 11 }}>
                Masz pytania o wdrożenie? Poznaj ofertę dla swojej restauracji lub skontaktuj się ze sprzedażą.
              </p>
              <div className="demo-actions" style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="demo-button demo-button-secondary"
                  style={{ width: '100%', marginTop: 0 }}
                  onClick={() => setShowContact(v => !v)}
                  aria-expanded={showContact}
                >
                  <MessageCircle size={15} /> Skontaktuj się ze sprzedażą
                </button>
                <Link className="demo-tour-link" href="/login">
                  Zaloguj się / Załóż konto <ArrowRight size={14} />
                </Link>
              </div>
              {showContact && (
                <div style={{ marginTop: 12 }}>
                  <label htmlFor="demo-contact" className="demo-muted" style={{ fontSize: 11 }}>
                    Wiadomość do zespołu (podgląd formularza)
                  </label>
                  <textarea
                    id="demo-contact"
                    className="demo-input"
                    style={{ width: '100%', marginTop: 6 }}
                    rows={3}
                    placeholder="Jak możemy pomóc w rozwoju Twojego lokalu?"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                  />
                  <p className="demo-muted" style={{ fontSize: 11, marginTop: 6 }}>
                    To podgląd — wiadomość nie zostanie wysłana. Kontakt jest dostępny na stronie oferty.
                  </p>
                  <div className="demo-actions" style={{ marginTop: 10 }}>
                    <Link className="demo-button" style={{ marginTop: 0 }} href="/pricing">
                      Przejdź do kontaktu <ArrowRight size={14} />
                    </Link>
                    <button
                      type="button"
                      className="demo-button demo-button-quiet"
                      style={{ marginTop: 0 }}
                      onClick={() => setShowContact(false)}
                    >
                      Anuluj
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </section>

        <DemoFooter />
      </div>
      {feature && <SubscribeDialog feature={feature} onClose={() => setFeature(null)} />}
    </main>
  );
}
