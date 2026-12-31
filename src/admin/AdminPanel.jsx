

import React, { useCallback, useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import Button from "../components/Button";

import {
  Menu,
  LayoutDashboard,
  Package,
  Users,
  ClipboardList,
  LogOut,
} from "lucide-react";

import { motion } from "framer-motion";

const API_URL = `${process.env.REACT_APP_API_URL}/api/orders`;

const KNOWN_ORDERS_KEY = "adminKnownOrderIds";
const UNREAD_ORDERS_KEY = "adminUnreadOrderIds";

// Безпечне отримання збережених ID
const readStoredIds = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

export default function AdminPanel() {
  const navigate = useNavigate();
  const location = useLocation();

  const [newOrderIds, setNewOrderIds] = useState(() =>
    readStoredIds(UNREAD_ORDERS_KEY)
  );

  // Збереження непрочитаних сповіщень
  useEffect(() => {
    localStorage.setItem(
      UNREAD_ORDERS_KEY,
      JSON.stringify(newOrderIds)
    );
  }, [newOrderIds]);

  // Перевірка нових замовлень кожні 15 секунд
  const checkNewOrders = useCallback(async () => {
    const token = localStorage.getItem("adminToken");

    if (!token) return;

    try {
      const response = await axios.get(`${API_URL}/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const orders = Array.isArray(response.data)
        ? response.data
        : [];

      const currentIds = orders.map((order) => order._id);

      const savedKnownIds = localStorage.getItem(KNOWN_ORDERS_KEY);

      // Перший запуск: запам'ятовуємо старі замовлення
      // без показу помилкових сповіщень
      if (savedKnownIds === null) {
        localStorage.setItem(
          KNOWN_ORDERS_KEY,
          JSON.stringify(currentIds)
        );
        return;
      }

      const knownIds = readStoredIds(KNOWN_ORDERS_KEY);

      const newlyReceived = orders.filter(
        (order) => !knownIds.includes(order._id)
      );

      if (newlyReceived.length > 0) {
        const receivedIds = newlyReceived.map(
          (order) => order._id
        );

        setNewOrderIds((previousIds) =>
          [...new Set([...previousIds, ...receivedIds])]
        );

        toast.success(
          newlyReceived.length === 1
            ? "Надійшло нове замовлення!"
            : `Надійшло нових замовлень: ${newlyReceived.length}`,
          { duration: 6000 }
        );
      }

      // Оновлюємо список уже відомих замовлень
      localStorage.setItem(
        KNOWN_ORDERS_KEY,
        JSON.stringify([...new Set([...knownIds, ...currentIds])])
      );
    } catch (error) {
      console.error(
        "Помилка перевірки нових замовлень:",
        error
      );
    }
  }, []);

  useEffect(() => {
    checkNewOrders();

    const interval = setInterval(checkNewOrders, 15000);

    return () => clearInterval(interval);
  }, [checkNewOrders]);

  // Позначаємо сповіщення переглянутими
  // після відкриття розділу замовлень
  useEffect(() => {
    if (location.pathname === "/admin/orders") {
      setNewOrderIds([]);
    }
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <motion.aside
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="w-64 bg-white shadow-2xl p-4 flex flex-col gap-4"
      >
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Menu /> Admin
        </h1>

        <Button
          className="justify-start text-lg flex gap-2"
          onClick={() => handleNavigation("/admin")}
        >
          <LayoutDashboard /> Панель
        </Button>

        <Button
          className="justify-start text-lg flex gap-2"
          onClick={() => handleNavigation("/admin/products")}
        >
          <Package /> Товари
        </Button>

        <Button
          className="justify-start text-lg flex gap-2"
          onClick={() => handleNavigation("/admin/users")}
        >
          <Users /> Користувачі
        </Button>

        <Button
          className="justify-start text-lg flex gap-2"
          onClick={() => handleNavigation("/admin/orders")}
        >
          <ClipboardList /> Замовлення

          {newOrderIds.length > 0 && (
            <span className="ml-auto bg-red-600 text-white text-xs font-bold rounded-full min-w-6 h-6 px-2 flex items-center justify-center">
              {newOrderIds.length}
            </span>
          )}
        </Button>

        <div className="flex-1" />

        <Button
          className="justify-start text-lg flex gap-2 bg-red-500 text-white"
          onClick={handleLogout}
        >
          <LogOut /> Вихід
        </Button>
      </motion.aside>

      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 p-6 overflow-auto"
      >
        <Outlet />
      </motion.main>
    </div>
  );
}