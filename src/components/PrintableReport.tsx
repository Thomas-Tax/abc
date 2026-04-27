"use client";

import React from 'react';
import type { Evaluation } from '@/pages/Index';

const criteriaDataForReport = [
  { category: 'A', label: 'Vị trí & Môi trường', text: 'Thuận tiện di chuyển cho cả nhóm', hs: 3 },
  { category: 'A', label: 'Vị trí & Môi trường', text: 'An ninh khu vực', hs: 3 },
  { category: 'A', label: 'Vị trí & Môi trường', text: 'Môi trường sống (yên tĩnh, sạch sẽ)', hs: 2 },
  { category: 'A', label: 'Vị trí & Môi trường', text: 'Tiện ích xung quanh (chợ, siêu thị)', hs: 2 },
  { category: 'A', label: 'Vị trí & Môi trường', text: 'Tình trạng ngập nước', hs: 3 },
  { category: 'B', label: 'Chất lượng phòng', text: 'Diện tích & Bố cục phòng', hs: 3 },
  { category: 'B', label: 'Chất lượng phòng', text: 'Độ thông thoáng & Ánh sáng', hs: 2 },
  { category: 'B', label: 'Chất lượng phòng', text: 'Tình trạng tường, trần, sàn', hs: 3 },
  { category: 'B', label: 'Chất lượng phòng', text: 'Chất lượng nhà vệ sinh', hs: 3 },
  { category: 'B', label: 'Chất lượng phòng', text: 'Khu vực bếp', hs: 2 },
  { category: 'B', label: 'Chất lượng phòng', text: 'Nội thất có sẵn & tình trạng', hs: 2 },
  { category: 'C', label: 'Chi phí', text: 'Giá thuê phòng (so với ngân sách)', hs: 3 },
  { category: 'C', label: 'Chi phí', text: 'Giá điện, nước', hs: 3 },
  { category: 'C', label: 'Chi phí', text: 'Các chi phí khác (xe, internet)', hs: 3 },
  { category: 'C', label: 'Chi phí', text: 'Tiền cọc & Điều khoản hợp đồng', hs: 3 },
  { category: 'D', label: 'Tiện nghi & Quản lý', text: 'An ninh tòa nhà (khóa, camera)', hs: 3 },
  { category: 'D', label: 'Tiện nghi & Quản lý', text: 'Chỗ để xe (an toàn, đủ chỗ)', hs: 3 },
  { category: 'D', label: 'Tiện nghi & Quản lý', text: 'Giờ giấc tự do', hs: 3 },
  { category: 'D', label: 'Tiện nghi & Quản lý', text: 'Thái độ của chủ nhà', hs: 2 },
];

const CATEGORY_COLORS: Record<string, string> = {
  A: '#3b82f6',
  B: '#10b981',
  C: '#f59e0b',
  D: '#8b5cf6',
};

const CATEGORY_BG: Record<string, string> = {
  A: '#eff6ff',
  B: '#ecfdf5',
  C: '#fffbeb',
  D: '#f5f3ff',
};

