const asyncHandler = require('../middleware/asyncHandler');

// Contact / admission enquiries. Replace the console log with an email service if you need delivery.
exports.sendMessage = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  console.log('[contact enquiry]', { name, email, phone, subject, message: message.slice(0, 200) });
  res.json({ success: true, message: 'Thank you! Your message has been received. We will get back to you soon.' });
});
