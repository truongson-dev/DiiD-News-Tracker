const express = require('express');
const cors = require('cors');
const path = require('path');
const { PORT } = require('./config/constants');

// Routers
const eventRoutes = require('./routes/eventRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const articleRoutes = require('./routes/articleRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const configRoutes = require('./routes/configRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Mount API Routes
app.use('/api', eventRoutes);
app.use('/api', sessionRoutes);
app.use('/api', articleRoutes);
app.use('/api', analyticsRoutes);
app.use('/api', configRoutes);

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 Central Server (SOLID Clean Architecture)`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`====================================================`);
});
