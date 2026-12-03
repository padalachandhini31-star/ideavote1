import { useState } from "react";
import { SparkBurstIcon } from "./Icons";
import { getAuthorMeta } from "../data/boardData";

export default function LoginPage({ boardTitle, accounts, onLogin, onRegister }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [team, setTeam] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (mode === "register") {
      if (!name.trim()) {
        setError("Please enter your name.");
        return;
      }
      if (password.length < 4) {
        setError("Password must be at least 4 characters.");
        return;
      }
      const exists = accounts.some(
        (acc) => acc.email.toLowerCase() === cleanEmail
      );
      if (exists) {
        setError("An account with this email already exists. Please sign in.");
        return;
      }
      const authorMeta = getAuthorMeta(name.trim());
      onRegister({
        name: name.trim(),
        email: cleanEmail,
        team: team.trim() || "Member",
        password,
        initials: authorMeta.initials,
        color: authorMeta.color,
      });
      return;
    }

    const found = accounts.find(
      (acc) => acc.email.toLowerCase() === cleanEmail
    );
    if (!found) {
      setError("No account found for that email. Create an account to get started.");
      return;
    }
    if (found.password !== password) {
      setError("Incorrect password. Please try again.");
      return;
    }
    onLogin(found);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <span className="brand-word">{boardTitle}</span>
          <span className="brand-spark">
            <SparkBurstIcon size={16} color="#DF6B5A" />
          </span>
        </div>

        <h1>
          {mode === "login"
            ? "Sign in to your board"
            : "Create your account"}
        </h1>
        <p className="login-subtitle">
          {mode === "login"
            ? "Share ideas, vote on favorites, and track progress in the dashboard."
            : "Join the board to submit your own ideas, upvote, and collaborate."}
        </p>

        <div className="login-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={`login-tab ${mode === "login" ? "active" : ""}`}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={`login-tab ${mode === "register" ? "active" : ""}`}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Create account
          </button>
        </div>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <div className="sb-field">
                <label htmlFor="login-name">Full name</label>
                <input
                  id="login-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  maxLength={50}
                  required
                />
              </div>

              <div className="sb-field">
                <label htmlFor="login-team">Team or role (optional)</label>
                <input
                  id="login-team"
                  type="text"
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  placeholder="e.g. Product, Engineering, Student"
                  maxLength={40}
                />
              </div>
            </>
          )}

          <div className="sb-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="sb-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              minLength={4}
              required
            />
          </div>

          <button type="submit" className="share-idea-btn login-submit-btn">
            {mode === "login" ? "Sign in" : "Create account & continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
