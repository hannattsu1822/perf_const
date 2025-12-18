import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { Express } from 'express';

export const setupSecurity = (app: Express) => {
  // Helmet - Headers de segurança
  app.use(helmet());

  // CORS - Permitir frontend HTML
  const allowedOrigins = [
    'http://localhost:3001',
    'http://127.0.0.1:5500',
    'http://localhost:5500'
  ];

  app.use(cors({
    origin: (origin, callback) => {
      // Permitir requisições sem origin (ex: Postman, curl)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Não permitido pelo CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));

  // Rate Limiting Global
  const limiter = rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 100,
    message: 'Muitas requisições deste IP, tente novamente mais tarde.',
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use(limiter);
};

// Rate Limiter específico para login
export const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: 'Muitas tentativas de login. Tente novamente em 1 minuto.',
  skipSuccessfulRequests: true,
});
