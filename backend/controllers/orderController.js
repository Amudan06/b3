import { getDb } from '../config/db.js';

let mockOrders = [
  { id: 1, customer_id: 1, customer_name: 'Alice Smith', dress_type: 'Evening Gown', material: 'Silk', trial_date: '2026-04-01', delivery_date: '2026-04-10', price_estimate: 450.00, status: 'in_progress', created_at: new Date() },
  { id: 2, customer_id: 2, customer_name: 'Bob Johnson', dress_type: 'Two-Piece Suit', material: 'Wool', trial_date: '2026-03-25', delivery_date: '2026-04-05', price_estimate: 800.00, status: 'pending', created_at: new Date() }
];

export const getAllOrders = async (req, res) => {
  try {
    const db = await getDb();
    if (!db) return res.json(mockOrders);
    
    const [rows] = await db.query(`
      SELECT o.*, c.name as customer_name 
      FROM Orders o 
      JOIN Customers c ON o.customer_id = c.id 
      ORDER BY o.created_at DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      const order = mockOrders.find(o => o.id === parseInt(req.params.id));
      return order ? res.json(order) : res.status(404).json({ error: 'Not found' });
    }
    
    const [rows] = await db.query(`
      SELECT o.*, c.name as customer_name 
      FROM Orders o 
      JOIN Customers c ON o.customer_id = c.id 
      WHERE o.id = ?
    `, [req.params.id]);
    
    if (rows.length === 0) return res.status(404).json({ error: 'Order not found' });
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

export const createOrder = async (req, res) => {
  try {
    const { customer_id, dress_type, material, trial_date, delivery_date, price_estimate, status } = req.body;
    const db = await getDb();
    
    if (!db) {
      const newOrder = { 
        id: mockOrders.length + 1, 
        customer_id, 
        customer_name: 'Mock Customer', // Simplified
        dress_type, 
        material, 
        trial_date, 
        delivery_date, 
        price_estimate, 
        status: status || 'pending',
        created_at: new Date() 
      };
      mockOrders.push(newOrder);
      return res.status(201).json(newOrder);
    }
    
    await db.query('START TRANSACTION');
    
    const [result] = await db.query(
      'INSERT INTO Orders (customer_id, dress_type, material, trial_date, delivery_date, price_estimate, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [customer_id, dress_type, material, trial_date, delivery_date, price_estimate || 0, status || 'pending']
    );
    
    const orderId = result.insertId;
    
    await db.query(
      'INSERT INTO Payments (order_id, advance_paid, remaining_amount, payment_status) VALUES (?, ?, ?, ?)',
      [orderId, 0, price_estimate || 0, 'unpaid']
    );
    
    await db.query('COMMIT');
    
    res.status(201).json({ id: orderId, customer_id, dress_type, material, trial_date, delivery_date, price_estimate, status });
  } catch (error) {
    const db = await getDb();
    if (db) await db.query('ROLLBACK');
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const db = await getDb();
    
    if (!db) {
      const index = mockOrders.findIndex(o => o.id === parseInt(req.params.id));
      if (index === -1) return res.status(404).json({ error: 'Not found' });
      mockOrders[index].status = status;
      return res.json(mockOrders[index]);
    }
    
    await db.query('UPDATE Orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ id: req.params.id, status });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const { customer_id, dress_type, material, trial_date, delivery_date, price_estimate, status } = req.body;
    const db = await getDb();
    
    if (!db) {
      const index = mockOrders.findIndex(o => o.id === parseInt(req.params.id));
      if (index === -1) return res.status(404).json({ error: 'Not found' });
      mockOrders[index] = { ...mockOrders[index], customer_id, dress_type, material, trial_date, delivery_date, price_estimate, status };
      return res.json(mockOrders[index]);
    }
    
    await db.query('START TRANSACTION');
    
    await db.query(
      'UPDATE Orders SET customer_id = ?, dress_type = ?, material = ?, trial_date = ?, delivery_date = ?, price_estimate = ?, status = ? WHERE id = ?',
      [customer_id, dress_type, material, trial_date, delivery_date, price_estimate || 0, status || 'pending', req.params.id]
    );
    
    const [payments] = await db.query('SELECT * FROM Payments WHERE order_id = ?', [req.params.id]);
    if (payments.length > 0) {
      const payment = payments[0];
      const newRemaining = Math.max(0, (price_estimate || 0) - parseFloat(payment.advance_paid));
      let newStatus = 'partial';
      if (newRemaining <= 0) newStatus = 'paid';
      else if (parseFloat(payment.advance_paid) === 0) newStatus = 'unpaid';
      
      await db.query(
        'UPDATE Payments SET remaining_amount = ?, payment_status = ? WHERE order_id = ?',
        [newRemaining, newStatus, req.params.id]
      );
    }
    
    await db.query('COMMIT');
    res.json({ id: req.params.id, customer_id, dress_type, material, trial_date, delivery_date, price_estimate, status });
  } catch (error) {
    const db = await getDb();
    if (db) await db.query('ROLLBACK');
    console.error('Error updating order:', error);
    res.status(500).json({ error: 'Failed to update order' });
  }
};
