export type RiskLevel = 'danger' | 'warning';

export interface RiskItem {
  id: string;
  level: RiskLevel;
  title: string;
  message: string;
  action: string;
}

interface Pattern {
  id: string;
  level: RiskLevel;
  regex: RegExp;
  title: string;
  message: string;
  action: string;
}

const PATTERNS: Pattern[] = [
  {
    id: 'no-contract',
    level: 'danger',
    regex: /không\s+hợp\s+đồng|hợp\s+đồng\s+miệng|giấy\s+tay|chưa\s+có\s+giấy\s+tờ|không\s+có\s+hợp\s+đồng/i,
    title: 'Không có hợp đồng văn bản',
    message: 'Nguy hiểm: Mọi thỏa thuận miệng đều vô giá trị về mặt pháp lý khi xung đột xảy ra. Bạn có thể mất cọc bất cứ lúc nào mà không có căn cứ để khiếu nại.',
    action: 'Yêu cầu hợp đồng văn bản đầy đủ, ký tên cả hai bên và giữ một bản sao trước khi đặt cọc bất kỳ khoản nào.',
  },
  {
    id: 'no-repair',
    level: 'warning',
    regex: /khách\s+tự\s+sửa|tự\s+chịu|không\s+sửa\s+chữa|bàn\s+giao\s+y\s+nguyên|tự\s+lo\s+sửa|chịu\s+tiền\s+sửa/i,
    title: 'Chủ nhà trốn tránh bảo trì',
    message: 'Chủ nhà có dấu hiệu đùn đẩy trách nhiệm bảo trì. Bạn có nguy cơ phải tự bỏ tiền túi để sửa chữa những hao mòn tự nhiên không phải do mình gây ra.',
    action: 'Bổ sung điều khoản vào hợp đồng: chủ nhà chịu trách nhiệm sửa chữa hư hỏng tự nhiên (điện, nước, tường, trần, sàn). Chụp ảnh toàn bộ phòng trước khi nhận.',
  },
  {
    id: 'privacy-violation',
    level: 'danger',
    regex: /chủ\s+giữ\s+chìa\s+khóa|không\s+(?:được\s+)?khóa\s+trái|kiểm\s+tra\s+đột\s+xuất|phạt\s+tiền|chủ\s+vào\s+phòng|không\s+được\s+khóa/i,
    title: 'Xâm phạm ranh giới cá nhân',
    message: 'Cảnh báo: Các quy định này tước đoạt sự tự chủ và quyền riêng tư của bạn trong không gian sống. Đây là môi trường kiểm soát, không phải nơi trú ẩn an toàn.',
    action: 'Thương lượng loại bỏ các điều khoản vi phạm quyền riêng tư khỏi hợp đồng. Nếu chủ nhà không đồng ý, hãy nghiêm túc tìm kiếm lựa chọn khác.',
  },
];

const extractNums = (text: string): number[] =>
  (text.match(/\b\d[\d.]*\b/g) ?? []).map(n => parseFloat(n.replace(/\./g, ''))).filter(n => !isNaN(n));

