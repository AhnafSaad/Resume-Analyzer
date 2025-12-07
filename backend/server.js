const express = require('express');
const cors = require('cors');
const resumeRoutes = require('./routes/resumeRoutes');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); 
app.use(express.json());

// Routes
app.use('/api', resumeRoutes);

app.listen(PORT, () => {
    console.log(`✅ Backend Server is running on http://localhost:${PORT}`);
});