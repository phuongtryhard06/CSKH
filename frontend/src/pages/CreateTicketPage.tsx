import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { ticketApi } from '../services/ticketApi';
import { Send, ArrowLeft, Loader2 } from 'lucide-react';

export const CreateTicketPage = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await ticketApi.createTicket({ title, description });
      navigate('/dashboard');
    } catch (error) {
      console.error('Failed to create ticket', error);
      alert('Tạo ticket thất bại. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </button>

        <div className="bg-card/50 backdrop-blur-xl border rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 border-b bg-muted/30">
            <h2 className="text-2xl font-bold">Tạo Ticket Mới</h2>
            <p className="text-muted-foreground mt-1 text-sm">Gửi yêu cầu hỗ trợ mới tới đội ngũ IT Service Desk.</p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Tiêu đề</label>
              <input 
                required
                type="text" 
                placeholder="Tóm tắt ngắn gọn vấn đề của bạn..." 
                className="w-full px-4 py-3 bg-background/50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold">Mô tả chi tiết</label>
              <textarea 
                required
                rows={6}
                placeholder="Mô tả chi tiết vấn đề, các bước để tái hiện lỗi, và hình ảnh nếu có..." 
                className="w-full px-4 py-3 bg-background/50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="flex justify-end pt-4">
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="inline-flex items-center justify-center rounded-xl font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 h-12 px-8 gap-2 disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                {isSubmitting ? 'Đang gửi...' : 'Gửi Yêu Cầu'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default CreateTicketPage;
