// Emails the school office when a new application/contact message/tour
// request comes in. Uses Resend's HTTP API directly (no SDK) so there's
// one less dependency. If RESEND_API_KEY or OFFICE_EMAIL isn't set yet,
// this logs and returns instead of throwing — a missing email key should
// never block the form submission itself from succeeding.
export const notifyOffice = async (subject, bodyText) => {
  const { RESEND_API_KEY, RESEND_FROM, OFFICE_EMAIL } = process.env;

  if (!RESEND_API_KEY || !OFFICE_EMAIL) {
    console.log(`[notifyOffice] Skipped (no RESEND_API_KEY/OFFICE_EMAIL set): ${subject}`);
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: RESEND_FROM || "HIBS Website <noreply@thehilltopinternationalschool.com>",
        to: OFFICE_EMAIL,
        subject,
        text: bodyText,
      }),
    });
    if (!res.ok) {
      console.error(`[notifyOffice] Resend API returned ${res.status}: ${await res.text()}`);
    }
  } catch (err) {
    console.error("[notifyOffice] Failed to send:", err.message);
  }
};
