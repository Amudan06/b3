import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Users, ShoppingBag, CreditCard, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const isDark = true;

  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeOrders: 0,
    totalRevenue: 0,
    pendingTrials: 0
  });
  
  const [revenueData, setRevenueData] = useState([
    { name: 'Jan', revenue: 4000 },
    { name: 'Feb', revenue: 3000 },
    { name: 'Mar', revenue: 2000 },
    { name: 'Apr', revenue: 2780 },
    { name: 'May', revenue: 1890 },
    { name: 'Jun', revenue: 2390 },
  ]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [customersRes, ordersRes, paymentsRes] = await Promise.all([
          axios.get('/api/customers'),
          axios.get('/api/orders'),
          axios.get('/api/payments')
        ]);
        
        const customers = customersRes.data;
        const orders = ordersRes.data;
        const payments = paymentsRes.data;
        
        const activeOrders = orders.filter((o: any) => o.status !== 'delivered').length;
        const pendingTrials = orders.filter((o: any) => o.status === 'ready_for_trial').length;
        const totalRevenue = payments.reduce((sum: number, p: any) => sum + parseFloat(p.advance_paid), 0);
        
        setStats({
          totalCustomers: customers.length,
          activeOrders,
          totalRevenue,
          pendingTrials
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };
    
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Dashboard</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Overview of your boutique's performance.</p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium font-sans">Total Revenue</CardTitle>
            <CreditCard className="h-4 w-4 text-[#8B7355] dark:text-[#c19a6b]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-serif">${stats.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">+20.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium font-sans">Active Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-[#8B7355] dark:text-[#c19a6b]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-serif">+{stats.activeOrders}</div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">+180.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium font-sans">Pending Trials</CardTitle>
            <Clock className="h-4 w-4 text-[#8B7355] dark:text-[#c19a6b]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-serif">+{stats.pendingTrials}</div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">+19% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium font-sans">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-[#8B7355] dark:text-[#c19a6b]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-serif">+{stats.totalCustomers}</div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">+201 since last hour</p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#262626' : '#e5e0d8'} />
                  <XAxis dataKey="name" stroke={isDark ? '#a3a3a3' : '#71717a'} fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke={isDark ? '#a3a3a3' : '#71717a'} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                  <Tooltip 
                    cursor={{fill: isDark ? '#262626' : '#fdf8f3'}} 
                    contentStyle={{
                      borderRadius: '8px', 
                      border: `1px solid ${isDark ? '#262626' : '#e5e0d8'}`,
                      backgroundColor: isDark ? '#141414' : '#ffffff',
                      color: isDark ? '#f5f2ed' : '#1a1a1a'
                    }} 
                  />
                  <Bar dataKey="revenue" fill={isDark ? '#c19a6b' : '#8B7355'} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates from your shop.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none text-zinc-900 dark:text-zinc-50">Order #{1000 + i} updated</p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Status changed to Ready for Trial</p>
                  </div>
                  <div className="ml-auto font-medium text-sm text-zinc-500 dark:text-zinc-400">Just now</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