export const PrintableReport: React.FC<{ evaluation: Evaluation }> = ({ evaluation }) => {
  const { info, scores, notes, totalScore } = evaluation;

  const maxPossibleScore = criteriaDataForReport.reduce((acc, curr) => acc + curr.hs * 5, 0);
  const percentage = Math.round((totalScore / maxPossibleScore) * 100);

  let recommendation = 'Không Khuyến Nghị';
  let recColor = '#ef4444';
  if (percentage >= 80) { recommendation = 'Rất Đáng Thuê'; recColor = '#059669'; }
  else if (percentage >= 65) { recommendation = 'Khá Tốt – Cân Nhắc'; recColor = '#2563eb'; }
  else if (percentage >= 50) { recommendation = 'Trung Bình – Cần Đàm Phán'; recColor = '#d97706'; }

  const strengths = criteriaDataForReport.filter(c => scores[c.text] >= 4).sort((a, b) => b.hs - a.hs).slice(0, 5);
  const weaknesses = criteriaDataForReport.filter(c => scores[c.text] <= 2).sort((a, b) => b.hs - a.hs).slice(0, 5);

  // Group by category
  const categories = ['A', 'B', 'C', 'D'];
  const grouped = categories.map(cat => ({
    cat,
    label: criteriaDataForReport.find(c => c.category === cat)!.label,
    items: criteriaDataForReport.filter(c => c.category === cat),
  }));

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Be Vietnam Pro', sans-serif; background: #f1f5f9; color: #1e293b; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @page { size: A4; margin: 0; }
    .page { width: 210mm; min-height: 297mm; margin: 0 auto; background: #fff; padding: 12mm 14mm; }
    .page-break { page-break-before: always; }
    .header-bar { height: 6px; background: linear-gradient(90deg, #2563eb, #7c3aed); border-radius: 0 0 4px 4px; margin-bottom: 20px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 16px; border-bottom: 2px solid #e2e8f0; margin-bottom: 20px; }
    .title { font-size: 22px; font-weight: 800; color: #1e293b; letter-spacing: -0.5px; }
    .subtitle { font-size: 13px; color: #64748b; margin-top: 4px; font-weight: 500; }
    .rec-badge { text-align: right; background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 10px 14px; }
    .rec-label { font-size: 9px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 4px; }
    .rec-value { font-size: 16px; font-weight: 800; }
    .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
    .stat-card { background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 10px 12px; }
    .stat-label { font-size: 8px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 4px; }
    .stat-value { font-size: 14px; font-weight: 800; color: #1e293b; }
    .stat-value.blue { color: #2563eb; }
    .stat-value.green { color: #059669; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; }
    .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; padding-bottom: 6px; border-bottom: 2px solid #e2e8f0; margin-bottom: 10px; display: flex; align-items: center; gap: 6px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .sw-item { display: flex; justify-content: space-between; align-items: center; padding: 5px 8px; border-radius: 6px; margin-bottom: 4px; font-size: 11px; }
    .sw-item.strength { background: #f0fdf4; }
    .sw-item.weakness { background: #fef2f2; }
    .sw-text { color: #374151; font-weight: 500; flex: 1; padding-right: 8px; }
    .sw-badge { font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 4px; white-space: nowrap; flex-shrink: 0; }
    .sw-badge.green { background: #dcfce7; color: #15803d; }
    .sw-badge.red { background: #fee2e2; color: #dc2626; }
    .empty-note { font-size: 11px; color: #94a3b8; font-style: italic; }
    .progress-bar { height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; margin-top: 6px; }
    .progress-fill { height: 100%; border-radius: 4px; }
    .category-block { margin-bottom: 14px; }
    .cat-header { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 8px 8px 0 0; }
    .cat-title { font-size: 11px; font-weight: 700; }
    .criteria-table { width: 100%; border-collapse: collapse; }
    .criteria-table th { background: #f8fafc; font-size: 9px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px; padding: 6px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; }
    .criteria-table th.center { text-align: center; }
    .criteria-table td { padding: 7px 10px; font-size: 11px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .criteria-table td.center { text-align: center; }
    .score-stars { display: flex; gap: 2px; justify-content: center; }
    .star { width: 10px; height: 10px; }
    .score-result { font-weight: 800; color: #2563eb; font-size: 13px; }
    .notes-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
    .note-box { background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; }
    .note-box.full { grid-column: span 2; }
    .note-title { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: #94a3b8; margin-bottom: 6px; }
    .note-content { font-size: 11px; color: #374151; line-height: 1.5; white-space: pre-wrap; }
    .footer { text-align: center; color: #cbd5e1; font-size: 9px; margin-top: 20px; }
    .page-label { font-size: 9px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 14px; }
  `;

  const starSvg = (filled: boolean) => (
    <svg viewBox="0 0 20 20" className="star" style={{ fill: filled ? '#f59e0b' : '#e2e8f0', width: 10, height: 10 }}>
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );

  return (
    <html lang="vi">
      <head>
        <meta charSet="utf-8" />
        <title>Báo cáo – {info.address}</title>
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>

        {/* ===== PAGE 1 ===== */}
        <div className="page">
          <div className="header-bar" />

          {/* Header */}
          <div className="header">
            <div>
              <div className="title">Báo Cáo Đánh Giá Nhà Trọ</div>
              <div className="subtitle">{info.address || 'Chưa có địa chỉ'}</div>
            </div>
            <div className="rec-badge">
              <div className="rec-label">Mức độ đề xuất</div>
              <div className="rec-value" style={{ color: recColor }}>{recommendation}</div>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-label">Giá thuê</div>
              <div className="stat-value">{info.price ? `${Number(info.price).toLocaleString('vi-VN')} đ` : '—'}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Liên hệ</div>
              <div className="stat-value" style={{ fontSize: 12 }}>{info.contact || '—'}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Tổng điểm</div>
              <div className="stat-value blue">{totalScore} <span style={{ fontSize: 10, color: '#94a3b8', fontWeight: 500 }}>/ {maxPossibleScore}</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Đạt</div>
              <div className="stat-value green">{percentage}%</div>
              <div className="progress-bar" style={{ marginTop: 6 }}>
                <div className="progress-fill" style={{ width: `${percentage}%`, background: recColor }} />
              </div>
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="two-col">
            <div>
              <div className="section-title">
                <div className="dot" style={{ background: '#10b981' }} />
                Ưu điểm nổi bật
              </div>
              {strengths.length > 0 ? strengths.map((s, i) => (
                <div key={i} className="sw-item strength">
                  <span className="sw-text">• {s.text}</span>
                  <span className="sw-badge green">{scores[s.text]}/5</span>
                </div>
              )) : <div className="empty-note">Không có điểm mạnh nổi bật.</div>}
            </div>
            <div>
              <div className="section-title">
                <div className="dot" style={{ background: '#ef4444' }} />
                Điểm cần lưu ý
              </div>
              {weaknesses.length > 0 ? weaknesses.map((w, i) => (
                <div key={i} className="sw-item weakness">
                  <span className="sw-text">• {w.text}</span>
                  <span className="sw-badge red">{scores[w.text]}/5</span>
                </div>
              )) : <div className="empty-note">Không có điểm yếu đáng kể.</div>}
            </div>
          </div>

          {/* Notes */}
          <div className="section-title">
            <div className="dot" style={{ background: '#8b5cf6' }} />
            Ghi chú & nhận xét
          </div>
          <div className="notes-grid">
            <div className="note-box">
              <div className="note-title">Ưu điểm</div>
              <div className="note-content">{notes.pros || 'Không có ghi chú.'}</div>
            </div>
            <div className="note-box">
              <div className="note-title">Nhược điểm</div>
              <div className="note-content">{notes.cons || 'Không có ghi chú.'}</div>
            </div>
            <div className="note-box full">
              <div className="note-title">Câu hỏi / Vấn đề cần hỏi chủ nhà</div>
              <div className="note-content">{notes.questions || 'Không có ghi chú.'}</div>
            </div>
          </div>

          <div className="footer">Báo cáo được tạo bởi Công cụ So sánh &amp; Đánh giá Nhà trọ</div>
        </div>

        {/* ===== PAGE 2 ===== */}
        <div className="page page-break">
          <div className="header-bar" />
          <div className="page-label">Bảng đánh giá chi tiết</div>

          {grouped.map(({ cat, label, items }) => {
            const color = CATEGORY_COLORS[cat];
            const bg = CATEGORY_BG[cat];
            return (
              <div className="category-block" key={cat}>
                <div className="cat-header" style={{ background: bg }}>
                  <div className="dot" style={{ background: color }} />
                  <span className="cat-title" style={{ color }}>Nhóm {cat}: {label}</span>
                </div>
                <table className="criteria-table">
                  <thead>
                    <tr>
                      <th style={{ width: '55%' }}>Tiêu chí</th>
                      <th className="center" style={{ width: '10%' }}>HSQT</th>
                      <th className="center" style={{ width: '20%' }}>Đánh giá</th>
                      <th className="center" style={{ width: '15%' }}>Kết quả</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, idx) => (
                      <tr key={item.text} style={{ background: idx % 2 === 0 ? '#fff' : '#f8fafc' }}>
                        <td style={{ fontWeight: item.hs === 3 ? 600 : 400 }}>{item.text}{item.hs === 3 && <span style={{ color: color, fontSize: 9, marginLeft: 4 }}>★</span>}</td>
                        <td className="center" style={{ color: '#64748b' }}>{item.hs}</td>
                        <td className="center">
                          <div className="score-stars">
                            {[1, 2, 3, 4, 5].map(star => starSvg(star <= scores[item.text]))}
                          </div>
                        </td>
                        <td className="center score-result">{scores[item.text] * item.hs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16, padding: '10px 14px', background: '#eff6ff', borderRadius: 8, border: '1.5px solid #bfdbfe' }}>
            <span style={{ fontSize: 13, color: '#1e40af', fontWeight: 700 }}>Tổng điểm: {totalScore} / {maxPossibleScore} &nbsp;({percentage}%)</span>
          </div>

          <div className="footer" style={{ marginTop: 24 }}>Báo cáo được tạo bởi Công cụ So sánh &amp; Đánh giá Nhà trọ</div>
        </div>

      </body>
    </html>
  );
};