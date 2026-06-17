const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();
const prisma = new PrismaClient();

// 1. Citizen initiates transfer
router.post('/', authMiddleware, roleMiddleware(['citizen']), async (req, res) => {
  const { landId, buyerEmail, reason } = req.body;

  try {
    const land = await prisma.landRecord.findUnique({ where: { id: parseInt(landId) } });
    if (!land || land.ownerId !== req.user.userId) {
      return res.status(403).json({ message: 'You do not own this land' });
    }

    if (land.status !== 'verified') {
      return res.status(400).json({ message: 'Only approved lands can be transferred' });
    }

    const buyer = await prisma.user.findUnique({ where: { email: buyerEmail } });
    if (!buyer) return res.status(404).json({ message: 'Buyer not found' });

    const transfer = await prisma.ownershipTransfer.create({
      data: {
        landId: parseInt(landId),
        sellerId: req.user.userId,
        buyerId: buyer.id,
        reason,
        status: 'pending', // Re-using existing enum/string: "pending" as PENDING_BUYER
      },
    });

    await prisma.notification.create({
      data: {
        userId: buyer.id,
        message: `An ownership transfer request for survey number ${land.surveyNumber} has been initiated. Please confirm.`,
      },
    });

    res.status(201).json({ message: 'Transfer initiated', transferId: transfer.id });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 2. Buyer confirms transfer
router.put('/:id/confirm', authMiddleware, roleMiddleware(['citizen']), async (req, res) => {
  const { id } = req.params;
  try {
    const transfer = await prisma.ownershipTransfer.findUnique({ where: { id: parseInt(id) } });
    if (!transfer || transfer.buyerId !== req.user.userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await prisma.ownershipTransfer.update({
      where: { id: parseInt(id) },
      data: { status: 'approved' }, // Re-using: "approved" as PENDING_OFFICER
    });

    res.json({ message: 'Transfer confirmed by buyer, pending officer review' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 3. Officer Review
router.put('/:id/officer-review', authMiddleware, roleMiddleware(['officer']), async (req, res) => {
  const { id } = req.params;
  const { action, remarks } = req.body;
  try {
    const status = action === 'approve' ? 'verified' : 'rejected';
    await prisma.ownershipTransfer.update({
      where: { id: parseInt(id) },
      data: { status },
    });
    res.json({ message: `Transfer ${status} by officer` });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 4. Admin Final Approval & Execution
router.put('/:id/admin-approve', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  const { id } = req.params;
  try {
    const transfer = await prisma.ownershipTransfer.findUnique({ where: { id: parseInt(id) } });
    if (!transfer || transfer.status !== 'verified') {
      return res.status(400).json({ message: 'Transfer not ready for final approval' });
    }

    // Execute transfer
    await prisma.$transaction([
      prisma.landRecord.update({
        where: { id: transfer.landId },
        data: { ownerId: transfer.buyerId },
      }),
      prisma.ownershipTransfer.update({
        where: { id: parseInt(id) },
        data: { status: 'completed' }, // Custom string if needed, or re-use verified
      }),
      prisma.activityLog.create({
        data: {
          userId: transfer.sellerId,
          activity: `Transferred ownership of land ${transfer.landId} to user ${transfer.buyerId}`,
        },
      }),
    ]);

    res.json({ message: 'Transfer completed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error during execution' });
  }
});

module.exports = router;
