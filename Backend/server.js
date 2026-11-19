 
 const express = require('express');

 const app = express();

 app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
 }));
 app.use(express.json());
 

 module.exports = app;
