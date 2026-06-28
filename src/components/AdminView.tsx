import { useState, useEffect, FormEvent } from "react";
import { Users, Shield, ShieldCheck, Activity, Package, Trash2, Plus, RefreshCw, X, Edit, Eye } from "lucide-react";
import { User, Log, Product } from "../types";

interface AdminViewProps {
  currentUser: User | null;
}

export default function AdminView({ currentUser }: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<"users" | "logs" | "products">("users");

  // State lists
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // New product form
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodCategory, setProdCategory] = useState("computadores");
  const [prodPrice, setProdPrice] = useState<number | "">("");
  const [prodStock, setProdStock] = useState<number | "">("");
  const [prodDescription, setProdDescription] = useState("");
  const [prodImage, setProdImage] = useState("");
  const [prodFeatured, setProdFeatured] = useState(false);

  // Load functions
  const loadUsers = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/users", {
        headers: {
          "x-user-role": currentUser.role,
          "x-user-id": currentUser.id
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao buscar usuários.");
      setUsers(data);
    } catch (err: any) {
      setError(err.message || "Erro de rede ao carregar usuários.");
    }
  };

  const loadLogs = async () => {
    if (!currentUser || currentUser.role !== "admin") return;
    try {
      const res = await fetch("/api/logs", {
        headers: {
          "x-user-role": currentUser.role,
          "x-user-id": currentUser.id
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao carregar logs.");
      setLogs(data);
    } catch (err: any) {
      setError(err.message || "Erro de rede ao carregar logs.");
    }
  };

  const loadProducts = async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (!res.ok) throw new Error("Erro ao buscar catálogo.");
      setProducts(data);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar produtos.");
    }
  };

  const initData = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    await Promise.all([loadUsers(), loadLogs(), loadProducts()]);
    setLoading(false);
  };

  useEffect(() => {
    initData();
  }, [currentUser]);

  // Operations: Update User Role (Acesso)
  const handleUpdateRole = async (userId: string, newRole: string) => {
    if (!currentUser) return;
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-role": currentUser.role,
          "x-user-id": currentUser.id
        },
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao atualizar permissão.");

      setSuccess(`Função de ${data.email} atualizada com sucesso para ${data.role}.`);
      await loadUsers();
      await loadLogs();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Operations: Toggle User Status (Bloquear / Ativar)
  const handleToggleStatus = async (user: User) => {
    if (!currentUser) return;
    setError(null);
    setSuccess(null);
    const newStatus = user.status === "active" ? "blocked" : "active";
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-role": currentUser.role,
          "x-user-id": currentUser.id
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao atualizar status.");

      setSuccess(`Status de ${data.email} atualizado para ${data.status.toUpperCase()}.`);
      await loadUsers();
      await loadLogs();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Operations: Delete User (Admin only)
  const handleDeleteUser = async (userId: string) => {
    if (!currentUser) return;
    if (!window.confirm("Deseja realmente excluir este usuário permanentemente do banco de dados de forma irreversível?")) return;
    
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "DELETE",
        headers: {
          "x-user-role": currentUser.role,
          "x-user-id": currentUser.id
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao deletar usuário.");

      setSuccess("Usuário removido do sistema com sucesso.");
      await loadUsers();
      await loadLogs();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Operations: Product management submit (Add or Edit)
  const handleProductSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setError(null);
    setSuccess(null);

    const payload = {
      name: prodName,
      category: prodCategory,
      price: Number(prodPrice),
      stock: Number(prodStock),
      description: prodDescription,
      image: prodImage || undefined,
      featured: prodFeatured
    };

    try {
      let res;
      if (editingProduct) {
        res = await fetch(`/api/products/${editingProduct.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-user-role": currentUser.role
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("/api/products", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-role": currentUser.role
          },
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao salvar produto.");

      setSuccess(editingProduct ? "Produto atualizado com sucesso." : "Novo produto cadastrado.");
      setShowProductModal(false);
      clearProductForm();
      await loadProducts();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!currentUser) return;
    if (!window.confirm("Deseja deletar este produto do catálogo?")) return;

    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: { "x-user-role": currentUser.role }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao excluir produto.");

      setSuccess("Produto excluído com sucesso.");
      await loadProducts();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdPrice(p.price);
    setProdStock(p.stock);
    setProdDescription(p.description);
    setProdImage(p.image);
    setProdFeatured(p.featured);
    setShowProductModal(true);
  };

  const clearProductForm = () => {
    setEditingProduct(null);
    setProdName("");
    setProdCategory("computadores");
    setProdPrice("");
    setProdStock("");
    setProdDescription("");
    setProdImage("");
    setProdFeatured(false);
  };

  return (
    <div className="py-8 space-y-8 max-w-7xl mx-auto px-4" id="admin-panel">
      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="text-blue-600 animate-pulse" size={24} />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">DROPSHOP Admin</h1>
          </div>
          <p className="text-slate-500 text-sm mt-1 font-mono">
            Operador atual: <strong className="text-slate-700 font-bold">{currentUser?.name}</strong> (função: <span className="text-blue-600 font-bold capitalize">{currentUser?.role}</span>)
          </p>
        </div>
        <button
          onClick={initData}
          disabled={loading}
          className="flex items-center gap-1.5 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold hover:bg-slate-50 cursor-pointer disabled:opacity-50 font-mono shadow-sm transition-colors"
        >
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          Sincronizar Banco
        </button>
      </header>

      {/* Notifications banner */}
      {(error || success) && (
        <div className="space-y-2">
          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 p-4 rounded-xl text-xs font-semibold">
              Erro: {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 p-4 rounded-xl text-xs font-semibold">
              Sucesso: {success}
            </div>
          )}
        </div>
      )}

      {/* Navigation tabs */}
      <div className="flex border-b border-slate-200 text-sm" id="admin-tabs-nav">
        <button
          onClick={() => { setActiveTab("users"); setError(null); setSuccess(null); }}
          className={`px-4 py-3 font-semibold transition-colors flex items-center gap-2 cursor-pointer border-b-2 ${
            activeTab === "users"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Users size={16} />
          Controle de Usuários
        </button>
        <button
          onClick={() => { setActiveTab("products"); setError(null); setSuccess(null); }}
          className={`px-4 py-3 font-semibold transition-colors flex items-center gap-2 cursor-pointer border-b-2 ${
            activeTab === "products"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Package size={16} />
          Banco de Produtos
        </button>
        {currentUser?.role === "admin" && (
          <button
            onClick={() => { setActiveTab("logs"); setError(null); setSuccess(null); }}
            className={`px-4 py-3 font-semibold transition-colors flex items-center gap-2 cursor-pointer border-b-2 ${
              activeTab === "logs"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Activity size={16} />
            Auditoria de Logs
          </button>
        )}
      </div>

      {/* MAIN ADMIN GRIDS */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-blue-600/20 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
      ) : activeTab === "users" ? (
        /* USERS MANAGEMENT SHEET */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm" id="admin-users-table">
          <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Controle Total de Usuários ({users.length})</h2>
              <p className="text-slate-500 text-xs mt-0.5">Gerenciador de acessos e permissões integradas.</p>
            </div>
            {currentUser?.role !== "admin" && (
              <span className="text-[10px] uppercase font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-1 rounded">
                Modo Gerente: Privilégios Limitados
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-mono text-[10px] border-b border-slate-200">
                  <th className="p-4 font-bold">Nome completo</th>
                  <th className="p-4 font-bold">E-mail</th>
                  <th className="p-4 font-bold">Nível de Acesso (Função)</th>
                  <th className="p-4 font-bold">Status</th>
                  <th className="p-4 text-center font-bold">Ações de Controle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-bold text-slate-800">{u.name}</td>
                    <td className="p-4 font-mono text-slate-500">{u.email}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono border ${
                          u.role === "admin" 
                            ? "bg-blue-50 border-blue-200 text-blue-700" 
                            : u.role === "manager"
                              ? "bg-cyan-50 border-cyan-200 text-cyan-700"
                              : "bg-slate-50 border-slate-200 text-slate-600"
                        }`}>
                          {u.role}
                        </span>

                        {/* Dropdown for role promotion - Admin only, cannot edit yourself */}
                        {currentUser?.role === "admin" && u.id !== currentUser.id && (
                          <select
                            value={u.role}
                            onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                            className="bg-white border border-slate-200 text-slate-700 text-[11px] px-1.5 py-0.5 rounded outline-none cursor-pointer"
                          >
                            <option value="user">User</option>
                            <option value="manager">Manager</option>
                            <option value="admin">Admin</option>
                          </select>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono border ${
                        u.status === "active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {/* Status Toggle Button - Admin or Manager (except managers cannot edit admins) */}
                        {u.id !== currentUser?.id ? (
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`px-3 py-1 text-[10px] font-bold rounded cursor-pointer transition-colors border ${
                              u.status === "active"
                                ? "bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                                : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                            }`}
                          >
                            {u.status === "active" ? "Suspender" : "Reativar"}
                          </button>
                        ) : (
                          <span className="text-slate-400 text-[11px] font-mono">Você</span>
                        )}

                        {/* Permanent Delete Button - Admin only, cannot delete yourself */}
                        {currentUser?.role === "admin" && u.id !== currentUser.id && (
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1.5 bg-red-50 text-red-600 hover:text-red-700 rounded hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
                            title="Excluir Permanentemente"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === "products" ? (
        /* PRODUCTS DATABASE MANAGER */
        <div className="space-y-6" id="admin-products-table">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Banco de Dados de Produtos ({products.length})</h2>
              <p className="text-slate-500 text-xs">Adicione ou atualize produtos no catálogo virtual do e-commerce.</p>
            </div>
            <button
              onClick={() => { clearProductForm(); setShowProductModal(true); }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
            >
              <Plus size={14} />
              Novo Produto
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-mono text-[10px] border-b border-slate-200">
                    <th className="p-4 font-bold">Produto</th>
                    <th className="p-4 font-bold">Categoria</th>
                    <th className="p-4 font-bold">Preço</th>
                    <th className="p-4 font-bold">Estoque</th>
                    <th className="p-4 font-bold">Destaque</th>
                    <th className="p-4 text-center font-bold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={p.image} className="w-10 h-10 object-cover rounded-lg bg-slate-50 border border-slate-150" referrerPolicy="no-referrer" />
                          <div>
                            <p className="text-slate-850 font-bold">{p.name}</p>
                            <p className="text-[11px] text-slate-400 font-mono">ID: {p.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 capitalize font-mono text-slate-500">{p.category}</td>
                      <td className="p-4 font-extrabold text-blue-600">{(p.price).toLocaleString("pt-AO")} KZ</td>
                      <td className="p-4 font-mono text-slate-700">{p.stock} un.</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono border ${
                          p.featured ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-slate-100 text-slate-400 border-slate-200"
                        }`}>
                          {p.featured ? "SIM" : "NÃO"}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center items-center gap-2">
                          <button
                            onClick={() => openEditProduct(p)}
                            className="p-1.5 bg-white text-slate-600 hover:text-slate-900 rounded border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer shadow-sm"
                            title="Editar Produto"
                          >
                            <Edit size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-1.5 bg-red-50 text-red-700 hover:text-red-950 rounded hover:bg-red-100 border border-red-200 transition-colors cursor-pointer shadow-sm"
                            title="Deletar Produto"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* ACCESS AUDIT LOGS */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm" id="admin-logs-table">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-800">Histórico de Auditoria de Acesso (Banco de Logs)</h2>
            <p className="text-slate-500 text-xs mt-0.5">Ações automáticas e tentativas registradas no banco de dados.</p>
          </div>

          <div className="max-h-[500px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200 sticky top-0 font-bold">
                  <th className="p-4">Data e Hora</th>
                  <th className="p-4">IP</th>
                  <th className="p-4">Usuário</th>
                  <th className="p-4">Ação executada</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map(l => (
                  <tr key={l.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 text-slate-500">{new Date(l.timestamp).toLocaleString("pt-BR")}</td>
                    <td className="p-4 text-slate-700 font-bold">{l.ip}</td>
                    <td className="p-4">
                      <span className="font-bold text-slate-800">{l.userName}</span>
                      <span className="text-[10px] text-slate-400 block">{l.email}</span>
                    </td>
                    <td className="p-4 text-slate-650 font-sans text-xs">{l.action}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        l.status === "success"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* NEW/EDIT PRODUCT MODAL */}
      {showProductModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-lg w-full relative space-y-4 shadow-2xl">
            <button
              onClick={() => setShowProductModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
              <Package className="text-blue-600" size={18} />
              {editingProduct ? "Editar Produto" : "Cadastrar Novo Produto"}
            </h3>

            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Nome do Produto</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Teclado Keychron K2 V2"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 px-3 py-2 rounded text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Categoria</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 px-3 py-2 rounded text-xs outline-none cursor-pointer focus:border-blue-500"
                  >
                    <option value="computadores">Computadores</option>
                    <option value="smartphones">Smartphones</option>
                    <option value="acessorios">Acessórios</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Destaque</label>
                  <select
                    value={prodFeatured ? "sim" : "nao"}
                    onChange={(e) => setProdFeatured(e.target.value === "sim")}
                    className="w-full bg-white border border-slate-200 text-slate-800 px-3 py-2 rounded text-xs outline-none cursor-pointer focus:border-blue-500"
                  >
                    <option value="nao">Não exibir em Destaque</option>
                    <option value="sim">Exibir em Destaque</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Preço (KZ)</label>
                  <input
                    type="number"
                    required
                    placeholder="Ex: 85000"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 text-slate-800 px-3 py-2 rounded text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Estoque inicial</label>
                  <input
                    type="number"
                    required
                    placeholder="Ex: 10"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 text-slate-800 px-3 py-2 rounded text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>

                <div className="col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">URL da Imagem (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ex: https://images.unsplash.com/photo-..."
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 px-3 py-2 rounded text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>

                <div className="col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Descrição curta</label>
                  <textarea
                    required
                    placeholder="Insira detalhes e especificações sobre o eletrônico..."
                    value={prodDescription}
                    onChange={(e) => setProdDescription(e.target.value)}
                    rows={3}
                    className="w-full bg-white border border-slate-200 text-slate-800 p-3 rounded text-xs outline-none resize-none leading-relaxed focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-md"
                >
                  {editingProduct ? "Salvar Alterações" : "Adicionar Produto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
