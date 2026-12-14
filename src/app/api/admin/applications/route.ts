import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { Prisma } from '@/generated/prisma/client';
import { ApplicationStatus } from '@/generated/prisma/enums';
import { z } from 'zod';
import { applicantFields } from '@/lib/applicant-input';
import { MAX_RESUME_BYTES, saveResume, validateResume } from '@/lib/resume-storage';

const addSchema = z.object({
  jobId: z.string().min(1, 'Choose the job they applied for.'),
  name: z.string().trim().min(2, "Enter the applicant's name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter the applicant's email address.").max(200),
  phone: applicantFields.optionalPhone,
  githubUrl: applicantFields.githubUrl,
  linkedinUrl: applicantFields.linkedinUrl,
  status: z.enum(ApplicationStatus).default('NEW'),
  comment: z.string().trim().max(500).optional(),
});

// POST /api/admin/applications - add an applicant who applied another way (e.g. by email).
// Multipart: jobId, name, email, phone?, githubUrl?, linkedinUrl?, status?, comment?, cv?
// Works for any job, open or not, and sends no emails.
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: `The upload could not be read. Make sure the CV is under ${MAX_RESUME_BYTES / 1024 / 1024} MB.` },
      { status: 400 },
    );
  }
  const text = (key: string) => {
    const v = form.get(key);
    return typeof v === 'string' && v !== '' ? v : undefined;
  };

  const parsed = addSchema.safeParse({
    jobId: text('jobId') ?? '',
    name: text('name') ?? '',
    email: text('email') ?? '',
    phone: text('phone'),
    githubUrl: text('githubUrl'),
    linkedinUrl: text('linkedinUrl'),
    status: text('status'),
    comment: text('comment'),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Check the form and try again.' }, { status: 400 });
  }
  const data = parsed.data;

  // The CV is optional here: some people only send a link or a message
  const cv = form.get('cv');
  const resume = cv instanceof File && cv.size > 0 ? await validateResume(cv) : null;
  if (resume && 'error' in resume) {
    const message =
      resume.error === 'too_large'
        ? `The CV is over ${MAX_RESUME_BYTES / 1024 / 1024} MB.`
        : 'The CV must be a PDF or Word document (.pdf, .doc or .docx).';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const job = await prisma.jobPost.findUnique({ where: { id: data.jobId }, select: { id: true } });
    if (!job) return NextResponse.json({ error: 'That job could not be found.' }, { status: 404 });

    const application = await prisma.$transaction(
      async (tx) => {
        const created = await tx.jobApplication.create({
          data: {
            jobId: job.id,
            name: data.name,
            email: data.email,
            phone: data.phone ?? null,
            githubUrl: data.githubUrl ?? null,
            linkedinUrl: data.linkedinUrl ?? null,
            consentAt: null,
            source: 'ADMIN',
            addedBy: session.user?.email ?? null,
            currentStatus: data.status,
            // No confirmation email goes out, and none is owed
            emailSent: false,
            statusHistory: {
              create: {
                status: data.status,
                comment: data.comment ? `Added in the admin: ${data.comment}` : 'Added in the admin',
                updatedBy: session.user?.email ?? null,
              },
            },
          },
          select: { id: true },
        });
        if (resume) await saveResume(tx, created.id, resume);
        return created;
      },
      { timeout: 15000 },
    );
    return NextResponse.json({ id: application.id }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'This person is already an applicant for this job.' }, { status: 409 });
    }
    console.error('Error adding applicant:', error);
    return NextResponse.json({ error: 'The applicant could not be saved. Please try again.' }, { status: 500 });
  }
}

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
          source: true,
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
