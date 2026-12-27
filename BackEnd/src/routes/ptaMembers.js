import { createRosterRouter } from "./rosterFactory.js";

export const ptaMembersRouter = createRosterRouter({
  table: "pta_member",
  submissionTable: "pta_submission",
  fields: [
    { api: "name", db: "name" },
    { api: "role", db: "role" },
    { api: "roleConfirmed", db: "role_confirmed" },
    { api: "chairperson", db: "chairperson" },
    { api: "org", db: "org" },
  ],
});
