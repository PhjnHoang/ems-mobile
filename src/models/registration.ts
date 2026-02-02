export interface Registration {
  registrationId: number;
  ticketCode: string;
  status: "PENDING" | "APPROVED" | "CONFIRMED" | "CHECKED_IN" | "CANCELLED";
  createdAt: string;
  eventId: number;
  eventSlug: string;
  eventName: string;
  eventStartDate: string;
  eventEndDate: string;
  eventLocation: string;
  eventBanner: string;
  organizerName: string;
  activityNames?: string;
}

export interface Activity {
  activityId: number;
  activityName: string;
  description: string;
  startTime: string;
  endTime: string;
  roomOrVenue: string;
}
