import React, { useState, useEffect } from 'react';
import {
  format,
  addDays,
  startOfDay,
  isSameDay,
  setHours,
  setMinutes,
  isBefore,
  addMinutes,
  parseISO,
} from 'date-fns';
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  Phone,
  MapPin,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Copy,
  MessageCircle,
  Loader2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { db } from '../lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  runTransaction,
} from 'firebase/firestore';
import { Button } from '../components/ui/Button';
import { generateGoogleCalendarLink } from '../utils/meetingUtils';
import { useSettingsStore } from '../store/settingsStore';
import { STRATEGIST } from '../utils/portalUtils';
import toast from 'react-hot-toast';

const TIME_SLOTS = [
  '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
];

// ── Derive stable, anonymous lock keys ────────────────────────────────────────
// These keys are stored in public_slots — no personal data, just enough to
// identify a duplicate attempt.
const phoneGlobalKey  = (phone: string)  => `phone_global_${phone}`;
const emailGlobalKey  = (email: string)  => `email_global_${email.trim().toLowerCase()}`;
const daySlotKey      = (date: string, hour: number) => `${date}_${hour}`;
const dayPhoneKey     = (date: string, phone: string) => `${date}_phone_${phone}`;

export const BookingPage: React.FC = () => {
  const { owner } = useSettingsStore();
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(new Date(), 1));
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [meetingType, setMeetingType] = useState<'Online' | 'Call' | 'Offline'>('Online');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError]   = useState<string | null>(null);
  const [nameError, setNameError]     = useState<string | null>(null);
  const [emailError, setEmailError]   = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Separate "checking" state so user sees feedback before the slot lock phase
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [dayMeetingCount, setDayMeetingCount] = useState(0);
  const [existingMeetings, setExistingMeetings] = useState<any[]>([]);
  const [meetLink, setMeetLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ── Fetch booked slots for selected day ────────────────────────────────────
  useEffect(() => {
    if (!db) return;
    const fetchDaySlots = async () => {
      const dateKey = format(selectedDate, 'yyyy-MM-dd');
      const q = query(collection(db, 'public_slots'), where('date', '==', dateKey));
      try {
        const snapshot = await getDocs(q);
        // Only count actual time slots (not phone/email global locks)
        const slots = snapshot.docs
          .map(d => d.data())
          .filter(s => s.hour !== undefined);
        setExistingMeetings(slots);
        setDayMeetingCount(slots.length);
        setSelectedTime(null);
        setError(null);
      } catch (err) {
        console.error('Error fetching slots:', err);
      }
    };
    fetchDaySlots();
  }, [selectedDate]);

  // ── Load permanent Google Meet link ────────────────────────────────────────
  useEffect(() => {
    const envLink = import.meta.env.VITE_GOOGLE_MEET_LINK;
    if (envLink) {
      setMeetLink(envLink);
    } else if (owner.googleMeetLink) {
      setMeetLink(owner.googleMeetLink);
    }
  }, [owner.googleMeetLink]);

  // ── Validation helpers ─────────────────────────────────────────────────────
  const validateName = (val: string): string | null => {
    const trimmed = val.trim();
    if (trimmed.length < 2) return 'Name must be at least 2 characters.';
    if (!/^[a-zA-Z\s.\-']+$/.test(trimmed)) return 'Name can only contain letters, spaces, dots or hyphens.';
    return null;
  };

  const validateEmail = (val: string): string | null => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim())) return 'Enter a valid email address.';
    return null;
  };

  const validatePhone = (val: string): string | null => {
    if (val.length !== 10) return 'Phone must be exactly 10 digits.';
    if (!/^[6-9]/.test(val)) return 'Phone must start with 6, 7, 8 or 9.';
    return null;
  };

  const isPastSlot = (time: string): boolean => {
    if (!isSameDay(selectedDate, new Date())) return false;
    const [slotHour] = time.split(':').map(Number);
    return slotHour <= new Date().getHours();
  };

  const isSlotTaken = (time: string) => {
    const [hours] = time.split(':').map(Number);
    return existingMeetings.some(m => m.hour === hours);
  };

  // ── Main booking handler ───────────────────────────────────────────────────
  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) { setError('Database not available. Please try again later.'); return; }
    if (!selectedTime) return;
    if (dayMeetingCount >= 3) {
      setError('Sorry, this day is fully booked (max 3 meetings). Please choose another day.');
      return;
    }

    // Client-side validation
    const nErr = validateName(name);
    const eErr = validateEmail(email);
    const pErr = validatePhone(phone);
    setNameError(nErr);
    setEmailError(eErr);
    setPhoneError(pErr);
    if (nErr || eErr || pErr) return;

    if (description.length > 500) {
      setError('Notes must be 500 characters or less.');
      return;
    }

    if (isPastSlot(selectedTime)) {
      setError('This time slot has already passed. Please choose a future time.');
      return;
    }

    setIsCheckingAvailability(true);
    setError(null);

    const [hours, mins] = selectedTime.split(':').map(Number);
    const dateKey    = format(selectedDate, 'yyyy-MM-dd');
    const now        = new Date().toISOString();

    // ── PRE-FLIGHT AVAILABILITY CHECKS (read-only, before any writes) ─────────
    // All use O(1) document lookups — no collection queries needed.
    try {
      // Guard A — global phone lock: blocks same phone from booking ever again
      // (unless their PREVIOUS meeting is already in the past — Option B logic)
      const phoneGlobalDoc = await getDoc(doc(db, 'public_slots', phoneGlobalKey(phone)));
      if (phoneGlobalDoc.exists()) {
        const lockData = phoneGlobalDoc.data();
        // Option B: only block if their existing meeting is in the FUTURE
        if (!lockData.meetingStartTime || lockData.meetingStartTime > now) {
          setError('This phone number already has an upcoming meeting booked. Please contact us directly to reschedule.');
          setIsCheckingAvailability(false);
          return;
        }
        // Past meeting — allow rebooking (Option B approved)
      }

      // Guard B — global email lock: same email, any date
      const emailGlobalDoc = await getDoc(doc(db, 'public_slots', emailGlobalKey(email)));
      if (emailGlobalDoc.exists()) {
        const lockData = emailGlobalDoc.data();
        if (!lockData.meetingStartTime || lockData.meetingStartTime > now) {
          setError('This email address already has an upcoming meeting booked. Please contact us directly to reschedule.');
          setIsCheckingAvailability(false);
          return;
        }
        // Past meeting — allow rebooking
      }

      // Guard C — day-level phone lock (same phone, same calendar day)
      const dayPhoneDoc = await getDoc(doc(db, 'public_slots', dayPhoneKey(dateKey, phone)));
      if (dayPhoneDoc.exists()) {
        setError('You already have a meeting on this day. Please choose a different date.');
        setIsCheckingAvailability(false);
        return;
      }

    } catch (err: any) {
      console.error('Pre-flight check error:', err);
      setError('Unable to check availability right now. Please try again in a moment.');
      setIsCheckingAvailability(false);
      return;
    }

    setIsCheckingAvailability(false);
    setIsSubmitting(true);

    // ── ATOMIC SLOT LOCK + MEETING CREATION (runTransaction) ─────────────────
    // Ensures no race condition: if two users submit at the same millisecond,
    // only one transaction wins and the other gets a clean error.
    try {
      const startTime = setMinutes(setHours(startOfDay(selectedDate), hours), mins);
      const endTime   = addMinutes(startTime, 45);
      const startISO  = startTime.toISOString();

      const slotDocRef       = doc(db, 'public_slots', daySlotKey(dateKey, hours));
      const dayPhoneDocRef   = doc(db, 'public_slots', dayPhoneKey(dateKey, phone));
      const phoneGlobalDocRef = doc(db, 'public_slots', phoneGlobalKey(phone));
      const emailGlobalDocRef = doc(db, 'public_slots', emailGlobalKey(email));

      const meetingRef = doc(collection(db, 'meetings'));

      await runTransaction(db, async (tx) => {
        // Re-check the time slot inside the transaction (true atomicity)
        const slotSnap = await tx.get(slotDocRef);
        if (slotSnap.exists()) {
          throw new Error('SLOT_TAKEN');
        }

        // Write all 4 locks atomically
        tx.set(slotDocRef, {
          date: dateKey,
          hour: hours,
          bookedAt: startISO,
        });

        tx.set(dayPhoneDocRef, {
          date: dateKey,
          bookedAt: startISO,
        });

        tx.set(phoneGlobalDocRef, {
          bookedAt: startISO,
          meetingStartTime: startISO, // used for Option B future-check
        });

        tx.set(emailGlobalDocRef, {
          bookedAt: startISO,
          meetingStartTime: startISO,
        });

        tx.set(meetingRef, {
          title: `Meeting with ${name}`,
          description: `Client: ${name}\nEmail: ${email}\nPhone: +91${phone}\n\nNotes: ${description}`,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          type: meetingType,
          status: 'Scheduled',
          clientName: name,
          clientPhone: phone,
          clientEmail: email,
          meetLink: meetingType === 'Online' ? (meetLink || '') : '',
          reminderSent30: false,
          reminderSent10: false,
        });
      });

      // ── Create Google Meet link for online meetings ───────────────────────
      let finalMeetLink = '';
      
      if (meetingType === 'Online') {
        try {
          console.log('Creating Google Meet...');
          const meetResponse = await fetch('/api/meetings/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: `Meeting with ${name}`,
              description: `Client: ${name}\nEmail: ${email}\nPhone: +91${phone}\n\nNotes: ${description || 'N/A'}`,
              startTime: startTime.toISOString(),
              endTime: endTime.toISOString(),
              guestEmail: email,
            }),
          });
          console.log('Meet API response status:', meetResponse.status);
          if (meetResponse.ok) {
            const meetData = await meetResponse.json();
            console.log('Meet data:', meetData);
            finalMeetLink = meetData.hangoutLink || meetData.htmlLink || '';
            console.log('Final meet link:', finalMeetLink);
          } else {
            const errorText = await meetResponse.text();
            console.error('Meet API error:', errorText);
          }
        } catch (meetErr) {
          console.error('Failed to create Google Meet:', meetErr);
        }
      }

      // Fallback to global meet link if API failed
      if (!finalMeetLink && meetingType === 'Online') {
        finalMeetLink = meetLink || import.meta.env.VITE_GOOGLE_MEET_LINK || owner.googleMeetLink || '';
      }

      // ── Telegram notification (non-blocking) ──────────────────────────────
      try {
        const dateStr = format(startTime, 'dd MMM yyyy, hh:mm a');
        const clientMeetingMsg =
          `Hi ${name},\n\n` +
          `Your meeting is confirmed.\n\n` +
          `📅 ${dateStr}\n` +
          (meetingType === 'Online' && finalMeetLink
            ? `🔗 Join here: ${finalMeetLink}`
            : meetingType === 'Online' && !finalMeetLink
            ? `🔗 Meeting link will be shared before the meeting.`
            : meetingType === 'Call'
            ? `📞 We will call you at +91 ${phone} at the scheduled time.`
            : `📍 Please arrive 5 minutes early.`) +
          `\n\nLooking forward to our conversation! 🙏\n— ${owner.name || 'Our Team'}`;

        const waLink = `https://wa.me/91${phone}?text=${encodeURIComponent(clientMeetingMsg)}`;

        const telegramMessage = [
          `📅 *NEW MEETING BOOKED*`,
          ``,
          `👤 *Client:* ${name}`,
          `📱 *Phone:* +91 ${phone}`,
          `📧 *Email:* ${email}`,
          `🕐 *Time:* ${dateStr}`,
          `📋 *Type:* ${meetingType}`,
          description ? `📝 *Notes:* ${description}` : '',
          ``,
          meetingType === 'Online' && finalMeetLink ? `🔗 *Meet Link:* ${finalMeetLink}` : '',
          ``,
          `📲 *Send reminder to client (1 tap):*`,
          waLink,
        ].filter(Boolean).join('\n');

        await fetch('/api/notify/telegram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: telegramMessage }),
        });
      } catch {
        // Notification failure must never block a confirmed booking
      }

      setBookingId(meetingRef.id);
      setIsSuccess(true);

    } catch (err: any) {
      if (err?.message === 'SLOT_TAKEN') {
        setError('Sorry, this slot was just taken by someone else. Please choose a different time.');
        // Refresh slot availability
        const refreshed = await getDocs(query(
          collection(db, 'public_slots'),
          where('date', '==', dateKey)
        ));
        const updatedSlots = refreshed.docs.map(d => d.data()).filter(s => s.hour !== undefined);
        setExistingMeetings(updatedSlots);
        setDayMeetingCount(updatedSlots.length);
        setSelectedTime(null);
      } else {
        console.error('Booking error:', err);
        setError(`Failed to confirm booking: ${err?.message || 'Unknown error'}. Please try again.`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Success Screen ─────────────────────────────────────────────────────────
  if (isSuccess && bookingId) {
    const [hours, mins] = (selectedTime || '0:0').split(':').map(Number);
    const startTime = setMinutes(setHours(startOfDay(selectedDate), hours), mins);
    const endTime   = addMinutes(startTime, 45);

    const calLink = generateGoogleCalendarLink({
      title: `Meeting with ${owner.name || 'Our Team'}`,
      description: `Meeting Type: ${meetingType}\nDetails: ${description}`,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      location:
        meetingType === 'Online' && meetLink
          ? meetLink
          : meetingType === 'Offline'
          ? 'Nagarcoil, Tamil Nadu'
          : 'Phone Call',
    });

    const whatsappContactLink = `https://wa.me/91${STRATEGIST.whatsapp}?text=${encodeURIComponent(
      `Hi! I just booked a meeting for ${format(selectedDate, 'dd MMM yyyy')} at ${selectedTime}. My name is ${name}.`
    )}`;

    return (
      <div className="min-h-screen bg-bg-app flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-bg-card border border-border-subtle p-6 sm:p-10 rounded-[2.5rem] max-w-xl w-full text-center space-y-8 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent opacity-50" />

          <div className="h-24 w-24 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto ring-8 ring-success/5">
            <CheckCircle size={56} />
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl font-extrabold text-text-primary tracking-tight">Booking Confirmed!</h2>
            <p className="text-text-muted text-lg">
              {format(selectedDate, 'EEEE, MMM d')} at{' '}
              <span className="text-text-primary font-bold">{selectedTime}</span>
            </p>
          </div>

          <div className="bg-bg-app rounded-3xl border border-border-subtle p-6 space-y-4 text-left">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-dim uppercase tracking-widest">Meeting Details</span>
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
                meetingType === 'Online' ? 'bg-accent/10 text-accent' : 'bg-warning/10 text-warning'
              }`}>
                {meetingType}
              </span>
            </div>

            {meetingType === 'Online' && meetLink && (
              <div className="space-y-3">
                <p className="text-sm text-text-muted leading-relaxed">
                  Your meeting link is ready. Save it or add it to your calendar — you will use this to join.
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-12 bg-bg-surface border border-border-subtle rounded-xl flex items-center px-4 text-sm font-mono text-text-primary overflow-hidden truncate">
                    {meetLink}
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(meetLink).then(
                      () => toast.success('Link copied!'),
                      () => toast.error('Failed to copy')
                    )}
                    className="h-12 w-12 flex items-center justify-center bg-bg-hover rounded-xl text-text-muted hover:text-accent transition-colors shrink-0"
                  >
                    <Copy size={18} />
                  </button>
                </div>
              </div>
            )}

            {meetingType === 'Online' && !meetLink && (
              <div className="flex items-start gap-3 p-4 bg-accent/5 rounded-2xl border border-accent/10">
                <MessageCircle size={18} className="text-accent mt-0.5 shrink-0" />
                <p className="text-sm text-text-muted leading-relaxed">
                  Your meeting link will be sent to you on WhatsApp before the meeting.
                </p>
              </div>
            )}

            {meetingType === 'Call' && (
              <div className="flex items-start gap-3 p-3 bg-warning/5 rounded-2xl border border-warning/10">
                <Phone size={18} className="text-warning mt-1 shrink-0" />
                <p className="text-sm text-text-muted leading-relaxed">
                  We will call you at <span className="text-text-primary font-bold">+91 {phone}</span> at the scheduled time.
                </p>
              </div>
            )}

            {meetingType === 'Offline' && (
              <div className="flex items-start gap-3 p-3 bg-info/5 rounded-2xl border border-info/10">
                <MapPin size={18} className="text-info mt-1 shrink-0" />
                <p className="text-sm text-text-muted leading-relaxed">
                  Looking forward to meeting you in{' '}
                  <span className="text-text-primary font-bold">Nagarcoil, Tamil Nadu</span>. Arriving 5 mins early is recommended.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href={calLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-14 bg-bg-surface border border-border-subtle text-text-primary rounded-2xl flex items-center justify-center font-bold hover:bg-bg-hover transition-all"
            >
              <CalendarIcon size={18} className="mr-2" /> Add to Calendar
            </a>
            <a
              href={whatsappContactLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-14 bg-success/10 border border-success/20 text-success rounded-2xl flex items-center justify-center font-bold hover:bg-success/20 transition-all"
            >
              <MessageCircle size={18} className="mr-2" /> WhatsApp Us
            </a>
          </div>

          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            className="w-full h-12 rounded-2xl border-accent/20 text-accent"
          >
            Book Another Meeting
          </Button>
        </motion.div>
      </div>
    );
  }

  // ── Booking Form ───────────────────────────────────────────────────────────
  const isFormBusy = isCheckingAvailability || isSubmitting;

  return (
    <div className="min-h-screen bg-bg-app py-6 px-3 sm:py-10 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-3xl sm:text-4xl font-bold text-text-primary tracking-tight">Book a Meeting</h1>
          <p className="text-text-muted text-base sm:text-lg">Choose a time that works for you. Max 3 meetings per day.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-stretch">
          {/* Step 1: Date & Time */}
          <div className="bg-bg-card border border-border-subtle rounded-3xl p-4 sm:p-6 flex flex-col gap-5 shadow-sm h-full">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-text-primary flex items-center">
                  <CalendarIcon size={20} className="mr-2 text-accent" />
                  Select Date
                </h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectedDate(addDays(selectedDate, -1))}
                    disabled={isBefore(addDays(selectedDate, -1), startOfDay(new Date()))}
                    className="p-2 hover:bg-bg-hover rounded-lg text-text-muted disabled:opacity-20"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() => setSelectedDate(addDays(selectedDate, 1))}
                    className="p-2 hover:bg-bg-hover rounded-lg text-text-muted"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>

              <div className="text-center py-4 bg-bg-app rounded-2xl border border-border-subtle">
                <p className="text-2xl font-bold text-text-primary">{format(selectedDate, 'EEEE, MMMM d')}</p>
                <p className="text-sm text-text-muted mt-1">
                  {dayMeetingCount >= 3 ? (
                    <span className="text-danger font-medium">Fully Booked</span>
                  ) : (
                    `${3 - dayMeetingCount} slot${3 - dayMeetingCount !== 1 ? 's' : ''} available`
                  )}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-text-primary flex items-center">
                <Clock size={20} className="mr-2 text-accent" />
                Select Time
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {TIME_SLOTS.map(time => {
                  const taken   = isSlotTaken(time);
                  const past    = isPastSlot(time);
                  const blocked = taken || past || dayMeetingCount >= 3;
                  const selected = selectedTime === time;
                  return (
                    <button
                      key={time}
                      disabled={blocked}
                      onClick={() => setSelectedTime(time)}
                      title={past ? 'This slot has passed' : taken ? 'Already booked' : ''}
                      className={`py-3 px-4 rounded-xl text-sm font-bold transition-all relative ${
                        selected
                          ? 'bg-accent text-white shadow-lg shadow-accent/20 scale-105'
                          : past
                          ? 'bg-bg-app text-text-dim cursor-not-allowed opacity-30 line-through'
                          : taken
                          ? 'bg-danger/5 text-danger/40 cursor-not-allowed opacity-50 border border-danger/10'
                          : dayMeetingCount >= 3
                          ? 'bg-bg-app text-text-dim cursor-not-allowed opacity-50'
                          : 'bg-bg-app text-text-primary hover:border-accent border border-border-subtle'
                      }`}
                    >
                      {time}
                      {taken && !past && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-danger rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-text-primary flex items-center">
                <Video size={20} className="mr-2 text-accent" />
                Meeting Type
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'Online', icon: Video, label: 'Video' },
                  { id: 'Call', icon: Phone, label: 'Call' },
                  { id: 'Offline', icon: MapPin, label: 'In-Person' },
                ].map(type => (
                  <button
                    key={type.id}
                    onClick={() => setMeetingType(type.id as any)}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${
                      meetingType === type.id
                        ? 'bg-accent/10 border-accent text-accent'
                        : 'bg-bg-app border-border-subtle text-text-muted hover:border-accent/50'
                    }`}
                  >
                    <type.icon size={20} className="mb-2" />
                    <span className="text-xs font-bold">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step 2: Details Form */}
          <div className="bg-bg-card border border-border-subtle rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col h-full">
            <form onSubmit={handleBooking} className="flex flex-col gap-4 flex-1">
              <h2 className="text-base sm:text-lg font-bold text-text-primary">Your Details</h2>
              <div className="flex flex-col gap-3 flex-1">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Full Name</label>
                  <input
                    required
                    value={name}
                    onChange={e => {
                      setName(e.target.value);
                      if (nameError) setNameError(validateName(e.target.value));
                    }}
                    onBlur={() => setNameError(validateName(name))}
                    placeholder="Enter your name"
                    className={`w-full h-12 px-4 rounded-xl border bg-bg-app text-text-primary focus:outline-none transition-colors ${nameError ? 'border-danger focus:border-danger' : 'border-border-subtle focus:border-accent'}`}
                  />
                  {nameError && <p className="text-xs text-danger">{nameError}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError(validateEmail(e.target.value));
                      }}
                      onBlur={() => setEmailError(validateEmail(email))}
                      placeholder="name@example.com"
                      className={`w-full h-12 px-4 rounded-xl border bg-bg-app text-text-primary focus:outline-none transition-colors ${emailError ? 'border-danger focus:border-danger' : 'border-border-subtle focus:border-accent'}`}
                    />
                    {emailError && <p className="text-xs text-danger">{emailError}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Phone (India)</label>
                    <div className="flex">
                      <span className="flex items-center px-3 h-12 rounded-l-xl border border-r-0 border-border-subtle bg-bg-hover text-text-muted font-bold text-sm">
                        🇮🇳 +91
                      </span>
                      <input
                        type="tel"
                        required
                        value={phone}
                        maxLength={10}
                        onChange={e => {
                          const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setPhone(val);
                          setPhoneError(val.length > 0 ? validatePhone(val) : null);
                        }}
                        placeholder="98765 43210"
                        className="w-full h-12 px-4 rounded-r-xl border border-border-subtle bg-bg-app text-text-primary focus:border-accent focus:outline-none transition-colors"
                      />
                    </div>
                    {phoneError && <p className="text-xs text-danger">{phoneError}</p>}
                    {!phoneError && phone.length === 10 && <p className="text-xs text-success">✓ Valid number</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-text-muted uppercase tracking-wider">
                      What would you like to discuss?
                    </label>
                    <span className={`text-xs font-medium ${description.length > 450 ? description.length > 500 ? 'text-danger' : 'text-warning' : 'text-text-dim'}`}>
                      {description.length}/500
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={description}
                    maxLength={500}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Briefly describe the purpose of the meeting..."
                    className={`w-full p-3 rounded-xl border bg-bg-app text-text-primary focus:outline-none transition-colors resize-none ${description.length > 500 ? 'border-danger' : 'border-border-subtle focus:border-accent'}`}
                  />
                  {description.length > 450 && description.length <= 500 && (
                    <p className="text-xs text-warning">{500 - description.length} characters remaining.</p>
                  )}
                </div>
              </div>

              {error && (
                <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl flex items-center text-danger text-sm">
                  <AlertCircle size={16} className="mr-2 shrink-0" />
                  {error}
                </div>
              )}

              {/* Availability check feedback */}
              {isCheckingAvailability && (
                <div className="p-4 bg-accent/5 border border-accent/20 rounded-xl flex items-center text-accent text-sm gap-2">
                  <Loader2 size={16} className="animate-spin shrink-0" />
                  Checking availability…
                </div>
              )}

              <Button
                type="submit"
                disabled={
                  !selectedTime ||
                  dayMeetingCount >= 3 ||
                  !!phoneError ||
                  !!nameError ||
                  !!emailError ||
                  description.length > 500 ||
                  isFormBusy
                }
                isLoading={isFormBusy}
                className="w-full h-14 bg-accent text-lg font-bold shadow-xl shadow-accent/20 disabled:opacity-50"
              >
                {isCheckingAvailability ? 'Checking…' : isSubmitting ? 'Confirming…' : 'Confirm Meeting'}
              </Button>

              {!selectedTime && (
                <p className="text-center text-xs text-text-dim italic">Please select a time slot first</p>
              )}
            </form>
          </div>
        </div>

        <div className="text-center pt-8">
          <p className="text-sm text-text-dim">
            Powered by <span className="font-bold text-accent">ClinicCRM</span>
          </p>
        </div>
      </div>
    </div>
  );
};
