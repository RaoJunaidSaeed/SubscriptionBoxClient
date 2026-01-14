import { useState, useEffect } from 'react';
import api from '../api/axios';

export const useSubscription = () => {
  const [boxes, setBoxes] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [boxRes, itemRes] = await Promise.all([api.get('/boxes'), api.get('/items')]);
        setBoxes(boxRes.data);
        setItems(itemRes.data);
        setLoading(false);
      } catch (err) {
        console.error('Error loading data:', err);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- ITEM OPERATIONS ---
  const createItem = async (itemData) => {
    try {
      const res = await api.post('/items', itemData);
      setItems([res.data, ...items]); // Update UI immediately
    } catch (err) {
      console.error(err);
    }
  };

  const deleteItem = async (id) => {
    try {
      await api.delete(`/items/${id}`);
      setItems(items.filter((i) => i._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // --- BOX OPERATIONS ---
  const createBox = async (boxData) => {
    try {
      const res = await api.post('/boxes', boxData);
      setBoxes([res.data, ...boxes]);
    } catch (err) {
      console.error(err);
    }
  };

  const updateBox = async (id, updatedData) => {
    try {
      const res = await api.put(`/boxes/${id}`, updatedData);
      setBoxes(boxes.map((b) => (b._id === id ? res.data : b)));
    } catch (err) {
      console.error(err);
    }
  };

  const patchBoxStatus = async (id, status) => {
    try {
      const res = await api.patch(`/boxes/${id}`, { status });
      setBoxes(boxes.map((b) => (b._id === id ? res.data : b)));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteBox = async (id) => {
    try {
      await api.delete(`/boxes/${id}`);
      setBoxes(boxes.filter((b) => b._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return {
    boxes,
    items,
    loading,
    createItem,
    deleteItem,
    createBox,
    updateBox,
    patchBoxStatus,
    deleteBox,
  };
};
