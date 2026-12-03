import { useState } from "react";
import {
  BulbNavIcon,
  ChartLineIcon,
  ChevronDownIcon,
  HomeNavIcon,
  SparkBurstIcon,
  StatusIcon,
  TrophyNavIcon,
} from "./Icons";
import { STATUSES } from "../data/boardData";

export default function BoardSidebar({
  boardTitle,
  currentUser,
  activeTab,
  setActiveTab,
  selectedStatus,
  setSelectedStatus,
  statusCounts,
  onOpenDashboard,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems = [
    { id: "discover", label: "Discover", Icon: HomeNavIcon },
    { id: "my-ideas", label: "My ideas", Icon: BulbNavIcon },
    { id: "leaderboard", label: "Leaderboard", Icon: TrophyNavIcon },
  ];

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    if (tabId !== "discover") {
      setSelectedStatus("All");
    }
    onCloseMobile?.();
  };

  const handleStatusClick = (statusName) => {
    setActiveTab("discover");
    setSelectedStatus((prev) => (prev === statusName ? "All" : statusName));
    onCloseMobile?.();
  };

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside className={`board-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <button
            type="button"
            className="brand-lockup"
            onClick={() => handleNavClick("discover")}
          >
            <span className="brand-word">{boardTitle}</span>
            <span className="brand-spark">
              <SparkBurstIcon size={15} color="#DF6B5A" />
            </span>
          </button>

          <nav className="board-nav" aria-label="Primary navigation">
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`board-nav-item ${isActive ? "active" : ""}`}
                  onClick={() => handleNavClick(id)}
                >
                  <Icon size={16} color={isActive ? "#D46353" : "#667085"} />
                  <span>{label}</span>
                </button>
              );
            })}

            <button
              type="button"
              className="board-nav-item"
              onClick={() => {
                onOpenDashboard();
                onCloseMobile?.();
              }}
            >
              <ChartLineIcon size={16} color="#667085" />
              <span>Dashboard</span>
            </button>
          </nav>

          <div className="sidebar-divider" />

          <div className="status-section">
            <div className="sidebar-section-label">BOARD STATUS</div>
            <ul className="status-list">
              {STATUSES.map((status) => {
                const isSelected =
                  activeTab === "discover" && selectedStatus === status.name;
                return (
                  <li key={status.name}>
                    <button
                      type="button"
                      className={`status-row ${isSelected ? "active" : ""}`}
                      onClick={() => handleStatusClick(status.name)}
                    >
                      <span className="status-row-left">
                        <StatusIcon
                          status={status.name}
                          size={14}
                          color={status.color}
                        />
                        <span>{status.name}</span>
                      </span>
                      <span className="status-count">
                        {statusCounts[status.name] || 0}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="sidebar-user-wrap">
          {userMenuOpen && (
            <div className="user-popover">
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  handleNavClick("my-ideas");
                }}
              >
                My submitted ideas
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  onOpenDashboard();
                }}
              >
                Open Dashboard
              </button>
              <button
                type="button"
                className="popover-danger"
                onClick={() => {
                  setUserMenuOpen(false);
                  onLogout();
                }}
              >
                Sign out
              </button>
            </div>
          )}

          <button
            type="button"
            className="sidebar-user-card"
            onClick={() => setUserMenuOpen((prev) => !prev)}
          >
            <span
              className="user-avatar"
              style={{ backgroundColor: currentUser.color }}
            >
              {currentUser.initials}
            </span>
            <span className="user-meta">
              <strong>{currentUser.name}</strong>
              <small>{currentUser.team}</small>
            </span>
            <ChevronDownIcon size={14} color="#667085" />
          </button>
        </div>
      </aside>
    </>
  );
}
