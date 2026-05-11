import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

async function createGoogleMeeting(details: {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  guestEmail: string;
}) {
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!clientEmail || !privateKey) {
    throw new Error('Google Calendar Service Account credentials missing');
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
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { title, description, startTime, endTime, guestEmail } = req.body;

  console.log('Google Calendar - Client Email:', process.env.GOOGLE_CLIENT_EMAIL ? 'SET' : 'MISSING');
  console.log('Google Calendar - Private Key:', process.env.GOOGLE_PRIVATE_KEY ? 'SET' : 'MISSING');

  try {
    const meeting = await createGoogleMeeting({
      title,
      description,
      startTime,
      endTime,
      guestEmail
    });
    console.log('Meeting created successfully:', meeting);
    res.status(200).json(meeting);
  } catch (error: any) {
    console.error("Meeting creation error:", error.message);
    res.status(500).json({ error: error.message || "Failed to create Google Meeting" });
  }
}
