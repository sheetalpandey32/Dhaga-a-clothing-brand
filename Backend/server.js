import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import db from './config/db.js';
import { users } from './drizzle/schema.js';
const main = async () =>{
   const insertUser = await db
   .insert(users)
   .values({
    name:"Shital", age:"21", email:"shitalpandey300@gmail.com", password:"asdf@123"
   });
   console.log(insertUser);
};

main().catch((error) => {
   console.log(error);
})
const app = express();

 app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
 }));
 app.use(express.json());
 app.use('/api/user', authRoutes);
 

 export default app;
