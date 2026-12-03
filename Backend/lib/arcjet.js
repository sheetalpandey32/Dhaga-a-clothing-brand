import arcjet ,{ detectBot,shield,tokenBucket } from "@arcjet/node";

import dotenv from "dotenv/config";

const aj = arcjet({
  key: process.env.ARCJET_KEY,
  characteristics: ["ip.src"],
  rules:[
    //shield protects your website from comman attacks eg sql injection, xss, etc
    shield({ mode: "LIVE" }),
    detectBot({ 
      mode: "LIVE",
      // block all bots except search engine 
      allow:[
        "CATREGORY:SEARCH_ENGINE"

      ]
     }),
    //RATE LIMITING 
    tokenBucket({
      mode: "LIVE",
      // limit to 10 requests per minute per ip address
      refillRate:5, 
      interval: 10,
      capacity: 10, 

    })
  ]
});