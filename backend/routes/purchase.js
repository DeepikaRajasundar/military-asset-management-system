const express = require('express');
const router = express.Router();
const Purchase = require('../models/Purchase');
const Inventory = require('../models/Inventory');
const Log = require('../models/Log');
const auth = require('../middlewares/auth');
const role = require('../middlewares/role');

// ✅ Test Route
router.get('/test', (req, res) => {
    res.send("Purchase route working");
});

// ✅ Add Purchase (Admin & Logistics only)
router.post('/', auth, role(['admin', 'logistics']), async (req, res) => {
    const { assetType, quantity } = req.body;
    const baseId = req.user.baseId;

    try {
        // Save purchase record
        const purchase = new Purchase({ baseId, assetType, quantity });
        await purchase.save();

        // Update inventory
        const inventory = await Inventory.findOne({ baseId, assetType });
        if (inventory) {
            inventory.purchases += quantity;
            inventory.closingBalance += quantity;
            await inventory.save();
        } else {
            await Inventory.create({
                baseId,
                assetType,
                purchases: quantity,
                closingBalance: quantity
            });
        }

        // Log the purchase
        await Log.create({
            action: 'PURCHASE_CREATED',
            userId: req.user.id,
            details: { baseId, assetType, quantity }
        });

        res.status(201).json({ message: 'Purchase recorded successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Purchase failed', error: err.message });
    }
});

// ✅ NEW: Get Summary of Purchases for Sidebar/Stats
router.get('/summary', auth, async (req, res) => {
    try {
        const baseId = req.user.baseId;
        const purchases = await Purchase.aggregate([
            { $match: { baseId } },
            {
                $group: {
                    _id: "$assetType",
                    totalQuantity: { $sum: "$quantity" },
                    count: { $sum: 1 }
                }
            }
        ]);

        res.json({
            summary: purchases.map(p => ({
                assetType: p._id,
                totalQuantity: p.totalQuantity,
                transactions: p.count
            }))
        });
    } catch (err) {
        res.status(500).json({ message: 'Error fetching summary', error: err.message });
    }
});

module.exports = router;
