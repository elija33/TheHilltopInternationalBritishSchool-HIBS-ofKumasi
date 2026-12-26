import "dotenv/config";
import cors from "cors";
import express from "express";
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

const allowedOrigins = (process.env.CORS_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);

export const app = express();

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
  }),
);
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

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on our end." });
});
