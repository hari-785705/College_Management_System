function calculateGrade(percentage) {
  if (percentage >= 90) return { grade: 'O', gradePoint: 10 };
  if (percentage >= 80) return { grade: 'A+', gradePoint: 9 };
  if (percentage >= 70) return { grade: 'A', gradePoint: 8 };
  if (percentage >= 60) return { grade: 'B+', gradePoint: 7 };
  if (percentage >= 50) return { grade: 'B', gradePoint: 6 };
  if (percentage >= 40) return { grade: 'C', gradePoint: 5 };
  return { grade: 'F', gradePoint: 0 };
}

function computeResultSummary(marksList = []) {
  let totalObtained = 0;
  let totalMax = 0;
  let totalCredits = 0;
  let weightedPoints = 0;
  let anyFail = false;

  const computedMarks = marksList.map((m) => {
    const internalMarks = Number(m.internalMarks || 0);
    const externalMarks = Number(m.externalMarks || 0);
    const practicalMarks = Number(m.practicalMarks || 0);
    const maxTotal = Number(m.maxTotal || 100);
    const passMarks = Number(m.passMarks !== undefined ? m.passMarks : Math.round(maxTotal * 0.4));
    const credits = Number(m.credits || 3);
    const totalMarks = internalMarks + externalMarks + practicalMarks;
    const pct = maxTotal > 0 ? (totalMarks / maxTotal) * 100 : 0;
    const passed = totalMarks >= passMarks;
    const { grade, gradePoint } = passed ? calculateGrade(pct) : { grade: 'F', gradePoint: 0 };

    if (!passed) anyFail = true;
    totalObtained += totalMarks;
    totalMax += maxTotal;
    totalCredits += credits;
    weightedPoints += gradePoint * credits;

    return {
      subjectCode: String(m.subjectCode || '').toUpperCase(),
      subjectName: m.subjectName || '',
      internalMarks,
      externalMarks,
      practicalMarks,
      totalMarks,
      maxTotal,
      passMarks,
      credits,
      grade,
      gradePoint,
      status: passed ? 'Pass' : 'Fail',
    };
  });

  const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;
  const sgpa = totalCredits > 0 ? Number((weightedPoints / totalCredits).toFixed(2)) : 0;
  const overallStatus = computedMarks.length > 0 && !anyFail ? 'Pass' : 'Fail';

  return {
    marks: computedMarks,
    totalObtained,
    totalMax,
    percentage,
    sgpa,
    overallStatus,
  };
}

module.exports = { calculateGrade, computeResultSummary };
