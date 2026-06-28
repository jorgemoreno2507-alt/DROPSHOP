import { useState } from "react";
import { phpCodeTemplates } from "../utils/phpCodeTemplates";
import { Code, Copy, Check, FileCode, CheckCircle2, AlertTriangle, ShieldCheck, Database, Layout } from "lucide-react";

export default function AboutView() {
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeFile = phpCodeTemplates[activeFileIndex];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="py-8 space-y-12 max-w-7xl mx-auto px-4" id="about-view">
      
      {/* Intro section */}
      <section className="text-center space-y-4 max-w-3xl mx-auto" id="about-intro">
        <span className="text-4xl" role="img" aria-label="shopping bag">🛍️</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Sobre o DROPSHOP</h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          O DROPSHOP é um projeto educacional de loja online (e-commerce) de eletrônicos e tecnologia desenvolvido para fins acadêmicos. Simula uma plataforma completa com controle avançado de banco de dados, login de usuários e privilégios administrativos.
        </p>
      </section>

      {/* Main About layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" id="about-details-grid">
        {/* Left column: Info cards */}
        <div className="space-y-6">
          
          {/* Card: O que é? */}
          <div className="bg-white border border-slate-200 p-6 rounded-xl space-y-3 shadow-sm">
            <h3 className="text-slate-800 font-bold text-lg flex items-center gap-2">
              <span className="text-base">📋</span> O que é?
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Diferente de sistemas estáticos, este portal demonstra como funciona um ecossistema com **cadastro de usuários (criptografado em BCRYPT)**, verificação em sessões autenticadas, rastreabilidade via logs de auditoria e edição de privilégios de acesso (Admin vs Gerente vs Cliente) no banco de dados relacional.
            </p>
          </div>

          {/* Card: Tecnologias simuladas */}
          <div className="bg-white border border-slate-200 p-6 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-slate-800 font-bold text-lg flex items-center gap-2">
              <span className="text-base">🛠️</span> Arquitetura Acadêmica Recomendada
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-150">
                <span className="text-blue-600 font-extrabold text-sm block mb-1">PHP 8+ / PDO</span>
                <p className="text-slate-500 leading-relaxed text-[11px]">Conexões com PDO. Prepared Statements garantem imunidade contra SQL Injection.</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-150">
                <span className="text-cyan-600 font-extrabold text-sm block mb-1">MySQL / SQL</span>
                <p className="text-slate-500 leading-relaxed text-[11px]">Banco com integridade relacional. Tabelas para usuários, logs e auditoria.</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-150">
                <span className="text-emerald-600 font-extrabold text-sm block mb-1">HTML5 + CSS3</span>
                <p className="text-slate-500 leading-relaxed text-[11px]">Estrutura responsiva com layout moderno e glassmorphism adaptativo.</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-150">
                <span className="text-pink-600 font-extrabold text-sm block mb-1">Vanilla JS</span>
                <p className="text-slate-500 leading-relaxed text-[11px]">Processamento dinâmico na Web para filtragens e buscas instantâneas.</p>
              </div>
            </div>
          </div>

          {/* Card: Funcionalidades */}
          <div className="bg-white border border-slate-200 p-6 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-slate-800 font-bold text-lg flex items-center gap-2">
              <span className="text-base">✨</span> Funcionalidades Demonstradas
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-semibold">✓</span>
                <span>Registro de conta com hash seguro</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-semibold">✓</span>
                <span>Login/logout com sessões seguras</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-semibold">✓</span>
                <span>Recuperação de senha por token</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-semibold">✓</span>
                <span>Filtros e pesquisas em tempo real</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-semibold">✓</span>
                <span>Carrinho de compras persistido</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-semibold">✓</span>
                <span>Checkout com endereço preenchido</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-semibold">✓</span>
                <span>Painel Admin: alterar permissões</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-600 font-semibold">✓</span>
                <span>Logs de auditoria de acessos</span>
              </div>
            </div>
          </div>

          {/* Warning banner */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex gap-3 text-xs text-amber-800 leading-relaxed shadow-sm">
            <AlertTriangle size={20} className="shrink-0 text-amber-600" />
            <div>
              <strong className="text-amber-900 font-bold">Nota Escolar:</strong> Este projeto foi concebido para fins exclusivamente educativos de treinamento. Os tokens de reset e de validações no protótipo são exibidos diretamente em tela para fins de depuração rápida sem necessidade de servidor SMTP real.
            </div>
          </div>

        </div>

        {/* Right column: Interactive PHP Code Exporter */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col h-[650px] shadow-sm" id="php-code-explorer">
          
          {/* Header */}
          <div className="p-5 border-b border-slate-100 bg-slate-50">
            <h3 className="text-slate-800 font-bold text-lg flex items-center gap-2">
              <Code className="text-blue-600" size={18} />
              Arquivos PHP & MySQL Acadêmicos
            </h3>
            <p className="text-slate-500 text-xs mt-0.5">Use estes scripts no seu XAMPP (pasta htdocs) para criar o banco e rodar localmente!</p>
          </div>

          {/* Files select tabs */}
          <div className="flex bg-slate-100 border-b border-slate-200 overflow-x-auto">
            {phpCodeTemplates.map((file, idx) => (
              <button
                key={file.name}
                onClick={() => setActiveFileIndex(idx)}
                className={`px-4 py-3 text-xs font-mono font-bold shrink-0 transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
                  activeFileIndex === idx
                    ? "border-blue-600 bg-white text-blue-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <FileCode size={13} />
                {file.name}
              </button>
            ))}
          </div>

          {/* Description and copy bar */}
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs gap-3">
            <p className="text-slate-600 leading-relaxed line-clamp-2 max-w-md">{activeFile.description}</p>
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-white text-slate-700 hover:text-slate-950 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer flex items-center gap-1 shrink-0 font-mono text-[11px] shadow-sm transition-colors"
            >
              {copied ? (
                <>
                  <Check size={12} className="text-emerald-600" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy size={12} />
                  Copiar Código
                </>
              )}
            </button>
          </div>

          {/* Real code box */}
          <div className="flex-1 overflow-auto bg-slate-900 p-5 font-mono text-xs text-slate-200 select-text leading-relaxed">
            <pre className="whitespace-pre">{activeFile.code}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
