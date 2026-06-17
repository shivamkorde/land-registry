const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();
const prisma = new PrismaClient();

const jsonToCsv = (items) => {
  if (items.length === 0) return '';
  const header = Object.keys(items[0]).join(',');
  const rows = items.map(row => 
    Object.values(row).map(val => `"${val}"`).join(',')
  );
  return [header, ...rows].join('\n');
};

router.get('/registrations', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  const { from, to } = req.query;
  const lands = await prisma.landRecord.findMany({
    where: { createdAt: { gte: from ? new Date(from) : undefined, lte: to ? new Date(to) : undefined } },
  });
  res.header('Content-Type', 'text/csv');
  res.attachment('land_registrations.csv');
  res.send(jsonToCsv(lands));
});

router.get('/transfers', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  const transfers = await prisma.ownershipTransfer.findMany({
    where: { status: 'completed' },
  });
  res.header('Content-Type', 'text/csv');
  res.attachment('completed_transfers.csv');
  res.send(jsonToCsv(transfers));
});

router.get('/fraud', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  const alerts = await prisma.fraudAlert.findMany();
  res.header('Content-Type', 'text/csv');
  res.attachment('fraud_alerts.csv');
  res.send(jsonToCsv(alerts));
});

module.exports = router;
