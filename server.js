require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'travel_secret_token_123';

// 1. Webhook Verification for Meta
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token === VERIFY_TOKEN) {
    console.log('Webhook Verified!');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// 2. Incoming Messages & Auto-Reply Router
app.post('/webhook', async (req, res) => {
  const body = req.body;

  if (body.object) {
    if (
      body.entry &&
      body.entry[0].changes &&
      body.entry[0].changes[0].value.messages &&
      body.entry[0].changes[0].value.messages[0]
    ) {
      const from = body.entry[0].changes[0].value.messages[0].from;
      const text = body.entry[0].changes[0].value.messages[0].text?.body?.toLowerCase().trim() || '';

      console.log(`Received: "${text}" from ${from}`);

      // Automated Travel Logic
      if (text === 'hi' || text === 'hello' || text === 'menu') {
        const reply = 
          `👋 Welcome to Renganatha Travels!\n\n` +
          `How can we assist your trip today?\n\n` +
          `1️⃣ Reply *1* or *BUS* for Bus Ticket Booking\n` +
          `2️⃣ Reply *2* or *PACKAGES* for Tour Packages\n` +
          `3️⃣ Reply *3* or *CAB* for Outstation Taxi\n\n` +
          `🌐 Visit our site directly: https://renganathatravels.com`;
        await sendWhatsAppMessage(from, reply);

      } else if (text === '1' || text.includes('bus')) {
        const reply = 
          `🚌 *Bus Booking Services*\n\n` +
          `Select your route and seat here:\n` +
          `👉 https://renganathatravels.com/bus-tickets\n\n` +
          `Or type *MENU* to go back.`;
        await sendWhatsAppMessage(from, reply);

      } else if (text === '2' || text.includes('package')) {
        const reply = 
          `🏝️ *Tour Packages*\n\n` +
          `Check out our latest holiday destinations:\n` +
          `👉 https://renganathatravels.com/packages\n\n` +
          `Or type *MENU* to go back.`;
        await sendWhatsAppMessage(from, reply);

      } else if (text === '3' || text.includes('cab') || text.includes('taxi')) {
        const reply = 
          `🚖 *Outstation Cabs*\n\n` +
          `Book a taxi instantly for your trip:\n` +
          `👉 https://renganathatravels.com/cab-rental\n\n` +
          `Or type *MENU* to go back.`;
        await sendWhatsAppMessage(from, reply);

      } else {
        const reply = 
          `Thanks for reaching out! Type *MENU* to view our travel services and booking links.`;
        await sendWhatsAppMessage(from, reply);
      }
    }
    res.sendStatus(200);
  } else {
    res.sendStatus(404);
  }
});

// Function to send message via Meta Graph API
async function sendWhatsAppMessage(to, text) {
  try {
    await axios({
      method: 'POST',
      url: `https://graph.facebook.com/v20.0/${process.env.PHONE_NUMBER_ID}/messages`,
      headers: {
        Authorization: `Bearer ${process.env.GRAPH_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      data: {
        messaging_product: 'whatsapp',
        to: to,
        text: { body: text },
      },
    });
    console.log(`Auto-reply sent successfully to ${to}`);
  } catch (error) {
    console.error('Error sending message:', error.response ? error.response.data : error.message);
  }
}

app.listen(PORT, () => {
  console.log(`Travel Webhook server running on port ${PORT}`);
});