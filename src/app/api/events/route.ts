import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q')?.toLowerCase();
  const category = searchParams.get('category');
  const mode = searchParams.get('mode');

  let events = db.getEvents();

  if (q) {
    events = events.filter(e => 
      e.title.toLowerCase().includes(q) ||
      e.tagline.toLowerCase().includes(q) ||
      e.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  if (category && category !== 'All') {
    events = events.filter(e => e.category.toLowerCase() === category.toLowerCase());
  }

  if (mode && mode !== 'All') {
    events = events.filter(e => e.mode.toLowerCase() === mode.toLowerCase());
  }

  return NextResponse.json({ success: true, count: events.length, data: events });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title || !body.date) {
      return NextResponse.json({ success: false, error: 'Title and Date are required.' }, { status: 400 });
    }

    const newEvent = db.createEvent({
      title: body.title,
      slug: body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      tagline: body.tagline || 'Technical event hosted on Gather',
      description: body.description || '',
      category: body.category || 'Tech',
      mode: body.mode || 'IN_PERSON',
      date: body.date,
      endDate: body.endDate || body.date,
      time: body.time || '10:00 AM - 05:00 PM',
      location: body.location || 'Bengaluru, India',
      venueName: body.venueName || 'Tech Hub',
      address: body.address || 'Central Auditorium',
      bannerImage: body.bannerImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      organizerId: db.getCurrentUser().id,
      organizerName: db.getCurrentUser().name,
      organizerAvatar: db.getCurrentUser().avatar,
      organizerEmail: db.getCurrentUser().email,
      capacity: body.capacity || 200,
      isFeatured: false,
      status: 'PUBLISHED',
      ticketTiers: body.ticketTiers || [
        {
          id: `tkt-tier-${Date.now()}`,
          name: 'General Admission',
          description: 'Standard event pass',
          price: 0,
          available: 200,
          sold: 0,
          perks: ['Event access', 'Refreshments']
        }
      ],
      speakers: body.speakers || [],
      agenda: body.agenda || [],
      rules: body.rules || ['Code of Conduct applies.'],
      faqs: body.faqs || [],
      tags: body.tags || ['Tech', 'Community']
    });

    return NextResponse.json({ success: true, data: newEvent });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to create event' }, { status: 500 });
  }
}
