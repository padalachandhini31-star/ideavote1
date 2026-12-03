import { useEffect, useMemo, useState } from "react";
import "./index.css";
import BoardSidebar from "./components/BoardSidebar";
import DiscoverBoard from "./components/DiscoverBoard";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import LoginPage from "./components/LoginPage";
import { IdeaDetailModal, NewIdeaModal } from "./components/IdeaModals";
import {
  DEFAULT_BOARD_NAME,
  STATUSES,
  getAuthorMeta,
  normalizeCategory,
} from "./data/boardData";

const API_URL =
  import.meta.env.VITE_API_URL || "https://ideavote1.onrender.com/api/ideas";

const STORAGE_IDEAS_KEY = "ideavote_board_ideas_v2";
const STORAGE_VOTES_KEY = "ideavote_board_votes_v2";
const STORAGE_TITLE_KEY = "ideavote_board_title_v2";
const STORAGE_ACCOUNTS_KEY = "ideavote_accounts_v1";
const STORAGE_USER_KEY = "ideavote_current_user_v1";

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function hydrateIdea(raw, fallbackAuthor = "User", fallbackIndex = 0) {
  let parsedComments = raw.comments;
  if (!Array.isArray(parsedComments) && typeof raw.commentsJson === "string") {
    try {
      parsedComments = JSON.parse(raw.commentsJson);
    } catch {
      parsedComments = [];
    }
  }

  return {
    id: raw.id ?? Date.now() + fallbackIndex,
    title: raw.title || "Untitled idea",
    description: raw.description || "",
    category: normalizeCategory(raw.category),
    effort: raw.effort || "medium effort",
    status: raw.status || "New",
    votes: Number(raw.votes) || 0,
    author: raw.author || fallbackAuthor,
    commentCount:
      typeof raw.commentCount === "number"
        ? raw.commentCount
        : Array.isArray(parsedComments)
          ? parsedComments.length
          : 0,
    evaluations: Number(raw.evaluations) || 0,
    createdAt: raw.createdAt || new Date().toISOString().slice(0, 10),
    comments: Array.isArray(parsedComments) ? parsedComments : [],
  };
}

