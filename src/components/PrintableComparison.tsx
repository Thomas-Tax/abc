import React from 'react';
import type { Evaluation } from '@/pages/Index';

const MAX_SCORE = 255;
const CATEGORIES = [
  { key: 'A', label: 'Vị trí & Môi trường', icon: '📍', color: '#3b82f6', bg: '#eff6ff' },
  { key: 'B', label: 'Chất lượng Phòng',    icon: '🏠', color: '#10b981', bg: '#ecfdf5' },
  { key: 'C', label: 'Chi phí',              icon: '💰', color: '#f59e0b', bg: '#fffbeb' },
  { key: 'D', label: 'Tiện nghi & Quản lý', icon: '🔑', color: '#8b5cf6', bg: '#f5f3ff' },
];
const PALETTE = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];
const PAL_BG  = ['#dbeafe', '#d1fae5', '#ede9fe', '#fef3c7', '#fee2e2'];

const getRec = (pct: number) => {
  if (pct >= 80) return { label: 'Rất đáng thuê',    color: '#059669' };
  if (pct >= 65) return { label: 'Khá tốt',           color: '#2563eb' };
  if (pct >= 50) return { label: 'Cân nhắc',          color: '#d97706' };
  return              { label: 'Không khuyến nghị',   color: '#dc2626' };
};

interface PrintableComparisonProps {
  evaluations: Evaluation[];
}

