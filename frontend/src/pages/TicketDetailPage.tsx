import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { ticketApi } from '../services/ticketApi';
import { ArrowLeft, Sparkles, MessageSquare, Clock, Send, Bot, Check, Info, MoreVertical, Tag, User } from 'lucide-react';

export const TicketDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [replyText, setReplyText] = useState('');
  
  const { data: ticket, isLoading } = useQuery({
    queryKey: ['ticket', id],
    queryFn: () => ticketApi.getTicket(id!),
    enabled: !!id
  });

  const suggestMutation = useMutation({
    mutationFn: () => ticketApi.suggestReply(id!, ticket?.description || ''),
    onSuccess: (data) => setReplyText(data.suggested_reply)
  });

  const summarizeMutation = useMutation({
    mutationFn: () => ticketApi.summarizeHistory(id!, ['Lịch sử bình luận mẫu']),
  });

  const classifyMutation = useMutation({
    mutationFn: () => ticketApi.classifyTicket(id!, ticket?.description || ''),
  });

  if (isLoading) {
    return <Layout><div className="flex justify-center p-12 h-full items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-4 border-indigo-600"></div></div></Layout>;
  }

  if (!ticket) {
    return <Layout><div className="p-8 text-center text-muted-foreground">Không tìm thấy ticket</div></Layout>;
  }

  return (
    <Layout>
      <div className="flex flex-col h-full bg-muted/10 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-[1400px] mx-auto w-full">
        {/* Header - Glassmorphism */}
        <div className="bg-background/80 backdrop-blur-xl border-b px-8 py-5 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-5">
            <Link to="/tickets" className="p-2 hover:bg-muted/80 rounded-full transition-colors text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black tracking-tight">{ticket.ticket_code}</h2>
                <span className="bg-amber-500/10 text-amber-600 px-3 py-1 rounded-full text-xs font-bold border border-amber-500/20 backdrop-blur-sm shadow-sm">
                  {ticket.status}
                </span>
                {ticket.priority && (
                  <span className="bg-rose-500/10 text-rose-600 px-3 py-1 rounded-full text-xs font-bold border border-rose-500/20 backdrop-blur-sm shadow-sm flex items-center gap-1">
                    {ticket.priority}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-muted-foreground mt-1">{ticket.title}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => classifyMutation.mutate()}
              disabled={classifyMutation.isPending}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/20 text-indigo-700 dark:text-indigo-300 hover:from-purple-500/20 hover:to-indigo-500/20 rounded-lg text-sm font-bold transition-all shadow-sm hover:shadow-md"
            >
              <Sparkles className={`w-4 h-4 ${classifyMutation.isPending ? 'animate-spin' : ''}`} /> 
              {classifyMutation.isPending ? 'AI đang phân tích...' : 'AI Phân loại nhanh'}
            </button>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:from-emerald-600 hover:to-emerald-700 rounded-lg text-sm font-bold transition-all shadow-md hover:shadow-lg">
              <Check className="w-4 h-4" /> Đóng Ticket
            </button>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors border shadow-sm">
              <MoreVertical className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto p-8 space-y-8">
            
            {/* AI Result Area (If classified) */}
            {classifyMutation.isSuccess && classifyMutation.data && (
              <div className="p-5 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-500/10 to-purple-500/5 backdrop-blur-md flex items-start gap-4 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="p-3 bg-indigo-500/20 rounded-xl text-indigo-600 dark:text-indigo-400 mt-1 shadow-inner"><Bot className="w-6 h-6" /></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-indigo-900 dark:text-indigo-100 flex items-center gap-2 text-lg">
                      AI Đã phân loại xong
                      <span className="text-xs bg-indigo-500 text-white px-2 py-0.5 rounded-full font-bold shadow-sm">{(classifyMutation.data.confidence_score * 100).toFixed(0)}% tự tin</span>
                    </h4>
                  </div>
                  <p className="text-sm mt-2 font-medium text-indigo-800/80 dark:text-indigo-200/80">Hệ thống đề xuất tự động gán vào danh mục <span className="font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 px-1.5 rounded">"{classifyMutation.data.category}"</span> với mức độ ưu tiên <span className="font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-1.5 rounded">{classifyMutation.data.priority}</span>.</p>
                  <div className="flex gap-3 mt-4">
                    <button className="text-sm font-bold bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg">Xác nhận áp dụng</button>
                    <button className="text-sm font-bold bg-background/50 border border-border px-4 py-2 rounded-lg hover:bg-muted transition-colors shadow-sm">Bỏ qua</button>
                  </div>
                </div>
              </div>
            )}

            {/* Original Ticket Post */}
            <div className="bg-card/80 backdrop-blur-xl rounded-2xl p-7 border shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500"></div>
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/50 dark:to-indigo-800/50 border border-indigo-200 dark:border-indigo-700 flex items-center justify-center font-black text-xl text-indigo-700 dark:text-indigo-300 shadow-inner">
                    {ticket.requester_id ? ticket.requester_id[0].toUpperCase() : 'U'}
                  </div>
                  <div>
                    <div className="font-bold text-lg text-foreground flex items-center gap-2">
                      {ticket.requester_id || 'Unknown User'}
                      <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-medium text-muted-foreground border">Customer</span>
                    </div>
                    <div className="text-xs font-medium text-muted-foreground flex items-center gap-2 mt-1">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(ticket.created_at || Date.now()).toLocaleString('vi-VN')}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><Tag className="w-3 h-3" /> {ticket.category_id || 'Chưa phân loại'}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-sm md:text-base whitespace-pre-wrap leading-relaxed text-foreground/90 bg-muted/30 p-5 rounded-xl border border-muted/50">
                {ticket.description || 'Không có mô tả chi tiết.'}
              </div>
            </div>

            {/* AI Summary Area */}
            {summarizeMutation.isSuccess && summarizeMutation.data && (
              <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border border-blue-500/20 rounded-2xl p-6 shadow-sm backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-500">
                <h4 className="font-bold text-blue-700 dark:text-blue-400 flex items-center gap-2 mb-3 text-lg">
                  <Bot className="w-5 h-5" /> Tóm tắt toàn bộ lịch sử (AI)
                </h4>
                <div className="text-sm font-medium text-blue-900/90 dark:text-blue-100/90 whitespace-pre-wrap leading-relaxed bg-blue-500/5 p-4 rounded-xl border border-blue-500/10">
                  {summarizeMutation.data.summary}
                </div>
              </div>
            )}

            {/* Conversation History (Mocked for UI) */}
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[1.7rem] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-border before:via-border/50 before:to-transparent pt-4">
              {/* Timeline item */}
              <div className="relative flex items-start justify-between md:justify-normal md:odd:flex-row-reverse group">
                <div className="flex items-center justify-center w-14 h-14 rounded-full border-4 border-background bg-muted text-muted-foreground shadow-sm shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                  <Bot className="w-6 h-6" />
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3.5rem)] p-5 rounded-2xl border bg-card/80 backdrop-blur-xl shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between space-x-2 mb-2">
                    <div className="font-bold text-sm text-foreground flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Hệ thống AI
                    </div>
                    <time className="text-xs font-medium text-muted-foreground">10 phút trước</time>
                  </div>
                  <div className="text-sm font-medium text-muted-foreground/90">Ticket đã được phân tích rủi ro SLA và chuyển cho chuyên viên kỹ thuật.</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar (Reply Box) - Premium Glass */}
          <div className="w-[450px] border-l bg-card/50 backdrop-blur-2xl flex flex-col shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.1)] relative z-30">
            <div className="p-5 border-b bg-background/50 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2 text-lg">
                  <MessageSquare className="w-5 h-5 text-primary" /> Trả lời khách hàng
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => summarizeMutation.mutate()}
                  disabled={summarizeMutation.isPending}
                  className="text-xs font-bold px-3 py-2.5 bg-background border rounded-xl hover:bg-muted transition-all flex items-center justify-center gap-2 text-foreground shadow-sm hover:shadow"
                >
                  <Bot className={`w-4 h-4 ${summarizeMutation.isPending ? 'animate-bounce' : ''}`} /> Tóm tắt lịch sử
                </button>
                <button 
                  onClick={() => suggestMutation.mutate()}
                  disabled={suggestMutation.isPending}
                  className="text-xs font-bold px-3 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg shadow-indigo-500/20"
                >
                  <Sparkles className={`w-4 h-4 ${suggestMutation.isPending ? 'animate-spin' : ''}`} /> AI Gợi ý câu trả lời
                </button>
              </div>
            </div>
            
            <div className="flex-1 p-5 flex flex-col bg-gradient-to-b from-transparent to-muted/10">
              {suggestMutation.isPending && (
                <div className="mb-4 text-sm font-bold text-indigo-600 dark:text-indigo-400 animate-pulse flex items-center gap-2 bg-indigo-500/10 p-3 rounded-lg border border-indigo-500/20">
                  <Bot className="w-4 h-4" /> AI Copilot đang soạn thảo văn bản chuyên nghiệp...
                </div>
              )}
              <div className="relative flex-1 flex flex-col group">
                <textarea 
                  className="flex-1 w-full resize-none border-2 border-transparent group-hover:border-border focus:border-primary/50 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-primary/10 bg-background/80 shadow-inner transition-all leading-relaxed"
                  placeholder="Nhập nội dung phản hồi cho khách hàng..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                ></textarea>
                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                  <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground"><User className="w-4 h-4"/></button>
                </div>
              </div>
              <div className="mt-5 flex flex-col gap-3">
                <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                  <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400 flex items-start gap-1.5 leading-tight">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" /> 
                    Nội dung do AI gợi ý có thể không hoàn toàn chính xác. Vui lòng kiểm tra lại trước khi gửi cho khách hàng.
                  </p>
                </div>
                <button className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-foreground text-background rounded-xl hover:bg-foreground/90 transition-all font-bold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                  Gửi phản hồi <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TicketDetailPage;
