import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import { inventarioRouter } from './routes/inventario';
import { ventasRouter } from './routes/ventas';
import { authRouter } from './routes/auth';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/inventario', inventarioRouter);
app.use('/api/ventas', ventasRouter);
app.use('/api/auth', authRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend Librería El Amigo activo' });
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Servidor Backend corriendo en el puerto ${PORT}`);
});
