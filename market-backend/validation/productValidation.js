const Joi = require('joi');

const validateProduct = (product) => {
    const schema = Joi.object({
        name: Joi.string().min(2).max(200).required(),
        description: Joi.string(),
        price: Joi.number().min(0).required(),
        discountPrice: Joi.number().min(0),
        stock: Joi.number().integer().min(0),
        images: Joi.array().items(Joi.string().uri()),
        thumbnail: Joi.string().uri(),
        categoryId: Joi.number().integer().required(),
        isFeatured: Joi.boolean(),
        isPublished: Joi.boolean(),
        tags: Joi.array().items(Joi.string()),
        specifications: Joi.object()
    });

    return schema.validate(product);
};

module.exports = {
    validateProduct
};