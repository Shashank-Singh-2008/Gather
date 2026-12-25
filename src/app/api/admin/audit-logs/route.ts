import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: [
      { id: '1', action: 'EVENT_PUBLISHED', target: 'Global AI Builders Summit 2026', actor: 'shashank@gather.build', time: '10 mins ago', status: 'SUCCESS' },
      { id: '2', action: 'PAYOUT_INITIATED', target: 'Settlement #GATH-99218', actor: 'system-cron', time: '1 hour ago', status: 'SUCCESS' },
      { id: '3', action: 'JUDGE_EVALUATION', target: 'Sentinel CI/CD Agent', actor: 'maya.lin@gather.build', time: '3 hours ago', status: 'SUCCESS' },
      { id: '4', action: 'NEW_COMMUNITY', target: 'Rustaceans India', actor: 'devendra@gather.build', time: '1 day ago', status: 'SUCCESS' },
    ],
  });
}
