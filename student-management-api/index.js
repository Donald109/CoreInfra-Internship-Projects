require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sendEmail = require('./utils/sendEmail');
const sendSMS = require('./utils/sendSMS');

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const app = express();
const PORT = 5000;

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

app.get('/', (req, res) => {
  res.send('Student Management API is running.');
});

app.post('/register', async (req, res) => {
  const { username, password, email } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    const newUser = await prisma.user.create({
      data: { username, password: hashedPassword, verificationCode },
    });

    if (email) {
      sendEmail(email, 'Verify Your Account', `Your verification code is: ${verificationCode}`);
    }

    res.status(201).json({ id: newUser.id, username: newUser.username, verificationCode });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Username already exists.' });
  }
});

app.post('/verify-user', async (req, res) => {
  const { username, code } = req.body;

  const user = await prisma.user.findUnique({ where: { username } });

  if (!user || user.verificationCode !== code) {
    return res.status(400).json({ error: 'Invalid verification code.' });
  }

  await prisma.user.update({
    where: { username },
    data: { isVerified: true, verificationCode: null },
  });

  res.json({ message: 'Account verified successfully.' });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const user = await prisma.user.findUnique({ where: { username } });

  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const token = jwt.sign(
    { userId: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({ token });
});

app.post('/students', verifyToken, async (req, res) => {
  const { name, email, phone, course, level } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }

  try {
    const newStudent = await prisma.student.create({
      data: { name, email, phone, course, level },
    });

    sendEmail(
      newStudent.email,
      'Welcome to CoreInfra Student Portal',
      `Hello ${newStudent.name}, you have been successfully registered for ${newStudent.course} (${newStudent.level} Level).`
    );

    if (newStudent.phone) {
      sendSMS(
        newStudent.phone,
        `Hi ${newStudent.name}, welcome to CoreInfra! You've been registered for ${newStudent.course}.`
      );
    }

    res.status(201).json(newStudent);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Email already exists or invalid data.' });
  }
});

app.get('/students', async (req, res) => {
  const { search, page = 1, limit = 5 } = req.query;
  const pageNumber = parseInt(page);
  const pageSize = parseInt(limit);
  const skip = (pageNumber - 1) * pageSize;

  const where = search ? { name: { contains: search, mode: 'insensitive' } } : {};

  const [students, totalCount] = await Promise.all([
    prisma.student.findMany({ where, skip, take: pageSize, orderBy: { id: 'asc' } }),
    prisma.student.count({ where }),
  ]);

  res.json({
    students,
    totalCount,
    totalPages: Math.ceil(totalCount / pageSize),
    currentPage: pageNumber,
  });
});

app.put('/students/:id', verifyToken, async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, email, phone, course, level } = req.body;

  try {
    const updated = await prisma.student.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(email && { email }),
        ...(phone && { phone }),
        ...(course && { course }),
        ...(level && { level }),
      },
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Email already exists or invalid data.' });
  }
});

app.delete('/students/:id', verifyToken, async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const deleted = await prisma.student.delete({ where: { id } });
    res.json({ message: 'Student deleted.', student: deleted });
  } catch (err) {
    res.status(404).json({ error: 'Student not found.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});