import { useState, useRef, useEffect } from "react";

// ============================================================
// DATA MODEL — Bien Immobilier
// ============================================================
const MOCK_PROPERTIES = [
  {
    id: "prop_001",
    title: "T3 Rénové – Quartier Saint-Michel",
    city: "Bordeaux",
    neighborhood: "Saint-Michel",
    type: "Appartement T3",
    surface: 62,
    floor: "3ème / 5",
    dpe: "C",
    score: 87,
    photos: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80"],
    tags: ["Cash-flow positif", "Meublé LMNP", "Travaux faits"],
    financial: {
      purchase_price: 189000,
      notary_fees: 15120,
      renovation_cost: 0,
      total_cost: 204120,
      monthly_rent: 1050,
      annual_charges: 2400,
      vacancy_rate: 0.08,
      gross_yield: 6.67,
      net_yield: 5.41,
      monthly_cashflow: 142,
      tri_10y: 8.2,
    },
    market: {
      tension_score: 8,
      avg_rent_m2: 16.9,
      price_evolution_1y: "+4.2%",
    },
    analysis: {
      strengths: ["Quartier en forte demande étudiante", "DPE C = pas de blocage loyer", "Travaux déjà réalisés"],
      risks: ["Copropriété chargée", "Marché tendu à l'achat"],
    },
    status: "available",
    created_at: "2026-04-28",
  },
  {
    id: "prop_002",
    title: "Studio Hypercentre – Investissement Pur",
    city: "Lyon",
    neighborhood: "Presqu'île",
    type: "Studio",
    surface: 28,
    floor: "2ème / 4",
    dpe: "D",
    score: 74,
    photos: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80"],
    tags: ["Haut rendement", "Nu imposable", "Travaux à prévoir"],
    financial: {
      purchase_price: 112000,
      notary_fees: 8960,
      renovation_cost: 14000,
      total_cost: 134960,
      monthly_rent: 780,
      annual_charges: 1800,
      vacancy_rate: 0.08,
      gross_yield: 8.36,
      net_yield: 6.12,
      monthly_cashflow: 88,
      tri_10y: 9.1,
    },
    market: {
      tension_score: 9,
      avg_rent_m2: 27.8,
      price_evolution_1y: "+2.8%",
    },
    analysis: {
      strengths: ["Rendement brut > 8%", "Localisation prime", "Fort turnover = loyer réactualisable"],
      risks: ["DPE D = risque réglementaire 2028", "Travaux urgents à réaliser"],
    },
    status: "available",
    created_at: "2026-04-30",
  },
  {
    id: "prop_003",
    title: "T2 Colocation – Résidence Étudiante",
    city: "Toulouse",
    neighborhood: "Rangueil",
    type: "Appartement T2",
    surface: 45,
    floor: "1er / 3",
    dpe: "B",
    score: 91,
    photos: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80"],
    tags: ["Top Score", "Clé en main", "Meublé LMNP"],
    financial: {
      purchase_price: 145000,
      notary_fees: 11600,
      renovation_cost: 0,
      total_cost: 156600,
      monthly_rent: 920,
      annual_charges: 1600,
      vacancy_rate: 0.05,
      gross_yield: 7.61,
      net_yield: 6.44,
      monthly_cashflow: 198,
      tri_10y: 10.3,
    },
    market: {
      tension_score: 9,
      avg_rent_m2: 20.4,
      price_evolution_1y: "+5.1%",
    },
    analysis: {
      strengths: ["DPE B = avenir réglementaire sécurisé", "Campus à 300m", "Cash-flow positif dès J1"],
      risks: ["Marché très demandé = achat rapide nécessaire"],
    },
    status: "available",
    created_at: "2026-05-01",
  },
  {
    id: "prop_004",
    title: "Maison de Ville – Division Possible",
    city: "Nantes",
    neighborhood: "Doulon",
    type: "Maison T5",
    surface: 115,
    floor: "Plain-pied",
    dpe: "E",
    score: 63,
    photos: ["https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80"],
    tags: ["Potentiel élevé", "Travaux importants", "Division lots"],
    financial: {
      purchase_price: 265000,
      notary_fees: 21200,
      renovation_cost: 45000,
      total_cost: 331200,
      monthly_rent: 1850,
      annual_charges: 3200,
      vacancy_rate: 0.08,
      gross_yield: 8.38,
      net_yield: 6.1,
      monthly_cashflow: -45,
      tri_10y: 11.2,
    },
    market: {
      tension_score: 7,
      avg_rent_m2: 16.1,
      price_evolution_1y: "+3.3%",
    },
    analysis: {
      strengths: ["Fort potentiel de valorisation", "Division en 2 lots envisageable", "TRI 10 ans exceptionnel"],
      risks: ["Cash-flow légèrement négatif", "DPE E = travaux énergétiques obligatoires", "Gestion complexe"],
    },
    status: "available",
    created_at: "2026-04-25",
  },
];

