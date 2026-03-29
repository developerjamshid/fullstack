const { Category, Product } = require("../models");
const { Op } = require("sequelize");

exports.createCategory = async (req, res) => {
    try {
        const { name, description, image, parentId } = req.body;

        if (!name) {
            return res.status(400).send("Kategoriya nomi kiritilishi kerak");
        }

        const category = await Category.create({
            name,
            description,
            image,
            parentId
        });

        res.status(201).send(category);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.findAll({
            where: { parentId: null },
            include: [
                {
                    model: Category,
                    as: 'subcategories',
                    include: [
                        {
                            model: Product,
                            as: 'products',
                            limit: 4
                        }
                    ]
                },
                {
                    model: Product,
                    as: 'products',
                    limit: 8
                }
            ]
        });

        res.status(200).send(categories);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getCategoryBySlug = async (req, res) => {
    try {
        const category = await Category.findOne({
            where: { slug: req.params.slug },
            include: [
                {
                    model: Category,
                    as: 'subcategories'
                },
                {
                    model: Product,
                    as: 'products',
                    where: { isPublished: true },
                    required: false
                }
            ]
        });

        if (!category) {
            return res.status(404).send("Kategoriya topilmadi");
        }

        res.status(200).send(category);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};