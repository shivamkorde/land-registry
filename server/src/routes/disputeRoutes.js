const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();
const prisma = new PrismaClient();

// Citizen raises dispute
router.post('/', authMiddleware, roleMiddleware(['citizen']), async (req, res) => {
  const { landId, disputeReason, proofFile } = req.body;
  try {
    const dispute = await prisma.dispute.create({
      data: {
        landId: parseInt(landId),
        userId: req.user.userId,
        disputeReason,
        proofFile,
        status: 'open',
      },
    });
    res.status(201).json({ message: 'Dispute raised successfully', disputeId: dispute.id });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Officer reviews dispute
router.put('/:id/review', authMiddleware, roleMiddleware(['officer']), async (req, res) => {
  const { id } = req.params;
  const { action, remarks } = req.body;
  try {
    const newStatus = action === 'resolve' ? 'resolved' : 'dismissed';
    await prisma.dispute.update({
      where: { id: parseInt(id) },
      data: { status: newStatus },
    });
    res.json({ message: `Dispute ${newStatus}` });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
