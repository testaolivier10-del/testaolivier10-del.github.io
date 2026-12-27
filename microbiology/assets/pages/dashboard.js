/* The Microbiology dashboard (docs/dashboard.md): the five-question dashboard of assets/course/dash.js,
   built by assets/course/dash-ap.js from MbiCore (the answer records in microbiology_progress_v1), the site's shared XP
   and streak (HubProgress), the flashcard schedule (microbiology_flashcards_v1) and the free-response self-scores and exam
   history in microbiology_prefs_v1. Nothing is stored here.

   Free: what to do next, weekly accuracy with every exam on the same line, coverage of the exam by unit weight, units
   and science practices by what they cost, level and mastery, and in the drawers the panels this page always had (weakest
   topics, mastery by unit and topic, by science practice, exam history, free-response self-scores, the exam-date card and the
   cram kit). Premium (MbiCore.allowed('analytics')): mastery by skill and tool accuracy.

   Exam date: assets/exam-date.js counts down to the course's default exam day until the student sets their own
   (microbiology_exam_date); the cram kit (cram.html) counts back from the same date. Every bar carries its number as text. */
document.addEventListener('DOMContentLoaded', function(){
  var app = document.getElementById('app');
  var M = window.LevlDashMastery, A = window.MbiCore, CU = window.MbiCurriculum;
  if(!app || !M || !A || !CU) return;
  var FRQ_TYPES = { problem: 'Written problem' };
  function draw(){
    M.ap({ key: 'microbiology', cls: 'mbi', name: 'Microbiology', A: A, CU: CU, base: window.MbiBase || '', root: app, tools: window.MbiToolList || [],
      band: false, practiceWord: 'skill', practiceLabel: 'Skills', unitWord: 'chapter', frqLabel: 'Written problems', frqTypes: FRQ_TYPES,
      skillHint: 'Every question is tagged with the skill it uses most.' });
  }
  draw();
  window.addEventListener('storage', function(e){ if(!e.key || /^microbiology_|^hub/.test(e.key)) draw(); });
  document.addEventListener('microbiology:progress', draw);
});
