const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');

/**
 * @swagger
 * tags:
 *   name: Categories
 *   description: Kategoriyalar API
 */

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: "Barcha kategoriyalarni olish"
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: "Kategoriyalar ro'yxati"
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Category'
 */
router.get('/', categoryController.getCategories);

/**
 * @swagger
 * /categories/{slug}:
 *   get:
 *     summary: "Kategoriyani slug bo'yicha olish"
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: "Kategoriya slug (masalan: elektronika)"
 *     responses:
 *       200:
 *         description: "Kategoriya ma'lumotlari"
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       404:
 *         description: "Kategoriya topilmadi"
 */
router.get('/:slug', categoryController.getCategoryBySlug);

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: "Yangi kategoriya qo'shish (Admin uchun)"
 *     tags: [Categories]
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
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Elektronika"
 *               description:
 *                 type: string
 *                 example: "Elektronika mahsulotlari"
 *               image:
 *                 type: string
 *                 example: "https://example.com/image.jpg"
 *               parentId:
 *                 type: integer
 *                 nullable: true
 *                 example: null
 *     responses:
 *       201:
 *         description: "Kategoriya yaratildi"
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       400:
 *         description: "Xato so'rov"
 *       401:
 *         description: "Avtorizatsiyadan o'tilmagan"
 */
router.post('/', categoryController.createCategory);

module.exports = router;