// ============================================================
// UTILITY FUNCTIONS
// ============================================================
function formatCurrency(amount) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(amount);
}

function getDpeColor(dpe) {
  const colors = { A: "#00a651", B: "#50b848", C: "#c8d200", D: "#f7941d", E: "#ed1c24", F: "#9e1a21", G: "#6b0504" };
  return colors[dpe] || "#999";
}

function getScoreColor(score) {
  if (score >= 85) return "#00d4aa";
  if (score >= 70) return "#f7a600";
  return "#ff6b6b";
}

// ============================================================
// SWIPE CARD COMPONENT
// ============================================================
function PropertyCard({ property, onSwipe, isTop }) {
  const cardRef = useRef(null);
  const startX = useRef(0);
  const startY = useRef(0);
  const currentX = useRef(0);
  const isDragging = useRef(false);
  const [dragState, setDragState] = useState({ x: 0, rotate: 0, direction: null });
  const [showDetail, setShowDetail] = useState(false);
  const [activeTab, setActiveTab] = useState("finance");

  const handlePointerDown = (e) => {
    if (!isTop) return;
    isDragging.current = true;
    startX.current = e.clientX || e.touches?.[0]?.clientX;
    startY.current = e.clientY || e.touches?.[0]?.clientY;
    if (cardRef.current) cardRef.current.style.transition = "none";
  };

  const handlePointerMove = (e) => {
    if (!isDragging.current || !isTop) return;
    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const dx = clientX - startX.current;
    const rotate = dx * 0.08;
    currentX.current = dx;
    setDragState({
      x: dx,
      rotate,
      direction: dx > 30 ? "right" : dx < -30 ? "left" : null,
    });
  };

  const handlePointerUp = () => {
    if (!isDragging.current || !isTop) return;
    isDragging.current = false;
    if (cardRef.current) cardRef.current.style.transition = "transform 0.3s ease";

    if (currentX.current > 100) {
      triggerSwipe("right");
    } else if (currentX.current < -100) {
      triggerSwipe("left");
    } else {
      setDragState({ x: 0, rotate: 0, direction: null });
    }
  };

  const triggerSwipe = (direction) => {
    const exitX = direction === "right" ? 600 : -600;
    setDragState({ x: exitX, rotate: exitX * 0.08, direction });
    setTimeout(() => onSwipe(property.id, direction), 300);
  };

  const p = property;
  const f = p.financial;

  return (
    <>
      <div
        ref={cardRef}
        style={{
          position: "absolute",
          width: "100%",
          maxWidth: 380,
          height: 560,
          borderRadius: 24,
          overflow: "hidden",
          cursor: isTop ? "grab" : "default",
          transform: `translateX(${dragState.x}px) rotate(${dragState.rotate}deg)`,
          transition: isDragging.current ? "none" : "transform 0.3s ease",
          boxShadow: isTop
            ? "0 20px 60px rgba(0,0,0,0.35), 0 8px 24px rgba(0,0,0,0.2)"
            : "0 8px 30px rgba(0,0,0,0.2)",
          userSelect: "none",
          willChange: "transform",
          zIndex: isTop ? 10 : 5,
        }}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      >
        {/* Photo + overlay gradient */}
        <div style={{ position: "relative", height: "55%", overflow: "hidden" }}>
          <img
            src={p.photos[0]}
            alt={p.title}
            style={{ width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }}
            draggable={false}
          />
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to bottom, transparent 40%, rgba(10,10,20,0.95) 100%)",
          }} />

          {/* Score badge */}
          <div style={{
            position: "absolute", top: 16, right: 16,
            background: "rgba(10,10,20,0.85)", backdropFilter: "blur(8px)",
            borderRadius: 12, padding: "6px 12px",
            display: "flex", alignItems: "center", gap: 6,
            border: `1px solid ${getScoreColor(p.score)}40`,
          }}>
            <span style={{ fontSize: 10, color: "#aaa", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 1 }}>Score</span>
            <span style={{ fontSize: 18, fontWeight: 800, color: getScoreColor(p.score), fontFamily: "Georgia, serif" }}>{p.score}</span>
          </div>

          {/* DPE badge */}
          <div style={{
            position: "absolute", top: 16, left: 16,
            background: getDpeColor(p.dpe), borderRadius: 8,
            padding: "4px 10px", fontSize: 13, fontWeight: 800, color: "#fff",
            fontFamily: "monospace",
          }}>DPE {p.dpe}</div>

          {/* Swipe indicators */}
          {dragState.direction === "right" && (
            <div style={{
              position: "absolute", top: "30%", left: 20,
              background: "rgba(0,212,170,0.9)", borderRadius: 12, padding: "8px 20px",
              transform: "rotate(-15deg)", border: "3px solid #00d4aa",
            }}>
              <span style={{ fontSize: 20, fontWeight: 900, color: "#fff", letterSpacing: 2 }}>MATCH ✓</span>
            </div>
          )}
          {dragState.direction === "left" && (
            <div style={{
              position: "absolute", top: "30%", right: 20,
              background: "rgba(255,90,90,0.9)", borderRadius: 12, padding: "8px 20px",
              transform: "rotate(15deg)", border: "3px solid #ff5a5a",
            }}>
              <span style={{ fontSize: 20, fontWeight: 900, color: "#fff", letterSpacing: 2 }}>PASS ✕</span>
            </div>
          )}

          {/* Title overlay */}
          <div style={{ position: "absolute", bottom: 16, left: 16, right: 16 }}>
            <p style={{ margin: 0, color: "#aaa", fontSize: 11, fontFamily: "monospace", letterSpacing: 2, textTransform: "uppercase" }}>
              {p.neighborhood} · {p.city}
            </p>
            <h3 style={{ margin: "4px 0 0", color: "#fff", fontSize: 17, fontWeight: 700, lineHeight: 1.3, fontFamily: "Georgia, serif" }}>
              {p.title}
            </h3>
          </div>
        </div>

        {/* Card body */}
        <div style={{
          background: "#0e0e1a",
          height: "45%",
          padding: "16px 18px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}>
          {/* Key metrics row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            <Metric label="Prix total" value={formatCurrency(f.total_cost)} accent={false} />
            <Metric label="Rendement net" value={`${f.net_yield}%`} accent={true} />
            <Metric
              label="Cash-flow / mois"
              value={`${f.monthly_cashflow >= 0 ? "+" : ""}${formatCurrency(f.monthly_cashflow)}`}
              accent={f.monthly_cashflow >= 0}
              negative={f.monthly_cashflow < 0}
            />
          </div>

          {/* Tags */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {p.tags.map((tag) => (
              <span key={tag} style={{
                background: "rgba(255,255,255,0.07)", color: "#ccc",
                borderRadius: 6, padding: "3px 8px", fontSize: 10,
                fontFamily: "monospace", letterSpacing: 0.5,
                border: "1px solid rgba(255,255,255,0.1)",
              }}>{tag}</span>
            ))}
          </div>

          {/* Surface + info + CTA */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#666", fontSize: 12, fontFamily: "monospace" }}>
              {p.surface}m² · {p.type} · {p.floor}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); setShowDetail(true); }}
              style={{
                background: "linear-gradient(135deg, #1a1a2e, #16213e)",
                border: "1px solid rgba(255,255,255,0.15)",
                color: "#fff", borderRadius: 8, padding: "6px 14px",
                fontSize: 11, cursor: "pointer", fontFamily: "monospace",
                letterSpacing: 0.5,
              }}
            >
              Voir la fiche →
            </button>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetail && (
        <DetailModal property={property} onClose={() => setShowDetail(false)} onSwipe={(dir) => { setShowDetail(false); triggerSwipe(dir); }} />
      )}
    </>
  );
}

