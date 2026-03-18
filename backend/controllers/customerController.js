import { getDb } from '../config/db.js';

// Mock data for when DB is not connected
let mockCustomers = [
  { id: 1, name: 'Alice Smith', phone: '555-0101', address: '123 Main St', created_at: new Date() },
  { id: 2, name: 'Bob Johnson', phone: '555-0102', address: '456 Oak Ave', created_at: new Date() }
];

export const getAllCustomers = async (req, res) => {
  try {
    const db = await getDb();
    if (!db) return res.json(mockCustomers);
    
    const [rows] = await db.query('SELECT * FROM Customers ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
};

export const getCustomerById = async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      const customer = mockCustomers.find(c => c.id === parseInt(req.params.id));
      return customer ? res.json(customer) : res.status(404).json({ error: 'Not found' });
    }
    
    const [rows] = await db.query('SELECT * FROM Customers WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Customer not found' });
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching customer:', error);
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
};

export const createCustomer = async (req, res) => {
  try {
    const { name, phone, address, measurements } = req.body;
    const db = await getDb();
    
    if (!db) {
      const newCustomer = { id: mockCustomers.length + 1, name, phone, address, created_at: new Date(), measurements };
      mockCustomers.push(newCustomer);
      return res.status(201).json(newCustomer);
    }
    
    await db.query('START TRANSACTION');
    
    const [result] = await db.query(
      'INSERT INTO Customers (name, phone, address) VALUES (?, ?, ?)',
      [name, phone, address]
    );
    
    const customerId = result.insertId;
    
    if (measurements && Object.keys(measurements).length > 0) {
      const { chest, waist, hip, sleeve, shoulder, notes } = measurements;
      await db.query(
        'INSERT INTO Measurements (customer_id, chest, waist, hip, sleeve, shoulder, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [customerId, chest || null, waist || null, hip || null, sleeve || null, shoulder || null, notes || null]
      );
    }
    
    await db.query('COMMIT');
    
    res.status(201).json({ id: customerId, name, phone, address, measurements });
  } catch (error) {
    const db = await getDb();
    if (db) await db.query('ROLLBACK');
    console.error('Error creating customer:', error);
    res.status(500).json({ error: 'Failed to create customer' });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const db = await getDb();
    
    if (!db) {
      const index = mockCustomers.findIndex(c => c.id === parseInt(req.params.id));
      if (index === -1) return res.status(404).json({ error: 'Not found' });
      mockCustomers[index] = { ...mockCustomers[index], name, phone, address };
      return res.json(mockCustomers[index]);
    }
    
    await db.query(
      'UPDATE Customers SET name = ?, phone = ?, address = ? WHERE id = ?',
      [name, phone, address, req.params.id]
    );
    res.json({ id: req.params.id, name, phone, address });
  } catch (error) {
    console.error('Error updating customer:', error);
    res.status(500).json({ error: 'Failed to update customer' });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      mockCustomers = mockCustomers.filter(c => c.id !== parseInt(req.params.id));
      return res.json({ message: 'Customer deleted successfully' });
    }
    
    await db.query('DELETE FROM Customers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('Error deleting customer:', error);
    res.status(500).json({ error: 'Failed to delete customer' });
  }
};
