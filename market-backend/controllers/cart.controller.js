const { Cart, Product } = require("../models");
const { Op } = require("sequelize");

const TEST_USER_ID = 1;

exports.getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({
            where: { userId: TEST_USER_ID }
        });

        if (!cart) {
            cart = await Cart.create({ 
                userId: TEST_USER_ID,
                items: [],
                totalItems: 0,
                subtotal: 0
            });
        }

        let items = cart.items;
        if (typeof items === 'string') {
            try {
                items = JSON.parse(items);
            } catch (e) {
                items = [];
            }
        }

        res.status(200).send({
            ...cart.toJSON(),
            items: items || []
        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!productId) {
            return res.status(400).send("Mahsulot ID si kiritilmagan");
        }

        const product = await Product.findByPk(productId);
        if (!product) {
            return res.status(404).send("Mahsulot topilmadi");
        }

        let cart = await Cart.findOne({ where: { userId: TEST_USER_ID } });
        
        if (!cart) {
            cart = await Cart.create({ 
                userId: TEST_USER_ID,
                items: []
            });
        }

        let cartItems = cart.items || [];
        if (typeof cartItems === 'string') {
            try {
                cartItems = JSON.parse(cartItems);
            } catch (e) {
                cartItems = [];
            }
        }

        const existingItemIndex = cartItems.findIndex(item => item.productId === productId);

        if (existingItemIndex !== -1) {
            cartItems[existingItemIndex].quantity += quantity;
        } else {
            cartItems.push({
                productId: product.id,
                name: product.name,
                price: parseFloat(product.price),
                image: product.images?.[0] || null,
                quantity: quantity
            });
        }

        const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        await cart.update({
            items: cartItems,
            totalItems: totalItems,
            subtotal: subtotal
        });

        res.status(200).send({
            ...cart.toJSON(),
            items: cartItems
        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.updateCartItem = async (req, res) => {
    try {
        const { productId } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity < 1) {
            return res.status(400).send("Quantity kamida 1 bo'lishi kerak");
        }

        const cart = await Cart.findOne({ where: { userId: TEST_USER_ID } });
        
        if (!cart) {
            return res.status(404).send("Savatcha topilmadi");
        }

        let cartItems = cart.items || [];
        if (typeof cartItems === 'string') {
            try {
                cartItems = JSON.parse(cartItems);
            } catch (e) {
                cartItems = [];
            }
        }

        const itemIndex = cartItems.findIndex(item => item.productId === parseInt(productId));

        if (itemIndex === -1) {
            return res.status(404).send("Mahsulot savatchada topilmadi");
        }

        cartItems[itemIndex].quantity = quantity;

        const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        await cart.update({
            items: cartItems,
            totalItems: totalItems,
            subtotal: subtotal
        });

        res.status(200).send({
            ...cart.toJSON(),
            items: cartItems
        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.removeFromCart = async (req, res) => {
    try {
        const { productId } = req.params;

        const cart = await Cart.findOne({ where: { userId: TEST_USER_ID } });
        
        if (!cart) {
            return res.status(404).send("Savatcha topilmadi");
        }

        let cartItems = cart.items || [];
        if (typeof cartItems === 'string') {
            try {
                cartItems = JSON.parse(cartItems);
            } catch (e) {
                cartItems = [];
            }
        }

        cartItems = cartItems.filter(item => item.productId !== parseInt(productId));

        const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        await cart.update({
            items: cartItems,
            totalItems: totalItems,
            subtotal: subtotal
        });

        res.status(200).send({
            ...cart.toJSON(),
            items: cartItems
        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ where: { userId: TEST_USER_ID } });
        
        if (!cart) {
            return res.status(404).send("Savatcha topilmadi");
        }

        await cart.update({
            items: [],
            totalItems: 0,
            subtotal: 0,
            couponCode: null,
            discount: 0
        });

        res.status(200).send({ message: "Savatcha tozalandi" });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.applyCoupon = async (req, res) => {
    try {
        const { couponCode } = req.body;

        const cart = await Cart.findOne({ where: { userId: TEST_USER_ID } });
        
        if (!cart) {
            return res.status(404).send("Savatcha topilmadi");
        }

        const validCoupons = {
            'WELCOME10': 10,
            'SALE20': 20,
            'FREESHIP': 0
        };

        if (!validCoupons[couponCode]) {
            return res.status(400).send("Noto'g'ri kupon kodi");
        }

        const discount = validCoupons[couponCode];
        
        await cart.update({
            couponCode,
            discount
        });

        res.status(200).send(cart);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};