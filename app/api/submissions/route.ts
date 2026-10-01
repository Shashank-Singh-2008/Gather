import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const hackathonId = searchParams.get('hackathonId');
  const submissions = db.getSubmissions(hackathonId || undefined);
  return NextResponse.json({ success: true, count: submissions.length, data: submissions });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { hackathonId, title, trackId, repoUrl, demoUrl, description, techStack, challenges } = body;

    if (!hackathonId || !title || !repoUrl) {
      return NextResponse.json({ success: false, error: 'Hackathon ID, title, and repo URL are required.' }, { status: 400 });
    }

    const hackathon = db.getHackathonById(hackathonId);
    const track = hackathon?.tracks.find(t => t.id === trackId);

    const submission = db.createSubmission({
      hackathonId,
      hackathonTitle: hackathon?.title || 'Hackathon Project',
      teamId: `team-${Date.now()}`,
      teamName: body.teamName || 'Builder Swarm',
      title,
      tagline: body.tagline || 'Next-gen autonomous agent tool',
      trackId: trackId || hackathon?.tracks[0]?.id || 'trk-general',
      trackTitle: track?.title || 'General Track',
      repoUrl,
      demoUrl: demoUrl || '',
      videoUrl: body.videoUrl || '',
      pitchDeckUrl: body.pitchDeckUrl || '',
      description: description || '',
      challenges: challenges || '',
      techStack: techStack || ['TypeScript', 'Next.js'],
      screenshots: body.screenshots || ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80']
    });

    return NextResponse.json({ success: true, data: submission });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to create submission' }, { status: 500 });
  }
}
