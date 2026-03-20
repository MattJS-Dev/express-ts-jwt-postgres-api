import { Router, Response } from 'express';
import prisma from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { AuthRequest } from '../types/express.js';

const router = Router();

router.use(authenticateToken);

interface ItemBody {
  title?: string;
  description?: string;
}

function isItemBody(body: unknown): body is ItemBody {
  return typeof body === 'object' && body !== null;
}

function getUserId(req: AuthRequest, res: Response): number | null {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorised' });
    return null;
  }
  return req.user.id;
}

// ─── GET /api/items ──────────────────────────────────────────────────────────
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = getUserId(req, res);
  if (userId === null) return;

  try {
    const items = await prisma.item.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(items);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});

// ─── GET /api/items/:id ──────────────────────────────────────────────────────
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = getUserId(req, res);
  if (userId === null) return;

  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid item ID' });
    return;
  }

  try {
    const item = await prisma.item.findFirst({
      where: { id, userId },
    });
    if (!item) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }
    res.json(item);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});

// ─── POST /api/items ─────────────────────────────────────────────────────────
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = getUserId(req, res);
  if (userId === null) return;

  if (!isItemBody(req.body)) {
    res.status(400).json({ error: 'Invalid request body' });
    return;
  }

  const { title, description } = req.body;

  if (!title) {
    res.status(400).json({ error: 'Title is required' });
    return;
  }

  try {
    const item = await prisma.item.create({
      data: { title, description: description ?? null, userId },
    });
    res.status(201).json(item);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});

// ─── PUT /api/items/:id ──────────────────────────────────────────────────────
router.put('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = getUserId(req, res);
  if (userId === null) return;

  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid item ID' });
    return;
  }

  if (!isItemBody(req.body)) {
    res.status(400).json({ error: 'Invalid request body' });
    return;
  }

  const { title, description } = req.body;

  if (!title) {
    res.status(400).json({ error: 'Title is required' });
    return;
  }

  try {
    const existing = await prisma.item.findFirst({ where: { id, userId } });
    if (!existing) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }

    const item = await prisma.item.update({
      where: { id },
      data: { title, description: description ?? null },
    });
    res.json(item);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});

// ─── DELETE /api/items/:id ───────────────────────────────────────────────────
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = getUserId(req, res);
  if (userId === null) return;

  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid item ID' });
    return;
  }

  try {
    const existing = await prisma.item.findFirst({ where: { id, userId } });
    if (!existing) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }

    await prisma.item.delete({ where: { id } });
    res.json({ message: 'Item deleted successfully', id });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});

export default router;