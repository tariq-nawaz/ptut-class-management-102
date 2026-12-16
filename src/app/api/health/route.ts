import { NextResponse } from 'next/server';
import { createInitialSeedData } from '@/data/seedData';

export async function GET() {
  const seed = createInitialSeedData();
  return NextResponse.json({
    status: 'ok',
    project: 'PTUT Class Management System (Project #102)',
    university: 'Punjab Tianjin University of Technology (PTUT)',
    department: 'Department of Software Engineering Technology',
    professor: 'Dr. Zaigham Mushtaq',
    counts: {
      students: seed.students.length,
      teachers: seed.teachers.length,
      subjects: seed.subjects.length,
      classes: seed.classes.length,
      schedules: seed.schedules.length,
      attendance: seed.attendance.length,
    },
  });
}
