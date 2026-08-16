import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { ticketApi } from '../services/ticketApi';
import { 
  AlertCircle, Clock, Ticket as TicketIcon, 
  Sparkles, Plus, ArrowRight, BarChart3, 
  PieChart as PieChartIcon, ShieldAlert, Zap, TrendingUp,
  Activity, ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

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

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#f43f5e', '#8b5cf6'];

export const DashboardPage = () => {
  const { data: kpi } = useQuery({
    queryKey: ['dashboardKpi'],
    queryFn: ticketApi.getKpi
  });

  const { data: chartData } = useQuery({
    queryKey: ['dashboardChartData'],
    queryFn: ticketApi.getChartData
  });

  const { data: tickets = [] } = useQuery({
    queryKey: ['tickets'],
    queryFn: () => ticketApi.getTickets()
  });

  const urgentTickets = tickets
    .filter(t => t.status !== 'RESOLVED' && t.status !== 'CLOSED')
    .slice(0, 4);

  const aiActivities = [
    {
      id: 1,
      ticket: 'TCK-1004',
      action: 'Phân loại tự động (Auto-Triage)',
      category: 'Hướng dẫn Kỹ thuật',
      priority: 'P4',
      confidence: '92%',
      time: '25 phút trước'
    },
    {
      id: 2,
      ticket: 'TCK-1001',
      action: 'Cảnh báo vi phạm SLA',
      category: 'Tài khoản & Xác thực',
      priority: 'P1',
      confidence: '95%',
      time: '1 giờ trước'
    },
    {
      id: 3,
      ticket: 'TCK-1002',
      action: 'Gợi ý phản hồi AI Copilot',
      category: 'Cấp quyền & Tài nguyên',
      priority: 'P3',
      confidence: '88%',
      time: '2 giờ trước'
    }
  ];

  return (
    <Layout>
      <div className="space-y-8 p-6 md:p-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1">
                <Zap className="w-3 h-3 text-indigo-400" /> Trung tâm Điều hành
              </span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-300">
              Tổng quan Phân tích & SLA
            </h2>
            <p className="text-slate-400 text-sm font-medium mt-1">Báo cáo hiệu suất SLA theo thời gian thực và giám sát trợ lý AI Engine.</p>
          </div>

          <div className="flex items-center gap-3">
            <Link 
              to="/tickets" 
              className="inline-flex items-center justify-center rounded-xl text-sm font-semibold border border-white/10 hover:border-white/20 bg-slate-900/60 text-slate-300 hover:text-white px-4 h-10 gap-2 transition-all"
            >
              Xem danh sách Tickets <ArrowRight className="w-4 h-4" />
            </Link>

            <Link 
              to="/tickets/new"
              className="inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-0.5 h-10 px-5 gap-2"
            >
              <Plus className="w-4 h-4" /> Tạo Ticket
            </Link>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 shadow-xl hover:border-indigo-500/30 transition-all relative overflow-hidden group">
            <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2 p-0">
              <h3 className="tracking-tight text-xs font-bold text-slate-400 uppercase">Tổng số Ticket</h3>
              <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                <TicketIcon className="h-5 w-5" />
              </div>
            </div>
            <div className="pt-3">
              <div className="text-3xl font-black text-white">{kpi?.total_tickets || 0}</div>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Tự động đồng bộ DB
              </p>
            </div>
          </div>
          
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 shadow-xl hover:border-amber-500/30 transition-all">
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
              <h3 className="tracking-tight text-xs font-bold text-slate-400 uppercase">Đang mở / Xử lý</h3>
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <div className="pt-3">
              <div className="text-3xl font-black text-white">{kpi?.open_tickets || 0}</div>
              <p className="text-xs text-amber-400/80 mt-1 font-medium">Cần hoàn thành trong ngày</p>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-500/30 bg-gradient-to-br from-slate-900/80 to-rose-950/20 backdrop-blur-xl p-6 shadow-xl hover:border-rose-500/50 transition-all">
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
              <h3 className="tracking-tight text-xs font-bold text-rose-400 uppercase">Vi phạm SLA</h3>
              <div className="h-10 w-10 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-400 animate-pulse">
                <AlertCircle className="h-5 w-5" />
              </div>
            </div>
            <div className="pt-3">
              <div className="text-3xl font-black text-rose-400">{kpi?.sla_breached || 0}</div>
              <p className="text-xs text-rose-400/80 mt-1 font-medium flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> Ưu tiên xử lý khẩn cấp
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-slate-900/80 to-indigo-950/20 backdrop-blur-xl p-6 shadow-xl hover:border-indigo-500/50 transition-all">
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
              <h3 className="tracking-tight text-xs font-bold text-indigo-400 uppercase">AI đã can thiệp</h3>
              <div className="h-10 w-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>
            <div className="pt-3">
              <div className="text-3xl font-black text-indigo-300">{kpi?.ai_handled || 0}</div>
              <p className="text-xs text-indigo-400/80 mt-1 font-medium">Độ tự tin trung bình 90%</p>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Priority Bar Chart */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400"><BarChart3 className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-base font-bold text-white">Khối lượng theo Mức ưu tiên (P1 - P4)</h3>
                  <p className="text-xs text-slate-400">Phân loại dựa trên độ khẩn cấp & tác động</p>
                </div>
              </div>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData?.priority_distribution || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <RechartsTooltip 
                    cursor={{fill: 'rgba(255,255,255,0.04)'}}
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                  />
                  <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Status Donut Chart */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400"><PieChartIcon className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-base font-bold text-white">Tỷ lệ theo Trạng thái xử lý</h3>
                  <p className="text-xs text-slate-400">Tiến độ giải quyết các yêu cầu</p>
                </div>
              </div>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData?.status_distribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={6}
                    dataKey="value"
                  >
                    {(chartData?.status_distribution || []).map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Split: Urgent SLA Watchlist & AI Engine Live Stream */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Urgent Tickets Watchlist */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-base text-white">Ticket Cần Xử Lý Ngay (SLA Watchlist)</h3>
                </div>
                <Link to="/tickets" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                  Xem tất cả <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="space-y-3">
                {urgentTickets.map((t) => (
                  <Link 
                    key={t.id} 
                    to={`/tickets/${t.id}`}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-white/5 hover:border-indigo-500/30 flex items-center justify-between transition-all group block"
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-400">{t.ticket_code}</span>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                          t.priority === 'P1' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {t.priority}
                        </span>
                      </div>
                      <p className="font-semibold text-slate-200 text-sm truncate mt-1 group-hover:text-indigo-300 transition-colors">
                        {t.title}
                      </p>
                    </div>
                    <SLACountdown dueDate={t.resolution_due_at || ''} status={t.status} />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* AI Engine Live Insights Stream */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-base text-white">Hoạt động AI Engine (Live Insights)</h3>
              </div>
              <span className="text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span> Live
              </span>
            </div>

            <div className="space-y-3">
              {aiActivities.map((act) => (
                <div key={act.id} className="p-3.5 rounded-xl bg-slate-950/60 border border-white/5 flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 shrink-0 mt-0.5">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-white">{act.action}</span>
                      <span className="text-[10px] text-slate-500">{act.time}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Gắn nhãn <span className="font-semibold text-indigo-300">[{act.category}]</span> cho ticket <span className="font-mono text-purple-300 font-bold">{act.ticket}</span>
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 text-[11px]">
                      <span className="text-emerald-400 font-bold">Độ tự tin: {act.confidence}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-400 font-medium">Mức ưu tiên: {act.priority}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardPage;
