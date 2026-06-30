import { Router } from 'express';
import { prisma } from '../db';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const { dni, password } = req.body;
  try {
    const dueno = await prisma.dueno.findUnique({
      where: { dni }
    });
    
    if (dueno && dueno.passwordHash === password) {
      return res.json({ success: true, dueno: { nombres: dueno.nombres, apellidos: dueno.apellidos } });
    }
    
    res.status(401).json({ success: false, error: 'Credenciales inválidas' });
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});