function Metric({ label, value, accent, negative }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.04)", borderRadius: 10,
      padding: "8px 10px", textAlign: "center",
      border: accent ? "1px solid rgba(0,212,170,0.3)" : "1px solid rgba(255,255,255,0.06)",
    }}>
      <div style={{
        fontSize: 14, fontWeight: 800,
        color: negative ? "#ff6b6b" : accent ? "#00d4aa" : "#fff",
        fontFamily: "Georgia, serif",
      }}>{value}</div>
      <div style={{ fontSize: 9, color: "#666", fontFamily: "monospace", letterSpacing: 0.5, textTransform: "uppercase", marginTop: 2 }}>{label}</div>
    </div>
  );
}

// ============================================================
// DETAIL MODAL
// ============================================================
function DetailModal({ property, onClose, onSwipe }) {
  const [tab, setTab] = useState("finance");
  const p = property;
  const f = p.financial;
  const m = p.market;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 100,
      background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)",
      display: "flex", alignItems: "flex-end", justifyContent: "center",
    }} onClick={onClose}>
      <div
        style={{
          background: "#0e0e1a", borderRadius: "24px 24px 0 0",
          width: "100%", maxWidth: 480, maxHeight: "88vh",
          overflow: "hidden", display: "flex", flexDirection: "column",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header image */}
        <div style={{ position: "relative", height: 200, flexShrink: 0 }}>
          <img src={p.photos[0]} alt={p.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(14,14,26,1))" }} />
          <button onClick={onClose} style={{
            position: "absolute", top: 14, right: 14, background: "rgba(0,0,0,0.6)",
            border: "none", borderRadius: "50%", width: 32, height: 32,
            color: "#fff", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
          }}>✕</button>
          <div style={{ position: "absolute", bottom: 16, left: 20 }}>
            <div style={{ color: "#aaa", fontSize: 11, fontFamily: "monospace", letterSpacing: 2 }}>{p.neighborhood} · {p.city}</div>
            <div style={{ color: "#fff", fontSize: 18, fontWeight: 700, fontFamily: "Georgia, serif", marginTop: 4 }}>{p.title}</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
          {["finance", "analyse", "marché"].map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: "12px 8px", background: "none",
              border: "none", cursor: "pointer", fontFamily: "monospace",
              fontSize: 11, letterSpacing: 1, textTransform: "uppercase",
              color: tab === t ? "#00d4aa" : "#555",
              borderBottom: tab === t ? "2px solid #00d4aa" : "2px solid transparent",
              transition: "all 0.2s",
            }}>{t}</button>
          ))}
        </div>

        {/* Tab content */}
        <div style={{ overflow: "auto", flex: 1, padding: "20px" }}>
          {tab === "finance" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <FinanceRow label="Prix d'achat" value={formatCurrency(f.purchase_price)} />
              <FinanceRow label="Frais de notaire" value={formatCurrency(f.notary_fees)} />
              <FinanceRow label="Budget travaux" value={formatCurrency(f.renovation_cost)} />
              <FinanceRow label="Coût total acquisition" value={formatCurrency(f.total_cost)} highlight />
              <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "4px 0" }} />
              <FinanceRow label="Loyer mensuel estimé" value={formatCurrency(f.monthly_rent)} />
              <FinanceRow label="Charges annuelles" value={formatCurrency(f.annual_charges)} />
              <FinanceRow label="Vacance locative" value={`${(f.vacancy_rate * 100).toFixed(0)}%`} />
              <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "4px 0" }} />
              <FinanceRow label="Rendement brut" value={`${f.gross_yield}%`} accent />
              <FinanceRow label="Rendement net" value={`${f.net_yield}%`} accent />
              <FinanceRow label="Cash-flow mensuel" value={`${f.monthly_cashflow >= 0 ? "+" : ""}${formatCurrency(f.monthly_cashflow)}`} accent={f.monthly_cashflow >= 0} negative={f.monthly_cashflow < 0} />
              <FinanceRow label="TRI sur 10 ans" value={`${f.tri_10y}%`} accent />
            </div>
          )}

          {tab === "analyse" && (
            <div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ color: "#aaa", fontSize: 11, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>✅ Points forts</div>
                {p.analysis.strengths.map((s, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                    <span style={{ color: "#00d4aa", fontSize: 14, marginTop: 1 }}>→</span>
                    <span style={{ color: "#ddd", fontSize: 13 }}>{s}</span>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ color: "#aaa", fontSize: 11, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>⚠️ Points de vigilance</div>
                {p.analysis.risks.map((r, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                    <span style={{ color: "#f7a600", fontSize: 14, marginTop: 1 }}>→</span>
                    <span style={{ color: "#ddd", fontSize: 13 }}>{r}</span>
                  </div>
                ))}
              </div>
              <div style={{
                marginTop: 20, background: "rgba(0,212,170,0.06)",
                border: "1px solid rgba(0,212,170,0.2)", borderRadius: 12,
                padding: "14px 16px", display: "flex", alignItems: "center", gap: 14,
              }}>
                <div style={{ fontSize: 32, fontWeight: 900, color: getScoreColor(p.score), fontFamily: "Georgia, serif" }}>{p.score}</div>
                <div>
                  <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>Score SwipImmo</div>
                  <div style={{ color: "#777", fontSize: 11, fontFamily: "monospace" }}>sur 100 — analyse propriétaire</div>
                </div>
              </div>
            </div>
          )}

          {tab === "marché" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <MarketStat label="Tension locative" value={`${m.tension_score}/10`} />
              <MarketStat label="Loyer moyen au m²" value={`${m.avg_rent_m2}€/m²`} />
              <MarketStat label="Évolution prix (1 an)" value={m.price_evolution_1y} />
              <div style={{
                background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: 16,
                border: "1px solid rgba(255,255,255,0.06)",
              }}>
                <div style={{ color: "#777", fontSize: 11, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Loyer pratiqué vs. marché</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ width: "78%", height: "100%", background: "linear-gradient(90deg, #00d4aa, #00a88a)", borderRadius: 3 }} />
                  </div>
                  <span style={{ color: "#00d4aa", fontSize: 12, fontFamily: "monospace" }}>Conforme</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CTA Buttons */}
        <div style={{
          padding: "16px 20px 24px",
          display: "flex", gap: 12,
          borderTop: "1px solid rgba(255,255,255,0.06)",
          flexShrink: 0,
        }}>
          <button onClick={() => onSwipe("left")} style={{
            flex: 1, padding: "14px 0",
            background: "rgba(255,90,90,0.1)", border: "1px solid rgba(255,90,90,0.3)",
            borderRadius: 12, color: "#ff5a5a", fontSize: 20, cursor: "pointer",
          }}>✕</button>
          <button onClick={() => onSwipe("right")} style={{
            flex: 3, padding: "14px 0",
            background: "linear-gradient(135deg, #00d4aa, #00a88a)",
            border: "none", borderRadius: 12,
            color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer",
            fontFamily: "Georgia, serif", letterSpacing: 0.5,
          }}>
            Je suis intéressé →
          </button>
        </div>
      </div>
    </div>
  );
}

function FinanceRow({ label, value, highlight, accent, negative }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "8px 12px", borderRadius: 8,
      background: highlight ? "rgba(0,212,170,0.06)" : "rgba(255,255,255,0.02)",
      border: highlight ? "1px solid rgba(0,212,170,0.2)" : "1px solid rgba(255,255,255,0.04)",
    }}>
      <span style={{ color: "#888", fontSize: 12, fontFamily: "monospace" }}>{label}</span>
      <span style={{
        fontSize: 13, fontWeight: highlight ? 700 : 600,
        color: negative ? "#ff6b6b" : accent ? "#00d4aa" : highlight ? "#00d4aa" : "#eee",
        fontFamily: "monospace",
      }}>{value}</span>
    </div>
  );
}

