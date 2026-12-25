import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({
  classRankingsEnabled: row.class_rankings_enabled,
  arrearsPolicyEnabled: row.arrears_policy_enabled,
  arrearsMessage: row.arrears_message,
});

export const settingsRouter = Router();

// Public — the Parent and Student portals both need to read the current
// arrears/ranking policy without an admin key.
settingsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM school_setting WHERE id = true");
    res.json(toApi(rows[0]));
  }),
);

settingsRouter.put(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { classRankingsEnabled, arrearsPolicyEnabled, arrearsMessage } = req.body;
    const { rows } = await pool.query(
      `UPDATE school_setting
       SET class_rankings_enabled = $1, arrears_policy_enabled = $2, arrears_message = $3, updated_at = now()
       WHERE id = true RETURNING *`,
      [Boolean(classRankingsEnabled), Boolean(arrearsPolicyEnabled), arrearsMessage || null],
    );
    res.json(toApi(rows[0]));
  }),
);
