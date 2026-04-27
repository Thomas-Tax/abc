import { AlertTriangle, XCircle, ChevronRight, ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { RiskItem } from '@/utils/riskAnalyzer';

interface RiskWarningPanelProps {
  risks: RiskItem[];
}

export const RiskWarningPanel = ({ risks }: RiskWarningPanelProps) => {
  if (risks.length === 0) return null;

  const dangers = risks.filter(r => r.level === 'danger');
  const warnings = risks.filter(r => r.level === 'warning');

  return (
    <Card className="border-2 border-red-300 shadow-lg animate-in fade-in duration-300"
      style={{ background: 'linear-gradient(135deg, #fff5f5 0%, #fffbeb 100%)' }}>
      <CardHeader className="pb-3">
        <CardTitle className="flex flex-wrap items-center gap-2 text-red-700">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>5. Cảnh báo rủi ro tự động</span>
          <div className="ml-auto flex gap-2 flex-wrap">
            {dangers.length > 0 && (
              <span className="text-xs bg-red-600 text-white px-2.5 py-0.5 rounded-full font-normal">
                🚨 {dangers.length} Nguy hiểm
              </span>
            )}
            {warnings.length > 0 && (
              <span className="text-xs bg-amber-500 text-white px-2.5 py-0.5 rounded-full font-normal">
                ⚠️ {warnings.length} Cảnh báo
              </span>
            )}
          </div>
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          Phân tích tự động dựa trên nội dung ghi chú và điểm đánh giá của bạn
        </p>
      </CardHeader>

      <CardContent className="space-y-3">
        {risks.map(risk => (
          <div
            key={risk.id}
            className={`rounded-lg border p-3 transition-all duration-200 ${
              risk.level === 'danger'
                ? 'bg-red-50 border-red-200 hover:border-red-400'
                : 'bg-amber-50 border-amber-200 hover:border-amber-400'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {risk.level === 'danger' ? (
                <XCircle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm ${risk.level === 'danger' ? 'text-red-700' : 'text-amber-700'}`}>
                  {risk.title}
                </p>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{risk.message}</p>
                <div className={`flex items-start gap-1 mt-2 text-xs font-medium rounded-md px-2 py-1.5 ${
                  risk.level === 'danger'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  <ChevronRight className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  <span className="leading-relaxed">{risk.action}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

/** Compact inline warning shown directly under a textarea */
export const InlineRiskBadge = ({ risks }: { risks: RiskItem[] }) => {
  if (risks.length === 0) return null;
  const topRisk = risks[0];
  return (
    <div className={`flex items-start gap-1.5 rounded-md px-2.5 py-1.5 text-xs mt-1 border ${
      topRisk.level === 'danger'
        ? 'bg-red-50 border-red-200 text-red-700'
        : 'bg-amber-50 border-amber-200 text-amber-700'
    }`}>
      {topRisk.level === 'danger'
        ? <XCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
        : <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />}
      <span><strong>{topRisk.title}:</strong> {topRisk.action}</span>
    </div>
  );
};
