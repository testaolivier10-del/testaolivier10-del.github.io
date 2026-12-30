/* The Sociology dashboard (docs/dashboard.md): the five-question dashboard of assets/course/dash.js,
   built by assets/course/dash-ap.js from SgyCore (the answer records in sociology_progress_v1), the site's shared XP
   and streak (HubProgress), the flashcard schedule (sociology_flashcards_v1) and the free-response self-scores and exam
   history in sociology_prefs_v1. Nothing is stored here.

   Free: what to do next, weekly accuracy with every exam on the same line, coverage of the exam by unit weight, units
   and science practices by what they cost, level and mastery, and in the drawers the panels this page always had (weakest
   topics, mastery by unit and topic, by science practice, exam history, free-response self-scores, the exam-date card and the
   cram kit). Premium (SgyCore.allowed('analytics')): mastery by skill and tool accuracy.

   Exam date: assets/exam-date.js counts down to the course's default exam day until the student sets their own
   (sociology_exam_date); the cram kit (cram.html) counts back from the same date. Every bar carries its number as text. */
document.addEventListener('DOMContentLoaded', function(){
  var app = document.getElementById('app');
  var M = window.LevlDashMastery, A = window.SgyCore, CU = window.SgyCurriculum;
  if(!app || !M || !A || !CU) return;
  var FRQ_TYPES = { problem: 'Written problem' };
  function draw(){
    M.ap({ key: 'sociology', cls: 'sgy', name: 'Sociology', A: A, CU: CU, base: window.SgyBase || '', root: app, tools: window.SgyToolList || [],
      band: false, practiceWord: 'skill', practiceLabel: 'Skills', unitWord: 'chapter', frqLabel: 'Written problems', frqTypes: FRQ_TYPES,
      skillHint: 'Every question is tagged with the skill it uses most.' });
  }
  draw();
  window.addEventListener('storage', function(e){ if(!e.key || /^sociology_|^hub/.test(e.key)) draw(); });
  document.addEventListener('sociology:progress', draw);
});
