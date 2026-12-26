import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../api/axiosInstance";

const getData = (request) => request.then((response) => response.data.data);

export const ticketTypesKey = (eventId) => ["ticket-types", eventId];

export const useTicketTypes = (eventId, options) =>
  useQuery({
    queryKey: ticketTypesKey(eventId),
    queryFn: () => getData(api.get(`/events/${eventId}/ticket-types`)),
    ...options,
  });

const useTicketTypeMutation = (eventId, mutationFn) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ticketTypesKey(eventId) }),
  });
};

// Creates a new type, or updates an existing one when an id is given.
export const useSaveTicketType = (eventId) =>
  useTicketTypeMutation(eventId, ({ id, ...data }) =>
    id ? api.put(`/ticket-types/${id}`, data) : api.post(`/events/${eventId}/ticket-types`, data),
  );

export const useDeleteTicketType = (eventId) =>
  useTicketTypeMutation(eventId, (id) => api.delete(`/ticket-types/${id}`));

export const useMyTickets = () =>
  useQuery({
    queryKey: ["tickets", "mine"],
    queryFn: () => getData(api.get("/tickets/my-tickets")),
  });

export const useTicket = (id) =>
  useQuery({
    queryKey: ["tickets", "detail", id],
    queryFn: () => getData(api.get(`/tickets/${id}`)),
  });
