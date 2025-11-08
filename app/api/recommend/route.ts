import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { buildModel } from '../../../lib/model';
import type { RecommendationRequest } from '../../../lib/types';
import { dataset } from '../../../lib/data';

const schema = z.object({
  userId: z.string(),
  targetContext: z.object({
    timeOfDay: z.enum(['morning', 'afternoon', 'evening', 'night']).optional(),
    dayType: z.enum(['weekday', 'weekend']).optional(),
    season: z.enum(['spring', 'summer', 'autumn', 'winter']).optional(),
    weather: z.enum(['sunny', 'cloudy', 'rainy', 'snowy', 'windy']).optional(),
    location: z.enum(['home', 'cinema', 'travel', 'friend_home', 'work']).optional(),
    companion: z.enum(['alone', 'partner', 'friends', 'family', 'colleagues']).optional(),
    mood: z.enum(['happy', 'neutral', 'sad', 'stressed', 'relaxed']).optional(),
  }),
  k: z.number().int().min(1).max(50).optional()
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const body = parsed.data as RecommendationRequest;

    if (!dataset.users.includes(body.userId)) {
      return NextResponse.json({ error: `Unknown userId ${body.userId}` }, { status: 400 });
    }

    const model = buildModel();
    const recs = model.recommend(body.userId, body.targetContext, body.k ?? 5);
    return NextResponse.json({ recommendations: recs }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'Unknown error' }, { status: 500 });
  }
}
