export const DEFAULT_BOARD_NAME = "IdeaVote";

export const CATEGORIES = [
  {
    name: "Technology",
    color: "#7B4CE2",
    bg: "#F1EBFE",
    chartColor: "#9B8CC9",
  },
  {
    name: "Education",
    color: "#3B5BDB",
    bg: "#EBF0FF",
    chartColor: "#94C0EB",
  },
  {
    name: "Campus Life",
    color: "#D9A441",
    bg: "#FEF6E2",
    chartColor: "#D6A578",
  },
  {
    name: "Environment",
    color: "#65A379",
    bg: "#EAF5EE",
    chartColor: "#9ED9B0",
  },
  {
    name: "Productivity",
    color: "#D86859",
    bg: "#FCECE9",
    chartColor: "#D685A3",
  },
];

export const STATUSES = [
  {
    name: "New",
    dashboardLabel: "New ideas",
    color: "#6366F1",
    textColor: "#4F46E5",
    bg: "#EEF2FF",
    barColor: "#D685A3",
  },
  {
    name: "Trending",
    dashboardLabel: "First review",
    color: "#DF6B5A",
    textColor: "#C85646",
    bg: "#FDF0ED",
    barColor: "#D6A578",
  },
  {
    name: "Under review",
    dashboardLabel: "Business review",
    color: "#D99B26",
    textColor: "#A16207",
    bg: "#FEF7E6",
    barColor: "#94C0EB",
  },
  {
    name: "Accepted",
    dashboardLabel: "In progress",
    color: "#22A06B",
    textColor: "#15803D",
    bg: "#ECFDF3",
    barColor: "#A6DDB5",
  },
  {
    name: "Shipped",
    dashboardLabel: "Done",
    color: "#7C3AED",
    textColor: "#6D28D9",
    bg: "#F3E8FF",
    barColor: "#63686E",
  },
  {
    name: "Archived",
    dashboardLabel: "Archived for later use",
    color: "#64748B",
    textColor: "#475569",
    bg: "#F1F5F9",
    barColor: "#E6D48A",
  },
];

export const EFFORT_LEVELS = ["low effort", "medium effort", "high effort"];

export function getAuthorMeta(name = "User") {
  const clean = (name || "User").trim();
  const parts = clean.split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : clean.slice(0, 2).toUpperCase();
  const colors = [
    "#4F56E5",
    "#D86859",
    "#528E6C",
    "#7C4DFF",
    "#D97736",
    "#3B5BDB",
  ];
  const hash = clean.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return {
    initials: initials || "U",
    color: colors[hash % colors.length],
  };
}

export function normalizeCategory(cat) {
  if (!cat) return CATEGORIES[0].name;
  if (cat === "Transport") return "Campus Life";
  const found = CATEGORIES.find(
    (c) => c.name.toLowerCase() === String(cat).toLowerCase()
  );
  return found ? found.name : CATEGORIES[0].name;
}

export function getCategoryMeta(name) {
  const normalized = normalizeCategory(name);
  return CATEGORIES.find((c) => c.name === normalized) || CATEGORIES[0];
}

export function getStatusMeta(status) {
  return (
    STATUSES.find(
      (s) => s.name.toLowerCase() === String(status || "").toLowerCase()
    ) || STATUSES[0]
  );
}
