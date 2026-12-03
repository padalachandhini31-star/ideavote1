export function SparkBurstIcon({ size = 18, color = "#DF6B5A" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2V6M12 18V22M4.93 4.93L7.76 7.76M16.24 16.24L19.07 19.07M2 12H6M18 12H22M4.93 19.07L7.76 16.24M16.24 7.76L19.07 4.93"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SparkleOutlineIcon({ size = 28, color = "#FFFFFF" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HomeNavIcon({ size = 16, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 10.5L12 3L21 10.5V20C21 20.55 20.55 21 20 21H15V14H9V21H4C3.45 21 3 20.55 3 20V10.5Z"
        stroke={color}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BulbNavIcon({ size = 16, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 18H15M10 21H14M12 3C8.69 3 6 5.69 6 9C6 11.22 7.21 13.15 9 14.19V15.5C9 15.78 9.22 16 9.5 16H14.5C14.78 16 15 15.78 15 15.5V14.19C16.79 13.15 18 11.22 18 9C18 5.69 15.31 3 12 3Z"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TrophyNavIcon({ size = 16, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8 21H16M12 17V21M7 4H17V10C17 12.76 14.76 15 12 15C9.24 15 7 12.76 7 10V4ZM7 6H4V9C4 10.66 5.34 12 7 12M17 6H20V9C20 10.66 18.66 12 17 12"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChartLineIcon({ size = 16, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 17L9 11L13 15L21 7M21 7H16M21 7V12"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StatusIcon({ status, size = 14, color }) {
  switch (status) {
    case "New":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3L13.8 8.2L19 10L13.8 11.8L12 17L10.2 11.8L5 10L10.2 8.2L12 3Z"
            stroke={color || "#6366F1"}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "Trending":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8" stroke={color || "#DF6B5A"} strokeWidth="2" />
          <path
            d="M12 8V12L14.5 14.5"
            stroke={color || "#DF6B5A"}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "Under review":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M2 12C4.5 7.5 8 5.5 12 5.5C16 5.5 19.5 7.5 22 12C19.5 16.5 16 18.5 12 18.5C8 18.5 4.5 16.5 2 12Z"
            stroke={color || "#D99B26"}
            strokeWidth="2"
          />
          <circle cx="12" cy="12" r="2.5" fill={color || "#D99B26"} />
        </svg>
      );
    case "Accepted":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 13L9.5 17.5L19 7"
            stroke={color || "#22A06B"}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "Shipped":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M21 3L10 14M21 3L14 21L10 14L3 10L21 3Z"
            stroke={color || "#7C3AED"}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "Archived":
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="18" height="4" rx="1" stroke={color || "#64748B"} strokeWidth="2" />
          <path
            d="M5 8V19C5 19.55 5.45 20 6 20H18C18.55 20 19 19.55 19 19V8M10 12H14"
            stroke={color || "#64748B"}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function SearchIcon({ size = 15, color = "#98A2B3" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke={color} strokeWidth="2" />
      <path d="M20 20L16.2 16.2" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function FilterBarsIcon({ size = 15, color = "#475467" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 6H20M7 12H17M10 18H14" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function FunnelIcon({ size = 14, color = "#667085" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 5H21L14 13.5V19L10 21V13.5L3 5Z"
        fill={color}
      />
    </svg>
  );
}

export function ArrowUpIcon({ size = 16, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 19V5M12 5L6 11M12 5L18 11"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CommentBubbleIcon({ size = 14, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 12C21 16.42 16.97 20 12 20C10.37 20 8.84 19.61 7.52 18.93L3 20L4.16 16.17C3.42 14.94 3 13.52 3 12C3 7.58 7.03 4 12 4C16.97 4 21 7.58 21 12Z"
        stroke={color}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PaperPlaneIcon({ size = 24, color = "#3D7A57" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 3L10 14M21 3L14 21L10 14L3 10L21 3Z"
        stroke={color}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InfoCircleIcon({ size = 14, color = "#8E949E" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill={color} />
      <path d="M12 10.5V16.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="7.5" r="1.3" fill="#FFFFFF" />
    </svg>
  );
}

export function ChevronDownIcon({ size = 14, color = "#667085" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 9L12 15L18 9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DashboardNavIcon({ name, color = "#6E747D" }) {
  const s = 17;
  switch (name) {
    case "Dashboard":
      return <ChartLineIcon size={s} color={color} />;
    case "Reporting":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="5" y="4" width="14" height="17" rx="2" stroke={color} strokeWidth="2" />
          <path d="M9 4V2H15V4M9 10H15M9 14H15" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "Evaluation":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 20V10M12 20V5M18 20V13" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case "Appearance":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3C7.03 3 3 7.03 3 12C3 16.97 7.03 21 12 21C13.1 21 14 20.1 14 19C14 18.47 13.79 18 13.45 17.64C13.13 17.3 12.95 16.84 12.95 16.34C12.95 15.24 13.85 14.34 14.95 14.34H17.2C19.85 14.34 22 12.19 22 9.54C22 5.93 17.52 3 12 3Z"
            stroke={color}
            strokeWidth="1.9"
          />
          <circle cx="8" cy="11" r="1.2" fill={color} />
          <circle cx="11" cy="7.5" r="1.2" fill={color} />
          <circle cx="15.5" cy="8.5" r="1.2" fill={color} />
        </svg>
      );
    case "Automation":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 9H19L15 5M20 15H5L9 19"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "Settings":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" />
          <path
            d="M19.4 15A1.65 1.65 0 0 0 19.73 16.82L19.79 16.88A2 2 0 1 1 16.96 19.71L16.9 19.65A1.65 1.65 0 0 0 15.08 19.32A1.65 1.65 0 0 0 14.08 20.83V21A2 2 0 1 1 10.08 21V20.91A1.65 1.65 0 0 0 9 19.4A1.65 1.65 0 0 0 7.18 19.73L7.12 19.79A2 2 0 1 1 4.29 16.96L4.35 16.9A1.65 1.65 0 0 0 4.68 15.08A1.65 1.65 0 0 0 3.17 14.08H3A2 2 0 1 1 3 10.08H3.09A1.65 1.65 0 0 0 4.6 9A1.65 1.65 0 0 0 4.27 7.18L4.21 7.12A2 2 0 1 1 7.04 4.29L7.1 4.35A1.65 1.65 0 0 0 8.92 4.68H9A1.65 1.65 0 0 0 10 3.17V3A2 2 0 1 1 14 3V3.09A1.65 1.65 0 0 0 15 4.6A1.65 1.65 0 0 0 16.82 4.27L16.88 4.21A2 2 0 1 1 19.71 7.04L19.65 7.1A1.65 1.65 0 0 0 19.32 8.92V9A1.65 1.65 0 0 0 20.83 10H21A2 2 0 1 1 21 14H20.91A1.65 1.65 0 0 0 19.4 15Z"
            stroke={color}
            strokeWidth="1.7"
          />
        </svg>
      );
    case "Users":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8" r="4" fill={color} />
          <path d="M5 20C5 16.69 8.13 14 12 14C15.87 14 19 16.69 19 20" fill={color} />
        </svg>
      );
    case "Back":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M15 3H19C20.1 3 21 3.9 21 5V19C21 20.1 20.1 21 19 21H15M10 17L5 12M5 12L10 7M5 12H16"
            stroke={color}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
}
