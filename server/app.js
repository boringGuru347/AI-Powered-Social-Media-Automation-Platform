import express from "express";
import cors from "cors";
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import integrationRoutes from "./routes/integrationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import guidelineRoutes from "./routes/guidelineRoutes.js";
const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/generate', aiRoutes);
app.use("/api/integrations", integrationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/guidelines", guidelineRoutes);
app.get('/', (req, res) => {
    res.send('Hello World!');
});

export default app;