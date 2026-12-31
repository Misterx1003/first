
const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const jwt = require("jsonwebtoken");

// =======================================
// Middleware verifyAdmin
// =======================================
function verifyAdmin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      message: "Токен не надано",
    });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, admin) => {
    if (err) {
      return res.status(403).json({
        message: "Невірний токен",
      });
    }

    if (admin.role !== "admin") {
      return res.status(403).json({
        message: "Доступ заборонено",
      });
    }

    req.admin = admin;
    next();
  });
}

// =======================================
// Форматування товару для frontend
// =======================================
function formatProduct(product) {
  const item = product.toObject
    ? product.toObject()
    : product;

  return {
    ...item,
    id: item.legacyId ?? String(item._id),
    img: item.image || "",
    desc: item.description || "",
  };
}

// =======================================
// PUBLIC: Отримати всі товари
// =======================================
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.json(products.map(formatProduct));
  } catch (err) {
    console.error("GET PRODUCTS ERROR:", err);

    res.status(500).json({
      error: "Помилка завантаження товарів",
    });
  }
});

// =======================================
// ADMIN: Створити товар
// =======================================
router.post("/", verifyAdmin, async (req, res) => {
  try {
    const {
      name,
      price,
      image,
      description,
      category,
      link,
      rating,
      inStock,
      legacyId,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Вкажіть назву товару",
      });
    }

    const numericPrice = Number(price);

    if (
      price === undefined ||
      price === null ||
      price === "" ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      return res.status(400).json({
        message: "Вкажіть правильну ціну",
      });
    }

    const newProduct = new Product({
      name: name.trim(),
      price: numericPrice,
      image: image || "",
      description: description || "",
      category: category || "",
      link: link || "",
      rating: rating ?? 4.5,
      inStock: inStock ?? true,
      ...(legacyId !== undefined ? { legacyId } : {}),
    });

    await newProduct.save();

    res.status(201).json(formatProduct(newProduct));
  } catch (err) {
    console.error("ADD PRODUCT ERROR:", err);

    if (err.code === 11000) {
      return res.status(400).json({
        message: "Товар із таким старим ID уже існує",
      });
    }

    res.status(500).json({
      error: "Помилка при створенні товару",
    });
  }
});

// =======================================
// ADMIN: Редагувати товар
// =======================================
router.put("/:id", verifyAdmin, async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "price",
      "image",
      "description",
      "category",
      "link",
      "rating",
      "inStock",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.name !== undefined) {
      if (
        typeof updates.name !== "string" ||
        !updates.name.trim()
      ) {
        return res.status(400).json({
          message: "Вкажіть правильну назву товару",
        });
      }

      updates.name = updates.name.trim();
    }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);

      if (
        !Number.isFinite(updates.price) ||
        updates.price <= 0
      ) {
        return res.status(400).json({
          message: "Вкажіть правильну ціну",
        });
      }
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updated) {
      return res.status(404).json({
        message: "Товар не знайдено",
      });
    }

    res.json(formatProduct(updated));
  } catch (err) {
    console.error("UPDATE PRODUCT ERROR:", err);

    res.status(500).json({
      error: "Помилка при редагуванні товару",
    });
  }
});

// =======================================
// ADMIN: Видалити товар
// =======================================
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(
      req.params.id
    );

    if (!deleted) {
      return res.status(404).json({
        message: "Товар не знайдено",
      });
    }

    res.json({
      message: "Товар видалено",
    });
  } catch (err) {
    console.error("DELETE PRODUCT ERROR:", err);

    res.status(500).json({
      error: "Помилка при видаленні товару",
    });
  }
});

module.exports = router;
