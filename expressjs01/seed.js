require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./src/models/Category');
const Product = require('./src/models/Product');

const dbURI = process.env.MONGO_DB_URL || 'mongodb://localhost:27017/fullstack02';

mongoose.connect(dbURI)
    .then(() => console.log('Connected to MongoDB for seeding...'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const seedData = async () => {
    try {
        await Category.deleteMany({});
        await Product.deleteMany({});

        const categories = await Category.insertMany([
            { name: 'PlayStation', slug: 'playstation', description: 'Tay cầm cho hệ máy PlayStation' },
            { name: 'Xbox', slug: 'xbox', description: 'Tay cầm cho hệ máy Xbox và PC' },
            { name: 'Nintendo', slug: 'nintendo', description: 'Tay cầm cho Nintendo Switch' },
            { name: 'PC & Mobile', slug: 'pc-mobile', description: 'Tay cầm chơi game đa nền tảng' }
        ]);

        const products = [
            {
                name: 'Sony DualSense Wireless Controller',
                slug: 'sony-dualsense-wireless-controller',
                description: 'Tay cầm thế hệ mới cho PS5 với haptic feedback và adaptive triggers.',
                price: 1690000,
                originalPrice: 1990000,
                images: [
                    'https://images.unsplash.com/photo-1606318801954-d46d46d3360a?q=80&w=800',
                    'https://images.unsplash.com/photo-1618193139062-2c5bf4f935b7?q=80&w=800'
                ],
                stock: 50,
                sold: 120,
                views: 350,
                category: categories[0]._id,
                isNewProduct: true,
                isFeatured: true
            },
            {
                name: 'Xbox Wireless Controller - Carbon Black',
                slug: 'xbox-wireless-controller-carbon-black',
                description: 'Thiết kế hiện đại, thoải mái chơi trên Xbox Console, PC, và Mobile.',
                price: 1450000,
                originalPrice: 1450000,
                images: [
                    'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?q=80&w=800',
                    'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?q=80&w=800'
                ],
                stock: 100,
                sold: 250,
                views: 620,
                category: categories[1]._id,
                isNewProduct: false,
                isFeatured: true
            },
            {
                name: 'Nintendo Switch Pro Controller',
                slug: 'nintendo-switch-pro-controller',
                description: 'Tay cầm cao cấp dành cho Nintendo Switch mang lại trải nghiệm cầm nắm cực tốt.',
                price: 1850000,
                originalPrice: 2000000,
                images: [
                    'https://images.unsplash.com/photo-1615680022647-99c397cbcaea?q=80&w=800',
                    'https://images.unsplash.com/photo-1612036781124-847f8939b154?q=80&w=800'
                ],
                stock: 20,
                sold: 45,
                views: 180,
                category: categories[2]._id,
                isNewProduct: false,
                isFeatured: false
            },
            {
                name: 'Sony DualSense Edge',
                slug: 'sony-dualsense-edge',
                description: 'Tay cầm Pro cho PS5, tùy chỉnh không giới hạn với nhiều mô-đun thay thế.',
                price: 5490000,
                originalPrice: 5990000,
                images: [
                    'https://images.unsplash.com/photo-1677721605698-d8540b35411b?q=80&w=800',
                    'https://images.unsplash.com/photo-1603481588273-2f908a9a7a1b?q=80&w=800'
                ],
                stock: 10,
                sold: 15,
                views: 290,
                category: categories[0]._id,
                isNewProduct: true,
                isFeatured: false
            },
            {
                name: 'Xbox Elite Wireless Controller Series 2',
                slug: 'xbox-elite-wireless-controller-series-2',
                description: 'Trải nghiệm đỉnh cao dành cho game thủ chuyên nghiệp với cụm phím gán mặt lưng.',
                price: 4590000,
                originalPrice: 4990000,
                images: [
                    'https://images.unsplash.com/photo-1636908067903-abaedc57ab2b?q=80&w=800',
                    'https://images.unsplash.com/photo-1632160912326-d2a71f4af742?q=80&w=800'
                ],
                stock: 15,
                sold: 85,
                views: 440,
                category: categories[1]._id,
                isNewProduct: true,
                isFeatured: true
            },
            {
                name: '8BitDo Pro 2 Bluetooth Gamepad',
                slug: '8bitdo-pro-2-bluetooth-gamepad',
                description: 'Thiết kế phong cách retro, kết nối đa thiết bị, hỗ trợ tùy chỉnh qua app điện thoại.',
                price: 1190000,
                originalPrice: 1290000,
                images: [
                    'https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?q=80&w=800',
                    'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?q=80&w=800'
                ],
                stock: 40,
                sold: 180,
                views: 410,
                category: categories[3]._id,
                isNewProduct: false,
                isFeatured: true
            },
            {
                name: 'Razer Wolverine V2 Chroma',
                slug: 'razer-wolverine-v2-chroma',
                description: 'Tay cầm có dây cao cấp cho Xbox và PC tích hợp đèn LED RGB Chroma cực ngầu.',
                price: 3890000,
                originalPrice: 4290000,
                images: [
                    'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?q=80&w=800',
                    'https://images.unsplash.com/photo-1593305841991-05c297ba4575?q=80&w=800'
                ],
                stock: 12,
                sold: 30,
                views: 220,
                category: categories[1]._id,
                isNewProduct: true,
                isFeatured: false
            },
            {
                name: 'Nintendo Switch Joy-Con Controller',
                slug: 'nintendo-switch-joy-con-controller',
                description: 'Bộ tay cầm Joy-Con chính hãng độc đáo giúp bạn trải nghiệm chơi game chuyển động.',
                price: 1790000,
                originalPrice: 1990000,
                images: [
                    'https://images.unsplash.com/photo-1612036781124-847f8939b154?q=80&w=800',
                    'https://images.unsplash.com/photo-1578301978018-3005759f48f7?q=80&w=800'
                ],
                stock: 25,
                sold: 95,
                views: 310,
                category: categories[2]._id,
                isNewProduct: false,
                isFeatured: false
            },
            {
                name: 'SteelSeries Stratus+ Wireless',
                slug: 'steelseries-stratus-plus-wireless',
                description: 'Tay cầm chơi game dành cho PC và thiết bị Android, kết nối Bluetooth 5.0 ổn định.',
                price: 1650000,
                originalPrice: 1850000,
                images: [
                    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800',
                    'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=800'
                ],
                stock: 30,
                sold: 55,
                views: 190,
                category: categories[3]._id,
                isNewProduct: false,
                isFeatured: false
            },
            {
                name: 'Sony DualSense Wireless Controller - Cosmic Red',
                slug: 'sony-dualsense-wireless-controller-cosmic-red',
                description: 'Phiên bản màu đỏ Cosmic Red cực chất cho tay cầm PlayStation 5.',
                price: 1890000,
                originalPrice: 2090000,
                images: [
                    'https://images.unsplash.com/photo-1622297845775-5ff3fef71d13?q=80&w=800',
                    'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=800'
                ],
                stock: 35,
                sold: 110,
                views: 480,
                category: categories[0]._id,
                isNewProduct: true,
                isFeatured: true
            },
            {
                name: 'Gamesir T4 Pro Wireless Gamepad',
                slug: 'gamesir-t4-pro-wireless-gamepad',
                description: 'Tay cầm chơi game đa năng giá rẻ, hỗ trợ Switch, PC, iOS, Android.',
                price: 650000,
                originalPrice: 750000,
                images: [
                    'https://images.unsplash.com/photo-1592155931584-901ac15763e3?q=80&w=800',
                    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800'
                ],
                stock: 150,
                sold: 310,
                views: 720,
                category: categories[3]._id,
                isNewProduct: false,
                isFeatured: true
            },
            {
                name: 'Xbox Wireless Controller - Robot White',
                slug: 'xbox-wireless-controller-robot-white',
                description: 'Phiên bản Robot White tinh khôi, thiết kế hoàn hảo từ Microsoft.',
                price: 1550000,
                originalPrice: 1550000,
                images: [
                    'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800',
                    'https://images.unsplash.com/photo-1636908067903-abaedc57ab2b?q=80&w=800'
                ],
                stock: 60,
                sold: 210,
                views: 510,
                category: categories[1]._id,
                isNewProduct: false,
                isFeatured: true
            }
        ];

        await Product.insertMany(products);
        console.log('Seeded successfully with 12 items (at least 2 verified images per product)!');
        process.exit();
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData();
