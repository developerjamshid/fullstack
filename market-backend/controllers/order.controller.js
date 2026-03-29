const { Order, User, Product } = require("../models");
const { validateOrder } = require("../validation/orderValidation");
const { Op } = require("sequelize");

exports.createOrder = async (req, res) => {
    try {
        const { error } = validateOrder(req.body);
        if (error) return res.status(400).send(error.details[0].message);

        const user = await User.findByPk(req.user.id);
        if (!user) return res.status(404).send("Foydalanuvchi topilmadi");

        const productIds = req.body.items.map(item => item.productId);
        const products = await Product.findAll({
            where: { id: { [Op.in]: productIds } }
        });

        if (products.length !== productIds.length) {
            return res.status(400).send("Ba'zi mahsulotlar topilmadi");
        }

        const subtotal = req.body.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = 0;
        const shippingCost = subtotal > 100 ? 0 : 5;
        const total = subtotal - discount + shippingCost;

        const order = await Order.create({
            userId: req.user.id,
            items: req.body.items,
            subtotal,
            discount,
            shippingCost,
            total,
            paymentMethod: req.body.paymentMethod,
            shippingAddress: req.body.shippingAddress,
            phoneNumber: req.body.phoneNumber,
            notes: req.body.notes
        });

        res.status(201).send(order);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getUserOrders = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const orders = await Order.findAndCountAll({
            where: { userId: req.user.id },
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['createdAt', 'DESC']]
        });

        res.status(200).send({
            orders: orders.rows,
            total: orders.count,
            currentPage: parseInt(page),
            totalPages: Math.ceil(orders.count / limit)
        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findOne({
            where: { 
                id: req.params.id,
                userId: req.user.id 
            },
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email', 'phone']
                }
            ]
        });

        if (!order) return res.status(404).send("Buyurtma topilmadi");
        res.status(200).send(order);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.cancelOrder = async (req, res) => {
    try {
        const order = await Order.findOne({
            where: { 
                id: req.params.id,
                userId: req.user.id 
            }
        });

        if (!order) return res.status(404).send("Buyurtma topilmadi");

        if (order.status !== 'pending') {
            return res.status(400).send("Bu buyurtmani bekor qilish mumkin emas");
        }

        await order.update({
            status: 'cancelled',
            cancelledAt: new Date()
        });

        res.status(200).send(order);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getAllOrders = async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;
        const offset = (page - 1) * limit;
        
        const where = {};
        if (status) where.status = status;
        
        const orders = await Order.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email', 'phone']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.status(200).send({
            orders: orders.rows,
            total: orders.count,
            currentPage: parseInt(page),
            totalPages: Math.ceil(orders.count / limit)
        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).send("Noto'g'ri status qiymati");
        }
        
        const order = await Order.findByPk(id);
        if (!order) return res.status(404).send("Buyurtma topilmadi");
        
        const updateData = { status };
        if (status === 'delivered') {
            updateData.deliveredAt = new Date();
        }
        
        await order.update(updateData);
        res.status(200).send(order);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.deleteOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await Order.findByPk(id);
        
        if (!order) return res.status(404).send("Buyurtma topilmadi");
        
        await order.destroy();
        res.status(200).send({ message: "Buyurtma o'chirildi" });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getOrderStats = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        const where = {};
        if (startDate && endDate) {
            where.createdAt = {
                [Op.between]: [new Date(startDate), new Date(endDate)]
            };
        }
        
        const totalOrders = await Order.count({ where });
        const totalRevenue = await Order.sum('total', { where });
        const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
        
        const statusStats = {};
        const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        for (const status of statuses) {
            statusStats[status] = await Order.count({ where: { ...where, status } });
        }
        
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);
            
            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);
            
            const dayOrders = await Order.count({
                where: {
                    ...where,
                    createdAt: {
                        [Op.between]: [date, nextDate]
                    }
                }
            });
            
            const dayRevenue = await Order.sum('total', {
                where: {
                    ...where,
                    createdAt: {
                        [Op.between]: [date, nextDate]
                    }
                }
            });
            
            last7Days.push({
                date: date.toISOString().split('T')[0],
                orders: dayOrders,
                revenue: dayRevenue || 0
            });
        }
        
        res.status(200).send({
            totalOrders,
            totalRevenue,
            averageOrderValue,
            statusStats,
            last7Days
        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};