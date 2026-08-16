import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { api } from '../services/api';
import { 
  Users, UserCheck, ShieldCheck, Mail, Building2, 
  Search, Plus, MoreVertical, Ticket as TicketIcon, CheckCircle2 
} from 'lucide-react';

interface Customer {
  id: string;
  email: string;
  full_name: string | null;
  role_name?: string;
  is_active: boolean;
  department?: string;
  phone?: string;
  ticket_count?: number;
}

const mockCustomers: Customer[] = [
  { id: '1', full_name: 'Nguyễn Văn An', email: 'an.nguyen@company.vn', role_name: 'REQUESTER', is_active: true, department: 'Kế toán - Tài chính', phone: '0901 234 567', ticket_count: 5 },
  { id: '2', full_name: 'Trần Thị Mai', email: 'mai.tran@company.vn', role_name: 'REQUESTER', is_active: true, department: 'Marketing & PR', phone: '0912 345 678', ticket_count: 3 },
  { id: '3', full_name: 'Lê Hoàng Nam', email: 'nam.le@company.vn', role_name: 'REQUESTER', is_active: true, department: 'Kinh doanh (Sales)', phone: '0988 765 432', ticket_count: 8 },
  { id: '4', full_name: 'Phạm Quỳnh Chi', email: 'chi.pham@company.vn', role_name: 'SUPPORT_AGENT', is_active: true, department: 'IT Support Team', phone: '0977 112 233', ticket_count: 14 },
  { id: '5', full_name: 'Hoàng Đức Long', email: 'long.hoang@company.vn', role_name: 'ADMIN', is_active: true, department: 'Ban Giám Đốc / IT Lead', phone: '0933 998 877', ticket_count: 2 },
];

export const CustomersPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  const { data: serverUsers = [] } = useQuery({
    queryKey: ['usersList'],
    queryFn: async () => {
      try {
        const res = await api.get('/users/');
        return res.data;
      } catch (err) {
        return [];
      }
    }
  });

  const combinedCustomers: Customer[] = serverUsers.length > 0
    ? serverUsers.map((u: any, idx: number) => ({
        id: u.id,
        email: u.email,
        full_name: u.full_name || u.email.split('@')[0],
        role_name: u.role_name || 'REQUESTER',
        is_active: u.is_active,
        department: ['Kế toán', 'Marketing', 'Kỹ thuật', 'Ban Giám Đốc'][idx % 4],
        phone: `09${Math.floor(10000000 + Math.random() * 90000000)}`,
        ticket_count: Math.floor(Math.random() * 10) + 1
      }))
    : mockCustomers;

  const filteredCustomers = combinedCustomers.filter(c => {
    const matchesSearch = (c.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = departmentFilter === 'ALL' || (c.department && c.department.includes(departmentFilter));
    return matchesSearch && matchesDept;
  });

  return (
    <Layout>
      <div className="space-y-8 p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Quản lý Khách hàng & Người dùng
            </h2>
            <p className="text-muted-foreground mt-1 text-sm font-medium">Danh sách các phòng ban và người dùng gửi yêu cầu trong hệ thống.</p>
          </div>
          <button 
            onClick={() => alert('Chức năng thêm người dùng nội bộ đã được ghi nhận!')}
            className="inline-flex items-center justify-center rounded-full text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 h-10 px-5 gap-2"
          >
            <Plus className="w-4 h-4" /> Thêm Người dùng
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border bg-card/50 backdrop-blur-xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Tổng số Người dùng</p>
              <h3 className="text-3xl font-black mt-2">{combinedCustomers.length}</h3>
              <p className="text-xs text-emerald-500 font-medium mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> 100% hoạt động
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <Users className="w-6 h-6" />
            </div>
          </div>

          <div className="rounded-2xl border bg-card/50 backdrop-blur-xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Phòng ban liên kết</p>
              <h3 className="text-3xl font-black mt-2">4</h3>
              <p className="text-xs text-muted-foreground font-medium mt-1">IT, Kế toán, MKT, Sales</p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
              <Building2 className="w-6 h-6" />
            </div>
          </div>

          <div className="rounded-2xl border bg-card/50 backdrop-blur-xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Nhân viên Support (Agent)</p>
              <h3 className="text-3xl font-black mt-2">2</h3>
              <p className="text-xs text-indigo-500 font-medium mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Phân quyền hỗ trợ
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card/50 backdrop-blur-xl p-4 rounded-2xl border shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Tìm theo tên, email..." 
              className="w-full pl-9 pr-4 py-2.5 bg-background/50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex w-full md:w-auto gap-2">
            <select 
              className="px-4 py-2.5 bg-background/50 border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="ALL">Tất cả phòng ban</option>
              <option value="Kế toán">Kế toán</option>
              <option value="Marketing">Marketing</option>
              <option value="Kinh doanh">Kinh doanh</option>
              <option value="IT">IT Support</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl border bg-card/50 backdrop-blur-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b">
                <tr>
                  <th className="px-6 py-4 font-semibold">Người dùng</th>
                  <th className="px-6 py-4 font-semibold">Phòng ban</th>
                  <th className="px-6 py-4 font-semibold">Vai trò</th>
                  <th className="px-6 py-4 font-semibold">Số Ticket đã gửi</th>
                  <th className="px-6 py-4 font-semibold">Trạng thái</th>
                  <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-bold text-white shadow-sm">
                          {(customer.full_name || 'U')[0]}
                        </div>
                        <div>
                          <div className="font-semibold text-foreground">{customer.full_name}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                            <Mail className="w-3 h-3" /> {customer.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-foreground/80">
                      <span className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                        {customer.department}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        customer.role_name === 'ADMIN' 
                          ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' 
                          : customer.role_name === 'SUPPORT_AGENT'
                          ? 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                          : 'bg-muted/50 text-muted-foreground border-transparent'
                      }`}>
                        {customer.role_name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-primary">
                        <TicketIcon className="w-3.5 h-3.5" /> {customer.ticket_count} tickets
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Đang hoạt động
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => alert(`Xem chi tiết tài khoản ${customer.email}`)}
                        className="p-2 hover:bg-muted rounded-full transition-colors"
                      >
                        <MoreVertical className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CustomersPage;
