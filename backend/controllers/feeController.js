const crypto = require('crypto');
const Fee = require('../models/Fee');
const Payment = require('../models/Payment');
const Student = require('../models/Student');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const {
  getPaymentConfig,
  createRazorpayOrder,
  generateSignature,
  verifySignature,
  isLiveRazorpayConfigured,
} = require('../services/paymentService');
const { sendNotification } = require('../services/emailService');
const { logAudit } = require('../utils/audit');

const getConfig = asyncHandler(async (req, res) => {
  res.json({ success: true, ...getPaymentConfig() });
});

const listFees = asyncHandler(async (req, res) => {
  const { student, department, semester, status, academicYear } = req.query;
  const filter = {};
  if (req.user.role === 'student') {
    filter.student = req.profile._id;
  } else {
    if (student) filter.student = student;
    if (department) filter.department = department;
  }
  if (semester) filter.semester = Number(semester);
  if (status) filter.status = status;
  if (academicYear) filter.academicYear = academicYear;

  const data = await Fee.find(filter)
    .populate('student', 'fullName rollNumber studentId email year semester section')
    .populate('department', 'name code')
    .sort({ createdAt: -1 });

  const totals = data.reduce(
    (acc, f) => {
      acc.total += f.totalAmount;
      acc.collected += f.paidAmount;
      acc.pending += f.pendingAmount;
      return acc;
    },
    { total: 0, collected: 0, pending: 0 }
  );

  res.json({ success: true, data, totals });
});

const createFee = asyncHandler(async (req, res) => {
  const { student, academicYear, semester, categories, dueDate, notes } = req.body;
  const st = await Student.findById(student);
  if (!st) throw new AppError('Student not found', 404);

  const totalAmount = (categories || []).reduce((sum, c) => sum + Number(c.amount || 0), 0);
  if (totalAmount <= 0) throw new AppError('Total fee amount must be greater than zero.', 400);

  const fee = await Fee.create({
    student: st._id,
    department: st.department,
    academicYear: academicYear || st.academicYear || '2026-2027',
    semester: Number(semester || st.semester),
    categories,
    totalAmount,
    paidAmount: 0,
    pendingAmount: totalAmount,
    dueDate: dueDate || new Date(Date.now() + 30 * 86400000),
    notes: notes || '',
  });

  await logAudit({ req, action: 'FEE_ASSIGNED', resource: 'Fee', resourceId: fee._id, details: `${st.rollNumber} ₹${totalAmount}` });
  const populated = await Fee.findById(fee._id).populate('student', 'fullName rollNumber').populate('department', 'name code');
  res.status(201).json({ success: true, data: populated, message: 'Semester fee assigned successfully.' });
});

const bulkAssignFees = asyncHandler(async (req, res) => {
  const { department, semester, academicYear, categories, dueDate } = req.body;
  const filter = { status: 'Active' };
  if (department) filter.department = department;
  if (semester) filter.semester = Number(semester);

  const students = await Student.find(filter);
  if (students.length === 0) throw new AppError('No matching active students found.', 404);

  const totalAmount = (categories || []).reduce((sum, c) => sum + Number(c.amount || 0), 0);
  let createdCount = 0;
  let skippedCount = 0;

  for (const st of students) {
    const exists = await Fee.findOne({ student: st._id, academicYear, semester: Number(semester) });
    if (exists) {
      skippedCount += 1;
      continue;
    }
    await Fee.create({
      student: st._id,
      department: st.department,
      academicYear,
      semester: Number(semester),
      categories,
      totalAmount,
      paidAmount: 0,
      pendingAmount: totalAmount,
      dueDate: dueDate || new Date(Date.now() + 30 * 86400000),
    });
    createdCount += 1;
  }

  res.status(201).json({
    success: true,
    createdCount,
    skippedCount,
    message: `Assigned fees to ${createdCount} student(s). (${skippedCount} already had records.)`,
  });
});

