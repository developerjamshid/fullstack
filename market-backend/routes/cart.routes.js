const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');

/**
 * @swagger
 * tags:
 *   name: Cart
 *   description: Savatcha API (Autentifikatsiya talab qilinadi)
 */

/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Foydalanuvchi savatchasini ko'rish
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Savatcha ma'lumotlari
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Cart'
 */
router.get('/', cartController.getCart);

/**
 * @swagger
 * /cart/add:
 *   post:
 *     summary: Mahsulotni savatchaga qo'shish
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: integer
 *                 example: 1
 *               quantity:
 *                 type: integer
 *                 default: 1
 *                 example: 2
 *     responses:
 *       200:
 *         description: Mahsulot savatchaga qo'shildi
 *       404:
 *         description: Mahsulot topilmadi
 */
router.post('/add', cartController.addToCart);

/**
 * @swagger
 * /cart/item/{productId}:
 *   put:
 *     summary: Savatchadagi mahsulot sonini o'zgartirish
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *             properties:
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 3
 *     responses:
 *       200:
 *         description: Savatcha yangilandi
 *       404:
 *         description: Mahsulot savatchada topilmadi
 */
router.put('/item/:productId', cartController.updateCartItem);

/**
 * @swagger
 * /cart/item/{productId}:
 *   delete:
 *     summary: Mahsulotni savatchadan o'chirish
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Mahsulot savatchadan o'chirildi
 */
router.delete('/item/:productId', cartController.removeFromCart);

/**
 * @swagger
 * /cart:
 *   delete:
 *     summary: Savatchani tozalash
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Savatcha tozalandi
 */
router.delete('/', cartController.clearCart);

/**
 * @swagger
 * /cart/apply-coupon:
 *   post:
 *     summary: Kupon kodini qo'llash
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - couponCode
 *             properties:
 *               couponCode:
 *                 type: string
 *                 example: "WELCOME10"
 *     responses:
 *       200:
 *         description: Kupon qo'llandi
 *       400:
 *         description: Noto'g'ri kupon kodi
 */
router.post('/apply-coupon', cartController.applyCoupon);

module.exports = router;