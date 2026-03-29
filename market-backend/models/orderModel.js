const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    orderNumber: {
        type: DataTypes.STRING(50),
        unique: true,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    items: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    subtotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    discount: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    shippingCost: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    total: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM(
            'pending',
            'processing',
            'shipped',
            'delivered',
            'cancelled',
            'refunded'
        ),
        defaultValue: 'pending'
    },
    paymentMethod: {
        type: DataTypes.ENUM('cash', 'card', 'transfer'),
        allowNull: false
    },
    paymentStatus: {
        type: DataTypes.ENUM('pending', 'paid', 'failed', 'refunded'),
        defaultValue: 'pending'
    },
    shippingAddress: {
        type: DataTypes.JSONB,
        allowNull: false
    },
    billingAddress: {
        type: DataTypes.JSONB
    },
    phoneNumber: {
        type: DataTypes.STRING(20),
        allowNull: false
    },
    notes: {
        type: DataTypes.TEXT
    },
    deliveredAt: {
        type: DataTypes.DATE
    },
    cancelledAt: {
        type: DataTypes.DATE
    }
}, {
    timestamps: true,
    hooks: {
        beforeCreate: (order) => {
            // Generate unique order number
            const date = new Date();
            const year = date.getFullYear().toString().slice(-2);
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
            order.orderNumber = `ORD-${year}${month}${day}-${random}`;
        }
    }
});

module.exports = Order;