function MarketStat({ label, value }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "12px 16px", borderRadius: 10,
      background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
    }}>
      <span style={{ color: "#888", fontSize: 12, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</span>
      <span style={{ color: "#fff", fontSize: 15, fontWeight: 700, fontFamily: "Georgia, serif" }}>{value}</span>
    </div>
  );
}

// ============================================================
// MATCHES PANEL
// ============================================================
function MatchesPanel({ matches, properties }) {
  const matchedProps = properties.filter((p) => matches.includes(p.id));

  return (
    <div style={{ padding: "0 16px 40px" }}>
      <h2 style={{
        color: "#fff", fontSize: 22, fontFamily: "Georgia, serif",
        fontWeight: 700, margin: "0 0 4px",
      }}>Mes Matchs</h2>
      <p style={{ color: "#666", fontSize: 12, fontFamily: "monospace", marginBottom: 20 }}>
        {matchedProps.length} opportunité{matchedProps.length > 1 ? "s" : ""} sélectionnée{matchedProps.length > 1 ? "s" : ""}
      </p>

      {matchedProps.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏠</div>
          <p style={{ color: "#555", fontFamily: "monospace", fontSize: 13 }}>Swipez des biens pour les retrouver ici</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {matchedProps.map((p) => (
            <div key={p.id} style={{
              background: "rgba(255,255,255,0.03)", borderRadius: 16,
              border: "1px solid rgba(0,212,170,0.2)",
              overflow: "hidden", display: "flex",
            }}>
              <img src={p.photos[0]} alt={p.title} style={{ width: 90, height: 90, objectFit: "cover" }} />
              <div style={{ padding: "12px 14px", flex: 1 }}>
                <div style={{ color: "#aaa", fontSize: 10, fontFamily: "monospace", letterSpacing: 1 }}>{p.city}</div>
                <div style={{ color: "#fff", fontSize: 13, fontWeight: 600, margin: "3px 0 6px", lineHeight: 1.3 }}>{p.title}</div>
                <div style={{ display: "flex", gap: 12 }}>
                  <span style={{ color: "#00d4aa", fontSize: 12, fontFamily: "monospace" }}>{p.financial.net_yield}% net</span>
                  <span style={{ color: "#666", fontSize: 12, fontFamily: "monospace" }}>{formatCurrency(p.financial.total_cost)}</span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", padding: "0 14px" }}>
                <button style={{
                  background: "linear-gradient(135deg, #00d4aa, #00a88a)",
                  border: "none", borderRadius: 8, padding: "8px 12px",
                  color: "#fff", fontSize: 11, cursor: "pointer",
                  fontFamily: "monospace", whiteSpace: "nowrap",
                }}>Contacter →</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function SwipImmoApp() {
  const [properties, setProperties] = useState(MOCK_PROPERTIES);
  const [swipeHistory, setSwipeHistory] = useState([]);
  const [matches, setMatches] = useState([]);
  const [activeTab, setActiveTab] = useState("swipe");
  const [matchAnimation, setMatchAnimation] = useState(null);
  const [showEmpty, setShowEmpty] = useState(false);

  const visibleProperties = properties.slice(0, 3);

  const handleSwipe = (id, direction) => {
    setSwipeHistory((prev) => [...prev, { id, direction, timestamp: Date.now() }]);

    if (direction === "right") {
      const prop = properties.find((p) => p.id === id);
      setMatches((prev) => [...prev, id]);
      setMatchAnimation(prop);
      setTimeout(() => setMatchAnimation(null), 2200);
    }

    setProperties((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (next.length === 0) setShowEmpty(true);
      return next;
    });
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#080810",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      fontFamily: "system-ui, sans-serif",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Background ambient */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(0,212,170,0.06) 0%, transparent 70%)",
      }} />

      {/* Header */}
      <div style={{
        width: "100%", maxWidth: 480,
        padding: "20px 20px 12px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        position: "relative", zIndex: 10,
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontSize: 22, fontWeight: 900, color: "#fff", fontFamily: "Georgia, serif", letterSpacing: -0.5 }}>Swip</span>
            <span style={{ fontSize: 22, fontWeight: 900, color: "#00d4aa", fontFamily: "Georgia, serif", letterSpacing: -0.5 }}>Immo</span>
          </div>
          <div style={{ fontSize: 10, color: "#444", fontFamily: "monospace", letterSpacing: 2, textTransform: "uppercase" }}>
            Investis. En un swipe.
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{
            background: "rgba(0,212,170,0.1)", border: "1px solid rgba(0,212,170,0.3)",
            borderRadius: 8, padding: "4px 10px",
            color: "#00d4aa", fontSize: 11, fontFamily: "monospace",
          }}>
            {matches.length} match{matches.length > 1 ? "s" : ""}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, width: "100%", maxWidth: 480, position: "relative", zIndex: 10 }}>
        {activeTab === "swipe" && (
          <div style={{ padding: "0 20px" }}>
            {/* Swipe hint */}
            <div style={{
              display: "flex", justifyContent: "space-between",
              marginBottom: 12, padding: "0 8px",
            }}>
              <span style={{ color: "#ff5a5a", fontSize: 11, fontFamily: "monospace", display: "flex", alignItems: "center", gap: 4 }}>
                ← PASSER
              </span>
              <span style={{ color: "#555", fontSize: 10, fontFamily: "monospace" }}>
                {properties.length} bien{properties.length > 1 ? "s" : ""} disponible{properties.length > 1 ? "s" : ""}
              </span>
              <span style={{ color: "#00d4aa", fontSize: 11, fontFamily: "monospace", display: "flex", alignItems: "center", gap: 4 }}>
                MATCHER →
              </span>
            </div>

            {/* Card stack */}
            <div style={{ position: "relative", height: 570, display: "flex", justifyContent: "center" }}>
              {showEmpty ? (
                <div style={{
                  width: "100%", height: "100%",
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  textAlign: "center", gap: 16,
                }}>
                  <div style={{ fontSize: 52 }}>🏠</div>
                  <div style={{ color: "#fff", fontSize: 20, fontFamily: "Georgia, serif", fontWeight: 700 }}>
                    C'est tout pour l'instant
                  </div>
                  <div style={{ color: "#555", fontSize: 13, fontFamily: "monospace", maxWidth: 260 }}>
                    Nos analystes sourcent de nouvelles opportunités chaque semaine.
                  </div>
                  <button
                    onClick={() => { setProperties(MOCK_PROPERTIES); setShowEmpty(false); setSwipeHistory([]); }}
                    style={{
                      background: "linear-gradient(135deg, #00d4aa, #00a88a)",
                      border: "none", borderRadius: 12, padding: "12px 28px",
                      color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
                      fontFamily: "Georgia, serif", marginTop: 8,
                    }}
                  >
                    Recommencer la démo
                  </button>
                </div>
              ) : (
                visibleProperties.map((prop, index) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    onSwipe={handleSwipe}
                    isTop={index === 0}
                  />
                )).reverse()
              )}
            </div>

            {/* Action buttons */}
            {!showEmpty && (
              <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 16 }}>
                <ActionBtn
                  onClick={() => properties[0] && handleSwipe(properties[0].id, "left")}
                  icon="✕" color="#ff5a5a" bg="rgba(255,90,90,0.1)" border="rgba(255,90,90,0.3)" size={52}
                />
                <ActionBtn
                  onClick={() => properties[0] && handleSwipe(properties[0].id, "right")}
                  icon="♥" color="#00d4aa" bg="rgba(0,212,170,0.1)" border="rgba(0,212,170,0.3)" size={64}
                />
                <ActionBtn
                  onClick={() => {}} icon="★" color="#f7a600" bg="rgba(247,166,0,0.1)" border="rgba(247,166,0,0.3)" size={52}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === "matches" && (
          <MatchesPanel matches={matches} properties={MOCK_PROPERTIES} />
        )}

        {activeTab === "profile" && (
          <ProfilePanel />
        )}
      </div>

      {/* Bottom nav */}
      <div style={{
        width: "100%", maxWidth: 480,
        background: "rgba(14,14,26,0.95)", backdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        display: "flex", padding: "12px 0 20px",
        position: "sticky", bottom: 0, zIndex: 20,
      }}>
        {[
          { id: "swipe", icon: "⚡", label: "Explorer" },
          { id: "matches", icon: "♥", label: "Matchs" },
          { id: "profile", icon: "◎", label: "Profil" },
        ].map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            flex: 1, background: "none", border: "none", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            padding: "4px 0",
          }}>
            <span style={{ fontSize: 20, opacity: activeTab === tab.id ? 1 : 0.3 }}>{tab.icon}</span>
            <span style={{
              fontSize: 10, fontFamily: "monospace", letterSpacing: 1, textTransform: "uppercase",
              color: activeTab === tab.id ? "#00d4aa" : "#444",
              transition: "color 0.2s",
            }}>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Match animation overlay */}
      {matchAnimation && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(0,0,0,0.85)", backdropFilter: "blur(20px)",
          animation: "fadeInOut 2.2s ease forwards",
        }}>
          <style>{`
            @keyframes fadeInOut {
              0% { opacity: 0; transform: scale(0.9); }
              15% { opacity: 1; transform: scale(1); }
              75% { opacity: 1; transform: scale(1); }
              100% { opacity: 0; transform: scale(1.05); }
            }
            @keyframes pulse {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.08); }
            }
          `}</style>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 64, marginBottom: 8, animation: "pulse 0.6s ease infinite" }}>🎯</div>
            <div style={{ fontSize: 36, fontWeight: 900, color: "#00d4aa", fontFamily: "Georgia, serif", marginBottom: 8 }}>
              C'est un Match !
            </div>
            <div style={{ color: "#aaa", fontSize: 14, fontFamily: "monospace" }}>{matchAnimation.city} · {matchAnimation.financial.net_yield}% net</div>
            <div style={{ color: "#777", fontSize: 12, fontFamily: "monospace", marginTop: 8 }}>Un analyste vous contactera sous 48h</div>
          </div>
        </div>
      )}
    </div>
  );
}

