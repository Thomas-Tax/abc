"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, BarChart2 } from "lucide-react";
import type { Evaluation } from "@/pages/Index";

const MAX_SCORE = 255;

const PALETTE = [
  '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444',
];

const getRec = (pct: number) => {
  if (pct >= 80) return { label: 'Rất đáng thuê',    cls: 'bg-green-100 text-green-700' };
  if (pct >= 65) return { label: 'Khá tốt',           cls: 'bg-blue-100 text-blue-700'  };
  if (pct >= 50) return { label: 'Cân nhắc',          cls: 'bg-amber-100 text-amber-700' };
  return              { label: 'Không khuyến nghị',   cls: 'bg-red-100 text-red-700'    };
};

const CATS = ['A', 'B', 'C', 'D'];
const CAT_COLORS: Record<string, string> = { A: '#3b82f6', B: '#10b981', C: '#f59e0b', D: '#8b5cf6' };

interface ComparisonListProps {
  evaluations: Evaluation[];
  selectedIds: string[];
  onSelectionChange: (id: string, isSelected: boolean) => void;
  onDelete: (id: string) => void;
  onDeleteAll: () => void;
}

export const ComparisonList = ({
  evaluations,
  selectedIds,
  onSelectionChange,
  onDelete,
  onDeleteAll,
}: ComparisonListProps) => {
  if (evaluations.length === 0) return null;

  const sorted = [...evaluations].sort((a, b) => b.totalScore - a.totalScore);
  const topScore = sorted[0]?.totalScore ?? 0;

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="flex items-center gap-2">
          <BarChart2 className="h-5 w-5 text-blue-600" />
          Danh sách đã lưu
          <Badge variant="secondary" className="ml-1">{evaluations.length} căn</Badge>
        </CardTitle>
        <div className="flex items-center gap-2">
          {selectedIds.length >= 2 && (
            <Badge className="bg-blue-100 text-blue-700 text-xs">
              Đang so sánh {selectedIds.length} căn ↓
            </Badge>
          )}
          <Button variant="destructive" size="sm" onClick={onDeleteAll} className="hover:scale-105 transition-transform">
            <Trash2 className="mr-2 h-4 w-4" /> Xóa tất cả
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="w-10 px-4 py-3 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wide">So sánh</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wide">Địa chỉ</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden md:table-cell">Giá thuê</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground text-xs uppercase tracking-wide">Điểm</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden lg:table-cell">Nhóm A–D</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden md:table-cell">Xếp loại</th>
                <th className="w-10 px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((item, globalIdx) => {
                const pct        = Math.round((item.totalScore / MAX_SCORE) * 100);
                const rec        = getRec(pct);
                const isSelected = selectedIds.includes(item.id);
                const isTop      = item.totalScore === topScore && evaluations.length > 1;
                const palColor   = PALETTE[evaluations.indexOf(item) % PALETTE.length];
                const rank       = globalIdx + 1;

                return (
                  <tr
                    key={item.id}
                    className={`border-b last:border-b-0 transition-colors ${
                      isSelected ? 'bg-blue-50' : 'hover:bg-muted/20'
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(v) => onSelectionChange(item.id, !!v)}
                      />
                    </td>

                    {/* Address + rank */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: palColor }} />
                        <div>
                          <p className="font-semibold leading-tight">
                            {item.info.address || 'Chưa có địa chỉ'}
                            {isTop && <span className="ml-1 text-yellow-500 text-xs">🏆</span>}
                          </p>
                          {item.info.contact && (
                            <p className="text-xs text-muted-foreground">{item.info.contact}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Price */}
                    <td className="px-4 py-3 text-center hidden md:table-cell">
                      <span className="text-sm font-medium">
                        {item.info.price
                          ? `${Number(item.info.price).toLocaleString('vi-VN')} ₫`
                          : <span className="text-muted-foreground">—</span>}
                      </span>
                    </td>

                    {/* Score + bar */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-center gap-1 min-w-[80px]">
                        <span className="font-bold text-base" style={{ color: palColor }}>{item.totalScore}</span>
                        <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, backgroundColor: palColor }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{pct}%</span>
                      </div>
                    </td>

                    {/* Category dots */}
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex gap-2 justify-center">
                        {CATS.map(cat => {
                          const s = item.categoryScores[cat] ?? 0;
                          const fill = `${(s / 5) * 100}%`;
                          return (
                            <div key={cat} className="flex flex-col items-center gap-0.5">
                              <span className="text-xs text-muted-foreground">{cat}</span>
                              <div className="w-6 h-6 rounded-full bg-gray-100 overflow-hidden flex items-end">
                                <div
                                  className="w-full rounded-b-full transition-all duration-500"
                                  style={{ height: fill, backgroundColor: CAT_COLORS[cat] }}
                                />
                              </div>
                              <span className="text-xs font-semibold" style={{ color: CAT_COLORS[cat] }}>{s.toFixed(1)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </td>

                    {/* Recommendation */}
                    <td className="px-4 py-3 text-center hidden md:table-cell">
                      <Badge className={`text-xs ${rec.cls}`}>{rec.label}</Badge>
                    </td>

                    {/* Delete */}
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)} className="hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {selectedIds.length === 0 && evaluations.length >= 2 && (
          <p className="text-center text-xs text-muted-foreground py-3 border-t">
            ☝️ Tick ô "So sánh" trên 2 căn để xem bảng so sánh trực quan bên dưới
          </p>
        )}
      </CardContent>
    </Card>
  );
};