
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_URL = `${process.env.REACT_APP_API_URL}/products`;

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(API_URL);
        setProducts(response.data);
      } catch (err) {
        console.error("Помилка завантаження товарів:", err);
        setError("Не вдалося завантажити товари. Спробуйте пізніше.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="p-6 text-center">
        Завантаження товарів...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        Каталог товарів
      </h1>

      {products.length === 0 ? (
        <p>Товарів поки немає.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => {
            const productId = p.id ?? p.legacyId ?? p._id;

            return (
              <Link
                key={p._id || productId}
                to={`/product/${productId}`}
                className="border rounded-lg p-3 hover:shadow-lg transition flex flex-col"
              >
                <img
                  src={p.img || p.image}
                  alt={p.name}
                  className="w-full h-32 sm:h-40 object-cover rounded"
                />

                <h2 className="font-bold mt-2 text-sm sm:text-base line-clamp-2">
                  {p.name}
                </h2>

                <p className="text-gray-600 text-sm mt-1 line-clamp-3">
                  {p.desc || p.description}
                </p>

                <p className="text-green-700 font-semibold mt-1">
                  {p.price} ₴
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
