import { useState, FormEvent } from "react";
import { User, ShieldAlert, KeyRound, ArrowLeft, RefreshCw, BadgeHelp, CheckCircle2 } from "lucide-react";

interface AuthViewProps {
  initialMode: "login" | "register";
  onAuthSuccess: (user: any) => void;
  setView: (view: string) => void;
}

export default function AuthView({ initialMode, onAuthSuccess, setView }: AuthViewProps) {
  const [mode, setMode] = useState<"login" | "register" | "forgot">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"admin" | "manager" | "user">("user"); // Allow selection in prototype for easy testing!
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Simulated password reset token
  const [resetToken, setResetToken] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setResetToken(null);
    setLoading(true);

    try {
      if (mode === "login") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, ipAddress: "127.0.0.1" })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erro ao realizar login.");
        
        onAuthSuccess(data.user);
        setView("home");
      } else if (mode === "register") {
        if (password !== confirmPassword) {
          throw new Error("As senhas não coincidem.");
        }
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role, ipAddress: "127.0.0.1" })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erro ao realizar cadastro.");

        setSuccessMsg("Cadastro efetuado! Faça login agora.");
        setMode("login");
        // Clear fields
        setPassword("");
        setConfirmPassword("");
      } else if (mode === "forgot") {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "E-mail não encontrado no banco.");

        setResetToken(data.token);
        setSuccessMsg(`Simulação executada! Use o token abaixo para redefinir a senha.`);
      }
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  // Pre-fill helpers for demo evaluation
  const prefill = (uEmail: string, uPass: string) => {
    setEmail(uEmail);
    setPassword(uPass);
    setError(null);
  };

  return (
    <div className="py-12 flex flex-col items-center justify-center min-h-[80vh] px-4 space-y-8" id="auth-screen">
      
      {/* Pre-fill helpers row (Acadêmico) */}
      <div className="bg-white border border-slate-200 p-5 rounded-xl max-w-md w-full space-y-3 shadow-sm" id="credentials-helpers">
        <h3 className="text-slate-700 font-bold text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 text-blue-600">
          <BadgeHelp size={14} />
          Credenciais do Protótipo (Banco de Dados)
        </h3>
        <p className="text-slate-500 text-[11px] leading-relaxed">
          O banco de dados foi pré-preenchido com usuários de teste. Clique em um botão abaixo para autocompletar e testar diferentes níveis de acesso.
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => prefill("admin@dropshop.com", "admin123")}
            className="p-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-[10px] font-bold font-mono rounded-lg transition-colors cursor-pointer"
          >
            Administrador
          </button>
          <button
            onClick={() => prefill("manager@dropshop.com", "manager123")}
            className="p-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-[10px] font-bold font-mono rounded-lg transition-colors cursor-pointer"
          >
            Gerente
          </button>
          <button
            onClick={() => prefill("user@dropshop.com", "user123")}
            className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold font-mono rounded-lg transition-colors cursor-pointer"
          >
            Cliente Comum
          </button>
        </div>
      </div>

      {/* Main card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full relative overflow-hidden shadow-xl">
        <div className="absolute top-0 left-0 w-full h-[4px] bg-blue-600"></div>

        <div className="text-center space-y-1 mb-8">
          <span className="text-xs font-extrabold tracking-widest text-blue-600 uppercase">
            DROPSHOP
          </span>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            {mode === "login" 
              ? "Bem-vindo de volta" 
              : mode === "register" 
                ? "Criar conta" 
                : "Recuperar senha"}
          </h2>
          <p className="text-slate-500 text-xs">
            {mode === "login" 
              ? "Entra na tua conta para continuar" 
              : mode === "register" 
                ? "Regista-te gratuitamente e começa a comprar" 
                : "Insira seu e-mail para recuperar o token"}
          </p>
        </div>

        {/* Dynamic Forms */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
              <ShieldAlert size={14} className="shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 p-3.5 rounded-xl text-xs font-semibold flex flex-col gap-1">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} className="shrink-0 text-emerald-600" />
                {successMsg}
              </span>
              
              {/* Reset token display for forgot mode */}
              {resetToken && (
                <div className="mt-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex items-center justify-between">
                  <span className="text-slate-400 text-[10px] uppercase font-mono">TOKEN:</span>
                  <span className="text-blue-600 font-extrabold tracking-widest text-sm font-mono">{resetToken}</span>
                </div>
              )}
            </div>
          )}

          {/* Name Field (Only on Register) */}
          {mode === "register" && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Nome Completo</label>
              <input
                type="text"
                required
                placeholder="Jorge Moreno"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 placeholder-slate-400 px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
              />
            </div>
          )}

          {/* Email Field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
              {mode === "forgot" ? "Email da Conta" : "Email"}
            </label>
            <input
              type="email"
              required
              placeholder="jorgemoreno@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 placeholder-slate-400 px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
            />
          </div>

          {/* Password Fields (Only on Login or Register) */}
          {mode !== "forgot" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Senha</label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => setMode("forgot")}
                    className="text-[11px] text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                  >
                    Esqueci a senha
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                placeholder={mode === "register" ? "Min 8 caracteres, maiúscula, número..." : "••••••••••••"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 placeholder-slate-400 px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
              />
            </div>
          )}

          {/* Confirm Password & Role Select (Only on Register) */}
          {mode === "register" && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Confirmar Senha</label>
                <input
                  type="password"
                  required
                  placeholder="Repete a senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 placeholder-slate-400 px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
                />
              </div>

              {/* Account Level Selector - prototype ease */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Tipo de Acesso (Protótipo)</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 px-3 py-2.5 rounded-lg text-sm outline-none transition-all cursor-pointer"
                >
                  <option value="user">Cliente Comum (user)</option>
                  <option value="manager">Gerente (manager)</option>
                  <option value="admin">Administrador Geral (admin)</option>
                </select>
              </div>
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-lg shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            {loading ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : mode === "login" ? (
              "Entrar"
            ) : mode === "register" ? (
              "Criar conta"
            ) : (
              "Gerar token de reset"
            )}
          </button>
        </form>

        {/* Navigation back and forth */}
        <div className="mt-6 text-center text-xs text-slate-500 border-t border-slate-100 pt-4 font-mono">
          {mode === "login" ? (
            <p>
              Já tens conta?{" "}
              <button onClick={() => setMode("register")} className="text-blue-600 hover:underline font-bold cursor-pointer">
                Criar Conta
              </button>
            </p>
          ) : mode === "register" ? (
            <p>
              Já tens conta?{" "}
              <button onClick={() => setMode("login")} className="text-blue-600 hover:underline font-bold cursor-pointer">
                Entrar
              </button>
            </p>
          ) : (
            <button 
              onClick={() => setMode("login")} 
              className="flex items-center gap-1 mx-auto text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <ArrowLeft size={12} />
              Voltar ao Login
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
