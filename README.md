🗝️ SecretsVault — Secure Authentication Web App
🔍 Project Overview

SecretsVault is a secure web application built using Node.js, Express, MongoDB, and EJS.
It demonstrates user authentication, password encryption, and protected routes using bcrypt and JWT.
The goal is to provide a simple yet secure platform for users to register, log in, and manage their sessions safely.

⚙️ Features
🔐 User Registration

Register with email and password.

Password must include:

✅ At least one uppercase letter

✅ At least one lowercase letter

✅ At least one number

✅ Minimum 8 characters

Passwords are hashed using bcrypt before saving to the database.

🔑 User Login

- Secure login using JWT-based authentication.

- Validates email and password credentials.

- Redirects users to a protected page after successful login.

🧾 Session Management

- Uses HttpOnly cookies to store authentication tokens securely.

- Prevents unauthorized access to protected routes.
🚪 Logout

- Clears authentication cookies and redirects to the login page.

💻 User Interface

- Built with EJS templates for dynamic server-side rendering.

- Clean, responsive, and user-friendly layout.

- Includes show/hide password toggle for better usability.

| **Technology**     | **Purpose**                       |
| ------------------ | --------------------------------- |
| Node.js            | Backend runtime environment       |
| Express.js         | Web framework                     |
| MongoDB            | NoSQL database                    |
| Mongoose           | MongoDB ORM                       |
| EJS                | Template engine for dynamic pages |
| JWT (jsonwebtoken) | Token-based authentication        |
| bcrypt             | Secure password hashing           |
| cookie-parser      | Secure cookie handling            |
| dotenv             | Environment variable management   |


 

🔗 Live App : (https://secure-secrets-vault.onrender.com/)


Dheeraj Meghwal
Full Stack Developer | Node.js & Express Enthusiast
A project demonstrating secure authentication using Node.js, Express, and MongoDB.



