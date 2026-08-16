import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Ticket as TicketIcon, Users, Settings, 
  Bell, Search, Menu, LogOut, Plus, AlertCircle, CheckCircle2,
  X
} from 'lucide-react';
import { authApi } from '../services/authApi';

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/tickets', label: 'Tickets', icon: TicketIcon },
    { path: '/customers', label: 'Khách hàng', icon: Users },
    { path: '/settings', label: 'Cài đặt', icon: Settings },
  ];

  const notifications = [
    {
      id: 1,
      title: 'Ticket sắp vi phạm SLA!',
      desc: 'Ticket TCK-1001 còn 1 giờ trước thời hạn giải quyết.',
      time: '10 phút trước',
      type: 'danger'
    },
    {
      id: 2,
      title: 'AI Auto-Triage thành công',
      desc: 'Ticket TCK-1004 đã được phân loại vào nhóm TECH_GUIDE (92% tự tin).',
      time: '25 phút trước',
      type: 'info'
    }
  ];

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
  };

  return (
    <div className="flex h-screen bg-[#070b14] text-slate-100 overflow-hidden selection:bg-indigo-500/20">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-slate-900/60 backdrop-blur-2xl hidden md:flex flex-col shadow-2xl relative z-10">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              AI
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-300">ServiceDesk</span>
          </Link>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5">
          {navItems.map((item) => {
            const isActive = item.path === '/dashboard' 
              ? (location.pathname === '/dashboard' || location.pathname === '/')
              : location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path + '/'));
            const Icon = item.icon;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/25 font-bold' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white font-medium'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-white' : 'group-hover:text-indigo-400 transition-colors'}`} />
                <span className="text-sm">{item.label}</span>
                {isActive && <div className="ml-auto w-1.5 h-4 rounded-full bg-white/60" />}
              </Link>
            );
          })}
        </nav>
        
        {/* User Profile & Logout */}
        <div className="p-4 border-t border-white/10 bg-slate-950/40">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 p-[1.5px] shrink-0 shadow-md">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" className="rounded-[10px] bg-slate-900 w-full h-full" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold truncate text-white">Administrator</span>
                <span className="text-[11px] text-slate-400 truncate font-mono">admin@cskh.vn</span>
              </div>
            </div>
            
            <button 
              onClick={handleLogout}
              title="Đăng xuất khỏi hệ thống"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b bg-background/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-20">
          <div className="flex items-center gap-4 md:hidden">
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              <Menu className="h-5 w-5" />
            </button>
          </div>
          
          <div className="hidden md:flex items-center gap-2 max-w-md w-full">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Tìm kiếm ticket, khách hàng..." 
                className="w-full bg-muted/50 border border-transparent focus:border-border rounded-full h-9 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {/* Header Create Ticket Action */}
            <Link 
              to="/tickets/new"
              className="hidden sm:inline-flex items-center justify-center rounded-full text-xs font-semibold transition-all bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Tạo Ticket
            </Link>

            {/* Notification Bell with Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setUnreadCount(0);
                }}
                className="relative p-2 text-muted-foreground hover:text-foreground transition-colors rounded-full hover:bg-muted"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
                )}
              </button>

              {/* Notification Popover */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border bg-card/95 backdrop-blur-xl shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between pb-3 border-b">
                    <h4 className="text-sm font-bold flex items-center gap-2">
                      <Bell className="w-4 h-4 text-primary" /> Thông báo hệ thống
                    </h4>
                    <button 
                      onClick={() => setShowNotifications(false)}
                      className="p-1 text-muted-foreground hover:text-foreground rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="divide-y divide-border/50 max-h-72 overflow-y-auto mt-2">
                    {notifications.map((n) => (
                      <div key={n.id} className="py-3 px-2 hover:bg-muted/40 rounded-xl transition-colors">
                        <div className="flex items-start gap-2.5">
                          {n.type === 'danger' ? (
                            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-foreground">{n.title}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.desc}</p>
                            <span className="text-[10px] text-muted-foreground/80 mt-1 block">{n.time}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-muted/20">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
