import {
  ArrowUpIcon,
  CommentBubbleIcon,
  FilterBarsIcon,
  PaperPlaneIcon,
  SearchIcon,
  SparkleOutlineIcon,
  StatusIcon,
} from "./Icons";
import {
  CATEGORIES,
  STATUSES,
  getAuthorMeta,
  getCategoryMeta,
  getStatusMeta,
} from "../data/boardData";

export default function DiscoverBoard({
  currentUser,
  activeTab,
  setActiveTab,
  ideas,
  visibleIdeas,
  votedIds,
  onToggleVote,
  onOpenNewIdea,
  onSelectIdea,
  search,
  setSearch,
  selectedCategory,
  setSelectedCategory,
  selectedStatus,
  setSelectedStatus,
  sortBy,
  setSortBy,
  contributors,
  backendStatus,
}) {
  const featuredIdea =
    ideas.find((item) => item.status === "Trending") ||
    [...ideas].sort((a, b) => (b.votes || 0) - (a.votes || 0))[0] ||
    null;

  const myIdeasList = ideas.filter(
    (item) =>
      (item.author || "").toLowerCase() === currentUser.name.toLowerCase() ||
      votedIds.includes(item.id)
  );

  const rankedIdeas = [...ideas].sort((a, b) => (b.votes || 0) - (a.votes || 0));

  const renderIdeaCard = (idea) => {
    const catMeta = getCategoryMeta(idea.category);
    const statusMeta = getStatusMeta(idea.status);
    const authorName = idea.author || currentUser.name;
    const authorMeta = getAuthorMeta(authorName);
    const hasVoted = votedIds.includes(idea.id);

    return (
      <article
        key={idea.id}
        className="sb-idea-card"
        style={{ borderLeftColor: catMeta.color }}
      >
        <div className="sb-upvote-col">
          <button
            type="button"
            className={`sb-upvote-btn ${hasVoted ? "voted" : ""}`}
            onClick={() => onToggleVote(idea.id)}
            aria-label={`Upvote ${idea.title}`}
            title={hasVoted ? "Remove upvote" : "Upvote idea"}
          >
            <ArrowUpIcon size={17} color="#FFFFFF" />
          </button>
          <span className="sb-upvote-count">{idea.votes || 0}</span>
        </div>

        <div className="sb-card-content">
          <button
            type="button"
            className="sb-card-title"
            onClick={() => onSelectIdea(idea)}
          >
            {idea.title}
          </button>
          <p className="sb-card-desc">{idea.description}</p>

          <div className="sb-card-meta">
            <span
              className="sb-category-pill"
              style={{ backgroundColor: catMeta.bg, color: catMeta.color }}
            >
              {catMeta.name}
            </span>
            <span className="sb-meta-dot">•</span>
            <span className="sb-effort-text">{idea.effort || "medium effort"}</span>
            <span className="sb-status-inline" style={{ color: statusMeta.textColor }}>
              <StatusIcon status={statusMeta.name} size={13} color={statusMeta.color} />
              <span>{statusMeta.name}</span>
            </span>
          </div>

          <div className="sb-card-footer">
            <div className="sb-author">
              <span
                className="sb-author-avatar"
                style={{ backgroundColor: authorMeta.color }}
              >
                {authorMeta.initials}
              </span>
              <span>{authorName}</span>
            </div>

            <button
              type="button"
              className="sb-comments-btn"
              onClick={() => onSelectIdea(idea)}
              aria-label={`View comments on ${idea.title}`}
            >
              <CommentBubbleIcon size={14} color="#667085" />
              <span>{idea.commentCount ?? (idea.comments?.length || 0)}</span>
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="board-workspace">
      <div className="board-main-col">
        <header className="board-header">
          <div>
            <h1>
              {activeTab === "discover" && "Ideas worth building"}
              {activeTab === "my-ideas" && "My ideas & activity"}
              {activeTab === "leaderboard" && "Community leaderboard"}
            </h1>
            <p>
              {activeTab === "discover" &&
                "Share ideas, upvote your favorites, and help shape what gets built next."}
              {activeTab === "my-ideas" &&
                `Ideas submitted or upvoted by ${currentUser.name} (${currentUser.team}).`}
              {activeTab === "leaderboard" &&
                "Top-voted ideas and contributors ranked by votes."}
            </p>
          </div>

          <div className="board-header-actions">
            {backendStatus === "offline" && (
              <span className="sync-pill offline" title="Saved in browser storage">
                Local mode
              </span>
            )}
            <button
              type="button"
              className="share-idea-btn"
              onClick={onOpenNewIdea}
            >
              + Share an idea
            </button>
          </div>
        </header>

        {activeTab === "discover" && (
          <>
            {featuredIdea ? (
              <section className="trending-banner" aria-label="Trending idea">
                <div className="trending-spark">
                  <SparkleOutlineIcon size={34} color="rgba(255,255,255,0.85)" />
                </div>

                <div className="trending-info">
                  <span className="trending-badge">TRENDING NOW</span>
                  <h2>{featuredIdea.title}</h2>
                  <p>{featuredIdea.description}</p>
                  <button
                    type="button"
                    className="view-idea-btn"
                    onClick={() => onSelectIdea(featuredIdea)}
                  >
                    View idea
                  </button>
                </div>

                <div className="trending-stats">
                  <div className="trending-stat-box">
                    <ArrowUpIcon size={18} color="#344054" />
                    <strong>{featuredIdea.votes || 0}</strong>
                    <span>upvotes</span>
                  </div>
                  <div className="trending-stat-box">
                    <CommentBubbleIcon size={18} color="#344054" />
                    <strong>
                      {featuredIdea.commentCount ??
                        (featuredIdea.comments?.length || 0)}
                    </strong>
                    <span>comments</span>
                  </div>
                </div>
              </section>
            ) : (
              <section className="trending-banner" aria-label="Welcome banner">
                <div className="trending-spark">
                  <SparkleOutlineIcon size={34} color="rgba(255,255,255,0.85)" />
                </div>

                <div className="trending-info">
                  <span className="trending-badge">GET STARTED</span>
                  <h2>Add the first idea to the board</h2>
                  <p>
                    Your top-voted or trending idea will automatically appear here.
                  </p>
                  <button
                    type="button"
                    className="view-idea-btn"
                    onClick={onOpenNewIdea}
                  >
                    + Share an idea
                  </button>
                </div>
              </section>
            )}

            <section className="filter-toolbar" aria-label="Idea filters">
              <div className="search-input-wrap">
                <SearchIcon size={15} color="#98A2B3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search ideas..."
                  aria-label="Search ideas"
                />
              </div>

              <div className="filter-controls">
                <span className="filter-label">
                  <FilterBarsIcon size={14} color="#475467" />
                  Filter
                </span>

                <select
                  aria-label="Filter by category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="All">All categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by status"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="All">All statuses</option>
                  {STATUSES.map((st) => (
                    <option key={st.name} value={st.name}>
                      {st.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort ideas"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="top">Sort: Top</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="comments">Sort: Discussed</option>
                </select>
              </div>
            </section>

            <section className="sb-ideas-grid">
              {visibleIdeas.map((idea) => renderIdeaCard(idea))}

              {visibleIdeas.length === 0 && (
                <div className="sb-empty-state">
                  <h3>
                    {ideas.length === 0
                      ? "No ideas submitted yet"
                      : "No matching ideas found"}
                  </h3>
                  <p>
                    {ideas.length === 0
                      ? "Click '+ Share an idea' to add your own idea and author name."
                      : "Try clearing your search or selecting a different category or status filter."}
                  </p>
                  {ideas.length === 0 ? (
                    <button
                      type="button"
                      className="share-idea-btn"
                      onClick={onOpenNewIdea}
                    >
                      + Share an idea
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="reset-filter-btn"
                      onClick={() => {
                        setSearch("");
                        setSelectedCategory("All");
                        setSelectedStatus("All");
                      }}
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === "my-ideas" && (
          <section className="sb-ideas-grid">
            {myIdeasList.map((idea) => renderIdeaCard(idea))}

            {myIdeasList.length === 0 && (
              <div className="sb-empty-state">
                <h3>You haven&apos;t shared or upvoted any ideas yet</h3>
                <p>Share your first idea to see it tracked here.</p>
                <button
                  type="button"
                  className="share-idea-btn"
                  onClick={onOpenNewIdea}
                >
                  + Share an idea
                </button>
              </div>
            )}
          </section>
        )}

        {activeTab === "leaderboard" && (
          <section className="leaderboard-panel">
            <div className="leaderboard-table-card">
              <div className="leaderboard-card-head">
                <h2>Top ranked ideas</h2>
                <span>{rankedIdeas.length} total ideas</span>
              </div>
              {rankedIdeas.length === 0 ? (
                <p className="empty-inline-text">
                  No ideas submitted yet. Add an idea to see the rankings.
                </p>
              ) : (
                <div className="leaderboard-rows">
                  {rankedIdeas.map((idea, idx) => {
                    const catMeta = getCategoryMeta(idea.category);
                    const statusMeta = getStatusMeta(idea.status);
                    const hasVoted = votedIds.includes(idea.id);
                    return (
                      <div key={idea.id} className="lb-row">
                        <span className={`lb-rank rank-${idx < 3 ? idx + 1 : "other"}`}>
                          {idx + 1}
                        </span>
                        <div className="lb-info">
                          <button
                            type="button"
                            className="lb-title"
                            onClick={() => onSelectIdea(idea)}
                          >
                            {idea.title}
                          </button>
                          <div className="lb-sub">
                            <span
                              className="sb-category-pill"
                              style={{
                                backgroundColor: catMeta.bg,
                                color: catMeta.color,
                              }}
                            >
                              {catMeta.name}
                            </span>
                            <span>by {idea.author || currentUser.name}</span>
                            <span
                              className="sb-status-inline"
                              style={{ color: statusMeta.textColor }}
                            >
                              <StatusIcon
                                status={statusMeta.name}
                                size={12}
                                color={statusMeta.color}
                              />
                              {statusMeta.name}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`lb-vote-pill ${hasVoted ? "voted" : ""}`}
                          onClick={() => onToggleVote(idea.id)}
                        >
                          <ArrowUpIcon
                            size={13}
                            color={hasVoted ? "#FFFFFF" : "#D46353"}
                          />
                          <span>{idea.votes || 0}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      <aside className="board-right-col">
        <div className="right-widget-card">
          <div className="widget-header">
            <h3>Top contributors</h3>
            <button
              type="button"
              className="widget-link"
              onClick={() => setActiveTab("leaderboard")}
            >
              View all
            </button>
          </div>
          {contributors.length === 0 ? (
            <p className="empty-inline-text">
              Contributors will appear here as ideas and votes are added.
            </p>
          ) : (
            <ol className="contributors-list">
              {contributors.slice(0, 5).map((person, index) => (
                <li key={person.name} className="contributor-row">
                  <span className="contributor-rank">{index + 1}</span>
                  <span
                    className="contributor-avatar"
                    style={{ backgroundColor: person.color }}
                  >
                    {person.initials}
                  </span>
                  <span className="contributor-name">{person.name}</span>
                  <strong className="contributor-score">
                    {person.score.toLocaleString()}
                  </strong>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="right-widget-card">
          <div className="widget-header">
            <h3>Category key</h3>
            {selectedCategory !== "All" && (
              <button
                type="button"
                className="widget-link"
                onClick={() => setSelectedCategory("All")}
              >
                Clear
              </button>
            )}
          </div>
          <ul className="category-key-list">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.name;
              return (
                <li key={cat.name}>
                  <button
                    type="button"
                    className={`category-key-btn ${active ? "active" : ""}`}
                    onClick={() => {
                      setActiveTab("discover");
                      setSelectedCategory((prev) =>
                        prev === cat.name ? "All" : cat.name
                      );
                    }}
                  >
                    <span
                      className="category-dot"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>{cat.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="spark-cta-card">
          <div className="spark-cta-icon">
            <PaperPlaneIcon size={26} color="#3A7754" />
          </div>
          <h3>Every idea sparks something great.</h3>
          <p>Your voice drives our future. Keep sharing!</p>
          <button
            type="button"
            className="see-my-ideas-btn"
            onClick={() => setActiveTab("my-ideas")}
          >
            See my ideas
          </button>
        </div>
      </aside>
    </div>
  );
}
