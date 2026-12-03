'use client';
import { getSettings } from '@/utils/global-settings';

import Link from "@/i18n/navigation";
import { useState } from 'react';
import { ArrowRight, Download, FileSpreadsheet, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { DemoFooter, SubscribeDialog, modules } from "@/localized/ru/components/demo/DemoExperience";
import LiveLaunchCard from '@/components/live/LiveLaunchCard';
import type { UploadedFile } from '@/utils/uploads';

export default function DemoClient({ files }: { files: UploadedFile[] }) {
  const [feature, setFeature] = useState<string | null>(null);
  const [showContact, setShowContact] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <main className="demo-shell">
      <div className="demo-container">
        <h1 className="sr-only">{"Демо программы для управления рестораном"}</h1>
        <section aria-label="Модули ресторана">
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
                  {" Открыть "}{module.name.toLowerCase()} <ArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
          <LiveLaunchCard mode="demo" />
        </section>

        <section className="demo-workspace" aria-label="Пример рабочего пространства">
          <div className="demo-card">
            <div className="workspace-file-head">
              <div>
                <p className="demo-eyebrow">{"Пример данных"}</p>
                <h2 style={{ margin: '6px 0' }}>{"Мои файлы"}</h2>
              </div>
              <span className="workspace-file-count">{files.length} / 100</span>
            </div>
            <p className="demo-muted">
              {" Загрузите отчёты POS и создайте анализ ресторана. CSV, XLSX, XLS или PDF · до 100 файлов / 50 МБ. "}</p>
            <div className="workspace-file-list">
              {files.length === 0 ? (
                <p className="demo-empty" style={{ marginTop: 12 }}>
                  {" Нет примеров файлов. "}</p>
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
                            new Date(file.uploaded_at).toLocaleDateString("ru-RU", {
                              timeZone: getSettings().timeZone,
                            })
                          : ''}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="demo-icon-button"
                      aria-label={"Скачать " + file.name}
                      onClick={() => setFeature("Скачивание ваших файлов")}
                    >
                      <Download size={16} />
                    </button>
                    <button
                      type="button"
                      className="demo-icon-button"
                      aria-label={"Удалить " + file.name}
                      onClick={() => setFeature("Управление файлами")}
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
                onClick={() => setFeature("Импорт своих файлов")}
              >
                <Plus size={17} /> {" Добавить файл "}</button>
              <Link className="demo-button" href="/demo/panel">
                {" Открыть месячный анализ "}<ArrowRight size={18} />
              </Link>
            </div>
            <p className="demo-muted" style={{ marginTop: 12, fontSize: 11 }}>
              {" Демо не загружает файлы и не сохраняет изменения. Отчёты остаются на вашем устройстве. "}</p>
          </div>

          <aside className="workspace-guide">
            <span className="demo-eyebrow">{"Следующий шаг"}</span>
            <h2>{"От файлов к ответам."}</h2>
            <ol>
              <li>
                {" Добавьте отчёты "}<small>{"Один или несколько экспортов из вашей POS."}</small>
              </li>
              <li>
                {" Проверьте столбцы "}<small>{"Свяжите товары, чеки и платежи."}</small>
              </li>
              <li>
                {" Изучите результаты "}<small>{"Продажи, тренды и детали в одном месте."}</small>
              </li>
            </ol>
            <Link href="/demo/panel" className="demo-button demo-button-secondary">
              {" Перейти к аналитике "}<ArrowRight size={15} />
            </Link>

            <div className="workspace-demo-contact">
              <p className="demo-muted" style={{ fontSize: 11 }}>
                {" Есть вопросы о внедрении? Посмотрите предложение для ресторана или свяжитесь с отделом продаж. "}</p>
              <div className="demo-actions" style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="demo-button demo-button-secondary"
                  style={{ width: '100%', marginTop: 0 }}
                  onClick={() => setShowContact(v => !v)}
                  aria-expanded={showContact}
                >
                  <MessageCircle size={15} /> {" Связаться с отделом продаж "}</button>
                <Link className="demo-tour-link" href="/login">
                  {" Войти / Создать аккаунт "}<ArrowRight size={14} />
                </Link>
              </div>
              {showContact && (
                <div style={{ marginTop: 12 }}>
                  <label htmlFor="demo-contact" className="demo-muted" style={{ fontSize: 11 }}>
                    {" Сообщение команде (пример формы) "}</label>
                  <textarea
                    id="demo-contact"
                    className="demo-input"
                    style={{ width: '100%', marginTop: 6 }}
                    rows={3}
                    placeholder="Как помочь развитию вашего заведения?"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                  />
                  <p className="demo-muted" style={{ fontSize: 11, marginTop: 6 }}>
                    {" Это пример, сообщение не отправляется. Контакты доступны на странице тарифа. "}</p>
                  <div className="demo-actions" style={{ marginTop: 10 }}>
                    <Link className="demo-button" style={{ marginTop: 0 }} href="/pricing">
                      {" Перейти к контактам "}<ArrowRight size={14} />
                    </Link>
                    <button
                      type="button"
                      className="demo-button demo-button-quiet"
                      style={{ marginTop: 0 }}
                      onClick={() => setShowContact(false)}
                    >
                      {" Отмена "}</button>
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
