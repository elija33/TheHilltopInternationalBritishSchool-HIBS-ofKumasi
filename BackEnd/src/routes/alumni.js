import { createRosterRouter } from "./rosterFactory.js";

export const alumniRouter = createRosterRouter({
  table: "alumni_profile",
  submissionTable: "alumni_submission",
  fields: [
    { api: "name", db: "name" },
    { api: "completionYear", db: "completion_year" },
    { api: "bio", db: "bio" },
  ],
});