export const analyzeAllRisks = (
  notes: { pros: string; cons: string; questions: string },
  scores: Record<string, number>
): RiskItem[] => {
  const risks: RiskItem[] = [];
  const seen = new Set<string>();
  const allText = `${notes.pros} ${notes.cons} ${notes.questions}`;
  const lower = allText.toLowerCase();

  // Keyword pattern matching
  for (const p of PATTERNS) {
    if (p.regex.test(lower) && !seen.has(p.id)) {
      seen.add(p.id);
      risks.push({ id: p.id, level: p.level, title: p.title, message: p.message, action: p.action });
    }
  }

  // High deposit detection (e.g. "cọc 3 tháng", "3 tháng tiền cọc")
  const depositMatch = lower.match(/cọc\s+(\d+)\s+tháng|(\d+)\s+tháng\s+(?:tiền\s+)?cọc/);
  if (depositMatch && !seen.has('high-deposit')) {
    const months = parseInt(depositMatch[1] ?? depositMatch[2]);
    if (months >= 2) {
      seen.add('high-deposit');
      risks.push({
        id: 'high-deposit',
        level: months >= 3 ? 'danger' : 'warning',
        title: `Tiền cọc cao (${months} tháng)`,
        message: `Cọc ${months} tháng tạo rủi ro chôn vốn lớn và rất dễ xảy ra tranh chấp giam cọc khi chuyển đi. Chủ nhà nắm quyền kiểm soát số tiền lớn của bạn.`,
        action: 'Yêu cầu giảm cọc xuống 1 tháng hoặc bổ sung điều khoản hoàn cọc rõ ràng, có kèm thời hạn hoàn trả cụ thể vào hợp đồng.',
      });
    }
  }

  // High utility price detection
  const nums = extractNums(allText);
  const hasHighElectric = nums.some(n => n > 3800 && n < 15000);
  const hasHighWater = nums.some(n => n > 25000 && n < 150000);
  if ((hasHighElectric || hasHighWater) && !seen.has('high-utility')) {
    seen.add('high-utility');
    risks.push({
      id: 'high-utility',
      level: 'warning',
      title: 'Giá điện/nước cao bất thường',
      message: `Phát hiện mức giá điện hoặc nước vượt tiêu chuẩn (điện >3.800đ/kWh, nước >25.000đ/m³). Chi phí ngầm này âm thầm bào mòn tài chính mỗi tháng.`,
      action: 'Yêu cầu xem hóa đơn điện/nước thực tế 3 tháng gần nhất. Thương lượng về mức giá hoặc áp dụng đúng giá nhà nước.',
    });
  }

  // Score-based risks — only flag score = 1 on critical criteria
  const criticalScoreChecks: Array<{ key: string; id: string; title: string; action: string }> = [
    {
      key: 'Tiền cọc & Điều khoản hợp đồng',
      id: 'score-contract',
      title: 'Điều khoản hợp đồng/cọc đánh giá rất thấp (1/5)',
      action: 'Đây là tín hiệu nghiêm trọng. Đàm phán lại toàn bộ điều khoản tài chính trước khi quyết định.',
    },
    {
      key: 'An ninh khu vực',
      id: 'score-area-security',
      title: 'An ninh khu vực đánh giá rất thấp (1/5)',
      action: 'An toàn tính mạng và tài sản là ưu tiên tuyệt đối. Cân nhắc nghiêm túc các phương án khác.',
    },
    {
      key: 'An ninh tòa nhà (khóa, camera)',
      id: 'score-building-security',
      title: 'An ninh tòa nhà đánh giá rất thấp (1/5)',
      action: 'Yêu cầu lắp thêm khóa, camera hoặc tìm kiếm tòa nhà khác an toàn hơn.',
    },
  ];

  for (const check of criticalScoreChecks) {
    if (scores[check.key] === 1 && !seen.has(check.id)) {
      seen.add(check.id);
      risks.push({
        id: check.id,
        level: 'danger',
        title: check.title,
        message: 'Điểm đánh giá ở mức tối thiểu cho tiêu chí có trọng số cao. Rủi ro thực tế cao hơn nhiều so với vẻ bề ngoài.',
        action: check.action,
      });
    }
  }

  return risks;
};

/** Lightweight per-field scan for inline warnings in the textarea */
export const analyzeFieldRisks = (text: string): RiskItem[] => {
  if (!text.trim()) return [];
  const lower = text.toLowerCase();
  const risks: RiskItem[] = [];
  const seen = new Set<string>();

  for (const p of PATTERNS) {
    if (p.regex.test(lower) && !seen.has(p.id)) {
      seen.add(p.id);
      risks.push({ id: p.id, level: p.level, title: p.title, message: p.message, action: p.action });
    }
  }

  const nums = extractNums(text);
  if (nums.some(n => n > 3800 && n < 15000) && !seen.has('high-utility')) {
    seen.add('high-utility');
    risks.push({
      id: 'high-utility',
      level: 'warning',
      title: 'Giá điện/nước cao bất thường',
      message: 'Phát hiện số tiền có thể là giá điện/nước vượt mức tiêu chuẩn.',
      action: 'Yêu cầu xem hóa đơn thực tế và thương lượng giá nhà nước.',
    });
  }

  return risks;
};
