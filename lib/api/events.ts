import { ApiClient } from './client';
import { Event } from '../types';
import { db } from '../db';

export const eventsApi = {
  async getEvents(params?: { q?: string; category?: string; mode?: string; page?: number; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.category && params.category !== 'All') query.set('category', params.category);
    if (params?.mode && params.mode !== 'All') query.set('mode', params.mode);
    if (params?.page) query.set('page', params.page.toString());
    if (params?.limit) query.set('limit', params.limit.toString());

    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await ApiClient.get<{ events: Event[]; total: number }>(`/events${qs}`);

    if (res.success && res.data) {
      const events = Array.isArray(res.data) ? res.data : res.data.events || [];
      return { success: true, data: events, total: events.length };
    }

    // Resilient local fallback
    let events = db.getEvents();
    if (params?.q) {
      const q = params.q.toLowerCase();
      events = events.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.tagline.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }
    if (params?.category && params.category !== 'All') {
      events = events.filter((e) => e.category.toLowerCase() === params.category!.toLowerCase());
    }
    if (params?.mode && params.mode !== 'All') {
      events = events.filter((e) => e.mode.toLowerCase() === params.mode!.toLowerCase());
    }

    return { success: true, data: events, total: events.length };
  },

  async getEventById(idOrSlug: string) {
    const res = await ApiClient.get<Event>(`/events/${idOrSlug}`);
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }

    const event = db.getEventById(idOrSlug);
    return { success: !!event, data: event };
  },

  async createEvent(data: any) {
    const res = await ApiClient.post<Event>('/events', data);
    if (res.success && res.data) {
      return res;
    }

    // Local fallback
    const newEvent = db.createEvent({
      ...data,
      slug: data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      organizerId: 'usr_shashank',
      organizerName: 'Gather Foundation',
      organizerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      organizerEmail: 'events@gather.build',
      isFeatured: false,
      status: 'PUBLISHED',
      ticketTiers: data.ticketTiers || [],
      speakers: data.speakers || [],
      agenda: data.agenda || [],
      rules: data.rules || [],
      faqs: data.faqs || [],
      tags: data.tags || [],
    });
    return { success: true, data: newEvent };
  },
};
