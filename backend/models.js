import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  fname: { type: String, default: "" },
  lname: { type: String, default: "" },
  jobProfile: { type: String, default: "" },
  contactnumber: { type: String, default: "" },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: "user", enum: ["user", "admin"] },
  skills: { type: [String], default: [] },
  resumePath: { type: String, default: "" },
  isShortlisted: { type: Boolean, default: false },
  shortlists: [{
    company: { type: String, required: true },
    jobTitle: { type: String, default: "General Position" },
    shortlistedAt: { type: Date, default: Date.now },
    notes: { type: String, default: "" }
  }],
  notifications: [{
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, default: "info" }, // 'shortlist', 'job', 'system'
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }],
  connections: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  recommendations: [{
    title: { type: String, required: true },
    company: { type: String, required: true },
    description: { type: String, default: "" },
    recommendedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

const CompanySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  industry: { type: String, default: "Technology" },
  location: { type: String, default: "Remote / Onsite" },
  description: { type: String, default: "" },
  website: { type: String, default: "" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

const AchievementSchema = new mongoose.Schema({
  type: { type: String, default: "" },
  numberofachievements: { type: String, default: "" },
  filepath: { type: String, default: "" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

const HackathonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  theme: { type: String, default: "" },
  date: { type: String, default: "" },
  description: { type: String, default: "" },
  applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });

export const User = mongoose.model("User", UserSchema);
export const Company = mongoose.model("Company", CompanySchema);
export const Achievement = mongoose.model("Achievement", AchievementSchema);
export const Hackathon = mongoose.model("Hackathon", HackathonSchema);

