import React, { useState } from "react";

const CONTENT_TYPES = [
  {
    id: "blog",
    label: "Blog Post",
    icon: "📝",
    description: "Full blog articles for your website",
    placeholder: "e.g. 5 tips for growing a bakery business in 2026",
    systemPrompt: "You are an expert blog writer for small businesses. Write a well-structured, engaging blog post with a compelling title, introduction, clear sections with subheadings, and a conclusion with a call to action. Keep the tone professional but approachable. The blog should be 400-600 words.",
  },
  {
    id: "social",
    label: "Social Media",
    icon: "📱",
    description: "Captions for Instagram, Facebook, LinkedIn & X",
    placeholder: "e.g. Announce our new summer coffee menu",
    systemPrompt: "You are a social media expert for small businesses. Generate 4 social media posts — one each for Instagram, Facebook, LinkedIn, and X (Twitter). Each should match the platform's tone and style. Include relevant hashtags. Keep posts concise and engaging with clear calls to action.",
  },
  {
    id: "email",
    label: "Email Newsletter",
    icon: "✉️",
    description: "Newsletters, promos & welcome emails",
    placeholder: "e.g. Monthly update for our yoga studio members",
    systemPrompt: "You are an email marketing specialist for small businesses. Write a professional, engaging email newsletter with a catchy subject line, a warm greeting, organized body content with clear sections, and a strong call to action. Keep it concise (200-350 words) and scannable.",
  },
  {
    id: "product",
    label: "Product Description",
    icon: "🏷️",
    description: "Compelling descriptions that sell",
    placeholder: "e.g. Handmade lavender soy candle, 8oz, burns 40 hours",
    systemPrompt: "You are a product copywriting expert for small businesses. Write 3 versions of a compelling product description: one short (1-2 sentences for quick listings), one medium (a paragraph for your website), and one detailed (2-3 paragraphs for a full product page). Each should highlight benefits, create desire, and include sensory or emotional language.",
  },
];

const TONES = ["Professional", "Friendly", "Casual", "Exciting", "Elegant"];

