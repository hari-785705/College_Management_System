import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate, formatINR } from './formatters';

const COLLEGE_NAME = 'Nexora Institute of Technology & Management';
const COLLEGE_ADDR = 'Knowledge Corridor, HITEC City, Hyderabad, Telangana 500081';

function drawHeader(doc, title, subtitle) {
  doc.setFillColor(11, 27, 59);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text(COLLEGE_NAME, 14, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(186, 230, 253);
  doc.text(title, 14, 22);
  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);
  doc.text(subtitle || COLLEGE_ADDR, 14, 29);
  doc.setTextColor(15, 23, 42);
}

export function downloadPaymentReceiptPdf(payment, studentInfo = null) {
  const doc = new jsPDF();
  const st = studentInfo || payment.student || {};
  drawHeader(doc, 'OFFICIAL FEE PAYMENT RECEIPT', `Receipt #: ${payment.receiptNumber}`);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Student & Transaction Details', 14, 46);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);

  const left = [
    ['Student Name', st.fullName || '—'],
    ['Roll Number', st.rollNumber || '—'],
    ['Student ID', st.studentId || '—'],
    ['Email', st.email || '—'],
  ];
  const right = [
    ['Receipt Number', payment.receiptNumber || '—'],
    ['Transaction ID', payment.transactionId || payment.razorpayPaymentId || '—'],
    ['Payment Date', formatDate(payment.paidAt || payment.createdAt)],
    ['Payment Method', `${payment.paymentMethod || 'Online'} (${payment.gateway || 'razorpay'})`],
  ];

  left.forEach(([k, v], i) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${k}:`, 14, 55 + i * 7);
    doc.setFont('helvetica', 'normal');
    doc.text(String(v), 48, 55 + i * 7);
  });
  right.forEach(([k, v], i) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${k}:`, 110, 55 + i * 7);
    doc.setFont('helvetica', 'normal');
    doc.text(String(v), 146, 55 + i * 7);
  });

  const rows = [
    [
      `Semester ${payment.fee?.semester || '-'} Fee Payment (${payment.fee?.academicYear || '2026-2027'})`,
      payment.status,
      formatINR(payment.amount),
    ],
  ];

  autoTable(doc, {
    startY: 90,
    head: [['Description', 'Status', 'Amount (INR)']],
    body: rows,
    headStyles: { fillColor: [31, 66, 135] },
    theme: 'grid',
  });

  const y = doc.lastAutoTable.finalY + 12;
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, y, 182, 20, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(11, 27, 59);
  doc.text(`Total Paid: ${formatINR(payment.amount)}`, 20, y + 12);
  doc.setFontSize(9);
  doc.setTextColor(5, 150, 105);
  doc.text(payment.verifiedServerSide ? 'Server-Side Verified ✓' : 'Recorded', 142, y + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('This is a computer-generated receipt from Nexora Institute Smart College ERP.', 14, 282);
  doc.save(`${payment.receiptNumber || 'fee-receipt'}.pdf`);
}

