const express = require('express');
const router = express.Router();
const axios = require('axios');

const webhookSubscriptions = new Map();

router.post('/register', (req, res) => {
  try {
    const { url, events, secret } = req.body;

    if (!url || !events || !Array.isArray(events)) {
      return res.status(400).json({ 
        error: 'url and events array are required' 
      });
    }

    const subscriptionId = `webhook_${Date.now()}`;
    webhookSubscriptions.set(subscriptionId, {
      url,
      events,
      secret,
      createdAt: new Date()
    });

    res.json({
      success: true,
      subscriptionId,
      message: 'Webhook registered successfully'
    });

  } catch (error) {
    console.error('Error registering webhook:', error);
    res.status(500).json({ error: 'Failed to register webhook' });
  }
});

router.delete('/:subscriptionId', (req, res) => {
  const { subscriptionId } = req.params;
  
  if (webhookSubscriptions.has(subscriptionId)) {
    webhookSubscriptions.delete(subscriptionId);
    res.json({ success: true, message: 'Webhook unregistered' });
  } else {
    res.status(404).json({ error: 'Webhook subscription not found' });
  }
});

router.get('/', (req, res) => {
  const subscriptions = Array.from(webhookSubscriptions.entries()).map(
    ([id, data]) => ({ id, ...data })
  );
  res.json({ subscriptions, total: subscriptions.length });
});

async function notifyWebhooks(event, data) {
  const notifications = [];
  
  for (const [id, subscription] of webhookSubscriptions.entries()) {
    if (subscription.events.includes(event)) {
      try {
        const payload = {
          event,
          data,
          timestamp: new Date().toISOString()
        };

        await axios.post(subscription.url, payload, {
          headers: {
            'Content-Type': 'application/json',
            'X-Webhook-Secret': subscription.secret || ''
          },
          timeout: 5000
        });

        notifications.push({ id, success: true });
      } catch (error) {
        console.error(`Failed to notify webhook ${id}:`, error.message);
        notifications.push({ id, success: false, error: error.message });
      }
    }
  }

  return notifications;
}

module.exports = router;
module.exports.notifyWebhooks = notifyWebhooks;
