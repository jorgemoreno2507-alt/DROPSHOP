import { useState, FormEvent } from "react";
import { Trash2, ShoppingBag, Plus, Minus, CreditCard, Landmark, Coins, MapPin } from "lucide-react";
import { CartItem, User } from "../types";

interface CartViewProps {
  cart: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  currentUser: User | null;
  onClearCart: () => void;
}

export default function CartView({ cart, onUpdateQuantity, onRemoveItem, currentUser, onClearCart }: CartViewProps) {
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("multicaixa");
  const [submitting, setSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!address.trim()) {
      setError("Por favor, preencha o endereço de entrega.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        items: cart,
        address,
        paymentMethod,
        userId: currentUser?.id || "guest",
        userName: currentUser?.name || "Visitante",
        userEmail: currentUser?.email || "guest@dropshop.com",
        ipAddress: "127.0.0.1"
      };

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao processar o checkout.");
      }

      setSuccessOrder(data);
      onClearCart(); // empty cart
    } catch (err: any) {
      setError(err.message || "Erro de rede ao finalizar compra.");
    } finally {
      setSubmitting(false);
    }
  };

  if (successOrder) {
    return (
      <div className="py-16 max-w-xl mx-auto px-4 text-center space-y-6" id="cart-success-screen">
        <div className="w-16 h-16 bg-blue-50 border border-blue-200 text-blue-600 rounded-full flex items-center justify-center mx-auto text-3xl shadow-md">
          ✓
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Pedido Recebido!</h2>
          <p className="text-blue-600 font-semibold font-mono text-sm">Nº do Pedido: #{successOrder.id}</p>
          <p className="text-slate-600 text-sm leading-relaxed max-w-sm mx-auto">
            Sua compra de <strong className="text-slate-800">{successOrder.total.toLocaleString("pt-AO")} KZ</strong> foi efetuada e gravada com sucesso no banco de dados.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl text-left text-xs font-mono space-y-3 shadow-sm">
          <p className="text-slate-600"><strong className="text-slate-850">Endereço de Entrega:</strong> {successOrder.address}</p>
          <p className="text-slate-600">
            <strong className="text-slate-850">Forma de Pagamento:</strong>{" "}
            {successOrder.paymentMethod === "multicaixa" 
              ? "Referência Multicaixa" 
              : successOrder.paymentMethod === "transferencia" 
                ? "Transferência Bancária" 
                : "Dinheiro na Entrega"}
          </p>
          <p className="text-slate-600"><strong className="text-slate-850">Status no Sistema:</strong> <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">{successOrder.status}</span></p>
        </div>

        <button
          onClick={() => setSuccessOrder(null)}
          className="px-6 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-lg hover:bg-blue-700 transition-colors shadow-md cursor-pointer"
        >
          Continuar Comprando
        </button>
      </div>
    );
  }

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 space-y-8" id="cart-view">
      <div className="flex items-center space-x-2">
        <ShoppingBag className="text-blue-600" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Seu Carrinho</h1>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-20 bg-white border border-slate-200 rounded-xl space-y-4 shadow-sm">
          <ShoppingBag size={48} className="text-slate-400 mx-auto" />
          <p className="text-slate-600 font-semibold">Seu carrinho está vazio.</p>
          <p className="text-slate-400 text-xs max-w-xs mx-auto">Navegue por nosso catálogo e adicione os melhores produtos de tecnologia.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart items list */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <div 
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4 hover:border-slate-300 transition-all shadow-sm"
              >
                {/* Image */}
                <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-lg overflow-hidden shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>

                {/* Details */}
                <div className="flex-1 text-center sm:text-left space-y-1">
                  <h3 className="text-slate-800 font-bold text-sm line-clamp-1">{item.name}</h3>
                  <p className="text-slate-400 text-xs font-mono capitalize">{item.category}</p>
                  <p className="text-blue-600 font-bold text-sm">{(item.price).toLocaleString("pt-AO")} KZ</p>
                </div>

                {/* Actions (Quantity and delete) */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-1">
                    <button 
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      className="p-1 hover:text-blue-600 text-slate-500 transition-colors cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="text-xs text-slate-700 font-bold font-mono px-3">{item.quantity}</span>
                    <button 
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      className="p-1 hover:text-blue-600 text-slate-500 transition-colors cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="text-slate-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Remover do carrinho"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout & Summary Form */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 h-fit space-y-6 shadow-sm">
            <h3 className="text-slate-800 font-bold text-lg">Resumo da Compra</h3>

            {/* Price breakdown */}
            <div className="space-y-3 border-b border-slate-100 pb-4 text-sm font-mono">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{total.toLocaleString("pt-AO")} KZ</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Entrega</span>
                <span className="text-emerald-600 font-semibold">Grátis</span>
              </div>
              <div className="flex justify-between text-slate-900 font-extrabold text-base border-t border-slate-100 pt-2">
                <span>Total</span>
                <span className="text-blue-600">{total.toLocaleString("pt-AO")} KZ</span>
              </div>
            </div>

            {/* Checkout Form */}
            <form onSubmit={handleCheckout} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-lg text-xs font-semibold text-center">
                  {error}
                </div>
              )}

              {/* Delivery Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono flex items-center gap-1">
                  <MapPin size={12} />
                  Endereço de Entrega
                </label>
                <textarea
                  required
                  placeholder="Ex: Luanda, Bairro Alvalade, Rua Comandante Gika, Casa 12B"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 placeholder-slate-400 p-3 rounded-lg text-xs outline-none resize-none leading-relaxed"
                />
              </div>

              {/* Payment Methods selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                  Método de Pagamento
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {/* Multicaixa */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("multicaixa")}
                    className={`p-3 rounded-lg border text-center flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === "multicaixa"
                        ? "bg-blue-50 border-blue-500 text-blue-700"
                        : "bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <CreditCard size={16} />
                    <span className="text-[10px] font-bold uppercase font-mono">Multicaixa</span>
                  </button>

                  {/* Transfer */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("transferencia")}
                    className={`p-3 rounded-lg border text-center flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === "transferencia"
                        ? "bg-blue-50 border-blue-500 text-blue-700"
                        : "bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <Landmark size={16} />
                    <span className="text-[10px] font-bold uppercase font-mono">Transf.</span>
                  </button>

                  {/* Cash */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("dinheiro")}
                    className={`p-3 rounded-lg border text-center flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === "dinheiro"
                        ? "bg-blue-50 border-blue-500 text-blue-700"
                        : "bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <Coins size={16} />
                    <span className="text-[10px] font-bold uppercase font-mono">Dinheiro</span>
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-lg shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                {submitting ? "Gravando no Banco..." : "Finalizar Pedido"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
