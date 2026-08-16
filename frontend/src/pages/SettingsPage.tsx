import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { 
  Sparkles, Shield, Clock, Bell, 
  Save, Check 
} from 'lucide-react';

export const SettingsPage = () => {
  const [saved, setSaved] = useState(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.80);
  const [maskPii, setMaskPii] = useState(true);
  const [autoTriage, setAutoTriage] = useState(true);
  const [slaP1Response, setSlaP1Response] = useState(15);
  const [slaP1Resolve, setSlaP1Resolve] = useState(240);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <Layout>
      <div className="space-y-8 p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Cài đặt Hệ thống & AI Engine
            </h2>
            <p className="text-muted-foreground mt-1 text-sm font-medium">Tùy chỉnh ngưỡng tự tin của AI, chính sách SLA và bảo mật PII.</p>
          </div>
          <button 
            onClick={handleSave}
            className="inline-flex items-center justify-center rounded-full text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 h-10 px-6 gap-2"
          >
            {saved ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
            {saved ? 'Đã lưu cấu hình!' : 'Lưu Thay Đổi'}
          </button>
        </div>

        {saved && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-2 animate-in fade-in">
            <Check className="w-5 h-5" /> Cấu hình hệ thống đã được cập nhật thành công vào cơ sở dữ liệu!
          </div>
        )}

        <div className="grid gap-6">
          {/* AI Engine Settings */}
          <div className="rounded-2xl border bg-card/50 backdrop-blur-xl p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b pb-4">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Cấu hình AI Copilot & Triage (Gemini 1.5)</h3>
                <p className="text-xs text-muted-foreground">Kiểm soát hành vi phân loại tự động và hỗ trợ trả lời khách hàng.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-background/50 border">
                <div>
                  <h4 className="text-sm font-bold">Tự động phân loại Ticket (Auto-Triage)</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Khi ticket mới gửi tới, AI sẽ tự động phân loại mức ưu tiên P1 - P4 và nhóm danh mục.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={autoTriage} onChange={(e) => setAutoTriage(e.target.checked)} className="sr-only peer" />
                  <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              <div className="space-y-2 p-4 rounded-xl bg-background/50 border">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold">Ngưỡng tự tin tối thiểu (AI Confidence Threshold)</h4>
                  <span className="text-sm font-black text-primary px-3 py-1 rounded-lg bg-primary/10">
                    {Math.round(confidenceThreshold * 100)}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Nếu điểm tự tin thấp hơn ngưỡng này, ticket sẽ được gắn cờ cho Agent duyệt thủ công (Human-in-the-loop).</p>
                <input 
                  type="range" 
                  min="0.5" 
                  max="0.95" 
                  step="0.05"
                  value={confidenceThreshold}
                  onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                  className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary mt-2"
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-background/50 border">
                <div>
                  <h4 className="text-sm font-bold flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                    <Shield className="w-4 h-4" /> Che giấu thông tin nhạy cảm (PII Masking)
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Tự động ẩn số điện thoại, email, thẻ tín dụng trước khi chuyển payload qua LLM.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={maskPii} onChange={(e) => setMaskPii(e.target.checked)} className="sr-only peer" />
                  <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>
            </div>
          </div>

          {/* SLA Policies Settings */}
          <div className="rounded-2xl border bg-card/50 backdrop-blur-xl p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b pb-4">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Chính sách SLA (Thời hạn cam kết dịch vụ)</h3>
                <p className="text-xs text-muted-foreground">Quy định thời gian phản hồi đầu tiên và thời gian giải quyết sự cố.</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 p-4 rounded-xl bg-background/50 border">
                <label className="text-sm font-bold">SLA Khẩn cấp (P1) - Phản hồi đầu (Phút)</label>
                <input 
                  type="number" 
                  value={slaP1Response}
                  onChange={(e) => setSlaP1Response(parseInt(e.target.value))}
                  className="w-full px-4 py-2.5 bg-background border rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="space-y-2 p-4 rounded-xl bg-background/50 border">
                <label className="text-sm font-bold">SLA Khẩn cấp (P1) - Giải quyết (Phút)</label>
                <input 
                  type="number" 
                  value={slaP1Resolve}
                  onChange={(e) => setSlaP1Resolve(parseInt(e.target.value))}
                  className="w-full px-4 py-2.5 bg-background border rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>
          </div>

          {/* System & Notifications */}
          <div className="rounded-2xl border bg-card/50 backdrop-blur-xl p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b pb-4">
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Bell className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Thông báo & Kết nối</h3>
                <p className="text-xs text-muted-foreground">Cấu hình thông báo khi có ticket trễ hạn hoặc vi phạm cam kết SLA.</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-background/50 border">
              <div>
                <h4 className="text-sm font-bold">Gửi thông báo vi phạm SLA qua Email</h4>
                <p className="text-xs text-muted-foreground mt-0.5">Bắn cảnh báo tới Support Agent và Team Lead khi ticket còn dưới 2 giờ xử lý.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} className="sr-only peer" />
                <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SettingsPage;
