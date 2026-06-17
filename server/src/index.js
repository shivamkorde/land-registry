require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/lands', require('./routes/landRoutes'));
app.use('/api/officer', require('./routes/officerRoutes'));
app.use('/api/transfers', require('./routes/transferRoutes'));
app.use('/api/disputes', require('./routes/disputeRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/fraud', require('./routes/fraudRoutes').router);
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/public', require('./routes/publicRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
