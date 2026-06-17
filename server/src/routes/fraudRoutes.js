const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();
const prisma = new PrismaClient();

// Internal function for fraud check (also exposed as API)
const performFraudCheck = async (landId) => {
  const land = await prisma.landRecord.findUnique({
    where: { id: parseInt(landId) },
    include: { owner: true }
  });
  if (!land) return;

  const alerts = [];

  // 1. Duplicate Survey Number
  const duplicates = await prisma.landRecord.count({
    where: { surveyNumber: land.surveyNumber, id: { not: land.id } }
  });
  if (duplicates > 0) {
    alerts.push({ landId: land.id, alertMessage: `Duplicate survey number ${land.surveyNumber} detected`, severity: 'high' });
  }

  // 2. Same citizen submitting 3+ lands in 24h
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentSubmissions = await prisma.landRecord.count({
    where: { ownerId: land.ownerId, createdAt: { gte: twentyFourHoursAgo } }
  });
  if (recentSubmissions >= 3) {
    alerts.push({ landId: land.id, alertMessage: `Bulk submission detected (3+ in 24h) from user ${land.ownerId}`, severity: 'medium' });
  }

  // 3. Same land involved in 2+ transfer requests in 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentTransfers = await prisma.ownershipTransfer.count({
    where: { landId: land.id, createdAt: { gte: thirtyDaysAgo } }
  });
  if (recentTransfers >= 2) {
    alerts.push({ landId: land.id, alertMessage: `Frequent transfer activity detected (2+ in 30 days)`, severity: 'high' });
  }

  if (alerts.length > 0) {
    await prisma.fraudAlert.createMany({ data: alerts });
  }
};

// Admin list all fraud alerts
router.get('/alerts', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const alerts = await prisma.fraudAlert.findMany({
      include: { land: { select: { surveyNumber: true, district: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = { router, performFraudCheck };
