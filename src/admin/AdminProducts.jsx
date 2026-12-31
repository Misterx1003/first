
import React, { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard";
import Button from "../components/Button";
import toast from "react-hot-toast";

const API_URL = `${process.env.REACT_APP_API_URL}/products`;

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  const fetchProducts = async () => {
    try {
      const res = await axios.get(API_URL);
      setProducts(res.data);
    } catch (error) {
      toast.error("Не вдалося завантажити товари");
      console.error(error);
    }
  };

  const addProduct = async () => {
    const productName = name.trim();
    const productPrice = Number(price);

    if (!productName || !price.trim()) {
      toast.error("Заповніть назву та ціну");
      return;
    }

    if (!Number.isFinite(productPrice) || productPrice <= 0) {
      toast.error("Вкажіть правильну ціну");
      return;
    }

    const token = localStorage.getItem("adminToken");

    if (!token) {
      toast.error("Потрібно увійти як адміністратор");
      return;
    }

    try {
      await axios.post(
        API_URL,
        {
          name: productName,
          price: productPrice,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Товар успішно додано!");
      setName("");
      setPrice("");
      await fetchProducts();
    } catch (error) {
      console.error("ADD PRODUCT ERROR:", error.response?.data || error);

      toast.error(
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Помилка додавання товару"
      );
    }
  };

  const deleteProduct = async (id) => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      toast.error("Потрібно увійти як адміністратор");
      return;
    }

    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Товар видалено!");
      await fetchProducts();
    } catch (error) {
      console.error("DELETE PRODUCT ERROR:", error.response?.data || error);
      toast.error("Помилка видалення товару");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-4">
        Керування товарами
      </h2>

      <div className="flex gap-2 mb-4">
        <input
          className="border p-2 rounded-xl"
          placeholder="Назва"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="border p-2 rounded-xl"
          type="number"
          min="0"
          step="0.01"
          placeholder="Ціна"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <Button onClick={addProduct}>
          Додати
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map((p) => (
          <ProductCard
            key={p._id}
            product={p}
            onAdd={() => deleteProduct(p._id)}
          />
        ))}
      </div>
    </div>
  );
}
