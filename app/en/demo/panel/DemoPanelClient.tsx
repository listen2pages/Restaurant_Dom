'use client';

import { useMemo, useState } from 'react';
import { FolderOpen } from 'lucide-react';
import { useLocale } from '@/i18n/navigation';
import { useWorkspacePeriod } from '@/i18n/WorkspacePeriod';
import { monthLabel, validPeriod, type Month } from "@/localized/en/utils/panel/types";
import { generateDemoLiveAnalytics } from '@/utils/live/demo-analytics';
import type { UploadedFile } from '@/utils/uploads';
import ImportFiles from '@/i18n/ImportFiles';
import LivePanelTabSwitch from '@/components/live/LivePanelTabSwitch';
import LiveOpsInsightsView from '@/components/live/LiveOpsInsightsView';
import MappingEditor from "@/app/en/home/panel/MappingEditor";
import ReportView from "@/app/en/home/panel/ReportView";
import { DemoFooter, SubscribeDialog } from "@/localized/en/components/demo/DemoExperience";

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
        onAdd={() => setFeature("Importing your own POS files")}
        onRemove={() => setFeature("Managing POS files")}
      />
      <div className="mt-5">
        {!mapping ? (
          <button
            type="button"
            className="demo-button"
            onClick={() => setFeature("POS data analysis")}
          >
            {" Analyse files "}</button>
        ) : (
          <div>
            <button
              type="button"
              className="demo-button demo-button-secondary mb-3"
              onClick={() => setFeature("Automatic column detection")}
            >
              {" Detect columns again "}</button>
            <MappingEditor
              value={mapping}
              onChange={() => setFeature("Editing column mapping")}
              files={month?.files || {}}
              disabled={false}
            />
            <button
              type="button"
              className="demo-button mt-4"
              onClick={() => setFeature("Calculating monthly report")}
            >
              {" Confirm mapping and calculate report "}</button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <main className="demo-shell">
      <section className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-6">
        <h1 className="sr-only">{"Analytics: "}{monthLabel(period)}</h1>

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
              <span>{showFiles ? "Hide files" : "Manage files"}</span>
            </button>
            {showFiles ? filesSection : null}
            <ReportView report={report} />
          </div>
        ) : (
          <div key="files-mode">
            {reportPeriods.length > 0 && (
              <div className="demo-stock-note mb-4 flex flex-wrap items-center justify-between gap-3">
                <span>
                  {" No saved demo report for the selected month. Open a month with ready analytics: "}</span>
                <div className="flex flex-wrap gap-2">
                  {reportPeriods.map(p => (
                    <button
                      key={p}
                      type="button"
                      className="demo-button demo-button-secondary"
                      onClick={() => navigate(p)}
                    >
                      {" Open "}{monthLabel(p)}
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
