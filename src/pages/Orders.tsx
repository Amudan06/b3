import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Plus, Calendar, X, Edit2 } from 'lucide-react';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    customer_id: '',
    dress_type: '',
    material_provided_by: 'customer',
    trial_date: '',
    delivery_date: '',
    price_estimate: '',
    status: 'pending'
  });

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/orders');
      setOrders(res.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await axios.get('/api/customers');
      setCustomers(res.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchCustomers();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditOrder = (order: any) => {
    setSelectedOrderId(order.id);
    setFormData({
      customer_id: order.customer_id.toString(),
      dress_type: order.dress_type || '',
      material_provided_by: order.material_provided_by || 'customer',
      trial_date: order.trial_date ? new Date(order.trial_date).toISOString().split('T')[0] : '',
      delivery_date: order.delivery_date ? new Date(order.delivery_date).toISOString().split('T')[0] : '',
      price_estimate: order.price_estimate ? order.price_estimate.toString() : '',
      status: order.status || 'pending'
    });
    setIsFormOpen(true);
  };

  const handleOpenNewForm = () => {
    setSelectedOrderId(null);
    setFormData({
      customer_id: '',
      dress_type: '',
      material_provided_by: 'customer',
      trial_date: '',
      delivery_date: '',
      price_estimate: '',
      status: 'pending'
    });
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        price_estimate: formData.price_estimate ? parseFloat(formData.price_estimate) : 0
      };

      if (selectedOrderId) {
        await axios.put(`/api/orders/${selectedOrderId}`, payload);
      } else {
        await axios.post('/api/orders', payload);
      }
      
      setIsFormOpen(false);
      setSelectedOrderId(null);
      setFormData({
        customer_id: '',
        dress_type: '',
        material_provided_by: 'customer',
        trial_date: '',
        delivery_date: '',
        price_estimate: '',
        status: 'pending'
      });
      fetchOrders();
    } catch (error) {
      console.error('Error saving order:', error);
    }
  };

  const columns = [
    { id: 'pending', title: 'Pending' },
    { id: 'in_progress', title: 'In Progress' },
    { id: 'ready_for_trial', title: 'Ready for Trial' },
    { id: 'delivered', title: 'Delivered' },
  ];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto p-4">
      <div className="flex items-center justify-between pb-4">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Orders Workflow</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-[15px]">Manage tailoring orders through different stages.</p>
        </div>
        {!isFormOpen && (
          <Button onClick={handleOpenNewForm} className="gap-2">
            <Plus className="h-4 w-4" />
            New Order
          </Button>
        )}
      </div>

      {isFormOpen && (
        <Card className="border-[#e5e0d8] dark:border-[#262626] shadow-sm mb-8">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>{selectedOrderId ? 'Edit Order' : 'Add New Order'}</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setIsFormOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Customer</label>
                  <select 
                    required 
                    name="customer_id" 
                    value={formData.customer_id} 
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-[#e5e0d8] dark:border-[#262626] bg-white dark:bg-[#1a1a1a] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-50 ring-offset-white dark:ring-offset-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7355] dark:focus-visible:ring-[#c19a6b] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-300"
                  >
                    <option value="">Select a customer</option>
                    {customers.map((c: any) => (
                      <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Dress Type</label>
                  <Input required name="dress_type" value={formData.dress_type} onChange={handleInputChange} placeholder="e.g. Wedding Suit, Evening Gown" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Price Estimate ($)</label>
                  <Input type="number" step="0.01" name="price_estimate" value={formData.price_estimate} onChange={handleInputChange} placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Material Provided By</label>
                  <select 
                    name="material_provided_by" 
                    value={formData.material_provided_by} 
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-[#e5e0d8] dark:border-[#262626] bg-white dark:bg-[#1a1a1a] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-50 ring-offset-white dark:ring-offset-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7355] dark:focus-visible:ring-[#c19a6b] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-300"
                  >
                    <option value="customer">Customer</option>
                    <option value="boutique">Boutique</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Status</label>
                  <select 
                    name="status" 
                    value={formData.status} 
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-[#e5e0d8] dark:border-[#262626] bg-white dark:bg-[#1a1a1a] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-50 ring-offset-white dark:ring-offset-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7355] dark:focus-visible:ring-[#c19a6b] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-300"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="ready_for_trial">Ready for Trial</option>
                    <option value="completed">Completed (Delivered)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Trial Date</label>
                  <Input required type="date" name="trial_date" value={formData.trial_date} onChange={handleInputChange} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Delivery Date</label>
                  <Input required type="date" name="delivery_date" value={formData.delivery_date} onChange={handleInputChange} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                <Button type="submit">Save Order</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {columns.map((col) => {
          const colOrders = orders.filter((o: any) => 
            o.status === col.id || (col.id === 'delivered' && o.status === 'completed')
          );

          return (
            <div key={col.id} className="bg-[#fdfbf7] dark:bg-[#141414] rounded-xl border border-[#e5e0d8] dark:border-[#262626] p-5 min-h-[600px] flex flex-col transition-colors duration-300">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-xl font-semibold text-zinc-900 dark:text-zinc-50">{col.title}</h2>
                <span className="bg-[#f9ede0] dark:bg-[#291d10] text-[#8B7355] dark:text-[#c19a6b] text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full">
                  {loading ? '0' : colOrders.length}
                </span>
              </div>

              <div className="flex-1 flex flex-col gap-3">
                {loading ? (
                  <div className="border-2 border-dashed border-[#e5e0d8] dark:border-[#262626] rounded-xl p-8 flex items-center justify-center text-zinc-400 text-sm">
                    Loading...
                  </div>
                ) : colOrders.length === 0 ? (
                  <div className="border-2 border-dashed border-[#e5e0d8] dark:border-[#262626] rounded-xl py-10 flex items-center justify-center text-zinc-400 text-sm">
                    No orders here
                  </div>
                ) : (
                  colOrders.map((order: any) => (
                    <div 
                      key={order.id} 
                      onClick={() => handleEditOrder(order)}
                      className="bg-white dark:bg-[#1a1a1a] p-4 rounded-xl shadow-sm border border-[#e5e0d8] dark:border-[#262626] cursor-pointer hover:border-[#8B7355] dark:hover:border-[#c19a6b] transition-colors relative group"
                    >
                      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Edit2 className="h-4 w-4 text-zinc-400 hover:text-[#8B7355] dark:hover:text-[#c19a6b]" />
                      </div>
                      <div className="flex justify-between items-start mb-3 pr-6">
                        <span className="font-bold text-zinc-900 dark:text-zinc-50">#{order.id.toString().padStart(4, '0')}</span>
                        <span className="text-xs font-medium text-[#8B7355] dark:text-[#c19a6b] bg-[#f9ede0] dark:bg-[#291d10] px-2 py-1 rounded-md">
                          {order.dress_type}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mb-1">{order.customer_name}</p>
                      {order.price_estimate && (
                        <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mb-2">${parseFloat(order.price_estimate).toFixed(2)}</p>
                      )}
                      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mt-3">
                        <Calendar className="h-3 w-3" />
                        <span>Trial: {new Date(order.trial_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="border-b border-[#e5e0d8] dark:border-[#262626] pt-8"></div>
    </div>
  );
}
