import { ApiClient } from './client';
import { Registration } from '../types';
import { db } from '../db';

export const registrationsApi = {
  async getRegistrations(ticketId?: string) {
    const qs = ticketId ? `?ticketId=${encodeURIComponent(ticketId)}` : '';
    const res = await ApiClient.get<any>(`/registrations${qs}`);
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }

    if (ticketId) {
      const reg = db.getRegistrationByTicketId(ticketId);
      return { success: !!reg, data: reg };
    }
    const regs = db.getRegistrations();
    return { success: true, data: regs };
  },

  async register(params: {
    eventId: string;
    ticketTierId: string;
    userName?: string;
    userEmail?: string;
    price?: number;
  }) {
    const res = await ApiClient.post<Registration>('/registrations', params);
    if (res.success && res.data) {
      return res;
    }

    // Local fallback
    const registration = db.createRegistration({
      eventId: params.eventId,
      ticketTierId: params.ticketTierId,
      userName: params.userName || 'Verified Attendee',
      userEmail: params.userEmail || 'attendee@gather.build',
      price: params.price || 0,
    });
    return { success: true, data: registration };
  },

  async checkInTicket(tokenOrId: string) {
    const res = await ApiClient.post<{ success: boolean; message: string; registration?: Registration }>(
      '/registrations/checkin',
      { tokenOrId },
    );
    if (res.success && res.data) {
      return res.data;
    }

    // Local fallback
    return db.checkInTicket(tokenOrId.trim());
  },
};
