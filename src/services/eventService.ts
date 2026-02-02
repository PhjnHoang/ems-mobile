import api from "./api";
import type { Event } from "../models/event";
import type { Registration, Activity } from "../models/registration";

export const eventService = {
  getPublicEvents: async (): Promise<Event[]> => {
    const response = await api.get("/events/public");
    return Array.isArray(response) ? response : [];
  },

  getFeaturedEvents: async (): Promise<Event[]> => {
    const response = await api.get("/events/featured");
    return Array.isArray(response) ? response : [];
  },

  getEventBySlug: async (slug: string): Promise<Event> => {
    return (await api.get(`/events/${slug}`)) as unknown as Event;
  },

  getEventActivities: async (eventId: number): Promise<Activity[]> => {
    const response = await api.get(`/activities/by-event/${eventId}`);
    return Array.isArray(response) ? response : [];
  },

  // Lấy activities đã đăng ký của user
  getMyRegisteredActivities: async (eventId: number): Promise<Activity[]> => {
    const response = await api.get(
      `/activities/by-event/${eventId}/registered`,
    );
    return Array.isArray(response) ? response : [];
  },

  registerForEvent: async (eventId: number, activityIds: number[]) => {
    return await api.post("/events/register", { eventId, activityIds });
  },

  // Đăng ký bổ sung activities
  addActivitiesToEvent: async (eventId: number, activityIds: number[]) => {
    return await api.post(`/events/${eventId}/add-activities`, activityIds);
  },

  getMyRegistrations: async (): Promise<Registration[]> => {
    const response = await api.get("/events/my-registrations");
    if (!Array.isArray(response)) return [];

    return response.map((item: any) => {
      const evt = item.event || item;
      return {
        registrationId: item.registrationId || item.id,
        ticketCode: item.ticketCode,
        status: item.status,
        createdAt: item.registrationDate || item.createdAt,
        eventId: evt.eventId || evt.id,
        eventSlug: evt.slug,
        eventName: evt.eventName || evt.name,
        eventStartDate: evt.startDate,
        eventEndDate: evt.endDate,
        eventLocation: evt.location,
        eventBanner: evt.bannerImageUrl || evt.bannerUrl,
        organizerName: evt.organizerName,
      };
    });
  },

  checkInTicket: async (ticketCode: string) => {
    return await api.post(`/registrations/check-in/${ticketCode}`);
  },

  getRegistrationByTicketCode: async (ticketCode: string) => {
    return await api.get(`/registrations/by-ticket/${ticketCode}`);
  },
};
