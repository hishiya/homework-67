# REST API для роботи з товарами

Цей проект реалізує REST API для роботи з базою даних MongoDB. API дозволяє виконувати CRUD-операції (створення, читання, оновлення, видалення) для колекції "items".

## Технології
- **Node.js**
- **Express.js**
- **MongoDB Atlas**
- **dotenv**

## Маршрути та методи

### 1. Створення даних

#### **POST /api/items**
- **Опис:** Додає один новий документ у колекцію `items`.
- **Метод MongoDB:** `insertOne()`
- **Приклад запиту:**
  ```json
  POST /api/items
  Content-Type: application/json

  {
      "name": "Laptop",
      "price": 25000,
      "category": "electronics"
  }
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Item created",
      "itemId": "<ID створеного документа>"
  }
  ```

#### **POST /api/items/many**
- **Опис:** Додає кілька нових документів у колекцію `items`.
- **Метод MongoDB:** `insertMany()`
- **Приклад запиту:**
  ```json
  POST /api/items/many
  Content-Type: application/json

  [
      { "name": "Phone", "price": 15000, "category": "electronics" },
      { "name": "Book", "price": 300, "category": "books" }
  ]
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Успішно створено 2 документів.",
      "insertedIds": {
          "0": "<ID першого документа>",
          "1": "<ID другого документа>"
      }
  }
  ```

### 2. Читання даних

#### **GET /api/items**
- **Опис:** Отримує всі документи з колекції `items`. Можна використовувати параметр `fields` для вибору полів.
- **Метод MongoDB:** `find()`
- **Приклад запиту:**
  ```
  GET /api/items?fields=name,price
  ```
- **Очікувана відповідь:**
  ```json
  [
      { "_id": "<ID>", "name": "Laptop", "price": 25000 },
      { "_id": "<ID>", "name": "Phone", "price": 15000 }
  ]
  ```

#### **GET /api/items/:id**
- **Опис:** Отримує один документ за його ID.
- **Метод MongoDB:** `findOne()`
- **Приклад запиту:**
  ```
  GET /api/items/64a7b135c755e7d1a30293d25
  ```
- **Очікувана відповідь:**
  ```json
  {
      "_id": "64a7b135c755e7d1a30293d25",
      "name": "Laptop",
      "price": 25000,
      "category": "electronics"
  }
  ```

### 3. Оновлення даних

#### **PUT /api/items/:id**
- **Опис:** Оновлює окремі поля одного документа за його ID.
- **Метод MongoDB:** `updateOne()`
- **Приклад запиту:**
  ```json
  PUT /api/items/64a7b135c755e7d1a30293d25
  Content-Type: application/json

  {
      "price": 22000
  }
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Item updated",
      "modifiedCount": 1
  }
  ```

#### **PUT /api/items**
- **Опис:** Оновлює кілька документів, які відповідають фільтру.
- **Метод MongoDB:** `updateMany()`
- **Приклад запиту:**
  ```json
  PUT /api/items
  Content-Type: application/json

  {
      "filter": { "category": "electronics" },
      "update": { "discount": 10 }
  }
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Updated 2 items",
      "matchedCount": 2,
      "modifiedCount": 2
  }
  ```

#### **PUT /api/items/:id/replace**
- **Опис:** Повністю замінює документ за його ID.
- **Метод MongoDB:** `replaceOne()`
- **Приклад запиту:**
  ```json
  PUT /api/items/64a7b135c755e7d1a30293d25/replace
  Content-Type: application/json

  {
      "name": "New Laptop",
      "price": 30000,
      "category": "electronics"
  }
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Item replaced"
  }
  ```

### 4. Видалення даних

#### **DELETE /api/items/:id**
- **Опис:** Видаляє один документ за його ID.
- **Метод MongoDB:** `deleteOne()`
- **Приклад запиту:**
  ```
  DELETE /api/items/64a7b135c755e7d1a30293d25
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Item deleted"
  }
  ```

#### **DELETE /api/items**
- **Опис:** Видаляє всі документи, які відповідають фільтру.
- **Метод MongoDB:** `deleteMany()`
- **Приклад запиту:**
  ```json
  DELETE /api/items
  Content-Type: application/json

  {
      "category": "books"
  }
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Deleted 1 items",
      "deletedCount": 1
  }
  ```

### 5. Нові маршрути з використанням курсорів та агрегаційних запитів

#### **GET /api/items/stream**
- **Опис:** Отримує всі документи з колекції `items` за допомогою курсора MongoDB.
- **Метод MongoDB:** `find()`
- **Логіка:**
  - Використовується курсор для ітерації через всі документи в колекції.
  - Документи додаються в масив `items` по одному, поки курсор не буде вичерпано.
