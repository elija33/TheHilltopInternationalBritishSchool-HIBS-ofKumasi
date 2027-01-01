import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { generalLimiter } from "./rateLimiters.js";
import { uploadsStaticDir } from "./uploads/index.js";
import { applicationsRouter } from "./routes/applications.js";
import { contactMessagesRouter } from "./routes/contactMessages.js";
import { tourRequestsRouter } from "./routes/tourRequests.js";
import { announcementsRouter } from "./routes/announcements.js";
import { carouselSlidesRouter } from "./routes/carouselSlides.js";
import { whyHibsPhotosRouter } from "./routes/whyHibsPhotos.js";
import { settingsRouter } from "./routes/settings.js";
import { staffAccountsRouter } from "./routes/staffAccounts.js";
import { headmastersRouter } from "./routes/headmasters.js";
import { headmasterRequestsRouter } from "./routes/headmasterRequests.js";
import { accountRequestsRouter } from "./routes/accountRequests.js";
import { eventsRouter } from "./routes/events.js";
import { teachersRouter } from "./routes/teachers.js";
import { administrativeStaffRouter } from "./routes/administrativeStaff.js";
import { salaryPaymentsRouter } from "./routes/salaryPayments.js";
import { staffSalaryPaymentsRouter } from "./routes/staffSalaryPayments.js";
import { alumniRouter } from "./routes/alumni.js";
import { boardMembersRouter } from "./routes/boardMembers.js";
import { ptaMembersRouter } from "./routes/ptaMembers.js";
import { teachingStaffCardsRouter } from "./routes/teachingStaffCards.js";
import { boardingChecklistRouter } from "./routes/boardingChecklist.js";
import { tuitionRecordsRouter } from "./routes/tuitionRecords.js";
import { tuitionPaymentsRouter } from "./routes/tuitionPayments.js";
import { parentAnnouncementsRouter } from "./routes/parentAnnouncements.js";
import { studentsRouter } from "./routes/students.js";
import { parentsRouter } from "./routes/parents.js";
import { studentRecordsRouter } from "./routes/studentRecords.js";
import { gradeSubmissionsRouter } from "./routes/gradeSubmissions.js";
import { syllabusSubmissionsRouter } from "./routes/syllabusSubmissions.js";
import { gradeCorrectionsRouter } from "./routes/gradeCorrections.js";
import { attendanceRecordsRouter } from "./routes/attendanceRecords.js";

const allowedOrigins = (process.env.CORS_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);

if (allowedOrigins.length === 0) {
  // Fail closed, not open: an empty/missing CORS_ORIGINS used to fall back
  // to `origin: true` (allow any site to call this API). That's backwards —
  // a misconfigured environment should silently refuse cross-origin
  // requests, not silently allow every one.
  console.warn(
    "CORS_ORIGINS is not set — no cross-origin requests will be allowed. " +
      "Set it to a comma-separated list of allowed frontend origins.",
  );
}

export const app = express();

app.use(
  helmet({
    // This API intentionally serves /uploads (photos, documents) to
    // frontend origins that are never the same as this API's own origin —
    // helmet's default same-origin resource policy would silently block
    // every <img src> pointed at a backend-hosted upload.
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(
  cors({
    origin: allowedOrigins,
  }),
);

// Defense in depth — generous enough not to bother normal portal use, but
// stops naive scripted abuse hitting the API in a tight loop.
app.use(generalLimiter);

// Base64-encoded documents/photos can be several MB once decoded — comfortably
// under this limit even for a handful of attachments on one application.
app.use(express.json({ limit: "25mb" }));
app.use("/uploads", express.static(uploadsStaticDir));

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/applications", applicationsRouter);
app.use("/api/contact-messages", contactMessagesRouter);
app.use("/api/tour-requests", tourRequestsRouter);
app.use("/api/announcements", announcementsRouter);
app.use("/api/carousel-slides", carouselSlidesRouter);
app.use("/api/why-hibs-photos", whyHibsPhotosRouter);
app.use("/api/settings", settingsRouter);
app.use("/api/staff-accounts", staffAccountsRouter);
app.use("/api/headmasters", headmastersRouter);
app.use("/api/headmaster-requests", headmasterRequestsRouter);
app.use("/api/account-requests", accountRequestsRouter);
app.use("/api/events", eventsRouter);
app.use("/api/teachers", teachersRouter);
app.use("/api/administrative-staff", administrativeStaffRouter);
app.use("/api/salary-payments", salaryPaymentsRouter);
app.use("/api/staff-salary-payments", staffSalaryPaymentsRouter);
app.use("/api/alumni", alumniRouter);
app.use("/api/board-members", boardMembersRouter);
app.use("/api/pta-members", ptaMembersRouter);
app.use("/api/teaching-staff-cards", teachingStaffCardsRouter);
app.use("/api/boarding-checklist", boardingChecklistRouter);
app.use("/api/tuition-records", tuitionRecordsRouter);
app.use("/api/tuition-payments", tuitionPaymentsRouter);
app.use("/api/parent-announcements", parentAnnouncementsRouter);
app.use("/api/students", studentsRouter);
app.use("/api/parents", parentsRouter);
app.use("/api/student-records", studentRecordsRouter);
app.use("/api/grade-submissions", gradeSubmissionsRouter);
app.use("/api/syllabus-submissions", syllabusSubmissionsRouter);
app.use("/api/grade-corrections", gradeCorrectionsRouter);
app.use("/api/attendance-records", attendanceRecordsRouter);

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on our end." });
});
