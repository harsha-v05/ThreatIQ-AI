import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import { motion } from "framer-motion";
import VerifyEmail from "./pages/VerifyEmail";
import { useAuth } from "./context/AuthContext";
import { useNavigate } from "react-router-dom";
import Profile from "./pages/Profile";
import {
  collection,
  onSnapshot,
  addDoc,
  serverTimestamp,
  getDocs,
  writeBatch
} from "firebase/firestore";
import { db } from "./firebase";

import {
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  ScanSearch,
  Globe2,
  LockKeyhole,
  Activity,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  
  Menu,
  X,
  ScanLine,
} from "lucide-react";

import "./App.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/api/predict`;

const examples = [
  {
    language: "English",
    message:
      "Your bank account will be blocked today. Update your KYC immediately using this link.",
  },
  {
    language: "Kannada",
    message:
      "ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಯನ್ನು ತಕ್ಷಣವೇ ನವೀಕರಿಸಿ. ಇಲ್ಲದಿದ್ದರೆ ಖಾತೆ ನಿರ್ಬಂಧಿಸಲಾಗುತ್ತದೆ.",
  },
  {
    language: "Tamil",
    message:
      "உங்கள் வங்கி கணக்கு முடக்கப்படும். உடனடியாக உங்கள் KYC விவரங்களை புதுப்பிக்கவும்.",
  },
];

