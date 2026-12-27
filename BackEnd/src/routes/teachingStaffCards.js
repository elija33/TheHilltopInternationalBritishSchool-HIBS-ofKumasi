import { createRosterRouter } from "./rosterFactory.js";

export const teachingStaffCardsRouter = createRosterRouter({
  table: "teaching_staff_card",
  submissionTable: "teaching_staff_submission",
  fields: [
    { api: "name", db: "name" },
    { api: "subject", db: "subject" },
    { api: "category", db: "category" },
    { api: "degree", db: "degree" },
    { api: "badge", db: "badge" },
  ],
});
