import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth';
import Task from '../models/Task';
import User from '../models/User';
import Message from '../models/Message';

const router = Router();

/**
 * GET /chats
 * List chat-enabled tasks for logged-in user
 */
router.get(
  '/chats',
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const where: any = {};

      if (req.user?.role === 'client') {
        where.clientId = req.user.id;
      } else if (req.user?.role === 'contractor') {
        where.assignedContractorId = req.user.id;
      } else {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const tasks = await Task.findAll({
        where,
        attributes: ['id', 'title', 'status'],
        order: [['updatedAt', 'DESC']],
      });

      res.json(tasks);
    } catch (err) {
      console.error('Chat list error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

/**
 * GET /chats/:taskId
 * Get messages for a task
 */
router.get(
  '/chats/:taskId',
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const { taskId } = req.params;

      const task = await Task.findByPk(taskId);
      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }

      // Authorization: client or assigned contractor
      const allowed =
        task.clientId === req.user?.id ||
        task.assignedContractorId === req.user?.id ||
        req.user?.role === 'admin';

      if (!allowed) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const messages = await Message.findAll({
        where: { taskId },
        include: [
          {
            model: User,
            as: 'sender',
            attributes: ['id', 'name', 'role'],
          },
        ],
        order: [['createdAt', 'ASC']],
      });

      res.json(messages);
    } catch (err) {
      console.error('Get messages error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

export default router;