export function downloadResultPdf(result) {
  const doc = new jsPDF();
  const st = result.student || {};
  const exam = result.examination || {};
  drawHeader(doc, 'OFFICIAL SEMESTER GRADE CARD / RESULT REPORT', exam.title || 'Examination Result');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Name: `, 14, 46);
  doc.setFont('helvetica', 'normal');
  doc.text(st.fullName || '—', 32, 46);
  doc.setFont('helvetica', 'bold');
  doc.text(`Roll No: `, 120, 46);
  doc.setFont('helvetica', 'normal');
  doc.text(st.rollNumber || '—', 142, 46);
  doc.setFont('helvetica', 'bold');
  doc.text(`Semester: `, 14, 54);
  doc.setFont('helvetica', 'normal');
  doc.text(`Sem ${result.semester} (${result.academicYear})`, 36, 54);
  doc.setFont('helvetica', 'bold');
  doc.text(`Department: `, 120, 54);
  doc.setFont('helvetica', 'normal');
  doc.text(result.department?.name || '—', 146, 54);

  autoTable(doc, {
    startY: 64,
    head: [['Code', 'Subject', 'Internal', 'External', 'Practical', 'Total', 'Max', 'Credits', 'Grade', 'Status']],
    body: (result.marks || []).map((m) => [
      m.subjectCode,
      m.subjectName,
      m.internalMarks,
      m.externalMarks,
      m.practicalMarks,
      m.totalMarks,
      m.maxTotal,
      m.credits,
      m.grade,
      m.status,
    ]),
    headStyles: { fillColor: [109, 40, 217] },
    styles: { fontSize: 8.5 },
  });

  const y = doc.lastAutoTable.finalY + 12;
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, y, 182, 22, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(11, 27, 59);
  doc.text(`Total: ${result.totalObtained} / ${result.totalMax}`, 20, y + 13);
  doc.text(`Percentage: ${result.percentage}%`, 75, y + 13);
  doc.text(`SGPA: ${result.sgpa}`, 124, y + 13);
  doc.setTextColor(result.overallStatus === 'Pass' ? 5 : 190, result.overallStatus === 'Pass' ? 150 : 18, result.overallStatus === 'Pass' ? 105 : 60);
  doc.text(`Result: ${result.overallStatus}`, 158, y + 13);

  doc.save(`Result-${st.rollNumber || 'student'}-Sem${result.semester}.pdf`);
}

function renderSingleIdCard(doc, card, x, y) {
  const st = card.student || {};
  const w = 88;
  const h = 54;

  // Card border & background
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(11, 27, 59);
  doc.setLineWidth(0.5);
  doc.roundedRect(x, y, w, h, 3, 3, 'FD');

  // Header stripe
  doc.setFillColor(11, 27, 59);
  doc.rect(x, y, w, 12, 'F');
  doc.setFillColor(109, 40, 217);
  doc.rect(x, y + 12, w, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.2);
  doc.setFont('helvetica', 'bold');
  doc.text('NEXORA INSTITUTE OF TECHNOLOGY', x + 4, y + 5.5);
  doc.setFontSize(5.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(186, 230, 253);
  doc.text('STUDENT IDENTITY CARD  •  ' + (card.academicYear || '2026-2027'), x + 4, y + 9.5);

  // Avatar placeholder box
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(x + 4, y + 17, 19, 23, 2, 2, 'FD');
  doc.setTextColor(11, 27, 59);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  const initials = (st.fullName || 'ST')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  doc.text(initials, x + 13.5, y + 30.5, { align: 'center' });

  // Student info
  doc.setTextColor(11, 27, 59);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(String(st.fullName || 'Student').slice(0, 22), x + 26, y + 20.5);

  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`Roll No: ${st.rollNumber || '-'}`, x + 26, y + 25.5);
  doc.text(`ID: ${st.studentId || '-'}`, x + 26, y + 29.5);
  doc.text(`Dept: ${st.department?.code || '-'} (Yr ${st.year || '-'} / S${st.semester || '-'})`, x + 26, y + 33.5);
  doc.text(`Blood: ${card.bloodGroup || st.bloodGroup || 'N/A'}`, x + 26, y + 37.5);
  doc.text(`Valid: ${formatDate(card.validUntil)}`, x + 26, y + 41.5);

  // QR Code
  if (card.qrDataUrl) {
    try {
      doc.addImage(card.qrDataUrl, 'PNG', x + w - 21, y + 19, 17, 17);
    } catch {
      // skip invalid data url
    }
  }
  doc.setFontSize(4.6);
  doc.setTextColor(100, 116, 139);
  doc.text('Scan to verify', x + w - 12.5, y + 39, { align: 'center' });

  // Footer
  doc.setFillColor(248, 250, 252);
  doc.rect(x + 0.5, y + h - 7, w - 1, 6.5, 'F');
  doc.setFontSize(5.2);
  doc.setTextColor(71, 85, 105);
  doc.text(`Card #: ${card.cardNumber || '-'}  |  ${COLLEGE_ADDR.slice(0, 44)}`, x + 4, y + h - 2.6);
}

export function downloadIdCardPdf(card) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [100, 66] });
  renderSingleIdCard(doc, card, 6, 6);
  doc.save(`ID-${card.student?.rollNumber || 'student'}.pdf`);
}

export function downloadBulkIdCardsPdf(cards = []) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const positions = [
    [12, 16], [108, 16],
    [12, 78], [108, 78],
    [12, 140], [108, 140],
    [12, 202], [108, 202],
  ];
  cards.forEach((card, idx) => {
    if (idx > 0 && idx % positions.length === 0) doc.addPage();
    const [x, y] = positions[idx % positions.length];
    renderSingleIdCard(doc, card, x, y);
  });
  doc.save(`NITM-Bulk-ID-Cards-${Date.now()}.pdf`);
}
