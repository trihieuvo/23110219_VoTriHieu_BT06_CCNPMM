const cron = require('node-cron');
const Order = require('../models/Order');

const startCronJobs = () => {
    // Run every minute
    cron.schedule('* * * * *', async () => {
        try {
            const thirtyMinsAgo = new Date(Date.now() - 30 * 60000);
            
            const ordersToUpdate = await Order.find({
                status: 1,
                createdAt: { $lte: thirtyMinsAgo }
            });

            if (ordersToUpdate.length > 0) {
                const orderIds = ordersToUpdate.map(order => order._id);
                await Order.updateMany(
                    { _id: { $in: orderIds } },
                    { $set: { status: 2 } } // 2: Đã xác nhận
                );
                console.log(`CronJob: Auto-confirmed ${orderIds.length} orders.`);
            }
        } catch (error) {
            console.error('CronJob Error: ', error);
        }
    });
};

module.exports = {
    startCronJobs
};
