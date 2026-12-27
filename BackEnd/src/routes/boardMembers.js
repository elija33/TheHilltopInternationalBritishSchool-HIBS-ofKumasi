import { createRosterRouter } from "./rosterFactory.js";

export const boardMembersRouter = createRosterRouter({
  table: "board_member",
  submissionTable: "board_submission",
  fields: [
    { api: "name", db: "name" },
    { api: "tier", db: "tier" },
    { api: "roleOrBadge", db: "role_or_badge" },
    { api: "credentials", db: "credentials" },
    { api: "bio", db: "bio" },
  ],
});
