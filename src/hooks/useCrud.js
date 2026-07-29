// hooks/useCrud.js
import { useEffect, useState } from "react";
import api from "../services/api";

function useCrud(endpoint, initialForm) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(endpoint, getConfig());
      console.log(`📦 ${endpoint} response:`, res.data);
      
      // 🔥 FIX: Handle different response formats
      let data = res.data;
      
      // If the response has a 'data' property, use that
      if (data && typeof data === 'object' && data.data !== undefined) {
        data = data.data;
      }
      
      // If the response has a 'success' property with 'data'
      if (data && typeof data === 'object' && data.success && data.data) {
        data = data.data;
      }
      
      // Ensure data is an array
      if (!Array.isArray(data)) {
        console.warn(`⚠️ Expected array, got:`, data);
        data = [];
      }
      
      console.log(`✅ ${endpoint} loaded:`, data.length, 'items');
      setItems(data);
    } catch (err) {
      console.error(`❌ Error fetching ${endpoint}:`, err);
      setError(err.response?.data?.message || err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setError(null);
  };

  const addItem = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.post(endpoint, form, getConfig());
      console.log(`✅ Added to ${endpoint}:`, res.data);
      
      // Get the added item from response
      const newItem = res.data?.data || res.data;
      
      // Refetch to get updated list
      await fetchItems();
      resetForm();
      
      return newItem;
    } catch (err) {
      console.error(`❌ Error adding to ${endpoint}:`, err);
      setError(err.response?.data?.message || "Failed to add item");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateItem = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.put(
        `${endpoint}/${editingId}`,
        form,
        getConfig()
      );
      console.log(`✅ Updated ${endpoint}:`, res.data);
      
      // Refetch to get updated list
      await fetchItems();
      resetForm();
      
      return res.data;
    } catch (err) {
      console.error(`❌ Error updating ${endpoint}:`, err);
      setError(err.response?.data?.message || "Failed to update item");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Delete this item?")) return;

    setLoading(true);
    setError(null);

    try {
      await api.delete(
        `${endpoint}/${id}`,
        getConfig()
      );
      console.log(`✅ Deleted from ${endpoint}:`, id);
      
      // Refetch to get updated list
      await fetchItems();
    } catch (err) {
      console.error(`❌ Error deleting from ${endpoint}:`, err);
      setError(err.response?.data?.message || "Failed to delete item");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);

    const copy = { ...item };

    delete copy._id;
    delete copy.__v;
    delete copy.user;
    delete copy.createdAt;
    delete copy.updatedAt;

    // Convert dates for <input type="date">
    Object.keys(copy).forEach((key) => {
      if (
        typeof copy[key] === "string" &&
        copy[key].includes("T")
      ) {
        copy[key] = copy[key].substring(0, 10);
      }
    });

    setForm(copy);
  };

  return {
    items,
    form,
    editingId,
    loading,
    error,
    handleChange,
    addItem,
    updateItem,
    deleteItem,
    handleEdit,
    resetForm,
    fetchItems,
  };
}

export default useCrud;