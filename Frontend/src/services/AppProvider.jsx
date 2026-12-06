import { useCallback, useEffect, useState } from "react";
import { request } from "./api";
import { AppContext } from "./context";
import {
  DEMO_KEY, DRAFT_KEY, demoEnabled, digest, id, initialWorkspace, readDemo, readStorage, roles,
} from "./demo";

function restoreSession() {
  const user = readStorage("loggedInUser");
  const token = localStorage.getItem("authToken");
  if (user?.demo && demoEnabled && !token) return { user, token: null };
  return user && token && !user.demo ? { user, token } : null;
}

export default function AppProvider({ children }) {
  const [session, setSession] = useState(restoreSession);
  const [demo, setDemo] = useState(readDemo);
  const [drafts, setDrafts] = useState(() => readStorage(DRAFT_KEY) || {});
  const [notice, setNotice] = useState(null);
  const notify = useCallback((message, kind = "success") => setNotice({ message, kind }), []);

  const saveSession = useCallback((next) => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("loggedInUser");
    if (next) {
      if (next.token) localStorage.setItem("authToken", next.token);
      localStorage.setItem("loggedInUser", JSON.stringify(next.user));
    }
    setSession(next);
  }, []);

  useEffect(() => {
    localStorage.removeItem("rentalUser");
    const sync = (event) => {
      if (event.key === null || ["authToken", "loggedInUser"].includes(event.key)) setSession(restoreSession());
      if (event.key === null || event.key === DEMO_KEY) setDemo(readDemo());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const token = session?.token;
  const user = session?.user;
  const api = useCallback(async (path, { publicAccess, ...options } = {}) => {
    const attachedToken = publicAccess ? null : token;
    try {
      return await request(path, { ...options, token: attachedToken });
    } catch (error) {
      if (error.status === 401 && attachedToken && localStorage.getItem("authToken") === attachedToken) {
        saveSession(null);
        notify("Your session expired. Please sign in again.", "error");
      }
      throw error;
    }
  }, [notify, saveSession, token]);

  function demoLogin(role, username = roles[role].username, name, details = {}) {
    if (!demoEnabled) throw new Error("Temporary testing is disabled.");
    saveSession({ user: { username, first_name: name, role, demo: true, ...details }, token: null });
    notify(`Temporary ${roles[role].label} session started.`);
  }

  async function login(username, password) {
    if (demoEnabled) {
      const state = readDemo();
      const key = username.toLowerCase();
      const account = state.accounts.find((item) => item.username === key);
      const broker = state.agents.find((item) => item.username.toLowerCase() === key);
      const local = account || (broker?.passwordHash ? { ...broker, role: "agent" } : null);
      if (local) {
        if (local.role === "agent" && broker?.status !== "Approved") throw new Error("This demo agent account is suspended.");
        if (await digest(password, local.id) !== local.passwordHash) throw new Error("Invalid username or password.");
        demoLogin(local.role, local.username, local.name, { email: local.email, ownerId: local.ownerId });
        return;
      }
    }
    try {
      const data = await request("accounts/login/", { method: "POST", body: { username, password }, signal: AbortSignal.timeout(6000) });
      if (!data.token || !data.user) throw new Error("The server returned an incomplete login response.");
      const { user: identity } = data;
      const role = identity.is_staff || identity.is_superuser || identity.role === "admin"
        || (demoEnabled && identity.username === "admin3")
        ? "admin" : (roles[identity.role] ? identity.role : "seeker");
      saveSession({ token: data.token, user: { ...identity, role } });
      notify("Signed in successfully.");
    } catch (error) {
      if (!demoEnabled || !([0, 400, 401, 404].includes(error.status) || error.status >= 500)) throw error;
      if (username === "admin3" && password === "admin3") {
        demoLogin("admin");
        return;
      }
      throw error;
    }
  }

  async function logout() {
    let message = "Signed out.";
    let kind = "success";
    try {
      if (token) await request("accounts/logout/", { method: "POST", token, signal: AbortSignal.timeout(8000) });
    } catch (error) {
      if (error.status !== 401) {
        message = "Signed out on this browser. The server could not confirm token revocation.";
        kind = "error";
      }
    } finally {
      if (!token || localStorage.getItem("authToken") === token) saveSession(null);
      notify(message, kind);
    }
  }

  function updateDemo(updater) {
    const next = { ...updater(readDemo()), updatedAt: Date.now() };
    localStorage.setItem(DEMO_KEY, JSON.stringify(next));
    setDemo(next);
  }

  async function provisionDemoAccount(fields) {
    if (!demoEnabled || user?.role !== "admin") throw new Error("Only the Super Admin can create demo accounts.");
    const username = fields.username.trim().toLowerCase();
    const name = fields.name.trim();
    if (!/^[a-z0-9_.@+]{1,150}$/.test(username) || !name || !Object.hasOwn(roles, fields.role)) {
      throw new Error("Enter a name, valid username and role.");
    }
    const password = id();
    const accountId = id();
    const account = {
      ...fields, id: accountId, username, name, passwordHash: await digest(password, accountId),
      ...(fields.role === "owner" ? { ownerId: accountId } : {}),
    };
    updateDemo((state) => {
      const reserved = Object.values(roles).some((role) => role.username === username) || username in Object.prototype;
      if (reserved || [...state.accounts, ...state.agents].some((item) => item.username.toLowerCase() === username)) {
        throw new Error("This username is already assigned.");
      }
      return {
        ...state,
        accounts: [...state.accounts, account],
        agents: fields.role === "agent" ? [...state.agents, {
          id: accountId, name, username, email: fields.email, phone: fields.phone, location: fields.location, status: "Approved",
        }] : state.agents,
        owners: fields.role === "owner" ? [...state.owners, {
          id: accountId, owner_name: name, phone_number: fields.phone, email: fields.email,
        }] : state.owners,
      };
    });
    return { username, password };
  }

  const workspace = drafts[user?.username] || initialWorkspace();
  function updateWorkspace(updater) {
    const allDrafts = readStorage(DRAFT_KEY, {});
    const next = { ...allDrafts, [user.username]: updater(allDrafts[user.username] || initialWorkspace()) };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    setDrafts(next);
  }

  return <AppContext.Provider value={{
    user, api, login, demoLogin, logout, demo, updateDemo, provisionDemoAccount, workspace, updateWorkspace, notice, notify,
    dismiss: () => setNotice(null),
  }}>{children}</AppContext.Provider>;
}
