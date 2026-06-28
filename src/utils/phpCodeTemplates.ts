export interface PHPFile {
  name: string;
  description: string;
  language: string;
  code: string;
}

export const phpCodeTemplates: PHPFile[] = [
  {
    name: "conexao.php",
    description: "Configuração segura de conexão com o banco de dados MySQL utilizando PDO (PHP Data Objects).",
    language: "php",
    code: `<?php
// conexao.php
// Configuração da conexão com o banco de dados utilizando PDO (Recomendado por segurança)

$host = 'localhost';
$dbname = 'dropshop_db';
$username = 'root';
$password = ''; // No XAMPP o padrão é vazio

try {
    // Inicializa a conexão PDO com configurações de segurança
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, // Lança exceções em caso de erros
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, // Retorna resultados como array associativo
        PDO::ATTR_EMULATE_PREPARES => false, // Desativa emulação de prepared statements para segurança real
    ]);
} catch (PDOException $e) {
    // Em produção, nunca exiba o erro detalhado para evitar vazamento de dados do servidor
    // Utilize: die("Erro de conexão com o banco de dados.");
    die("Erro ao conectar ao banco de dados: " . $e->getMessage());
}
?>`
  },
  {
    name: "cadastro.php",
    description: "Script de registro de usuários com hash de senha seguro, preparado contra SQL Injection e validação de dados.",
    language: "php",
    code: `<?php
// cadastro.php
require_once 'conexao.php';

$mensagem = '';
$sucesso = false;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nome = filter_input(INPUT_POST, 'nome', FILTER_SANITIZE_SPECIAL_CHARS);
    $email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
    $senha = $_POST['senha'] ?? '';
    $confirmar_senha = $_POST['confirmar_senha'] ?? '';

    // Validações básicas
    if (!$nome || !$email || empty($senha)) {
        $mensagem = "Por favor, preencha todos os campos corretamente.";
    } elseif (strlen($senha) < 8) {
        $mensagem = "A senha deve conter no mínimo 8 caracteres.";
    } elseif ($senha !== $confirmar_senha) {
        $mensagem = "As senhas não coincidem.";
    } else {
        try {
            // Verifica se o e-mail já existe utilizando Prepared Statement
            $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE email = :email");
            $stmt->execute(['email' => $email]);
            
            if ($stmt->fetch()) {
                $mensagem = "Este endereço de e-mail já está cadastrado.";
            } else {
                // Criação do hash da senha usando o algoritmo padrão atual (BCRYPT)
                $senha_hash = password_hash($senha, PASSWORD_DEFAULT);
                
                // Insere o novo usuário no banco de dados
                $stmt = $pdo->prepare("INSERT INTO usuarios (nome, email, senha, funcao, status) VALUES (:nome, :email, :senha, 'user', 'active')");
                $stmt->execute([
                    'nome' => $nome,
                    'email' => $email,
                    'senha' => $senha_hash
                ]);

                // Registrar log de cadastro
                $usuario_id = $pdo->lastInsertId();
                $stmt_log = $pdo->prepare("INSERT INTO logs_acesso (usuario_id, acao, status, ip_address) VALUES (:user_id, 'Cadastro de Conta', 'success', :ip)");
                $stmt_log->execute([
                    'user_id' => $usuario_id,
                    'ip' => $_SERVER['REMOTE_ADDR']
                ]);

                $mensagem = "Cadastro realizado com sucesso! Você já pode fazer login.";
                $sucesso = true;
            }
        } catch (PDOException $e) {
            $mensagem = "Erro no sistema: " . $e->getMessage();
        }
    }
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <title>Cadastro - DROPSHOP</title>
    <style>
        body { background: #0a0a0f; color: #fff; font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; }
        .card { background: #11111a; padding: 30px; border-radius: 12px; border: 1px solid #222; width: 350px; }
        input { width: 100%; padding: 10px; margin: 10px 0; background: #1a1a26; border: 1px solid #333; color: #fff; border-radius: 6px; box-sizing: border-box;}
        button { width: 100%; padding: 12px; background: #a855f7; border: none; color: white; font-weight: bold; border-radius: 6px; cursor: pointer; }
        button:hover { background: #c084fc; }
        .msg { padding: 10px; margin-bottom: 15px; border-radius: 6px; text-align: center; font-size: 14px; }
        .error { background: #fee2e2; color: #991b1b; }
        .success { background: #dcfce7; color: #166534; }
    </style>
</head>
<body>
    <div class="card">
        <h2>Criar Conta</h2>
        <?php if ($mensagem): ?>
            <div class="msg <?= $sucesso ? 'success' : 'error' ?>"><?= $mensagem ?></div>
        <?php endif; ?>
        <form method="POST" action="">
            <label>Nome Completo</label>
            <input type="text" name="nome" required placeholder="Ex: Jorge Moreno">
            
            <label>E-mail</label>
            <input type="email" name="email" required placeholder="Ex: email@exemplo.com">
            
            <label>Senha</label>
            <input type="password" name="senha" required placeholder="Mínimo de 8 caracteres">
            
            <label>Confirmar Senha</label>
            <input type="password" name="confirmar_senha" required placeholder="Confirme sua senha">
            
            <button type="submit">Cadastrar</button>
        </form>
        <p style="text-align: center; font-size: 14px;">Já tem conta? <a href="login.php" style="color:#a855f7;">Entrar</a></p>
    </div>
</body>
</html>`
  },
  {
    name: "login.php",
    description: "Script de autenticação com validação de senha hash, gerenciamento de sessões seguras e gravação de logs de acesso.",
    language: "php",
    code: `<?php
// login.php
require_once 'conexao.php';
session_start();

$mensagem = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
    $senha = $_POST['senha'] ?? '';

    if (!$email || empty($senha)) {
        $mensagem = "Por favor, preencha todos os campos.";
    } else {
        try {
            // Busca o usuário correspondente ao e-mail informado
            $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE email = :email");
            $stmt->execute(['email' => $email]);
            $user = $stmt->fetch();

            if ($user && password_verify($senha, $user['senha'])) {
                // Senha válida! Agora verifica se a conta está ativa
                if ($user['status'] === 'blocked') {
                    $mensagem = "Sua conta está suspensa. Entre em contato com a administração.";
                    
                    // Registrar tentativa falha por conta suspensa
                    $stmt_log = $pdo->prepare("INSERT INTO logs_acesso (usuario_id, acao, status, ip_address) VALUES (:user_id, 'Tentativa Login', 'failed (blocked)', :ip)");
                    $stmt_log->execute(['user_id' => $user['id'], 'ip' => $_SERVER['REMOTE_ADDR']]);
                } else {
                    // Login de sucesso! Configura a sessão
                    $_SESSION['usuario_id'] = $user['id'];
                    $_SESSION['usuario_nome'] = $user['nome'];
                    $_SESSION['usuario_email'] = $user['email'];
                    $_SESSION['usuario_funcao'] = $user['funcao']; // 'admin', 'manager', 'user'

                    // Registrar log de sucesso
                    $stmt_log = $pdo->prepare("INSERT INTO logs_acesso (usuario_id, acao, status, ip_address) VALUES (:user_id, 'Login', 'success', :ip)");
                    $stmt_log->execute(['user_id' => $user['id'], 'ip' => $_SERVER['REMOTE_ADDR']]);

                    // Redireciona conforme o perfil
                    if ($user['funcao'] === 'admin' || $user['funcao'] === 'manager') {
                        header('Location: painel_admin.php');
                    } else {
                        header('Location: index.php');
                    }
                    exit;
                }
            } else {
                $mensagem = "E-mail ou senha incorretos.";
                
                // Grava log de erro de autenticação (se o usuário existir)
                if ($user) {
                    $stmt_log = $pdo->prepare("INSERT INTO logs_acesso (usuario_id, acao, status, ip_address) VALUES (:user_id, 'Tentativa Login', 'failed (wrong password)', :ip)");
                    $stmt_log->execute(['user_id' => $user['id'], 'ip' => $_SERVER['REMOTE_ADDR']]);
                } else {
                    // Log para usuário desconhecido
                    $stmt_log = $pdo->prepare("INSERT INTO logs_acesso (usuario_id, acao, status, ip_address) VALUES (NULL, 'Tentativa Login', 'failed (unknown user)', :ip)");
                    $stmt_log->execute(['ip' => $_SERVER['REMOTE_ADDR']]);
                }
            }
        } catch (PDOException $e) {
            $mensagem = "Erro interno: " . $e->getMessage();
        }
    }
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <title>Entrar - DROPSHOP</title>
    <style>
        body { background: #0a0a0f; color: #fff; font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; }
        .card { background: #11111a; padding: 30px; border-radius: 12px; border: 1px solid #222; width: 350px; }
        input { width: 100%; padding: 10px; margin: 10px 0; background: #1a1a26; border: 1px solid #333; color: #fff; border-radius: 6px; box-sizing: border-box;}
        button { width: 100%; padding: 12px; background: #a855f7; border: none; color: white; font-weight: bold; border-radius: 6px; cursor: pointer; }
        button:hover { background: #c084fc; }
        .error { background: #fee2e2; color: #991b1b; padding: 10px; margin-bottom: 15px; border-radius: 6px; text-align: center; font-size: 14px; }
    </style>
</head>
<body>
    <div class="card">
        <h2>Entrar</h2>
        <?php if ($mensagem): ?>
            <div class="error"><?= $mensagem ?></div>
        <?php endif; ?>
        <form method="POST" action="">
            <label>E-mail</label>
            <input type="email" name="email" required placeholder="email@exemplo.com">
            
            <label>Senha</label>
            <input type="password" name="senha" required placeholder="Digite sua senha">
            
            <button type="submit">Entrar</button>
        </form>
        <p style="text-align: center; font-size: 14px;">Não tem conta? <a href="cadastro.php" style="color:#a855f7;">Criar Conta</a></p>
    </div>
</body>
</html>`
  },
  {
    name: "painel_admin.php",
    description: "Painel administrativo completo com controle total de perfis de acesso, exclusão de usuários, alteração de privilégios e auditoria de logs.",
    language: "php",
    code: `<?php
// painel_admin.php
require_once 'conexao.php';
session_start();

// Controle de Acesso Restrito: Apenas admins e managers
if (!isset($_SESSION['usuario_funcao']) || !in_array($_SESSION['usuario_funcao'], ['admin', 'manager'])) {
    header('Location: login.php');
    exit;
}

$funcao_usuario_logado = $_SESSION['usuario_funcao'];
$mensagem = '';

// --- AÇÕES ADMINISTRATIVAS ---

// 1. Atualizar Perfil / Função de Acesso (Apenas Admins podem promover)
if (isset($_POST['atualizar_funcao'])) {
    if ($funcao_usuario_logado !== 'admin') {
        $mensagem = "Apenas administradores podem promover ou rebaixar acessos.";
    } else {
        $user_id = $_POST['user_id'];
        $nova_funcao = $_POST['nova_funcao']; // 'admin', 'manager', 'user'
        
        if (in_array($nova_funcao, ['admin', 'manager', 'user'])) {
            try {
                $stmt = $pdo->prepare("UPDATE usuarios SET funcao = :funcao WHERE id = :id");
                $stmt->execute(['funcao' => $nova_funcao, 'id' => $user_id]);
                
                // Grava log da alteração
                $stmt_log = $pdo->prepare("INSERT INTO logs_acesso (usuario_id, acao, status, ip_address) VALUES (:operador, :acao, 'success', :ip)");
                $stmt_log->execute([
                    'operador' => $_SESSION['usuario_id'],
                    'acao' => "Alterou funcao de usuario ID $user_id para $nova_funcao",
                    'ip' => $_SERVER['REMOTE_ADDR']
                ]);
                $mensagem = "Nível de acesso atualizado com sucesso.";
            } catch (PDOException $e) {
                $mensagem = "Erro: " . $e->getMessage();
            }
        }
    }
}

// 2. Bloquear / Ativar Usuário
if (isset($_POST['toggle_status'])) {
    $user_id = $_POST['user_id'];
    $novo_status = $_POST['novo_status']; // 'active' ou 'blocked'
    
    // Gerentes não podem suspender administradores
    try {
        $stmt_check = $pdo->prepare("SELECT funcao FROM usuarios WHERE id = :id");
        $stmt_check->execute(['id' => $user_id]);
        $target_user = $stmt_check->fetch();
        
        if ($target_user['funcao'] === 'admin' && $funcao_usuario_logado === 'manager') {
            $mensagem = "Gerentes não possuem permissão para suspender contas de Administradores.";
        } else {
            $stmt = $pdo->prepare("UPDATE usuarios SET status = :status WHERE id = :id");
            $stmt->execute(['status' => $novo_status, 'id' => $user_id]);
            
            // Grava log
            $stmt_log = $pdo->prepare("INSERT INTO logs_acesso (usuario_id, acao, status, ip_address) VALUES (:operador, :acao, 'success', :ip)");
            $stmt_log->execute([
                'operador' => $_SESSION['usuario_id'],
                'acao' => "Mudou status do usuario ID $user_id para $novo_status",
                'ip' => $_SERVER['REMOTE_ADDR']
            ]);
            $mensagem = "Status do usuário atualizado com sucesso.";
        }
    } catch (PDOException $e) {
        $mensagem = "Erro: " . $e->getMessage();
    }
}

// 3. Excluir Usuário Permanentemente (Apenas Administrador)
if (isset($_POST['excluir_usuario'])) {
    if ($funcao_usuario_logado !== 'admin') {
        $mensagem = "Apenas administradores podem excluir usuários permanentemente.";
    } else {
        $user_id = $_POST['user_id'];
        try {
            $stmt = $pdo->prepare("DELETE FROM usuarios WHERE id = :id");
            $stmt->execute(['id' => $user_id]);
            
            // Grava log
            $stmt_log = $pdo->prepare("INSERT INTO logs_acesso (usuario_id, acao, status, ip_address) VALUES (:operador, :acao, 'success', :ip)");
            $stmt_log->execute([
                'operador' => $_SESSION['usuario_id'],
                'acao' => "Excluiu permanentemente o usuario ID $user_id",
                'ip' => $_SERVER['REMOTE_ADDR']
            ]);
            $mensagem = "Usuário excluído permanentemente do banco de dados.";
        } catch (PDOException $e) {
            $mensagem = "Erro ao excluir: " . $e->getMessage();
        }
    }
}

// --- BUSCAR USUÁRIOS E LOGS ---
try {
    // Lista de Usuários
    $usuarios = $pdo->query("SELECT id, nome, email, funcao, status, criado_em FROM usuarios ORDER BY criado_em DESC")->fetchAll();
    
    // Histórico de Logs de Acesso Recentes
    $logs = $pdo->query("SELECT l.*, u.nome as nome_usuario FROM logs_acesso l LEFT JOIN usuarios u ON l.usuario_id = u.id ORDER BY l.criado_em DESC LIMIT 20")->fetchAll();
} catch (PDOException $e) {
    die("Erro ao ler dados: " . $e->getMessage());
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <title>Painel Administrativo - DROPSHOP</title>
    <style>
        body { background: #07070a; color: #e4e4e7; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; }
        header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #222; padding-bottom: 15px; margin-bottom: 30px; }
        .btn-logout { background: #ef4444; color: white; padding: 10px 15px; border-radius: 6px; text-decoration: none; font-weight: bold; }
        .panel-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; }
        .card { background: #11111a; border: 1px solid #222; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; text-align: left; }
        th, td { padding: 12px; border-bottom: 1px solid #27272a; font-size: 14px; }
        th { background: #181825; color: #a1a1aa; }
        select, button { padding: 6px 10px; background: #1c1c2b; border: 1px solid #3f3f46; color: #fff; border-radius: 4px; cursor: pointer; }
        button:hover { background: #27273a; }
        .badge { padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; }
        .badge-admin { background: #a855f7; color: white; }
        .badge-manager { background: #06b6d4; color: white; }
        .badge-user { background: #71717a; color: white; }
        .badge-active { background: #22c55e; color: white; }
        .badge-blocked { background: #ef4444; color: white; }
        .alert { background: #27273a; border-left: 4px solid #a855f7; padding: 12px; margin-bottom: 20px; border-radius: 4px; }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <div>
                <h1 style="color:#a855f7; margin:0;">DROPSHOP Admin</h1>
                <p style="margin: 5px 0 0 0; color: #a1a1aa;">Operador atual: <strong><?= htmlspecialchars($_SESSION['usuario_nome']) ?></strong> (<?= ucfirst($funcao_usuario_logado) ?>)</p>
            </div>
            <a href="logout.php" class="btn-logout">Sair do Painel</a>
        </header>

        <?php if ($mensagem): ?>
            <div class="alert"><?= $mensagem ?></div>
        <?php endif; ?>

        <div class="panel-grid">
            <!-- Gerenciamento de Usuários -->
            <div class="card">
                <h2>Gerenciamento de Usuários (Banco de Dados)</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>E-mail</th>
                            <th>Acesso</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($usuarios as $u): ?>
                            <tr>
                                <td><?= htmlspecialchars($u['nome']) ?></td>
                                <td><?= htmlspecialchars($u['email']) ?></td>
                                <td>
                                    <span class="badge badge-<?= $u['funcao'] ?>"><?= strtoupper($u['funcao']) ?></span>
                                    
                                    <!-- Apenas Admin promove/rebaixa -->
                                    <?php if ($funcao_usuario_logado === 'admin' && $u['id'] !== $_SESSION['usuario_id']): ?>
                                        <form method="POST" style="display:inline-block; margin-left: 10px;">
                                            <input type="hidden" name="user_id" value="<?= $u['id'] ?>">
                                            <select name="nova_funcao" onchange="this.form.submit()">
                                                <option value="">Alterar...</option>
                                                <option value="user" <?= $u['funcao'] === 'user' ? 'disabled' : '' ?>>User</option>
                                                <option value="manager" <?= $u['funcao'] === 'manager' ? 'disabled' : '' ?>>Manager</option>
                                                <option value="admin" <?= $u['funcao'] === 'admin' ? 'disabled' : '' ?>>Admin</option>
                                            </select>
                                            <input type="hidden" name="atualizar_funcao" value="1">
                                        </form>
                                    <?php endif; ?>
                                </td>
                                <td>
                                    <span class="badge badge-<?= $u['status'] ?>"><?= strtoupper($u['status']) ?></span>
                                </td>
                                <td>
                                    <!-- Toggle Status (Ativar / Suspender) -->
                                    <?php if ($u['id'] !== $_SESSION['usuario_id']): ?>
                                        <form method="POST" style="display:inline-block;">
                                            <input type="hidden" name="user_id" value="<?= $u['id'] ?>">
                                            <input type="hidden" name="novo_status" value="<?= $u['status'] === 'active' ? 'blocked' : 'active' ?>">
                                            <button type="submit" name="toggle_status">
                                                <?= $u['status'] === 'active' ? 'Suspender' : 'Reativar' ?>
                                            </button>
                                        </form>
                                    <?php endif; ?>

                                    <!-- Excluir Permanentemente (Apenas Admin) -->
                                    <?php if ($funcao_usuario_logado === 'admin' && $u['id'] !== $_SESSION['usuario_id']): ?>
                                        <form method="POST" style="display:inline-block; margin-left:5px;" onsubmit="return confirm('Tem certeza que deseja excluir este usuário permanentemente do banco de dados?')">
                                            <input type="hidden" name="user_id" value="<?= $u['id'] ?>">
                                            <button type="submit" name="excluir_usuario" style="background:#7f1d1d; border-color:#991b1b; color:#fca5a5;">
                                                Excluir
                                            </button>
                                        </form>
                                    <?php endif; ?>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>

            <!-- Auditoria de Logs de Acesso -->
            <div class="card">
                <h2>Logs de Acesso Recentes</h2>
                <div style="max-height: 500px; overflow-y: auto;">
                    <table>
                        <thead>
                            <tr>
                                <th>Usuário</th>
                                <th>Ação</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($logs as $l): ?>
                                <tr>
                                    <td>
                                        <span style="font-size:12px; display:block; font-weight:bold;"><?= htmlspecialchars($l['nome_usuario'] ?? 'Anônimo') ?></span>
                                        <span style="font-size:10px; color:#a1a1aa;"><?= htmlspecialchars($l['ip_address']) ?></span>
                                    </td>
                                    <td style="font-size:12px;"><?= htmlspecialchars($l['acao']) ?></td>
                                    <td>
                                        <span class="badge" style="background: <?= strpos($l['status'], 'failed') !== false ? '#7f1d1d' : '#14532d' ?>; font-size:10px;">
                                            <?= strtoupper($l['status']) ?>
                                        </span>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`
  },
  {
    name: "banco.sql",
    description: "Estrutura do banco de dados MySQL para importação no phpMyAdmin (inclui tabelas de usuários, produtos e logs de acesso).",
    language: "sql",
    code: `-- banco.sql
-- Script de Criação do Banco de Dados para DROPSHOP
-- Utilize para importar no phpMyAdmin ou MySQL Workbench

CREATE DATABASE IF NOT EXISTS dropshop_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dropshop_db;

-- 1. Tabela de Usuários
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    funcao ENUM('admin', 'manager', 'user') DEFAULT 'user',
    status ENUM('active', 'blocked') DEFAULT 'active',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Tabela de Produtos
CREATE TABLE IF NOT EXISTS produtos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    preco DECIMAL(10, 2) NOT NULL,
    imagem VARCHAR(255) DEFAULT NULL,
    descricao TEXT NOT NULL,
    estoque INT DEFAULT 0,
    destaque BOOLEAN DEFAULT FALSE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Tabela de Logs de Auditoria / Acesso
CREATE TABLE IF NOT EXISTS logs_acesso (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NULL,
    acao VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- --- INSERÇÕES DE TESTE (Instalação Inicial) ---

-- Inserir usuário Administrador padrão
-- Senha padrão criptografada: admin123
INSERT INTO usuarios (nome, email, senha, funcao, status) VALUES 
('Jorge Admin', 'admin@dropshop.com', '$2y$10$U.y2T3YjD6qXo7mOasI/X.yC7m2l10eQf3b9zE8R8q0X3NlS7tZmq', 'admin', 'active')
ON DUPLICATE KEY UPDATE id=id;

-- Inserir usuário Gerente padrão
-- Senha padrão criptografada: manager123
INSERT INTO usuarios (nome, email, senha, funcao, status) VALUES 
('Ana Gerente', 'manager@dropshop.com', '$2y$10$oX6mZeq1zUq9.gCg.eGq7O3DqH6q6l10eQf3b9zE8R8q0X3NlS7tZmq', 'manager', 'active')
ON DUPLICATE KEY UPDATE id=id;

-- Inserir usuário Cliente padrão
-- Senha padrão criptografada: user123
INSERT INTO usuarios (nome, email, senha, funcao, status) VALUES 
('Carlos Cliente', 'user@dropshop.com', '$2y$10$vY3mZeq1zUq9.gCg.eGq7O4DqH6q6l10eQf3b9zE8R8q0X3NlS7tZmq', 'user', 'active')
ON DUPLICATE KEY UPDATE id=id;

-- Inserir alguns produtos eletrônicos iniciais
INSERT INTO produtos (nome, categoria, preco, imagem, descricao, estoque, destaque) VALUES
('Lenovo Legion Slim 5 Gen 8', 'computadores', 850000.00, 'https://images.unsplash.com/photo-1603302576837-37561b2e2302', 'AMD Ryzen 7, 16GB RAM, 512GB SSD, RTX 4060, Tela 16\" WQXGA 165Hz.', 8, TRUE),
('iPhone 15 Pro Max 256GB', 'smartphones', 1200000.00, 'https://images.unsplash.com/photo-1695048133142-1a20484d2569', 'Titânio Natural, Câmera de 48MP, Tela Super Retina XDR de 6.7 polegadas.', 12, TRUE),
('Headset Gamer Razer BlackShark V2 Pro', 'acessorios', 145000.00, 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef', 'Conexão sem fio de alta velocidade, Áudio espacial THX, Microfone supercardioide.', 25, TRUE);
`
  }
];
