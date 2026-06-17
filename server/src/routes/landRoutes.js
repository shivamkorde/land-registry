const express = require('express');
const { PrismaClient } = require('@prisma/client');
const multer = require('multer');
const path = require('path');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { performFraudCheck } = require('./fraudRoutes');

const router = express.Router();
const prisma = new PrismaClient();

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({ storage });

// Register New Land
router.post(
  '/',
  authMiddleware,
  roleMiddleware(['citizen']),
  upload.fields([
    { name: 'saleDeed', maxCount: 1 },
    { name: 'aadhaarProof', maxCount: 1 },
    { name: 'taxReceipt', maxCount: 1 },
  ]),
  async (req, res) => {
    const { surveyNumber, landArea, state, district, taluka, village, address, landType } = req.body;

    try {
      // 1. Fraud Check: Duplicate Survey Number
      const existingLand = await prisma.landRecord.findUnique({
        where: { surveyNumber },
      });

      if (existingLand) {
        // Create Fraud Alert
        await prisma.fraudAlert.create({
          data: {
            landId: existingLand.id,
            alertMessage: `Duplicate registration attempt for survey number ${surveyNumber}`,
            severity: 'high',
          },
        });

        return res.status(400).json({ message: 'Error: This survey number is already registered or flagged.' });
      }

      // 2. Create Land Record
      const land = await prisma.landRecord.create({
        data: {
          surveyNumber,
          landArea: parseFloat(landArea),
          state,
          district,
          taluka,
          village,
          address,
          landType,
          ownerId: req.user.userId,
          status: 'pending',
        },
      });

      // 3. Save Documents
      const files = req.files;
      const documents = [];
      if (files.saleDeed) documents.push({ landId: land.id, documentName: 'Sale Deed', filePath: files.saleDeed[0].path });
      if (files.aadhaarProof) documents.push({ landId: land.id, documentName: 'Aadhaar Proof', filePath: files.aadhaarProof[0].path });
      if (files.taxReceipt) documents.push({ landId: land.id, documentName: 'Tax Receipt', filePath: files.taxReceipt[0].path });

      await prisma.landDocument.createMany({ data: documents });

      // Trigger Fraud Detection
      await performFraudCheck(land.id);

      // 4. Notify Officer
      // Find an officer to notify (simulated: find first officer)
      const officer = await prisma.user.findFirst({ where: { role: 'officer' } });
      if (officer) {
        await prisma.notification.create({
          data: {
            userId: officer.id,
            message: `New land registration request for survey number ${surveyNumber} by ${req.user.fullname}`,
          },
        });
      }

      // Log Activity
      await prisma.activityLog.create({
        data: {
          userId: req.user.userId,
          activity: `Registered new land with survey number ${surveyNumber}`,
        },
      });

      res.status(201).json({ message: 'Land registration submitted successfully', landId: land.id });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error during registration' });
    }
  }
);

// Get My Lands (Citizen)
router.get('/my-lands', authMiddleware, roleMiddleware(['citizen']), async (req, res) => {
  try {
    const lands = await prisma.landRecord.findMany({
      where: { ownerId: req.user.userId },
      include: { documents: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(lands);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Stats (Citizen)
router.get('/stats', authMiddleware, roleMiddleware(['citizen']), async (req, res) => {
  try {
    const userId = req.user.userId;
    const lands = await prisma.landRecord.findMany({ where: { ownerId: userId } });
    
    const stats = {
      total: lands.length,
      pending: lands.filter(l => l.status === 'pending').length,
      approved: lands.filter(l => l.status === 'verified').length,
      disputes: await prisma.dispute.count({ where: { userId } }),
    };
    
    const recentNotifications = await prisma.notification.findMany({
      where: { userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    res.json({ stats, recentNotifications });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
