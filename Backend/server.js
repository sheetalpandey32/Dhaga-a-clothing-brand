import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import authRoutes from './routes/auth.js';
//import db from './config/db.js';
//import { users } from './drizzle/schema.js';
const app = express();
const PORT = process.env.PORT ;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
 app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
 }));
 app.use(express.json());
 app.use('/api/user', authRoutes);
 

 export default app;
