const Joi = require('joi');

const validateOrder = (order) => {
    const schema = Joi.object({
        items: Joi.array().items(
            Joi.object({
                productId: Joi.number().integer().required(),
                name: Joi.string().required(),
                price: Joi.number().min(0).required(),
                quantity: Joi.number().integer().min(1).required(),
                image: Joi.string().uri()
            })
        ).min(1).required(),
        paymentMethod: Joi.string().valid('cash', 'card', 'transfer').required(),
        shippingAddress: Joi.object({
            fullName: Joi.string().required(),
            address: Joi.string().required(),
            city: Joi.string().required(),
            zipCode: Joi.string(),
            country: Joi.string().default('Uzbekistan')
        }).required(),
        phoneNumber: Joi.string().required(),
        notes: Joi.string(),
        couponCode: Joi.string()
    });

    return schema.validate(order);
};

module.exports = {
    validateOrder
};