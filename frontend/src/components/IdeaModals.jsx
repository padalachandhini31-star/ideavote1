import { useState } from "react";
import { ArrowUpIcon, CommentBubbleIcon, StatusIcon } from "./Icons";
import {
  CATEGORIES,
  EFFORT_LEVELS,
  STATUSES,
  getAuthorMeta,
  getCategoryMeta,
  getStatusMeta,
} from "../data/boardData";

export function NewIdeaModal({ open, currentUser, onClose, onSubmit }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0].name);
  const [effort, setEffort] = useState("medium effort");
  const [author, setAuthor] = useState(currentUser.name);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        category,
        effort,
        author: author.trim() || currentUser.name,
        description: description.trim(),
      });
      setTitle("");
      setCategory(CATEGORIES[0].name);
      setEffort("medium effort");
      setAuthor(currentUser.name);
      setDescription("");
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="sb-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="sb-modal" onSubmit={handleSubmit}>
        <button
          type="button"
          className="sb-modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          ×
        </button>

        <span className="sb-modal-eyebrow">NEW IDEA</span>
        <h2>Share an idea</h2>
        <p className="sb-modal-sub">
          Add your idea and name so others can vote and comment.
        </p>

        <div className="sb-field">
          <label htmlFor="new-idea-title">Idea title</label>
          <input
            id="new-idea-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter idea title"
            maxLength={80}
            required
          />
        </div>

        <div className="sb-field-row">
          <div className="sb-field">
            <label htmlFor="new-idea-category">Category</label>
            <select
              id="new-idea-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sb-field">
            <label htmlFor="new-idea-effort">Estimated effort</label>
            <select
              id="new-idea-effort"
              value={effort}
              onChange={(e) => setEffort(e.target.value)}
            >
              {EFFORT_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="sb-field">
          <label htmlFor="new-idea-author">Author name</label>
          <input
            id="new-idea-author"
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Enter author name"
            maxLength={40}
            required
          />
        </div>

        <div className="sb-field">
          <label htmlFor="new-idea-desc">Description</label>
          <textarea
            id="new-idea-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your idea..."
            maxLength={500}
            required
          />
        </div>

        <div className="sb-modal-actions">
          <button type="button" className="sb-btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="share-idea-btn"
            disabled={submitting}
          >
            {submitting ? "Publishing..." : "Publish idea"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function IdeaDetailModal({
  idea,
  currentUser,
  voted,
  onClose,
  onToggleVote,
  onUpdateStatus,
  onAddComment,
  onEvaluateIdea,
}) {
  const [commentText, setCommentText] = useState("");

  if (!idea) return null;

  const catMeta = getCategoryMeta(idea.category);
  const statusMeta = getStatusMeta(idea.status);
  const authorName = idea.author || currentUser.name;
  const authorMeta = getAuthorMeta(authorName);
  const comments = idea.comments || [];

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(idea.id, commentText.trim());
    setCommentText("");
  };

  return (
    <div
      className="sb-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sb-modal sb-detail-modal">
        <button
          type="button"
          className="sb-modal-close"
          onClick={onClose}
          aria-label="Close detail view"
        >
          ×
        </button>

        <div className="detail-top-badges">
          <span
            className="sb-category-pill"
            style={{ backgroundColor: catMeta.bg, color: catMeta.color }}
          >
            {catMeta.name}
          </span>
          <span className="sb-effort-text">{idea.effort || "medium effort"}</span>
          <span
            className="detail-status-pill"
            style={{
              backgroundColor: statusMeta.bg,
              color: statusMeta.textColor,
            }}
          >
            <StatusIcon status={statusMeta.name} size={13} color={statusMeta.color} />
            {statusMeta.name}
          </span>
        </div>

        <h2 className="detail-title">{idea.title}</h2>
        <p className="detail-desc">{idea.description}</p>

        <div className="detail-action-bar">
          <div className="sb-author">
            <span
              className="sb-author-avatar"
              style={{ backgroundColor: authorMeta.color }}
            >
              {authorMeta.initials}
            </span>
            <div>
              <strong>{authorName}</strong>
              <small className="detail-date">
                {idea.createdAt || "Recently added"}
              </small>
            </div>
          </div>

          <div className="detail-controls">
            <select
              aria-label="Change idea status"
              className="detail-status-select"
              value={idea.status}
              onChange={(e) => onUpdateStatus(idea.id, e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s.name} value={s.name}>
                  Status: {s.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="dash-eval-btn"
              onClick={() => onEvaluateIdea(idea.id)}
            >
              Evaluate ({idea.evaluations || 0})
            </button>

            <button
              type="button"
              className={`detail-vote-btn ${voted ? "voted" : ""}`}
              onClick={() => onToggleVote(idea.id)}
            >
              <ArrowUpIcon size={15} color={voted ? "#FFFFFF" : "#D46353"} />
              <span>{idea.votes || 0}</span>
            </button>
          </div>
        </div>

        <div className="detail-comments-section">
          <div className="detail-comments-head">
            <CommentBubbleIcon size={15} color="#475467" />
            <h3>
              Discussion ({idea.commentCount ?? comments.length})
            </h3>
          </div>

          <div className="detail-comments-list">
            {comments.length === 0 ? (
              <p className="detail-no-comments">
                No comments yet. Share your thoughts below!
              </p>
            ) : (
              comments.map((c) => {
                const cAuthor = getAuthorMeta(c.author);
                return (
                  <div key={c.id} className="detail-comment-item">
                    <span
                      className="sb-author-avatar"
                      style={{ backgroundColor: cAuthor.color }}
                    >
                      {cAuthor.initials}
                    </span>
                    <div className="detail-comment-body">
                      <div className="detail-comment-meta">
                        <strong>{c.author}</strong>
                        <span>{c.time}</span>
                      </div>
                      <p>{c.text}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form className="detail-comment-form" onSubmit={handleCommentSubmit}>
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment to this idea..."
              maxLength={300}
            />
            <button type="submit" className="share-idea-btn">
              Comment
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
