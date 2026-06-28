import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const DB_PATH = path.join(process.cwd(), "data", "database.json");

// Helper to read database
async function readDB() {
  try {
    const data = await fs.promises.readFile(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database file, returning fallback.", error);
    return { users: [], products: [], logs: [], orders: [] };
  }
}

// Helper to write database
async function writeDB(data: any) {
  try {
    await fs.promises.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing database file.", error);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for body parsing
  app.use(express.json());

  // Log request utility
  const logActivity = async (userId: string, userName: string, email: string, action: string, status: string, ip: string) => {
    const db = await readDB();
    const newLog = {
      id: "l_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
      userId,
      userName,
      email,
      action,
      status,
      ip,
      timestamp: new Date().toISOString()
    };
    db.logs.unshift(newLog); // Put new logs at the beginning
    // Keep max 100 logs
    if (db.logs.length > 100) {
      db.logs = db.logs.slice(0, 100);
    }
    await writeDB(db);
  };

  // --- API ROUTES ---

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Auth: Login
  app.post("/api/auth/login", async (req, res) => {
    const { email, password, ipAddress } = req.body;
    const clientIp = ipAddress || req.ip || "127.0.0.1";

    if (!email || !password) {
      return res.status(400).json({ error: "E-mail e senha são obrigatórios." });
    }

    const db = await readDB();
    const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      await logActivity("unknown", "Desconhecido", email, "Tentativa de Login", "failed (user not found)", clientIp);
      return res.status(401).json({ error: "E-mail ou senha incorretos." });
    }

    if (user.password !== password) {
      await logActivity(user.id, user.name, user.email, "Tentativa de Login", "failed (wrong password)", clientIp);
      return res.status(401).json({ error: "E-mail ou senha incorretos." });
    }

    if (user.status === "blocked") {
      await logActivity(user.id, user.name, user.email, "Tentativa de Login", "failed (blocked)", clientIp);
      return res.status(403).json({ error: "Esta conta está suspensa. Entre em contato com o administrador." });
    }

    // Success
    await logActivity(user.id, user.name, user.email, "Login realizado", "success", clientIp);

    // Don't return password in response
    const { password: _, ...userSafe } = user;
    res.json({ user: userSafe });
  });

  // Auth: Signup
  app.post("/api/auth/signup", async (req, res) => {
    const { name, email, password, role, ipAddress } = req.body;
    const clientIp = ipAddress || req.ip || "127.0.0.1";

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Todos os campos (nome, e-mail, senha) são obrigatórios." });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: "A senha deve ter pelo menos 8 caracteres." });
    }

    const db = await readDB();
    const exists = db.users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());

    if (exists) {
      await logActivity("unknown", name, email, "Tentativa de Registro", "failed (email exists)", clientIp);
      return res.status(400).json({ error: "Este endereço de e-mail já está cadastrado." });
    }

    // Create user
    const newUser = {
      id: "u_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
      name,
      email: email.toLowerCase(),
      password,
      role: role || "user", // defaults to standard user
      status: "active",
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    await writeDB(db);

    await logActivity(newUser.id, newUser.name, newUser.email, "Conta criada", "success", clientIp);

    const { password: _, ...userSafe } = newUser;
    res.json({ user: userSafe });
  });

  // Auth: Password Reset Simulation
  app.post("/api/auth/reset-password", async (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "E-mail é obrigatório." });
    }

    const db = await readDB();
    const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(404).json({ error: "Nenhum usuário encontrado com este e-mail." });
    }

    // Generate a simulated token
    const token = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit token

    await logActivity(user.id, user.name, user.email, "Token de redefinição de senha gerado", "success", "System");

    res.json({
      message: "Token gerado com sucesso para a simulação.",
      token: token,
      email: user.email
    });
  });

  // Users Management (Admin & Manager)
  app.get("/api/users", async (req, res) => {
    // Front-end should pass user role in request headers for auth simulation
    const requesterRole = req.headers["x-user-role"];
    if (requesterRole !== "admin" && requesterRole !== "manager") {
      return res.status(403).json({ error: "Acesso negado. Apenas administradores ou gerentes podem listar usuários." });
    }

    const db = await readDB();
    const safeUsers = db.users.map(({ password: _, ...u }: any) => u);
    res.json(safeUsers);
  });

  app.put("/api/users/:id", async (req, res) => {
    const requesterRole = req.headers["x-user-role"];
    const requesterId = req.headers["x-user-id"] as string;
    const { id } = req.params;
    const { name, email, role, status, password } = req.body;

    if (requesterRole !== "admin" && requesterRole !== "manager") {
      return res.status(403).json({ error: "Acesso negado." });
    }

    const db = await readDB();
    const userIndex = db.users.findIndex((u: any) => u.id === id);

    if (userIndex === -1) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    const targetUser = db.users[userIndex];

    // Managers cannot change admin roles or status, or edit admins
    if (requesterRole === "manager" && (targetUser.role === "admin" || role === "admin")) {
      return res.status(403).json({ error: "Apenas administradores podem gerenciar ou promover contas administrativas." });
    }

    // Update details
    if (name) targetUser.name = name;
    if (email) targetUser.email = email.toLowerCase();
    if (role && requesterRole === "admin") targetUser.role = role; // only admin can change role
    if (status) targetUser.status = status;
    if (password) targetUser.password = password;

    db.users[userIndex] = targetUser;
    await writeDB(db);

    const clientIp = req.ip || "127.0.0.1";
    await logActivity(
      requesterId || "system",
      "Admin/Gerente",
      "admin@dropshop.com",
      `Dados do usuário atualizados: ${targetUser.email} (Função: ${targetUser.role}, Status: ${targetUser.status})`,
      "success",
      clientIp
    );

    const { password: _, ...userSafe } = targetUser;
    res.json(userSafe);
  });

  app.delete("/api/users/:id", async (req, res) => {
    const requesterRole = req.headers["x-user-role"];
    const requesterId = req.headers["x-user-id"] as string;
    const { id } = req.params;

    if (requesterRole !== "admin") {
      return res.status(403).json({ error: "Acesso negado. Apenas administradores podem deletar usuários." });
    }

    const db = await readDB();
    const userIndex = db.users.findIndex((u: any) => u.id === id);

    if (userIndex === -1) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    const deletedUser = db.users[userIndex];
    db.users.splice(userIndex, 1);
    await writeDB(db);

    const clientIp = req.ip || "127.0.0.1";
    await logActivity(
      requesterId || "system",
      "Admin",
      "admin@dropshop.com",
      `Usuário deletado permanentemente: ${deletedUser.email}`,
      "success",
      clientIp
    );

    res.json({ message: "Usuário excluído com sucesso." });
  });

  // Products CRUD
  app.get("/api/products", async (req, res) => {
    const db = await readDB();
    const { search, category, minPrice, maxPrice } = req.query;

    let filtered = [...db.products];

    if (search) {
      const q = (search as string).toLowerCase();
      filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }

    if (category && category !== "todos") {
      filtered = filtered.filter(p => p.category === category);
    }

    if (minPrice) {
      filtered = filtered.filter(p => p.price >= Number(minPrice));
    }

    if (maxPrice) {
      filtered = filtered.filter(p => p.price <= Number(maxPrice));
    }

    res.json(filtered);
  });

  app.post("/api/products", async (req, res) => {
    const requesterRole = req.headers["x-user-role"];
    const { name, category, price, image, description, stock } = req.body;

    if (requesterRole !== "admin" && requesterRole !== "manager") {
      return res.status(403).json({ error: "Acesso negado para adicionar produtos." });
    }

    if (!name || !category || !price || !description) {
      return res.status(400).json({ error: "Nome, categoria, preço e descrição são obrigatórios." });
    }

    const db = await readDB();
    const newProduct = {
      id: "p_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
      name,
      category,
      price: Number(price),
      image: image || "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&q=80&w=600",
      description,
      stock: Number(stock) || 0,
      featured: req.body.featured || false
    };

    db.products.push(newProduct);
    await writeDB(db);

    res.status(201).json(newProduct);
  });

  app.put("/api/products/:id", async (req, res) => {
    const requesterRole = req.headers["x-user-role"];
    const { id } = req.params;
    const { name, category, price, image, description, stock, featured } = req.body;

    if (requesterRole !== "admin" && requesterRole !== "manager") {
      return res.status(403).json({ error: "Acesso negado para gerenciar produtos." });
    }

    const db = await readDB();
    const productIndex = db.products.findIndex((p: any) => p.id === id);

    if (productIndex === -1) {
      return res.status(404).json({ error: "Produto não encontrado." });
    }

    const target = db.products[productIndex];
    if (name) target.name = name;
    if (category) target.category = category;
    if (price !== undefined) target.price = Number(price);
    if (image) target.image = image;
    if (description) target.description = description;
    if (stock !== undefined) target.stock = Number(stock);
    if (featured !== undefined) target.featured = featured;

    db.products[productIndex] = target;
    await writeDB(db);

    res.json(target);
  });

  app.delete("/api/products/:id", async (req, res) => {
    const requesterRole = req.headers["x-user-role"];
    const { id } = req.params;

    if (requesterRole !== "admin" && requesterRole !== "manager") {
      return res.status(403).json({ error: "Acesso negado para remover produtos." });
    }

    const db = await readDB();
    const productIndex = db.products.findIndex((p: any) => p.id === id);

    if (productIndex === -1) {
      return res.status(404).json({ error: "Produto não encontrado." });
    }

    db.products.splice(productIndex, 1);
    await writeDB(db);

    res.json({ message: "Produto excluído com sucesso." });
  });

  // Logs Access
  app.get("/api/logs", async (req, res) => {
    const requesterRole = req.headers["x-user-role"];
    if (requesterRole !== "admin") {
      return res.status(403).json({ error: "Acesso negado. Apenas administradores podem ler os logs de auditoria." });
    }

    const db = await readDB();
    res.json(db.logs);
  });

  // Mock Checkout Order Creation
  app.post("/api/checkout", async (req, res) => {
    const { items, address, paymentMethod, userId, userName, userEmail } = req.body;

    if (!items || items.length === 0 || !address || !paymentMethod) {
      return res.status(400).json({ error: "Itens, endereço e método de pagamento são obrigatórios." });
    }

    const db = await readDB();
    let total = 0;

    // Verify stock and calculate total
    for (const item of items) {
      const prod = db.products.find((p: any) => p.id === item.id);
      if (!prod) {
        return res.status(404).json({ error: `Produto ${item.name} não encontrado.` });
      }
      if (prod.stock < item.quantity) {
        return res.status(400).json({ error: `Estoque insuficiente para o produto: ${prod.name}. Disponível: ${prod.stock}` });
      }
      total += prod.price * item.quantity;
    }

    // Deduct stock
    for (const item of items) {
      const prodIndex = db.products.findIndex((p: any) => p.id === item.id);
      db.products[prodIndex].stock -= item.quantity;
    }

    const newOrder = {
      id: "o_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
      userId: userId || "guest",
      userName: userName || "Visitante",
      userEmail: userEmail || "guest@dropshop.com",
      items,
      total,
      address,
      paymentMethod,
      status: "Completo",
      createdAt: new Date().toISOString()
    };

    db.orders.unshift(newOrder);
    await writeDB(db);

    // Log the order
    await logActivity(
      userId || "guest",
      userName || "Visitante",
      userEmail || "guest@dropshop.com",
      `Compra finalizada - Pedido #${newOrder.id} (Total: ${total.toLocaleString()} KZ)`,
      "success",
      req.body.ipAddress || req.ip || "127.0.0.1"
    );

    res.status(201).json(newOrder);
  });

  // --- VITE MIDDLEWARE AND STATIC FILES SETUP ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
