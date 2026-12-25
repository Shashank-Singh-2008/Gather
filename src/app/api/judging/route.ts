import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const submissionId = searchParams.get('submissionId') || undefined;
  const evaluations = db.getEvaluations(submissionId);
  return NextResponse.json({ success: true, data: evaluations });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { submissionId, scores, privateNotes, publicFeedback } = body;

    if (!submissionId || !scores) {
      return NextResponse.json({ success: false, error: 'submissionId and scores are required.' }, { status: 400 });
    }

    // Calculate weighted total based on rubric
    // Let's get the submission and hackathon
    const sub = db.getSubmissionById(submissionId);
    const hack = sub ? db.getHackathonById(sub.hackathonId) : null;
    const rubric = hack?.rubric || [];

    let totalWeightedScore = 0;
    let totalWeight = 0;

    for (const r of rubric) {
      const rawScore = Number(scores[r.id] ?? 8);
      totalWeightedScore += rawScore * (r.weight / 100);
      totalWeight += r.weight;
    }

    const finalWeightedScore = totalWeight > 0 ? parseFloat(totalWeightedScore.toFixed(1)) : 8.5;

    const evaluation = db.submitJudgeEvaluation({
      submissionId,
      judgeId: db.getCurrentUser().id,
      judgeName: db.getCurrentUser().name,
      scores,
      weightedTotal: finalWeightedScore,
      privateNotes: privateNotes || '',
      publicFeedback: publicFeedback || ''
    });

    return NextResponse.json({ success: true, data: evaluation });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to record judge evaluation' }, { status: 500 });
  }
}
