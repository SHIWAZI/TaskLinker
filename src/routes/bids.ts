import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth';
import Task from '../models/Task';
import User from '../models/User';
import Bid from '../models/Bid';


const router = Router();

/**
 * POST /tasks/:taskId/bids
 * Contractor places a bid
 */
router.post(
  '/tasks/:taskId/bids',
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (req.user?.role !== 'contractor') {
        return res
          .status(403)
          .json({ error: 'Only contractors can place bids' });
      }

      const { taskId } = req.params;
      const { amount, days, proposal } = req.body;

      if (!amount || !days) {
        return res
          .status(400)
          .json({ error: 'amount and days are required' });
      }

      const task = await Task.findByPk(taskId);
      if (!task || task.status !== 'OPEN') {
        return res
          .status(400)
          .json({ error: 'Task is not open for bidding' });
      }

      // Prevent duplicate bids
      const existing = await Bid.findOne({
        where: {
          taskId,
          contractorId: req.user.id,
        },
      });

      if (existing) {
        return res
          .status(400)
          .json({ error: 'You already placed a bid' });
      }

      const bid = await Bid.create({
        taskId,
        contractorId: req.user.id,
        amount,
        days,
        proposal,
      });

      return res.status(201).json(bid);
    } catch (err) {
      console.error('Place bid error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

/**
 * GET /tasks/:taskId/bids
 * Client views bids for their task
 */
router.get(
  '/tasks/:taskId/bids',
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const task = await Task.findByPk(req.params.taskId);

      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }

      if (
        req.user?.role !== 'admin' &&
        task.clientId !== req.user?.id
      ) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const bids = await Bid.findAll({
        where: { taskId: task.id },
        include: [
          {
            model: User,
            as: 'contractor',
            attributes: ['id', 'name', 'email', 'rating'],
          },
        ],
        order: [['createdAt', 'ASC']],
      });

      res.json(bids);
    } catch (err) {
      console.error('Get bids error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

export default router;
