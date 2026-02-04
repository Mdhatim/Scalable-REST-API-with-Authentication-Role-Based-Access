import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import { Role } from '@prisma/client';

export const listTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  const { userId, role } = req.user!;
  const isAdmin = role === Role.ADMIN;

  const tasks = await prisma.task.findMany({
    where: isAdmin ? undefined : { userId },
    orderBy: { createdAt: 'desc' },
    include: isAdmin ? { user: { select: { id: true, email: true, name: true } } } : undefined,
  });

  res.json({ success: true, data: { tasks } });
};

export const getTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { userId, role } = req.user!;

  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) {
    throw new AppError('Task not found', 404);
  }
  if (role !== Role.ADMIN && task.userId !== userId) {
    throw new AppError('Forbidden', 403);
  }

  res.json({ success: true, data: { task } });
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const { title, description, completed } = req.body;
  const userId = req.user!.userId;

  const task = await prisma.task.create({
    data: {
      title,
      description: description || null,
      completed: completed ?? false,
      userId,
    },
  });

  res.status(201).json({ success: true, message: 'Task created', data: { task } });
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { userId, role } = req.user!;
  const { title, description, completed } = req.body;

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Task not found', 404);
  }
  if (role !== Role.ADMIN && existing.userId !== userId) {
    throw new AppError('Forbidden', 403);
  }

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(completed !== undefined && { completed }),
    },
  });

  res.json({ success: true, message: 'Task updated', data: { task } });
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { userId, role } = req.user!;

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Task not found', 404);
  }
  if (role !== Role.ADMIN && existing.userId !== userId) {
    throw new AppError('Forbidden', 403);
  }

  await prisma.task.delete({ where: { id } });
  res.json({ success: true, message: 'Task deleted' });
};
