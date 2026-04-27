"use client";

import { useState, useEffect } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

const questions: Record<string, string[]> = {
  "Về Chi Phí": [
    "Ngoài tiền phòng, tổng các chi phí cố định hàng tháng (xe, rác, internet...) là bao nhiêu?",
    "Giá điện chính xác là bao nhiêu/kWh? Giá nước là bao nhiêu/m³? Có phải giá nhà nước không?",
    "Tiền cọc là mấy tháng và có được hoàn lại 100% khi hết hợp đồng không? Điều kiện để được hoàn cọc là gì?",
    "Khi nào thì đến hạn đóng tiền nhà hàng tháng?",
  ],
  "Về Hợp Đồng & Quy Định": [
    "Hợp đồng thuê tối thiểu là bao lâu?",
    "Nếu muốn chuyển đi trước hạn, chính sách về cọc và báo trước như thế nào?",
    "Có cho phép nuôi thú cưng không? Có quy định gì đặc biệt không?",
    "Có quy định về giờ giấc đóng/mở cửa không?",
    "Có được phép dẫn bạn bè về chơi hoặc ở lại qua đêm không?",
  ],
  "Về Cơ sở vật chất & An ninh": [
    "Chỗ để xe có camera an ninh không? Có bị tính phí riêng không?",
    "Khu vực này có thường xuyên bị mất điện/nước không?",
    "Khi có sự cố hỏng hóc (điện, nước, nội thất), ai sẽ là người chịu trách nhiệm sửa chữa và chi trả?",
  ],
};

const warnings = [
  "Không bao giờ đặt cọc khi chưa đọc và đồng ý với các điều khoản trong hợp đồng thuê nhà.",
  "Đọc thật kỹ các điều khoản về chấm dứt hợp đồng trước hạn và các quy định phạt.",
  "Kiểm tra áp lực nước bằng cách mở thử tất cả các vòi nước. Xả nước bồn cầu để xem khả năng thoát nước.",
  "Chụp ảnh, quay phim lại tình trạng hiện tại của căn phòng, đặc biệt là các vết nứt, hỏng hóc có sẵn, để làm bằng chứng khi nhận và trả phòng.",
  "Hỏi người dân xung quanh về tình hình an ninh, ngập nước của khu vực để có thông tin khách quan.",
  "Thận trọng với các tin đăng cho thuê giá quá rẻ so với mặt bằng chung, hình ảnh quá lung linh không thực tế.",
];

const STORAGE_KEY = "handbookChecked";

export const Handbook = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setChecked(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  const toggle = (key: string) => {
    const updated = { ...checked, [key]: !checked[key] };
    setChecked(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <CardTitle>Cẩm Nang Hữu Ích Khi Đi Xem Trọ</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-left hover:no-underline">
              <span className="text-lg">✔️ Câu hỏi quan trọng cần hỏi chủ nhà</span>
            </AccordionTrigger>
            <AccordionContent className="pt-4">
              <div className="space-y-6">
                {Object.entries(questions).map(([group, list]) => (
                  <div key={group}>
                    <h3 className="font-semibold mb-3 text-md text-primary">{group}</h3>
                    <div className="space-y-3">
                      {list.map((question, index) => {
                        const key = `${group}-${index}`;
                        const isDone = !!checked[key];
                        return (
                          <div key={key} className="flex items-start space-x-3">
                            <Checkbox
                              id={key}
                              checked={isDone}
                              onCheckedChange={() => toggle(key)}
                              className="mt-1"
                            />
                            <label
                              htmlFor={key}
                              className={`text-sm font-medium leading-relaxed cursor-pointer transition-all duration-200 ${
                                isDone ? "line-through text-muted-foreground opacity-60" : ""
                              }`}
                            >
                              {question}
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger className="text-left hover:no-underline">
              <span className="text-lg">⚠️ Những lưu ý vàng (Cảnh báo rủi ro)</span>
            </AccordionTrigger>
            <AccordionContent className="pt-4">
              <div className="space-y-3">
                {warnings.map((warning, index) => (
                  <Alert key={index} className="bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-200 [&>svg]:text-amber-500 dark:[&>svg]:text-amber-300">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="font-medium">{warning}</AlertDescription>
                  </Alert>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
};