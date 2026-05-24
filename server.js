require("dotenv").config();
const express = require("express");
const nodemailer = require("nodemailer");
const { createClient } = require("@supabase/supabase-js");
const { v4: uuidv4 } = require("uuid");
const path = require("path");
const fs = require("fs");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static("public"));

// ─── Supabase Client ────────────────────────────────────────────────
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// ─── Nodemailer Transporter ─────────────────────────────────────────
const emailPort = parseInt(process.env.EMAIL_PORT) || 587;
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: emailPort,
  secure: emailPort === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── Verify transporter on startup ──────────────────────────────────
transporter.verify((error) => {
  if (error) {
    console.error("❌ Email transporter error:", error.message);
  } else {
    console.log("✅ Email transporter ready");
  }
});

// ─── SendGrid compatibility note ────────────────────────────────────
// If you use SendGrid, set the Railway environment variables as:
// EMAIL_HOST=smtp.sendgrid.net
// EMAIL_PORT=587
// EMAIL_USER=apikey
// EMAIL_PASS=<your SendGrid API key>
// EMAIL_FROM=NKCOMMERCEBOOKS <your-email@gmail.com>


// ════════════════════════════════════════════════════════════════════
// ROUTES
// ════════════════════════════════════════════════════════════════════

// Serve main pages
app.get("/", (req, res) =>
  res.sendFile(path.join(__dirname, "public/index.html"))
);
app.get("/admin", (req, res) =>
  res.sendFile(path.join(__dirname, "public/admin.html"))
);

