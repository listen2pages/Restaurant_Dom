'use client';

import { useMemo, useState } from 'react';
import { FolderOpen } from 'lucide-react';
import { useLocale } from '@/i18n/navigation';
import { useWorkspacePeriod } from '@/i18n/WorkspacePeriod';
import { monthLabel, validPeriod, type Month } from "@/localized/ru/utils/panel/types";
import { generateDemoLiveAnalytics } from '@/utils/live/demo-analytics';
import type { UploadedFile } from '@/utils/uploads';
import ImportFiles from '@/i18n/ImportFiles';
import LivePanelTabSwitch from '@/components/live/LivePanelTabSwitch';
import LiveOpsInsightsView from '@/components/live/LiveOpsInsightsView';
import MappingEditor from "@/app/ru/home/panel/MappingEditor";
import ReportView from "@/app/ru/home/panel/ReportView";
import { DemoFooter, SubscribeDialog } from "@/localized/ru/components/demo/DemoExperience";

export default function DemoPanelClient({
  months,
  existing,
  reportPeriods,
}: {
  months: Record<string, Month>;
  existing: UploadedFile[];
  reportPeriods: string[];
}) {
  const locale = useLocale();
  const { period, setPeriod } = useWorkspacePeriod();
  const [sourceTab, setSourceTab] = useState<'pos' | 'live'>('pos');
  const [showFiles, setShowFiles] = useState(false);
  const [feature, setFeature] = useState<string | null>(null);

  const month = months[period] || null;
  const mapping = month?.mapping || null;
  const report = month?.report_revision === month?.revision ? month?.report : null;

  const demoLiveAnalytics = useMemo(
    () => generateDemoLiveAnalytics(period, locale),
    [period, locale],
  );

  const navigate = (next: string) => {
    if (validPeriod(next)) {
      setShowFiles(false);
      setPeriod(next);
    }
  };

  const filesSection = (
    <div key="files-section" className="report-files-section">
      <ImportFiles
        files={month?.files || {}}
        mapping={mapping}
        existing={existing}
        disabled={false}
        onAdd={() => setFeature("Импорт ваших файлов POS")}
        onRemove={() => setFeature("Управление файлами POS")}
      />
      <div className="mt-5">
        {!mapping ? (
          <button
            type="button"
            className="demo-button"
            onClick={() => setFeature("Анализ данных POS")}
          >
            {" Анализировать файлы "}</button>
        ) : (
          <div>
            <button
              type="button"
              className="demo-button demo-button-secondary mb-3"
              onClick={() => setFeature("Автоматическое распознавание столбцов")}
            >
              {" Распознать столбцы заново "}</button>
            <MappingEditor
              value={mapping}
              onChange={() => setFeature("Редактирование сопоставления столбцов")}
              files={month?.files || {}}
              disabled={false}
            />
            <button
              type="button"
              className="demo-button mt-4"
              onClick={() => setFeature("Расчёт ежемесячного отчёта")}
            >
              {" Подтвердить сопоставление и рассчитать отчёт "}</button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <main className="demo-shell">
      <section className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-6">
        <h1 className="sr-only">{"Программа для управления рестораном"}</h1>

        <LivePanelTabSwitch activeTab={sourceTab} onChange={setSourceTab} mode="demo" />

        {sourceTab === 'live' && demoLiveAnalytics.report ? (
          <div key="demo-live-analytics">
            <LiveOpsInsightsView payload={demoLiveAnalytics} mode="demo" />
            <ReportView report={demoLiveAnalytics.report} />
          </div>
        ) : report ? (
          <div key="report-mode">
            <button
              type="button"
              className="report-files-toggle"
              onClick={() => setShowFiles(v => !v)}
            >
              <FolderOpen size={14} />
              <span>{showFiles ? "Скрыть файлы" : "Управление файлами"}</span>
            </button>
            {showFiles ? filesSection : null}
            <ReportView report={report} />
          </div>
        ) : (
          <div key="files-mode">
            {reportPeriods.length > 0 && (
              <div className="demo-stock-note mb-4 flex flex-wrap items-center justify-between gap-3">
                <span>
                  {" Для выбранного месяца нет сохранённого демо-отчёта. Откройте месяц с готовой аналитикой: "}</span>
                <div className="flex flex-wrap gap-2">
                  {reportPeriods.map(p => (
                    <button
                      key={p}
                      type="button"
                      className="demo-button demo-button-secondary"
                      onClick={() => navigate(p)}
                    >
                      {" Открыть "}{monthLabel(p)}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {filesSection}
          </div>
        )}

        <DemoFooter />
      </section>
      {feature && <SubscribeDialog feature={feature} onClose={() => setFeature(null)} />}
    </main>
  );
}
