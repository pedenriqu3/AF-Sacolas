import React, { useEffect, useState } from "react";
import { User } from "../types";
import { useTheme } from "../theme/ThemeContext";

interface LinkItem {
  id: string;
  label: string;
}

const links: LinkItem[] = [
  { id: "inicio", label: "Início" },
  { id: "galeria", label: "Galeria" },
  { id: "sobre", label: "Sobre" },
  { id: "contato", label: "Feedback" },
  { id: "pedido", label: "Pedido" },
  { id: "login", label: "Login" },
];

interface NavbarProps {
  activeId?: string;
  currentUser?: User | null;
  onActiveChange?: (id: string) => void;
  onNavigate?: (id: string) => void;
  onLoginClick?: () => void;
  onPedidoClick?: () => void;
  onProfileClick?: () => void;
}

export default function Navbar({
  activeId = "inicio",
  currentUser,
  onActiveChange,
  onNavigate,
  onLoginClick,
  onPedidoClick,
  onProfileClick,
}: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const [observedId, setObservedId] = useState<string>(activeId);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const sections = links
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((entry) => entry.isIntersecting);

        if (visibleEntry) {
          setObservedId(visibleEntry.target.id);
          onActiveChange?.(visibleEntry.target.id);
        }
      },
      {
        root: null,
        threshold: 0.45,
        rootMargin: "-12% 0px -55% 0px",
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [onActiveChange]);

  const activeLinkId = activeId || observedId;
  const initials = currentUser?.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, link: LinkItem) => {
    setIsMenuOpen(false);

    if (link.id === "pedido") {
      e.preventDefault();
      onActiveChange?.(link.id);
      onPedidoClick?.();
      return;
    }

    if (link.id === "login") {
      e.preventDefault();
      onActiveChange?.(link.id);
      if (currentUser) {
        onProfileClick?.();
      } else {
        onLoginClick?.();
      }
      return;
    }

    e.preventDefault();
    onActiveChange?.(link.id);
    onNavigate?.(link.id);
    document.getElementById(link.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (activeId === "login" || activeId === "pedido") {
      onActiveChange?.(link.id);
    }
  };

  return (
    <header className="navbar">
      <h2>AF Sacolas</h2>
      <button
        type="button"
        className="menu-toggle"
        onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        aria-expanded={isMenuOpen}
        aria-controls="primary-navigation"
        aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
      >
        <span />
        <span />
        <span />
      </button>
      <div id="primary-navigation" className={`nav-links ${isMenuOpen ? "is-open" : ""}`}>
        {links.map((link) => {
          if (link.id === "login" && currentUser) {
            return (
              <button
                key="user-profile"
                type="button"
                className="user-avatar-btn"
                onClick={() => {
                  setIsMenuOpen(false);
                  onProfileClick?.();
                }}
                title="Minha conta"
                aria-label="Abrir minha conta"
              >
                {initials}
              </button>
            );
          }

          if (link.id === "login") {
            return (
              <React.Fragment key={link.id}>
                <button
                  type="button"
                  className="theme-toggle"
                  onClick={() => {
                    toggleTheme();
                    setIsMenuOpen(false);
                  }}
                  aria-label={theme === "light" ? "Mudar para tema escuro" : "Mudar para tema claro"}
                  title={theme === "light" ? "Mudar para tema escuro" : "Mudar para tema claro"}
                >
                  {theme === "light" ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 3v2M12 19v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M3 12h2M19 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" />
                    </svg>
                  )}
                </button>
                <a
                  href="/"
                  onClick={(e) => handleLinkClick(e, link)}
                  className={`login-pill ${activeLinkId === link.id ? "active login-pill--observed" : ""}`}
                  aria-current={activeLinkId === link.id ? "page" : undefined}
                >
                  {link.label}
                </a>
              </React.Fragment>
            );
          }

          return (
            <a
              key={link.id}
              href="/"
              onClick={(e) => handleLinkClick(e, link)}
              className={
                link.id === "login"
                  ? `login-pill ${activeLinkId === link.id ? "active login-pill--observed" : ""}`
                  : activeLinkId === link.id
                    ? "active"
                    : ""
              }
              aria-current={activeLinkId === link.id ? "page" : undefined}
            >
              {link.label}
            </a>
          );
        })}
      </div>
    </header>
  );
}
