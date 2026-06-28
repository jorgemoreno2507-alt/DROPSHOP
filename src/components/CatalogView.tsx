import { useState, useEffect } from "react";
import { Search, ShoppingCart, FilterX, HelpCircle, ServerCrash } from "lucide-react";
import { Product } from "../types";

interface CatalogViewProps {
  onAddToCart: (product: Product) => void;
}

export default function CatalogView({ onAddToCart }: CatalogViewProps) {
  // Filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("todos");
  const [minPrice, setMinPrice] = useState<number | "">("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");

  // DB state
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorSimulated, setErrorSimulated] = useState(false); // To let them simulate the XAMPP error from the screenshot!
  const [backendError, setBackendError] = useState<string | null>(null);

  // Fetch products
  const fetchProducts = async () => {
    setLoading(true);
    setBackendError(null);
    try {
      // Build query string
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (category && category !== "todos") params.append("category", category);
      if (minPrice !== "") params.append("minPrice", minPrice.toString());
      if (maxPrice !== "") params.append("maxPrice", maxPrice.toString());

      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) {
        throw new Error("Erro ao carregar do banco de dados.");
      }
      const data = await res.json();
      setProducts(data);
    } catch (err: any) {
      setBackendError(err.message || "Erro desconhecido ao carregar produtos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, category, minPrice, maxPrice]);

  const clearFilters = () => {
    setSearch("");
    setCategory("todos");
    setMinPrice("");
    setMaxPrice("");
  };

  return (
    <div className="py-8 space-y-8 max-w-7xl mx-auto px-4" id="catalog-view">
      {/* Simulation Banner - educational helper */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-wrap items-center justify-between gap-3 text-sm shadow-sm">
        <div className="flex items-center gap-2">
          <HelpCircle size={18} className="text-blue-600" />
          <span className="text-slate-600 font-medium">
            Dica Acadêmica: O projeto original exibe um erro de carregamento se o servidor PHP ou o XAMPP estiverem offline.
          </span>
        </div>
        <button
          onClick={() => setErrorSimulated(!errorSimulated)}
          className={`px-3 py-1.5 rounded-md text-xs font-bold font-mono transition-colors cursor-pointer ${
            errorSimulated 
              ? "bg-red-100 text-red-700 border border-red-200" 
              : "bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100"
          }`}
        >
          {errorSimulated ? "🔴 Simulação de Erro Ligada" : "⚪️ Simular Erro do XAMPP"}
        </button>
      </div>

      {/* Main filter container */}
      <div className="bg-white border border-slate-200 p-6 rounded-xl space-y-6 shadow-sm" id="catalog-filters-box">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Encontrar Produtos</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search bar */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Pesquisar por nome</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Ex: Lenovo, iPhone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 placeholder-slate-400 px-3 py-2.5 rounded-lg text-sm transition-all outline-none"
              />
              <Search className="absolute right-3 top-3 text-slate-400" size={16} />
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 px-3 py-2.5 rounded-lg text-sm transition-all outline-none cursor-pointer"
            >
              <option value="todos">Todas as categorias</option>
              <option value="computadores">Computadores</option>
              <option value="smartphones">Smartphones</option>
              <option value="acessorios">Acessórios</option>
            </select>
          </div>

          {/* Min Price */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Preço Mínimo (KZ)</label>
            <input
              type="number"
              placeholder="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value === "" ? "" : Number(e.target.value))}
              className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 px-3 py-2.5 rounded-lg text-sm transition-all outline-none"
            />
          </div>

          {/* Max Price */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Preço Máximo (KZ)</label>
            <input
              type="number"
              placeholder="9999999"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value === "" ? "" : Number(e.target.value))}
              className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 px-3 py-2.5 rounded-lg text-sm transition-all outline-none"
            />
          </div>
        </div>

        {/* Clear filter and results stats */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-mono">
          <span className="text-slate-400">Resultados instantâneos</span>
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 bg-white text-slate-700 hover:text-slate-900 border border-slate-200 px-3 py-2 rounded-md hover:bg-slate-50 transition-colors cursor-pointer shadow-sm"
            id="btn-clear-filters"
          >
            <FilterX size={12} />
            Limpar filtros
          </button>
        </div>
      </div>

      {/* Products Display Container */}
      {errorSimulated ? (
        /* The Simulated error from screenshot 2: "Erro ao carregar. Verifica o XAMPP." */
        <div className="flex flex-col items-center justify-center text-center py-20 px-6 bg-red-50 border border-red-200 rounded-xl space-y-4">
          <ServerCrash size={48} className="text-red-600 animate-bounce" />
          <h2 className="text-xl font-bold text-red-700 font-mono">Erro ao carregar. Verifica o XAMPP.</h2>
          <p className="text-sm text-red-600 max-w-lg leading-relaxed">
            Seu servidor de banco de dados local MySQL ou o módulo Apache no painel do XAMPP estão desligados. Certifique-se de que o MySQL e o PHP estão rodando na porta correta!
          </p>
          <button
            onClick={() => setErrorSimulated(false)}
            className="px-4 py-2 bg-white text-red-700 border border-red-200 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors cursor-pointer shadow-sm"
          >
            Recuperar Conexão (Desligar Simulação)
          </button>
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600/30 border-t-blue-500 rounded-full animate-spin"></div>
          <span className="text-sm text-slate-500 font-mono">Acessando banco de dados...</span>
        </div>
      ) : backendError ? (
        <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-red-50 border border-red-100 rounded-xl space-y-3">
          <span className="text-red-700 font-mono text-sm">{backendError}</span>
          <button onClick={fetchProducts} className="text-blue-600 hover:underline text-xs font-semibold cursor-pointer">Tentar Novamente</button>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 bg-white border border-slate-200 rounded-xl space-y-3 shadow-sm">
          <p className="text-slate-500 font-medium">Nenhum produto corresponde aos filtros aplicados.</p>
          <button onClick={clearFilters} className="text-blue-600 text-xs hover:underline font-semibold cursor-pointer">Limpar filtros</button>
        </div>
      ) : (
        /* Grid of Products */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="products-catalog-grid">
          {products.map(p => (
            <div 
              key={p.id}
              className="bg-white border border-slate-200 hover:border-blue-500/20 rounded-xl overflow-hidden group flex flex-col h-full hover:shadow-lg transition-all duration-300 shadow-sm"
            >
              {/* Image */}
              <div className="relative aspect-video overflow-hidden bg-slate-100">
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                {p.stock === 0 ? (
                  <div className="absolute top-2 right-2 bg-red-50 text-red-700 border border-red-100 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono">
                    Esgotado
                  </div>
                ) : p.stock <= 3 ? (
                  <div className="absolute top-2 right-2 bg-amber-50 text-amber-700 border border-amber-100 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono">
                    Últimas {p.stock}
                  </div>
                ) : null}
                <span className="absolute bottom-2 left-2 bg-slate-900/80 border border-slate-700/50 text-white text-[10px] uppercase font-bold font-mono px-2 py-0.5 rounded">
                  {p.category}
                </span>
              </div>

              {/* Product Info */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <h3 className="text-slate-800 font-bold group-hover:text-blue-600 transition-colors line-clamp-1">
                    {p.name}
                  </h3>
                  <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed min-h-[2.5rem]">
                    {p.description}
                  </p>
                </div>

                <div className="space-y-3">
                  {/* Price and Stock count */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-extrabold text-slate-900">
                        {p.price.toLocaleString("pt-AO")}
                      </span>
                      <span className="text-xs text-slate-450 font-semibold uppercase">KZ</span>
                    </div>
                    <span className="text-[11px] text-slate-550 font-mono">
                      Estoque: <strong className="text-slate-700 font-bold">{p.stock}</strong>
                    </span>
                  </div>

                  {/* Add to cart */}
                  <button
                    onClick={() => onAddToCart(p)}
                    disabled={p.stock === 0}
                    className="w-full py-2 bg-blue-50 hover:bg-blue-600 border border-blue-200 text-blue-600 hover:text-white font-bold text-xs rounded-lg transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-50 disabled:hover:text-blue-600"
                  >
                    <ShoppingCart size={13} />
                    {p.stock === 0 ? "Esgotado" : "Adicionar"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
