import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth';
import User from '../models/User';
import ContractorProfile from '../models/ContractorProfile';
import Task from '../models/Task';

const router = Router();

/**
 * GET /contractor/profile
 */
router.get('/profile', authMiddleware, async (req: Request, res: Response) => {
  if (req.user?.role !== 'contractor') {
    return res.status(403).json({ error: 'Only contractors allowed' });
  }

const contractor = await User.findByPk(req.user.id, {
  attributes: [
    'id',
    'name',
    'email',
    'role',
  ],
  include: [
    {
      model: ContractorProfile,
      attributes: [
        'title',
        'bio',
        'services',
        'availability',
        'rating',
        'completedTasks',
      ],
    },
  ],
});


  res.json(contractor);
});

/**
 * PUT /contractor/profile
 */
router.put('/profile', authMiddleware, async (req: Request, res: Response) => {
  if (req.user?.role !== 'contractor') {
    return res.status(403).json({ error: 'Only contractors allowed' });
  }

  const { title, bio, skills } = req.body;

  await User.update(
    { title, bio, skills },
    { where: { id: req.user.id } }
  );

  res.json({ success: true });
});
/**
 * POST /contractor/portfolio
 */

router.get('/chats', authMiddleware, async (req: Request, res: Response) => {
  const tasks = await Task.findAll({
    where: {
      assignedContractorId: req.user.id
    }
  });

  res.json(tasks.map(t => ({
    taskId: t.id,
    taskTitle: t.title
  })));
});



router.post('/portfolio', authMiddleware, async (req: Request, res: Response) => {
  if (req.user?.role !== 'contractor') {
    return res.status(403).json({ error: 'Only contractors allowed' });
  }

  // For now assume file URL comes from frontend
  const { url, userType } = req.body;

  if (!url || !userType) {
    return res.status(400).json({ error: 'url and userType required' });
  }

  const item = await ContractorProfile.create({
    userId: req.user.id,
    url,
    userType: req.user.role
  });

  res.status(201).json(item);
});

router.get('/chats/:taskId', authMiddleware, async (req: Request, res: Response) => {
  const messages = await Message.findAll({
    where: { taskId: req.params.taskId },
    order: [['createdAt', 'ASC']]
  });

  res.json(messages);
});



export default router;
