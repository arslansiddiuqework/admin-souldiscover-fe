import { apiClient } from "./apiClient";
import type { Pagination } from "@/types";

export type ContactMessageStatus = "new" | "read" | "resolved";

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: ContactMessageStatus;
  userId?: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  _id: string;
  email: string;
  source: string;
  createdAt: string;
}

export const inboxService = {
  async getMessages(params?: { search?: string; status?: string; page?: number; limit?: number }) {
    const { data } = await apiClient.get<{
      messages: ContactMessage[];
      pagination: Pagination;
      summary: Record<ContactMessageStatus, number>;
    }>("/inbox/messages", { params });
    return data;
  },

  async updateMessageStatus(id: string, status: ContactMessageStatus) {
    const { data } = await apiClient.patch(`/inbox/messages/${id}/status`, { status });
    return data;
  },

  async getSubscribers(params?: { page?: number; limit?: number }) {
    const { data } = await apiClient.get<{
      subscribers: NewsletterSubscriber[];
      pagination: Pagination;
    }>("/inbox/subscribers", { params });
    return data;
  },
};
