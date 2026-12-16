import {
  AttendanceRecord,
  ClassSection,
  CmsDatabase,
  Enrollment,
  ScheduleConflict,
  ScheduleSlot,
  Subject,
  SubjectAttendanceSummary,
  Teacher,
  WeekDay,
} from '@/types/cms';

export const WEEK_DAYS: WeekDay[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const LOW_ATTENDANCE_THRESHOLD = 75;

export function parseTimeToMinutes(timeStr: string): number {
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return -1;
  return hours * 60 + minutes;
}

export function formatTime12h(timeStr: string): string {
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr);
  if (Number.isNaN(hours)) return timeStr;
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${minutesStr} ${period}`;
}

export function timesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const a1 = parseTimeToMinutes(startA);
  const a2 = parseTimeToMinutes(endA);
  const b1 = parseTimeToMinutes(startB);
  const b2 = parseTimeToMinutes(endB);
  if (a1 < 0 || a2 < 0 || b1 < 0 || b2 < 0) return false;
  return a1 < b2 && b1 < a2;
}

export function detectScheduleConflicts(
  candidate: Omit<ScheduleSlot, 'id'> & { id?: string },
  existingSchedules: ScheduleSlot[],
  teachers: Teacher[],
  classes: ClassSection[],
  subjects: Subject[]
): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];
  const startMin = parseTimeToMinutes(candidate.startTime);
  const endMin = parseTimeToMinutes(candidate.endTime);

  if (startMin < 0 || endMin < 0 || endMin <= startMin) {
    return [
      {
        type: 'class',
        message: 'End time must be strictly after start time.',
        conflictingSlotId: 'time-range',
      },
    ];
  }

  const teacherMap = new Map(teachers.map((t) => [t.id, t]));
  const classMap = new Map(classes.map((c) => [c.id, c]));
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  for (const slot of existingSchedules) {
    if (candidate.id && slot.id === candidate.id) continue;
    if (slot.day !== candidate.day) continue;
    if (!timesOverlap(candidate.startTime, candidate.endTime, slot.startTime, slot.endTime)) {
      continue;
    }

    const slotClass = classMap.get(slot.classId)?.name ?? 'Unknown Class';
    const slotSubject = subjectMap.get(slot.subjectId)?.code ?? 'Subject';
    const timeRange = `${formatTime12h(slot.startTime)} - ${formatTime12h(slot.endTime)}`;

    if (slot.teacherId === candidate.teacherId) {
      const teacherName = teacherMap.get(slot.teacherId)?.name ?? 'Selected Teacher';
      conflicts.push({
        type: 'teacher',
        conflictingSlotId: slot.id,
        message: `Teacher conflict: ${teacherName} is already teaching ${slotSubject} (${slotClass}) on ${slot.day} (${timeRange}) in ${slot.room}.`,
      });
    }

    if (
      slot.room.trim().toLowerCase() === candidate.room.trim().toLowerCase() &&
      candidate.room.trim().length > 0
    ) {
      const teacherName = teacherMap.get(slot.teacherId)?.name ?? 'another instructor';
      conflicts.push({
        type: 'room',
        conflictingSlotId: slot.id,
        message: `Room/Lab conflict: ${slot.room} is already occupied by ${slotClass} (${slotSubject} with ${teacherName}) on ${slot.day} (${timeRange}).`,
      });
    }

    if (slot.classId === candidate.classId) {
      conflicts.push({
        type: 'class',
        conflictingSlotId: slot.id,
        message: `Class timetable conflict: ${slotClass} already has ${slotSubject} scheduled on ${slot.day} (${timeRange}) in ${slot.room}.`,
      });
    }
  }

  return conflicts;
}

export function hasDuplicateEnrollment(
  enrollments: Enrollment[],
  studentId: string,
  classId: string,
  subjectId: string
): boolean {
  return enrollments.some(
    (e) =>
      e.studentId === studentId &&
      e.classId === classId &&
      e.subjectId === subjectId
  );
}

/**
 * Computes effective attendance percentage.
 * Late counts as attended (0.75 or full? Standard university policy: Present and Late both count toward attended sessions,
 * or Present = 1, Late = 1 with Late tracked separately; let's count Present + Late as attended for % while showing Late explicitly).
 */
export function computeAttendancePercentage(records: AttendanceRecord[]): number {
  if (records.length === 0) return 100;
  const attended = records.filter(
    (r) => r.status === 'Present' || r.status === 'Late'
  ).length;
  return Math.round((attended / records.length) * 1000) / 10;
}

export function getStudentSubjectSummaries(
  studentId: string,
  db: CmsDatabase
): SubjectAttendanceSummary[] {
  const studentEnrollments = db.enrollments.filter((e) => e.studentId === studentId);
  const enrolledSubjectIds = Array.from(
    new Set(studentEnrollments.map((e) => e.subjectId))
  );
  const subjectMap = new Map(db.subjects.map((s) => [s.id, s]));

  return enrolledSubjectIds
    .map((subjectId) => {
      const subject = subjectMap.get(subjectId);
      if (!subject) return null;
      const records = db.attendance.filter(
        (a) => a.studentId === studentId && a.subjectId === subjectId
      );
      const present = records.filter((r) => r.status === 'Present').length;
      const late = records.filter((r) => r.status === 'Late').length;
      const absent = records.filter((r) => r.status === 'Absent').length;
      const percentage =
        records.length > 0 ? computeAttendancePercentage(records) : 100;

      return {
        subject,
        totalClasses: records.length,
        present,
        late,
        absent,
        percentage,
        isLowAttendance: records.length > 0 && percentage < LOW_ATTENDANCE_THRESHOLD,
      };
    })
    .filter((item): item is SubjectAttendanceSummary => item !== null)
    .sort((a, b) => a.subject.code.localeCompare(b.subject.code));
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLatestAttendanceDate(attendance: AttendanceRecord[]): string {
  if (attendance.length === 0) return getTodayIsoDate();
  return attendance.reduce(
    (latest, rec) => (rec.date > latest ? rec.date : latest),
    attendance[0].date
  );
}

export function exportToCsv(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes('"') || str.includes(',') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvLines], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
