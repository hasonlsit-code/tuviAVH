import { useState } from 'react';
import { Loader2, MessageSquareText, Send, Sparkles, X } from 'lucide-react';
import type { FullReportData } from '../../lib/astrology/types';
import { buildFactSheet } from '../../lib/interpretation/fact-sheet';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  source?: 'ai' | 'rule';
}

interface AskDrawerProps {
  open: boolean;
  onClose: () => void;
  report: FullReportData;
  aiEnabled: boolean;
}

function buildLocalFallbackAnswer(report: FullReportData, question: string): string {
  const q = question.toLowerCase();
  const { chart, bazi, scores } = report;
  const yr = chart.viewYear;
  const yrPt = scores.yearCurve.find((p) => p.year === yr) || scores.yearCurve[0];
  const lnLoc = chart.luuNienPhiTinh.find((f) => f.type === 'Lộc');
  const lnKy = chart.luuNienPhiTinh.find((f) => f.type === 'Kỵ');
  const locP = lnLoc ? chart.palaces[lnLoc.toPalace].name : 'MỆNH';
  const kyP = lnKy ? chart.palaces[lnKy.toPalace].name : 'TẬT ÁCH';

  if (q.includes('tiền') || q.includes('tài') || q.includes('đầu tư') || q.includes('bất động sản') || q.includes('mua nhà')) {
    const tai = chart.palaces.find((p) => p.name === 'TÀI BẠCH')!;
    const dien = chart.palaces.find((p) => p.name === 'ĐIỀN TRẠCH')!;
    return `Theo lá số của ${chart.input.name}, cung **Tài Bạch** đạt ${scores.palaces[tai.index].score}/100 (${scores.palaces[tai.index].tier}) và **Điền Trạch** đạt ${scores.palaces[dien.index].score}/100 (${scores.palaces[dien.index].tier}).\n\n• Năm ${yr} (${yrPt.canChi}): Lưu Hóa Lộc nhập **${locP}**, Lưu Hóa Kỵ nhập **${kyP}**.\n• Lời khuyên: ${kyP === 'TÀI BẠCH' || kyP === 'ĐIỀN TRẠCH' ? 'Ưu tiên giữ tiền mặt an toàn, tránh đòn bẩy lớn trong năm nay.' : 'Có thể cân nhắc tích lũy dài hạn nếu pháp lý và dòng tiền minh bạch.'}\n\n*(Mẹo: Khi gắn API key Gemini/OpenAI vào biến môi trường, Thầy AI AVH sẽ luận sâu hơn theo đúng tình huống riêng của bạn.)*`;
  }
  if (q.includes('tình') || q.includes('yêu') || q.includes('cưới') || q.includes('vợ') || q.includes('chồng')) {
    const phu = chart.palaces.find((p) => p.name === 'PHU THÊ')!;
    return `Cung **Phu Thê** tại ${phu.chi} xếp mức **${scores.palaces[phu.index].tier}** (top ${scores.palaces[phu.index].percentile}%). Thân của bạn cư **${chart.thanPalaceName}**.\n\n• Năm ${yr} (${yrPt.canChi}): Lưu Hóa Lộc tại **${locP}**, Hóa Kỵ tại **${kyP}**.\n• Lời khuyên: Giao tiếp rõ ràng kỳ vọng dài hạn và tránh quyết định vội khi tâm trạng căng thẳng.\n\n*(Đang trả lời từ Bộ luật Cổ thư — thêm API key AI để kích hoạt đối thoại chuyên sâu.)*`;
  }
  if (q.includes('nghề') || q.includes('việc') || q.includes('kinh doanh') || q.includes('chuyển')) {
    return `Kết hợp cung **Quan Lộc** và Dụng Thần Bát Tự (**${bazi.dungThan.join(', ')}** / Hỷ Thần **${bazi.hyThan.join(', ')}**), nhóm ngành rất hợp với bạn gồm: ${bazi.favorableCareers.slice(0, 3).join('; ')}.\n\n• Năm ${yr} có điểm vận thế **${yrPt.score}/100 (${yrPt.label})**. ${yrPt.keyHighlight}.\n\n*(Đang trả lời từ Bộ luật Cổ thư — thêm API key AI để hỏi đáp sâu hơn.)*`;
  }

  return `Tổng quan lá số **${chart.input.name}** (${chart.yearCanChi}, ${chart.napAm}, ${chart.cucName}):\n• Ba cung sáng nhất: **${scores.topThree.map((p) => p.name).join(', ')}**.\n• Cung cần chú ý: **${scores.cautionPalace.name}**.\n• Năm ${yr} (${yrPt.canChi}): **${yrPt.score}/100 — ${yrPt.label}** (${yrPt.keyHighlight}).\n• Dụng Thần Bát Tự: hành **${bazi.dungThan.join(', ')}**.\n\n*(Gợi ý: Bạn có thể hỏi cụ thể về tài chính, bất động sản, tình duyên hoặc chọn nghề. Khi gắn API key AI, hệ thống sẽ phân tích chi tiết từng tình huống cho bạn.)*`;
}

