// Read-only publishing status per class+subject, derived from the real
// Teacher->Headmaster grade pipeline (gradeSubmissions.js) instead of the
// old, disconnected subjectPublishing toggle that nothing downstream ever
// read and that reset on every reload.
//
// The school's actual subject/class offering has no backend catalog yet
// (core school data is a later phase) — this roster is kept as a frontend
// constant purely so a subject that has never been submitted still shows
// as "Not yet submitted" instead of disappearing entirely.
import { gradeSubmissions } from "./gradeSubmissions";

const SUBJECT_ROSTER = [
  { class: "JHS 2B", subject: "Mathematics" },
  { class: "JHS 2B", subject: "English Language" },
  { class: "JHS 2B", subject: "Integrated Science" },
  { class: "JHS 2B", subject: "Social Studies" },
  { class: "JHS 2B", subject: "French" },
  { class: "Primary 5", subject: "English Language" },
  { class: "Primary 5", subject: "Integrated Science" },
];

const STATUS_LABEL = {
  APPROVED: "Published",
  PENDING: "Awaiting headmaster approval",
  REJECTED: "Rejected — needs resubmission",
};

export const getPublishingStatusList = () =>
  SUBJECT_ROSTER.map((entry) => {
    const latest = gradeSubmissions
      .filter((s) => s.class === entry.class && s.subject === entry.subject)
      .sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1))[0];
    return {
      id: `${entry.class}-${entry.subject}`,
      class: entry.class,
      subject: entry.subject,
      published: latest?.status === "APPROVED",
      status: latest ? STATUS_LABEL[latest.status] : "Not yet submitted",
    };
  });
