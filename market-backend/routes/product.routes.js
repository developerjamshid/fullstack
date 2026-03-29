const express = require('express');
const router = express.Router();
const productController = require('../controllers//product.controller');

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Mahsulotlar API
 */

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Barcha mahsulotlar ro'yxati
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Sahifa raqami
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Har sahifadagi mahsulotlar soni
 *       - in: query
 *         name: category
 *         schema:
 *           type: integer
 *         description: Kategoriya ID si bo'yicha filter
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Minimal narx
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Maksimal narx
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Mahsulot nomi bo'yicha qidiruv
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [price, rating, createdAt]
 *           default: createdAt
 *         description: Saralash maydoni
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *         description: Saralash tartibi
 *     responses:
 *       200:
 *         description: Mahsulotlar ro'yxati
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     products:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Product'
 *                     total:
 *                       type: integer
 *                     currentPage:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 */
router.get('/', productController.getProducts);

/**
 * @swagger
 * /products/featured:
 *   get:
 *     summary: Mashhur mahsulotlar
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 8
 *         description: Nechta mahsulot olish
 *     responses:
 *       200:
 *         description: Mashhur mahsulotlar ro'yxati
 */
router.get('/featured', productController.getFeaturedProducts);

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Mahsulotni ID bo'yicha olish
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Mahsulot ID si
 *     responses:
 *       200:
 *         description: Mahsulot ma'lumotlari
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Mahsulot topilmadi
 */
router.get('/:id', productController.getProductById);

/**
 * @swagger
 * /products:
 *   post:
 *     summary: Yangi mahsulot qo'shish (Admin uchun)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - categoryId
 *             properties:
 *               name:
 *                 type: string
 *                 example: "iPhone 15 Pro Max"
 *               description:
 *                 type: string
 *                 example: "Apple flagship smartfoni"
 *               price:
 *                 type: number
 *                 example: 1299.99
 *               discountPrice:
 *                 type: number
 *                 example: 1099.99
 *               stock:
 *                 type: integer
 *                 example: 50
 *               categoryId:
 *                 type: integer
 *                 example: 1
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *               isFeatured:
 *                 type: boolean
 *                 default: false
 *     responses:
 *       201:
 *         description: Mahsulot yaratildi
 *       400:
 *         description: Validatsiya xatosi
 */
router.post('/', productController.createProduct);

/**
 * @swagger
 * /products/{id}:
 *   put:
 *     summary: Mahsulotni yangilash (Admin uchun)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               description:
 *                 type: string
 *               stock:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Mahsulot yangilandi
 */
router.put('/:id', productController.updateProduct);

/**
 * @swagger
 * /products/{id}:
 *   delete:
 *     summary: Mahsulotni o'chirish (Admin uchun)
 *     tags: [Admin]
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
 *         description: Mahsulot o'chirildi
 */
router.delete('/:id', productController.deleteProduct);

module.exports = router;