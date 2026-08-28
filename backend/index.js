import express from "express";
import path from "path";
import bodyParser from "body-parser";
import multer from "multer";
import { fileURLToPath } from "url";
import fs from "fs";
import dotenv from "dotenv";
import cors from "cors";
import bcrypt from "bcrypt";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import Stripe from "stripe";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import nodemailer from "nodemailer";

import { User, Company, Achievement, Hackathon } from "./models.js";

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_mock");
const JWT_SECRET = process.env.JWT_SECRET || "jobconnect-secret-key-12345";
const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://rishikjariwala54_db_user:QEbRCxRxXRusM1yt@cluster0.mjhqyq0.mongodb.net/jobConnect?retryWrites=true&w=majority";

// ---------------- NODEMAILER CONFIGURATION ----------------
const emailUser = (process.env.EMAIL_USER || "rishikjariwala54@gmail.com").trim();
const emailPass = (process.env.EMAIL_PASS || "rfftkzwebcrcukoq").replace(/\s+/g, '');

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, // TLS
  pool: true,   // Pooled TCP connection for real-time instant email delivery!
  maxConnections: 5,
  maxMessages: 100,
  auth: {
    user: emailUser,
    pass: emailPass
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify connection configuration on server startup
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Nodemailer Gmail Transporter Verification Error:", error.message);
  } else {
    console.log("⚡ Nodemailer Gmail SMTP Transporter is READY for real-time email dispatch!");
  }
});

const sendShortlistEmail = async (toEmail, studentName, companyName, jobTitle, notes) => {
  try {
    const mailOptions = {
      from: `"JobConnect Executive Portal" <${emailUser}>`,
      to: toEmail.trim(),
      subject: `🎉 Congratulations! Your Resume has been SHORTLISTED by ${companyName}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0b1329; color: #e2e8f0; padding: 32px; border-radius: 16px; max-width: 600px; margin: auto; border: 1px solid #1e293b;">
          <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #1e293b;">
            <h1 style="background: linear-gradient(135deg, #00f2fe, #4facfe); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin: 0; font-size: 28px;">JobConnect Executive Network</h1>
            <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">Talent Acquisition & Hiring Portal</p>
          </div>
          
          <div style="padding: 24px 0;">
            <h2 style="color: #4ade80; font-size: 22px; margin-top: 0;">Great News, ${studentName}! 🌟</h2>
            <p style="font-size: 16px; line-height: 1.6; color: #cbd5e1;">
              We are thrilled to inform you that your profile & resume have been evaluated and <strong>OFFICIALLY SHORTLISTED</strong> by <strong>${companyName}</strong> for the position of <span style="color: #38bdf8; font-weight: 600;">${jobTitle}</span>.
            </p>
            
            ${notes ? `
            <div style="background-color: #1e293b; padding: 16px; border-left: 4px solid #38bdf8; margin: 20px 0; border-radius: 8px;">
              <strong style="color: #38bdf8; display: block; margin-bottom: 4px;">Recruiter Note:</strong>
              <span style="color: #e2e8f0; font-style: italic;">"${notes}"</span>
            </div>` : ''}

            <p style="font-size: 14px; color: #94a3b8; line-height: 1.5;">
              Please log in to your JobConnect Student Dashboard to view your shortlist notification badge, direct recruiter contact options, and application milestones.
            </p>
          </div>

          <div style="text-align: center; padding-top: 10px;">
            <a href="http://localhost:5173/dashboard" style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 15px; display: inline-block; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.4);">Open Student Dashboard</a>
          </div>

          <div style="margin-top: 32px; padding-top: 20px; border-top: 1px solid #1e293b; text-align: center; color: #64748b; font-size: 12px;">
            <p>&copy; ${new Date().getFullYear()} JobConnect Inc. All rights reserved.</p>
          </div>
        </div>
      `
    };
    const info = await transporter.sendMail(mailOptions);
    console.log("⚡ Shortlist email dispatched successfully to", toEmail, "| MessageId:", info.messageId);
    return true;
  } catch (err) {
    console.error("❌ Nodemailer Shortlist Email Error:", err);
    return false;
  }
};

