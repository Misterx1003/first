
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

// Завантажуємо налаштування backend/.env
require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

const Product = require("../models/Product");

// Шлях до старого JSON-файлу
const productsPath = path.resolve(
  __dirname,
  "../../src/products/products.json"
);

async function importProducts() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("Не знайдено MONGODB_URI у backend/.env");
    }

    if (!fs.existsSync(productsPath)) {
      throw new Error("Не знайдено файл products.json");
    }

    const products = JSON.parse(
      fs.readFileSync(productsPath, "utf8")
    );

    if (!Array.isArray(products) || products.length !== 19) {
      throw new Error(
        `Очікувалося 19 товарів, отримано: ${
          Array.isArray(products) ? products.length : "невідомо"
        }`
      );
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Atlas підключено!");

    // Переконуємося, що індекси моделі створені
    await Product.init();

    const operations = products.map((p) => ({
      updateOne: {
        filter: { legacyId: p.id },

        // Заповнюємо дані лише для нових записів.
        // Повторний запуск не перезапише ручні зміни.
        update: {
          $setOnInsert: {
            legacyId: p.id,
            name: p.name,
            price: p.price,
            image: p.img || "",
            description: p.desc || "",
            category: p.category || "",
            link: p.link || "",
            rating: 4.5,
            inStock: true,
          },
        },

        upsert: true,
      },
    }));

    const result = await Product.bulkWrite(operations);

    console.log("--------------------------------");
    console.log("ІМПОРТ ЗАВЕРШЕНО!");
    console.log("Товарів у JSON:", products.length);
    console.log("Додано нових:", result.upsertedCount);
    console.log("Вже існувало:", result.matchedCount);
    console.log("--------------------------------");

    const total = await Product.countDocuments();

    console.log("Усього товарів у MongoDB:", total);
  } catch (error) {
    console.error("ПОМИЛКА ІМПОРТУ:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

importProducts();
