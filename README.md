✈️ Agencia de Viajes – Autenticación Local y Cloud

Proyecto desarrollado en React + Node.js que implementa autenticación local y autenticación en la nube (Firebase – Google) de forma coexistente, asegurando la gestión segura de sesiones y la comunicación cliente-servidor, conforme a la pauta de la Actividad Sumativa 1 Semana 3 – Desarrollo Frontend III.

🧩 Tecnologías utilizadas
Frontend

React (Vite)

React Router DOM

Axios

Firebase Authentication (Google Provider)

Backend

Node.js

Express

JWT (JSON Web Tokens)

bcrypt

Firebase Admin SDK

Helmet

Dotenv

🔐 Funcionalidades de Autenticación
🔑 Autenticación Local

Inicio de sesión con usuario y contraseña

Contraseñas cifradas con bcrypt

Generación de JWT propio del backend

Protección de rutas mediante middleware

Manejo seguro de sesiones

☁️ Autenticación Cloud (Google)

Inicio de sesión con cuenta Google usando Firebase Authentication

Validación de dominio permitido

Obtención de idToken desde Firebase

Envío del idToken al backend

Validación del token usando Firebase Admin SDK

Emisión de JWT propio del backend para sesiones cloud

Flujo seguro cliente → servidor

Cierre de sesión y eliminación completa de la sesión

👉 La autenticación cloud coexiste con la autenticación local y no la reemplaza, cumpliendo los requerimientos de la pauta.

🔄 Flujo de Autenticación Cloud (Cliente – Servidor)

Usuario inicia sesión con Google desde el frontend.

Firebase Authentication valida las credenciales.

El frontend obtiene el Firebase idToken.

El frontend envía el idToken al backend (POST /login-cloud).

El backend:

Verifica el token con Firebase Admin SDK

Valida dominio permitido

Genera un JWT propio

El backend responde con datos del usuario y el token.

El frontend guarda la sesión y redirige a la página de bienvenida.

Logout elimina todos los datos de sesión y redirige al inicio.

📁 Estructura del proyecto
agencia-viajes/
│
├── backend/
│   ├── server.js
│   ├── firebase-service-account.json (NO incluido en repo)
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── api/
│   │   ├── auth/
│   │   └── main.jsx
│   └── package.json
│
└── README.md

⚙️ Variables de entorno requeridas
Backend (backend/.env)
JWT_SECRET=tu_secreto_jwt
FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json
ALLOWED_CLOUD_DOMAIN=gmail.com


▶️ Ejecución del proyecto
Backend
cd backend
npm install
npm run dev

Frontend
cd frontend
npm install
npm run dev

🚪 Cierre de sesión

El sistema permite cerrar sesión tanto local como cloud

Al cerrar sesión:

Se eliminan los tokens

Se limpia la sesión activa

El usuario es redirigido a la página principal

📌 Consideraciones académicas

Este proyecto fue desarrollado con fines educativos, cumpliendo los criterios de evaluación relacionados con:

Interfaces de inicio y cierre de sesión

Autenticación local segura

Autenticación cloud segura

Gestión de sesiones

Comunicación segura cliente-servidor

Integración de servicios de autenticación en la nube

👤 Autor

[Dubraska Martins]
Desarrollo Frontend III – Duoc UC