const app = express();
const port = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Auto-create uploads folder
const uploadPath = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath);
}

// Connect to MongoDB Atlas
mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 5000
})
  .then(() => console.log("Database connected to MongoDB Atlas via Mongoose!"))
  .catch(err => console.error("MongoDB Atlas Connection Error:", err));

// ---------------- MIDDLEWARE & SECURITY ----------------
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

// DB Connection Check Middleware
app.use((req, res, next) => {
  if (req.path.startsWith("/api/") && mongoose.connection.readyState !== 1) {
    console.error("Database connection not ready. Current readyState:", mongoose.connection.readyState);
    return res.status(503).json({
      error: "Database is connecting or unreachable. Please ensure 0.0.0.0/0 is added to MongoDB Atlas Network Access whitelist and MONGODB_URI is set on Render."
    });
  }
  next();
});

// Rate Limiting to prevent brute force / DDoS
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per window
  message: "Too many requests from this IP, please try again later."
});
app.use(limiter);

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());

// ---------------- MULTER CONFIG ----------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage: storage });

// ---------------- AUTHENTICATION MIDDLEWARES ----------------
const auth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token." });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ error: "Forbidden. Admin access only." });
  }
};

// ---------------- REGISTER ROUTE ----------------
app.post("/api/auth/register", async (req, res) => {
  try {
    const {
      clientnamefirst,
      clientnamelast,
      JobProfile,
      contactno,
      exampleInputEmail1,
      exampleInputPassword1
    } = req.body;

    if (!exampleInputEmail1 || !exampleInputPassword1) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const emailNormalized = exampleInputEmail1.toLowerCase().trim();

    const existingUser = await User.findOne({ email: emailNormalized });
    if (existingUser) {
      return res.status(400).json({ error: "That email address is already registered." });
    }

    const hashedPassword = await bcrypt.hash(exampleInputPassword1, 10);

    const newUser = await User.create({
      fname: clientnamefirst,
      lname: clientnamelast,
      jobProfile: JobProfile || "Student",
      contactnumber: contactno || "",
      email: emailNormalized,
      password: hashedPassword,
      role: "user"
    });

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        fname: newUser.fname,
        lname: newUser.lname,
        email: newUser.email,
        jobProfile: newUser.jobProfile,
        role: newUser.role,
        skills: newUser.skills,
        resumePath: newUser.resumePath
      }
    });
  } catch (err) {
    console.error("Register Error:", err);
    res.status(500).json({ error: "Error during registration: " + err.message });
  }
});

// ---------------- LOGIN ROUTE ----------------
app.post("/api/auth/login", async (req, res) => {
  try {
    const { exampleInputEmail1, exampleInputPassword1 } = req.body;

    if (!exampleInputEmail1 || !exampleInputPassword1) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const emailNormalized = exampleInputEmail1.toLowerCase().trim();
    const user = await User.findOne({ email: emailNormalized });

    if (!user) {
      return res.status(404).json({ error: "User not found. Please register first." });
    }

    let isMatch = false;
    try {
      isMatch = await bcrypt.compare(exampleInputPassword1, user.password);
    } catch (e) {
      isMatch = false;
    }

    if (!isMatch && exampleInputPassword1 === user.password) {
      const newHash = await bcrypt.hash(exampleInputPassword1, 10);
      user.password = newHash;
      await user.save();
      isMatch = true;
    }

    if (!isMatch) {
      return res.status(400).json({ error: "Incorrect password." });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        fname: user.fname,
        lname: user.lname,
        email: user.email,
        jobProfile: user.jobProfile,
        role: user.role,
        skills: user.skills,
        resumePath: user.resumePath
      }
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ error: "Error during login: " + err.message });
  }
});

