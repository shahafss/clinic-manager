/**
 * Seed script — local development convenience only (never run in production).
 *
 * Creates a demo clinic, a practitioner account, and a handful of patients
 * with file attachments so `pnpm dev` lands on a populated dashboard.
 *
 * Demo login: demo@clinic.test / DemoPass123!
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// bcrypt hash (cost 12) of "DemoPass123!" — matches the API's BCRYPT_COST.
const DEMO_PASSWORD_HASH = '$2b$12$3bjmvk3ubVS1U7lU.LxsZeeoZ.k7jUGHIKS4Hw4Jb8FpQ41e7c/ea';

async function main(): Promise<void> {
  const clinic = await prisma.clinic.create({
    data: {
      name: 'Demo Wellness Clinic',
      users: {
        create: {
          email: 'demo@clinic.test',
          passwordHash: DEMO_PASSWORD_HASH,
          fullName: 'Demo Practitioner',
        },
      },
      treatmentTypes: {
        create: [
          {
            name: 'General consultation',
            defaultDurationMin: 60,
            colorHex: '#3B82F6',
            defaultPriceCents: 30000,
          },
          {
            name: 'Cosmetic',
            defaultDurationMin: 45,
            colorHex: '#A855F7',
            defaultPriceCents: 50000,
          },
          {
            name: 'Pain relief',
            defaultDurationMin: 30,
            colorHex: '#22C55E',
            defaultPriceCents: 25000,
          },
        ],
      },
    },
  });

  const alice = await prisma.patient.create({
    data: {
      clinicId: clinic.id,
      fullName: 'Alice Cohen',
      phoneE164: '+972541234567',
      email: 'alice.cohen@example.com',
      mainComplaint: 'Lower back pain',
      notes: 'Prefers morning appointments.',
    },
  });

  await prisma.patient.create({
    data: {
      clinicId: clinic.id,
      fullName: 'Boaz Levi',
      phoneE164: '+972521112222',
      mainComplaint: 'Recurring migraines',
    },
  });

  await prisma.patient.create({
    data: {
      clinicId: clinic.id,
      fullName: 'Noa Friedman',
      phoneE164: '+972539998888',
      email: 'noa.friedman@example.com',
    },
  });

  await prisma.attachment.create({
    data: {
      clinicId: clinic.id,
      patientId: alice.id,
      fileName: 'intake-form.pdf',
      storageKey: `patients/${alice.id}/seed-intake-form.pdf`,
      mimeType: 'application/pdf',
      sizeBytes: 48_213,
    },
  });

  const user = await prisma.user.findFirstOrThrow({ where: { clinicId: clinic.id } });
  const generalTt = await prisma.treatmentType.findFirstOrThrow({
    where: { clinicId: clinic.id, name: 'General consultation' },
  });
  const cosmeticTt = await prisma.treatmentType.findFirstOrThrow({
    where: { clinicId: clinic.id, name: 'Cosmetic' },
  });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setUTCHours(9, 0, 0, 0);

  await prisma.appointment.create({
    data: {
      clinicId: clinic.id,
      practitionerId: user.id,
      patientId: alice.id,
      treatmentTypeId: generalTt.id,
      startsAt: tomorrow,
      endsAt: new Date(tomorrow.getTime() + 60 * 60_000),
      status: 'SCHEDULED',
      notes: 'Initial consultation',
    },
  });

  const nextWeek = new Date(tomorrow);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const recurrenceRule = await prisma.recurrenceRule.create({
    data: {
      clinicId: clinic.id,
      rrule: 'RRULE:FREQ=WEEKLY;COUNT=4',
      startsAt: nextWeek,
    },
  });

  const pastVisit = new Date();
  pastVisit.setDate(pastVisit.getDate() - 7);
  pastVisit.setUTCHours(10, 0, 0, 0);

  const pastAppointment = await prisma.appointment.create({
    data: {
      clinicId: clinic.id,
      practitionerId: user.id,
      patientId: alice.id,
      treatmentTypeId: generalTt.id,
      startsAt: pastVisit,
      endsAt: new Date(pastVisit.getTime() + 60 * 60_000),
      status: 'COMPLETED',
      notes: 'Follow-up for back pain',
    },
  });

  await prisma.appointment.create({
    data: {
      clinicId: clinic.id,
      practitionerId: user.id,
      patientId: alice.id,
      treatmentTypeId: cosmeticTt.id,
      startsAt: nextWeek,
      endsAt: new Date(nextWeek.getTime() + 45 * 60_000),
      status: 'CONFIRMED',
      recurrenceRuleId: recurrenceRule.id,
    },
  });

  await prisma.soapNote.create({
    data: {
      patientId: alice.id,
      appointmentId: pastAppointment.id,
      authorId: user.id,
      subjective: 'Patient reports significant improvement in lower back pain. Now 3/10 pain.',
      objective: 'Forward flexion improved to 80°. Straight-leg raise negative bilaterally.',
      assessment: 'Resolving lumbar strain with good response to treatment.',
      plan: 'Continue home exercises. Follow up in 2 weeks if pain increases.',
    },
  });

  // eslint-disable-next-line no-console
  console.warn(
    `[seed] created clinic "${clinic.name}" with 3 patients, 3 appointments, and 1 SOAP note (demo@clinic.test).`,
  );
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
