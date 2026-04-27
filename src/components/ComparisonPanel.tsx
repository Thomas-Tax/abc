import { useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, Trophy, Medal, FileDown } from 'lucide-react';
import type { Evaluation } from '@/pages/Index';
import { PrintableComparison } from '@/components/PrintableComparison';

const MAX_SCORE = 255;

const CATEGORIES = [
  { key: 'A', label: 'Vị trí & Môi trường', icon: '📍' },
  { key: 'B', label: 'Chất lượng Phòng',     icon: '🏠' },
  { key: 'C', label: 'Chi phí',               icon: '💰' },
  { key: 'D', label: 'Tiện nghi & Quản lý',  icon: '🔑' },
];

const PALETTE = [
  { bar: '#3b82f6', light: '#dbeafe', text: 'text-blue-600',   border: 'border-blue-300',   bg: 'bg-blue-500'   },
  { bar: '#10b981', light: '#d1fae5', text: 'text-emerald-600', border: 'border-emerald-300', bg: 'bg-emerald-500' },
  { bar: '#8b5cf6', light: '#ede9fe', text: 'text-purple-600',  border: 'border-purple-300',  bg: 'bg-purple-500'  },
  { bar: '#f59e0b', light: '#fef3c7', text: 'text-amber-600',   border: 'border-amber-300',   bg: 'bg-amber-500'   },
  { bar: '#ef4444', light: '#fee2e2', text: 'text-red-600',     border: 'border-red-300',     bg: 'bg-red-500'     },
];

const getRec = (pct: number) => {
  if (pct >= 80) return { label: 'Rất đáng thuê', cls: 'bg-green-100 text-green-700' };
  if (pct >= 65) return { label: 'Khá tốt',        cls: 'bg-blue-100 text-blue-700'  };
  if (pct >= 50) return { label: 'Cân nhắc',        cls: 'bg-amber-100 text-amber-700' };
  return              { label: 'Không khuyến nghị', cls: 'bg-red-100 text-red-700'   };
};

interface ComparisonPanelProps {
  evaluations: Evaluation[];
}