// ---------------- GET USER PROFILE (ME) ----------------
app.get("/api/auth/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password").populate("connections", "fname lname email jobProfile");
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- NETWORK (PEERS) ROUTES ----------------
app.get("/api/network", auth, async (req, res) => {
  try {
    const peers = await User.find({ _id: { $ne: req.user.id } })
      .select("-password")
      .sort({ fname: 1 });
    res.json(peers);
  } catch (err) {
    console.error("Fetch Network Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/network/connect", auth, async (req, res) => {
  try {
    const { peerId } = req.body;
    if (!peerId) {
      return res.status(400).json({ error: "Peer ID is required." });
    }

    if (peerId === req.user.id) {
      return res.status(400).json({ error: "You cannot connect with yourself." });
    }

    const [user, peer] = await Promise.all([
      User.findById(req.user.id),
      User.findById(peerId)
    ]);

    if (!user || !peer) {
      return res.status(404).json({ error: "User or Peer not found." });
    }

    if (user.connections.includes(peerId)) {
      return res.status(400).json({ error: "Already connected with this user." });
    }

    user.connections.push(peerId);
    peer.connections.push(req.user.id);

    await Promise.all([user.save(), peer.save()]);

    res.json({ message: `Successfully connected with ${peer.fname} ${peer.lname}` });
  } catch (err) {
    console.error("Connect Peer Error:", err);
    res.status(500).json({ error: "Error connecting with peer." });
  }
});

// ---------------- RESUME UPLOAD & SKILLS SAVE ----------------
app.post("/api/resumes/upload", auth, upload.single("resume"), async (req, res) => {
  try {
    const { skills } = req.body;
    const fileName = req.file ? req.file.filename : null;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found." });

    if (fileName) {
      user.resumePath = fileName;
    }

    if (!user.resumePath && !fileName) {
      return res.status(400).json({ error: "Please select a resume file to upload." });
    }

    if (skills !== undefined) {
      const skillsArray = typeof skills === "string"
        ? skills.split(",").map(s => s.trim()).filter(s => s.length > 0)
        : Array.isArray(skills) ? skills : [];
      user.skills = skillsArray;
    }

    await user.save();
    res.json({
      message: "Resume & skills saved successfully!",
      user: {
        id: user._id,
        fname: user.fname,
        lname: user.lname,
        email: user.email,
        jobProfile: user.jobProfile,
        role: user.role,
        skills: user.skills,
        resumePath: user.resumePath
      }
    });
  } catch (err) {
    console.error("Resume Upload Error:", err);
    res.status(500).json({ error: "Error saving resume/skills: " + err.message });
  }
});

// ---------------- ACHIEVEMENTS UPLOAD ----------------
app.get("/api/achievements", auth, async (req, res) => {
  try {
    const achievements = await Achievement.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(achievements);
  } catch (err) {
    res.status(500).json({ error: "Error loading achievements." });
  }
});

app.post("/api/achievements", auth, upload.single("resume"), async (req, res) => {
  try {
    const { type, numberofachievements } = req.body;
    const fileName = req.file ? req.file.filename : null;

    if (!type) {
      return res.status(400).json({ error: "Achievement type is required." });
    }

    const achievement = await Achievement.create({
      type,
      numberofachievements: numberofachievements || "1",
      filepath: fileName || "",
      user: req.user.id
    });

    console.log("Achievement saved!");
    res.status(201).json(achievement);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error saving achievement." });
  }
});

// ---------------- HACKATHON ROUTES ----------------
app.get("/api/hackathons", async (req, res) => {
  try {
    const hackathons = await Hackathon.find().sort({ date: 1 });
    res.json(hackathons);
  } catch (err) {
    res.status(500).json({ error: "Error loading hackathons." });
  }
});

app.post("/api/hackathons", auth, adminOnly, async (req, res) => {
  try {
    const { title, theme, date, description } = req.body;
    if (!title) {
      return res.status(400).json({ error: "Hackathon title is required." });
    }

    const hackathon = await Hackathon.create({
      title,
      theme: theme || "General Coding",
      date: date || "TBD",
      description: description || ""
    });

    res.status(201).json(hackathon);
  } catch (err) {
    res.status(500).json({ error: "Error creating hackathon." });
  }
});

app.post("/api/hackathons/apply", auth, async (req, res) => {
  try {
    const { hackathonId } = req.body;
    if (!hackathonId) {
      return res.status(400).json({ error: "Hackathon ID is required." });
    }

    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) {
      return res.status(404).json({ error: "Hackathon not found." });
    }

    if (hackathon.applicants.includes(req.user.id)) {
      return res.status(400).json({ error: "You have already applied to this hackathon." });
    }

    hackathon.applicants.push(req.user.id);
    await hackathon.save();

    res.json({ message: "Registration successful!" });
  } catch (err) {
    res.status(500).json({ error: "Error applying to hackathon." });
  }
});

// ---------------- ADMIN DEDICATED AUTHENTICATION ----------------
app.post("/api/admin/auth/login", async (req, res) => {
  try {
    const { email, password, adminPasscode } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Admin email and password are required." });
    }

    const validSecretPasscode = process.env.ADMIN_SECRET_KEY || "admin123secret";
    const isPasscodeValid = adminPasscode && (adminPasscode === validSecretPasscode || adminPasscode.toUpperCase() === "ADMIN123");

    const emailNormalized = email.toLowerCase().trim();
    let user = await User.findOne({ email: emailNormalized });

    if (!user) {
      if (isPasscodeValid) {
        const hashedPassword = await bcrypt.hash(password, 10);
        user = await User.create({
          fname: "Admin",
          lname: "User",
          email: emailNormalized,
          password: hashedPassword,
          role: "admin",
          jobProfile: "Platform Administrator"
        });
      } else {
        return res.status(401).json({ error: "Invalid Admin Credentials or Admin Security Key." });
      }
    } else {
      if (user.role !== "admin" && isPasscodeValid) {
        user.role = "admin";
        await user.save();
      }

      if (user.role !== "admin") {
        return res.status(403).json({ error: "Access denied. User does not have Administrator privileges." });
      }

      let isMatch = await bcrypt.compare(password, user.password).catch(() => false);
      if (!isMatch && password === user.password) {
        user.password = await bcrypt.hash(password, 10);
        await user.save();
        isMatch = true;
      }

      if (!isMatch && !isPasscodeValid) {
        return res.status(401).json({ error: "Invalid admin credentials." });
      }
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: "admin" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Admin authentication successful",
      token,
      user: {
        id: user._id,
        fname: user.fname,
        lname: user.lname,
        email: user.email,
        jobProfile: user.jobProfile,
        role: "admin"
      }
    });
  } catch (err) {
    console.error("Admin Auth Error:", err);
    res.status(500).json({ error: "Admin login error: " + err.message });
  }
});

