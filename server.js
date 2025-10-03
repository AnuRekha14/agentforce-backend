// server.js (demo) - DO NOT USE THIS IN PRODUCTION AS-IS
const express = require('express');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// load RSA private key (generate below)
const PRIVATE_KEY = fs.readFileSync('./public.pem', 'utf8');

// CONFIG - edit these to match your setup
const ISSUER = "https://login.salesforce.com";  // <-- must match Keyset issuer in Salesforce
const SF_AUDIENCE = "https://login.salesforce.com";   // or your custom value used by your org's setup
const JWT_EXPIRES_SECONDS = 60 * 60; // 1 hour
const KEY_ID = "WebAppKey1"; // kid header (must match the JWK's kid you upload to Salesforce)

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  // dummy auth for demo
  if (password !== 'demo') return res.status(401).json({ message: 'invalid credentials (demo)' });

  const sessionId = uuidv4();
  const agent = { id: 'AGENT_123', name: 'Demo Agent' };

  const now = Math.floor(Date.now() / 1000);
  const payload = {
    // standard claims
    iss: ISSUER,
    sub: email,
    aud: SF_AUDIENCE,
    exp: now + JWT_EXPIRES_SECONDS,
    iat: now,
    // custom claims used by your own flows
    sessionId,
    agent
  };

  // include kid header
  const token = jwt.sign(payload, PRIVATE_KEY, { algorithm: 'RS256', header: { kid: KEY_ID } });

  return res.json({ identityJwt: token, sessionId, agent });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('Auth demo backend listening on', port));
