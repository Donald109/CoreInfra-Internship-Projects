require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const app = express();
const PORT = 5001;

app.use(cors());
app.use(express.json());

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
}

function verifyAdmin(req, res, next) {
  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

app.get('/', (req, res) => {
  res.send('CampusPay API is running.');
});

// ---------- AUTH ----------

app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: { name, email, password: hashedPassword },
    });

    res.status(201).json({ id: newUser.id, name: newUser.name, email: newUser.email });
  } catch (err) {
    res.status(400).json({ error: 'Email already registered.' });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (user.isSuspended) {
    return res.status(403).json({ error: 'This account has been suspended.' });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = jwt.sign(
    { userId: user.id, isAdmin: user.isAdmin },
    process.env.JWT_SECRET,
    { expiresIn: '2h' }
  );

  res.json({ token, name: user.name, isAdmin: user.isAdmin });
});

// ---------- WALLET ----------

app.get('/wallet/balance', verifyToken, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
  res.json({ balance: user.walletBalance });
});

app.post('/wallet/fund', verifyToken, async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'A valid amount is required.' });
  }

  const [updatedUser] = await prisma.$transaction([
    prisma.user.update({
      where: { id: req.user.userId },
      data: { walletBalance: { increment: amount } },
    }),
    prisma.transaction.create({
      data: { userId: req.user.userId, type: 'fund', amount },
    }),
  ]);

  res.json({ message: 'Wallet funded successfully.', balance: updatedUser.walletBalance });
});

app.post('/wallet/transfer', verifyToken, async (req, res) => {
  const { recipientEmail, amount } = req.body;

  if (!recipientEmail || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Recipient email and a valid amount are required.' });
  }

  const sender = await prisma.user.findUnique({ where: { id: req.user.userId } });
  const recipient = await prisma.user.findUnique({ where: { email: recipientEmail } });

  if (!recipient) {
    return res.status(404).json({ error: 'Recipient not found.' });
  }

  if (recipient.id === sender.id) {
    return res.status(400).json({ error: 'You cannot transfer to yourself.' });
  }

  if (sender.walletBalance < amount) {
    return res.status(400).json({ error: 'Insufficient balance.' });
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: sender.id },
      data: { walletBalance: { decrement: amount } },
    }),
    prisma.user.update({
      where: { id: recipient.id },
      data: { walletBalance: { increment: amount } },
    }),
    prisma.transaction.create({
      data: { userId: sender.id, type: 'transfer_out', amount, recipientId: recipient.id },
    }),
    prisma.transaction.create({
      data: { userId: recipient.id, type: 'transfer_in', amount, recipientId: sender.id },
    }),
  ]);

  res.json({ message: `Successfully transferred ${amount} to ${recipient.name}.` });
});

app.get('/wallet/transactions', verifyToken, async (req, res) => {
  const transactions = await prisma.transaction.findMany({
    where: { userId: req.user.userId },
    orderBy: { createdAt: 'desc' },
  });

  res.json(transactions);
});

// ---------- PROFILE ----------

app.put('/profile', verifyToken, async (req, res) => {
  const { name, email } = req.body;

  try {
    const updated = await prisma.user.update({
      where: { id: req.user.userId },
      data: {
        ...(name && { name }),
        ...(email && { email }),
      },
    });

    res.json({ id: updated.id, name: updated.name, email: updated.email });
  } catch (err) {
    res.status(400).json({ error: 'Email may already be in use.' });
  }
});

app.put('/profile/password', verifyToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new password are required.' });
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
  const matches = await bcrypt.compare(currentPassword, user.password);

  if (!matches) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: req.user.userId },
    data: { password: hashedPassword },
  });

  res.json({ message: 'Password updated successfully.' });
});

// ---------- AIRTIME ----------

const VALID_NETWORKS = ['MTN', 'Airtel', 'Glo', '9mobile'];

app.post('/airtime/purchase', verifyToken, async (req, res) => {
  const { network, amount } = req.body;

  if (!network || !VALID_NETWORKS.includes(network)) {
    return res.status(400).json({ error: `Network must be one of: ${VALID_NETWORKS.join(', ')}` });
  }

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'A valid amount is required.' });
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.userId } });

  if (user.walletBalance < amount) {
    return res.status(400).json({ error: 'Insufficient balance.' });
  }

  const [updatedUser] = await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { walletBalance: { decrement: amount } },
    }),
    prisma.transaction.create({
      data: { userId: user.id, type: 'airtime', amount, network },
    }),
  ]);

  res.json({
    message: `${network} airtime purchase of ${amount} successful (simulated).`,
    balance: updatedUser.walletBalance,
  });
});

// ---------- ADMIN ----------

app.get('/admin/users', verifyToken, verifyAdmin, async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, walletBalance: true, isSuspended: true, isAdmin: true, createdAt: true },
    orderBy: { id: 'asc' },
  });

  res.json(users);
});

app.get('/admin/transactions', verifyToken, verifyAdmin, async (req, res) => {
  const transactions = await prisma.transaction.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  });

  res.json(transactions);
});

app.put('/admin/suspend/:id', verifyToken, verifyAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  const { suspend } = req.body;

  try {
    const updated = await prisma.user.update({
      where: { id },
      data: { isSuspended: suspend },
    });

    res.json({
      message: `${updated.name} has been ${suspend ? 'suspended' : 'unsuspended'}.`,
    });
  } catch (err) {
    res.status(404).json({ error: 'User not found.' });
  }
});

app.listen(PORT, () => {
  console.log(`CampusPay API running on http://localhost:${PORT}`);
});