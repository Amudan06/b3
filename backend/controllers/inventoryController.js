import { getDb } from '../config/db.js';

let mockInventory = [
  { id: 1, fabric_name: 'Premium Silk', color: 'Crimson Red', stock_quantity: 45.5, reorder_level: 10, supplier_id: 101, created_at: new Date() },
  { id: 2, fabric_name: 'Cotton Blend', color: 'Navy Blue', stock_quantity: 120.0, reorder_level: 20, supplier_id: 102, created_at: new Date() },
  { id: 3, fabric_name: 'Italian Wool', color: 'Charcoal', stock_quantity: 8.0, reorder_level: 15, supplier_id: 103, created_at: new Date() }
];

export const getAllInventory = async (req, res) => {
  try {
    const db = await getDb();
    if (!db) return res.json(mockInventory);
    
    const [rows] = await db.query('SELECT id, fabric_type as fabric_name, "" as color, stock_levels as stock_quantity, reorder_quantity as reorder_level, supplier_id FROM Fabric_Inventory ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
};

export const getInventoryById = async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      const item = mockInventory.find(i => i.id === parseInt(req.params.id));
      return item ? res.json(item) : res.status(404).json({ error: 'Not found' });
    }
    
    const [rows] = await db.query('SELECT id, fabric_type as fabric_name, "" as color, stock_levels as stock_quantity, reorder_quantity as reorder_level, supplier_id FROM Fabric_Inventory WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Inventory item not found' });
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching inventory item:', error);
    res.status(500).json({ error: 'Failed to fetch inventory item' });
  }
};

export const createInventory = async (req, res) => {
  try {
    const { fabric_name, color, stock_quantity, reorder_level, supplier_id } = req.body;
    const db = await getDb();
    
    if (!db) {
      const newItem = { 
        id: mockInventory.length > 0 ? Math.max(...mockInventory.map(i => i.id)) + 1 : 1, 
        fabric_name, 
        color, 
        stock_quantity: parseFloat(stock_quantity), 
        reorder_level: parseFloat(reorder_level), 
        supplier_id: parseInt(supplier_id), 
        created_at: new Date() 
      };
      mockInventory.push(newItem);
      return res.status(201).json(newItem);
    }
    
    const [result] = await db.query(
      'INSERT INTO Fabric_Inventory (fabric_type, stock_levels, reorder_quantity, supplier_id) VALUES (?, ?, ?, ?)',
      [fabric_name, stock_quantity, reorder_level, supplier_id]
    );
    res.status(201).json({ id: result.insertId, fabric_name, color, stock_quantity, reorder_level, supplier_id });
  } catch (error) {
    console.error('Error creating inventory item:', error);
    res.status(500).json({ error: 'Failed to create inventory item' });
  }
};

export const updateInventory = async (req, res) => {
  try {
    const { fabric_name, color, stock_quantity, reorder_level, supplier_id } = req.body;
    const db = await getDb();
    
    if (!db) {
      const index = mockInventory.findIndex(i => i.id === parseInt(req.params.id));
      if (index === -1) return res.status(404).json({ error: 'Not found' });
      mockInventory[index] = { 
        ...mockInventory[index], 
        fabric_name, 
        color, 
        stock_quantity: parseFloat(stock_quantity), 
        reorder_level: parseFloat(reorder_level), 
        supplier_id: parseInt(supplier_id) 
      };
      return res.json(mockInventory[index]);
    }
    
    await db.query(
      'UPDATE Fabric_Inventory SET fabric_type = ?, stock_levels = ?, reorder_quantity = ?, supplier_id = ? WHERE id = ?',
      [fabric_name, stock_quantity, reorder_level, supplier_id, req.params.id]
    );
    res.json({ id: req.params.id, fabric_name, color, stock_quantity, reorder_level, supplier_id });
  } catch (error) {
    console.error('Error updating inventory item:', error);
    res.status(500).json({ error: 'Failed to update inventory item' });
  }
};

export const deleteInventory = async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      mockInventory = mockInventory.filter(i => i.id !== parseInt(req.params.id));
      return res.json({ message: 'Inventory item deleted successfully' });
    }
    
    await db.query('DELETE FROM Fabric_Inventory WHERE id = ?', [req.params.id]);
    res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    console.error('Error deleting inventory item:', error);
    res.status(500).json({ error: 'Failed to delete inventory item' });
  }
};
