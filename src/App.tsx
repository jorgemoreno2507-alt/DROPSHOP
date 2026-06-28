import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import HomeView from "./components/HomeView";
import CatalogView from "./components/CatalogView";
import CartView from "./components/CartView";
import AuthView from "./components/AuthView";
import AdminView from "./components/AdminView";
import AboutView from "./components/AboutView";
import ProfileView from "./components/ProfileView";
import { User, Product, CartItem } from "./types";

export default function App() {
  const [view, setView] = useState<string>("home");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<{ id: string; text: string; type: "success" | "error" | "info" }[]>([]);

  // Show Toast Toast Notification helper
  const showToast = (text: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now().toString() + Math.random();
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Load initial configurations from LocalStorage & DB
  useEffect(() => {
    const storedUser = localStorage.getItem("dropshop_user");
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Error parsing stored user", e);
      }
    }

    const storedCart = localStorage.getItem("dropshop_cart");
    if (storedCart) {
      try {
        setCart(JSON.parse(storedCart));
      } catch (e) {
        console.error("Error parsing stored cart", e);
      }
    }

    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error("Error fetching products", e);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem("dropshop_user", JSON.stringify(user));
    showToast(`Bem-vindo, ${user.name}! Login efetuado com sucesso no banco de dados.`, "success");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("dropshop_user");
    showToast("Sessão encerrada com sucesso. Volte sempre!", "info");
    setView("home");
  };

  const handleUpdateName = (newName: string) => {
    if (currentUser) {
      const updated = { ...currentUser, name: newName };
      setCurrentUser(updated);
      localStorage.setItem("dropshop_user", JSON.stringify(updated));
    }
  };

  // Cart operations
  const handleAddToCart = (product: Product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      let newCart;
      if (existing) {
        newCart = prevCart.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        newCart = [...prevCart, { ...product, quantity: 1 }];
      }
      localStorage.setItem("dropshop_cart", JSON.stringify(newCart));
      return newCart;
    });
    showToast(`${product.name} adicionado ao carrinho!`, "success");
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCart(prevCart => {
      const updated = prevCart.map(item => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      });
      localStorage.setItem("dropshop_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const handleRemoveItem = (id: string) => {
    setCart(prevCart => {
      const updated = prevCart.filter(item => item.id !== id);
      localStorage.setItem("dropshop_cart", JSON.stringify(updated));
      return updated;
    });
    showToast("Produto removido do carrinho.", "info");
  };

  const handleClearCart = () => {
    setCart([]);
    localStorage.removeItem("dropshop_cart");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans" id="app-container">
      {/* Visual Ambient Overlay */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[160px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/5 rounded-full blur-[160px]"></div>
      </div>

      {/* Navbar navigation */}
      <Navbar 
        currentView={view} 
        setView={setView} 
        currentUser={currentUser} 
        onLogout={handleLogout}
        cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)}
      />

      {/* Main Content Area */}
      <main className="flex-grow">
        {view === "home" && (
          <HomeView 
            products={products} 
            setView={setView} 
            onAddToCart={handleAddToCart}
            currentUser={currentUser}
          />
        )}
        {view === "catalog" && (
          <CatalogView 
            onAddToCart={handleAddToCart}
          />
        )}
        {view === "cart" && (
          <CartView 
            cart={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            currentUser={currentUser}
            onClearCart={handleClearCart}
          />
        )}
        {view === "about" && (
          <AboutView />
        )}
        {view === "admin" && (
          <AdminView 
            currentUser={currentUser}
          />
        )}
        {view === "profile" && (
          <ProfileView 
            currentUser={currentUser}
            onUpdateName={handleUpdateName}
          />
        )}
        {view === "auth-login" && (
          <AuthView 
            initialMode="login"
            onAuthSuccess={handleLoginSuccess}
            setView={setView}
          />
        )}
        {view === "auth-register" && (
          <AuthView 
            initialMode="register"
            onAuthSuccess={handleLoginSuccess}
            setView={setView}
          />
        )}
      </main>

      {/* Floating Dynamic Toasts Alert Box */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 pointer-events-none max-w-sm w-full" id="toasts-box">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto p-4 rounded-xl border bg-white shadow-xl flex items-center justify-between gap-3 text-xs font-semibold animate-slide-in ${
              t.type === "success"
                ? "text-slate-800 border-emerald-200 border-l-4 border-l-emerald-500 shadow-emerald-100/30"
                : t.type === "error"
                  ? "text-slate-800 border-red-200 border-l-4 border-l-red-500 shadow-red-100/30"
                  : "text-slate-800 border-blue-200 border-l-4 border-l-blue-500 shadow-blue-100/30"
            }`}
          >
            <span>{t.text}</span>
            <button
              onClick={() => setToasts(prev => prev.filter(item => item.id !== t.id))}
              className="text-slate-400 hover:text-slate-600 ml-2 font-black font-mono cursor-pointer"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
