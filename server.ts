import express, { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/northline_goods_db';
const JWT_SECRET = process.env.JWT_SECRET || 'northline_secret_key_987654321';

export const app = express();

app.use(cors());
app.use(express.json());

// --------------------------------------------------
// Mongoose Models
// --------------------------------------------------
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, default: 'Customer' },
  createdAt: { type: Date, default: Date.now }
});

const userSettingsSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  theme: { type: String, default: 'dark' },
  currency: { type: String, default: 'USD' },
  emailNotifications: { type: Boolean, default: true },
  orderAlerts: { type: Boolean, default: true },
  compactView: { type: Boolean, default: false },
  defaultCategory: { type: String, default: 'All' },
  savedAddress: {
    street: { type: String, default: '124 Market Street, Suite 400' },
    city: { type: String, default: 'San Francisco' },
    state: { type: String, default: 'CA' },
    zip: { type: String, default: '94105' }
  },
  updatedAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  rating: { type: Number, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  stock: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true }
  },
  items: [{
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true }
  }],
  subtotal: { type: Number, required: true },
  shipping: { type: Number, required: true },
  total: { type: Number, required: true },
  status: { type: String, default: 'Processing' },
  userId: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const UserSettings = mongoose.models.UserSettings || mongoose.model('UserSettings', userSettingsSchema);
export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

// --------------------------------------------------
// Initial Products Seed Catalog
// --------------------------------------------------
const initialProducts = [
  {
    id: 'auralift-headphones',
    name: 'Auralift Noise-Canceling Headphones',
    category: 'Tech',
    price: 189,
    rating: 4.9,
    description: 'Ultra-cushioned wireless studio audio with adaptive noise isolation and 38-hour playback stamina.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
    stock: 12,
  },
  {
    id: 'orbit-watch',
    name: 'Orbit Minimalist Smartwatch',
    category: 'Tech',
    price: 159,
    rating: 4.7,
    description: 'Clean daily tracker featuring biometric metrics, haptic alerts, and a soft sage silicone band.',
    image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=800&auto=format&fit=crop',
    stock: 8,
  },
  {
    id: 'canvas-tote',
    name: 'Canvas Market Tote Bag',
    category: 'Carry',
    price: 84,
    rating: 4.8,
    description: 'Structured 18oz cotton canvas with reinforced brass hardware and a water-resistant wipeable lining.',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop',
    stock: 15,
  },
  {
    id: 'stone-diffuser',
    name: 'Stone Ultrasonic Essential Oil Diffuser',
    category: 'Home',
    price: 96,
    rating: 4.6,
    description: 'Handcrafted ceramic diffuser offering silent misting with warm ambient illumination.',
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=800&auto=format&fit=crop',
    stock: 7,
  },
  {
    id: 'arc-lamp',
    name: 'Arc Steel Task Table Lamp',
    category: 'Home',
    price: 118,
    rating: 4.8,
    description: 'Precision adjustable matte steel LED desk lamp with touch controls and warm tone options.',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=800&auto=format&fit=crop',
    stock: 5,
  },
  {
    id: 'atlas-bottle',
    name: 'Atlas Insulated Stainless Flask',
    category: 'Carry',
    price: 48,
    rating: 4.9,
    description: 'Double-wall vacuum flask keeping beverages cold for 24 hours or steaming hot for 12 hours.',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=800&auto=format&fit=crop',
    stock: 20,
  },
  {
    id: 'keychron-k2',
    name: 'Mechanical Wireless Keyboard',
    category: 'Tech',
    price: 129,
    rating: 4.9,
    description: 'Tactile hot-swappable switches with RGB backlight, aluminum chassis, and dual Mac/Windows support.',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=800&auto=format&fit=crop',
    stock: 9,
  },
  {
    id: 'leather-wallet',
    name: 'Slim RFID Bifold Leather Wallet',
    category: 'Carry',
    price: 62,
    rating: 4.7,
    description: 'Full-grain vegetable-tanned Italian leather wallet with quick card access pull tab.',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?q=80&w=800&auto=format&fit=crop',
    stock: 14,
  }
];

// --------------------------------------------------
// In-Memory Fallback Database Engine
// --------------------------------------------------
let isMongoConnected = false;

const memoryStore = {
  users: [] as any[],
  settings: new Map<string, any>(),
  products: [...initialProducts],
  orders: [] as any[],
};

