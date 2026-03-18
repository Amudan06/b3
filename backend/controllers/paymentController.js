import { getDb } from '../config/db.js';

let mockPayments = [
  { id: 1, order_id: 1, customer_name: 'Alice Smith', dress_type: 'Evening Gown', price_estimate: 450.00, advance_paid: 200.00, remaining_amount: 250.00, payment_status: 'partial' },
  { id: 2, order_id: 2, customer_name: 'Bob Johnson', dress_type: 'Two-Piece Suit', price_estimate: 800.00, advance_paid: 0.00, remaining_amount: 800.00, payment_status: 'unpaid' }
];

export const getAllPayments = async (req, res) => {
  try {
    const db = await getDb();
    if (!db) return res.json(mockPayments);
    
    const [rows] = await db.query(`
      SELECT p.*, o.price_estimate, o.dress_type, c.name as customer_name 
      FROM Payments p 
      JOIN Orders o ON p.order_id = o.id 
      JOIN Customers c ON o.customer_id = c.id
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
};

export const updatePayment = async (req, res) => {
  try {
    const { advance_paid, remaining_amount, payment_status } = req.body;
    const db = await getDb();
    
    if (!db) {
      const index = mockPayments.findIndex(p => p.id === parseInt(req.params.id));
      if (index === -1) return res.status(404).json({ error: 'Not found' });
      mockPayments[index] = { ...mockPayments[index], advance_paid, remaining_amount, payment_status };
      return res.json(mockPayments[index]);
    }
    
    await db.query(
      'UPDATE Payments SET advance_paid = ?, remaining_amount = ?, payment_status = ? WHERE id = ?',
      [advance_paid, remaining_amount, payment_status, req.params.id]
    );
    res.json({ id: req.params.id, advance_paid, remaining_amount, payment_status });
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({ error: 'Failed to update payment' });
  }
};
