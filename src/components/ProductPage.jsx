
import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

import Reviews from "../components/Reviews";
import AddReview from "../components/AddReview";
import { CartContext } from "../context/CartContext";
import toast from "react-hot-toast";

const API_URL = `${process.env.REACT_APP_API_URL}/products`;

export default function ProductPage() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(API_URL);

        const foundProduct = response.data.find(
          (p) =>
            String(p.id ?? p.legacyId ?? p._id) === String(id) ||
            String(p._id) === String(id)
        );

        if (!foundProduct) {
          setError("Товар не знайдено");
          return;
        }

        setProduct(foundProduct);
      } catch (err) {
        console.error("Помилка завантаження товару:", err);
        setError("Не вдалося завантажити товар. Спробуйте пізніше.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="p-6 text-center">
        Завантаження товару...
      </div>
    );
  }

  if (error || !product) {
    return (
      <h2 className="p-6 text-xl font-bold">
        {error || "Товар не знайдено"}
      </h2>
    );
  }

  const productId = product.id ?? product.legacyId ?? product._id;
  const productImage = product.img || product.image;
  const productDescription = product.desc || product.description;

  const handleAddToCart = () => {
    console.log("Додаємо товар у кошик:", product);

    addToCart(product);

    toast.success("🛒 Товар додано до кошика!");
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">

      <img
        src={productImage}
        alt={product.name}
        className="w-full h-80 object-cover rounded-lg"
      />

      <h1 className="text-3xl font-bold mt-4">
        {product.name}
      </h1>

      <p className="text-green-700 text-xl font-semibold mt-2">
        {product.price} ₴
      </p>

      {productDescription && (
        <p className="mt-4 text-gray-700">
          {productDescription}
        </p>
      )}

      <button
        type="button"
        onClick={handleAddToCart}
        className="mt-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
      >
        🛒 Додати в кошик
      </button>

      {/* Відгуки */}
      <Reviews productId={productId} />

      <AddReview
        productId={productId}
        onReviewAdded={() => window.location.reload()}
      />

    </div>
  );
}
