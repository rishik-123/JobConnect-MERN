import React, { useState, useEffect, useContext } from "react";
import { AuthContext, BACKEND_URL } from "../context/AuthContext";
import {
  Building2,
  FileCheck,
  Award,
  Briefcase,
  FileText,
  Search,
  CheckCircle2,
  X,
  Sparkles,
  Send,
  Plus,
  ExternalLink,
  Shield,
  Users,
  Eye,
  Star,
  Check,
  Mail,
  UserCheck
} from "lucide-react";

export default function AdminPanel() {
  const { token, user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("resumes"); // 'resumes', 'companies', 'all_users', 'hackathons'
  
  // Data states
  const [studentsWithResumes, setStudentsWithResumes] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Company creation states
  const [compName, setCompName] = useState("");
  const [compIndustry, setCompIndustry] = useState("Software & Tech");
  const [compLocation, setCompLocation] = useState("Bengaluru / Remote");
  const [compDesc, setCompDesc] = useState("");
  const [compWebsite, setCompWebsite] = useState("");
  const [compSuccess, setCompSuccess] = useState("");
  const [compError, setCompError] = useState("");

  // Resume Viewer Modal states
  const [previewResumeUrl, setPreviewResumeUrl] = useState(null);

  // Shortlist Modal states
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState("");
  const [shortlistJobTitle, setShortlistJobTitle] = useState("");
  const [shortlistNotes, setShortlistNotes] = useState("");
  const [shortlistSuccess, setShortlistSuccess] = useState("");
  const [shortlisting, setShortlisting] = useState(false);

  // Hackathon states
  const [hackTitle, setHackTitle] = useState("");
  const [hackTheme, setHackTheme] = useState("");
  const [hackDate, setHackDate] = useState("");
  const [hackDesc, setHackDesc] = useState("");
  const [hackSuccess, setHackSuccess] = useState(false);

  // Load Data
  const loadData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [resStudents, resCompanies, resUsers] = await Promise.all([
        fetch(`${BACKEND_URL}/api/admin/students-with-resumes`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${BACKEND_URL}/api/admin/companies`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${BACKEND_URL}/api/admin/users`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (resStudents.ok) {
        const data = await resStudents.json();
        setStudentsWithResumes(data);
      }
      if (resCompanies.ok) {
        const data = await resCompanies.json();
        setCompanies(data);
        if (data.length > 0) setSelectedCompany(data[0].name);
      }
      if (resUsers.ok) {
        const data = await resUsers.json();
        setUsers(data);
      }
    } catch (err) {
      console.error("Error loading Admin panel data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") {
      loadData();
    }
  }, [user]);

  // Create Company Handler
  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setCompSuccess("");
    setCompError("");

    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/companies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: compName,
          industry: compIndustry,
          location: compLocation,
          description: compDesc,
          website: compWebsite
        })
      });

      const data = await res.json();
      if (res.ok) {
        setCompSuccess(`Company "${compName}" successfully registered!`);
        setCompName("");
        setCompDesc("");
        setCompWebsite("");
        loadData();
        setTimeout(() => setCompSuccess(""), 3500);
      } else {
        setCompError(data.error || "Failed to register company.");
      }
    } catch (err) {
      setCompError("Server error creating company.");
    }
  };

  // Shortlist Student Handler
  const handleShortlistStudent = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    if (!selectedCompany) {
      alert("Please select or specify a company.");
      return;
    }

    setShortlisting(true);
    setShortlistSuccess("");

    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/shortlist`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          studentId: selectedStudent._id,
          companyName: selectedCompany,
          jobTitle: shortlistJobTitle || "Software Development Engineer",
          notes: shortlistNotes
        })
      });

      const data = await res.json();
      if (res.ok) {
        setShortlistSuccess(`🎉 Student shortlisted! Email notification sent via Gmail to ${selectedStudent.email}`);
        loadData();
        setTimeout(() => {
          setShortlistSuccess("");
          setSelectedStudent(null);
          setShortlistJobTitle("");
          setShortlistNotes("");
        }, 3000);
      } else {
        alert(data.error || "Failed to shortlist student.");
      }
    } catch (err) {
      console.error(err);
      alert("Error sending shortlist request.");
    } finally {
      setShortlisting(false);
    }
  };

  // Create Hackathon Handler
  const handleCreateHackathon = async (e) => {
    e.preventDefault();
    setHackSuccess(false);

    try {
      const res = await fetch(`${BACKEND_URL}/api/hackathons`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: hackTitle,
          theme: hackTheme,
          date: hackDate,
          description: hackDesc
        })
      });

      if (res.ok) {
        setHackSuccess(true);
        setHackTitle("");
        setHackTheme("");
        setHackDate("");
        setHackDesc("");
        setTimeout(() => setHackSuccess(false), 3000);
      } else {
        alert("Failed to create hackathon.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="admin-access-denied">
        <Shield size={48} className="denied-icon" />
        <h2>Executive Access Required</h2>
        <p>You must authenticate via the Admin Command Login portal to view this panel.</p>
        <a href="/admin/login" className="admin-btn-accent" style={{ display: "inline-flex", marginTop: "16px", textDecoration: "none" }}>
          Go to Admin Login
        </a>
      </div>
    );
  }

  // Filter students with uploaded resumes
  const filteredStudents = studentsWithResumes.filter(s => {
    const fullName = `${s.fname || ""} ${s.lname || ""}`.toLowerCase();
    const email = (s.email || "").toLowerCase();
    const skillsStr = (s.skills || []).join(" ").toLowerCase();
    const q = searchQuery.toLowerCase();
    return fullName.includes(q) || email.includes(q) || skillsStr.includes(q);
  });

  const shortlistedCount = studentsWithResumes.filter(s => s.isShortlisted).length;

  return (
    <div className="admin-dashboard-container">
      {/* EXECUTIVE HEADER */}
      <div className="admin-exec-header">
        <div className="exec-title-area">
          <div className="exec-badge">
            <Shield size={16} />
            <span>Executive Command Center</span>
          </div>
          <h1>Talent Recruiter & Company Portal</h1>
          <p>Register corporate entities, evaluate candidate resumes, and dispatch email shortlist notifications</p>
        </div>

        {/* METRICS ROW */}
        <div className="admin-metrics-grid">
          <div className="metric-card gold">
            <div className="metric-icon"><FileCheck size={20} /></div>
            <div className="metric-info">
              <span className="metric-num">{studentsWithResumes.length}</span>
              <span className="metric-label">Resumes Vault</span>
            </div>
          </div>

          <div className="metric-card teal">
            <div className="metric-icon"><Building2 size={20} /></div>
            <div className="metric-info">
              <span className="metric-num">{companies.length}</span>
              <span className="metric-label">Registered Companies</span>
            </div>
          </div>

          <div className="metric-card green">
            <div className="metric-icon"><Star size={20} /></div>
            <div className="metric-info">
              <span className="metric-num">{shortlistedCount}</span>
              <span className="metric-label">Shortlisted Candidates</span>
            </div>
          </div>

          <div className="metric-card purple">
            <div className="metric-icon"><Users size={20} /></div>
            <div className="metric-info">
              <span className="metric-num">{users.length}</span>
              <span className="metric-label">Total Users</span>
            </div>
          </div>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="admin-nav-tabs">
        <button
          className={`admin-tab ${activeTab === "resumes" ? "active" : ""}`}
          onClick={() => setActiveTab("resumes")}
        >
          <FileText size={18} />
          <span>Student Resume Vault ({studentsWithResumes.length})</span>
        </button>

        <button
          className={`admin-tab ${activeTab === "companies" ? "active" : ""}`}
          onClick={() => setActiveTab("companies")}
        >
          <Building2 size={18} />
          <span>Company Registration ({companies.length})</span>
        </button>

        <button
          className={`admin-tab ${activeTab === "all_users" ? "active" : ""}`}
          onClick={() => setActiveTab("all_users")}
        >
          <Users size={18} />
          <span>All Registered Users</span>
        </button>

        <button
          className={`admin-tab ${activeTab === "hackathons" ? "active" : ""}`}
          onClick={() => setActiveTab("hackathons")}
        >
          <Award size={18} />
          <span>Hackathon Publisher</span>
        </button>
      </div>

      {/* TAB 1: RESUME VAULT & SHORTLISTING */}
      {activeTab === "resumes" && (
        <div className="admin-section-content">
          <div className="section-toolbar">
            <div className="search-bar-wrapper">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Search candidates by name, email, or skill keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="vault-summary-pill">
              <Sparkles size={14} />
              <span>Showing {filteredStudents.length} candidates with uploaded resumes</span>
            </div>
          </div>

          {loading ? (
            <p className="admin-loading-text">Loading student resume vault...</p>
          ) : filteredStudents.length === 0 ? (
            <div className="admin-empty-state">
              <FileText size={40} />
              <h3>No resumes matching filter</h3>
              <p>Students who upload their resumes in the Upload Resume tab will automatically appear here.</p>
            </div>
          ) : (
            <div className="resume-cards-grid">
              {filteredStudents.map(student => (
                <div key={student._id} className={`student-resume-card ${student.isShortlisted ? "is-shortlisted" : ""}`}>
                  {student.isShortlisted && (
                    <div className="shortlisted-ribbon">
                      <Star size={13} />
                      <span>Shortlisted Candidate</span>
                    </div>
                  )}

                  <div className="candidate-header">
                    <div className="candidate-avatar">
                      {student.fname ? student.fname[0].toUpperCase() : "S"}
                    </div>
                    <div className="candidate-meta">
                      <h3>{student.fname} {student.lname}</h3>
                      <p className="candidate-email"><Mail size={13} /> {student.email}</p>
                      <span className="candidate-role-tag">{student.jobProfile || "Student Developer"}</span>
                    </div>
                  </div>

                  <div className="candidate-skills-box">
                    <strong>Skills & Technologies:</strong>
                    <div className="skills-tags-row">
                      {student.skills && student.skills.length > 0 ? (
                        student.skills.map((skill, idx) => (
                          <span key={idx} className="skill-tag">{skill}</span>
                        ))
                      ) : (
                        <span className="no-skills">No skills specified</span>
                      )}
                    </div>
                  </div>

                  {student.shortlists && student.shortlists.length > 0 && (
                    <div className="shortlist-history-box">
                      <strong>Shortlisted For:</strong>
                      {student.shortlists.map((sh, i) => (
                        <div key={i} className="shortlist-history-item">
                          <CheckCircle2 size={13} color="#4ade80" />
                          <span><strong>{sh.company}</strong> ({sh.jobTitle})</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="card-actions-row">
                    <button
                      className="btn-preview-resume"
                      onClick={() => setPreviewResumeUrl(`${BACKEND_URL}/uploads/${student.resumePath}`)}
                    >
                      <Eye size={16} />
                      <span>View Resume</span>
                    </button>

                    <button
                      className={`btn-shortlist ${student.isShortlisted ? "shortlisted" : ""}`}
                      onClick={() => setSelectedStudent(student)}
                    >
                      <UserCheck size={16} />
                      <span>{student.isShortlisted ? "Shortlist Again" : "Shortlist & Notify"}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: COMPANY REGISTRATION & MANAGEMENT */}
      {activeTab === "companies" && (
        <div className="admin-section-content">
          <div className="companies-layout">
            <div className="create-company-card">
              <h3><Building2 size={20} /> Register New Company</h3>
              <p className="subtext">Add a company to represent recruiters and assign shortlisted candidates</p>

              {compSuccess && (
                <div className="admin-alert-success">
                  <Check size={16} />
                  <span>{compSuccess}</span>
                </div>
              )}
              {compError && (
                <div className="admin-error-box">
                  <X size={16} />
                  <span>{compError}</span>
                </div>
              )}

              <form onSubmit={handleCreateCompany}>
                <div className="admin-form-group">
                  <label>Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google, Microsoft, TechCorp Solutions"
                    value={compName}
                    onChange={(e) => setCompName(e.target.value)}
                  />
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label>Industry</label>
                    <input
                      type="text"
                      placeholder="e.g. Software, Fintech, AI"
                      value={compIndustry}
                      onChange={(e) => setCompIndustry(e.target.value)}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label>Headquarters Location</label>
                    <input
                      type="text"
                      placeholder="e.g. Bengaluru, Remote"
                      value={compLocation}
                      onChange={(e) => setCompLocation(e.target.value)}
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label>Company Website</label>
                  <input
                    type="text"
                    placeholder="https://example.com"
                    value={compWebsite}
                    onChange={(e) => setCompWebsite(e.target.value)}
                  />
                </div>

                <div className="admin-form-group">
                  <label>Company Bio / Description</label>
                  <textarea
                    rows="3"
                    placeholder="Briefly describe company mission, domain, and active hiring targets..."
                    value={compDesc}
                    onChange={(e) => setCompDesc(e.target.value)}
                  />
                </div>

                <button type="submit" className="admin-btn-accent" style={{ width: "100%" }}>
                  <Plus size={18} />
                  <span>Register Corporate Profile</span>
                </button>
              </form>
            </div>

            <div className="companies-list-wrapper">
              <h3>Registered Companies ({companies.length})</h3>
              <p className="subtext">Corporate entities available for student candidate shortlisting</p>

              {companies.length === 0 ? (
                <p className="no-companies">No companies registered yet. Create one using the form!</p>
              ) : (
                <div className="companies-grid">
                  {companies.map(c => (
                    <div key={c._id} className="company-info-card">
                      <div className="comp-header">
                        <div className="comp-icon"><Building2 size={24} /></div>
                        <div>
                          <h4>{c.name}</h4>
                          <span className="comp-industry">{c.industry} &bull; {c.location}</span>
                        </div>
                      </div>
                      {c.description && <p className="comp-desc">{c.description}</p>}
                      {c.website && (
                        <a href={c.website.startsWith("http") ? c.website : `https://${c.website}`} target="_blank" rel="noreferrer" className="comp-link">
                          <ExternalLink size={13} /> {c.website}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ALL USERS & MATCHING */}
      {activeTab === "all_users" && (
        <div className="admin-section-content">
          <div className="section-toolbar">
            <div className="search-bar-wrapper" style={{ maxWidth: "500px" }}>
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Search registered platform users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="users-table-card">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Skills</th>
                  <th>Resume Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users
                  .filter(u => `${u.fname} ${u.lname} ${u.email}`.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(u => (
                    <tr key={u._id}>
                      <td><strong>{u.fname} {u.lname}</strong></td>
                      <td>{u.email}</td>
                      <td><span className={`role-badge ${u.role}`}>{u.role}</span></td>
                      <td>{(u.skills || []).join(", ") || "—"}</td>
                      <td>
                        {u.resumePath ? (
                          <span className="status-badge uploaded"><CheckCircle2 size={13} /> Uploaded</span>
                        ) : (
                          <span className="status-badge pending">Pending Upload</span>
                        )}
                      </td>
                      <td>
                        {u.resumePath && (
                          <button
                            className="btn-table-action"
                            onClick={() => setSelectedStudent(u)}
                          >
                            Shortlist
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PUBLISH HACKATHON */}
      {activeTab === "hackathons" && (
        <div className="admin-section-content">
          <div className="glass-card" style={{ maxWidth: "700px", margin: "0 auto", padding: "32px" }}>
            <h3>Publish a Global Hackathon Challenge</h3>
            <p className="subtext" style={{ marginBottom: "24px" }}>Broadcast new hackathons and coding competitions to all students</p>

            {hackSuccess && (
              <div className="admin-alert-success" style={{ marginBottom: "20px" }}>
                <Check size={16} />
                <span>Hackathon published successfully!</span>
              </div>
            )}

            <form onSubmit={handleCreateHackathon}>
              <div className="admin-form-group">
                <label>Hackathon Name</label>
                <input
                  type="text"
                  required
                  value={hackTitle}
                  onChange={(e) => setHackTitle(e.target.value)}
                  placeholder="e.g. Smart India Hackathon 2026"
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Theme / Track</label>
                  <input
                    type="text"
                    required
                    value={hackTheme}
                    onChange={(e) => setHackTheme(e.target.value)}
                    placeholder="e.g. Generative AI, Full-Stack Development"
                  />
                </div>

                <div className="admin-form-group">
                  <label>Event Date</label>
                  <input
                    type="text"
                    required
                    value={hackDate}
                    onChange={(e) => setHackDate(e.target.value)}
                    placeholder="e.g. 15 October 2026"
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Description & Challenge Details</label>
                <textarea
                  rows="4"
                  required
                  value={hackDesc}
                  onChange={(e) => setHackDesc(e.target.value)}
                  placeholder="Explain problem statement, prizes, guidelines..."
                />
              </div>

              <button type="submit" className="admin-btn-accent" style={{ width: "100%" }}>
                Publish Challenge
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: RESUME PDF / DOCUMENT PREVIEW MODAL */}
      {previewResumeUrl && (
        <div className="modal-overlay" onClick={() => setPreviewResumeUrl(null)}>
          <div className="modal-content resume-preview-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><FileText size={20} /> Candidate Resume Preview</h3>
              <div className="modal-actions">
                <a
                  href={previewResumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-download-link"
                >
                  Open Original File <ExternalLink size={14} />
                </a>
                <button className="close-modal-btn" onClick={() => setPreviewResumeUrl(null)}>
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="pdf-viewer-frame-container">
              <iframe
                src={previewResumeUrl}
                title="Resume Preview"
                className="resume-iframe"
              />
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: SHORTLIST & EMAIL NOTIFICATION MODAL */}
      {selectedStudent && (
        <div className="modal-overlay" onClick={() => setSelectedStudent(null)}>
          <div className="modal-content shortlist-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Shortlist {selectedStudent.fname} {selectedStudent.lname}</h3>
                <p className="subtext">{selectedStudent.email}</p>
              </div>
              <button className="close-modal-btn" onClick={() => setSelectedStudent(null)}>
                <X size={20} />
              </button>
            </div>

            {shortlistSuccess ? (
              <div className="shortlist-success-banner">
                <CheckCircle2 size={32} color="#4ade80" />
                <h4>Shortlist Dispatch Complete!</h4>
                <p>{shortlistSuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleShortlistStudent}>
                <div className="admin-form-group">
                  <label>Select Corporate Company *</label>
                  {companies.length > 0 ? (
                    <select
                      value={selectedCompany}
                      onChange={(e) => setSelectedCompany(e.target.value)}
                      required
                      className="admin-select"
                    >
                      {companies.map(c => (
                        <option key={c._id} value={c.name}>{c.name} ({c.industry})</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      placeholder="e.g. Google India / TechCorp"
                      value={selectedCompany}
                      onChange={(e) => setSelectedCompany(e.target.value)}
                    />
                  )}
                  <span className="field-hint">Admins can create companies in the "Company Registration" tab.</span>
                </div>

                <div className="admin-form-group">
                  <label>Job Position / Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Full Stack Developer, Data Engineer"
                    value={shortlistJobTitle}
                    onChange={(e) => setShortlistJobTitle(e.target.value)}
                  />
                </div>

                <div className="admin-form-group">
                  <label>Recruiter Note (Sent in Email & Dashboard)</label>
                  <textarea
                    rows="3"
                    placeholder="Write a message to the student regarding next interview steps..."
                    value={shortlistNotes}
                    onChange={(e) => setShortlistNotes(e.target.value)}
                  />
                </div>

                <div className="email-trigger-info-box">
                  <Mail size={16} />
                  <span>Submitting will instantly send an automated official email to <strong>{selectedStudent.email}</strong> via Nodemailer Gmail integration.</span>
                </div>

                <button
                  type="submit"
                  className="admin-btn-accent"
                  disabled={shortlisting}
                  style={{ width: "100%" }}
                >
                  {shortlisting ? (
                    <span>Dispatching Shortlist Email...</span>
                  ) : (
                    <>
                      <Send size={18} />
                      <span>Confirm Shortlist & Send Email</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