- **Приклад запиту:**
  ```
  GET /api/items/stream
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Items fetched using cursor",
      "count": 3,
      "items": [
          { "_id": "64a7b135c755e7d1a30293d25", "name": "Laptop", "price": 25000, "category": "electronics" },
          { "_id": "64a7b135c755e7d1a30293d26", "name": "Phone", "price": 15000, "category": "electronics" },
          { "_id": "64a7b135c755e7d1a30293d27", "name": "Book", "price": 300, "category": "books" }
      ]
  }
  ```

#### **GET /api/items/batch**
- **Опис:** Отримує документи з колекції `items` пакетами.
- **Метод MongoDB:** `find()`
- **Логіка:**
  - Використовується курсор для ітерації через документи.
  - Кількість документів у пакеті визначається параметром `batchSize` (за замовчуванням 10).
- **Приклад запиту:**
  ```
  GET /api/items/batch?batchSize=2
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Items fetched in batches of 2",
      "count": 2,
      "items": [
          { "_id": "64a7b135c755e7d1a30293d25", "name": "Laptop", "price": 25000, "category": "electronics" },
          { "_id": "64a7b135c755e7d1a30293d26", "name": "Phone", "price": 15000, "category": "electronics" }
      ]
  }
  ```

#### **GET /api/items/stats**
- **Опис:** Повертає статистику для колекції `items`.
- **Метод MongoDB:** `aggregate()`
- **Логіка:**
  - Групує всі документи, обчислюючи загальну кількість, середню ціну, загальну вартість, мінімальну та максимальну ціну.
  - Визначає унікальні категорії та їх кількість.
- **Приклад запиту:**
  ```
  GET /api/items/stats
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Collection statistics",
      "stats": {
          "totalItems": 3,
          "averagePrice": 13433.33,
          "totalValue": 40300,
          "minPrice": 300,
          "maxPrice": 25000,
          "uniqueCategories": 2,
          "categories": ["electronics", "books"]
      }
  }
  ```

#### **GET /api/items/stats/by-category**
- **Опис:** Повертає статистику для кожної категорії в колекції `items`.
- **Метод MongoDB:** `aggregate()`
- **Логіка:**
  - Групує документи за категоріями.
  - Обчислює кількість документів, середню ціну, загальну вартість та список назв товарів у кожній категорії.
  - Сортує категорії за кількістю документів у порядку спадання.
- **Приклад запиту:**
  ```
  GET /api/items/stats/by-category
  ```
- **Очікувана відповідь:**
  ```json
  {
      "message": "Statistics by category",
      "categoriesCount": 2,
      "stats": [
          {
              "category": "electronics",
              "count": 2,
              "averagePrice": 20000,
              "totalValue": 40000,
              "items": ["Laptop", "Phone"]
          },
          {
              "category": "books",
              "count": 1,
              "averagePrice": 300,
              "totalValue": 300,
              "items": ["Book"]
          }
      ]
  }
  ```

---

## Інструкції з тестування нових маршрутів

1. **GET /api/items/stream**
   - Використовуйте Postman або curl для виконання запиту.
   - Переконайтеся, що всі документи з колекції повертаються у відповіді.
   - Перевірте, що кількість документів у відповіді відповідає кількості документів у базі даних.

2. **GET /api/items/batch**
   - Використовуйте параметр `batchSize` для тестування різних розмірів пакетів (наприклад, 5, 10, 20).
   - Переконайтеся, що кількість документів у відповіді не перевищує вказаний розмір пакета.

3. **GET /api/items/stats**
   - Перевірте, чи відповідають значення статистики (загальна кількість, середня ціна, мінімальна/максимальна ціна) даним у базі.
   - Додайте кілька нових документів і перевірте, чи оновлюється статистика.

4. **GET /api/items/stats/by-category**
   - Перевірте, чи правильно групуються документи за категоріями.
   - Переконайтеся, що статистика для кожної категорії відповідає даним у базі.
   - Додайте нові категорії та перевірте, чи вони з'являються у відповіді.

---

## Як запустити проект

1. Встановіть залежності:
   ```bash
   npm install
   ```

2. Створіть файл `.env` і додайте ваш MongoDB URI:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/homework66?retryWrites=true&w=majority
   PORT=3000
   ```

3. Запустіть сервер у режимі розробки:
   ```bash
   npm run dev
   ```

4. Сервер буде доступний за адресою:
   ```
   http://localhost:3000
   ```

---

## Тестування API

Ви можете використовувати **Postman**, **curl** або **Thunder Client** для тестування API. Приклади запитів наведені вище.