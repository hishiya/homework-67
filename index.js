require('dotenv').config();

const express = require('express');
const { connectDB } = require('./db/connection');
const itemsRouter = require('./routes/items');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        message: 'API is running',
        endpoints: {
            'GET /api/items': 'Отримати всі items (з проекцією: ?fields=name,price)',
            'GET /api/items/:id': 'Отримати один item за ID',
            'POST /api/items': 'Створити один item',
            'POST /api/items/many': 'Створити багато items',
            'PUT /api/items/:id': 'Оновити один item',
            'PUT /api/items': 'Оновити багато items',
            'PUT /api/items/:id/replace': 'Замінити item повністю',
            'DELETE /api/items/:id': 'Видалити один item',
            'DELETE /api/items': 'Видалити багато items'
        }
    });
});

app.use('/api/items', itemsRouter);



async function startServer() {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Сервер запущено на http://localhost:${PORT}`);
    });
}

startServer();