// Create a Razorpay order (live or test simulation) for a pending fee
const createPaymentOrder = asyncHandler(async (req, res) => {
  const { feeId, amount, paymentMethod = 'UPI' } = req.body;
  const fee = await Fee.findById(feeId).populate('student', 'fullName email rollNumber user');
  if (!fee) throw new AppError('Fee record not found', 404);

  if (req.user.role === 'student' && String(fee.student._id) !== String(req.profile._id)) {
    throw new AppError('You can only pay your own fees.', 403);
  }
  if (fee.pendingAmount <= 0) {
    throw new AppError('This fee has already been paid in full.', 400);
  }

  const payAmount = amount ? Number(amount) : fee.pendingAmount;
  if (payAmount <= 0 || payAmount > fee.pendingAmount) {
    throw new AppError(`Payment amount must be between ₹1 and ₹${fee.pendingAmount}.`, 400);
  }

  const receiptNumber = `RCPT-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const order = await createRazorpayOrder({
    amountINR: payAmount,
    receipt: receiptNumber,
    notes: { studentId: String(fee.student._id), rollNumber: fee.student.rollNumber, feeId: String(fee._id) },
  });

  const payment = await Payment.create({
    receiptNumber,
    fee: fee._id,
    student: fee.student._id,
    amount: payAmount,
    currency: 'INR',
    gateway: order.gateway,
    razorpayOrderId: order.orderId,
    paymentMethod,
    status: 'Pending',
    verifiedServerSide: false,
    recordedBy: req.user._id,
  });

  // In test simulation mode (when real Razorpay keys are absent), return a test signature
  // so the client can exercise the full server-side HMAC-SHA256 verification flow.
  let testPayload = null;
  if (!isLiveRazorpayConfigured()) {
    const simulatedPaymentId = `pay_test_${crypto.randomBytes(8).toString('hex')}`;
    const simulatedSignature = generateSignature(order.orderId, simulatedPaymentId);
    testPayload = {
      razorpay_order_id: order.orderId,
      razorpay_payment_id: simulatedPaymentId,
      razorpay_signature: simulatedSignature,
    };
  }

  res.status(201).json({
    success: true,
    mode: isLiveRazorpayConfigured() ? 'live' : 'test_simulation',
    keyId: getPaymentConfig().keyId,
    order: {
      id: order.orderId,
      amount: order.amountPaise,
      amountINR: payAmount,
      currency: 'INR',
      receipt: receiptNumber,
    },
    paymentId: payment._id,
    student: {
      name: fee.student.fullName,
      email: fee.student.email,
      rollNumber: fee.student.rollNumber,
    },
    ...(testPayload ? { testPayload } : {}),
  });
});

// Verify payment signature strictly on the server before marking Paid
const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentMethod } = req.body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new AppError('Missing payment verification fields.', 400);
  }

  const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
  if (!payment) throw new AppError('Payment order not found.', 404);

  if (req.user.role === 'student' && String(payment.student) !== String(req.profile._id)) {
    throw new AppError('Forbidden payment verification attempt.', 403);
  }
  if (payment.status === 'Paid') {
    return res.json({ success: true, data: payment, message: 'Payment was already verified.' });
  }

  const isValid = verifySignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!isValid) {
    payment.status = 'Failed';
    payment.failureReason = 'HMAC-SHA256 signature verification failed.';
    await payment.save();
    await logAudit({
      req,
      action: 'PAYMENT_VERIFY_FAILED',
      resource: 'Payment',
      resourceId: payment._id,
      status: 'Failed',
    });
    throw new AppError('Payment signature verification failed. Transaction was not credited.', 400);
  }

  payment.razorpayPaymentId = razorpay_payment_id;
  payment.razorpaySignature = razorpay_signature;
  payment.transactionId = razorpay_payment_id;
  payment.paymentMethod = paymentMethod || payment.paymentMethod;
  payment.status = 'Paid';
  payment.verifiedServerSide = true;
  payment.paidAt = new Date();
  await payment.save();

  const fee = await Fee.findById(payment.fee).populate('student', 'fullName email user rollNumber');
  fee.paidAmount = Number(fee.paidAmount || 0) + Number(payment.amount);
  await fee.save();

  const notif = await sendNotification({
    recipientUser: fee.student?.user,
    recipientEmail: fee.student?.email,
    recipientRole: 'student',
    title: `Fee Payment Confirmed — ₹${payment.amount.toLocaleString('en-IN')}`,
    message: `Dear ${fee.student?.fullName}, we have received ₹${payment.amount.toLocaleString('en-IN')} for Semester ${fee.semester} (${fee.academicYear}).\nReceipt: ${payment.receiptNumber}\nTransaction ID: ${payment.transactionId}\nRemaining Balance: ₹${fee.pendingAmount.toLocaleString('en-IN')}`,
    type: 'fee_confirmation',
    channel: 'both',
    link: '/student/fees',
    metadata: { receiptNumber: payment.receiptNumber, amount: payment.amount },
  });

  await logAudit({
    req,
    action: 'PAYMENT_VERIFIED',
    resource: 'Payment',
    resourceId: payment._id,
    details: `${payment.receiptNumber} ₹${payment.amount}`,
  });

  res.json({
    success: true,
    data: payment,
    fee,
    emailStatus: notif.emailStatus,
    message: `Payment of ₹${payment.amount.toLocaleString('en-IN')} verified and recorded successfully.`,
  });
});

// Admin records an offline payment (Cash / DD / Bank Transfer)
const recordOfflinePayment = asyncHandler(async (req, res) => {
  const { feeId, amount, paymentMethod = 'Bank Transfer', transactionId, notes = '' } = req.body;
  const fee = await Fee.findById(feeId).populate('student', 'fullName email user rollNumber');
  if (!fee) throw new AppError('Fee record not found', 404);
  const payAmt = Number(amount);
  if (!payAmt || payAmt <= 0 || payAmt > fee.pendingAmount) {
    throw new AppError(`Enter a valid amount between ₹1 and ₹${fee.pendingAmount}.`, 400);
  }

  const receiptNumber = `OFF-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const txn = transactionId || `OFFTXN-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
  const payment = await Payment.create({
    receiptNumber,
    fee: fee._id,
    student: fee.student._id,
    amount: payAmt,
    currency: 'INR',
    gateway: 'offline',
    razorpayOrderId: `offline_${crypto.randomBytes(8).toString('hex')}`,
    transactionId: txn,
    paymentMethod,
    status: 'Paid',
    verifiedServerSide: true,
    paidAt: new Date(),
    notes,
    recordedBy: req.user._id,
  });

  fee.paidAmount = Number(fee.paidAmount || 0) + payAmt;
  await fee.save();

  await sendNotification({
    recipientUser: fee.student?.user,
    recipientEmail: fee.student?.email,
    recipientRole: 'student',
    title: `Fee Receipt Recorded — ₹${payAmt.toLocaleString('en-IN')}`,
    message: `Payment recorded by Accounts Office. Receipt: ${receiptNumber}, Method: ${paymentMethod}, Pending Balance: ₹${fee.pendingAmount.toLocaleString('en-IN')}`,
    type: 'fee_confirmation',
    channel: 'both',
    link: '/student/fees',
  });

  await logAudit({ req, action: 'OFFLINE_PAYMENT_RECORDED', resource: 'Payment', resourceId: payment._id, details: `${receiptNumber} ₹${payAmt}` });
  res.status(201).json({ success: true, data: payment, fee, message: 'Offline payment recorded.' });
});

const listPayments = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'student') {
    filter.student = req.profile._id;
  } else if (req.query.student) {
    filter.student = req.query.student;
  }
  if (req.query.status) filter.status = req.query.status;

  const data = await Payment.find(filter)
    .populate('student', 'fullName rollNumber studentId email')
    .populate('fee', 'academicYear semester categories totalAmount paidAmount pendingAmount')
    .sort({ createdAt: -1 })
    .limit(200);

  res.json({ success: true, data });
});

const sendFeeReminder = asyncHandler(async (req, res) => {
  const fee = await Fee.findById(req.params.id).populate('student', 'fullName email user rollNumber');
  if (!fee) throw new AppError('Fee record not found', 404);
  if (fee.pendingAmount <= 0) throw new AppError('This fee is already paid in full.', 400);

  const notif = await sendNotification({
    recipientUser: fee.student?.user,
    recipientEmail: fee.student?.email,
    recipientRole: 'student',
    title: `Fee Payment Reminder — Semester ${fee.semester}`,
    message: `Dear ${fee.student?.fullName}, you have a pending fee balance of ₹${fee.pendingAmount.toLocaleString('en-IN')} due on ${new Date(fee.dueDate).toLocaleDateString('en-IN')}. Please pay via the Student Portal.`,
    type: 'fee_reminder',
    channel: 'both',
    link: '/student/fees',
  });

  fee.lastReminderAt = new Date();
  await fee.save();

  res.json({
    success: true,
    emailStatus: notif.emailStatus,
    message:
      notif.emailStatus === 'sent'
        ? 'Fee reminder sent by email and in-app notification.'
        : 'In-app fee reminder created (SMTP not configured for live email).',
  });
});

const refundPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw new AppError('Payment not found', 404);
  if (payment.status !== 'Paid') throw new AppError('Only Paid transactions can be refunded.', 400);

  payment.status = 'Refunded';
  payment.refundedAt = new Date();
  payment.refundReason = req.body.reason || 'Admin initiated refund';
  await payment.save();

  const fee = await Fee.findById(payment.fee);
  if (fee) {
    fee.paidAmount = Math.max(0, fee.paidAmount - payment.amount);
    await fee.save();
  }

  await logAudit({ req, action: 'PAYMENT_REFUNDED', resource: 'Payment', resourceId: payment._id, details: `${payment.receiptNumber}` });
  res.json({ success: true, data: payment, message: 'Payment marked as refunded and fee balance updated.' });
});

module.exports = {
  getConfig,
  listFees,
  createFee,
  bulkAssignFees,
  createPaymentOrder,
  verifyPayment,
  recordOfflinePayment,
  listPayments,
  sendFeeReminder,
  refundPayment,
};
