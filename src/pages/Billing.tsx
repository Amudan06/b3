import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Search, Plus, MoreHorizontal, DollarSign, X } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Billing() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState<number | ''>('');
  const [paymentAmount, setPaymentAmount] = useState('');

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/payments');
      setPayments(res.data);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const getPaymentBadge = (status: string) => {
    const styles: Record<string, string> = {
      unpaid: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
      partial: 'bg-yellow-50 text-yellow-800 border-yellow-200 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20',
      paid: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    };
    
    const label = status.charAt(0).toUpperCase() + status.slice(1);
    
    return (
      <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium border", styles[status] || styles.unpaid)}>
        {label}
      </span>
    );
  };

  const handleRecordPayment = (paymentId?: number) => {
    setSelectedPaymentId(paymentId || '');
    setPaymentAmount('');
    setIsFormOpen(true);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaymentId || !paymentAmount) return;

    const paymentToUpdate = payments.find((p: any) => p.id === Number(selectedPaymentId));
    if (!paymentToUpdate) return;

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) return;

    const currentAdvance = parseFloat(paymentToUpdate.advance_paid || 0);
    const currentRemaining = parseFloat(paymentToUpdate.remaining_amount || paymentToUpdate.price_estimate || 0);

    const newAdvance = currentAdvance + amount;
    const newRemaining = Math.max(0, currentRemaining - amount);
    
    let newStatus = 'partial';
    if (newRemaining <= 0) {
      newStatus = 'paid';
    } else if (newAdvance === 0) {
      newStatus = 'unpaid';
    }

    try {
      await axios.put(`/api/payments/${selectedPaymentId}`, {
        advance_paid: newAdvance,
        remaining_amount: newRemaining,
        payment_status: newStatus
      });
      setIsFormOpen(false);
      fetchPayments();
    } catch (error) {
      console.error('Error updating payment:', error);
    }
  };

  const selectedPaymentDetails = payments.find((p: any) => p.id === Number(selectedPaymentId));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 font-serif">Billing & Payments</h1>
          <p className="text-zinc-500 dark:text-zinc-400">Track estimates, advances, and remaining balances.</p>
        </div>
        {!isFormOpen && (
          <Button onClick={() => handleRecordPayment()} className="gap-2">
            <Plus className="h-4 w-4" />
            Record Payment
          </Button>
        )}
      </div>

      {isFormOpen && (
        <Card className="border-zinc-200 dark:border-zinc-800 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Record New Payment</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setIsFormOpen(false)} className="text-zinc-500 dark:text-zinc-400">
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitPayment} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Select Order</label>
                  <select 
                    required 
                    value={selectedPaymentId} 
                    onChange={(e) => setSelectedPaymentId(e.target.value ? Number(e.target.value) : '')}
                    className="flex h-10 w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-sm ring-offset-white dark:ring-offset-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-zinc-900 dark:text-zinc-50"
                  >
                    <option value="">Select an unpaid order...</option>
                    {payments.filter((p: any) => p.payment_status !== 'paid').map((p: any) => (
                      <option key={p.id} value={p.id}>
                        Order #{p.order_id.toString().padStart(4, '0')} - {p.customer_name} (Bal: ${parseFloat(p.remaining_amount).toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Payment Amount ($)</label>
                  <Input 
                    required 
                    type="number" 
                    step="0.01" 
                    min="0.01"
                    max={selectedPaymentDetails ? parseFloat(selectedPaymentDetails.remaining_amount) : undefined}
                    value={paymentAmount} 
                    onChange={(e) => setPaymentAmount(e.target.value)} 
                    placeholder="0.00" 
                    disabled={!selectedPaymentId}
                  />
                </div>
              </div>
              
              {selectedPaymentDetails && (
                <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-md border border-zinc-100 dark:border-zinc-800 mt-4 grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400 block mb-1">Total Estimate</span>
                    <span className="font-medium text-zinc-900 dark:text-zinc-50">${parseFloat(selectedPaymentDetails.price_estimate).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400 block mb-1">Previously Paid</span>
                    <span className="font-medium text-zinc-900 dark:text-zinc-50">${parseFloat(selectedPaymentDetails.advance_paid).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400 block mb-1">Current Balance</span>
                    <span className="font-medium text-red-600 dark:text-red-400">${parseFloat(selectedPaymentDetails.remaining_amount).toFixed(2)}</span>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={!selectedPaymentId || !paymentAmount}>Save Payment</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle>Transactions</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500 dark:text-zinc-400" />
              <Input
                type="search"
                placeholder="Search invoices..."
                className="pl-8 bg-zinc-50 dark:bg-zinc-900/50"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-sm text-left text-zinc-500 dark:text-zinc-400">
              <thead className="text-xs text-zinc-700 dark:text-zinc-300 uppercase bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th scope="col" className="px-6 py-3 font-medium">Order ID</th>
                  <th scope="col" className="px-6 py-3 font-medium">Customer</th>
                  <th scope="col" className="px-6 py-3 font-medium">Estimate</th>
                  <th scope="col" className="px-6 py-3 font-medium">Advance</th>
                  <th scope="col" className="px-6 py-3 font-medium">Balance</th>
                  <th scope="col" className="px-6 py-3 font-medium">Status</th>
                  <th scope="col" className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center">Loading payments...</td>
                  </tr>
                ) : payments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center">No payments found.</td>
                  </tr>
                ) : (
                  payments.map((payment: any) => (
                    <tr key={payment.id} className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-50">#{payment.order_id.toString().padStart(4, '0')}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-zinc-900 dark:text-zinc-50">{payment.customer_name}</span>
                          <span className="text-xs text-zinc-400 dark:text-zinc-500">{payment.dress_type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-50">${parseFloat(payment.price_estimate).toFixed(2)}</td>
                      <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">${parseFloat(payment.advance_paid).toFixed(2)}</td>
                      <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-50">${parseFloat(payment.remaining_amount).toFixed(2)}</td>
                      <td className="px-6 py-4">{getPaymentBadge(payment.payment_status)}</td>
                      <td className="px-6 py-4 text-right">
                        {payment.payment_status !== 'paid' && (
                          <Button variant="ghost" size="sm" onClick={() => handleRecordPayment(payment.id)} className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-500/10">
                            <DollarSign className="h-4 w-4 mr-1" />
                            Pay
                          </Button>
                        )}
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
