import { ShoppingCart, User, Shield, Info, LogOut, LayoutDashboard, Store } from "lucide-react";
import { User as UserType } from "../types";

interface NavbarProps {
  currentView: string;
  setView: (view: string) => void;
  currentUser: UserType | null;
  onLogout: () => void;
  cartCount: number;
}

export default function Navbar({ currentView, setView, currentUser, onLogout, cartCount }: NavbarProps) {
  return (
    <nav className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-50 px-4 py-3 shadow-sm text-slate-800" id="navbar">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <div 
          onClick={() => setView("home")} 
          className="flex items-center space-x-2 cursor-pointer group"
          id="nav-logo"
        >
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">D</div>
          <span className="text-lg font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
            DROPSHOP
          </span>
        </div>

        {/* Navigation Tabs */}
        <div className="hidden md:flex items-center space-x-1" id="nav-menu">
          <button
            onClick={() => setView("home")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "home" 
                ? "bg-blue-50 text-blue-600 border border-blue-100 shadow-sm" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
            id="nav-btn-home"
          >
            Início
          </button>
          
          <button
            onClick={() => setView("catalog")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "catalog" 
                ? "bg-blue-50 text-blue-600 border border-blue-100 shadow-sm" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
            id="nav-btn-catalog"
          >
            Produtos
          </button>

          <button
            onClick={() => setView("cart")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors relative ${
              currentView === "cart" 
                ? "bg-blue-50 text-blue-600 border border-blue-100 shadow-sm" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
            id="nav-btn-cart"
          >
            <span className="flex items-center gap-1">
              Carrinho
              {cartCount > 0 && (
                <span className="bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                  {cartCount}
                </span>
              )}
            </span>
          </button>

          <button
            onClick={() => setView("about")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "about" 
                ? "bg-blue-50 text-blue-600 border border-blue-100 shadow-sm" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
            id="nav-btn-about"
          >
            Sobre
          </button>

          {/* Admin Panel (Only for admins or managers) */}
          {currentUser && (currentUser.role === "admin" || currentUser.role === "manager") && (
            <button
              onClick={() => setView("admin")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                currentView === "admin" 
                  ? "bg-slate-100 text-slate-900 border border-slate-200 font-semibold" 
                  : "text-blue-600 hover:bg-blue-50 hover:text-blue-700"
              }`}
              id="nav-btn-admin"
            >
              <Shield size={14} />
              Painel Admin
            </button>
          )}
        </div>

        {/* User Actions */}
        <div className="flex items-center space-x-3" id="nav-actions">
          {currentUser ? (
            <div className="flex items-center space-x-3">
              <div className="flex flex-col text-right hidden sm:block">
                <span className="text-sm font-semibold text-slate-800">{currentUser.name}</span>
                <span className="text-xs text-slate-400 font-mono capitalize">{currentUser.role === "admin" ? "Administrador" : currentUser.role === "manager" ? "Gerente" : "Cliente"}</span>
              </div>
              
              <button 
                onClick={() => setView("profile")}
                className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center text-white font-bold text-sm cursor-pointer border border-blue-500/20 shadow-sm"
                title="Minha Conta"
                id="nav-btn-profile"
              >
                {currentUser.name.charAt(0).toUpperCase()}
              </button>

              <button
                onClick={onLogout}
                className="text-slate-400 hover:text-red-500 p-1.5 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                title="Sair da Conta"
                id="nav-btn-logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setView("auth-login")}
                className="text-slate-600 hover:text-slate-900 text-sm font-medium px-3 py-1.5 rounded-md hover:bg-slate-50 transition-colors"
                id="nav-btn-login"
              >
                Entrar
              </button>
              <button
                onClick={() => setView("auth-register")}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-1.5 rounded-lg shadow-sm transition-all hover:scale-[1.02]"
                id="nav-btn-register"
              >
                Cadastrar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile view bottom selector */}
      <div className="md:hidden flex justify-around mt-3 border-t border-slate-200 pt-2 bg-white" id="nav-menu-mobile">
        <button 
          onClick={() => setView("home")} 
          className={`flex flex-col items-center p-1 text-xs ${currentView === "home" ? "text-blue-600 font-bold" : "text-slate-500"}`}
        >
          <Store size={18} />
          <span>Início</span>
        </button>
        <button 
          onClick={() => setView("catalog")} 
          className={`flex flex-col items-center p-1 text-xs ${currentView === "catalog" ? "text-blue-600 font-bold" : "text-slate-500"}`}
        >
          <Store size={18} />
          <span>Produtos</span>
        </button>
        <button 
          onClick={() => setView("cart")} 
          className={`flex flex-col items-center p-1 text-xs relative ${currentView === "cart" ? "text-blue-600 font-bold" : "text-slate-500"}`}
        >
          <ShoppingCart size={18} />
          <span>Carrinho</span>
          {cartCount > 0 && (
            <span className="absolute top-0 right-3 bg-blue-600 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold text-white">
              {cartCount}
            </span>
          )}
        </button>
        <button 
          onClick={() => setView("about")} 
          className={`flex flex-col items-center p-1 text-xs ${currentView === "about" ? "text-blue-600 font-bold" : "text-slate-500"}`}
        >
          <Info size={18} />
          <span>Sobre</span>
        </button>
        {currentUser && (currentUser.role === "admin" || currentUser.role === "manager") && (
          <button 
            onClick={() => setView("admin")} 
            className={`flex flex-col items-center p-1 text-xs ${currentView === "admin" ? "text-indigo-600 font-bold" : "text-slate-500"}`}
          >
            <LayoutDashboard size={18} />
            <span>Admin</span>
          </button>
        )}
      </div>
    </nav>
  );
}
