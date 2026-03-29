const { Product, Category } = require("../models");
const { validateProduct } = require("../validation/productValidation");
const { Op } = require("sequelize");

exports.createProduct = async (req, res) => {
    try {
        const { error } = validateProduct(req.body);
        if (error) return res.status(400).send(error.details[0].message);

        const category = await Category.findByPk(req.body.categoryId);
        if (!category) return res.status(400).send("Kategoriya topilmadi");

        const product = await Product.create(req.body);
        res.status(201).send(product);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getProducts = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            category, 
            minPrice, 
            maxPrice,
            search,
            sort = 'createdAt',
            order = 'DESC'
        } = req.query;

        const offset = (page - 1) * limit;
        const where = {};

        if (category) {
            where.categoryId = category;
        }

        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) where.price[Op.gte] = minPrice;
            if (maxPrice) where.price[Op.lte] = maxPrice;
        }

        if (search) {
            where[Op.or] = [
                { name: { [Op.iLike]: `%${search}%` } },
                { description: { [Op.iLike]: `%${search}%` } },
                { tags: { [Op.overlap]: [search] } }
            ];
        }

        const products = await Product.findAndCountAll({
            where,
            include: [
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'name', 'slug']
                }
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [[sort, order]]
        });

        res.status(200).send({
            products: products.rows,
            total: products.count,
            currentPage: parseInt(page),
            totalPages: Math.ceil(products.count / limit)
        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id, {
            include: [
                {
                    model: Category,
                    as: 'category'
                }
            ]
        });

        if (!product) return res.status(404).send("Mahsulot topilmadi");
        res.status(200).send(product);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const { error } = validateProduct(req.body);
        if (error) return res.status(400).send(error.details[0].message);

        const product = await Product.findByPk(req.params.id);
        if (!product) return res.status(404).send("Mahsulot topilmadi");

        if (req.body.categoryId) {
            const category = await Category.findByPk(req.body.categoryId);
            if (!category) return res.status(400).send("Kategoriya topilmadi");
        }

        await product.update(req.body);

        const updatedProduct = await Product.findByPk(req.params.id, {
            include: [
                {
                    model: Category,
                    as: 'category'
                }
            ]
        });

        res.status(200).send(updatedProduct);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) return res.status(404).send("Mahsulot topilmadi");

        await product.destroy();
        res.status(200).send({ message: "Mahsulot muvaffaqiyatli o'chirildi" });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getFeaturedProducts = async (req, res) => {
    try {
        const { limit = 8 } = req.query;

        const products = await Product.findAll({
            where: { isFeatured: true, isPublished: true },
            include: [
                {
                    model: Category,
                    as: 'category'
                }
            ],
            limit: parseInt(limit),
            order: [['rating', 'DESC']]
        });

        res.status(200).send(products);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};