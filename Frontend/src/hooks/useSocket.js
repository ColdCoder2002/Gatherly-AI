import { useEffect, useEffectEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import api from "../api/axiosInstance";
import useAuthStore from "../store/authStore";
import { ticketTypesKey } from "./useTickets";

// Sockets need an always-on server. When no URL is configured the app falls back
// to polling, so it also works on serverless hosting.
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? (import.meta.env.DEV ? "/" : "");
export const isRealtimeEnabled = Boolean(SOCKET_URL);

// One connection is shared by the whole app.
let socket = null;

const getSocket = () => {
  socket ??= io(SOCKET_URL, {
    // Runs on every (re)connect, so an expired token is never reused.
    auth: async (send) => {
      if (!useAuthStore.getState().isAuthenticated) return send({});
      try {
        const { data } = await api.get("/auth/socket-token");
        send({ token: data.data.token });
      } catch {
        send({});
      }
    },
  });
  return socket;
};

// Logging in or out changes what the connection may see, so it is reopened.
useAuthStore.subscribe((state, previous) => {
  if (socket && state.user?._id !== previous.user?._id) socket.disconnect().connect();
});

// Joins a room ("event" or "checkin") and listens to its messages. Without a room,
// only personal messages for the logged-in user arrive.
const useSocket = (handlers, room, id) => {
  const handleMessage = useEffectEvent((name, data) => handlers[name]?.(data));

  useEffect(() => {
    if (!isRealtimeEnabled) return;

    const connection = getSocket();
    const onMessage = (name, data) => handleMessage(name, data);
    // Rooms are forgotten when the connection drops, so join again on every connect.
    const join = () => room && connection.emit(`join-${room}-room`, id);

    connection.onAny(onMessage);
    connection.on("connect", join);
    if (connection.connected) join();

    return () => {
      connection.offAny(onMessage);
      connection.off("connect", join);
      if (room) connection.emit(`leave-${room}-room`, id);
    };
  }, [room, id]);
};

// Writes live seat counts straight into the React Query cache.
export const useLiveSeats = (eventId) => {
  const queryClient = useQueryClient();

  useSocket(
    {
      "seat-updated": ({ ticketTypeId, available, sold }) =>
        queryClient.setQueryData(ticketTypesKey(eventId), (types) =>
          types?.map((type) => (type._id === ticketTypeId ? { ...type, available, sold } : type)),
        ),
    },
    "event",
    eventId,
  );
};

export default useSocket;
