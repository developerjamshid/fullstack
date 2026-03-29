import React, { useState, useEffect } from 'react';
import { productsAPI, categoriesAPI, cartAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import './Home.css';

function Home() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [featured, setFeatured] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState({
        page: 1,
        limit: 12,
        category: '',
        search: '',
        sort: 'createdAt',
        order: 'DESC'
    });
    const [pagination, setPagination] = useState({
        total: 0,
        currentPage: 1,
        totalPages: 1
    });

    useEffect(() => {
        console.log(' Home component yuklandi');
        loadCategories();
        loadFeatured();
    }, []);

    useEffect(() => {
        console.log(' Filters o\'zgardi:', filters);
        loadProducts();
    }, [filters]);

    const loadCategories = async () => {
        try {
            console.log(' Kategoriyalar yuklanmoqda...');
            const data = await categoriesAPI.getAll();
            console.log(' Kategoriyalar javobi:', data);
            setCategories(data.data || []);
        } catch (err) {
            console.error(' Kategoriya xatosi:', err);
        }
    };

    const loadFeatured = async () => {
        try {
            console.log('Featured mahsulotlar yuklanmoqda...');
            const data = await productsAPI.getFeatured(4);
            console.log(' Featured javobi:', data);
            setFeatured(data.data || []);
        } catch (err) {
            console.error(' Featured xatosi:', err);
        }
    };

    const loadProducts = async () => {
        try {
            setLoading(true);
            console.log('📥 Mahsulotlar yuklanmoqda... Filters:', filters);
            
            const data = await productsAPI.getAll(filters);
            console.log(' Mahsulotlar javobi:', data);
            
            // Ma'lumotlar strukturasini tekshirish
            console.log(' data.data:', data.data);
            console.log(' data.data.products:', data.data?.products);
            console.log(' products turi:', Array.isArray(data.data?.products) ? 'Array' : typeof data.data?.products);
            console.log(' products uzunligi:', data.data?.products?.length);
            
            if (data.data && Array.isArray(data.data.products)) {
                setProducts(data.data.products);
                setPagination({
                    total: data.data.total || 0,
                    currentPage: data.data.currentPage || 1,
                    totalPages: data.data.totalPages || 1
                });
                console.log(' Mahsulotlar o\'rnatildi:', data.data.products.length);
            } else {
                console.warn(' Mahsulotlar array emas yoki yo\'q');
                setProducts([]);
            }
            
            setError('');
        } catch (err) {
            console.error(' Mahsulot yuklash xatosi:', err);
            setError(err.message || 'Mahsulotlarni yuklashda xatolik');
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        setFilters(prev => ({ ...prev, page: newPage }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleAddToCart = async (product) => {
        try {
            console.log(' Savatchaga qo\'shish:', product);
            await cartAPI.addItem(product.id, 1);
            alert(`${product.name} savatchaga qo'shildi!`);
        } catch (err) {
            console.error(' Savatcha xatosi:', err);
            alert('Savatchaga qo\'shishda xatolik');
        }
    };

    if (loading && products.length === 0) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Yuklanmoqda...</p>
            </div>
        );
    }

    return (
        <div className="home">
            {/* Debug ma'lumot */}
            <div style={{ background: '#f0f0f0', padding: '10px', margin: '10px', borderRadius: '5px' }}>
                <p><strong>Debug:</strong></p>
                <p>Mahsulotlar soni: {products.length}</p>
                <p>Featured soni: {featured.length}</p>
                <p>Kategoriyalar soni: {categories.length}</p>
                {error && <p style={{ color: 'red' }}>Xatolik: {error}</p>}
            </div>

            {/* Featured Products */}
            {featured.length > 0 ? (
                <section className="featured-section">
                    <h2 className="section-title">Mashhur mahsulotlar</h2>
                    <div className="featured-grid">
                        {featured.map(product => (
                            <div key={product.id} className="featured-card">
                                <img 
                                    src={product.images?.[0] || ''} 
                                    alt={product.name} 
                                    onError={(e) => e.target.src = ''}
                                />
                                <h3>{product.name}</h3>
                                <p className="price">${product.price}</p>
                                <button onClick={() => handleAddToCart(product)}>
                                    Savatchaga
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            ) : (
                <p style={{ textAlign: 'center' }}>Featured mahsulotlar yo'q</p>
            )}

            {/* All Products */}
            <section className="products-section">
                <h2 className="section-title">Barcha mahsulotlar</h2>
                
                {products.length > 0 ? (
                    <div className="products-grid">
                        {products.map(product => (
                            <ProductCard 
                                key={product.id} 
                                product={product}
                                onAddToCart={handleAddToCart}
                            />
                        ))}
                    </div>
                ) : (
                    <p style={{ textAlign: 'center', padding: '20px' }}>
                        {loading ? 'Yuklanmoqda...' : 'Mahsulotlar yo\'q'}
                    </p>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className="pagination">
                        <button 
                            onClick={() => handlePageChange(pagination.currentPage - 1)}
                            disabled={pagination.currentPage === 1}
                        >
                            ← Oldingi
                        </button>
                        
                        <span>
                            {pagination.currentPage} / {pagination.totalPages}
                        </span>
                        
                        <button 
                            onClick={() => handlePageChange(pagination.currentPage + 1)}
                            disabled={pagination.currentPage === pagination.totalPages}
                        >
                            Keyingi →
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}

export default Home;