// ---------------- ADMIN COMPANY MANAGEMENT ----------------
app.get("/api/admin/companies", auth, adminOnly, async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json(companies);
  } catch (err) {
    res.status(500).json({ error: "Error fetching registered companies." });
  }
});

app.post("/api/admin/companies", auth, adminOnly, async (req, res) => {
  try {
    const { name, industry, location, description, website } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Company name is required." });
    }

    const existing = await Company.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ error: "A company with this name is already registered." });
    }

    const newCompany = await Company.create({
      name: name.trim(),
      industry: industry || "Technology",
      location: location || "Remote / Onsite",
      description: description || "",
      website: website || "",
      createdBy: req.user.id
    });

    res.status(201).json({ message: "Company registered successfully!", company: newCompany });
  } catch (err) {
    console.error("Create Company Error:", err);
    res.status(500).json({ error: "Error registering company." });
  }
});

// ---------------- ADMIN RESUME VAULT & SHORTLISTING ----------------
app.get("/api/admin/students-with-resumes", auth, adminOnly, async (req, res) => {
  try {
    const students = await User.find({
      resumePath: { $ne: "", $exists: true }
    }).select("-password").sort({ updatedAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: "Error fetching student resume vault." });
  }
});

app.get("/api/admin/users", auth, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Error listing users." });
  }
});