function Dashboard() {
  const { user, logout } = useAuth();
const navigate = useNavigate();
const clearScanHistory = async () => {
  try {
    const scansRef = collection(db, "users", user.uid, "scans");
    const snapshot = await getDocs(scansRef);

    const batch = writeBatch(db);

    snapshot.docs.forEach((scan) => {
      batch.delete(scan.ref);
    });

    await batch.commit();

  } catch (error) {
    console.error("Failed to clear scan history:", error);
    setError("Unable to clear scan history. Please try again.");
  }
};
const handleLogout = async () => {
  try {
    await logout();
    navigate("/login");
  } catch (error) {
    console.error("Logout failed:", error);
  }
};
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // Scan History
  const [history, setHistory] = useState([]);
const [historyLoading, setHistoryLoading] = useState(true);
useEffect(() => {
  if (!user?.uid) {
    setHistory([]);
    setHistoryLoading(false);
    return;
  }

  const scansRef = collection(db, "users", user.uid, "scans");

  const unsubscribe = onSnapshot(
    scansRef,
    (snapshot) => {
      const scanData = snapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      }));

      setHistory(scanData);
      setHistoryLoading(false);
    },
    (error) => {
      console.error("Error loading scan history:", error);
      setHistoryLoading(false);
    }
  );

  return unsubscribe;
}, [user?.uid]);

  const [historySearch, setHistorySearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState("ALL");

  // Security Analytics
  const totalScans = history.length;

  const fraudScans = history.filter(
    (item) => item.prediction === "FRAUD"
  ).length;

  const legitimateScans = history.filter(
    (item) => item.prediction === "LEGITIMATE"
  ).length;

  const fraudPercentage =
    totalScans > 0
      ? Math.round((fraudScans / totalScans) * 100)
      : 0;

  const legitimatePercentage =
    totalScans > 0
      ? Math.round((legitimateScans / totalScans) * 100)
      : 0;



  const analyseMessage = async () => {
  if (!message.trim()) {
    setError("Please enter a message to analyse.");
    return;
  }

  setLoading(true);
  setError("");
  setResult(null);

  try {
    // STEP 1: Get prediction from FastAPI
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: message.trim(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Analysis failed.");
    }

    // STEP 2: Display prediction
    setResult(data);

    // STEP 3: Prepare scan record
    const scanRecord = {
      message: message.trim(),
      prediction: data.prediction,
      confidence: data.confidence,
      class_probabilities: data.class_probabilities,
      timestamp: new Date().toLocaleString(),
    };

    // STEP 4: Save scan to Firestore separately
    try {
      await addDoc(
        collection(db, "users", user.uid, "scans"),
        {
          message: scanRecord.message,
          prediction: scanRecord.prediction,
          confidence: scanRecord.confidence,
          class_probabilities: scanRecord.class_probabilities,
          timestamp: scanRecord.timestamp,
          createdAt: serverTimestamp(),
        }
      );
    } catch (firestoreError) {
      console.error("Firestore saving failed:", firestoreError);

      setError(
        "Analysis completed, but we couldn't save this scan to your history."
      );
    }

  } catch (err) {
    console.error("AI analysis failed:", err);

    setError(
      err.message || "Unable to connect to the AI engine. Please try again."
    );

  } finally {
    setLoading(false);
  }
};

  const loadExample = (example) => {
    setMessage(example.message);
    setResult(null);
    setError("");
    document.getElementById("scanner")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const isFraud = result?.prediction === "FRAUD";
  // Multilingual Explainable Fraud Detection
const getRiskIndicators = (text) => {
  const indicators = [];
  const normalizedText = text.toLowerCase();

  const patterns = [
    {
      title: "Urgency Detected",
      description:
        "The message uses language that may pressure the recipient to act quickly.",
      keywords: [
        // English
        "immediately", "urgent", "now", "today", "hurry", "expires",
        "within",

        // Kannada
        "ತಕ್ಷಣವೇ", "ತಕ್ಷಣ", "ಈಗಲೇ", "ತುರ್ತು",

        // Tamil
        "உடனடியாக", "இப்போதே", "அவசரம்"
      ],
    },
    {
      title: "Sensitive Information Reference",
      description:
        "The message mentions sensitive information or authentication details. Never share OTPs, PINs or passwords with anyone.",
      keywords: [
        // English
        "otp", "password", "pin", "cvv", "kyc",
        "bank details", "card details",

        // Kannada
        "ಓಟಿಪಿ", "ಒಟಿಪಿ", "ಪಿನ್", "ಪಾಸ್ವರ್ಡ್",
        "ಕೆವೈಸಿ", "kyc",

        // Tamil
        "ஓடிபி", "ஒடிபி", "கடவுச்சொல்",
        "பின்", "கேஒய்சி", "kyc"
      ],
    },
    {
      title: "External Link Detected",
      description:
        "The message contains a web link. Verify its destination before opening it.",
      keywords: [
        "https://",
        "http://",
        "www."
      ],
    },
    {
      title: "Account Threat",
      description:
        "The message mentions possible account blocking, suspension or restriction.",
      keywords: [
        // English
        "blocked", "block", "suspended", "suspension",
        "restricted", "deactivated",

        // Kannada
        "ನಿರ್ಬಂಧಿಸಲಾಗುತ್ತದೆ", "ನಿರ್ಬಂಧ",
        "ಖಾತೆ ಸ್ಥಗಿತ", "ಖಾತೆ ಬ್ಲಾಕ್",

        // Tamil
        "முடக்கப்படும்", "தடுக்கப்படும்",
        "நிறுத்தப்படும்", "கணக்கு முடக்கம்"
      ],
    },
  ];

  patterns.forEach((pattern) => {
    const matched = pattern.keywords.some((keyword) =>
      normalizedText.includes(keyword.toLowerCase())
    );

    if (matched) {
      indicators.push({
        title: pattern.title,
        description: pattern.description,
      });
    }
  });

  return indicators;
};

const riskIndicators = result
  ? getRiskIndicators(result.message)
  : [];

  return (
    <div className="app-shell">

      {/* Navigation */}

      <nav className="navbar">
        <a href="#home" className="brand">
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>

          <span>
            Threat<span className="brand-highlight">IQ</span>
            <small>AI INTELLIGENCE</small>
          </span>
        </a>

        <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#scanner" onClick={() => setMenuOpen(false)}>Message Scanner</a>
          <a href="#technology" onClick={() => setMenuOpen(false)}>Technology</a>
          <a href="#languages" onClick={() => setMenuOpen(false)}>Languages</a>
          <a href="/profile" onClick={() => setMenuOpen(false)}>
  My Profile
</a>
        </div>

        <a href="#scanner" className="nav-cta">
          Try AI Scanner <ArrowRight size={16} />
        </a>
        <button
  className="nav-cta"
  onClick={handleLogout}
  type="button"
>
  Logout
</button>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {/* Hero Section */}

      <main id="home">

        <section className="hero-section">

          <div className="hero-grid"></div>

          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >

            <div className="hero-badge">
              <span className="live-dot"></span>
              AI-POWERED MESSAGE INTELLIGENCE
            </div>

            <h1>
              Don't Trust Every
              <br />
              Message.
              <br />
              <span className="gradient-text">Verify With AI.</span>
            </h1>

            <p className="hero-description">
              One suspicious message can put your digital security at risk.
              ThreatIQ AI uses multilingual intelligence to analyse messages
              and identify potential fraud in seconds.
            </p>

            <div className="hero-actions">
              <a href="#scanner" className="primary-button">
                Analyse a Message <ArrowRight size={18} />
              </a>

              <a href="#technology" className="secondary-button">
                Explore Technology
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-icon">
                <LockKeyhole size={17} />
              </div>

              <span>
                AI-powered analysis <b>·</b> Multilingual detection
                <b> · </b> Privacy-conscious design
              </span>
            </div>

          </motion.div>

          {/* Floating Intelligence Card */}

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.9, x: 30 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1 }}
          >

            <div className="visual-glow"></div>

            <div className="intelligence-card">

              <div className="visual-top">
                <div className="visual-label">
                  <ScanLine size={16} />
                  THREAT INTELLIGENCE
                </div>

                <span className="status-pill">
                  <span className="live-dot"></span>
                  ACTIVE
                </span>
              </div>

              <div className="visual-shield">
                <div className="shield-ring">
                  <ShieldCheck size={48} strokeWidth={1.3} />
                </div>
              </div>

              <h3>Intelligent Protection</h3>

              <p>
                Analysing multilingual communication through AI.
              </p>

              <div className="visual-divider"></div>

              <div className="visual-metrics">

                <div>
                  <span className="metric-icon purple">
                    <Activity size={17} />
                  </span>
                  <div>
                    <strong>AI Engine</strong>
                    <small>XLM-RoBERTa</small>
                  </div>
                </div>

                <div>
                  <span className="metric-icon cyan">
                    <Globe2 size={17} />
                  </span>
                  <div>
                    <strong>Languages</strong>
                    <small>Multilingual</small>
                  </div>
                </div>

              </div>

              <div className="visual-footer">
                <Sparkles size={15} />
                Intelligent message analysis
              </div>

            </div>

          </motion.div>

        </section>

        {/* Scanner Section */}

        <section className="scanner-section" id="scanner">

          <div className="section-heading">
            <div className="section-eyebrow">
              <ScanSearch size={16} />
              INTELLIGENT MESSAGE ANALYSIS
            </div>

            <h2>
              Every Message Has a Story.
              <span className="gradient-text"> Discover the Risk.</span>
            </h2>

            <p>
              Paste a suspicious message below and let our AI model
              analyse its content.
            </p>
          </div>

          <motion.div
            className="scanner-card"
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >

            <div className="scanner-card-header">

              <div className="scanner-title">
                <div className="scanner-icon">
                  <ScanSearch size={21} />
                </div>

                <div>
                  <h3>Message Scanner</h3>
                  <span>AI-powered multilingual classification</span>
                </div>
              </div>

              <div className="engine-status">
                <span className="live-dot"></span>
                AI ENGINE
              </div>

            </div>

            <div className="input-area">

              <div className="input-label">
                <label htmlFor="message-input">
                  MESSAGE CONTENT
                </label>

                <span>{message.length}/5000</span>
              </div>

              <textarea
                id="message-input"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setResult(null);
                  setError("");
                }}
                maxLength={5000}
                placeholder="Paste your suspicious message here...&#10;&#10;Example: Your bank account will be blocked. Update your KYC immediately."
              />

              <div className="input-bottom">
                <span>
                  <LockKeyhole size={14} />
                  Analyse message text only
                </span>

                <button
                  className="clear-button"
                  onClick={() => {
                    setMessage("");
                    setResult(null);
                    setError("");
                  }}
                >
                  Clear
                </button>
              </div>

            </div>

            <button
              className="analyse-button"
              onClick={analyseMessage}
              disabled={loading || !message.trim()}
            >
              {loading ? (
                <>
                  <span className="button-spinner"></span>
                  Analysing Message...
                </>
              ) : (
                <>
                  <ScanSearch size={19} />
                  Analyse Message
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            {error && (
              <div className="error-box">
                <AlertTriangle size={19} />
                {error}
              </div>
            )}

            {/* Prediction Result */}

{result && (
  <motion.div
    className={`result-panel ${isFraud ? "fraud-result" : "safe-result"}`}
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div className="result-heading">
      <div className="result-symbol">
        {isFraud ? (
          <ShieldAlert size={28} />
        ) : (
          <ShieldCheck size={28} />
        )}
      </div>

      <div>
        <span className="result-overline">
          THREATIQ AI · SCAN COMPLETE
        </span>

        <h3>
          {isFraud ? "Potential Fraud Detected" : "Classified as Legitimate"}
        </h3>

        <span className="risk-label">
          {Number(result.class_probabilities.FRAUD) >= 80
            ? "HIGH RISK INDICATOR"
            : Number(result.class_probabilities.FRAUD) >= 50
            ? "MEDIUM RISK INDICATOR"
            : "LOW RISK INDICATOR"}
        </span>
      </div>
    </div>

    <div className="confidence-section">
      <div className="confidence-heading">
        <span>Model confidence score</span>
        <strong>{result.confidence}%</strong>
      </div>

      <div className="confidence-track">
        <motion.div
          className="confidence-fill"
          initial={{ width: 0 }}
          animate={{ width: `${result.confidence}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
    </div>

    <div className="probability-grid">
      <div>
        <span>LEGITIMATE</span>
        <strong>{result.class_probabilities.LEGITIMATE}%</strong>
      </div>

      <div>
        <span>FRAUD</span>
        <strong>{result.class_probabilities.FRAUD}%</strong>
      </div>
    </div>
    {/* Explainable Fraud Detection */}

<div className="explanation-panel">

  <div className="explanation-heading">
    <ShieldAlert size={19} />
    <strong>Potential Warning Indicators</strong>
  </div>

  {riskIndicators.length > 0 ? (
    <div className="indicator-list">

      {riskIndicators.map((indicator, index) => (
        <div className="indicator-item" key={index}>

          <div className="indicator-icon">
            <AlertTriangle size={17} />
          </div>

          <div>
            <strong>{indicator.title}</strong>
            <p>{indicator.description}</p>
          </div>

        </div>
      ))}

    </div>
  ) : (
    <p className="no-indicators">
      No predefined warning patterns were identified in this message.
      This does not guarantee that the message is safe.
    </p>
  )}

  <span className="explanation-note">
    Pattern-based analysis · Not an independent fraud verdict
  </span>

</div>

    <div className="safety-recommendation">
      <div className="recommendation-heading">
        <AlertTriangle size={18} />
        <strong>Security Recommendation</strong>
      </div>

      <p>
        {isFraud
          ? "Avoid clicking links, sharing OTPs, passwords or banking details. Verify the sender through an official channel."
          : "No strong fraud signal was detected by the model. Still verify unexpected requests and never share sensitive information."}
      </p>
    </div>

    <div className="result-note">
      <AlertTriangle size={16} />
      AI predictions are not guarantees of authenticity. Model confidence
      is not the same as real-world certainty.
    </div>
  </motion.div>
)}

            <div className="scanner-examples">

              <span>TRY AN EXAMPLE</span>

              <div className="example-buttons">
                {examples.map((example) => (
                  <button
                    key={example.language}
                    onClick={() => loadExample(example)}
                  >
                    {example.language}
                  </button>
                ))}
              </div>

            </div>

          </motion.div>

        </section>
      {/* SECURITY ANALYTICS DASHBOARD */}

<section className="analytics-section" id="analytics">

  <div className="section-heading">
    <div className="section-eyebrow">
      THREATIQ SECURITY INTELLIGENCE
    </div>

    <h2>
      Security <span className="gradient-text">Analytics.</span>
    </h2>

    <p>
      Understand your scanned messages through real-time security statistics.
    </p>
  </div>

  {/* Analytics Cards */}

  <div className="analytics-grid">

    <div className="analytics-card">
      <div className="analytics-card-top">
        <span>TOTAL SCANS</span>
        <ShieldCheck size={22} />
      </div>

      <strong>{totalScans}</strong>

      <p>Total messages analysed</p>
    </div>

    <div className="analytics-card fraud-analytics">
      <div className="analytics-card-top">
        <span>FRAUD DETECTED</span>
        <ShieldAlert size={22} />
      </div>

      <strong>{fraudScans}</strong>

      <p>Messages classified as fraud</p>
    </div>

    <div className="analytics-card safe-analytics">
      <div className="analytics-card-top">
        <span>LEGITIMATE MESSAGES</span>
        <ShieldCheck size={22} />
      </div>

      <strong>{legitimateScans}</strong>

      <p>Messages classified as legitimate</p>
    </div>

  </div>

  {/* Fraud Distribution */}

  <div className="distribution-card">

    <div className="distribution-heading">
      <div>
        <h3>Fraud Distribution</h3>
        <p>Classification breakdown of scanned messages</p>
      </div>

      <span className="live-indicator">
        SCAN OVERVIEW
      </span>
    </div>

    <div className="distribution-bar">

      <div
        className="fraud-bar"
        style={{ width: `${fraudPercentage}%` }}
      />

      <div
        className="legitimate-bar"
        style={{ width: `${legitimatePercentage}%` }}
      />

    </div>

    <div className="distribution-legend">

      <div>
        <span className="legend-dot fraud-dot"></span>
        <span>Fraud</span>
        <strong>{fraudPercentage}%</strong>
      </div>

      <div>
        <span className="legend-dot legitimate-dot"></span>
        <span>Legitimate</span>
        <strong>{legitimatePercentage}%</strong>
      </div>

    </div>

    {totalScans === 0 && (
      <p className="analytics-empty">
        Analyse your first message to generate security analytics.
      </p>
    )}

  </div>

</section>  
        {/* Scan History Dashboard */}

<section className="history-section" id="history">

  <div className="section-heading">
    <div className="section-eyebrow">
      THREATIQ INTELLIGENCE
    </div>

    <h2>
      Your Security.
      <span className="gradient-text"> Your Scan History.</span>
    </h2>

    <p>
      Review your previous message classifications and security insights.
    </p>
  </div>

  {/* Statistics */}

  <div className="history-stats">

    <div className="history-stat-card">
      <span>TOTAL SCANS</span>
      <strong>{history.length}</strong>
    </div>

    <div className="history-stat-card">
      <span>FRAUD DETECTED</span>
      <strong>
        {history.filter(item => item.prediction === "FRAUD").length}
      </strong>
    </div>

    <div className="history-stat-card">
      <span>LEGITIMATE</span>
      <strong>
        {history.filter(item => item.prediction === "LEGITIMATE").length}
      </strong>
    </div>

  </div>

  {/* History Controls */}

  <div className="history-controls">

    <input
      type="text"
      placeholder="Search scanned messages..."
      value={historySearch}
      onChange={(e) => setHistorySearch(e.target.value)}
    />

    <select
      value={historyFilter}
      onChange={(e) => setHistoryFilter(e.target.value)}
    >
      <option value="ALL">All Scans</option>
      <option value="FRAUD">Fraud Only</option>
      <option value="LEGITIMATE">Legitimate Only</option>
    </select>

    <button
  className="clear-history-btn"
  onClick={async () => {
    if (window.confirm("Are you sure you want to clear all scan history?")) {
      await clearScanHistory();
    }
  }}
  disabled={history.length === 0}
>
  Clear History
</button>

  </div>

  {/* History Records */}

  <div className="history-records">

    {history
      .filter(item =>
        item.message.toLowerCase().includes(historySearch.toLowerCase())
      )
      .filter(item =>
        historyFilter === "ALL" || item.prediction === historyFilter
      )
      .map(item => (

        <div className="history-record" key={item.id}>

          <div className="history-record-content">

            <span className="history-date">
              {item.timestamp}
            </span>

            <p>{item.message}</p>

            <span className="history-confidence">
              Model confidence: {item.confidence}%
            </span>

          </div>

          <span
            className={`history-status ${
              item.prediction === "FRAUD" ? "fraud-status" : "safe-status"
            }`}
          >
            {item.prediction}
          </span>

        </div>

      ))}

    {history.length === 0 && (
      <div className="history-empty">
        <h3>No scans yet</h3>
        <p>Your analysed messages will appear here.</p>
      </div>
    )}

    {history.length > 0 &&
      history.filter(item =>
        item.message.toLowerCase().includes(historySearch.toLowerCase())
      ).filter(item =>
        historyFilter === "ALL" || item.prediction === historyFilter
      ).length === 0 && (
        <div className="history-empty">
          <h3>No matching scans found</h3>
          <p>Try another search or change the filter.</p>
        </div>
      )}

  </div>

</section>

        {/* Technology Section */}

        <section className="technology-section" id="technology">

          <div className="section-heading">
            <div className="section-eyebrow">
              <Sparkles size={16} />
              THE TECHNOLOGY BEHIND THREATIQ
            </div>

            <h2>
              Intelligence Beyond
              <span className="gradient-text"> Language Barriers.</span>
            </h2>

            <p>
              Powered by a multilingual transformer-based language model.
            </p>
          </div>

          <div className="technology-grid">

            <div className="technology-card">
              <div className="tech-icon purple">
                <Sparkles size={23} />
              </div>

              <h3>Transformer Intelligence</h3>

              <p>
                Built on XLM-RoBERTa, a multilingual transformer model
                fine-tuned for binary fraud message classification.
              </p>
            </div>

            <div className="technology-card">
              <div className="tech-icon cyan">
                <Globe2 size={23} />
              </div>

              <h3>Multilingual Analysis</h3>

              <p>
                Designed to analyse messages across multiple languages,
                including English, Kannada and Tamil.
              </p>
            </div>

            <div className="technology-card">
              <div className="tech-icon green">
                <CheckCircle2 size={23} />
              </div>

              <h3>Real-time Classification</h3>

              <p>
                Connects directly to our trained AI model through a
                FastAPI backend to generate message classifications.
              </p>
            </div>

          </div>

        </section>

        {/* Languages Section */}

        <section className="languages-section" id="languages">

          <div className="language-content">

            <div>
              <div className="section-eyebrow">
                <Globe2 size={16} />
                MULTILINGUAL CAPABILITY
              </div>

              <h2>
                Security Should Speak
                <span className="gradient-text"> Every Language.</span>
              </h2>

              <p>
                Language should never become a barrier to recognising
                suspicious communication. ThreatIQ AI is designed for
                multilingual message classification.
              </p>
            </div>

            <div className="language-list">

              <div className="language-item">
                <span>EN</span>
                <div>
                  <strong>English</strong>
                  <small>English messages</small>
                </div>
                <CheckCircle2 size={19} />
              </div>

              <div className="language-item">
                <span>ಕ</span>
                <div>
                  <strong>Kannada</strong>
                  <small>ಕನ್ನಡ ಸಂದೇಶಗಳು</small>
                </div>
                <CheckCircle2 size={19} />
              </div>

              <div className="language-item">
                <span>த</span>
                <div>
                  <strong>Tamil</strong>
                  <small>தமிழ் செய்திகள்</small>
                </div>
                <CheckCircle2 size={19} />
              </div>

            </div>

          </div>

        </section>

      </main>

      {/* Footer */}

      <footer className="footer">

        <a href="#home" className="brand">
          <div className="brand-icon">
            <ShieldCheck size={22} />
          </div>

          <span>
            Threat<span className="brand-highlight">IQ</span>
            <small>AI INTELLIGENCE</small>
          </span>
        </a>

        <p>
          Intelligent multilingual fraud message detection.
        </p>

        <span className="footer-copy">
          © 2026 ThreatIQ AI. Academic Project.
        </span>

      </footer>

    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;