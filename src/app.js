import express from 'express';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import 'dotenv/config';

import productRouter from './controllers/product.controller.js';

import http from 'http';
import { Server } from 'socket.io';

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const SECRET = 'mi_clave_secreta_super_segura';

const DB = [
  { username: 'admin', password: 'secret' }
];


app.get('/login', (req, res) => {
  const { username, password } = req.query;

  const user = DB.find(u => u.username === username && u.password === password);
  if (!user) return res.status(400).send('Invalid credentials');

  const payload = { username: user.username, rol: user.rol };
  const token = jwt.sign(payload, SECRET, { expiresIn: '1h' });

  res.json({ message: 'Login success!!', token });
});
function authentication(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).send('Token requerido');

  const token = authHeader.split(' ')[1];

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) return res.status(403).send('Token inválido o expirado');

    req.user = decoded;
    next();
  });
}
app.get('/', (req, res) => {
  res.send('Servidor Express con JWT funcionando 🚀');
});
app.use('/products', authentication, productRouter)

let messages = [];

io.on("connection", (socket) => {
  const username = socket.handshake.query.username;
  
  console.log("Cliente conectado:", username);

  // 1️⃣ enviar historial al recién conectado
  socket.emit("messages", messages);

  // 2️⃣ recibir mensaje nuevo
  socket.on("new-message", (msg) => {
    const messageObj = {
      user: msg.user,
      text: msg.text,
    };

    messages.push(messageObj);

    // 3️⃣ enviar solo el mensaje nuevo a todos
    io.emit("new-message", messageObj);
  });

  socket.on("disconnect", () => {
    console.log("Cliente desconectado:", username);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});