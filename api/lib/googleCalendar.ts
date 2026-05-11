import { google } from 'googleapis';
import { JWT } from 'google-auth-library';
import dotenv from 'dotenv';

dotenv.config();

const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

export async function createGoogleMeeting(details: {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  guestEmail: string;
}) {
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!clientEmail || !privateKey) {
    throw new Error('Google Calendar Service Account credentials missing in .env');
  }

  const auth = new JWT({
    email: clientEmail,
    key: privateKey,
    scopes: SCOPES,
  });

  const calendar = google.calendar({ version: 'v3', auth });

  const event = {
    summary: details.title,
    description: details.description,
    start: {
      dateTime: details.startTime,
      timeZone: 'Asia/Kolkata',
    },
    end: {
      dateTime: details.endTime,
      timeZone: 'Asia/Kolkata',
    },
    attendees: [{ email: details.guestEmail }],
    conferenceData: {
      createRequest: {
        requestId: `crm-${Date.now()}`,
        conferenceSolutionKey: { type: 'hangoutsMeet' },
      },
    },
  };

  try {
    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: event,
      conferenceDataVersion: 1,
    });

    return {
      eventId: response.data.id,
      hangoutLink: response.data.hangoutLink,
      htmlLink: response.data.htmlLink,
    };
  } catch (error) {
    console.error('Google Calendar API Error:', error);
    throw error;
  }
}