export function AskDrawer({ open, onClose, report, aiEnabled }: AskDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Chào ${report.chart.input.name}, tôi là **Tử Vi AVH**. Mọi câu trả lời đều bám sát lá số thật của bạn (${report.chart.yearCanChi}, Mệnh ${report.chart.napAm}, Thân cư ${report.chart.thanPalaceName}). Bạn đang băn khoăn điều gì?`,
      source: aiEnabled ? 'ai' : 'rule',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const suggestions = [
    `Năm ${report.chart.viewYear} tôi có nên đổi việc hoặc khởi nghiệp?`,
    `Năm ${report.chart.viewYear} tài chính & đầu tư cần lưu ý gì?`,
    `Duyên tình cảm và thời điểm kết hôn của tôi ra sao?`,
    `Ngành nghề nào hợp nhất với Dụng Thần Bát Tự của tôi?`,
  ];

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    setInput('');
    const nextHistory: Message[] = [...messages, { role: 'user', content: q }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const factSheet = buildFactSheet(report);
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          factSheet,
          question: q,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = (await res.json()) as { aiEnabled?: boolean; answer?: string | null; error?: string };
      if (data.aiEnabled && data.answer) {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.answer!, source: 'ai' }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: buildLocalFallbackAnswer(report, q), source: 'rule' },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: buildLocalFallbackAnswer(report, q), source: 'rule' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[85] bg-[#1E1A18]/45 backdrop-blur-[2px] flex justify-end animate-fade-up"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md h-full bg-[#FDFBF6] border-l border-[#74624C]/25 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#74624C]/18 flex items-center justify-between bg-[#F7F2E7]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#E6F6F5] border border-[#188E8C]/35 flex items-center justify-center">
              <MessageSquareText className="w-4 h-4 text-[#188E8C]" />
            </div>
            <div>
              <h3 className="font-display text-lg italic font-semibold leading-tight text-[#221E1C]">
                Hỏi đáp trên lá số
              </h3>
              <p className="font-ui text-[10.5px] text-[#7B7065] flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#B68942]" />
                {aiEnabled ? 'Đang kết nối AI nâng cao' : 'Chế độ Bộ luật Cổ thư (chờ API key)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hỏi đáp"
            className="p-1.5 rounded-full hover:bg-[#EDE4D2] text-[#5C5249] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#188E8C] text-white font-ui rounded-br-sm'
                    : 'bg-[#F5EEE0] border border-[#74624C]/15 text-[#2C2520] font-body rounded-bl-sm'
                }`}
              >
                {m.content.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((seg, si) => {
                  if (seg.startsWith('**') && seg.endsWith('**')) {
                    return (
                      <strong key={si} className="font-semibold">
                        {seg.slice(2, -2)}
                      </strong>
                    );
                  }
                  if (seg.startsWith('*') && seg.endsWith('*') && seg.length > 2) {
                    return (
                      <em key={si} className="text-[12.5px] opacity-80 italic">
                        {seg.slice(1, -1)}
                      </em>
                    );
                  }
                  return <span key={si}>{seg}</span>;
                })}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-[#188E8C] font-ui text-xs px-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Đang đối chiếu lá số...
            </div>
          )}

          {messages.length <= 2 && (
            <div className="pt-2 space-y-1.5">
              <div className="font-ui text-[10px] uppercase tracking-wider text-[#8A7E72]">
                Câu hỏi gợi ý
              </div>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="block w-full text-left px-3 py-2 rounded-xl border border-[#188E8C]/25 bg-[#E6F6F5]/45 hover:bg-[#E6F6F5] font-ui text-[12px] text-[#106463] transition-colors cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="p-3 border-t border-[#74624C]/18 bg-[#F7F2E7] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi về lá số của bạn..."
            className="flex-1 px-3.5 py-2.5 rounded-full bg-[#FDFBF6] border border-[#74624C]/25 font-ui text-[13px] text-[#221E1C] focus:outline-none focus:border-[#188E8C]"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label="Gửi câu hỏi"
            className="p-2.5 rounded-full bg-[#188E8C] text-white hover:bg-[#106463] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
