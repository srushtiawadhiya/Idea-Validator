import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/index.js';
import authRoutes from './routes/authRoutes.js';
import validationRoutes from './routes/validationRoutes.js';
import battleRoutes from './routes/battleRoutes.js';
import shareRoutes from './routes/shareRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

export const app = express();

app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/validations', validationRoutes);
app.use('/api/battles', battleRoutes);
app.use('/api/share', shareRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
