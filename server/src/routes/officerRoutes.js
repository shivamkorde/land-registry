const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();
const prisma = new PrismaClient();

// Get Pending Lands for Review
router.get('/lands', authMiddleware, roleMiddleware(['officer']), async (req, res) => {
  const { status } = req.query;
  try {
    const lands = await prisma.landRecord.findMany({
      where: { status: status || 'pending' },
      include: { owner: { select: { fullname: true, email: true } }, documents: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(lands);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Officer Review (Approve/Reject)
router.post('/lands/:id/review', authMiddleware, roleMiddleware(['officer']), async (req, res) => {
  const { id } = req.params;
  const { action, remarks } = req.body;

  try {
    const land = await prisma.landRecord.findUnique({ where: { id: parseInt(id) } });
    if (!land) return res.status(404).json({ message: 'Land record not found' });

    const newStatus = action === 'approve' ? 'verified' : 'rejected';
    
    await prisma.landRecord.update({
      where: { id: parseInt(id) },
      data: { status: newStatus },
    });

    // Create Notification for Citizen
    await prisma.notification.create({
      data: {
        userId: land.ownerId,
        message: `Your land registration for survey number ${land.surveyNumber} has been ${newStatus}. Remarks: ${remarks || 'None'}`,
      },
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        userId: req.user.userId,
        activity: `${action.toUpperCase()}ED land registration for survey number ${land.surveyNumber}`,
      },
    });

    res.json({ message: `Land successfully ${newStatus}` });
  } catch (err) {
    res.status(500).json({ message: 'Server error during review' });
  }
});

// Stats for Officer
router.get('/stats', authMiddleware, roleMiddleware(['officer']), async (req, res) => {
  try {
    const stats = {
      pending: await prisma.landRecord.count({ where: { status: 'pending' } }),
      approvedToday: await prisma.landRecord.count({ 
        where: { 
          status: 'verified',
          createdAt: { gte: new Date(new Date().setHours(0,0,0,0)) }
        } 
      }),
      disputes: await prisma.dispute.count({ where: { status: 'open' } }),
    };
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
