const { sequelize, Product, Category, User } = require('./models');
const bcrypt = require('bcrypt');

async function seed() {
    try {
        console.log('🌱 Ma\'lumotlar yuklanmoqda...');

        // Admin user yaratish
        const [admin, adminCreated] = await User.findOrCreate({
            where: { email: 'admin@admin.com' },
            defaults: {
                name: 'Admin',
                password: await bcrypt.hash('admin123', 10),
                role: 'admin'
            }
        });
        console.log(adminCreated ? '✅ Admin yaratildi' : '✅ Admin allaqachon mavjud');

        // Kategoriyalar
        const [cat1, cat1Created] = await Category.findOrCreate({
            where: { name: 'Elektronika' },
            defaults: { 
                name: 'Elektronika',
                slug: 'elektronika',
                description: 'Elektronika mahsulotlari'
            }
        });
        
        const [cat2, cat2Created] = await Category.findOrCreate({
            where: { name: 'Kitoblar' },
            defaults: { 
                name: 'Kitoblar',
                slug: 'kitoblar',
                description: 'Kitoblar'
            }
        });
        
        const [cat3, cat3Created] = await Category.findOrCreate({
            where: { name: 'Kiyim' },
            defaults: { 
                name: 'Kiyim',
                slug: 'kiyim',
                description: 'Kiyimlar'
            }
        });
        
        const [cat4, cat4Created] = await Category.findOrCreate({
            where: { name: 'Sport' },
            defaults: { 
                name: 'Sport',
                slug: 'sport',
                description: 'Sport buyumlari'
            }
        });
        
        console.log('✅ Kategoriyalar yaratildi');

        // Mahsulotlar sonini tekshirish
        const productCount = await Product.count();
        
        if (productCount === 0) {
            // Mahsulotlar qo'shish
            await Product.bulkCreate([
                {
                    name: 'iPhone 15 Pro Max',
                    price: 1299.99,
                    description: '6.7 dyuym, A17 Pro chip, 5G, Titan korpus',
                    categoryId: cat1.id,
                    stock: 15,
                    images: ['iphone15.jpg'],
                    rating: 4.8,
                    isFeatured: true
                },
                {
                    name: 'Samsung Galaxy S24 Ultra',
                    price: 1199.99,
                    description: '6.8 dyuym, Snapdragon 8 Gen 3, 200MP kamera',
                    categoryId: cat1.id,
                    stock: 12,
                    images: ['s24.jpg'],
                    rating: 4.7,
                    isFeatured: true
                },
                {
                    name: 'MacBook Pro 16',
                    price: 2499.99,
                    description: 'M3 Pro chip, 18GB RAM, 512GB SSD',
                    categoryId: cat1.id,
                    stock: 8,
                    images: ['macbook.jpg'],
                    rating: 4.9,
                    isFeatured: true
                },
                {
                    name: 'Java dasturlash',
                    price: 29.99,
                    description: 'Java 17, OOP, Multithreading, Collections',
                    categoryId: cat2.id,
                    stock: 50,
                    images: ['java.jpg'],
                    rating: 4.5
                },
                {
                    name: 'Python asoslari',
                    price: 24.99,
                    description: 'Python 3, Django, Flask, Data Science',
                    categoryId: cat2.id,
                    stock: 45,
                    images: ['python.jpg'],
                    rating: 4.6
                },
                {
                    name: 'JavaScript: The Good Parts',
                    price: 19.99,
                    description: 'JavaScript kitobi',
                    categoryId: cat2.id,
                    stock: 30,
                    images: ['js.jpg'],
                    rating: 4.4
                },
                {
                    name: 'Sport kiyim',
                    price: 39.99,
                    description: 'Sport kostyum',
                    categoryId: cat3.id,
                    stock: 25,
                    images: ['sportwear.jpg'],
                    rating: 4.3
                },
                {
                    name: 'Futbol to\'pi',
                    price: 49.99,
                    description: 'Professional, 5 raqam, FIFA approved',
                    categoryId: cat4.id,
                    stock: 100,
                    images: ['ball.jpg'],
                    rating: 4.4,
                    isFeatured: true
                },
                {
                    name: 'Tennis raketkasi',
                    price: 89.99,
                    description: 'Professional tennis raketkasi',
                    categoryId: cat4.id,
                    stock: 20,
                    images: ['tennis.jpg'],
                    rating: 4.7
                }
            ]);
            console.log('✅ Mahsulotlar yaratildi');
        } else {
            console.log('✅ Mahsulotlar allaqachon mavjud');
        }

        console.log('🎉 Barcha ma\'lumotlar muvaffaqiyatli yuklandi!');
        console.log('📊 Statistik:');
        console.log(`   - Foydalanuvchilar: ${await User.count()}`);
        console.log(`   - Kategoriyalar: ${await Category.count()}`);
        console.log(`   - Mahsulotlar: ${await Product.count()}`);

    } catch (error) {
        console.error('❌ Xatolik:', error);
    } finally {
        await sequelize.close();
        console.log('🔌 Database ulanishi yopildi');
    }
}

seed();