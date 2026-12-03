import { useMemo, useState } from "react";
import {
  ChevronDownIcon,
  DashboardNavIcon,
  FunnelIcon,
  InfoCircleIcon,
} from "./Icons";
import {
  CATEGORIES,
  STATUSES,
  getAuthorMeta,
  getCategoryMeta,
  getStatusMeta,
} from "../data/boardData";

const DASHBOARD_NAV = [
  "Dashboard",
  "Reporting",
  "Evaluation",
  "Appearance",
  "Automation",
  "Settings",
  "Users",
];

function buildSmoothPath(points) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describePieSlice(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    cx,
    cy,
    "L",
    start.x,
    start.y,
    "A",
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    "Z",
  ].join(" ");
}

export default function AnalyticsDashboard({
  ideas,
  boardTitle,
  setBoardTitle,
  currentUser,
  onBackToBoard,
  onLogout,
  onUpdateStatus,
  onEvaluateIdea,
  onSelectIdea,
  contributors,
}) {
  const [section, setSection] = useState("Dashboard");
  const [timeRange, setTimeRange] = useState("Last Month");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [showTrendLine, setShowTrendLine] = useState(true);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [hoveredSlice, setHoveredSlice] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [autoRules, setAutoRules] = useState([
    {
      id: "auto-1",
      name: "Promote ideas with high votes to Trending",
      enabled: true,
    },
    {
      id: "auto-2",
      name: "Notify team when idea enters Under review",
      enabled: true,
    },
    {
      id: "auto-3",
      name: "Archive inactive ideas automatically",
      enabled: false,
    },
  ]);

  const filteredIdeas = useMemo(() => {
    const now = new Date();
    return ideas.filter((idea) => {
      if (
        filterCategory !== "All" &&
        getCategoryMeta(idea.category).name !== filterCategory
      ) {
        return false;
      }
      if (timeRange === "All Time" || !idea.createdAt) return true;
      const created = new Date(idea.createdAt);
      if (Number.isNaN(created.getTime())) return true;
      const diffDays = (now - created) / (1000 * 60 * 60 * 24);
      if (timeRange === "Last 7 Days") return diffDays <= 7;
      if (timeRange === "Last Month") return diffDays <= 31;
      return true;
    });
  }, [ideas, filterCategory, timeRange]);

  const activeFilterCount =
    (filterCategory !== "All" ? 1 : 0) + (timeRange !== "All Time" ? 1 : 0);

  const kpis = useMemo(() => {
    const ideasCount = filteredIdeas.length;
    const totalLikes = filteredIdeas.reduce((s, i) => s + (i.votes || 0), 0);
    const totalComments = filteredIdeas.reduce(
      (s, i) => s + (i.commentCount ?? (i.comments?.length || 0)),
      0
    );
    const totalEvaluations = filteredIdeas.reduce(
      (s, i) => s + (i.evaluations || 0),
      0
    );
    const uniqueUsers = new Set(
      filteredIdeas.map((i) => (i.author || "").trim()).filter(Boolean)
    ).size;

    const avgVotes = ideasCount > 0 ? Math.round(totalLikes / ideasCount) : 0;

    return [
      {
        value: ideasCount,
        badge: ideasCount > 0 ? `${ideasCount} active` : "0",
        up: ideasCount > 0,
        label: "new ideas",
      },
      {
        value: totalLikes,
        badge: ideasCount > 0 ? `${avgVotes} avg` : "0",
        up: totalLikes > 0,
        label: "new likes",
      },
      {
        value: totalComments,
        badge: totalComments > 0 ? "active" : "0",
        up: totalComments > 0,
        label: "new comments",
      },
      {
        value: totalEvaluations,
        badge: totalEvaluations > 0 ? "reviewed" : "0",
        up: totalEvaluations > 0,
        label: "new evaluations",
      },
      {
        value: uniqueUsers,
        badge: uniqueUsers > 0 ? "contributors" : "0",
        up: uniqueUsers > 0,
        label: "unique users",
      },
    ];
  }, [filteredIdeas]);

  const statusChartData = useMemo(() => {
    return STATUSES.map((st) => {
      const matching = filteredIdeas.filter((i) => i.status === st.name);
      const count = matching.length;
      const votesSum = matching.reduce((s, i) => s + (i.votes || 0), 0);
      return {
        name: st.dashboardLabel,
        boardStatus: st.name,
        color: st.barColor,
        value: count,
        votesSum,
      };
    });
  }, [filteredIdeas]);

  const maxStatusCount = Math.max(
    5,
    ...statusChartData.map((d) => d.value)
  );
  const yMax = Math.ceil(maxStatusCount / 5) * 5;
  const yTicks = Array.from({ length: 6 }, (_, i) => Math.round((yMax * i) / 5));

  const statusPoints = statusChartData.map((d, idx) => {
    const x = 92 + idx * 126;
    const y = 210 - (d.value / yMax) * 175;
    return { x, y, value: d.value, label: d.name };
  });

  const weeklyChart = useMemo(() => {
    const labels =
      timeRange === "Last 7 Days"
        ? ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Today"]
        : ["Period 1", "Period 2", "Period 3", "Period 4", "Latest"];
    const buckets = labels.length;
    const ideaCounts = new Array(buckets).fill(0);
    const voteCounts = new Array(buckets).fill(0);
    const commentCounts = new Array(buckets).fill(0);
    const evalCounts = new Array(buckets).fill(0);

    filteredIdeas.forEach((idea, idx) => {
      const bucketIdx =
        filteredIdeas.length <= 1
          ? buckets - 1
          : Math.min(buckets - 1, Math.floor((idx * buckets) / filteredIdeas.length));
      ideaCounts[bucketIdx] += 1;
      voteCounts[bucketIdx] += idea.votes || 0;
      commentCounts[bucketIdx] += idea.commentCount ?? (idea.comments?.length || 0);
      evalCounts[bucketIdx] += idea.evaluations || 0;
    });

    const series = [
      { name: "Likes", color: "#D6A578", values: voteCounts },
      { name: "Evaluations", color: "#3B424D", values: evalCounts },
      { name: "Comments", color: "#94C0EB", values: commentCounts },
      { name: "Ideas", color: "#D685A3", values: ideaCounts },
    ];

    const maxVal = Math.max(
      5,
      ...series.flatMap((s) => s.values)
    );
    const scaleMax = Math.ceil(maxVal / 5) * 5;

    return { labels, series, scaleMax };
  }, [filteredIdeas, timeRange]);

  const categorySlices = useMemo(() => {
    const total = Math.max(1, filteredIdeas.length);
    const counts = CATEGORIES.map((cat) => {
      const count = filteredIdeas.filter(
        (i) => getCategoryMeta(i.category).name === cat.name
      ).length;
      return {
        name: cat.name,
        color: cat.chartColor,
        count,
        percent: Math.round((count / total) * 100),
      };
    }).filter((c) => c.count > 0);

    const activeTotal = Math.max(
      1,
      counts.reduce((sum, item) => sum + item.count, 0)
    );
    return counts.reduce((acc, item) => {
      const startAngle = acc.length > 0 ? acc[acc.length - 1].endAngle : 0;
      const sliceAngle = (item.count / activeTotal) * 360;
      acc.push({
        ...item,
        startAngle,
        endAngle: startAngle + sliceAngle,
      });
      return acc;
    }, []);
  }, [filteredIdeas]);

  const todayLabel = new Date().toISOString().slice(0, 10);

  const exportCsv = () => {
    const rows = [
      ["ID", "Title", "Category", "Status", "Effort", "Author", "Votes", "Comments"],
      ...filteredIdeas.map((i) => [
        i.id,
        `"${(i.title || "").replace(/"/g, '""')}"`,
        getCategoryMeta(i.category).name,
        i.status,
        i.effort || "medium effort",
        i.author || currentUser.name,
        i.votes || 0,
        i.commentCount ?? (i.comments?.length || 0),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${boardTitle.toLowerCase().replace(/\s+/g, "-")}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dash-shell">
      {mobileMenuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside className={`dash-sidebar ${mobileMenuOpen ? "open" : ""}`}>
        <div>
          <div className="dash-workspace-card">
            <span className="dash-bars-logo" aria-hidden="true">
              <i />
              <i />
            </span>
            <span className="dash-workspace-name" title={boardTitle}>
              {boardTitle}
            </span>
            <ChevronDownIcon size={14} color="#667085" />
          </div>

          <nav className="dash-nav" aria-label="Dashboard navigation">
            {DASHBOARD_NAV.map((item) => {
              const active = section === item;
              return (
                <button
                  key={item}
                  type="button"
                  className={`dash-nav-item ${active ? "active" : ""}`}
                  onClick={() => {
                    setSection(item);
                    setMobileMenuOpen(false);
                  }}
                >
                  <DashboardNavIcon
                    name={item}
                    color={active ? "#5EA3D0" : "#6E747D"}
                  />
                  <span>{item}</span>
                  {item === "Settings" && (
                    <span className="dash-chevron-end">
                      <ChevronDownIcon size={13} color="#6E747D" />
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="dash-sidebar-bottom">
          <button
            type="button"
            className="dash-back-btn"
            onClick={onBackToBoard}
          >
            <DashboardNavIcon name="Back" color="#8D939C" />
            <span>Back to board</span>
          </button>

          <div className="dash-utility-row">
            <button
              type="button"
              className="dash-util-icon"
              title="Board reports"
              onClick={() => setSection("Reporting")}
            >
              <DashboardNavIcon name="Reporting" color="#9AA0A8" />
            </button>
            <button
              type="button"
              className="dash-help-btn"
              title="Sign out"
              onClick={onLogout}
            >
              ⎋
            </button>
            <span
              className="dash-user-dot"
              style={{ backgroundColor: currentUser.color }}
              title={`${currentUser.name} (${currentUser.team})`}
            >
              {currentUser.initials}
            </span>
          </div>
        </div>
      </aside>

      <main className="dash-main">
        <div className="dash-topbar">
          <button
            type="button"
            className="mobile-menu-trigger"
            onClick={() => setMobileMenuOpen(true)}
          >
            ☰ Menu
          </button>

          <div className="dash-topbar-right">
            <select
              className="dash-period-select"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              aria-label="Select dashboard timeframe"
            >
              <option value="Last Month">Last Month</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="All Time">All Time</option>
            </select>

            <div className="dash-filter-wrap">
              <button
                type="button"
                className="dash-filters-btn"
                onClick={() => setFilterOpen((prev) => !prev)}
              >
                <FunnelIcon size={13} color="#667085" />
                <span>Filters</span>
                <span className="dash-filter-badge">{activeFilterCount}</span>
              </button>

              {filterOpen && (
                <div className="dash-filter-popover">
                  <label htmlFor="dash-cat-filter">Category</label>
                  <select
                    id="dash-cat-filter"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="All">All categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="dash-popover-close"
                    onClick={() => setFilterOpen(false)}
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {section === "Dashboard" && (
          <div className="dash-grid">
            <section className="dash-card dash-overview-card">
              <div className="dash-card-head">
                <div className="dash-card-title-row">
                  <h2>Board overview</h2>
                  <InfoCircleIcon size={14} color="#8E949E" />
                </div>
                <span className="dash-card-subtitle">{timeRange}</span>
              </div>

              <div className="dash-kpi-grid">
                {kpis.map((kpi) => (
                  <div key={kpi.label} className="dash-kpi-item">
                    <div className="dash-kpi-top">
                      <strong className="dash-kpi-num">{kpi.value}</strong>
                      <span
                        className={`dash-kpi-delta ${kpi.up ? "up" : "muted"}`}
                      >
                        {kpi.up ? "▲" : "•"} {kpi.badge}
                      </span>
                    </div>
                    <span className="dash-kpi-label">{kpi.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="dash-card dash-process-card">
              <div className="dash-card-head">
                <div className="dash-card-title-row">
                  <h2>Current status of the ideation process</h2>
                  <InfoCircleIcon size={14} color="#8E949E" />
                </div>
                <span className="dash-card-subtitle">{todayLabel}</span>
                <button
                  type="button"
                  className="dash-trend-toggle"
                  onClick={() => setShowTrendLine((prev) => !prev)}
                  title={showTrendLine ? "Hide trend line" : "Show trend line"}
                >
                  {showTrendLine ? "Hide line" : "Show line"}
                </button>
              </div>

              <div className="dash-chart-wrap">
                <svg
                  viewBox="0 0 820 250"
                  className="dash-svg-chart"
                  role="img"
                  aria-label="Current status of the ideation process bar and line chart"
                >
                  {yTicks.map((tick) => {
                    const y = 210 - (tick / yMax) * 175;
                    return (
                      <g key={tick}>
                        <line
                          x1="44"
                          y1={y}
                          x2="795"
                          y2={y}
                          stroke="#F1F3F5"
                          strokeWidth="1"
                        />
                        <text
                          x="36"
                          y={y + 4}
                          textAnchor="end"
                          fontSize="10"
                          fill="#8D939C"
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}

                  <line
                    x1="44"
                    y1="28"
                    x2="44"
                    y2="210"
                    stroke="#E5E7EB"
                    strokeWidth="1"
                  />
                  <line
                    x1="44"
                    y1="210"
                    x2="795"
                    y2="210"
                    stroke="#E5E7EB"
                    strokeWidth="1"
                  />

                  {statusChartData.map((bar, idx) => {
                    const barWidth = 76;
                    const x = 54 + idx * 126;
                    const barHeight =
                      bar.value === 0 ? 2 : Math.max(6, (bar.value / yMax) * 175);
                    const y = 210 - barHeight;
                    const isHover = hoveredBar === idx;

                    return (
                      <g
                        key={bar.name}
                        onMouseEnter={() => setHoveredBar(idx)}
                        onMouseLeave={() => setHoveredBar(null)}
                        style={{ cursor: "pointer" }}
                      >
                        <rect
                          x={x}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          fill={bar.color}
                          opacity={bar.value === 0 ? 0.35 : isHover ? 1 : 0.92}
                          rx="2"
                        />
                        <text
                          x={x + barWidth / 2}
                          y="230"
                          textAnchor="middle"
                          fontSize="10"
                          fill="#7A8089"
                        >
                          {bar.name}
                        </text>
                        {isHover && (
                          <g>
                            <rect
                              x={x + barWidth / 2 - 48}
                              y={Math.max(4, y - 30)}
                              width="96"
                              height="22"
                              rx="4"
                              fill="#1F2937"
                            />
                            <text
                              x={x + barWidth / 2}
                              y={Math.max(19, y - 15)}
                              textAnchor="middle"
                              fontSize="10"
                              fill="#FFFFFF"
                              fontWeight="600"
                            >
                              {bar.value} ideas ({bar.votesSum} votes)
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {showTrendLine && filteredIdeas.length > 0 && (
                    <g>
                      <path
                        d={buildSmoothPath(statusPoints)}
                        fill="none"
                        stroke="#8B919A"
                        strokeWidth="1.5"
                      />
                      {statusPoints.map((pt, idx) => (
                        <circle
                          key={idx}
                          cx={pt.x}
                          cy={pt.y}
                          r="3.2"
                          fill="#6E747D"
                        />
                      ))}
                    </g>
                  )}
                </svg>
              </div>
            </section>

            <div className="dash-bottom-row">
              <section className="dash-card">
                <div className="dash-card-head">
                  <div className="dash-card-title-row">
                    <h2>Weekly activity</h2>
                    <InfoCircleIcon size={14} color="#8E949E" />
                  </div>
                  <span className="dash-card-subtitle">{timeRange}</span>
                </div>

                <svg
                  viewBox="0 0 420 225"
                  className="dash-svg-chart"
                  role="img"
                  aria-label="Weekly activity line chart"
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                    const tick = Math.round(weeklyChart.scaleMax * ratio);
                    const y = 190 - ratio * 155;
                    return (
                      <g key={ratio}>
                        <line
                          x1="34"
                          y1={y}
                          x2="400"
                          y2={y}
                          stroke="#F1F3F5"
                          strokeWidth="1"
                        />
                        <text
                          x="28"
                          y={y + 4}
                          textAnchor="end"
                          fontSize="9.5"
                          fill="#8D939C"
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}
                  <line
                    x1="34"
                    y1="25"
                    x2="34"
                    y2="190"
                    stroke="#E5E7EB"
                    strokeWidth="1"
                  />
                  <line
                    x1="34"
                    y1="190"
                    x2="400"
                    y2="190"
                    stroke="#E5E7EB"
                    strokeWidth="1"
                  />

                  {weeklyChart.labels.map((lbl, idx) => {
                    const x =
                      48 +
                      (idx * 340) / Math.max(1, weeklyChart.labels.length - 1);
                    return (
                      <text
                        key={lbl}
                        x={x}
                        y="210"
                        textAnchor="middle"
                        fontSize="9.5"
                        fill="#8D939C"
                      >
                        {lbl}
                      </text>
                    );
                  })}

                  {weeklyChart.series.map((s) => {
                    const pts = s.values.map((val, idx) => ({
                      x:
                        48 +
                        (idx * 340) / Math.max(1, weeklyChart.labels.length - 1),
                      y: 190 - (val / weeklyChart.scaleMax) * 155,
                    }));
                    const pathD = pts
                      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
                      .join(" ");
                    return (
                      <g key={s.name}>
                        <path
                          d={pathD}
                          fill="none"
                          stroke={s.color}
                          strokeWidth="1.7"
                        />
                        {pts.map((p, i) => (
                          <circle
                            key={i}
                            cx={p.x}
                            cy={p.y}
                            r="2.8"
                            fill={s.color}
                          />
                        ))}
                      </g>
                    );
                  })}
                </svg>

                <div className="dash-mini-legend">
                  {weeklyChart.series.map((s) => (
                    <span key={s.name}>
                      <i style={{ backgroundColor: s.color }} />
                      {s.name}
                    </span>
                  ))}
                </div>
              </section>

              <section className="dash-card">
                <div className="dash-card-head">
                  <div className="dash-card-title-row">
                    <h2>Ideas by category</h2>
                    <InfoCircleIcon size={14} color="#8E949E" />
                  </div>
                  <span className="dash-card-subtitle">{timeRange}</span>
                </div>

                {categorySlices.length === 0 ? (
                  <div className="dash-empty-chart">
                    No ideas yet. Add ideas on the board to see category distribution.
                  </div>
                ) : (
                  <div className="dash-pie-layout">
                    <svg
                      viewBox="0 0 220 220"
                      className="dash-pie-svg"
                      role="img"
                      aria-label="Ideas by category pie chart"
                    >
                      {categorySlices.length === 1 ? (
                        <circle
                          cx="110"
                          cy="110"
                          r="86"
                          fill={categorySlices[0].color}
                        />
                      ) : (
                        categorySlices.map((slice, idx) => (
                          <path
                            key={slice.name}
                            d={describePieSlice(
                              110,
                              110,
                              hoveredSlice === idx ? 90 : 86,
                              slice.startAngle,
                              slice.endAngle
                            )}
                            fill={slice.color}
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                            style={{ cursor: "pointer", transition: "all 0.15s ease" }}
                            onMouseEnter={() => setHoveredSlice(idx)}
                            onMouseLeave={() => setHoveredSlice(null)}
                          />
                        ))
                      )}
                    </svg>

                    <ul className="dash-pie-legend">
                      {categorySlices.map((slice, idx) => (
                        <li
                          key={slice.name}
                          className={hoveredSlice === idx ? "active" : ""}
                          onMouseEnter={() => setHoveredSlice(idx)}
                          onMouseLeave={() => setHoveredSlice(null)}
                        >
                          <span
                            className="dash-legend-dot"
                            style={{ backgroundColor: slice.color }}
                          />
                          <span className="dash-legend-name">{slice.name}</span>
                          <strong>
                            {slice.count} ({slice.percent}%)
                          </strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {section === "Reporting" && (
          <section className="dash-card dash-subpage">
            <div className="dash-subpage-head">
              <div>
                <h2>Idea Reporting & Export</h2>
                <p>Complete breakdown of all ideas currently in {boardTitle}.</p>
              </div>
              <button type="button" className="share-idea-btn" onClick={exportCsv}>
                Export CSV
              </button>
            </div>

            {filteredIdeas.length === 0 ? (
              <p className="empty-inline-text">No ideas to report yet.</p>
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>Idea</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Author</th>
                      <th>Votes</th>
                      <th>Comments</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIdeas.map((idea) => {
                      const cat = getCategoryMeta(idea.category);
                      const st = getStatusMeta(idea.status);
                      return (
                        <tr key={idea.id}>
                          <td>
                            <button
                              type="button"
                              className="dash-table-link"
                              onClick={() => onSelectIdea(idea)}
                            >
                              {idea.title}
                            </button>
                          </td>
                          <td>
                            <span
                              className="sb-category-pill"
                              style={{ backgroundColor: cat.bg, color: cat.color }}
                            >
                              {cat.name}
                            </span>
                          </td>
                          <td>
                            <span style={{ color: st.textColor, fontWeight: 600 }}>
                              {st.name}
                            </span>
                          </td>
                          <td>{idea.author || currentUser.name}</td>
                          <td>{idea.votes || 0}</td>
                          <td>{idea.commentCount ?? (idea.comments?.length || 0)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {section === "Evaluation" && (
          <section className="dash-card dash-subpage">
            <div className="dash-subpage-head">
              <div>
                <h2>Idea Evaluation & Triage</h2>
                <p>Update stage statuses and record evaluations.</p>
              </div>
            </div>

            {filteredIdeas.length === 0 ? (
              <p className="empty-inline-text">No ideas available to evaluate yet.</p>
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>Idea</th>
                      <th>Votes</th>
                      <th>Stage Status</th>
                      <th>Evaluations</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIdeas.map((idea) => (
                      <tr key={idea.id}>
                        <td>
                          <button
                            type="button"
                            className="dash-table-link"
                            onClick={() => onSelectIdea(idea)}
                          >
                            {idea.title}
                          </button>
                        </td>
                        <td>{idea.votes || 0}</td>
                        <td>
                          <select
                            className="dash-inline-select"
                            value={idea.status}
                            onChange={(e) => onUpdateStatus(idea.id, e.target.value)}
                          >
                            {STATUSES.map((s) => (
                              <option key={s.name} value={s.name}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>{idea.evaluations || 0}</td>
                        <td>
                          <button
                            type="button"
                            className="dash-eval-btn"
                            onClick={() => onEvaluateIdea(idea.id)}
                          >
                            +1 Evaluate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {section === "Appearance" && (
          <section className="dash-card dash-subpage">
            <div className="dash-subpage-head">
              <div>
                <h2>Appearance & Branding</h2>
                <p>Customize how the board appears in the sidebar.</p>
              </div>
            </div>
            <div className="dash-settings-form">
              <label htmlFor="board-title-input">Board Title</label>
              <input
                id="board-title-input"
                type="text"
                value={boardTitle}
                onChange={(e) => setBoardTitle(e.target.value)}
                maxLength={24}
              />
              <p className="dash-helper-text">
                Updates the sidebar brand title across the app.
              </p>
            </div>
          </section>
        )}

        {section === "Automation" && (
          <section className="dash-card dash-subpage">
            <div className="dash-subpage-head">
              <div>
                <h2>Workflow Automation</h2>
                <p>Configure automatic status transitions and notifications.</p>
              </div>
            </div>
            <div className="dash-automation-list">
              {autoRules.map((rule) => (
                <label key={rule.id} className="dash-automation-row">
                  <span>{rule.name}</span>
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={() =>
                      setAutoRules((prev) =>
                        prev.map((r) =>
                          r.id === rule.id ? { ...r, enabled: !r.enabled } : r
                        )
                      )
                    }
                  />
                </label>
              ))}
            </div>
          </section>
        )}

        {section === "Settings" && (
          <section className="dash-card dash-subpage">
            <div className="dash-subpage-head">
              <div>
                <h2>Board Settings</h2>
                <p>Summary for {boardTitle}.</p>
              </div>
            </div>
            <div className="dash-settings-summary">
              <div>
                <strong>Board title</strong>
                <span>{boardTitle}</span>
              </div>
              <div>
                <strong>Total ideas tracked</strong>
                <span>{ideas.length}</span>
              </div>
              <div>
                <strong>Categories enabled</strong>
                <span>{CATEGORIES.map((c) => c.name).join(", ")}</span>
              </div>
            </div>
          </section>
        )}

        {section === "Users" && (
          <section className="dash-card dash-subpage">
            <div className="dash-subpage-head">
              <div>
                <h2>Contributors & Users</h2>
                <p>Signed-in user and contributors with submitted ideas.</p>
              </div>
            </div>
            {contributors.length === 0 ? (
              <p className="empty-inline-text">
                No contributors recorded yet. Signed in as {currentUser.name} ({currentUser.email}).
              </p>
            ) : (
              <div className="dash-users-grid">
                {contributors.map((member) => {
                  const meta = getAuthorMeta(member.name);
                  return (
                    <div key={member.name} className="dash-user-tile">
                      <span
                        className="contributor-avatar"
                        style={{ backgroundColor: meta.color }}
                      >
                        {meta.initials}
                      </span>
                      <div>
                        <strong>{member.name}</strong>
                        <small>{member.score.toLocaleString()} total votes</small>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
