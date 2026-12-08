import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('alma_cart');
      return saved ? JSON.parse(saved) : [];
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
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [
          ...prev,
          {
            id: product.id,
            title: product.title,
            slug: product.slug,
            price: Number(product.price),
            regular_price: Number(product.regular_price || product.price),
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

  // Calculations
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  
  // Delivery Fee: Karachi = Free (Rs. 0), All other cities = Rs. 250
  const isKarachi = selectedCity && selectedCity.trim().toLowerCase() === 'karachi';
  const deliveryFee = cart.length === 0 ? 0 : (isKarachi ? 0 : 250);
  const grandTotal = subtotal + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal,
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
