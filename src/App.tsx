import { useState } from "react";
import Navbar from "./componentes/Navbar";
import Hero from "./componentes/Hero";
import Materials from "./componentes/Materials";
import Eco from "./componentes/Eco";
import FeedBack from "./componentes/Testimonials";
import Footer from "./componentes/Footer";
import UserProfileModal from "./componentes/UserProfileModal";
import Login from "./login/Login";
import Registro from "./login/Registro";
import Pedido from "./pedido/Pedido";
import { User } from "./types";
import { apiRequest } from "./services/api";

const USERS_STORAGE_KEY = "af_users";
const CURRENT_USER_STORAGE_KEY = "af_current_user";
const CURRENT_TOKEN_STORAGE_KEY = "af_token";

function readFromStorage<T>(key: string, fallbackValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

export default function App() {
  const [activeNavId, setActiveNavId] = useState<string>("inicio");
  const [isLoginActive, setIsLoginActive] = useState<boolean>(false);
  const [isRegisterActive, setIsRegisterActive] = useState<boolean>(false);
  const [isOrderActive, setIsOrderActive] = useState<boolean>(false);
  const [isProfileActive, setIsProfileActive] = useState<boolean>(false);

  const [users, setUsers] = useState<User[]>(() => readFromStorage<User[]>(USERS_STORAGE_KEY, []));
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    readFromStorage<User | null>(CURRENT_USER_STORAGE_KEY, null)
  );

  const saveUsers = (nextUsers: User[]) => {
    setUsers(nextUsers);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers));
  };

  const saveCurrentUser = (user: User | null, token?: string) => {
    setCurrentUser(user);
    if (user) {
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
      if (token) localStorage.setItem(CURRENT_TOKEN_STORAGE_KEY, token);
      return;
    }
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
    localStorage.removeItem(CURRENT_TOKEN_STORAGE_KEY);
  };

  const closeTransientScreens = () => {
    setIsLoginActive(false);
    setIsRegisterActive(false);
    setIsOrderActive(false);
    setIsProfileActive(false);
  };

  const openLoginScreen = () => {
    setActiveNavId("login");
    closeTransientScreens();
    setIsLoginActive(true);
  };

  const openOrderScreen = () => {
    if (!currentUser) {
      openLoginScreen();
      return;
    }

    setActiveNavId("pedido");
    closeTransientScreens();
    setIsOrderActive(true);
  };

  const openProfileScreen = () => {
    if (!currentUser) {
      openLoginScreen();
      return;
    }

    setActiveNavId("login");
    closeTransientScreens();
    setIsProfileActive(true);
  };

  const closeLoginScreen = () => {
    setIsLoginActive(false);
    setActiveNavId("inicio");
  };

  const closeRegisterScreen = () => {
    setIsRegisterActive(false);
    setActiveNavId("inicio");
  };

  const closeOrderScreen = () => {
    setIsOrderActive(false);
    setActiveNavId("inicio");
  };

  const closeProfileScreen = () => {
    setIsProfileActive(false);
    setActiveNavId("inicio");
  };

  const loginWithLocalStorage = (email: string, password?: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const foundUser = users.find(
      (u) => u.email.trim().toLowerCase() === normalizedEmail && (u as { password?: string }).password === password
    );

    if (!foundUser) {
      return { ok: false, error: "E-mail ou senha inválidos." };
    }

    saveCurrentUser({ name: foundUser.name, email: foundUser.email });
    closeTransientScreens();
    setActiveNavId("inicio");
    return { ok: true };
  };

  const handleLogin = async ({ email, password }: { email: string; password?: string }) => {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const response = await apiRequest<{ user: User; token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      if (response.ok && response.data) {
        saveCurrentUser(response.data.user, response.data.token);
        closeTransientScreens();
        setActiveNavId("inicio");
        return { ok: true };
      }

      const localResult = loginWithLocalStorage(normalizedEmail, password);
      if (localResult.ok) {
        return localResult;
      }

      return { ok: false, error: response.error || localResult.error || "E-mail ou senha inválidos." };
    } catch {
      return loginWithLocalStorage(normalizedEmail, password);
    }
  };

  const handleRegister = async ({ name, email, phone, password }: { name: string; email: string; password?: string; phone?: string }) => {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const response = await apiRequest<{ user: User; token: string }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email: normalizedEmail, phone, password }),
      });
      if (response.ok && response.data) {
        const cachedUser = { id: response.data.user?.id ?? Date.now(), name: name.trim(), email: normalizedEmail, password };
        saveUsers([...users, cachedUser as User]);
        saveCurrentUser(response.data.user, response.data.token);
        closeTransientScreens();
        setActiveNavId("inicio");
        return { ok: true };
      }
      return { ok: false, error: response.error || "Erro ao criar conta." };
    } catch {
      // fallback local register
      const hasUser = users.some((u) => u.email.toLowerCase() === normalizedEmail);
      if (hasUser) return { ok: false, error: "Já existe uma conta cadastrada com este e-mail." };
      const nextUser: User = { id: Date.now(), name: name.trim(), email: normalizedEmail, password };
      const nextUsers = [...users, nextUser];
      saveUsers(nextUsers);
      saveCurrentUser({ name: nextUser.name, email: nextUser.email });
      closeTransientScreens();
      setActiveNavId("inicio");
      return { ok: true };
    }
  };

  const handleUpdateCurrentUser = (updatedUser: User) => {
    saveCurrentUser(updatedUser, localStorage.getItem(CURRENT_TOKEN_STORAGE_KEY) || undefined);
  };

  const handleLogout = () => {
    saveCurrentUser(null);
    closeTransientScreens();
    setActiveNavId("inicio");
  };

  return (
    <>
      <Navbar
        activeId={activeNavId}
        onActiveChange={setActiveNavId}
        onNavigate={closeTransientScreens}
        onLoginClick={openLoginScreen}
        onPedidoClick={openOrderScreen}
        onProfileClick={openProfileScreen}
        currentUser={currentUser}
      />

      {isOrderActive ? (
        <Pedido onClose={closeOrderScreen} currentUser={currentUser} />
      ) : isRegisterActive ? (
        <Registro onClose={closeRegisterScreen} onLogin={openLoginScreen} onRegisterSubmit={handleRegister} />
      ) : isLoginActive ? (
        <Login
          onClose={closeLoginScreen}
          onLogin={handleLogin}
          onRegister={() => {
            setIsLoginActive(false);
            setIsRegisterActive(true);
          }}
          onForgotPassword={() => {
            setIsLoginActive(false);
            window.location.hash = "#/forgot-password";
          }}
        />
      ) : (
        <>
          <Hero onPedidoClick={openOrderScreen} />
          <Materials />
          <Eco />
          <FeedBack currentUser={currentUser} onRequestLogin={openLoginScreen} />
          <Footer />
        </>
      )}

      {isProfileActive && currentUser && (
        <UserProfileModal
          user={currentUser}
          onClose={closeProfileScreen}
          onUpdateUser={handleUpdateCurrentUser}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}
