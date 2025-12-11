import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth';
import Task from '../models/Task';
import User from '../models/User';

const router = Router();

// Helper: validate location object
const validateLocation = (location: any) => {
  return location && typeof location.lat === 'number' && typeof location.lng === 'number' && typeof location.address === 'string';
};

/**
 * POST /tasks
 * Create a task (client only)
 */
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'client') {
      return res.status(403).json({ error: 'Only clients can create tasks' });
    }

    const { title, description, service, location, budgetMin, budgetMax } = req.body;

    // Validate required fields
    if (!title?.trim() || !description?.trim() || !service?.trim()) {
      return res.status(400).json({ error: 'title, description, and service are required' });
    }

    // Validate location
    if (!validateLocation(location)) {
      return res.status(400).json({ error: 'location must have lat, lng, and address' });
    }

    // Validate budget
    if (budgetMin !== undefined && budgetMax !== undefined) {
      if (budgetMin < 0 || budgetMax < 0) {
        return res.status(400).json({ error: 'Budget values must be non-negative' });
      }
      if (budgetMin > budgetMax) {
        return res.status(400).json({ error: 'budgetMin must be <= budgetMax' });
      }
    }

    const task = await Task.create({
      clientId: req.user.id,
      title: title.trim(),
      description: description.trim(),
      service: service.trim(),
      location,
      budgetMin,
      budgetMax,
      status: 'OPEN'
    } as any);

    return res.status(201).json(task);
  } catch (err) {
    console.error('Task creation error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /tasks/:id
 * Retrieve task (client, assigned contractor, or admin)
 */
router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        { model: User, as: 'client', attributes: ['id', 'name', 'email', 'rating'] },
        { model: User, as: 'assignedContractor', attributes: ['id', 'name', 'email', 'rating'] }
      ]
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Authorization: client, assigned contractor, or admin
    const isAuthorized = req.user?.role === 'admin' || task.clientId === req.user?.id || task.assignedContractorId === req.user?.id;
    if (!isAuthorized) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    return res.json(task);
  } catch (err) {
    console.error('Task retrieval error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /tasks
 * List tasks (with pagination and filtering)
 */
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 10, 100);
    const offset = Number(req.query.offset) || 0;
    const status = req.query.status as string;

    const where: any = {};
    if (status) where.status = status;

    const tasks = await Task.findAndCountAll({
      where,
      limit,
      offset,
      include: [
        { model: User, as: 'client', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({ data: tasks.rows, total: tasks.count, limit, offset });
  } catch (err) {
    console.error('Task listing error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
