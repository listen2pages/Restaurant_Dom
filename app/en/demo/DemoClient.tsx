'use client';
import { getSettings } from '@/utils/global-settings';

import Link from "@/i18n/navigation";
import { useState } from 'react';
import { ArrowRight, Download, FileSpreadsheet, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { DemoFooter, SubscribeDialog, modules } from "@/localized/en/components/demo/DemoExperience";
import LiveLaunchCard from '@/components/live/LiveLaunchCard';
import type { UploadedFile } from '@/utils/uploads';

export default function DemoClient({ files }: { files: UploadedFile[] }) {
  const [feature, setFeature] = useState<string | null>(null);
  const [showContact, setShowContact] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <main className="demo-shell">
      <div className="demo-container">
        <h1 className="sr-only">{"Restaurant management software demo"}</h1>
        <section aria-label="Restaurant modules">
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
                  {" Open "}{module.name.toLowerCase()} <ArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
          <LiveLaunchCard mode="demo" />
        </section>

        <section className="demo-workspace" aria-label="Sample workspace">
          <div className="demo-card">
            <div className="workspace-file-head">
              <div>
                <p className="demo-eyebrow">{"Sample data"}</p>
                <h2 style={{ margin: '6px 0' }}>{"My files"}</h2>
              </div>
              <span className="workspace-file-count">{files.length} / 100</span>
            </div>
            <p className="demo-muted">
              {" Upload POS reports and generate restaurant analysis. CSV, XLSX, XLS or PDF · up to 100 files / 50 MB. "}</p>
            <div className="workspace-file-list">
              {files.length === 0 ? (
                <p className="demo-empty" style={{ marginTop: 12 }}>
                  {" No sample files available. "}</p>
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
                            new Date(file.uploaded_at).toLocaleDateString("en-GB", {
                              timeZone: getSettings().timeZone,
                            })
                          : ''}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="demo-icon-button"
                      aria-label={"Download " + file.name}
                      onClick={() => setFeature("Downloading your own files")}
                    >
                      <Download size={16} />
                    </button>
                    <button
                      type="button"
                      className="demo-icon-button"
                      aria-label={"Delete " + file.name}
                      onClick={() => setFeature("File management")}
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
                onClick={() => setFeature("Import your own files")}
              >
                <Plus size={17} /> {" Add file "}</button>
              <Link className="demo-button" href="/demo/panel">
                {" Open monthly analysis "}<ArrowRight size={18} />
              </Link>
            </div>
            <p className="demo-muted" style={{ marginTop: 12, fontSize: 11 }}>
              {" The demo does not upload files or save changes. Your reports stay on your device. "}</p>
          </div>

          <aside className="workspace-guide">
            <span className="demo-eyebrow">{"Your next step"}</span>
            <h2>{"From files to answers."}</h2>
            <ol>
              <li>
                {" Add your reports "}<small>{"One or several exports from your POS."}</small>
              </li>
              <li>
                {" Review the columns "}<small>{"Connect products, receipts and payments."}</small>
              </li>
              <li>
                {" Explore the results "}<small>{"Sales, trends and details in one place."}</small>
              </li>
            </ol>
            <Link href="/demo/panel" className="demo-button demo-button-secondary">
              {" Go to analytics "}<ArrowRight size={15} />
            </Link>

            <div className="workspace-demo-contact">
              <p className="demo-muted" style={{ fontSize: 11 }}>
                {" Questions about getting started? Explore the offer for your restaurant or contact sales. "}</p>
              <div className="demo-actions" style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="demo-button demo-button-secondary"
                  style={{ width: '100%', marginTop: 0 }}
                  onClick={() => setShowContact(v => !v)}
                  aria-expanded={showContact}
                >
                  <MessageCircle size={15} /> {" Contact sales "}</button>
                <Link className="demo-tour-link" href="/login">
                  {" Sign in / Create account "}<ArrowRight size={14} />
                </Link>
              </div>
              {showContact && (
                <div style={{ marginTop: 12 }}>
                  <label htmlFor="demo-contact" className="demo-muted" style={{ fontSize: 11 }}>
                    {" Message to the team (form preview) "}</label>
                  <textarea
                    id="demo-contact"
                    className="demo-input"
                    style={{ width: '100%', marginTop: 6 }}
                    rows={3}
                    placeholder="How can we help your business grow?"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                  />
                  <p className="demo-muted" style={{ fontSize: 11, marginTop: 6 }}>
                    {" This is a preview; the message will not be sent. Contact details are on the pricing page. "}</p>
                  <div className="demo-actions" style={{ marginTop: 10 }}>
                    <Link className="demo-button" style={{ marginTop: 0 }} href="/pricing">
                      {" Go to contact "}<ArrowRight size={14} />
                    </Link>
                    <button
                      type="button"
                      className="demo-button demo-button-quiet"
                      style={{ marginTop: 0 }}
                      onClick={() => setShowContact(false)}
                    >
                      {" Cancel "}</button>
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
