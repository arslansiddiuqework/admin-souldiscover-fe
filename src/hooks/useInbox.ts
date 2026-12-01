import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { inboxService, type ContactMessageStatus } from "@/services/inboxService";

const EMPTY_PAGINATION = { total: 0, page: 1, limit: 20, totalPages: 1 };

export function useContactMessages(params: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["inbox-messages", params],
    queryFn: () => inboxService.getMessages(params),
    placeholderData: (prev) => prev,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ContactMessageStatus }) =>
      inboxService.updateMessageStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["inbox-messages"] }),
  });

  return {
    messages: data?.messages || [],
    pagination: data?.pagination || EMPTY_PAGINATION,
    summary: data?.summary || { new: 0, read: 0, resolved: 0 },
    isLoading,
    error,
    updateStatus: statusMutation.mutateAsync,
    isUpdatingStatus: statusMutation.isPending,
  };
}

export function useNewsletterSubscribers(params: { page?: number; limit?: number }, enabled = true) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["inbox-subscribers", params],
    queryFn: () => inboxService.getSubscribers(params),
    placeholderData: (prev) => prev,
    enabled,
  });

  return {
    subscribers: data?.subscribers || [],
    pagination: data?.pagination || EMPTY_PAGINATION,
    isLoading,
    error,
  };
}
