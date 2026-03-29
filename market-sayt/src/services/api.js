// Backend manzili
const API_URL = 'http://localhost:4001/api';

// Token olish
const getToken = () => localStorage.getItem('token');

// Headerlar
const getHeaders = () => ({
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': getToken() ? `Bearer ${getToken()}` : ''
});

// Response ni tekshirish
const handleResponse = async (response) => {
    if (response.status === 204) {
        return null;
    }
    
    const data = await response.json();
    
    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        throw {
            status: response.status,
            message: data.message || 'Xatolik yuz berdi'
        };
    }
    
    return data;
};

// Asosiy fetch funksiyasi
const fetchAPI = async (endpoint, options = {}) => {
    const url = `${API_URL}${endpoint}`;
    
    try {
        const response = await fetch(url, {
            ...options,
            headers: getHeaders(),
            credentials: 'include'
        });
        
        return await handleResponse(response);
    } catch (error) {
        console.error('API Error:', error);
        throw {
            message: 'Serverga ulanishda xatolik',
            error: error.message
        };
    }
};

//===========================================
// AUTH API
//===========================================
export const authAPI = {
    // Ro'yxatdan o'tish
    register: async (userData) => {
        return fetchAPI('/users/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    },

    // Kirish
    login: async (credentials) => {
        return fetchAPI('/users/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    },

    // Profil olish
    getProfile: async () => {
        return fetchAPI('/users/profile');
    },

    // Profil yangilash
    updateProfile: async (data) => {
        return fetchAPI('/users/profile', {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    // Parol o'zgartirish
    changePassword: async (userId, passwords) => {
        return fetchAPI(`/users/change-password/${userId}`, {
            method: 'PUT',
            body: JSON.stringify(passwords)
        });
    }
};

//===========================================
// PRODUCTS API
//===========================================
export const productsAPI = {
    // Barcha mahsulotlar
    getAll: async (params = {}) => {
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 10,
            ...(params.category && { category: params.category }),
            ...(params.search && { search: params.search }),
            ...(params.minPrice && { minPrice: params.minPrice }),
            ...(params.maxPrice && { maxPrice: params.maxPrice })
        });
        return fetchAPI(`/products?${query}`);
    },

    // Bitta mahsulot
    getById: async (id) => {
        return fetchAPI(`/products/${id}`);
    },

    // Mashhur mahsulotlar
    getFeatured: async (limit = 8) => {
        return fetchAPI(`/products/featured?limit=${limit}`);
    },

    // Admin: yangi mahsulot
    create: async (productData) => {
        return fetchAPI('/products', {
            method: 'POST',
            body: JSON.stringify(productData)
        });
    },

    // Admin: mahsulotni yangilash
    update: async (id, productData) => {
        return fetchAPI(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        });
    },

    // Admin: mahsulotni o'chirish
    delete: async (id) => {
        return fetchAPI(`/products/${id}`, {
            method: 'DELETE'
        });
    }
};

//===========================================
// CATEGORIES API
//===========================================
export const categoriesAPI = {
    // Barcha kategoriyalar
    getAll: async () => {
        return fetchAPI('/categories');
    },

    // Kategoriya bo'yicha
    getBySlug: async (slug) => {
        return fetchAPI(`/categories/${slug}`);
    },

    // Admin: yangi kategoriya
    create: async (categoryData) => {
        return fetchAPI('/categories', {
            method: 'POST',
            body: JSON.stringify(categoryData)
        });
    }
};

//===========================================
// CART API
//===========================================
export const cartAPI = {
    // Savatchani olish
    getCart: async () => {
        return fetchAPI('/cart');
    },

    // Mahsulot qo'shish
    addItem: async (productId, quantity = 1) => {
        return fetchAPI('/cart/add', {
            method: 'POST',
            body: JSON.stringify({ productId, quantity })
        });
    },

    // Mahsulot sonini o'zgartirish
    updateItem: async (productId, quantity) => {
        return fetchAPI(`/cart/item/${productId}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity })
        });
    },

    // Mahsulotni o'chirish
    removeItem: async (productId) => {
        return fetchAPI(`/cart/item/${productId}`, {
            method: 'DELETE'
        });
    },

    // Savatchani tozalash
    clearCart: async () => {
        return fetchAPI('/cart', {
            method: 'DELETE'
        });
    },

    // Kupon qo'llash
    applyCoupon: async (couponCode) => {
        return fetchAPI('/cart/apply-coupon', {
            method: 'POST',
            body: JSON.stringify({ couponCode })
        });
    }
};

//===========================================
// ORDERS API
//===========================================
export const ordersAPI = {
    // Buyurtma berish
    create: async (orderData) => {
        return fetchAPI('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
    },

    // Mening buyurtmalarim
    getMyOrders: async (page = 1, limit = 10) => {
        return fetchAPI(`/orders/my-orders?page=${page}&limit=${limit}`);
    },

    // Bitta buyurtma
    getById: async (id) => {
        return fetchAPI(`/orders/${id}`);
    },

    // Buyurtmani bekor qilish
    cancel: async (id) => {
        return fetchAPI(`/orders/${id}/cancel`, {
            method: 'PUT'
        });
    }
};

//===========================================
// ADMIN API
//===========================================
export const adminAPI = {
    // Foydalanuvchilar
    getUsers: async (page = 1, limit = 10) => {
        return fetchAPI(`/users?page=${page}&limit=${limit}`);
    },

    searchUsers: async (query) => {
        return fetchAPI(`/users/search?q=${query}`);
    },

    deleteUser: async (id) => {
        return fetchAPI(`/users/${id}`, {
            method: 'DELETE'
        });
    },

    // Buyurtmalar
    getAllOrders: async (page = 1, limit = 10, status = '') => {
        const query = new URLSearchParams({ page, limit });
        if (status) query.append('status', status);
        return fetchAPI(`/orders?${query}`);
    },

    // Mahsulotlar (productsAPI da bor)
};

//===========================================
// EXPORT
//===========================================
export default {
    auth: authAPI,
    products: productsAPI,
    categories: categoriesAPI,
    cart: cartAPI,
    orders: ordersAPI,
    admin: adminAPI
};