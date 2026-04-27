"use client";

import React, { useState, useMemo, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { RefreshCw, Save, FileText, Phone, HelpCircle } from 'lucide-react';
import RentalRadarChart from '@/components/RentalRadarChart';
import { MadeWithDyad } from '@/components/made-with-dyad';
import { useIsMobile } from '@/hooks/use-mobile';
import { FloatingResultBar } from '@/components/FloatingResultBar';
import { ComparisonList } from '@/components/ComparisonList';
import { PrintableReport } from '@/components/PrintableReport';
import { Handbook } from '@/components/Handbook';
import { showSuccess, showError } from '@/utils/toast';
import { analyzeAllRisks, analyzeFieldRisks } from '@/utils/riskAnalyzer';
import { RiskWarningPanel, InlineRiskBadge } from '@/components/RiskWarningPanel';
import { ComparisonPanel } from '@/components/ComparisonPanel';

const criteriaData = [
    { category: 'A', text: 'Thuận tiện di chuyển cho cả nhóm', hs: 3 },
    { category: 'A', text: 'An ninh khu vực', hs: 3 },
    { category: 'A', text: 'Môi trường sống (yên tĩnh, sạch sẽ)', hs: 2 },
    { category: 'A', text: 'Tiện ích xung quanh (chợ, siêu thị)', hs: 2 },
    { category: 'A', text: 'Tình trạng ngập nước', hs: 3 },
    { category: 'B', text: 'Diện tích & Bố cục phòng', hs: 3 },
    { category: 'B', text: 'Độ thông thoáng & Ánh sáng', hs: 2 },
    { category: 'B', text: 'Tình trạng tường, trần, sàn', hs: 3 },
    { category: 'B', text: 'Chất lượng nhà vệ sinh', hs: 3 },
    { category: 'B', text: 'Khu vực bếp', hs: 2 },
    { category: 'B', text: 'Nội thất có sẵn & tình trạng', hs: 2 },
    { category: 'C', text: 'Giá thuê phòng (so với ngân sách)', hs: 3 },
    { category: 'C', text: 'Giá điện, nước', hs: 3 },
    { category: 'C', text: 'Các chi phí khác (xe, internet)', hs: 3 },
    { category: 'C', text: 'Tiền cọc & Điều khoản hợp đồng', hs: 3 },
    { category: 'D', text: 'An ninh tòa nhà (khóa, camera)', hs: 3 },
    { category: 'D', text: 'Chỗ để xe (an toàn, đủ chỗ)', hs: 3 },
    { category: 'D', text: 'Giờ giấc tự do', hs: 3 },
    { category: 'D', text: 'Thái độ của chủ nhà', hs: 2 }
];

const categoryConfig: Record<string, { label: string; color: string; bg: string; icon: string }> = {
    A: { label: 'Vị trí & Môi trường', color: 'text-blue-700', bg: 'bg-blue-50', icon: '📍' },
    B: { label: 'Chất lượng Phòng', color: 'text-emerald-700', bg: 'bg-emerald-50', icon: '🏠' },
    C: { label: 'Chi phí', color: 'text-amber-700', bg: 'bg-amber-50', icon: '💰' },
    D: { label: 'Tiện nghi & Quản lý', color: 'text-purple-700', bg: 'bg-purple-50', icon: '🔑' },
};

const criteriaHints: Record<string, string> = {
    'Giá thuê phòng (so với ngân sách)': 'Hỏi chủ: Ngoài tiền phòng, tổng chi phí cố định tháng (xe, rác, internet...) là bao nhiêu?',
    'Giá điện, nước': 'Hỏi chủ: Giá điện bao nhiêu/kWh? Giá nước bao nhiêu/m³? Có phải giá nhà nước không?',
    'Tiền cọc & Điều khoản hợp đồng': 'Hỏi chủ: Cọc mấy tháng? Hoàn lại 100% không? Điều kiện hoàn cọc là gì?',
    'Các chi phí khác (xe, internet)': 'Lưu ý: Tổng hợp đầy đủ mọi khoản phí trước khi quyết định.',
    'An ninh tòa nhà (khóa, camera)': 'Hỏi chủ: Có camera an ninh không? Khu vực có hay xảy ra mất trộm không?',
    'Chỗ để xe (an toàn, đủ chỗ)': 'Hỏi chủ: Chỗ để xe có camera không? Tính phí riêng bao nhiêu?',
    'Giờ giấc tự do': 'Hỏi chủ: Có quy định giờ đóng/mở cửa không? Được dẫn bạn về qua đêm không?',
    'Thái độ của chủ nhà': 'Lưu ý: Khi có sự cố hỏng hóc, ai chịu trách nhiệm sửa và chi trả?',
    'An ninh khu vực': 'Mẹo: Hỏi người dân xung quanh về tình hình an ninh thực tế.',
    'Tình trạng ngập nước': 'Mẹo: Hỏi người dân hoặc xem bản đồ ngập lụt vào mùa mưa.',
    'Tình trạng tường, trần, sàn': 'Lưu ý: Chụp ảnh/quay video kỹ toàn bộ phòng trước khi ký hợp đồng.',
    'Chất lượng nhà vệ sinh': 'Kiểm tra: Xả nước bồn cầu và mở thử tất cả vòi để kiểm tra áp lực nước.',
};

const parseBullets = (text: string) =>
    text.split('\n').map(l => l.trim()).filter(Boolean);

const initialScores = criteriaData.reduce((acc, item) => {
    acc[item.text] = 3;
    return acc;
}, {} as { [key: string]: number });

export interface Evaluation {
  id: string;
  info: { address: string; contact: string; price: string };
  scores: { [key: string]: number };
  notes: { pros: string; cons: string; questions: string };
  totalScore: number;
  categoryScores: { [key: string]: number };
}

const Index = () => {
    const [info, setInfo] = useState({ address: '', contact: '', price: '' });
    const [scores, setScores] = useState(initialScores);
    const [notes, setNotes] = useState({ pros: '', cons: '', questions: '' });
    const [savedEvaluations, setSavedEvaluations] = useState<Evaluation[]>([]);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const isMobile = useIsMobile();

    useEffect(() => {
        try {
            const stored = localStorage.getItem('rentalEvaluations');
            if (stored) setSavedEvaluations(JSON.parse(stored));

            const storedIds = localStorage.getItem('selectedComparisonIds');
            if (storedIds) setSelectedIds(JSON.parse(storedIds));

            const draft = localStorage.getItem('rentalDraft');
            if (draft) {
                const { info: di, scores: ds, notes: dn } = JSON.parse(draft);
                if (di) setInfo(di);
                if (ds) setScores(ds);
                if (dn) setNotes(dn);
            }
        } catch (error) {
            console.error('Failed to restore state from localStorage', error);
        }
    }, []);

    // Auto-save draft
    useEffect(() => {
        const t = setTimeout(() => {
            localStorage.setItem('rentalDraft', JSON.stringify({ info, scores, notes }));
        }, 800);
        return () => clearTimeout(t);
    }, [info, scores, notes]);

    const handleInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => setInfo({ ...info, [e.target.name]: e.target.value });
    const handleScoreChange = (text: string, value: number[]) => setScores({ ...scores, [text]: value[0] });
    const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes({ ...notes, [e.target.name]: e.target.value });

    const handleReset = () => {
        setInfo({ address: '', contact: '', price: '' });
        setScores(initialScores);
        setNotes({ pros: '', cons: '', questions: '' });
        localStorage.removeItem('rentalDraft');
        showSuccess('Đã làm mới biểu mẫu.');
    };

    const { totalScore, categoryScores } = useMemo(() => {
        let total = 0;
        const catScores: { [key: string]: { total: number, count: number } } = { A: { total: 0, count: 0 }, B: { total: 0, count: 0 }, C: { total: 0, count: 0 }, D: { total: 0, count: 0 } };
        criteriaData.forEach(item => {
            const score = scores[item.text] || 0;
            total += score * item.hs;
            catScores[item.category].total += score;
            catScores[item.category].count += 1;
        });
        const avgCategoryScores = {
            A: catScores.A.count > 0 ? catScores.A.total / catScores.A.count : 0,
            B: catScores.B.count > 0 ? catScores.B.total / catScores.B.count : 0,
            C: catScores.C.count > 0 ? catScores.C.total / catScores.C.count : 0,
            D: catScores.D.count > 0 ? catScores.D.total / catScores.D.count : 0,
        };
        return { totalScore: total, categoryScores: avgCategoryScores };
    }, [scores]);

    const risks = useMemo(() => analyzeAllRisks(notes, scores), [notes, scores]);

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInfo({ ...info, price: e.target.value.replace(/\D/g, '') });
    };

    const handleSaveEvaluation = () => {
        if (!info.address) {
            showError("Vui lòng nhập địa chỉ trước khi lưu.");
            return;
        }
        const newEvaluation: Evaluation = { id: `${new Date().toISOString()}-${info.address}`, info, scores, notes, totalScore, categoryScores };
        const updatedEvaluations = [...savedEvaluations, newEvaluation];
        setSavedEvaluations(updatedEvaluations);
        localStorage.setItem('rentalEvaluations', JSON.stringify(updatedEvaluations));
        showSuccess(`Đã lưu đánh giá cho "${info.address}"`);
    };

    const handleDeleteEvaluation = (id: string) => {
        const updated = savedEvaluations.filter(e => e.id !== id);
        setSavedEvaluations(updated);
        localStorage.setItem('rentalEvaluations', JSON.stringify(updated));
        setSelectedIds(prev => {
            const next = prev.filter(sid => sid !== id);
            localStorage.setItem('selectedComparisonIds', JSON.stringify(next));
            return next;
        });
        showSuccess('Đã xóa đánh giá.');
    };

    const handleDeleteAll = () => {
        setSavedEvaluations([]);
        localStorage.removeItem('rentalEvaluations');
        setSelectedIds([]);
        localStorage.removeItem('selectedComparisonIds');
        showSuccess('Đã xóa tất cả đánh giá đã lưu.');
    };

    const handleSelectionChange = (id: string, isSelected: boolean) => {
        setSelectedIds(prev => {
            const next = isSelected ? [...prev, id] : prev.filter(sid => sid !== id);
            localStorage.setItem('selectedComparisonIds', JSON.stringify(next));
            return next;
        });
    };

    const chartDatasets = useMemo(() => {
        if (selectedIds.length > 0) {
            return savedEvaluations
                .filter(e => selectedIds.includes(e.id))
                .map(e => ({ label: e.info.address || 'Không tên', scores: e.categoryScores }));
        }
        return [{ label: 'Đánh giá Hiện tại', scores: categoryScores }];
    }, [selectedIds, savedEvaluations, categoryScores]);

    const selectedEvaluations = useMemo(
        () => savedEvaluations.filter(e => selectedIds.includes(e.id)),
        [savedEvaluations, selectedIds]
    );

    const handleDownloadPdf = () => {
        const currentEvaluation: Evaluation = {
            id: 'printable-report',
            info,
            scores,
            notes,
            totalScore,
            categoryScores,
        };

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            const printRoot = printWindow.document.createElement('div');
            printWindow.document.body.appendChild(printRoot);

            const root = ReactDOM.createRoot(printRoot);
            root.render(
                <React.StrictMode>
                    <PrintableReport evaluation={currentEvaluation} />
                </React.StrictMode>
            );

            setTimeout(() => {
                printWindow.print();
            }, 1000);
        } else {
            showError("Không thể mở cửa sổ mới. Vui lòng cho phép pop-up cho trang này.");
        }
    };

    const ResultsContent = () => (
        <div className="space-y-6">
            <div>
                <p className="text-center text-lg text-gray-600">Tổng điểm</p>
                <p key={totalScore} className="text-center text-6xl font-bold text-blue-600 tracking-tight animate-scale-up">{totalScore}</p>
            </div>
            <div className="h-80">
                <RentalRadarChart datasets={chartDatasets} />
            </div>
        </div>
    );

    const ActionButtons = () => (
        <>
            <Button onClick={handleSaveEvaluation} className="w-full transition-transform duration-200 hover:scale-105"><Save className="mr-2 h-4 w-4" /> Lưu vào Danh sách</Button>
            <div className="flex gap-2 w-full">
                <Button onClick={handleDownloadPdf} className="w-full transition-transform duration-200 hover:scale-105" variant="secondary"><FileText className="mr-2 h-4 w-4" /> Tải PDF</Button>
                <Button onClick={handleReset} className="w-full transition-transform duration-200 hover:scale-105" variant="outline"><RefreshCw className="mr-2 h-4 w-4" /> Làm mới</Button>
            </div>
        </>
    );

    return (
        <div className="container mx-auto p-4 md:p-8 bg-gray-50 min-h-screen transition-all duration-500 pb-24 lg:pb-8">
            <header className="text-center mb-8">
                <h1 className="text-4xl font-bold text-gray-800">Công cụ So sánh & Đánh giá Nhà trọ</h1>
                <p className="text-lg text-gray-600 mt-2">Phân tích và so sánh các lựa chọn một cách khách quan</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                        <CardHeader><CardTitle>1. Thông tin Cơ bản</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="address">Địa chỉ</Label>
                                <Input id="address" name="address" value={info.address} onChange={handleInfoChange} placeholder="VD: 123 Đường ABC..." />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contact">Liên hệ</Label>
                                <Input id="contact" name="contact" value={info.contact} onChange={handleInfoChange} placeholder="VD: 09xxxxxxxx (Anh Bảy)" />
                                {info.contact && (
                                    <a href={`tel:${info.contact.replace(/\D/g,'')}`} className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-medium mt-1 transition-colors">
                                        <Phone className="h-3.5 w-3.5" /> Gọi ngay
                                    </a>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="price">Giá thuê (VND)</Label>
                                <Input id="price" name="price" inputMode="numeric" value={info.price} onChange={handlePriceChange} placeholder="VD: 3500000" />
                                {info.price && (
                                    <p className="text-xs font-semibold text-blue-600 mt-1">{Number(info.price).toLocaleString('vi-VN')} ₫/tháng</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                        <CardHeader><CardTitle>2. Bảng Đánh giá Chi tiết</CardTitle></CardHeader>
                        <CardContent className="px-3 sm:px-6">
                            <TooltipProvider delayDuration={200}>
                                <Accordion type="multiple" defaultValue={['A','B','C','D']}>
                                    {(['A','B','C','D'] as const).map(cat => {
                                        const cfg = categoryConfig[cat];
                                        const catItems = criteriaData.filter(i => i.category === cat);
                                        const avg = (catItems.reduce((s, i) => s + scores[i.text], 0) / catItems.length).toFixed(1);
                                        return (
                                            <AccordionItem value={cat} key={cat} className="border rounded-lg mb-2 overflow-hidden">
                                                <AccordionTrigger className={`px-4 py-3 ${cfg.bg} hover:no-underline hover:opacity-90`}>
                                                    <div className="flex items-center gap-2">
                                                        <span>{cfg.icon}</span>
                                                        <span className={`font-bold text-sm ${cfg.color}`}>Nhóm {cat}: {cfg.label}</span>
                                                        <Badge variant="secondary" className="ml-2 text-xs">{avg}/5</Badge>
                                                    </div>
                                                </AccordionTrigger>
                                                <AccordionContent className="px-0 pb-0">
                                                    <div className="grid grid-cols-[1fr_56px_1fr_40px] text-xs font-semibold text-muted-foreground uppercase tracking-wide px-4 py-2 bg-muted/30 border-b">
                                                        <span>Tiêu chí</span>
                                                        <span className="text-center">Ưu tiên</span>
                                                        <span className="text-center px-2">Điểm (1–5)</span>
                                                        <span className="text-right">KQ</span>
                                                    </div>
                                                    {catItems.map(item => {
                                                        const result = scores[item.text] * item.hs;
                                                        const pct = result / (item.hs * 5);
                                                        const rc = pct >= 0.8 ? 'text-green-600' : pct >= 0.6 ? 'text-blue-600' : pct >= 0.4 ? 'text-amber-500' : 'text-red-500';
                                                        const hint = criteriaHints[item.text];
                                                        return (
                                                            <div key={item.text} className="grid grid-cols-[1fr_56px_1fr_40px] items-center px-4 py-2.5 border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                                                                <div className="flex items-center gap-1 text-sm font-medium pr-2">
                                                                    <span>{item.text}</span>
                                                                    {hint && (
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <button type="button" className="shrink-0 ml-1">
                                                                                    <HelpCircle className="h-3.5 w-3.5 text-muted-foreground hover:text-primary transition-colors" />
                                                                                </button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent side="right" className="max-w-xs text-xs">{hint}</TooltipContent>
                                                                        </Tooltip>
                                                                    )}
                                                                </div>
                                                                <div className="text-center text-sm">{'⭐'.repeat(item.hs)}</div>
                                                                <div className="flex items-center gap-2 px-2">
                                                                    <Slider value={[scores[item.text]]} min={1} max={5} step={1} onValueChange={v => handleScoreChange(item.text, v)} />
                                                                    <span className="font-bold text-sm w-4 shrink-0 text-center">{scores[item.text]}</span>
                                                                </div>
                                                                <div className={`text-right font-bold text-sm ${rc}`}>{result}</div>
                                                            </div>
                                                        );
                                                    })}
                                                </AccordionContent>
                                            </AccordionItem>
                                        );
                                    })}
                                </Accordion>
                            </TooltipProvider>
                        </CardContent>
                    </Card>

                     <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                        <CardHeader><CardTitle>4. Tổng kết & Ghi chú</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="pros" className="flex items-center gap-1.5 text-green-700 font-semibold">✅ Ưu điểm</Label>
                                <Textarea id="pros" name="pros" value={notes.pros} onChange={handleNotesChange} placeholder={"Mỗi dòng một ý:\nNhà thoáng, nhiều cửa sổ\nGần chợ, tiện đi chợ"} className="min-h-[90px] text-sm" />
                                {notes.pros && (
                                    <div className="rounded-md bg-green-50 border border-green-100 p-2 space-y-1">
                                        {parseBullets(notes.pros).map((b, i) => <p key={i} className="text-xs text-green-800 flex gap-1"><span>•</span><span>{b}</span></p>)}
                                    </div>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cons" className="flex items-center gap-1.5 text-red-700 font-semibold">❌ Nhược điểm</Label>
                                <Textarea id="cons" name="cons" value={notes.cons} onChange={handleNotesChange} placeholder={"Mỗi dòng một ý:\nHẻm nhỏ, khó để xe\nGiá điện cao"} className="min-h-[90px] text-sm" />
                                <InlineRiskBadge risks={analyzeFieldRisks(notes.cons)} />
                                {notes.cons && (
                                    <div className="rounded-md bg-red-50 border border-red-100 p-2 space-y-1">
                                        {parseBullets(notes.cons).map((b, i) => <p key={i} className="text-xs text-red-800 flex gap-1"><span>•</span><span>{b}</span></p>)}
                                    </div>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="questions" className="flex items-center gap-1.5 text-blue-700 font-semibold">❓ Câu hỏi cho chủ nhà</Label>
                                <Textarea id="questions" name="questions" value={notes.questions} onChange={handleNotesChange} placeholder={"Mỗi dòng một câu hỏi:\nCó thể sơn lại tường không?\nGiá điện có tăng không?"} className="min-h-[90px] text-sm" />
                                <InlineRiskBadge risks={analyzeFieldRisks(notes.questions)} />
                                {notes.questions && (
                                    <div className="rounded-md bg-blue-50 border border-blue-100 p-2 space-y-1">
                                        {parseBullets(notes.questions).map((b, i) => <p key={i} className="text-xs text-blue-800 flex gap-1"><span>→</span><span>{b}</span></p>)}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <RiskWarningPanel risks={risks} />

                    <Handbook />
                </div>

                <div className="hidden lg:block lg:col-span-1 space-y-8">
                    <Card id="results-section" className="shadow-lg hover:shadow-xl transition-shadow duration-300 sticky top-8">
                        <CardHeader><CardTitle>3. Kết quả & Phân tích</CardTitle></CardHeader>
                        <CardContent><ResultsContent /></CardContent>
                        <CardFooter className="flex flex-col gap-2">
                           <ActionButtons />
                        </CardFooter>
                    </Card>
                </div>
                
                <div className="lg:col-span-3 space-y-6">
                    <ComparisonList evaluations={savedEvaluations} selectedIds={selectedIds} onSelectionChange={handleSelectionChange} onDelete={handleDeleteEvaluation} onDeleteAll={handleDeleteAll} />
                    <ComparisonPanel evaluations={selectedEvaluations} />
                </div>
            </div>

            {isMobile && <FloatingResultBar totalScore={totalScore} resultsElement={<ResultsContent />} actionButtons={<ActionButtons />} />}
            <MadeWithDyad />
        </div>
    );
};

export default Index;