export const ComparisonPanel = ({ evaluations }: ComparisonPanelProps) => {
  const ranked = useMemo(
    () => [...evaluations].sort((a, b) => b.totalScore - a.totalScore),
    [evaluations]
  );

  if (evaluations.length < 2) return null;

  const cols = Math.min(evaluations.length, 5);

  const handleDownloadPdf = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    const root = win.document.createElement('div');
    win.document.body.appendChild(root);
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <PrintableComparison evaluations={ranked} />
      </React.StrictMode>
    );
    setTimeout(() => win.print(), 1200);
  };

  return (
    <Card className="shadow-xl border-2 border-blue-200">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-blue-700">
          <TrendingUp className="h-5 w-5" />
          So sánh trực quan {evaluations.length} căn đã chọn
          <Button
            size="sm"
            variant="outline"
            className="ml-auto text-blue-700 border-blue-300 hover:bg-blue-50"
            onClick={handleDownloadPdf}
          >
            <FileDown className="h-4 w-4 mr-1.5" /> Xuất PDF So sánh
          </Button>
        </CardTitle>
        <p className="text-xs text-muted-foreground">Tick ô "Chọn" trong danh sách phía dưới để thêm/bớt căn so sánh</p>
      </CardHeader>

      <CardContent className="space-y-8">

        {/* ── 1. Overview cards ── */}
        <div
          className="grid gap-3 overflow-x-auto"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(140px, 1fr))` }}
        >
          {ranked.map((ev, idx) => {
            const pct  = Math.round((ev.totalScore / MAX_SCORE) * 100);
            const rec  = getRec(pct);
            const pal  = PALETTE[evaluations.indexOf(ev) % PALETTE.length];
            const rank = idx + 1;
            return (
              <div
                key={ev.id}
                className={`relative rounded-xl border-2 p-4 flex flex-col gap-2 ${
                  rank === 1
                    ? 'border-yellow-400 bg-yellow-50 shadow-lg'
                    : `${pal.border} bg-white`
                }`}
              >
                {/* Rank badge */}
                <div className="absolute -top-3 left-3">
                  {rank === 1 && <span className="inline-flex items-center gap-1 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full"><Trophy className="h-3 w-3" /> #1</span>}
                  {rank === 2 && <span className="inline-flex items-center gap-1 bg-gray-300 text-gray-700 text-xs font-bold px-2 py-0.5 rounded-full"><Medal className="h-3 w-3" /> #2</span>}
                  {rank >= 3 && <span className="inline-flex items-center gap-1 bg-amber-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">#{rank}</span>}
                </div>

                {/* Color dot */}
                <div className="flex items-center gap-2 mt-2">
                  <div className={`w-3 h-3 rounded-full shrink-0 ${pal.bg}`} />
                  <p className="font-bold text-sm leading-tight truncate">{ev.info.address || 'Chưa đặt tên'}</p>
                </div>

                {ev.info.price && (
                  <p className="text-xs text-muted-foreground">
                    💵 {Number(ev.info.price).toLocaleString('vi-VN')} ₫/tháng
                  </p>
                )}

                {/* Score bar */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Tổng điểm</span>
                    <span className={`font-bold ${pal.text}`}>{ev.totalScore}<span className="text-muted-foreground font-normal">/{MAX_SCORE}</span></span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: pal.bar }}
                    />
                  </div>
                  <div className="flex justify-between items-center mt-1.5">
                    <Badge className={`text-xs px-2 py-0 h-5 ${rec.cls}`}>{rec.label}</Badge>
                    <span className="text-xs font-bold text-muted-foreground">{pct}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── 2. Category breakdown ── */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
            Điểm trung bình theo nhóm tiêu chí
          </h4>
          <div className="space-y-4">
            {CATEGORIES.map(cat => {
              const scores   = evaluations.map(e => e.categoryScores[cat.key] ?? 0);
              const maxScore = Math.max(...scores);
              return (
                <div key={cat.key}>
                  <div className="flex items-center gap-1.5 mb-2">
                    <span>{cat.icon}</span>
                    <span className="text-sm font-semibold">{cat.label}</span>
                  </div>
                  <div
                    className="grid gap-2"
                    style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}
                  >
                    {evaluations.map((ev, ei) => {
                      const s   = ev.categoryScores[cat.key] ?? 0;
                      const pal = PALETTE[ei % PALETTE.length];
                      const isBest = s === maxScore && maxScore > 0;
                      return (
                        <div key={ev.id} className="flex flex-col gap-1">
                          {/* Bar */}
                          <div className="h-6 rounded-lg overflow-hidden" style={{ background: pal.light }}>
                            <div
                              className="h-full rounded-lg flex items-center justify-end pr-1.5 transition-all duration-700"
                              style={{ width: `${(s / 5) * 100}%`, backgroundColor: pal.bar, minWidth: s > 0 ? '28px' : '0' }}
                            >
                              <span className="text-white text-xs font-bold">{s.toFixed(1)}</span>
                            </div>
                          </div>
                          {/* Best label */}
                          {isBest && (
                            <span className="text-xs text-center font-medium" style={{ color: pal.bar }}>
                              🥇 Tốt nhất
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── 3. Price efficiency (score per million VND) ── */}
        {evaluations.some(e => !!e.info.price) && (
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
              Hiệu quả chi phí (Điểm / triệu ₫)
            </h4>
            <div
              className="grid gap-2"
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}
            >
              {evaluations.map((ev, ei) => {
                if (!ev.info.price) return <div key={ev.id} className="text-xs text-muted-foreground text-center">—</div>;
                const priceM = Number(ev.info.price) / 1_000_000;
                const ratio  = priceM > 0 ? (ev.totalScore / priceM).toFixed(1) : '—';
                const pal    = PALETTE[ei % PALETTE.length];
                return (
                  <div key={ev.id} className={`rounded-lg p-3 text-center`} style={{ background: pal.light }}>
                    <p className="text-lg font-bold" style={{ color: pal.bar }}>{ratio}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">điểm/triệu ₫</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── 4. Legend ── */}
        <div className="flex flex-wrap gap-3 pt-3 border-t">
          {evaluations.map((ev, ei) => {
            const pal = PALETTE[ei % PALETTE.length];
            return (
              <div key={ev.id} className="flex items-center gap-1.5 text-xs">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: pal.bar }} />
                <span className="text-muted-foreground max-w-[120px] truncate">
                  {ev.info.address || `Căn ${ei + 1}`}
                </span>
              </div>
            );
          })}
        </div>

      </CardContent>
    </Card>
  );
};