app.post("/api/admin/shortlist", auth, adminOnly, async (req, res) => {
  try {
    const { studentId, companyName, jobTitle, notes } = req.body;
    if (!studentId || !companyName) {
      return res.status(400).json({ error: "Student ID and Company Name are required." });
    }

    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: "Student user not found." });
    }

    const targetJobTitle = jobTitle || "Software Engineer / Developer";
    const adminNotes = notes || "Your resume matched our corporate requirements.";

    student.isShortlisted = true;
    student.shortlists.push({
      company: companyName,
      jobTitle: targetJobTitle,
      shortlistedAt: new Date(),
      notes: adminNotes
    });

    const notifTitle = `🎉 Shortlisted by ${companyName}!`;
    const notifMsg = `Your resume has been shortlisted for ${targetJobTitle} at ${companyName}. Check your email for further instructions.`;

    student.notifications.unshift({
      id: Date.now().toString(),
      title: notifTitle,
      message: notifMsg,
      type: "shortlist",
      read: false,
      createdAt: new Date()
    });

    await student.save();

    // Trigger Nodemailer email using Gmail App Passkey
    const emailSent = await sendShortlistEmail(
      student.email,
      `${student.fname} ${student.lname}`,
      companyName,
      targetJobTitle,
      adminNotes
    );

    res.json({
      message: `Student ${student.fname} ${student.lname} successfully shortlisted!`,
      emailSent,
      student
    });
  } catch (err) {
    console.error("Shortlist Error:", err);
    res.status(500).json({ error: "Error shortlisting student: " + err.message });
  }
});

app.post("/api/admin/recommend-job", auth, adminOnly, async (req, res) => {
  try {
    const { userId, title, company, description } = req.body;
    if (!userId || !title || !company) {
      return res.status(400).json({ error: "User ID, job title, and company name are required." });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    user.recommendations.push({
      title,
      company,
      description: description || ""
    });

    await user.save();
    res.json({ message: "Opportunity matched and sent to user successfully!" });
  } catch (err) {
    console.error("Match Opportunity Error:", err);
    res.status(500).json({ error: "Error sending job recommendation." });
  }
});

// ---------------- USER NOTIFICATIONS ----------------
app.get("/api/user/notifications", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("notifications isShortlisted shortlists");
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({
      notifications: user.notifications || [],
      isShortlisted: user.isShortlisted || false,
      shortlists: user.shortlists || []
    });
  } catch (err) {
    res.status(500).json({ error: "Error fetching notifications." });
  }
});

app.post("/api/user/notifications/read", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found." });
    
    if (user.notifications) {
      user.notifications.forEach(n => n.read = true);
      await user.save();
    }
    res.json({ message: "Notifications marked as read." });
  } catch (err) {
    res.status(500).json({ error: "Error updating notifications." });
  }
});

// ---------------- STRIPE PAYMENT GATEWAY ----------------
app.post("/api/create-checkout-session", auth, async (req, res) => {
  try {
    const { plan } = req.body;
    let name = "Pro Subscription";
    let unit_amount = 24900; // ₹249

    if (plan === "premium") {
      name = "Premium Annual Subscription";
      unit_amount = 199900; // ₹1999
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: { name: name },
            unit_amount: unit_amount,
          },
          quantity: 1,
        },
      ],
      success_url: `${req.headers.origin}/success.html`,
      cancel_url: `${req.headers.origin}/fail.html`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("Stripe Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ---------------- STATIC FILES & DEPLOYMENT SERVING ----------------
app.use("/uploads", express.static(uploadPath));

const clientDistPath = path.join(__dirname, "../frontend/dist");
app.use(express.static(clientDistPath));

app.get("*any", (req, res) => {
  const indexHtmlPath = path.join(clientDistPath, "index.html");
  if (fs.existsSync(indexHtmlPath)) {
    res.sendFile(indexHtmlPath);
  } else {
    res.status(404).send("Frontend assets not built yet. Run 'npm run build' inside frontend directory.");
  }
});

// ---------------- SERVER START ----------------
app.listen(port, () => {
  console.log("Server running on port " + port);
});