function ActionBtn({ onClick, icon, color, bg, border, size }) {
  return (
    <button onClick={onClick} style={{
      width: size, height: size, borderRadius: "50%",
      background: bg, border: `1px solid ${border}`,
      color, fontSize: size * 0.4, cursor: "pointer",
      display: "flex", alignItems: "center", justifyContent: "center",
      transition: "transform 0.15s, box-shadow 0.15s",
      boxShadow: "none",
    }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.1)"; e.currentTarget.style.boxShadow = `0 0 20px ${color}30`; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "none"; }}
    >
      {icon}
    </button>
  );
}

function ProfilePanel() {
  return (
    <div style={{ padding: "0 20px 40px" }}>
      <h2 style={{ color: "#fff", fontSize: 22, fontFamily: "Georgia, serif", fontWeight: 700, margin: "0 0 20px" }}>Mon Profil Investisseur</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          { label: "Budget max", value: "300 000 €" },
          { label: "Rendement cible", value: "> 5% net" },
          { label: "Zones", value: "Bordeaux, Lyon, Toulouse" },
          { label: "Type fiscal", value: "LMNP Réel" },
          { label: "Apport disponible", value: "60 000 €" },
          { label: "Tolérance travaux", value: "Légers à modérés" },
        ].map((item) => (
          <div key={item.label} style={{
            background: "rgba(255,255,255,0.03)", borderRadius: 12,
            padding: "14px 16px", border: "1px solid rgba(255,255,255,0.06)",
            display: "flex", justifyContent: "space-between",
          }}>
            <span style={{ color: "#666", fontSize: 12, fontFamily: "monospace" }}>{item.label}</span>
            <span style={{ color: "#ddd", fontSize: 13, fontWeight: 600 }}>{item.value}</span>
          </div>
        ))}
      </div>
      <button style={{
        width: "100%", marginTop: 20,
        background: "linear-gradient(135deg, #00d4aa, #00a88a)",
        border: "none", borderRadius: 12, padding: "14px",
        color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
        fontFamily: "Georgia, serif",
      }}>
        Modifier mes préférences
      </button>
    </div>
  );
}