export default function ContentHub() {
  const [selectedType, setSelectedType] = useState(null);
  const [topic, setTopic] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [tone, setTone] = useState("Professional");
  const [audience, setAudience] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please describe what you want to write about.");
      return;
    }
    setError("");
    setLoading(true);
    setResult("");
    setCopied(false);

    const contentType = CONTENT_TYPES.find((c) => c.id === selectedType);

    const userMessage = [
      `Business name: ${businessName || "Not specified"}`,
      `Tone: ${tone}`,
      `Target audience: ${audience || "General small business audience"}`,
      `Topic/Request: ${topic}`,
    ].join("\n");

    try {
      // THIS IS THE KEY CHANGE: calls YOUR Netlify function instead of Anthropic directly
      const response = await fetch("/.netlify/functions/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: contentType.systemPrompt,
          messages: [{ role: "user", content: userMessage }],
        }),
      });

      const data = await response.json();
      const output =
        data.content?.map((b) => b.text || "").join("\n") ||
        "Something went wrong. Please try again.";
      setResult(output);
      setHistory((prev) => [
        {
          type: contentType.label,
          icon: contentType.icon,
          topic: topic.slice(0, 60),
          output,
          date: new Date().toLocaleString(),
        },
        ...prev.slice(0, 19),
      ]);
    } catch (err) {
      setResult(
        "⚠️ Could not generate content. Please check your connection and try again."
      );
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBack = () => {
    setSelectedType(null);
    setResult("");
    setTopic("");
    setError("");
  };

  // ── DASHBOARD ──
  if (!selectedType) {
    return (
      <div style={styles.page}>
        <div style={styles.bgGlow} />
        <div style={styles.container}>
          {/* Header */}
          <header style={styles.header}>
            <div style={styles.logoRow}>
              <div style={styles.logoMark}>⚡</div>
              <div>
                <h1 style={styles.title}>ContentFlow</h1>
                <p style={styles.subtitle}>
                  AI-Powered Blog & Marketing Content Hub
                </p>
              </div>
            </div>
            <p style={styles.tagline}>
              Generate professional blog posts, social media captions, email
              newsletters, and product descriptions in seconds — built for small
              businesses.
            </p>
          </header>

          {/* Content Type Cards */}
          <div style={styles.grid}>
            {CONTENT_TYPES.map((type, i) => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                style={{
                  ...styles.card,
                  animationDelay: `${i * 0.08}s`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow =
                    "0 12px 40px rgba(0,0,0,0.12)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow =
                    "0 2px 12px rgba(0,0,0,0.06)";
                }}
              >
                <span style={styles.cardIcon}>{type.icon}</span>
                <span style={styles.cardLabel}>{type.label}</span>
                <span style={styles.cardDesc}>{type.description}</span>
                <span style={styles.cardArrow}>→</span>
              </button>
            ))}
          </div>

          {/* History */}
          {history.length > 0 && (
            <div style={styles.historySection}>
              <button
                onClick={() => setShowHistory(!showHistory)}
                style={styles.historyToggle}
              >
                {showHistory ? "▾" : "▸"} Recent Generations ({history.length})
              </button>
              {showHistory && (
                <div style={styles.historyList}>
                  {history.map((item, i) => (
                    <div
                      key={i}
                      style={styles.historyItem}
                      onClick={() => {
                        setResult(item.output);
                        const ct = CONTENT_TYPES.find(
                          (c) => c.label === item.type
                        );
                        if (ct) setSelectedType(ct.id);
                      }}
                    >
                      <span>
                        {item.icon} {item.type}
                      </span>
                      <span style={styles.historyTopic}>{item.topic}...</span>
                      <span style={styles.historyDate}>{item.date}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <footer style={styles.footer}>
            <p>
              Built for small businesses who need great content without the big
              agency price tag.
            </p>
          </footer>
        </div>
        <style>{keyframes}</style>
      </div>
    );
  }

  // ── GENERATOR VIEW ──
  const contentType = CONTENT_TYPES.find((c) => c.id === selectedType);

  return (
    <div style={styles.page}>
      <div style={styles.bgGlow} />
      <div style={styles.container}>
        {/* Top Bar */}
        <div style={styles.topBar}>
          <button
            onClick={handleBack}
            style={styles.backBtn}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(0,0,0,0.06)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            ← Back
          </button>
          <div style={styles.topBarTitle}>
            <span style={{ fontSize: 20 }}>{contentType.icon}</span>
            <span style={{ fontWeight: 600 }}>{contentType.label} Generator</span>
          </div>
          <div style={{ width: 70 }} />
        </div>

        <div style={styles.genLayout}>
          {/* LEFT: Form */}
          <div style={styles.formPanel}>
            <label style={styles.label}>
              Your Business Name{" "}
              <span style={styles.optional}>(optional)</span>
            </label>
            <input
              style={styles.input}
              placeholder="e.g. Sunrise Bakery"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />

            <label style={styles.label}>
              What do you want to create?{" "}
              <span style={styles.required}>*</span>
            </label>
            <textarea
              style={styles.textarea}
              placeholder={contentType.placeholder}
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                if (error) setError("");
              }}
              rows={3}
            />
            {error && <p style={styles.error}>{error}</p>}

            <label style={styles.label}>Tone</label>
            <div style={styles.toneRow}>
              {TONES.map((t) => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  style={{
                    ...styles.toneBtn,
                    ...(tone === t ? styles.toneBtnActive : {}),
                  }}
                >
                  {t}
                </button>
              ))}
            </div>

            <label style={styles.label}>
              Target Audience <span style={styles.optional}>(optional)</span>
            </label>
            <input
              style={styles.input}
              placeholder="e.g. Young professionals, parents, local community"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            />

            <button
              onClick={handleGenerate}
              disabled={loading}
              style={{
                ...styles.generateBtn,
                ...(loading ? styles.generateBtnDisabled : {}),
              }}
              onMouseEnter={(e) => {
                if (!loading) e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {loading ? (
                <span style={styles.loadingDots}>
                  <span style={styles.dot1}>●</span>
                  <span style={styles.dot2}>●</span>
                  <span style={styles.dot3}>●</span>
                  {" "}Generating...
                </span>
              ) : (
                "⚡ Generate Content"
              )}
            </button>
          </div>

          {/* RIGHT: Output */}
          <div style={styles.outputPanel}>
            <div style={styles.outputHeader}>
              <span style={styles.outputTitle}>Your Content</span>
              {result && (
                <button
                  onClick={handleCopy}
                  style={styles.copyBtn}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#e8e8e8")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "#f0f0f0")
                  }
                >
                  {copied ? "✓ Copied!" : "📋 Copy"}
                </button>
              )}
            </div>
            <div style={styles.outputBody}>
              {result ? (
                <div style={styles.resultText}>{result}</div>
              ) : (
                <div style={styles.emptyState}>
                  <span style={{ fontSize: 40, opacity: 0.3 }}>
                    {contentType.icon}
                  </span>
                  <p style={{ color: "#999", marginTop: 12, fontSize: 14 }}>
                    Fill out the form and hit Generate.
                    <br />
                    Your AI-written content will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{keyframes}</style>
    </div>
  );
}

// ── ANIMATIONS ──
const keyframes = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Playfair+Display:wght@600;700&display=swap');

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse {
    0%, 80%, 100% { opacity: 0.3; }
    40% { opacity: 1; }
  }
`;

// ── STYLES ──
const styles = {
  page: {
    minHeight: "100vh",
    background: "#FAFAF8",
    fontFamily: "'DM Sans', sans-serif",
    color: "#1a1a1a",
    position: "relative",
    overflow: "hidden",
  },
  bgGlow: {
    position: "fixed",
    top: -200,
    right: -200,
    width: 600,
    height: 600,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(255,183,77,0.12) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  container: {
    maxWidth: 960,
    margin: "0 auto",
    padding: "32px 24px",
    position: "relative",
    zIndex: 1,
  },
  header: {
    textAlign: "center",
    marginBottom: 40,
    animation: "fadeUp 0.5s ease both",
  },
  logoRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    marginBottom: 16,
  },
  logoMark: {
    fontSize: 28,
    width: 48,
    height: 48,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #FF8C00, #FFB84D)",
    borderRadius: 12,
    boxShadow: "0 4px 16px rgba(255,140,0,0.25)",
  },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 28,
    fontWeight: 700,
    margin: 0,
    letterSpacing: "-0.02em",
    color: "#111",
  },
  subtitle: {
    fontSize: 13,
    color: "#888",
    margin: 0,
    fontWeight: 400,
    letterSpacing: "0.02em",
  },
  tagline: {
    fontSize: 15,
    color: "#666",
    maxWidth: 520,
    margin: "0 auto",
    lineHeight: 1.6,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: 16,
    marginBottom: 32,
  },
  card: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 6,
    padding: "24px 20px",
    background: "#fff",
    border: "1px solid #eee",
    borderRadius: 14,
    cursor: "pointer",
    transition: "all 0.2s ease",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    textAlign: "left",
    position: "relative",
    animation: "fadeUp 0.5s ease both",
    fontFamily: "'DM Sans', sans-serif",
  },
  cardIcon: { fontSize: 28 },
  cardLabel: { fontWeight: 600, fontSize: 16, color: "#111" },
  cardDesc: { fontSize: 13, color: "#888", lineHeight: 1.4 },
  cardArrow: {
    position: "absolute",
    bottom: 16,
    right: 18,
    fontSize: 18,
    color: "#ccc",
    transition: "color 0.2s",
  },
  historySection: {
    marginBottom: 24,
    animation: "fadeUp 0.5s ease both",
  },
  historyToggle: {
    background: "none",
    border: "none",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 14,
    color: "#888",
    cursor: "pointer",
    padding: "8px 0",
    fontWeight: 500,
  },
  historyList: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    marginTop: 8,
  },
  historyItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "10px 14px",
    background: "#fff",
    borderRadius: 10,
    border: "1px solid #eee",
    fontSize: 13,
    cursor: "pointer",
    transition: "background 0.15s",
  },
  historyTopic: { flex: 1, color: "#666", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  historyDate: { color: "#bbb", fontSize: 12 },
  footer: {
    textAlign: "center",
    color: "#bbb",
    fontSize: 13,
    marginTop: 24,
    animation: "fadeUp 0.6s ease both",
  },

  // Generator view
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
    animation: "fadeUp 0.3s ease both",
  },
  backBtn: {
    background: "transparent",
    border: "none",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 14,
    color: "#666",
    cursor: "pointer",
    padding: "8px 14px",
    borderRadius: 8,
    transition: "background 0.15s",
    fontWeight: 500,
  },
  topBarTitle: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 15,
    color: "#333",
  },
  genLayout: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 24,
    animation: "fadeUp 0.4s ease both",
  },
  formPanel: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: "#444",
    marginTop: 4,
  },
  optional: { fontWeight: 400, color: "#bbb", fontSize: 12 },
  required: { color: "#e25", fontWeight: 400 },
  input: {
    padding: "10px 14px",
    border: "1px solid #ddd",
    borderRadius: 10,
    fontSize: 14,
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    transition: "border-color 0.2s",
    background: "#fff",
  },
  textarea: {
    padding: "10px 14px",
    border: "1px solid #ddd",
    borderRadius: 10,
    fontSize: 14,
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    resize: "vertical",
    background: "#fff",
    transition: "border-color 0.2s",
  },
  error: {
    color: "#e25",
    fontSize: 13,
    margin: 0,
  },
  toneRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
  },
  toneBtn: {
    padding: "6px 14px",
    borderRadius: 20,
    border: "1px solid #ddd",
    background: "#fff",
    fontSize: 13,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
    transition: "all 0.15s",
    color: "#666",
  },
  toneBtnActive: {
    background: "#1a1a1a",
    color: "#fff",
    borderColor: "#1a1a1a",
  },
  generateBtn: {
    marginTop: 8,
    padding: "14px 24px",
    background: "linear-gradient(135deg, #FF8C00, #FFB84D)",
    color: "#fff",
    border: "none",
    borderRadius: 12,
    fontSize: 15,
    fontWeight: 600,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
    transition: "all 0.2s",
    boxShadow: "0 4px 16px rgba(255,140,0,0.3)",
  },
  generateBtnDisabled: {
    opacity: 0.7,
    cursor: "not-allowed",
  },
  loadingDots: { display: "inline-flex", alignItems: "center", gap: 2 },
  dot1: { animation: "pulse 1.2s ease infinite", animationDelay: "0s" },
  dot2: { animation: "pulse 1.2s ease infinite", animationDelay: "0.2s" },
  dot3: { animation: "pulse 1.2s ease infinite", animationDelay: "0.4s" },
  outputPanel: {
    background: "#fff",
    borderRadius: 14,
    border: "1px solid #eee",
    display: "flex",
    flexDirection: "column",
    minHeight: 400,
    boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
  },
  outputHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 18px",
    borderBottom: "1px solid #f0f0f0",
  },
  outputTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: "#999",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  copyBtn: {
    padding: "6px 14px",
    background: "#f0f0f0",
    border: "none",
    borderRadius: 8,
    fontSize: 13,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
    transition: "background 0.15s",
    color: "#444",
  },
  outputBody: {
    flex: 1,
    padding: 18,
    overflowY: "auto",
  },
  resultText: {
    fontSize: 14,
    lineHeight: 1.75,
    color: "#333",
    whiteSpace: "pre-wrap",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    minHeight: 300,
    textAlign: "center",
  },
};
