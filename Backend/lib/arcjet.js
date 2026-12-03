import arcjet, { detectBot, shield, tokenBucket } from "@arcjet/node";
import "dotenv/config";

const aj = arcjet({
  key: process.env.ARCJET_KEY,
  characteristics: ["ip.src"],
  rules: [
    // protects against common attacks like SQL injection, XSS, etc.
    shield({ mode: "LIVE" }),

    // block all bots except search engines
    detectBot({
      mode: "LIVE",
      allow: ["CATEGORY:SEARCH_ENGINE"],
    }),

    // refills 5 tokens every 10 seconds, bucket holds up to 10
    tokenBucket({
      mode: "LIVE",
      refillRate: 5,
      interval: 10,
      capacity: 10,
    }),
  ],
});

export default aj;