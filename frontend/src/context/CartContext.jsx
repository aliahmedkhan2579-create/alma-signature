import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { calculateBundlePricing, resolveUnitPrice } from '../utils/bundlePricing';
import { formatProductDisplayName } from '../utils/productDisplayName';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('alma_cart');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.map((item) => ({
            ...item,
            title: formatProductDisplayName(item.title || item.name || '')
          }))
        : [];
    } catch {
      return [];
    }
  });

  const [selectedCity, setSelectedCity] = useState('Karachi');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeProductInfo, setActiveProductInfo] = useState(null);
  const [checkoutInfo, setCheckoutInfo] = useState(null);
  const [lastAddedTimestamp, setLastAddedTimestamp] = useState(0);
  const [lastAddedProductId, setLastAddedProductId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('alma_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [cart]);

  const addToCart = (product, quantity = 1) => {
    const unitPrice = resolveUnitPrice(product);
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            id: product.id,
            title: formatProductDisplayName(product.title || product.name),
            slug: product.slug,
            price: unitPrice,
            regular_price: Number(product.regular_price || unitPrice),
            sale_price: product.sale_price ?? null,
            thumbnail: product.thumbnail,
            image_url: product.image_url || `/uploads/${product.thumbnail}`,
            concentration: product.concentration || 'Extrait de Parfum',
            volume: product.volume || '50ml',
            quantity
          }
        ];
      }
    });
    setLastAddedTimestamp(Date.now());
    setLastAddedProductId(product.id);
    setIsCartOpen(true);
  };

  const addBundleToCart = (selectedProducts = []) => {
    if (!Array.isArray(selectedProducts) || selectedProducts.length === 0) return;
    setCart((prev) => {
      const next = prev.map((item) => ({ ...item }));
      for (const product of selectedProducts) {
        const unitPrice = resolveUnitPrice(product);
        const idx = next.findIndex((item) => String(item.id) === String(product.id));
        if (idx > -1) {
          next[idx].quantity += 1;
        } else {
          next.push({
            id: product.id,
            title: formatProductDisplayName(product.title || product.name),
            slug: product.slug,
            price: unitPrice,
            regular_price: Number(product.regular_price || unitPrice),
            sale_price: product.sale_price ?? null,
            thumbnail: product.thumbnail,
            image_url: product.image_url || `/uploads/${product.thumbnail}`,
            concentration: product.concentration || 'Extrait de Parfum',
            volume: product.volume || '50ml',
            quantity: 1
          });
        }
      }
      return next;
    });
    setLastAddedTimestamp(Date.now());
    setLastAddedProductId(selectedProducts[0]?.id || null);
    setIsCartOpen(true);
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity: newQuantity } : item))
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Calculations (shared authoritative pricing engine, single bundle cap per order)
  const pricing = useMemo(
    () => calculateBundlePricing(cart, selectedCity),
    [cart, selectedCity]
  );

  const {
    subtotal,
    discountAmount,
    discountedSubtotal,
    deliveryFee,
    grandTotal,
    totalQuantity: totalItems,
    eligibleQuantity,
    bundleTier,
    nextTierHint: bundleHint,
    isKarachi
  } = pricing;

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        addBundleToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal,
        discountAmount,
        discountedSubtotal,
        bundleTier,
        bundleHint,
        eligibleQuantity,
        deliveryFee,
        grandTotal,
        totalItems,
        selectedCity,
        setSelectedCity,
        isKarachi,
        isCartOpen,
        setIsCartOpen,
        activeProductInfo,
        setActiveProductInfo,
        checkoutInfo,
        setCheckoutInfo,
        lastAddedTimestamp,
        lastAddedProductId
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
