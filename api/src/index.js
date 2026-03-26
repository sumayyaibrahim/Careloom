const express = require('express');
const cors = require('cors');
const { port } = require('./config');

// Import routes
const authRoutes = require('./routes/auth');
const onboardingRoutes = require('./routes/onboarding');
const medicationRoutes = require('./routes/medication');
const vitalsRoutes = require('./routes/vitals');
const symptomsRoutes = require('./routes/symptoms');
const careplanRoutes = require('./routes/careplan');
const alertsRoutes = require('./routes/alerts');
const teleconsultRoutes = require('./routes/teleconsult');
const educationRoutes = require('./routes/education');
const dashboardRoutes = require('./routes/dashboard');
const messagesRoutes = require('./routes/messages');
const documentsRoutes = require('./routes/documents');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/medication', medicationRoutes);
app.use('/api/vitals', vitalsRoutes);
app.use('/api/symptoms', symptomsRoutes);
app.use('/api/careplan', careplanRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/teleconsult', teleconsultRoutes);
app.use('/api/education', educationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/documents', documentsRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'CareLoom Mobile API v0.1.0 is running.' });
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
