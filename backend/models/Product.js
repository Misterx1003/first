const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    // Основна інформація
    name: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // Старий ID із products.json
    legacyId: {
      type: Number,
      unique: true,
      sparse: true,
    },

    // Зображення та опис
    image: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "",
    },

    // Категорія та посилання
    category: {
      type: String,
      default: "",
    },

    link: {
      type: String,
      default: "",
    },

    // Рейтинг і наявність
    rating: {
      type: Number,
      default: 4.5,
    },

    inStock: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Product", ProductSchema);