export const PrintableComparison: React.FC<PrintableComparisonProps> = ({ evaluations }) => {
  const ranked = [...evaluations].sort((a, b) => b.totalScore - a.totalScore);
  const date   = new Date().toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric' });

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Be Vietnam Pro', sans-serif; background: #f1f5f9; color: #1e293b; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @page { size: A4 landscape; margin: 0; }
    .page { width: 297mm; min-height: 210mm; margin: 0 auto; background: #fff; padding: 10mm 12mm; }
    .page-portrait { width: 210mm; min-height: 297mm; margin: 0 auto; background: #fff; padding: 12mm 14mm; }
    .page-break { page-break-before: always; }
    .header-bar { height: 5px; background: linear-gradient(90deg, #2563eb, #7c3aed, #10b981); border-radius: 0 0 4px 4px; margin-bottom: 16px; }
    .header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 12px; border-bottom: 2px solid #e2e8f0; margin-bottom: 16px; }
    .title { font-size: 20px; font-weight: 800; color: #1e293b; }
    .subtitle { font-size: 11px; color: #64748b; margin-top: 3px; }
    .meta { text-align: right; font-size: 10px; color: #94a3b8; }

    /* Overview grid */
    .overview-grid { display: grid; gap: 10px; margin-bottom: 16px; }
    .prop-card { border-radius: 10px; border: 1.5px solid #e2e8f0; padding: 12px; position: relative; overflow: hidden; }
    .prop-card.winner { border-color: #fbbf24; background: #fffbeb; }
    .rank-badge { position: absolute; top: 8px; right: 8px; font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 10px; }
    .rank-1 { background: #fbbf24; color: #78350f; }
    .rank-2 { background: #d1d5db; color: #374151; }
    .rank-n { background: #fed7aa; color: #7c2d12; }
    .color-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; margin-right: 6px; }
    .prop-address { font-size: 12px; font-weight: 700; margin-bottom: 4px; }
    .prop-price { font-size: 10px; color: #64748b; margin-bottom: 8px; }
    .score-num { font-size: 22px; font-weight: 800; }
    .score-bar-bg { height: 7px; background: #e2e8f0; border-radius: 4px; overflow: hidden; margin: 4px 0; }
    .score-bar-fill { height: 100%; border-radius: 4px; }
    .pct-row { display: flex; justify-content: space-between; align-items: center; }
    .pct-text { font-size: 10px; font-weight: 700; }
    .rec-badge { font-size: 9px; font-weight: 700; padding: 2px 8px; border-radius: 20px; }
    .cat-score { display: flex; justify-content: space-around; margin-top: 8px; padding-top: 8px; border-top: 1px solid #e2e8f0; }
    .cat-item { text-align: center; }
    .cat-label { font-size: 8px; color: #94a3b8; font-weight: 700; }
    .cat-value { font-size: 11px; font-weight: 800; }

    /* Category breakdown table */
    .section-title { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 2px solid #e2e8f0; }
    .cat-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    .cat-table th { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; padding: 8px 10px; border-bottom: 2px solid #e2e8f0; background: #f8fafc; }
    .cat-table th.cat-name { text-align: left; width: 160px; }
    .cat-table td { padding: 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; text-align: center; }
    .cat-table td.cat-name-cell { text-align: left; font-weight: 600; font-size: 11px; }
    .bar-wrap { height: 16px; background: #e2e8f0; border-radius: 4px; overflow: hidden; min-width: 60px; }
    .bar-inner { height: 100%; border-radius: 4px; display: flex; align-items: center; justify-content: flex-end; padding-right: 4px; }
    .bar-val { font-size: 9px; font-weight: 800; color: #fff; }
    .best-cell { position: relative; }
    .best-mark { position: absolute; top: 2px; right: 2px; font-size: 9px; }

    /* Price efficiency */
    .eff-grid { display: grid; gap: 10px; margin-bottom: 16px; }
    .eff-card { background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 8px; padding: 10px; text-align: center; }
    .eff-value { font-size: 18px; font-weight: 800; }
    .eff-label { font-size: 9px; color: #64748b; font-weight: 600; margin-top: 2px; }
    .eff-addr { font-size: 9px; color: #94a3b8; margin-top: 3px; }

    .footer { text-align: center; color: #cbd5e1; font-size: 9px; margin-top: 16px; }
  `;

  const colCount = Math.min(evaluations.length, 5);
  const cols = `repeat(${colCount}, 1fr)`;

  return (
    <html lang="vi">
      <head>
        <meta charSet="utf-8" />
        <title>Báo cáo So sánh – {evaluations.length} căn trọ</title>
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>

        {/* ═══ PAGE 1: LANDSCAPE — Overview ═══ */}
        <div className="page">
          <div className="header-bar" />

          <div className="header">
            <div>
              <div className="title">🏠 Báo Cáo So Sánh Nhà Trọ</div>
              <div className="subtitle">So sánh {evaluations.length} căn · Được sắp xếp theo điểm từ cao đến thấp</div>
            </div>
            <div className="meta">
              <div>Ngày lập: {date}</div>
              <div>Thang điểm tối đa: {MAX_SCORE}</div>
            </div>
          </div>

          {/* Property cards */}
          <div className="overview-grid" style={{ gridTemplateColumns: cols }}>
            {ranked.map((ev, idx) => {
              const pct  = Math.round((ev.totalScore / MAX_SCORE) * 100);
              const rec  = getRec(pct);
              const col  = PALETTE[evaluations.indexOf(ev) % PALETTE.length];
              const bg   = PAL_BG[evaluations.indexOf(ev) % PAL_BG.length];
              const rank = idx + 1;
              return (
                <div key={ev.id} className={`prop-card ${rank === 1 ? 'winner' : ''}`} style={{ borderColor: rank === 1 ? '#fbbf24' : col }}>
                  {/* Rank */}
                  <span className={`rank-badge ${rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : 'rank-n'}`}>
                    {rank === 1 ? '🏆 #1' : `#${rank}`}
                  </span>

                  {/* Address */}
                  <div className="prop-address">
                    <span className="color-dot" style={{ backgroundColor: col }} />
                    {ev.info.address || '(Chưa đặt tên)'}
                  </div>
                  <div className="prop-price">
                    {ev.info.price ? `💵 ${Number(ev.info.price).toLocaleString('vi-VN')} ₫/tháng` : 'Chưa có giá'}
                    {ev.info.contact && ` · 📞 ${ev.info.contact}`}
                  </div>

                  {/* Score */}
                  <div className="score-num" style={{ color: col }}>{ev.totalScore}</div>
                  <div className="score-bar-bg">
                    <div className="score-bar-fill" style={{ width: `${pct}%`, backgroundColor: col }} />
                  </div>
                  <div className="pct-row">
                    <span className="rec-badge" style={{ background: bg, color: col }}>{rec.label}</span>
                    <span className="pct-text" style={{ color: col }}>{pct}%</span>
                  </div>

                  {/* Category mini */}
                  <div className="cat-score">
                    {CATEGORIES.map(cat => (
                      <div key={cat.key} className="cat-item">
                        <div className="cat-label">{cat.icon}</div>
                        <div className="cat-value" style={{ color: cat.color }}>
                          {(ev.categoryScores[cat.key] ?? 0).toFixed(1)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Price efficiency */}
          {evaluations.some(e => !!e.info.price) && (
            <>
              <div className="section-title">Hiệu quả chi phí (Điểm / Triệu đồng)</div>
              <div className="eff-grid" style={{ gridTemplateColumns: cols }}>
                {ranked.map((ev, idx) => {
                  const col   = PALETTE[evaluations.indexOf(ev) % PALETTE.length];
                  const bg    = PAL_BG[evaluations.indexOf(ev) % PAL_BG.length];
                  if (!ev.info.price) return <div key={ev.id} className="eff-card"><span style={{ color: '#94a3b8', fontSize: 12 }}>—</span></div>;
                  const priceM = Number(ev.info.price) / 1_000_000;
                  const ratio  = priceM > 0 ? (ev.totalScore / priceM).toFixed(1) : '—';
                  const isBest = idx === 0;
                  return (
                    <div key={ev.id} className="eff-card" style={{ background: bg, borderColor: col }}>
                      <div className="eff-value" style={{ color: col }}>{ratio} {isBest && '🥇'}</div>
                      <div className="eff-label">điểm/triệu ₫</div>
                      <div className="eff-addr">{ev.info.address || `Căn ${idx + 1}`}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="footer">Báo cáo được tạo bởi Công cụ So sánh &amp; Đánh giá Nhà trọ · {date}</div>
        </div>

        {/* ═══ PAGE 2: PORTRAIT — Category breakdown ═══ */}
        <div className="page-portrait page-break">
          <div className="header-bar" />
          <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 14 }}>
            Bảng so sánh chi tiết theo nhóm tiêu chí
          </div>

          <table className="cat-table">
            <thead>
              <tr>
                <th className="cat-name">Nhóm tiêu chí</th>
                {ranked.map((ev, idx) => (
                  <th key={ev.id} style={{ textAlign: 'center', color: PALETTE[evaluations.indexOf(ev) % PALETTE.length] }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: PALETTE[evaluations.indexOf(ev) % PALETTE.length], display: 'inline-block', flexShrink: 0 }} />
                      <span style={{ maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ev.info.address || `Căn ${idx + 1}`}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CATEGORIES.map(cat => {
                const scores   = ranked.map(e => e.categoryScores[cat.key] ?? 0);
                const maxScore = Math.max(...scores);
                return (
                  <tr key={cat.key}>
                    <td className="cat-name-cell" style={{ background: cat.bg }}>
                      <span>{cat.icon} {cat.label}</span>
                    </td>
                    {ranked.map((ev, ei) => {
                      const s      = ev.categoryScores[cat.key] ?? 0;
                      const col    = PALETTE[evaluations.indexOf(ev) % PALETTE.length];
                      const isBest = s === maxScore && maxScore > 0;
                      return (
                        <td key={ev.id} className="best-cell">
                          <div className="bar-wrap">
                            <div
                              className="bar-inner"
                              style={{ width: `${(s / 5) * 100}%`, backgroundColor: col, minWidth: s > 0 ? 24 : 0 }}
                            >
                              <span className="bar-val">{s.toFixed(1)}</span>
                            </div>
                          </div>
                          {isBest && <span className="best-mark">🥇</span>}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}

              {/* Total score row */}
              <tr style={{ background: '#eff6ff' }}>
                <td className="cat-name-cell" style={{ fontWeight: 800, color: '#1e40af', background: '#dbeafe' }}>
                  📊 Tổng điểm
                </td>
                {ranked.map((ev, ei) => {
                  const pct = Math.round((ev.totalScore / MAX_SCORE) * 100);
                  const col = PALETTE[evaluations.indexOf(ev) % PALETTE.length];
                  const isTop = ei === 0;
                  return (
                    <td key={ev.id} style={{ fontWeight: 800, fontSize: 14, color: col }}>
                      {ev.totalScore}
                      <span style={{ fontSize: 10, color: '#94a3b8', fontWeight: 500 }}>/{MAX_SCORE}</span>
                      <br />
                      <span style={{ fontSize: 10 }}>{pct}% {isTop ? '🏆' : ''}</span>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>

          {/* Notes summary */}
          <div className="section-title" style={{ marginTop: 20 }}>Ghi chú tổng hợp</div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(ranked.length, 3)}, 1fr)`, gap: 10 }}>
            {ranked.map((ev, idx) => {
              const col = PALETTE[evaluations.indexOf(ev) % PALETTE.length];
              return (
                <div key={ev.id} style={{ background: '#f8fafc', border: `1.5px solid #e2e8f0`, borderRadius: 8, padding: '10px 12px', borderTop: `3px solid ${col}` }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: col, marginBottom: 6 }}>
                    {ev.info.address || `Căn ${idx + 1}`}
                  </div>
                  {ev.notes.pros && (
                    <div style={{ marginBottom: 4 }}>
                      <div style={{ fontSize: 9, fontWeight: 700, color: '#059669', textTransform: 'uppercase' }}>✅ Ưu điểm</div>
                      <div style={{ fontSize: 10, color: '#374151', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{ev.notes.pros}</div>
                    </div>
                  )}
                  {ev.notes.cons && (
                    <div>
                      <div style={{ fontSize: 9, fontWeight: 700, color: '#dc2626', textTransform: 'uppercase' }}>❌ Nhược điểm</div>
                      <div style={{ fontSize: 10, color: '#374151', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{ev.notes.cons}</div>
                    </div>
                  )}
                  {!ev.notes.pros && !ev.notes.cons && (
                    <div style={{ fontSize: 10, color: '#94a3b8', fontStyle: 'italic' }}>Chưa có ghi chú.</div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="footer" style={{ marginTop: 24 }}>Báo cáo được tạo bởi Công cụ So sánh &amp; Đánh giá Nhà trọ · {date}</div>
        </div>

      </body>
    </html>
  );
};
