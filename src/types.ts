export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "user";
  status: "active" | "blocked";
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: "computadores" | "smartphones" | "acessorios";
  price: number;
  image: string;
  description: string;
  featured: boolean;
  stock: number;
}

export interface Log {
  id: string;
  userId: string;
  userName: string;
  email: string;
  action: string;
  status: string;
  ip: string;
  timestamp: string;
}

export interface CartItem {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: CartItem[];
  total: number;
  address: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
}