export default function App() {
  const [accounts, setAccounts] = useState(() =>
    safeReadJson(STORAGE_ACCOUNTS_KEY, [])
  );
  const [currentUser, setCurrentUser] = useState(() =>
    safeReadJson(STORAGE_USER_KEY, null)
  );

  const [viewMode, setViewMode] = useState("board"); // "board" | "dashboard"
  const [activeTab, setActiveTab] = useState("discover"); // "discover" | "my-ideas" | "leaderboard"
  const [boardTitle, setBoardTitle] = useState(
    () => localStorage.getItem(STORAGE_TITLE_KEY) || DEFAULT_BOARD_NAME
  );

  const [ideas, setIdeas] = useState(() => {
    const cached = safeReadJson(STORAGE_IDEAS_KEY, []);
    return Array.isArray(cached)
      ? cached.map((item, idx) => hydrateIdea(item, "User", idx))
      : [];
  });

  const [votedIds, setVotedIds] = useState(() =>
    safeReadJson(STORAGE_VOTES_KEY, [])
  );

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [sortBy, setSortBy] = useState("top");

  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedIdeaId, setSelectedIdeaId] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState("connecting");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage quota errors
    }
  }, [accounts]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_TITLE_KEY, boardTitle);
  }, [boardTitle]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_IDEAS_KEY, JSON.stringify(ideas));
    } catch {
      // Ignore storage quota errors
    }
  }, [ideas]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_VOTES_KEY, JSON.stringify(votedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [votedIds]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    async function syncBackend() {
      try {
        const res = await fetch(API_URL, { signal: controller.signal });
        if (!res.ok) throw new Error("Backend error");
        const data = await res.json();
        if (cancelled) return;

        if (Array.isArray(data) && data.length > 0) {
          const cached = safeReadJson(STORAGE_IDEAS_KEY, []);
          const cachedById = new Map(
            (Array.isArray(cached) ? cached : []).map((item) => [item.id, item])
          );

          const mergedBackend = data.map((item, idx) => {
            const match = cachedById.get(item.id);
            return hydrateIdea(
              {
                ...match,
                ...item,
                status: item.status || match?.status || "New",
                effort: item.effort || match?.effort || "medium effort",
                author: item.author || match?.author || "Community",
                commentCount: item.commentCount ?? match?.commentCount ?? 0,
                evaluations: item.evaluations ?? match?.evaluations ?? 0,
                comments: item.comments || match?.comments || [],
              },
              "Community",
              idx
            );
          });

          setIdeas(mergedBackend);
        }
        setBackendStatus("online");
      } catch {
        if (!cancelled) {
          setBackendStatus("offline");
        }
      } finally {
        clearTimeout(timer);
      }
    }

    syncBackend();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const selectedIdea = useMemo(
    () => ideas.find((i) => i.id === selectedIdeaId) || null,
    [ideas, selectedIdeaId]
  );

  const statusCounts = useMemo(() => {
    const counts = {};
    STATUSES.forEach((s) => {
      counts[s.name] = 0;
    });
    ideas.forEach((idea) => {
      const key = idea.status || "New";
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [ideas]);

  const contributors = useMemo(() => {
    const scores = {};
    ideas.forEach((idea) => {
      const author = (idea.author || "").trim();
      if (!author) return;
      scores[author] = (scores[author] || 0) + (idea.votes || 0);
    });
    return Object.entries(scores)
      .map(([name, score]) => ({
        name,
        score,
        ...getAuthorMeta(name),
      }))
      .sort((a, b) => b.score - a.score);
  }, [ideas]);

  const visibleIdeas = useMemo(() => {
    const query = search.trim().toLowerCase();
    return ideas
      .filter((idea) => {
        if (selectedCategory !== "All" && idea.category !== selectedCategory) {
          return false;
        }
        if (selectedStatus !== "All" && idea.status !== selectedStatus) {
          return false;
        }
        if (!query) return true;
        return `${idea.title} ${idea.description} ${idea.category} ${idea.author || ""}`
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return String(b.createdAt || b.id).localeCompare(
            String(a.createdAt || a.id)
          );
        }
        if (sortBy === "comments") {
          const bComments = b.commentCount ?? (b.comments?.length || 0);
          const aComments = a.commentCount ?? (a.comments?.length || 0);
          return bComments - aComments;
        }
        return (b.votes || 0) - (a.votes || 0);
      });
  }, [ideas, search, selectedCategory, selectedStatus, sortBy]);

  function handleLogin(account) {
    setCurrentUser({
      name: account.name,
      email: account.email,
      team: account.team || "Member",
      initials: account.initials,
      color: account.color,
    });
    setViewMode("board");
    setActiveTab("discover");
  }

  function handleRegister(newAccount) {
    setAccounts((prev) => [...prev, newAccount]);
    handleLogin(newAccount);
  }

  function handleLogout() {
    setCurrentUser(null);
    setViewMode("board");
    setSelectedIdeaId(null);
    setShowNewModal(false);
  }

  async function handleToggleVote(id) {
    const target = ideas.find((item) => item.id === id);
    if (!target) return;

    const alreadyVoted = votedIds.includes(id);
    const nextVotes = Math.max(0, (target.votes || 0) + (alreadyVoted ? -1 : 1));

    setIdeas((prev) =>
      prev.map((item) => (item.id === id ? { ...item, votes: nextVotes } : item))
    );
    setVotedIds((prev) =>
      alreadyVoted ? prev.filter((vId) => vId !== id) : [...prev, id]
    );

    if (backendStatus === "online") {
      try {
        await fetch(`${API_URL}/${id}/votes?votes=${nextVotes}`, {
          method: "PUT",
        });
      } catch {
        // Keep optimistic state
      }
    }
  }

  async function handleCreateIdea(payload) {
    const authorName = payload.author || currentUser?.name || "User";
    const localIdea = hydrateIdea(
      {
        id: Date.now(),
        ...payload,
        author: authorName,
        status: "New",
        votes: 1,
        commentCount: 0,
        evaluations: 0,
        createdAt: new Date().toISOString().slice(0, 10),
        comments: [],
      },
      authorName
    );

    let saved = localIdea;
    if (backendStatus === "online") {
      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: payload.title,
            category: payload.category,
            description: payload.description,
            votes: 1,
            status: "New",
            effort: payload.effort,
            author: authorName,
            commentCount: 0,
            evaluations: 0,
            commentsJson: "[]",
          }),
        });
        if (res.ok) {
          const json = await res.json();
          saved = hydrateIdea({ ...localIdea, ...json }, authorName);
        }
      } catch {
        // Fallback to localIdea
      }
    }

    setIdeas((prev) => [saved, ...prev]);
    setVotedIds((prev) => [...prev, saved.id]);
    setActiveTab("discover");
    setSelectedCategory("All");
    setSelectedStatus("All");
  }

  async function handleUpdateStatus(id, nextStatus) {
    setIdeas((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      )
    );

    if (backendStatus === "online") {
      try {
        await fetch(`${API_URL}/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        });
      } catch {
        // Keep local update
      }
    }
  }

  async function handleEvaluateIdea(id) {
    const target = ideas.find((item) => item.id === id);
    if (!target) return;
    const nextEval = (target.evaluations || 0) + 1;

    setIdeas((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, evaluations: nextEval } : item
      )
    );

    if (backendStatus === "online") {
      try {
        await fetch(`${API_URL}/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ evaluations: nextEval }),
        });
      } catch {
        // Keep local update
      }
    }
  }

  async function handleAddComment(id, text) {
    const newComment = {
      id: `c-${Date.now()}`,
      author: currentUser?.name || "User",
      text,
      time: "Just now",
    };

    let updatedComments = [];
    let updatedCount = 1;

    setIdeas((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        updatedComments = [...(item.comments || []), newComment];
        updatedCount = (item.commentCount ?? (item.comments?.length || 0)) + 1;
        return {
          ...item,
          comments: updatedComments,
          commentCount: updatedCount,
        };
      })
    );

    if (backendStatus === "online") {
      try {
        await fetch(`${API_URL}/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            commentCount: updatedCount,
            commentsJson: JSON.stringify(updatedComments),
          }),
        });
      } catch {
        // Keep local update
      }
    }
  }

  if (!currentUser) {
    return (
      <LoginPage
        boardTitle={boardTitle}
        accounts={accounts}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  return (
    <div className="app-root">
      {viewMode === "dashboard" ? (
        <AnalyticsDashboard
          ideas={ideas}
          boardTitle={boardTitle}
          setBoardTitle={setBoardTitle}
          currentUser={currentUser}
          onBackToBoard={() => setViewMode("board")}
          onLogout={handleLogout}
          onUpdateStatus={handleUpdateStatus}
          onEvaluateIdea={handleEvaluateIdea}
          onSelectIdea={(idea) => setSelectedIdeaId(idea.id)}
          contributors={contributors}
        />
      ) : (
        <div className="board-shell">
          <div className="mobile-board-bar">
            <button
              type="button"
              className="mobile-menu-trigger"
              onClick={() => setMobileSidebarOpen(true)}
            >
              ☰ {boardTitle}
            </button>
            <button
              type="button"
              className="share-idea-btn small"
              onClick={() => setShowNewModal(true)}
            >
              + Share
            </button>
          </div>

          <BoardSidebar
            boardTitle={boardTitle}
            currentUser={currentUser}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
            statusCounts={statusCounts}
            onOpenDashboard={() => setViewMode("dashboard")}
            onLogout={handleLogout}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />

          <main className="board-main-scroll">
            <DiscoverBoard
              currentUser={currentUser}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              ideas={ideas}
              visibleIdeas={visibleIdeas}
              votedIds={votedIds}
              onToggleVote={handleToggleVote}
              onOpenNewIdea={() => setShowNewModal(true)}
              onSelectIdea={(idea) => setSelectedIdeaId(idea.id)}
              search={search}
              setSearch={setSearch}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedStatus={selectedStatus}
              setSelectedStatus={setSelectedStatus}
              sortBy={sortBy}
              setSortBy={setSortBy}
              contributors={contributors}
              backendStatus={backendStatus}
            />
          </main>
        </div>
      )}

      <NewIdeaModal
        open={showNewModal}
        currentUser={currentUser}
        onClose={() => setShowNewModal(false)}
        onSubmit={handleCreateIdea}
      />

      <IdeaDetailModal
        idea={selectedIdea}
        currentUser={currentUser}
        voted={selectedIdea ? votedIds.includes(selectedIdea.id) : false}
        onClose={() => setSelectedIdeaId(null)}
        onToggleVote={handleToggleVote}
        onUpdateStatus={handleUpdateStatus}
        onAddComment={handleAddComment}
        onEvaluateIdea={handleEvaluateIdea}
      />
    </div>
  );
}