// Connect to MongoDB
mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 })
  .then(async () => {
    isMongoConnected = true;
    console.log('⚡ Connected to MongoDB successfully!');
    try {
      const count = await Product.countDocuments();
      if (count === 0) {
        await Product.insertMany(initialProducts);
        console.log('✅ Initial product catalog seeded into MongoDB');
      }
    } catch (err) {
      console.warn('MongoDB seed warning:', err);
    }
  })
  .catch((err) => {
    isMongoConnected = false;
    console.warn('⚠️ Operating in Local / Memory database mode:', err.message);
  });

// --------------------------------------------------
// Auth Middleware
// --------------------------------------------------
export interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
}

const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded: any = jwt.verify(token, JWT_SECRET);
      req.userId = decoded.userId;
      req.userEmail = decoded.email;
    } catch (err) {
      // Invalid token
    }
  }
  next();
};

app.use(authenticateToken as any);

// --------------------------------------------------
// API Routes
// --------------------------------------------------

// 1. Auth: Register
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isMongoConnected) {
      const existing = await User.findOne({ email: normalizedEmail } as any);
      if (existing) {
        return res.status(400).json({ message: 'An account with this email already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const newUser = new User({ name, email: normalizedEmail, password: hashedPassword });
      await newUser.save();

      const token = jwt.sign({ userId: String(newUser._id), email: newUser.email }, JWT_SECRET, { expiresIn: '30d' });

      // Create default settings for user in MongoDB
      await UserSettings.create({ userId: String(newUser._id) } as any);

      return res.status(201).json({
        token,
        user: { id: String(newUser._id), name: newUser.name, email: newUser.email, role: newUser.role }
      });
    } else {
      const existing = memoryStore.users.find(u => u.email === normalizedEmail);
      if (existing) {
        return res.status(400).json({ message: 'An account with this email already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const userId = 'usr_' + Date.now();
      const newUser = { id: userId, name, email: normalizedEmail, password: hashedPassword, role: 'Customer', createdAt: new Date() };
      memoryStore.users.push(newUser);

      memoryStore.settings.set(userId, {
        userId,
        theme: 'dark',
        currency: 'USD',
        emailNotifications: true,
        orderAlerts: true,
        compactView: false,
        defaultCategory: 'All',
        savedAddress: { street: '124 Market Street, Suite 400', city: 'San Francisco', state: 'CA', zip: '94105' }
      });

      const token = jwt.sign({ userId, email: normalizedEmail }, JWT_SECRET, { expiresIn: '30d' });
      return res.status(201).json({
        token,
        user: { id: userId, name, email: normalizedEmail, role: 'Customer' }
      });
    }
  } catch (error: any) {
    return res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

// 2. Auth: Login
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isMongoConnected) {
      const user = await User.findOne({ email: normalizedEmail } as any);
      if (!user) {
        return res.status(400).json({ message: 'Invalid email or password' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid email or password' });
      }

      const token = jwt.sign({ userId: String(user._id), email: user.email }, JWT_SECRET, { expiresIn: '30d' });
      return res.json({
        token,
        user: { id: String(user._id), name: user.name, email: user.email, role: user.role }
      });
    } else {
      const user = memoryStore.users.find(u => u.email === normalizedEmail);
      if (!user) {
        return res.status(400).json({ message: 'Invalid email or password' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid email or password' });
      }

      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
      return res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });
    }
  } catch (error: any) {
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// 3. Products: List
app.get('/api/products', async (_req: Request, res: Response) => {
  try {
    if (isMongoConnected) {
      let products = await Product.find({} as any);
      if (products.length === 0) {
        products = await Product.insertMany(initialProducts);
      }
      return res.json(products);
    } else {
      return res.json(memoryStore.products);
    }
  } catch (error: any) {
    return res.json(initialProducts);
  }
});

// 4. Products: Seed
app.post('/api/products/seed', async (_req: Request, res: Response) => {
  try {
    if (isMongoConnected) {
      await Product.deleteMany({} as any);
      const seeded = await Product.insertMany(initialProducts);
      return res.status(201).json({ message: 'Database seeded successfully', products: seeded });
    } else {
      memoryStore.products = [...initialProducts];
      return res.status(201).json({ message: 'In-memory DB seeded successfully', products: memoryStore.products });
    }
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to seed products', error: error.message });
  }
});

// 5. Orders: Create
app.post('/api/orders', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { customer, items, subtotal, shipping, total } = req.body;
    if (!customer || !items || !items.length) {
      return res.status(400).json({ message: 'Missing order details or cart items' });
    }

    if (isMongoConnected) {
      for (const item of items) {
        const prod = await Product.findOne({ id: item.productId } as any);
        if (prod && prod.stock < item.quantity) {
          return res.status(400).json({ message: `Insufficient stock for ${prod.name}` });
        }
      }

      for (const item of items) {
        const prod = await Product.findOne({ id: item.productId } as any);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
          await prod.save();
        }
      }

      const newOrder = new Order({
        customer,
        items,
        subtotal,
        shipping,
        total,
        userId: req.userId || null,
        status: 'Processing'
      });
      const savedOrder = await newOrder.save();
      return res.status(201).json({ message: 'Order created successfully', order: savedOrder });
    } else {
      for (const item of items) {
        const prod = memoryStore.products.find(p => p.id === item.productId);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
        }
      }

      const orderId = 'ord_' + Date.now();
      const savedOrder = {
        _id: orderId,
        customer,
        items,
        subtotal,
        shipping,
        total,
        userId: req.userId || 'guest',
        status: 'Processing',
        createdAt: new Date().toISOString()
      };
      memoryStore.orders.unshift(savedOrder);
      return res.status(201).json({ message: 'Order placed successfully', order: savedOrder });
    }
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to place order', error: error.message });
  }
});

// 6. Orders: Fetch user orders
app.get('/api/orders', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const targetUserId = req.userId || (req.query.userId as string);

    if (isMongoConnected) {
      const filter = targetUserId ? { userId: targetUserId } : {};
      const orders = await Order.find(filter as any).sort({ createdAt: -1 });
      return res.json(orders);
    } else {
      if (targetUserId) {
        return res.json(memoryStore.orders.filter(o => o.userId === targetUserId));
      }
      return res.json(memoryStore.orders);
    }
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to retrieve orders', error: error.message });
  }
});

// 7. Settings: Get user settings from MongoDB
app.get('/api/settings', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId || (req.query.userId as string) || 'default_user';

    const defaultSettings = {
      userId,
      theme: 'dark',
      currency: 'USD',
      emailNotifications: true,
      orderAlerts: true,
      compactView: false,
      defaultCategory: 'All',
      savedAddress: { street: '124 Market Street, Suite 400', city: 'San Francisco', state: 'CA', zip: '94105' }
    };

    if (isMongoConnected) {
      let settings = await UserSettings.findOne({ userId } as any);
      if (!settings) {
        settings = await UserSettings.create(defaultSettings as any);
      }
      return res.json(settings);
    } else {
      if (!memoryStore.settings.has(userId)) {
        memoryStore.settings.set(userId, defaultSettings);
      }
      return res.json(memoryStore.settings.get(userId));
    }
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to load settings', error: error.message });
  }
});

