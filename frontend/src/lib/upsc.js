// Edit these lists to change the plan. Check topics against the official UPSC notification.
export const PW_LINK = "https://www.pw.live";

export const SYLLABUS = {
  "GS 1": ["History", "Art and culture", "Geography", "Indian society"],
  "GS 2": ["Polity and Constitution", "Governance", "Social justice (health)", "International relations"],
  "GS 3": ["Economy", "Environment", "Science and technology", "Internal security, disaster management"],
  "GS 4": ["Ethics theory", "Ethics case studies"],
  "Other": ["CSAT", "Essay", "Current affairs", "Optional paper 1", "Optional paper 2"],
};

// Two study profiles. Edit topics, routines and phases here.
export const PROFILES = {
  upsc: {
    label: "UPSC 2029", tag: "UPSC", key: "aurora.upsc", syllabus: SYLLABUS,
    routines: {
      "Full study day": ["2 PW lectures (2 h)", "Notes and 25 MCQs (1.5 h)", "Newspaper (1 h)", "Answer writing (45 min)"],
      "Busy day": ["1 PW lecture (1 h)", "Newspaper (30 min)", "Revision (30 min)"],
    },
    phases: [
      ["2027", "NCERTs, core GS, newspaper habit, choose the optional"],
      ["2028", "Finish GS and optional, answer writing, test series"],
      ["Jan 2029 to Prelims", "Revision, mock tests, CSAT"],
    ],
  },
  mbbs: {
    label: "MBBS 1st year", tag: "MBBS", key: "aurora.mbbs",
    syllabus: {
      "MBBS subjects": ["Anatomy", "Physiology", "Biochemistry"],
      "Light UPSC foundation (optional)": ["NCERT History", "NCERT Geography", "NCERT Polity"],
    },
    routines: {
      "College day": ["Revise today's lectures (1 h)", "Anatomy or Physiology reading (45 min)", "Newspaper (15 min)"],
      "Holiday": ["Weak MBBS topic (2 h)", "Biochemistry revision (1 h)", "NCERT chapter (45 min)"],
      "Exam time": ["MBBS revision only (3 h)", "Past questions (1 h)"],
    },
    phases: [
      ["1st MBBS", "Pass your exams first; keep UPSC light"],
      ["2nd and 3rd MBBS", "Build core GS slowly"],
      ["Final MBBS year", "Serious UPSC preparation, likely for CSE 2030 or 2031"],
    ],
  },
};
