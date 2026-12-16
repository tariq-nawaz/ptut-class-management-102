import { NextResponse } from 'next/server';
import { createInitialSeedData } from '@/data/seedData';

export async function GET() {
  const seed = createInitialSeedData();
  return NextResponse.json(seed);
}
