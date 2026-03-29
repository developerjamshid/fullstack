const { User, Order, Cart } = require("../models");
const { validateUser } = require("../validation/userValidation");
const { Op } = require("sequelize");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const generateToken = (user) => {
    return jwt.sign(
        { 
            id: user.id, 
            email: user.email, 
            role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
    );
};

exports.createUser = async (req, res) => {
    try {
        const { error } = validateUser(req.body);
        if (error) return res.status(400).send(error.details[0].message);

        const existingUser = await User.findOne({ 
            where: { email: req.body.email } 
        });
        
        if (existingUser) {
            return res.status(400).send("Bu email allaqachon ro'yxatdan o'tgan");
        }

        const user = await User.create(req.body);
        await Cart.create({ userId: user.id });
        
        const token = generateToken(user);
        const userData = user.toJSON();
        delete userData.password;

        res.status(201).send({
            user: userData,
            token
        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ 
            where: { email },
            include: [
                {
                    model: Cart,
                    as: 'cart'
                }
            ]
        });

        if (!user) {
            return res.status(401).send("Email yoki parol noto'g'ri");
        }

        const isValidPassword = await user.comparePassword(password);
        if (!isValidPassword) {
            return res.status(401).send("Email yoki parol noto'g'ri");
        }

        await user.update({ lastLogin: new Date() });
        const token = generateToken(user);

        const userData = user.toJSON();
        delete userData.password;

        res.status(200).send({
            user: userData,
            token
        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password', 'refreshToken'] },
            order: [['createdAt', 'DESC']]
        });
        res.status(200).send(users);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id, {
            attributes: { exclude: ['password', 'refreshToken'] },
            include: [
                {
                    model: Order,
                    as: 'orders',
                    limit: 5,
                    order: [['createdAt', 'DESC']]
                },
                {
                    model: Cart,
                    as: 'cart',
                    include: [
                        {
                            association: 'products'
                        }
                    ]
                }
            ]
        });

        if (!user) return res.status(404).send("Foydalanuvchi topilmadi");
        res.status(200).send(user);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        if (req.body.password) {
            const { error } = validateUser(req.body);
            if (error) return res.status(400).send(error.details[0].message);
        }

        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).send("Foydalanuvchi topilmadi");

        if (req.body.email && req.body.email !== user.email) {
            const existingUser = await User.findOne({ 
                where: { email: req.body.email } 
            });
            
            if (existingUser) {
                return res.status(400).send("Bu email allaqachon ishlatilgan");
            }
        }

        await user.update(req.body);

        const updatedUser = await User.findByPk(req.params.id, {
            attributes: { exclude: ['password', 'refreshToken'] }
        });

        res.status(200).send(updatedUser);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).send("Foydalanuvchi topilmadi");

        if (user.role === 'admin' && req.user.id === user.id) {
            return res.status(400).send("Admin o'zini o'chira olmaydi");
        }

        await user.destroy();
        res.status(200).send({ message: "Foydalanuvchi muvaffaqiyatli o'chirildi" });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.searchUsers = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).send("Qidiruv so'zi kiritilmagan");
        }

        const users = await User.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.iLike]: `%${q}%` } },
                    { email: { [Op.iLike]: `%${q}%` } },
                    { phone: { [Op.iLike]: `%${q}%` } }
                ]
            },
            attributes: { exclude: ['password', 'refreshToken'] },
            limit: 20
        });

        res.status(200).send(users);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return res.status(400).send("Eski va yangi parol kiritilishi kerak");
        }

        if (newPassword.length < 6) {
            return res.status(400).send("Yangi parol kamida 6 belgidan iborat bo'lishi kerak");
        }

        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).send("Foydalanuvchi topilmadi");

        const isValidPassword = await user.comparePassword(oldPassword);
        if (!isValidPassword) {
            return res.status(401).send("Eski parol noto'g'ri");
        }

        user.password = newPassword;
        await user.save();

        res.status(200).send({ message: "Parol muvaffaqiyatli o'zgartirildi" });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};