// ─── POST /api/send-verification ────────────────────────────────────
// User submits email → create token → send verification email
app.post("/api/send-verification", async (req, res) => {
  const { email, name } = req.body;

  if (!email || !name) {
    return res.status(400).json({ success: false, message: "Name and email required" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: "Invalid email address" });
  }

  try {
    const token = uuidv4();
    const expiresAt = new Date(
      Date.now() + (parseInt(process.env.TOKEN_EXPIRY_HOURS) || 24) * 60 * 60 * 1000
    ).toISOString();

    // Save token to Supabase
    const { error: dbError } = await supabase.from("verification_tokens").insert({
      email: email.toLowerCase().trim(),
      name: name.trim(),
      token,
      expires_at: expiresAt,
      verified: false,
      created_at: new Date().toISOString(),
    });

    if (dbError) throw dbError;

    const verifyLink = `${process.env.BASE_URL}/api/verify?token=${token}`;

    // Send email
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "✅ Verify your email – NKCOMMERCEBOOKS",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; background: #f5f5f0; }
            .container { max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
            .header { background: #1a1a2e; padding: 36px 40px; text-align: center; }
            .header h1 { color: #e8c97e; margin: 0; font-size: 22px; letter-spacing: 2px; font-weight: 700; }
            .header p { color: #a0a0b0; margin: 6px 0 0; font-size: 13px; letter-spacing: 1px; }
            .body { padding: 40px; }
            .body h2 { color: #1a1a2e; margin: 0 0 12px; font-size: 20px; }
            .body p { color: #555; line-height: 1.7; font-size: 15px; margin: 0 0 20px; }
            .btn { display: inline-block; background: #e8c97e; color: #1a1a2e; padding: 14px 36px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 15px; letter-spacing: 0.5px; margin: 8px 0 20px; }
            .note { background: #f5f5f0; border-radius: 8px; padding: 16px; font-size: 13px; color: #888; }
            .footer { text-align: center; padding: 24px 40px; border-top: 1px solid #f0f0f0; }
            .footer p { color: #aaa; font-size: 12px; margin: 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>NKCOMMERCEBOOKS</h1>
              <p>Commerce Study Materials</p>
            </div>
            <div class="body">
              <h2>Hello, ${name}! 👋</h2>
              <p>Thank you for your interest in our study materials. Please verify your email address to access the PDF book.</p>
              <center><a href="${verifyLink}" class="btn">✅ Verify & Access PDF</a></center>
              <div class="note">
                <strong>⏰ Link expires in ${process.env.TOKEN_EXPIRY_HOURS || 24} hours.</strong><br>
                If you did not request this, simply ignore this email.
              </div>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} NKCOMMERCEBOOKS. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    res.json({ success: true, message: "Verification email sent! Check your inbox." });
  } catch (err) {
    console.error("Send verification error:", err);
    res.status(500).json({ success: false, message: "Failed to send email. Try again." });
  }
});

// ─── GET /api/verify ─────────────────────────────────────────────────
// User clicks link → validate token → redirect to PDF page
app.get("/api/verify", async (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.redirect("/verified.html?status=invalid");
  }

  try {
    const { data, error } = await supabase
      .from("verification_tokens")
      .select("*")
      .eq("token", token)
      .single();

    if (error || !data) {
      return res.redirect("/verified.html?status=invalid");
    }

    if (new Date(data.expires_at) < new Date()) {
      return res.redirect("/verified.html?status=expired");
    }

    // Mark as verified
    await supabase
      .from("verification_tokens")
      .update({ verified: true, verified_at: new Date().toISOString() })
      .eq("token", token);

    // Redirect to PDF page with token (so download can be tracked)
    res.redirect(`/verified.html?token=${token}&name=${encodeURIComponent(data.name)}`);
  } catch (err) {
    console.error("Verify error:", err);
    res.redirect("/verified.html?status=error");
  }
});

// ─── POST /api/track-download ─────────────────────────────────────────
// Called when user clicks download → log to Supabase
app.post("/api/track-download", async (req, res) => {
  const { token } = req.body;

  if (!token) return res.status(400).json({ success: false });

  try {
    const { data, error } = await supabase
      .from("verification_tokens")
      .select("*")
      .eq("token", token)
      .eq("verified", true)
      .single();

    if (error || !data) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    // Log download
    await supabase.from("download_logs").insert({
      email: data.email,
      name: data.name,
      token,
      downloaded_at: new Date().toISOString(),
      ip: req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown",
    });

    // Update download count on token record
    await supabase
      .from("verification_tokens")
      .update({ download_count: (data.download_count || 0) + 1, last_downloaded_at: new Date().toISOString() })
      .eq("token", token);

    res.json({ success: true });
  } catch (err) {
    console.error("Track download error:", err);
    res.status(500).json({ success: false });
  }
});

// ─── GET /api/download-pdf ────────────────────────────────────────────
// Serve PDF only to verified users
app.get("/api/download-pdf", async (req, res) => {
  const { token } = req.query;

  if (!token) return res.status(403).send("Access denied");

  try {
    const { data, error } = await supabase
      .from("verification_tokens")
      .select("*")
      .eq("token", token)
      .eq("verified", true)
      .single();

    if (error || !data) return res.status(403).send("Access denied");
    if (new Date(data.expires_at) < new Date()) return res.status(403).send("Token expired");

    // ⬇️ Serve the PDF from the public folder
    const pdfPath = path.join(__dirname, "public", "pdfs", "commerce-book.pdf");

    if (!fs.existsSync(pdfPath)) {
      return res.status(404).send("PDF not found. Please contact admin.");
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="NKCommerceBooks-StudyMaterial.pdf"`);
    res.sendFile(pdfPath);
  } catch (err) {
    console.error("Download PDF error:", err);
    res.status(500).send("Server error");
  }
});

// ─── GET /api/admin/stats ─────────────────────────────────────────────
// Admin - get all stats (password protected via query param)
app.get("/api/admin/stats", async (req, res) => {
  const { password } = req.query;

  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  try {
    // All verified users
    const { data: users } = await supabase
      .from("verification_tokens")
      .select("*")
      .order("created_at", { ascending: false });

    // All download logs
    const { data: downloads } = await supabase
      .from("download_logs")
      .select("*")
      .order("downloaded_at", { ascending: false });

    const totalEmails = users?.length || 0;
    const totalVerified = users?.filter((u) => u.verified).length || 0;
    const totalDownloads = downloads?.length || 0;

    res.json({
      success: true,
      stats: {
        totalEmails,
        totalVerified,
        totalDownloads,
        conversionRate: totalEmails ? Math.round((totalVerified / totalEmails) * 100) : 0,
      },
      users: users || [],
      downloads: downloads || [],
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ success: false });
  }
});

// ─── Start Server ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 NKCOMMERCEBOOKS Server running at http://localhost:${PORT}`);
  console.log(`📊 Admin Dashboard: http://localhost:${PORT}/admin`);
  console.log(`🔑 Admin Password: ${process.env.ADMIN_PASSWORD}\n`);
});