// 8. Settings: Update user settings in MongoDB
app.put('/api/settings', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId || req.body.userId || 'default_user';
    const { theme, currency, emailNotifications, orderAlerts, compactView, defaultCategory, savedAddress } = req.body;

    const updatePayload = {
      theme,
      currency,
      emailNotifications,
      orderAlerts,
      compactView,
      defaultCategory,
      savedAddress,
      updatedAt: new Date()
    };

    if (isMongoConnected) {
      const updated = await UserSettings.findOneAndUpdate(
        { userId } as any,
        { $set: updatePayload } as any,
        { new: true, upsert: true } as any
      );
      return res.json({ message: 'Settings saved to MongoDB successfully!', settings: updated });
    } else {
      const current = memoryStore.settings.get(userId) || { userId };
      const merged = { ...current, ...updatePayload };
      memoryStore.settings.set(userId, merged);
      return res.json({ message: 'Settings updated successfully', settings: merged });
    }
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update settings in database', error: error.message });
  }
});

// Health check status
app.get('/api/status', (_req: Request, res: Response) => {
  return res.json({
    status: 'online',
    mongoConnected: isMongoConnected,
    timestamp: new Date().toISOString()
  });
});

if (process.env.NODE_ENV === 'production' || process.env.RUN_STANDALONE === 'true') {
  const distPath = path.join(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (req: Request, res: Response) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ message: 'API route not found' });
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
  });
}
