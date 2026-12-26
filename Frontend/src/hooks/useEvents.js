import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../api/axiosInstance";

const getData = (request) => request.then((response) => response.data.data);

// The filters are part of the key, so each combination is cached separately.
export const useEvents = (filters, enabled = true) =>
  useQuery({
    queryKey: ["events", "list", filters],
    queryFn: () => getData(api.get("/events", { params: filters })),
    enabled,
    // Keep the current page on screen while the next one loads.
    placeholderData: keepPreviousData,
  });

export const useNearbyEvents = (position) =>
  useQuery({
    queryKey: ["events", "nearby", position],
    queryFn: () => getData(api.get("/events/nearby", { params: position })),
    enabled: Boolean(position),
  });

export const useEvent = (id) =>
  useQuery({
    queryKey: ["events", "detail", id],
    queryFn: () => getData(api.get(`/events/${id}`)),
  });

export const useMyEvents = () =>
  useQuery({
    queryKey: ["events", "mine"],
    queryFn: () => getData(api.get("/events/my-events")),
  });

// Every change can affect several lists, so all event queries are refreshed.
const useEventMutation = (mutationFn, options) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    ...options,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["events"] }),
  });
};

export const useCreateEvent = () =>
  useEventMutation((formData) => getData(api.post("/events", formData)));

export const useUpdateEvent = (id) =>
  useEventMutation((formData) => getData(api.put(`/events/${id}`, formData)));

export const useCancelEvent = (id) => useEventMutation(() => api.patch(`/events/${id}/cancel`));

export const useDeleteEvent = () => useEventMutation((id) => api.delete(`/events/${id}`));

// Optimistic update: the switch flips immediately and rolls back if the server refuses.
export const usePublishEvent = () => {
  const queryClient = useQueryClient();
  const key = ["events", "mine"];

  return useEventMutation(({ id, isPublished }) => api.patch(`/events/${id}/publish`, { isPublished }), {
    onMutate: async ({ id, isPublished }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      queryClient.setQueryData(key, (events) =>
        events?.map((event) => (event._id === id ? { ...event, isPublished } : event)),
      );
      return { previous };
    },
    onError: (error, variables, context) => queryClient.setQueryData(key, context.previous),
  });
};
