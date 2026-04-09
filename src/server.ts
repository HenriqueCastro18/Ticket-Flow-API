import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import swaggerUi from 'swagger-ui-express';
import bcrypt from 'bcrypt';
import { z } from 'zod';

const app = express();
const prisma = new PrismaClient();
const saltRounds = 10;

app.use(express.json());

// ==========================================
// SCHEMAS DE VALIDAÇÃO (ZOD)
// ==========================================
const UserSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

const EventSchema = z.object({
  name: z.string().min(2, "Nome do evento muito curto"),
  date: z.string().datetime("Data inválida (use formato ISO)"),
  capacity: z.number().int().positive("A capacidade deve ser um número positivo"),
});

const BuyTicketSchema = z.object({
  userId: z.string().uuid("ID de usuário inválido"),
  eventId: z.string().uuid("ID de evento inválido"),
});

// ==========================================
// CONFIGURAÇÃO DO SWAGGER
// ==========================================
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'API de Ingressos Profissional',
    description: 'Sistema robusto com criptografia, validação e transações ACID.',
    version: '1.1.0',
  },
  paths: {} 
};
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// ==========================================
// ROTAS
// ==========================================

app.get('/ping', (req: Request, res: Response) => {
  res.json({ message: 'API Robusta Online 🚀' });
});

app.post('/users', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = UserSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: 'E-mail já cadastrado.' });

    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = await prisma.user.create({
      data: { name, email, password: hashedPassword },
    });

    res.status(201).json({ id: newUser.id, name: newUser.name, email: newUser.email });
  } catch (error) { next(error); }
});

app.post('/events', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, date, capacity } = EventSchema.parse(req.body);
    const newEvent = await prisma.event.create({
      data: { name, date: new Date(date), capacity },
    });
    res.status(201).json(newEvent);
  } catch (error) { next(error); }
});

app.post('/events/:eventId/generate-tickets', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { eventId } = req.params;
    
    // Garantimos que eventId seja uma string simples para o Prisma
    const event = await prisma.event.findUnique({ 
      where: { id: String(eventId) } 
    });

    if (!event) return res.status(404).json({ error: 'Evento não encontrado.' });

    const ticketsData = Array.from({ length: event.capacity }).map(() => ({
      eventId: event.id,
      status: 'AVAILABLE' as const // Força o tipo literal para o Prisma
    }));

    const createdTickets = await prisma.ticket.createMany({ data: ticketsData });
    res.status(201).json({ message: `${createdTickets.count} ingressos gerados.` });
  } catch (error) { next(error); }
});

app.post('/tickets/buy', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, eventId } = BuyTicketSchema.parse(req.body);

    const result = await prisma.$transaction(async (tx) => {
      const ticket = await tx.ticket.findFirst({ where: { eventId, status: 'AVAILABLE' } });
      if (!ticket) throw new Error('SOLD_OUT');

      return await tx.ticket.update({
        where: { id: ticket.id },
        data: { status: 'SOLD', userId }
      });
    });

    res.status(200).json({ message: 'Compra efetuada com sucesso!', ticket: result });
  } catch (error: any) {
    if (error.message === 'SOLD_OUT') return res.status(400).json({ error: 'Ingressos esgotados!' });
    next(error);
  }
});

app.get('/users/:userId/tickets', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    
    // Garantimos que userId seja uma string simples
    const myTickets = await prisma.ticket.findMany({
      where: { userId: String(userId) },
      include: { event: true }
    });
    res.json(myTickets);
  } catch (error) { next(error); }
});

// ==========================================
// MIDDLEWARE CENTRALIZADO DE ERROS
// ==========================================
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof z.ZodError) {
    // No Zod usamos .issues para listar os detalhes do erro
    return res.status(400).json({ error: 'Erro de validação', details: err.issues });
  }
  console.error(' [ERROR] ', err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🔥 Servidor Robusto em http://localhost:${PORT}`);
  console.log(`📖 Docs: http://localhost:${PORT}/docs`);
});