import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';

function AdminPanel() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    image: '',
    description: ''
  });

  useEffect(() => {
    const savedProducts = localStorage.getItem('products');
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    }
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingProduct) {
      // Tahrirlash
      const updatedProducts = products.map(p => 
        p.id === editingProduct.id 
          ? { ...formData, id: p.id, price: parseFloat(formData.price) }
          : p
      );
      setProducts(updatedProducts);
      localStorage.setItem('products', JSON.stringify(updatedProducts));
      alert('Mahsulot tahrirlandi!');
    } else {
      // Yangi qo'shish
      const newProduct = {
        ...formData,
        id: products.length + 1,
        price: parseFloat(formData.price)
      };
      const updatedProducts = [...products, newProduct];
      setProducts(updatedProducts);
      localStorage.setItem('products', JSON.stringify(updatedProducts));
      alert('Mahsulot qo\'shildi!');
    }

    // Formani tozalash
    setFormData({
      name: '',
      price: '',
      category: '',
      image: '',
      description: ''
    });
    setEditingProduct(null);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      category: product.category,
      image: product.image,
      description: product.description
    });
  };

  const handleDelete = (productId) => {
    if (window.confirm('Bu mahsulotni o\'chirishni xohlaysizmi?')) {
      const updatedProducts = products.filter(p => p.id !== productId);
      setProducts(updatedProducts);
      localStorage.setItem('products', JSON.stringify(updatedProducts));
      alert('Mahsulot o\'chirildi!');
    }
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      price: '',
      category: '',
      image: '',
      description: ''
    });
    setEditingProduct(null);
  };

  return (
    <div className="admin-panel">
      <h2>Admin Panel - Mahsulotlarni boshqarish</h2>
      
      <div className="add-product-form">
        <h3>{editingProduct ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot qo\'shish'}</h3>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Mahsulot nomi:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Narxi:</label>
            <input
              type="number"
              name="price"
              step="0.01"
              value={formData.price}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Kategoriya:</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
            >
              <option value="">Kategoriya tanlang</option>
              <option value="Elektronika">Elektronika</option>
              <option value="Kitoblar">Kitoblar</option>
              <option value="Kiyim">Kiyim</option>
              <option value="Sport">Sport</option>
            </select>
          </div>

          <div className="form-group">
            <label>Rasm URL:</label>
            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleInputChange}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="form-group">
            <label>Tavsif:</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows="3"
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-success">
              <FaPlus /> {editingProduct ? 'Saqlash' : 'Qo\'shish'}
            </button>
            {editingProduct && (
              <button type="button" onClick={handleCancel} className="btn btn-danger">
                Bekor qilish
              </button>
            )}
          </div>
        </form>
      </div>

      <h3>Mahsulotlar ro'yxati</h3>
      
      <table className="products-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nomi</th>
            <th>Narxi</th>
            <th>Kategoriya</th>
            <th>Harakatlar</th>
          </tr>
        </thead>
        <tbody>
          {products.map(product => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>${product.price}</td>
              <td>{product.category}</td>
              <td>
                <button onClick={() => handleEdit(product)} className="btn-edit">
                  <FaEdit /> Tahrirlash
                </button>
                <button onClick={() => handleDelete(product.id)} className="btn-delete">
                  <FaTrash /> O'chirish
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminPanel;