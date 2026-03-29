import React from 'react';
import { FaShoppingCart, FaHeart } from 'react-icons/fa';

function ProductCard({ product, onAddToCart, onToggleLike, isLiked }) {
    // Xavfsizlik uchun tekshirish
    if (!product) return null;

    // Price ni xavfsiz formatlash
    const formatPrice = (price) => {
        if (price === null || price === undefined) return '0.00';
        // Agar string bo'lsa, number ga o'tkazish
        const numPrice = typeof price === 'string' ? parseFloat(price) : price;
        // Agar NaN bo'lsa, 0 qaytarish
        return isNaN(numPrice) ? '0.00' : numPrice.toFixed(2);
    };

    // Rasm manzilini aniqlash
    const imageUrl = product.images?.[0] || product.image || ' ';
    
    // Kategoriya nomini aniqlash
    const categoryName = product.category?.name || product.category || 'Kategoriya yo\'q';

    return (
        <div className="product-card">
            <img 
                src={imageUrl}
                alt={product.name || 'Mahsulot'} 
                className="product-image"
                onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '';
                }}
            />
            <div className="product-info">
                <h3 className="product-name">{product.name || 'Noma\'lum mahsulot'}</h3>
                <p className="product-price">${formatPrice(product.price)}</p>
                <p className="product-category">{categoryName}</p>
                <p className="product-description">{product.description || ''}</p>
                
                <div className="product-actions">
                    <button 
                        onClick={() => onAddToCart && onAddToCart(product)}
                        className="btn btn-primary"
                    >
                        <FaShoppingCart /> Savatchaga
                    </button>
                    
                    {onToggleLike && (
                        <button 
                            onClick={() => onToggleLike(product)}
                            className={`btn btn-like ${isLiked ? 'active' : ''}`}
                        >
                            <FaHeart /> {isLiked ? 'Sevimli' : 'Sevimlilarga'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProductCard;