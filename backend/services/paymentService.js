const crypto = require('crypto');

const isLiveRazorpayConfigured = () =>
  Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

const getSigningSecret = () => {
  if (isLiveRazorpayConfigured()) return process.env.RAZORPAY_KEY_SECRET;
  return process.env.PAYMENT_TEST_SECRET || process.env.JWT_SECRET || 'nitm-dev-hmac-secret';
};

const getPaymentConfig = () => ({
  mode: isLiveRazorpayConfigured() ? 'live' : 'test_simulation',
  currency: 'INR',
  keyId: isLiveRazorpayConfigured() ? process.env.RAZORPAY_KEY_ID : 'rzp_test_simulation_mode',
  message: isLiveRazorpayConfigured()
    ? 'Razorpay gateway configured'
    : 'Running in local Test Simulation Mode with server-side HMAC-SHA256 verification. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env for live Razorpay checkout.',
});

async function createRazorpayOrder({ amountINR, receipt, notes = {} }) {
  const amountPaise = Math.round(Number(amountINR) * 100);
  if (isLiveRazorpayConfigured()) {
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
    const resp = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt,
        notes,
      }),
    });
    if (!resp.ok) {
      const errBody = await resp.text();
      throw new Error(`Razorpay order creation failed: ${errBody}`);
    }
    const order = await resp.json();
    return {
      orderId: order.id,
      amountPaise: order.amount,
      currency: order.currency,
      gateway: 'razorpay',
    };
  }

  const orderId = `order_test_${crypto.randomBytes(8).toString('hex')}`;
  return {
    orderId,
    amountPaise,
    currency: 'INR',
    gateway: 'razorpay_test',
  };
}

function generateSignature(orderId, paymentId) {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

function verifySignature({ orderId, paymentId, signature }) {
  if (!orderId || !paymentId || !signature) return false;
  const expected = generateSignature(orderId, paymentId);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signature), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

module.exports = {
  isLiveRazorpayConfigured,
  getPaymentConfig,
  createRazorpayOrder,
  generateSignature,
  verifySignature,
};
