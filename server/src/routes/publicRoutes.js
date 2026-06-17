const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/search', async (req, res) => {
  const { surveyNumber } = req.query;
  if (!surveyNumber) return res.status(400).json({ message: 'Survey number required' });

  try {
    const land = await prisma.landRecord.findUnique({
      where: { surveyNumber },
      include: { owner: { select: { fullname: true } } }
    });

    if (!land) return res.status(404).json({ message: 'Land record not found' });

    res.json({
      surveyNumber: land.surveyNumber,
      status: land.status,
      owner: land.owner.fullname,
      location: `${land.village}, ${land.district}, ${land.state}`
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
