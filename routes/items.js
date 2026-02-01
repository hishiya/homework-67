const { Router } = require('express');
const { ObjectId } = require('mongodb');
const { getDB } = require('../db/connection');

const router = Router();

router.post('/', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');
        const newItem = req.body;
        const result = await collection.insertOne(newItem);
        res.status(201).json({ message: 'Item created', itemId: result.insertedId });
    } catch (error) {
        res.status(500).json({ message: 'Error creating item', error: error.message });
    }
})

router.post('/many', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');

        const newItems = req.body;
        const result = await collection.insertMany(newItems);
        res.status(201).json({ message: `Успішно створено ${result.insertedCount} документів.`, insertedIds: result.insertedIds });

    } catch (error) {
        res.status(500).json({ message: 'Error creating items', error: error.message });
    }
})

router.get('/', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');
        let projection = {};

        if (req.query.fields) {
            const fields = req.query.fields.split(',')

            fields.forEach(field => {
                projection[field.trim()] = 1;
            })
        }

        const items = await collection.find({}, { projection }).toArray();
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching items', error: error.message });
    }
})


router.get('/stream', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');

        const cursor = collection.find();
        const items = [];

        while (await cursor.hasNext()) {
            const doc = await cursor.next();
            items.push(doc);
        }

        res.json({
            message: 'Items fetched using cursor',
            count: items.length,
            items: items
        })
    } catch (error) {
        res.status(500).json({ message: 'Error fetching items with cursor', error: error.message });
    }
})

router.get('/batch', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');

        const batchSize = parseInt(req.query.batchSize) || 10; // Розмір пакету
        const cursor = collection.find(); // Отримуємо курсор
        const items = [];
        let count = 0;

        while (await cursor.hasNext() && count < batchSize) {
            const doc = await cursor.next(); // Отримуємо наступний документ
            items.push(doc); // Додаємо документ в масив
            count++; // Збільшуємо лічильник
        }

        res.json({
            message: `Items fetched in batches of ${batchSize}`,
            count: items.length,
            items: items
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching items in batches', error: error.message });
    }
})

router.get('/stats', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');

        const stats = await collection.aggregate([
            {
                $group: {
                    _id: null,
                    totalItems: { $sum: 1 },
                    averagePrice: { $avg: "$price" },
                    totalValue: { $sum: "$price" },
                    minPrice: { $min: "$price" },
                    maxPrice: { $max: "$price" },
                    categories: { $addToSet: "$category" }
                }
            },

            {
                $project: {
                    _id: 0,
                    totalItems: 1,
                    averagePrice: { $round: ["$averagePrice", 2] },
                    totalValue: 1,
                    minPrice: 1,
                    maxPrice: 1,
                    uniqueCategories: { $size: "$categories" },
                    categories: 1
                }
            }
        ]).toArray();

        res.json({
            message: 'Collection statistics',
            stats: stats[0] || {
                totalItems: 0,
                averagePrice: 0,
                totalValue: 0,
                minPrice: 0,
                maxPrice: 0,
                uniqueCategories: 0,
                categories: []
            }
        })
    } catch (error) {
        res.status(500).json({ message: 'Error fetching collection statistics', error: error.message });
    }
})

router.get('/stats/by-category', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');

        const stats = await collection.aggregate([
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 },
                    averagePrice: { $avg: "$price" },
                    totalValue: { $sum: "$price" },
                    items: { $push: "$name" }
                }
            },
            {
                $sort: { count: -1 }
            },
            {
                $project: {
                    _id: 0,
                    category: "$_id",
                    count: 1,
                    averagePrice: { $round: ["$averagePrice", 2] },
                    totalValue: 1,
                    items: 1
                }
            }
        ]).toArray();

        res.json({
            message: 'Statistics by category',
            categoriesCount: stats.length,
            stats: stats
        });
    } catch (error) {
        res.status(500).json({ message: 'Error calculating stats', error: error.message });
    }
    }
)

router.get('/:id', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');

        const id = new ObjectId(req.params.id);
        const item = await collection.findOne({ _id: id });

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        res.json(item);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching item', error: error.message });
    }
})

router.put('/:id', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');

        const id = new ObjectId(req.params.id);
        const updatedItem = req.body;

        const result = await collection.updateOne(
            { _id: id },
            { $set: updatedItem }
        )

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Item not found' });
        }
        res.json({
            message: 'Item updated',
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        res.status(500).json({ message: 'Error updating item', error: error.message });
    }
})

router.put('/', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');

        const { filter, update } = req.body;

        const result = await collection.updateMany(
            filter,
            { $set: update }
        );

        res.json({
            message: `Updated ${result.modifiedCount} items`,
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount
        })
    } catch (error) {
        res.status(500).json({ message: 'Error updating items', error: error.message });
    }
})

router.put('/:id/replace', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');

        const id = new ObjectId(req.params.id);
        const newDocument = req.body;

        const result = await collection.replaceOne(
            { _id: id },
            newDocument
        )

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Item not found' });
        }
        res.json({
            message: 'Item replaced',
        })
    } catch (error) {
        res.status(500).json({ message: 'Error replacing item', error: error.message });
    }
})

router.delete('/:id', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items')
        const id = new ObjectId(req.params.id);

        const result = await collection.deleteOne({ _id: id });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Item not found' });
        }

        res.json({ message: 'Item deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting item', error: error.message });
    }
})

router.delete('/', async (req, res) => {
    try {
        const db = getDB();
        const collection = db.collection('items');

        const filter = req.body;

        if (Object.keys(filter).length === 0) {
            return res.status(400).json({ error: 'Filter cannot be empty (defense from accidental deletion)' });
        }

        const result = await collection.deleteMany(filter)

        res.json({
            message: `Deleted ${result.deletedCount} items`,
            deletedCount: result.deletedCount
        })
    } catch (error) {
        res.status(500).json({ message: 'Error deleting items', error: error.message });
    }
})

module.exports = router;