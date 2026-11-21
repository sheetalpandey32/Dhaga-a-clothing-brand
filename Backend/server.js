 import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';


 const app = express();

 app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
 }));
 app.use(express.json());
 app.use('/api/user', authRoutes);
 

 export default app;
