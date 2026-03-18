import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Search, Plus, MoreHorizontal, X, Ruler } from 'lucide-react';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    measurements: {
      chest: '',
      waist: '',
      hip: '',
      sleeve: '',
      shoulder: '',
      notes: ''
    }
  });

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/customers');
      setCustomers(res.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (['chest', 'waist', 'hip', 'sleeve', 'shoulder', 'notes'].includes(name)) {
      setFormData(prev => ({
        ...prev,
        measurements: {
          ...prev.measurements,
          [name]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/customers', formData);
      setIsFormOpen(false);
      setFormData({ 
        name: '', phone: '', email: '', address: '',
        measurements: { chest: '', waist: '', hip: '', sleeve: '', shoulder: '', notes: '' }
      });
      fetchCustomers();
    } catch (error) {
      console.error('Error adding customer:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Customers</h1>
          <p className="text-zinc-500 dark:text-zinc-400">Manage your clients and their measurements.</p>
        </div>
        {!isFormOpen && (
          <Button onClick={() => setIsFormOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Customer
          </Button>
        )}
      </div>

      {isFormOpen && (
        <Card className="border-[#e5e0d8] dark:border-[#262626] shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Add New Customer</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setIsFormOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-3 border-b border-[#e5e0d8] dark:border-[#262626] pb-2">Personal Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Full Name</label>
                    <Input required name="name" value={formData.name} onChange={handleInputChange} placeholder="John Doe" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Phone Number</label>
                    <Input required name="phone" value={formData.phone} onChange={handleInputChange} placeholder="+1 234 567 890" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Email Address</label>
                    <Input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="john@example.com" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Address</label>
                    <Input name="address" value={formData.address} onChange={handleInputChange} placeholder="123 Main St" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-3 border-b border-[#e5e0d8] dark:border-[#262626] pb-2 flex items-center gap-2">
                  <Ruler className="h-4 w-4 text-[#8B7355] dark:text-[#c19a6b]" />
                  Measurements (inches)
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Chest</label>
                    <Input type="number" step="0.1" name="chest" value={formData.measurements.chest} onChange={handleInputChange} placeholder="36.5" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Waist</label>
                    <Input type="number" step="0.1" name="waist" value={formData.measurements.waist} onChange={handleInputChange} placeholder="28.0" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Hip</label>
                    <Input type="number" step="0.1" name="hip" value={formData.measurements.hip} onChange={handleInputChange} placeholder="38.0" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Sleeve</label>
                    <Input type="number" step="0.1" name="sleeve" value={formData.measurements.sleeve} onChange={handleInputChange} placeholder="24.0" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Shoulder</label>
                    <Input type="number" step="0.1" name="shoulder" value={formData.measurements.shoulder} onChange={handleInputChange} placeholder="15.0" />
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Measurement Notes</label>
                  <textarea 
                    name="notes" 
                    value={formData.measurements.notes} 
                    onChange={handleInputChange} 
                    placeholder="Any specific fit preferences or additional measurements..."
                    className="flex min-h-[80px] w-full rounded-md border border-[#e5e0d8] dark:border-[#262626] bg-white dark:bg-[#1a1a1a] px-3 py-2 text-sm text-zinc-900 dark:text-zinc-50 ring-offset-white dark:ring-offset-zinc-950 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7355] dark:focus-visible:ring-[#c19a6b] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-300"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                <Button type="submit">Save Customer</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle>All Customers</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500 dark:text-zinc-400" />
              <Input
                type="search"
                placeholder="Search customers..."
                className="pl-8 bg-zinc-50 dark:bg-[#141414]"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-[#e5e0d8] dark:border-[#262626] overflow-hidden">
            <table className="w-full text-sm text-left text-zinc-500 dark:text-zinc-400">
              <thead className="text-xs text-zinc-700 dark:text-zinc-300 uppercase bg-[#fdfbf7] dark:bg-[#1a1a1a] border-b border-[#e5e0d8] dark:border-[#262626]">
                <tr>
                  <th scope="col" className="px-6 py-3 font-medium">Name</th>
                  <th scope="col" className="px-6 py-3 font-medium">Phone</th>
                  <th scope="col" className="px-6 py-3 font-medium">Address</th>
                  <th scope="col" className="px-6 py-3 font-medium">Joined</th>
                  <th scope="col" className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center">Loading customers...</td>
                  </tr>
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center">No customers found.</td>
                  </tr>
                ) : (
                  customers.map((customer: any) => (
                    <tr key={customer.id} className="bg-white dark:bg-[#141414] border-b border-[#e5e0d8] dark:border-[#262626] hover:bg-zinc-50 dark:hover:bg-[#1a1a1a] transition-colors">
                      <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-50">{customer.name}</td>
                      <td className="px-6 py-4">{customer.phone}</td>
                      <td className="px-6 py-4">{customer.address}</td>
                      <td className="px-6 py-4">{new Date(customer.created_at).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
