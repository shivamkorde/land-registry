const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();
const prisma = new PrismaClient();

// Get Stats for Admin
router.get('/stats', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const stats = {
      citizens: await prisma.user.count({ where: { role: 'citizen', isActive: true } }),
      officers: await prisma.user.count({ where: { role: 'officer', isActive: true } }),
      lands: await prisma.landRecord.count(),
      fraudAlerts: await prisma.fraudAlert.count({ where: { severity: 'high' } }),
    };

    // Chart Data: registrations over last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const registrations = await prisma.landRecord.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true },
    });

    // Chart Data: Lands by district
    const districtCounts = await prisma.landRecord.groupBy({
      by: ['district'],
      _count: { id: true },
    });

    res.json({ stats, registrations, districtCounts });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// User Management
router.get('/users', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  const { role } = req.query;
  try {
    const users = await prisma.user.findMany({
      where: { 
        role: role || undefined,
        isActive: true 
      },
      select: { id: true, fullname: true, email: true, role: true, createdAt: true },
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/users/:id/role', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  try {
    await prisma.user.update({
      where: { id: parseInt(id) },
      data: { role },
    });
    res.json({ message: 'Role updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/users/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.user.update({
      where: { id: parseInt(id) },
      data: { isActive: false },
    });
    res.json({ message: 'User soft-deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Activity Logs
router.get('/activity', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const logs = await prisma.activityLog.findMany({
      include: { user: { select: { fullname: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
