
import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import HomeBlocks from "../components/HomeBlocks";
import { FavoritesContext } from "../context/FavoritesContext";
import { CartContext } from "../context/CartContext";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const { toggleFavorite, isFavorite } = useContext(FavoritesContext);
  const { addToCart } = useContext(CartContext);

  // Нормалізація тексту для пошуку
  const normalizeText = (value) =>
    String(value || "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");

  // Завантаження товарів із MongoDB
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_API_URL}/products`
        );

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.products || [];

        const normalizedProducts = data.map((p) => ({
          ...p,
          id: p.id ?? p.legacyId ?? p._id,
          img: p.img || p.image || "",
          desc: p.desc || p.description || "",
          rating: p.rating ?? 4.5,
          inStock: p.inStock ?? true,
        }));

        setProducts(normalizedProducts);
      } catch (err) {
        console.error("Помилка завантаження товарів:", err);
        setError("Не вдалося завантажити товари.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Пошуковий запит
  const searchText = normalizeText(search);

  // Пошук за назвою, категорією та описом
  const filteredProducts = products.filter((product) => {
    const productName = normalizeText(product.name);
    const productCategory = normalizeText(product.category);
    const productDescription = normalizeText(
      product.desc || product.description
    );

    return (
      productName.includes(searchText) ||
      productCategory.includes(searchText) ||
      productDescription.includes(searchText)
    );
  });

  // Без пошуку показуємо 4 популярні товари
  const displayedProducts = searchText
    ? filteredProducts
    : products.slice(0, 4);

  // Очищення пошуку
  const clearSearch = () => {
    setSearch("");
  };

  // Додавання / видалення з обраного
  const handleFavorite = (product) => {
    const alreadyFavorite = isFavorite(product.id);

    toggleFavorite(product);

    if (alreadyFavorite) {
      toast.success("💔 Товар видалено з обраного");
    } else {
      toast.success("❤️ Товар додано в обране!");
    }
  };

  // Додавання до кошика
  const handleAddToCart = (product) => {
    if (!product.inStock) {
      toast.error("Товару немає в наявності");
      return;
    }

    addToCart(product);
    toast.success("✅ Додано в кошик!");
  };

  return (
    <div className="p-6 pt-10 max-w-6xl mx-auto">

      {/* ПОМІТНИЙ ПОШУК */}
      <div className="mb-10 bg-blue-50 dark:bg-gray-800 border-2 border-blue-400 dark:border-blue-500 rounded-2xl p-6 shadow-lg">

        <h2 className="text-2xl font-bold text-blue-800 dark:text-white mb-4">
          🔍 Знайдіть потрібний товар
        </h2>

        <div className="flex items-center gap-3 bg-white dark:bg-gray-900 border-2 border-blue-500 rounded-xl px-4 py-4 focus-within:ring-4 focus-within:ring-blue-200 dark:focus-within:ring-blue-900">

          <span className="text-3xl">🔎</span>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Введіть назву, категорію або опис товару..."
            className="w-full outline-none bg-transparent text-gray-800 dark:text-white text-lg"
          />

          {search.trim() !== "" && (
            <button
              type="button"
              onClick={clearSearch}
              className="bg-red-600 text-white border-2 border-red-700 hover:bg-red-700 font-bold px-4 py-2 rounded-lg whitespace-nowrap shadow-md transition"
            >
              ✖ Очистити пошук
            </button>
          )}

        </div>

        <p className="text-sm text-gray-600 dark:text-gray-300 mt-3">
          Наприклад: Schneider, вимикач, білий, трифазний
        </p>

      </div>

      {/* ЧОТИРИ ОСНОВНІ БЛОКИ */}
      <HomeBlocks />

      {/* ТОВАРИ ТА РЕЗУЛЬТАТИ ПОШУКУ */}
      <section
        className="mt-12"
        style={{
          backgroundColor: "#ffffff",
          padding: "20px",
          borderRadius: "16px",
          position: "relative",
          zIndex: 1,
        }}
      >

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">

          <h2
            style={{
              color: "#111827",
              fontSize: "28px",
              fontWeight: "800",
              display: "block",
              visibility: "visible",
              opacity: 1,
            }}
          >
            {searchText
              ? "Результати пошуку 🔍"
              : "Популярні товари ⚡"}
          </h2>

          <Link
            to="/магазин"
            className="text-blue-600 hover:text-blue-800 font-semibold"
          >
            Усі товари →
          </Link>

        </div>

        {loading && (
          <p className="text-center py-8 text-gray-800">
            Завантаження товарів...
          </p>
        )}

        {error && (
          <p className="text-center text-red-500 py-8">
            {error}
          </p>
        )}

        {!loading && !error && displayedProducts.length === 0 && (
          <p className="text-center py-8 text-gray-600">
            {searchText
              ? "За вашим запитом товарів не знайдено."
              : "Товарів поки немає."}
          </p>
        )}

        {!loading && !error && displayedProducts.length > 0 && (
          <>
            {searchText && (
              <p className="text-gray-700 mb-4">
                Знайдено товарів: {displayedProducts.length}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

              {displayedProducts.map((product) => (
                <div
                  key={product._id || product.id}
                  className="relative bg-white rounded-2xl shadow-md hover:shadow-xl transition overflow-hidden border border-gray-200"
                >

                  {/* ФОТО ТА СЕРДЕЧКО */}
                  <div className="relative">

                    <Link to={`/product/${product.id}`}>
                      {product.img ? (
                        <img
                          src={product.img}
                          alt={product.name}
                          className="w-full h-48 object-contain p-4"
                        />
                      ) : (
                        <div className="w-full h-48 flex items-center justify-center text-gray-500">
                          Фото відсутнє
                        </div>
                      )}
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleFavorite(product)}
                      className="absolute top-3 right-3 bg-white rounded-full w-10 h-10 shadow flex items-center justify-center text-2xl hover:scale-110 transition"
                      title={
                        isFavorite(product.id)
                          ? "Видалити з обраного"
                          : "Додати в обране"
                      }
                    >
                      {isFavorite(product.id) ? "❤️" : "♡"}
                    </button>

                  </div>

                  {/* ІНФОРМАЦІЯ ПРО ТОВАР */}
                  <div className="p-4">

                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-semibold text-gray-900 min-h-12 hover:text-blue-600">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="text-yellow-500 text-sm mt-2">
                      ⭐ {product.rating}
                    </p>

                    <p className="text-xl font-bold text-blue-700 mt-3">
                      {Number(product.price).toLocaleString("uk-UA", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })} ₴
                    </p>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      disabled={!product.inStock}
                      className="w-full mt-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2 rounded-xl transition"
                    >
                      {product.inStock
                        ? "🛒 У кошик"
                        : "Немає в наявності"}
                    </button>

                  </div>

                </div>
              ))}

            </div>
          </>
        )}

      </section>

    </div>
  );
}
