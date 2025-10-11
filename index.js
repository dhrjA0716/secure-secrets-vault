const express = require('express');
const bodyParser = require('body-parser');
const encrypt = require('mongoose-encryption');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcrypt');
require('dotenv').config();
const ejs = require('ejs');

const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(cookieParser()); 

//  Connect only once
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/secrets")
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

const jwt = require('jsonwebtoken');

//  Authentication middleware (unchanged)
function authenticate(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect('/login');
  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.redirect('/login');
  }
}

app.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/login');
});

//  Encryption setup
const secret = process.env.SECRET;
if (!secret) {
  throw new Error('SECRET is missing in .env!');
}

//  Schema
const trySchema = new mongoose.Schema({
  email: String,
  password: String
});

//  Removed encryption on password field (it conflicts with bcrypt)
trySchema.plugin(encrypt, { secret: secret });

const item = mongoose.model('second', trySchema);

//  Routes
app.get('/', function (req, res) {
  res.render('home');
});

app.get('/login', function (req, res) {
  res.render('login');
});

app.get('/register', function (req, res) {
  res.render('register');
});

//  Fixed: only one /login route
app.post('/login', async function (req, res) {
  try {
    const { email, password } = req.body;
    const foundUser = await item.findOne({ email: email });

    if (!foundUser) {
      return res.status(401).send('User not found');
    }

    // Compare password with bcrypt
    const match = await bcrypt.compare(password, foundUser.password);
    if (match) {
      res.render('secrets');
    } else {
      res.status(401).send('Incorrect password');
    }

  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});

//  Fixed: only one /register route
app.post('/register', async function (req, res) {
  try {
    const { email, password } = req.body;
    
      // Password validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).send('Password must have at least 1 lowercase, 1 uppercase, 1 number, and be minimum 8 characters');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new item({
      email: email,
      password: hashedPassword
    });

    await newUser.save();
    res.redirect('/login');

  } catch (err) {
    console.error('Error registering user:', err);
    res.status(500).send('Error registering user');
  }
});

app.listen(5000, function () {
  console.log('Started');
});

