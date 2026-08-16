import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { ticketApi } from '../services/ticketApi';
import { 
  AlertCircle, Clock, Plus, RefreshCw, LayoutGrid, ListFilter,
  User, Tag, CheckCircle2, Sparkles, Search, ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Badge = ({ children, variant = 'default', className = '' }: { children: React.ReactNode, variant?: 'default' | 'warning' | 'success' | 'danger' | 'info', className?: string }) => {
  const variants = {
    default: 'bg-muted/50 text-muted-foreground border-transparent',
    info: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    danger: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border backdrop-blur-sm transition-colors ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

const SLACountdown = ({ dueDate, status }: { dueDate: string, status: string }) => {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [statusColor, setStatusColor] = useState<'success' | 'warning' | 'danger'>('success');

  useEffect(() => {
    if (!dueDate || status === 'RESOLVED' || status === 'CLOSED') {
      setTimeLeft('Đã xong');
      setStatusColor('success');
      return;
    }

    const calculate = () => {
      const now = new Date().getTime();
      const due = new Date(dueDate).getTime();
      const diff = due - now;

      if (diff < 0) {
        setTimeLeft('Trễ hạn');
        setStatusColor('danger');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      if (hours < 2) setStatusColor('warning');
      else setStatusColor('success');

      setTimeLeft(`${hours}h ${mins}m`);
    };

    calculate();
    const timer = setInterval(calculate, 60000);
    return () => clearInterval(timer);
  }, [dueDate, status]);

  if (timeLeft === 'Đã xong') return <Badge variant="success">Hoàn thành</Badge>;
  if (timeLeft === 'Trễ hạn') return <Badge variant="danger" className="animate-pulse flex gap-1"><AlertCircle className="w-3 h-3"/> Trễ hạn</Badge>;

  return <Badge variant={statusColor} className="flex gap-1"><Clock className="w-3 h-3"/> {timeLeft}</Badge>;
};

export const TicketsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'ALL' | 'NEW' | 'PROCESSING' | 'RESOLVED' | 'BREACHED'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const { data: tickets = [], refetch, isFetching } = useQuery({
    queryKey: ['tickets'],
    queryFn: () => ticketApi.getTickets()
  });

  const filteredTickets = tickets.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.ticket_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (t.category_id || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesTab = true;
    if (activeTab === 'NEW') matchesTab = t.status === 'NEW';
    else if (activeTab === 'PROCESSING') matchesTab = t.status === 'PROCESSING';
    else if (activeTab === 'RESOLVED') matchesTab = t.status === 'RESOLVED' || t.status === 'CLOSED';
    else if (activeTab === 'BREACHED') matchesTab = t.is_escalated === true;

    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;

    return matchesSearch && matchesTab && matchesPriority;
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'NEW': return <Badge variant="info">Mới tạo</Badge>;
      case 'PROCESSING': return <Badge variant="warning">Đang xử lý</Badge>;
      case 'WAITING_CUSTOMER': return <Badge variant="warning">Chờ khách phản hồi</Badge>;
      case 'RESOLVED': return <Badge variant="success">Đã giải quyết</Badge>;
      case 'CLOSED': return <Badge variant="default">Đã đóng</Badge>;
      default: return <Badge variant="default">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch(priority) {
      case 'P1': return <span className="text-rose-400 font-bold text-xs flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5"/> P1 - Khẩn cấp</span>;
      case 'P2': return <span className="text-amber-400 font-bold text-xs">P2 - Cao</span>;
      case 'P3': return <span className="text-blue-400 font-bold text-xs">P3 - Trung bình</span>;
      case 'P4': return <span className="text-slate-400 font-bold text-xs">P4 - Thấp</span>;
      default: return <span className="text-xs">{priority}</span>;
    }
  };

  return (
    <Layout>
      <div className="space-y-6 p-6 md:p-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-300">
              Danh sách Ticket Hỗ trợ
            </h2>
            <p className="text-slate-400 mt-1 text-sm font-medium">Trung tâm tiếp nhận, phân loại và điều phối xử lý ticket toàn hệ thống.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => refetch()}
              className="p-2.5 rounded-xl border border-white/10 hover:border-white/20 bg-slate-900/60 text-slate-300 hover:text-white transition-colors"
              title="Làm mới dữ liệu"
            >
              <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
            </button>

            <Link 
              to="/tickets/new"
              className="inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-0.5 h-10 px-5 gap-2"
            >
              <Plus className="w-4 h-4" /> Tạo Ticket Mới
            </Link>
          </div>
        </div>

        {/* Quick Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'ALL' 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Tất cả ({tickets.length})
            </button>
            <button
              onClick={() => setActiveTab('NEW')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'NEW' 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Mới tạo ({tickets.filter(t => t.status === 'NEW').length})
            </button>
            <button
              onClick={() => setActiveTab('PROCESSING')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'PROCESSING' 
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Đang xử lý ({tickets.filter(t => t.status === 'PROCESSING').length})
            </button>
            <button
              onClick={() => setActiveTab('BREACHED')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'BREACHED' 
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Vi phạm SLA ({tickets.filter(t => t.is_escalated).length})
            </button>
            <button
              onClick={() => setActiveTab('RESOLVED')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'RESOLVED' 
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Đã giải quyết ({tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length})
            </button>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
              title="Dạng bảng chi tiết"
            >
              <ListFilter className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'cards' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
              title="Dạng thẻ lưới"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/60 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Tìm theo mã ticket, tiêu đề, danh mục..." 
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <select 
              className="px-4 py-2.5 bg-slate-950/60 border border-white/10 rounded-xl text-sm text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="ALL">Tất cả mức ưu tiên</option>
              <option value="P1">P1 - Khẩn cấp</option>
              <option value="P2">P2 - Cao</option>
              <option value="P3">P3 - Trung bình</option>
              <option value="P4">P4 - Thấp</option>
            </select>
          </div>
        </div>

        {/* Content View: Table or Cards */}
        {viewMode === 'table' ? (
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-400 uppercase bg-slate-950/40 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 font-bold">Mã Ticket</th>
                    <th className="px-6 py-4 font-bold">Tiêu đề & Chi tiết</th>
                    <th className="px-6 py-4 font-bold">Mức ưu tiên</th>
                    <th className="px-6 py-4 font-bold">Trạng thái</th>
                    <th className="px-6 py-4 font-bold">Hạn cam kết SLA</th>
                    <th className="px-6 py-4 font-bold text-right">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredTickets.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-16 text-slate-400">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-14 h-14 rounded-2xl bg-slate-800/60 flex items-center justify-center mb-3 text-slate-500">
                            <CheckCircle2 className="w-7 h-7" />
                          </div>
                          <p className="font-bold text-base text-slate-300">Không tìm thấy ticket nào!</p>
                          <p className="text-xs text-slate-500 mt-1">Thử thay đổi từ khóa hoặc bộ lọc ở thanh bên trên.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredTickets.map((t) => (
                      <tr key={t.id} className="hover:bg-white/[0.03] transition-colors group">
                        <td className="px-6 py-4.5 align-top">
                          <Link 
                            to={`/tickets/${t.id}`} 
                            className="font-mono font-bold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1.5"
                          >
                            {t.ticket_code} <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                          </Link>
                          <div className="mt-1.5 flex items-center gap-1 text-slate-400 text-xs font-medium">
                            <Tag className="w-3 h-3" /> {t.category_id || 'Chưa phân loại'}
                          </div>
                        </td>
                        <td className="px-6 py-4.5 max-w-md align-top">
                          <Link to={`/tickets/${t.id}`} className="block truncate font-bold text-slate-200 hover:text-indigo-300 text-sm transition-colors">
                            {t.title}
                          </Link>
                          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                            <span className="flex items-center gap-1"><User className="w-3 h-3"/> {t.requester_id.substring(0, 8)}...</span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-800/80 text-[11px]">IT Dept</span>
                          </div>
                        </td>
                        <td className="px-6 py-4.5 align-top">
                          <div className="flex flex-col gap-2 items-start">
                            {getPriorityBadge(t.priority)}
                            {t.ai_confidence_score && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-purple-400 font-bold bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full shadow-sm">
                                <Sparkles className="w-3 h-3" /> AI {Math.round(t.ai_confidence_score * 100)}%
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4.5 align-top">
                          {getStatusBadge(t.status)}
                        </td>
                        <td className="px-6 py-4.5 align-top">
                          <SLACountdown dueDate={t.resolution_due_at || ''} status={t.status} />
                        </td>
                        <td className="px-6 py-4.5 align-top text-right">
                          <Link
                            to={`/tickets/${t.id}`}
                            className="inline-flex items-center justify-center p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
                            title="Xử lý Ticket"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Cards Grid View */
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTickets.map((t) => (
              <div key={t.id} className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-5 hover:border-indigo-500/30 transition-all flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-bold text-indigo-400">{t.ticket_code}</span>
                    {getStatusBadge(t.status)}
                  </div>
                  
                  <Link to={`/tickets/${t.id}`} className="font-bold text-slate-200 group-hover:text-indigo-300 text-sm line-clamp-2 transition-colors">
                    {t.title}
                  </Link>

                  <p className="text-xs text-slate-400 mt-2 line-clamp-2">{t.description}</p>
                </div>

                <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getPriorityBadge(t.priority)}
                  </div>
                  <SLACountdown dueDate={t.resolution_due_at || ''} status={t.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TicketsPage;
