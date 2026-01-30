const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

let db;

async function connectDB() {
    try {
        await client.connect();
        db = client.db('homework-66')
        console.log('Успішно підключено до бази даних MongoDB');
        return db;
    } catch (error) {
        console.error('Помилка підключення до бази даних MongoDB:', error);
        process.exit(1);
    }
}

function getDB() {
    return db;
}

module.exports = { connectDB, getDB };
