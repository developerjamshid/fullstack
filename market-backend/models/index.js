const sequelize = require('../config/database');
const User = require('./userModel');
const Product = require('./productModel');
const Category = require('./categoryModel');
const Order = require('./orderModel');
const Cart = require('./cartModel');

// Associations (Bog'lanishlar)
// User - Order (One-to-Many)
User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User - Cart (One-to-One)
User.hasOne(Cart, { foreignKey: 'userId', as: 'cart' });
Cart.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Category - Product (One-to-Many)
Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// Order - Product (Many-to-Many through Cart)
Order.belongsToMany(Product, { through: 'OrderItems', foreignKey: 'orderId', as: 'products' });
Product.belongsToMany(Order, { through: 'OrderItems', foreignKey: 'productId', as: 'orders' });

// Cart - Product (Many-to-Many through CartItems)
Cart.belongsToMany(Product, { through: 'CartItems', foreignKey: 'cartId', as: 'products' });
Product.belongsToMany(Cart, { through: 'CartItems', foreignKey: 'productId', as: 'carts' });

module.exports = {
    sequelize,
    User,
    Product,
    Category,
    Order,
    Cart
};