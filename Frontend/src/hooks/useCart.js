'use client';

import { useSyncExternalStore } from 'react';

// Cart lives in the browser (localStorage). Prices are re-checked by the server when ordering.
const KEY = 'dhaga-cart';
const EMPTY = [];
const listeners = new Set();
let items = EMPTY;
let loaded = false;

const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : EMPTY;
  } catch {
    return EMPTY;
  }
};

const notify = () => listeners.forEach((listener) => listener());

const save = (next) => {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  notify();
};

const load = () => {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  items = read();
  window.addEventListener('storage', () => {
    items = read();
    notify();
  });
};

const subscribe = (listener) => {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => {
  load();
  return items;
};

const same = (a, b) => a.productId === b.productId && (a.variantId ?? null) === (b.variantId ?? null);

// item: { productId, variantId, name, imageUrl, price, color, size, max }
export const addToCart = (item, quantity = 1) => {
  const found = items.find((i) => same(i, item));
  const next = found
    ? items.map((i) => (i === found ? { ...i, ...item, quantity: Math.min(i.quantity + quantity, item.max) } : i))
    : [...items, { ...item, quantity: Math.min(quantity, item.max) }];
  save(next);
};

export const setQuantity = (item, quantity) =>
  save(items.map((i) => (same(i, item) ? { ...i, quantity: Math.max(1, Math.min(quantity, i.max)) } : i)));

export const removeFromCart = (item) => save(items.filter((i) => !same(i, item)));

export const clearCart = () => save(EMPTY);

export default function useCart() {
  const list = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  return {
    items: list,
    count: list.reduce((n, i) => n + i.quantity, 0),
    total: list.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0),
  };
}
