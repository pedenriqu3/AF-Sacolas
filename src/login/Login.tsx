import React, { useEffect, useState } from "react";
import "../login.css";
import defaultLogo from "../assets/logo-af.png";

interface LoginProps {
  onClose?: () => void;
  onRegister?: () => void;
  onForgotPassword?: () => void;
  onLogin?: (data: { email: string; password?: string }) => Promise<{ ok: boolean; error?: string }> | { ok: boolean; error?: string } | undefined;
  logoSrc?: string;
}

export default function Login({ onClose, onRegister, onForgotPassword, onLogin, logoSrc = defaultLogo }: LoginProps) {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await onLogin?.({ email, password });

      if (result?.ok) {
        return;
      }

      setError(result?.error || "Não foi possível entrar com os dados informados.");
    } catch {
      setError("Erro ao se comunicar com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page" role="presentation">
      <div className="login-container" role="dialog" aria-modal="true" aria-labelledby="login-title">
        {/* LADO ESQUERDO */}
        <div className="login-left">
          <div className="login-brand">
            <img className="login-logo" src={logoSrc || defaultLogo} alt="Logo AF Sacolas" />
            <h1>AF Sacolas</h1>
            <p>Sacolas personalizadas, do pedido à entrega.</p>
          </div>

          <div className="line"></div>
        </div>

        {/* LADO DIREITO */}
        <div className="login-right">
          {onClose && (
            <button
              onClick={onClose}
              className="login-close"
              aria-label="Fechar login"
            >
              ✕
            </button>
          )}

          <h2 id="login-title">Bem-vindo!</h2>

          <span>Acesse sua conta.</span>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">E-MAIL</label>
            <input
              id="login-email"
              type="email"
              placeholder="nome@exemplo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <div className="password-header">
              <label htmlFor="login-password">SENHA</label>
              <button type="button" className="forgot-link" onClick={onForgotPassword}>
                Esqueceu sua senha?
              </button>
            </div>

            <input
              id="login-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <div className="remember">
              <input id="remember-me" type="checkbox" />
              <label htmlFor="remember-me">Lembrar de mim</label>
            </div>

            <button className="login-btn" type="submit" disabled={loading}>
              {loading ? "ENTRANDO..." : "ENTRAR"}
            </button>

            {error && <p className="auth-error">{error}</p>}

            <div className="divider">OU</div>

            <button
              type="button"
              className="register-btn"
              onClick={() => onRegister && onRegister()}
            >
              CRIAR NOVA CONTA
            </button>
          </form>

          <p className="copyright">
            © {new Date().getFullYear()} AF Sacolas.
          </p>
        </div>
      </div>
    </div>
  );
}
