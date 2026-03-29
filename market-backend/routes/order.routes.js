const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');


/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Buyurtmalar API
 */

/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Yangi buyurtma yaratish
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *               - paymentMethod
 *               - shippingAddress
 *               - phoneNumber
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId:
 *                       type: integer
 *                     name:
 *                       type: string
 *                     price:
 *                       type: number
 *                     quantity:
 *                       type: integer
 *                     image:
 *                       type: string
 *               paymentMethod:
 *                 type: string
 *                 enum: [cash, card, transfer]
 *               shippingAddress:
 *                 type: object
 *                 properties:
 *                   fullName:
 *                     type: string
 *                   address:
 *                     type: string
 *                   city:
 *                     type: string
 *                   zipCode:
 *                     type: string
 *                   country:
 *                     type: string
 *               phoneNumber:
 *                 type: string
 *               notes:
 *                 type: string
 *               couponCode:
 *                 type: string
 *     responses:
 *       201:
 *         description: Buyurtma yaratildi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Order'
 *       400:
 *         description: Validatsiya xatosi
 */
router.post('/', orderController.createOrder);

/**
 * @swagger
 * /orders/my-orders:
 *   get:
 *     summary: Foydalanuvchining barcha buyurtmalari
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Buyurtmalar ro'yxati
 */
router.get('/my-orders', orderController.getUserOrders);

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: Buyurtma ma'lumotlarini olish
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Buyurtma ma'lumotlari
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Order'
 *       404:
 *         description: Buyurtma topilmadi
 */
router.get('/:id', orderController.getOrderById);

/**
 * @swagger
 * /orders/{id}/cancel:
 *   put:
 *     summary: Buyurtmani bekor qilish
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Buyurtma bekor qilindi
 *       400:
 *         description: Buyurtmani bekor qilish mumkin emas
 */
router.put('/:id/cancel', orderController.cancelOrder);

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Barcha buyurtmalar ro'yxati (Admin uchun)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, processing, shipped, delivered, cancelled]
 *         description: Holat bo'yicha filter
 *     responses:
 *       200:
 *         description: Buyurtmalar ro'yxati
 */
router.get('/',orderController.getAllOrders);


module.exports = router;