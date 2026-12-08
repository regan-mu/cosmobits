import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';
import { ApplicationStatus } from '@/generated/prisma/enums';

// GET /api/admin/applications?page&limit&search&status&jobId - never includes CV bytes
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const sp = request.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get('page') || '1') || 1);
  const limit = Math.min(100, Math.max(1, parseInt(sp.get('limit') || '10') || 10));
  const search = sp.get('search')?.trim() || '';
  const status = sp.get('status') || '';
  const jobId = sp.get('jobId') || '';

  const where: Prisma.JobApplicationWhereInput = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (status && (Object.values(ApplicationStatus) as string[]).includes(status)) {
    where.currentStatus = status as ApplicationStatus;
  }
  if (jobId) where.jobId = jobId;

  try {
    const [total, applications] = await Promise.all([
      prisma.jobApplication.count({ where }),
      prisma.jobApplication.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          currentStatus: true,
          emailSent: true,
          createdAt: true,
          job: { select: { id: true, title: true } },
          resume: { select: { fileName: true, size: true } },
        },
      }),
    ]);

    return NextResponse.json({
      applications,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
  }
}
