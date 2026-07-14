import { Contest } from '../types';

/**
 * Formats a Date object or ISO string into the iCalendar UTC date format: YYYYMMDDTHHMMSSZ
 */
function formatToICSDate(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) {
    return '19700101T000000Z';
  }
  
  const pad = (n: number) => n.toString().padStart(2, '0');
  
  const yyyy = date.getUTCFullYear();
  const mm = pad(date.getUTCMonth() + 1);
  const dd = pad(date.getUTCDate());
  const hh = pad(date.getUTCHours());
  const min = pad(date.getUTCMinutes());
  const ss = pad(date.getUTCSeconds());
  
  return `${yyyy}${mm}${dd}T${hh}${min}${ss}Z`;
}

/**
 * Escapes characters in iCalendar text fields
 */
function escapeICSText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n');
}

/**
 * Generates an iCalendar string from a list of contests
 */
export function generateICSString(contests: Contest[]): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ContestPulse//NONSGML Contest Tracker//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  contests.forEach((contest) => {
    const start = new Date(contest.startTime);
    const end = new Date(start.getTime() + (contest.durationSeconds * 1000));
    
    const dtStamp = formatToICSDate(new Date());
    const dtStart = formatToICSDate(start);
    const dtEnd = formatToICSDate(end);
    
    const uid = `contest-${contest.id}-${start.getTime()}@contestpulse.app`;
    const summary = `[${contest.platform.toUpperCase()}] ${contest.title}`;
    const description = `Platform: ${contest.platform.toUpperCase()}\\nContest Link: ${contest.url}\\nDuration: ${Math.round(contest.durationSeconds / 3600)}h ${Math.round((contest.durationSeconds % 3600) / 60)}m`;
    const location = contest.platform.toUpperCase();

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${uid}`);
    lines.push(`DTSTAMP:${dtStamp}`);
    lines.push(`DTSTART:${dtStart}`);
    lines.push(`DTEND:${dtEnd}`);
    lines.push(`SUMMARY:${escapeICSText(summary)}`);
    lines.push(`DESCRIPTION:${escapeICSText(description)}`);
    lines.push(`LOCATION:${escapeICSText(location)}`);
    lines.push('END:VEVENT');
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/**
 * Downloads an iCalendar file containing the specified contests
 */
export function downloadICS(contests: Contest[], fileName: string = 'contests.ics'): void {
  if (contests.length === 0) {
    alert('No contests selected for export.');
    return;
  }
  
  const icsContent = generateICSString(contests);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
