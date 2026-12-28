import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [navigation, setNavigation] = useState({ categories: [], brands: [] });
  const [cart, setCart] = useState({ items: [], subtotal: 0, itemCount: 0 });
  const [wishlist, setWishlist] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'dark') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const fetchBootstrap = useCallback(async () => {
    try {
      const [navRes, setRes] = await Promise.all([
        api.get('/navigation'),
        api.get('/settings'),
      ]);
      setNavigation(navRes.data.data || { categories: [], brands: [] });
      setSettings(setRes.data.data || null);
    } catch {
      // Allow UI to render gracefully even if API is starting up
    }
  }, []);

  const fetchCart = useCallback(async () => {
    try {
      const res = await api.get('/cart');
      setCart(res.data.data || { items: [], subtotal: 0, itemCount: 0 });
    } catch {
      // ignore
    }
  }, []);

  const fetchWishlist = useCallback(async () => {
    try {
      const res = await api.get('/wishlist');
      setWishlist(res.data.data || []);
    } catch {
      // ignore
    }
  }, []);

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('sln_token');
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } catch {
      localStorage.removeItem('sln_token');
      setUser(null);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
    fetchMe();
    fetchCart();
    fetchWishlist();
  }, [fetchBootstrap, fetchMe, fetchCart, fetchWishlist]);

  // Apply dynamic theme colors & favicon from database settings
  useEffect(() => {
    const colors = settings?.themeColors;
    if (colors) {
      const root = document.documentElement.style;
      if (colors.navy) {
        root.setProperty('--ln-navy', colors.navy);
        root.setProperty('--sln-black', colors.text || '#111315');
      }
      if (colors.navyDeep) root.setProperty('--ln-navy-deep', colors.navyDeep);
      if (colors.gold) {
        root.setProperty('--ln-gold', colors.gold);
        root.setProperty('--sln-sand', colors.gold);
      }
      if (colors.bg) {
        root.setProperty('--ln-bg', colors.bg);
        root.setProperty('--sln-ivory', colors.bg);
      }
      if (colors.surface) {
        root.setProperty('--ln-surface', colors.surface);
        root.setProperty('--sln-surface', colors.surface);
      }
      if (colors.text) {
        root.setProperty('--ln-black', colors.text);
      }
      if (colors.headerLogoHeight) {
        root.setProperty('--ln-header-logo-h', `${colors.headerLogoHeight}px`);
      }
      if (colors.footerLogoHeight) {
        root.setProperty('--ln-footer-logo-h', `${colors.footerLogoHeight}px`);
      }
    }
    if (settings?.faviconUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = settings.faviconUrl;
    }
  }, [settings]);

  const addToCart = async (productId, variantId = null, quantity = 1, openDrawer = true) => {
    const res = await api.post('/cart', { productId, variantId, quantity });
    setCart(res.data.data);
    showToast('Added to your shopping bag');
    if (openDrawer) setCartOpen(true);
    return res.data.data;
  };

  const updateCartQty = async (itemId, quantity) => {
    const res = await api.put(`/cart/${itemId}`, { quantity });
    setCart(res.data.data);
  };

  const removeCartItem = async (itemId) => {
    const res = await api.delete(`/cart/${itemId}`);
    setCart(res.data.data);
    showToast('Item removed from bag');
  };

  const toggleWishlist = async (productId) => {
    const res = await api.post('/wishlist/toggle', { productId });
    await fetchWishlist();
    showToast(res.data.added ? 'Saved to your wishlist' : 'Removed from wishlist');
    return res.data.added;
  };

  const isWishlisted = (productId) => wishlist.some((w) => w.productId === productId);

  const loginCustomer = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('sln_token', res.data.token);
    setUser(res.data.user);
    await fetchCart();
    await fetchWishlist();
    return res.data.user;
  };

  const registerCustomer = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('sln_token', res.data.token);
    setUser(res.data.user);
    await fetchCart();
    await fetchWishlist();
    return res.data.user;
  };

  const logoutCustomer = () => {
    localStorage.removeItem('sln_token');
    setUser(null);
    fetchCart();
    fetchWishlist();
    showToast('Signed out');
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        settings,
        navigation,
        cart,
        wishlist,
        cartOpen,
        setCartOpen,
        searchOpen,
        setSearchOpen,
        quickViewProduct,
        setQuickViewProduct,
        toast,
        showToast,
        addToCart,
        updateCartQty,
        removeCartItem,
        fetchCart,
        toggleWishlist,
        isWishlisted,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        refreshMe: fetchMe,
      }}
    >
      {children}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 2000,
            backgroundColor: toast.type === 'danger' ? '#9c3d35' : '#171614',
            color: '#fdfcfa',
            padding: '12px 22px',
            fontSize: 12,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          }}
        >
          {toast.message}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
