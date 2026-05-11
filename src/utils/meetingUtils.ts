/**
 * Generates a Google Calendar 'Create Event' link with pre-filled details.
 */
export function generateGoogleCalendarLink(meeting: {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  location?: string;
}): string {
  const start = meeting.startTime.replace(/[-:]/g, '').split('.')[0] + 'Z';
  const end = meeting.endTime.replace(/[-:]/g, '').split('.')[0] + 'Z';

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: meeting.title,
    details: meeting.description,
    location: meeting.location || '',
    dates: `${start}/${end}`,
  });

  return `https://www.google.com/calendar/render?${params.toString()}`;
}
