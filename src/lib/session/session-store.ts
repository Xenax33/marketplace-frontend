export type SessionStatus =
  "unknown" | "authenticated" | "anonymous" | "signed-out";

type Listener = () => void;

let accessToken: string | null = null;
let status: SessionStatus = "unknown";
const listeners = new Set<Listener>();

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export const sessionStore = {
  getAccessToken: () => accessToken,
  getStatus: () => status,
  setAuthenticated: (token: string) => {
    accessToken = token;
    status = "authenticated";
    notify();
  },
  setAnonymous: () => {
    accessToken = null;
    status = "anonymous";
    notify();
  },
  setSignedOut: () => {
    accessToken = null;
    status = "signed-out";
    notify();
  },
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
