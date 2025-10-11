const express = require('express');
const bodyParser = require('body-parser');
const encrypt = require('mongoose-encryption');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcrypt');

const ejs = require('ejs');

var app = express();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log(" MongoDB connected"))
  .catch(err => console.error(" MongoDB connection error:", err));

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(cookieParser()); 

const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect('/login');

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch(err) {
    res.redirect('/login');
  }
}

app.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/login');
});

const mongoose = require('mongoose');
require('dotenv').config(); // load .env first

const secret = process.env.SECRET; // use secret from .env 
if (!secret) {
    throw new Error('SECRET is missing in .env!');
}

mongoose.connect('mongodb://localhost:27017/secrets');
const trySchema = new mongoose.Schema({
    email: String,
    password: String
});
trySchema.plugin(encrypt, {
  secret: secret,
  encryptedFields: ['password']
});

const item = mongoose.model('second', trySchema); 

app.get('/', function(req, res) {
    res.render('home');
});

app.post('/login', async function(req, res) {
    try {
        const email = req.body.email;
        const password = req.body.password;
        
        const foundUser = await item.findOne({ email: email });
        
    if (!foundUser) {
      return res.render('secrets');
    }

    if (foundUser.password === password) {
      return res.render('secrets');
    } else {
      return res.status(401).send('Incorrect password');
    }

  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});

app.post('/login', async function(req, res) {
  try {
    const { email, password } = req.body;
    const foundUser = await item.findOne({ email: email });

    if (!foundUser) return res.status(401).send('User not found');

    // Compare hashed password
    const match = await bcrypt.compare(password, foundUser.password);
    if (match) {
      return res.render('secrets'); // login success
    } else {
      return res.status(401).send('Incorrect password');
    }

  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});

app.get('/login', function(req, res) {
    res.render('login');
});

app.post('/register', async function(req, res) {
  try {
    const { email, password } = req.body;

    // Password validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).send('Password must have at least 1 lowercase, 1 uppercase, 1 number, and be minimum 8 characters');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    const newUser = new item({
      email: email,
      password: hashedPassword
    });

    await newUser.save();
    res.redirect('/login'); // redirect to login after successful registration

  } catch (err) {
    console.error(err);
    res.status(500).send('Error registering user');
  }
});
app.post('/register', async function(req, res) {
  try {
    const newUser = new item({
      email: req.body.email,
      password: req.body.password
    });

    await newUser.save();
    res.render('secrets');

  } catch (err) {
    console.log(err);
    res.status(500).send('Error registering user');
  }
});

app.get('/register', function(req, res) {
  res.render('register');
});

app.listen(5000, function() {
    console.log('Started');
});
