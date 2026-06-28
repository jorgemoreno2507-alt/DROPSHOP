import { ArrowRight, Flame, ShieldAlert, BadgeCheck, PhoneCall, Sparkles } from "lucide-react";
import { Product } from "../types";
import { motion } from "motion/react";

interface HomeViewProps {
  products: Product[];
  setView: (view: string) => void;
  onAddToCart: (product: Product) => void;
  currentUser: any;
}

export default function HomeView({ products, setView, onAddToCart, currentUser }: HomeViewProps) {
  const featuredProducts = products.filter(p => p.featured).slice(0, 4);

  return (
    <div className="space-y-16 py-8" id="home-view">
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6 px-4 py-8 relative">
        {/* Subtle glowing backgrounds */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-500/5 blur-[120px] rounded-full -z-10 pointer-events-none"></div>
        <div className="absolute top-1/3 left-1/3 w-60 h-60 bg-indigo-500/5 blur-[100px] rounded-full -z-10 pointer-events-none"></div>

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-100 px-4 py-1.5 rounded-full text-xs font-semibold text-blue-700 shadow-sm">
          <Sparkles size={12} className="text-blue-500 animate-pulse" />
          <span>✦ A LOJA DE TECNOLOGIA MAIS COMPLETA E SIMPLES DE USAR</span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
          Tecnologia <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">ao Melhor Preço</span>
        </h1>

        {/* Subtitle */}
        <p className="text-slate-600 text-lg sm:text-xl max-w-2xl mx-auto font-normal leading-relaxed">
          Computadores, smartphones, acessórios e muito mais. Entrega garantida e suporte de qualidade.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <button
            onClick={() => setView("catalog")}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2 hover:translate-x-1 duration-150"
            id="hero-btn-products"
          >
            Ver Produtos
            <ArrowRight size={16} />
          </button>
          
          {!currentUser && (
            <button
              onClick={() => setView("auth-register")}
              className="px-8 py-3 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 shadow-sm transition-colors cursor-pointer"
              id="hero-btn-signup"
            >
              Criar Conta
            </button>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-4 max-w-7xl mx-auto" id="home-features">
        {/* Feature 1 */}
        <div className="bg-white border border-slate-200 hover:border-blue-500/20 p-6 rounded-xl transition-all hover:-translate-y-1 shadow-sm hover:shadow-md group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-xl group-hover:bg-blue-500/10 transition-all rounded-full pointer-events-none"></div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4">
            <Flame size={18} />
          </div>
          <h3 className="text-slate-800 font-bold text-lg mb-1">Sagacidade</h3>
          <p className="text-blue-600 text-xs font-semibold uppercase mb-2 font-mono">Entrega Rápida</p>
          <p className="text-slate-500 text-sm leading-relaxed">
            Entregamos nos principais bairros com agilidade e total rastreamento em até 24h.
          </p>
        </div>

        {/* Feature 2 */}
        <div className="bg-white border border-slate-200 hover:border-blue-500/20 p-6 rounded-xl transition-all hover:-translate-y-1 shadow-sm hover:shadow-md group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 blur-xl group-hover:bg-indigo-500/10 transition-all rounded-full pointer-events-none"></div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4">
            <ShieldAlert size={18} />
          </div>
          <h3 className="text-slate-800 font-bold text-lg mb-1">Segurança</h3>
          <p className="text-blue-600 text-xs font-semibold uppercase mb-2 font-mono">Compra Segura</p>
          <p className="text-slate-500 text-sm leading-relaxed">
            Pagamentos integrados via Multicaixa, transferência bancária segura ou dinheiro no ato.
          </p>
        </div>

        {/* Feature 3 */}
        <div className="bg-white border border-slate-200 hover:border-blue-500/20 p-6 rounded-xl transition-all hover:-translate-y-1 shadow-sm hover:shadow-md group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 blur-xl group-hover:bg-indigo-500/10 transition-all rounded-full pointer-events-none"></div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4">
            <BadgeCheck size={18} />
          </div>
          <h3 className="text-slate-800 font-bold text-lg mb-1">Qualidade do que é nosso</h3>
          <p className="text-blue-600 text-xs font-semibold uppercase mb-2 font-mono">Produtos Originais</p>
          <p className="text-slate-500 text-sm leading-relaxed">
            Todos os produtos são inspecionados com garantia e nota fiscal emitida diretamente no checkout.
          </p>
        </div>

        {/* Feature 4 */}
        <div className="bg-white border border-slate-200 hover:border-blue-500/20 p-6 rounded-xl transition-all hover:-translate-y-1 shadow-sm hover:shadow-md group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-xl group-hover:bg-blue-500/10 transition-all rounded-full pointer-events-none"></div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4">
            <PhoneCall size={18} />
          </div>
          <h3 className="text-slate-800 font-bold text-lg mb-1">Apoio ao cliente</h3>
          <p className="text-blue-600 text-xs font-semibold uppercase mb-2 font-mono">Suporte 24/7</p>
          <p className="text-slate-500 text-sm leading-relaxed">
            Nossa equipe de pós-venda está à sua disposição no WhatsApp para esclarecer qualquer dúvida técnica.
          </p>
        </div>
      </section>

      {/* Featured Products */}
      <section className="px-4 max-w-7xl mx-auto space-y-6" id="home-featured-products">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Produtos em Destaque</h2>
            <p className="text-sm text-slate-500">Os mais vendidos desta semana com preços imperdíveis.</p>
          </div>
          <button
            onClick={() => setView("catalog")}
            className="text-blue-600 hover:text-blue-700 text-sm font-semibold flex items-center gap-1 hover:underline cursor-pointer group"
          >
            Ver todos
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="text-center py-12 text-slate-500 bg-white border border-slate-200 rounded-xl font-mono shadow-sm">
            Nenhum produto em destaque no momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map(p => (
              <div 
                key={p.id}
                className="bg-white border border-slate-200 hover:border-blue-500/20 rounded-xl overflow-hidden group flex flex-col h-full hover:shadow-lg transition-all duration-300 shadow-sm"
              >
                {/* Product Image */}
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
                    <div className="absolute top-2 right-2 bg-amber-50 text-amber-700 border border-amber-100 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono animate-pulse">
                      Últimas unidades ({p.stock})
                    </div>
                  ) : null}
                  <span className="absolute bottom-2 left-2 bg-slate-900/80 border border-slate-700/50 text-white text-[10px] uppercase font-bold font-mono px-2 py-0.5 rounded">
                    {p.category}
                  </span>
                </div>

                {/* Product Info */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-slate-800 font-bold group-hover:text-blue-600 transition-colors line-clamp-1">
                      {p.name}
                    </h3>
                    <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed min-h-[2.5rem]">
                      {p.description}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {/* Price */}
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-extrabold text-slate-900">
                        {p.price.toLocaleString("pt-AO")}
                      </span>
                      <span className="text-xs text-slate-450 font-semibold uppercase">KZ</span>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() => onAddToCart(p)}
                      disabled={p.stock === 0}
                      className="w-full py-2 bg-blue-50 hover:bg-blue-600 border border-blue-200 text-blue-600 hover:text-white font-bold text-xs rounded-lg transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-50 disabled:hover:text-blue-600"
                    >
                      {p.stock === 0 ? "Indisponível" : "Adicionar ao Carrinho"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer copyright */}
      <footer className="text-center text-xs text-slate-400 pt-8 border-t border-slate-200 font-mono">
        © 2026 DROPSHOP — Todos os direitos reservados.
      </footer>
    </div>
  );
}
