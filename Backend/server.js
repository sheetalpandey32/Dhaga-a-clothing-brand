import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/product.js';
import categoryRoutes from './routes/category.js';
import aj from './lib/arcjet.js';
import cookieParser from 'cookie-parser';

//import db from './config/db.js';
//import { users } from './drizzle/schema.js';
const app = express();
const PORT = process.env.PORT ;

 app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
 }));
 app.use(express.json());

//apply arcjet rate limiting 
app.use(async(req,res,next)=>{
  try{
    const decision = await aj.protect(req,{
      requested:1 // specifies that each request consumes 1 token
    })
    if(decision.isDenied()){
      if(decision.isRateLimit()){
        res.status(429).json({ message: "Too many requests." });
      }
      else if(decision.isBot()){
        res.status(403).json({ message: "Bot access denied." });
      }else{
        res.status(403).json({ message: "Forbidden" });
      }
       return
    }
        //spoofed bot - which acts like a trusted bot is not trusted

     if(decision.results.some((result)=> result.reason.isBot() && result.reason.isSpoofed())) {
      res.status(403).json({ error: "Spoofed bot detected "});
      return;
    } 

    next();
  }catch(error){
     console.error("Error in Arcjet protection middleware:", error);
     next(error);
  }
})

//adding cookie parser middleware to parse cookies from incoming requests
app.use(cookieParser());

 app.use('/api/user', authRoutes);
 app.use('/api/category', categoryRoutes);
 app.use('/api/product', productRoutes);

 app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

 export default app;
