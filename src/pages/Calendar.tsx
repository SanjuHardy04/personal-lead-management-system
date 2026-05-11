import React, { useState, useEffect } from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  parseISO,
  isWithinInterval
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, AlertCircle, Video, MapPin, Phone, Plus, X, FolderOpen, Link as LinkIcon, Copy, Check } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';
import { useMeetingsStore } from '../store/meetingsStore';
import { useLeadsStore } from '../store/leadsStore';
import { db } from '../lib/firebase';
import { collection, doc, runTransaction } from 'firebase/firestore';
import { Lead, Meeting } from '../types';
import { STAGE_COLORS } from '../constants/constants';
import { Button } from '../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date>(new Date());
  const [isDayModalOpen, setIsDayModalOpen] = useState(false);
  const [isAddMeetingModalOpen, setIsAddMeetingModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const { activeProjects } = useProjects();
  const { meetings, deleteMeeting } = useMeetingsStore();
  const { leads } = useLeadsStore();

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  const handleCopyLink = () => {
    const bookingUrl = `${window.location.origin}/book`;
    try {
      navigator.clipboard.writeText(bookingUrl);
      setCopied(true);
      toast.success('Booking link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDay(today);
  };

  const getProjectsForDay = (day: Date) => {
    return activeProjects.filter(p => {
      if (!p.deadline) return false;
      const deadline = parseISO(p.deadline);
      const start = p.startDate ? parseISO(p.startDate) : deadline;
      if (isSameDay(day, deadline)) return true;
      if (p.startDate) {
        return isWithinInterval(day, { start, end: deadline });
      }
      return false;
    });
  };

  const getMeetingsForDay = (day: Date) => {
    return meetings.filter(m => isSameDay(day, parseISO(m.startTime)));
  };

  const todayMeetings = getMeetingsForDay(new Date());

  const handleDayClick = (day: Date) => {
    setSelectedDay(day);
    if (!isMobile) {
      setIsDayModalOpen(true);
    }
  };

  return (
    <PageWrapper>
      <div className="space-y-6">
        {/* Today's Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-accent/10 border border-accent/20 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-accent">Today's Schedule</h3>
              <p className="text-sm text-text-muted">
                {todayMeetings.length > 0 
                  ? `You have ${todayMeetings.length} meeting${todayMeetings.length > 1 ? 's' : ''} scheduled for today.`
                  : "No meetings scheduled for today."}
              </p>
            </div>
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <Button 
                variant="outline" 
                onClick={handleCopyLink}
                className="flex-1 sm:flex-none border-accent text-accent hover:bg-accent/10 py-2 sm:py-2.5 px-3 sm:px-4 text-xs sm:text-sm"
              >
                {copied ? <Check size={16} className="mr-2" /> : <LinkIcon size={16} className="mr-2" />}
                {copied ? 'Copied' : 'Link'}
              </Button>
              <Button 
                onClick={() => setIsAddMeetingModalOpen(true)} 
                className="flex-1 sm:flex-none bg-accent hover:bg-accent/90 py-2 sm:py-2.5 px-3 sm:px-4 text-xs sm:text-sm"
              >
                <Plus size={16} className="mr-2" />
                Add
              </Button>
            </div>
          </div>
          
          <div className="bg-bg-card border border-border-subtle rounded-2xl p-6 flex items-center space-x-4">
            <div className="h-12 w-12 rounded-xl bg-warning/10 flex items-center justify-center text-warning">
              <AlertCircle size={24} />
            </div>
            <div>
              <p className="text-sm text-text-muted">Active Deadlines</p>
              <p className="text-2xl font-bold text-text-primary">{activeProjects.length}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-text-primary">Project Calendar</h2>
            <p className="text-sm text-text-muted">Visualize deadlines and project timelines.</p>
          </div>
          
          <div className="flex items-center justify-between sm:justify-end space-x-2 bg-bg-card border border-border-subtle rounded-xl p-1 w-full sm:w-auto">
            <button 
              onClick={prevMonth}
              className="p-2 hover:bg-bg-hover rounded-lg text-text-muted transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={goToToday}
              className="px-3 sm:px-4 py-2 text-sm font-medium text-text-primary hover:bg-bg-hover rounded-lg transition-colors"
            >
              Today
            </button>
            <div className="px-2 sm:px-4 py-2 text-sm font-bold text-text-primary min-w-[120px] sm:min-w-[140px] text-center">
              {format(currentDate, 'MMMM yyyy')}
            </div>
            <button 
              onClick={nextMonth}
              className="p-2 hover:bg-bg-hover rounded-lg text-text-muted transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="bg-bg-card border border-border-subtle rounded-2xl overflow-hidden shadow-sm">
          {/* Desktop Calendar Grid */}
          <div className="hidden md:block">
            <div className="grid grid-cols-7 border-bottom border-border-subtle bg-bg-app/50">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="py-3 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 auto-rows-[minmax(120px,auto)]">
              {calendarDays.map((day, idx) => {
                const projects = getProjectsForDay(day);
                const isToday = isSameDay(day, new Date());
                const isCurrentMonth = isSameMonth(day, monthStart);

                return (
                  <div 
                    key={day.toString()} 
                    onClick={() => handleDayClick(day)}
                    className={`
                      min-h-[120px] p-2 border-r border-b border-border-subtle transition-colors cursor-pointer
                      ${!isCurrentMonth ? 'bg-bg-app/30 opacity-40' : 'bg-bg-card hover:bg-bg-hover/50'}
                      ${idx % 7 === 6 ? 'border-r-0' : ''}
                    `}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`
                        text-sm font-bold flex items-center justify-center w-7 h-7 rounded-full
                        ${isToday ? 'bg-accent text-white' : 'text-text-primary'}
                      `}>
                        {format(day, 'd')}
                      </span>
                      {getMeetingsForDay(day).length > 0 && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent/20 text-accent text-[10px] font-bold">
                          {getMeetingsForDay(day).length}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      {getMeetingsForDay(day).map(m => (
                        <div key={m.id} className="flex items-center space-x-1 px-1.5 py-0.5 rounded bg-accent/10 text-accent text-[9px] font-bold truncate">
                          <Clock size={8} />
                          <span>{format(parseISO(m.startTime), 'HH:mm')}</span>
                        </div>
                      ))}
                      {projects.map(p => (
                        <div key={p.id} className="px-1.5 py-0.5 rounded text-[8px] font-medium truncate" style={{ backgroundColor: `${STAGE_COLORS[p.status]?.bg || '#ccc'}40`, color: STAGE_COLORS[p.status]?.text || '#666', borderLeft: `2px solid ${STAGE_COLORS[p.status]?.border || '#999'}` }}>
                          {p.clinicName}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Calendar List View */}
          <div className="md:hidden">
            <div className="p-4 bg-bg-app/50 border-b border-border-subtle flex items-center justify-between">
              <h3 className="font-bold text-text-primary">Schedule for {format(selectedDay, 'MMM d, yyyy')}</h3>
              <div className="flex items-center space-x-1">
                {isSameDay(selectedDay, new Date()) && <span className="px-2 py-0.5 bg-accent/10 text-accent text-[10px] font-bold rounded-full">TODAY</span>}
              </div>
            </div>

            <div className="flex items-center space-x-2 px-4 py-3 overflow-x-auto custom-scrollbar bg-bg-card border-b border-border-subtle">
              {calendarDays.filter(d => isSameMonth(d, monthStart)).map(day => (
                <button
                  key={day.toString()}
                  onClick={() => setSelectedDay(day)}
                  className={`
                    flex flex-col items-center justify-center min-w-[45px] h-[60px] rounded-xl transition-all
                    ${isSameDay(day, selectedDay) ? 'bg-accent text-white scale-105 shadow-lg' : 'bg-bg-app text-text-muted hover:bg-bg-hover'}
                  `}
                >
                  <span className="text-[10px] uppercase font-bold">{format(day, 'EEE')}</span>
                  <span className="text-lg font-bold">{format(day, 'd')}</span>
                  {getMeetingsForDay(day).length > 0 && <span className={`w-1 h-1 rounded-full mt-1 ${isSameDay(day, selectedDay) ? 'bg-white' : 'bg-accent'}`}></span>}
                </button>
              ))}
            </div>

            <div className="p-4 space-y-6 min-h-[300px]">
              {/* Mobile Meetings */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider">Meetings</h4>
                  <span className="text-[10px] text-text-dim">{getMeetingsForDay(selectedDay).length} Scheduled</span>
                </div>
                {getMeetingsForDay(selectedDay).length > 0 ? (
                  <div className="space-y-3">
                    {getMeetingsForDay(selectedDay).map(m => (
                      <div key={m.id} className="p-4 rounded-xl bg-bg-app border border-border-subtle space-y-2">
                        <div className="flex justify-between items-start">
                          <h5 className="font-bold text-sm text-text-primary">{m.title}</h5>
                          <span className="text-[10px] font-mono text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                            {format(parseISO(m.startTime), 'HH:mm')}
                          </span>
                        </div>
                        {m.description && <p className="text-xs text-text-muted line-clamp-2">{m.description}</p>}
                        <div className="flex items-center space-x-3 pt-1">
                          <span className="flex items-center text-[10px] text-text-muted">
                            <Clock size={10} className="mr-1" />
                            {m.type}
                          </span>
                          {m.link && (
                            <a href={m.link} target="_blank" rel="noreferrer" className="text-[10px] text-accent font-bold flex items-center">
                              <LinkIcon size={10} className="mr-1" /> Join
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center bg-bg-app/30 rounded-xl border border-dashed border-border-subtle">
                    <p className="text-xs text-text-dim">No meetings for this day</p>
                  </div>
                )}
              </div>

              {/* Mobile Projects */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider">Project Deadlines</h4>
                  <span className="text-[10px] text-text-dim">{getProjectsForDay(selectedDay).length} Active</span>
                </div>
                {getProjectsForDay(selectedDay).length > 0 ? (
                   <div className="space-y-3">
                   {getProjectsForDay(selectedDay).map(p => (
                     <div key={p.id} className="p-4 rounded-xl bg-bg-app border border-border-subtle flex items-center justify-between">
                       <div className="space-y-1">
                         <h5 className="font-bold text-sm text-text-primary">{p.clinicName}</h5>
                         <p className="text-[10px] text-text-muted">Dr. {p.doctorName}</p>
                       </div>
                       <span 
                         className="px-2 py-1 rounded-full text-[9px] font-bold uppercase tracking-tighter"
                         style={{ backgroundColor: STAGE_COLORS[p.status]?.bg, color: STAGE_COLORS[p.status]?.text }}
                       >
                         {p.status}
                       </span>
                     </div>
                   ))}
                 </div>
                ) : (
                  <div className="py-8 text-center bg-bg-app/30 rounded-xl border border-dashed border-border-subtle">
                    <p className="text-xs text-text-dim">No deadlines for this day</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        {!isMobile && (
          <div className="flex flex-wrap gap-4 pt-4 border-t border-border-subtle">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded bg-accent"></div>
              <span className="text-xs text-text-muted">Today</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded border-l-4 border-accent bg-accent/20"></div>
              <span className="text-xs text-text-muted">Project Timeline</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded bg-accent/20 border border-accent/40"></div>
              <span className="text-xs text-text-muted">Meetings</span>
            </div>
          </div>
        )}
      </div>

      {/* Day Details Modal (Desktop Only) */}
      <AnimatePresence>
        {isDayModalOpen && selectedDay && !isMobile && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-bg-card border border-border-subtle rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-border-subtle flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-text-primary">{format(selectedDay, 'EEEE, MMMM d')}</h3>
                  <p className="text-sm text-text-muted">Schedule for the day</p>
                </div>
                <button 
                  onClick={() => setIsDayModalOpen(false)}
                  className="p-2 hover:bg-bg-hover rounded-lg text-text-muted transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-6">
                {/* Meetings Section */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-text-muted uppercase tracking-wider flex items-center">
                    <CalendarIcon size={14} className="mr-2" />
                    Meetings ({getMeetingsForDay(selectedDay).length})
                  </h4>
                  
                  {getMeetingsForDay(selectedDay).length > 0 ? (
                    <div className="space-y-3">
                      {getMeetingsForDay(selectedDay).map(m => (
                        <div key={m.id} className="p-4 rounded-xl bg-bg-app border border-border-subtle space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <h5 className="font-bold text-text-primary">{m.title}</h5>
                              <div className="flex items-center space-x-3 text-xs text-text-muted">
                                <span className="flex items-center">
                                  <Clock size={12} className="mr-1" />
                                  {format(parseISO(m.startTime), 'HH:mm')} - {format(parseISO(m.endTime), 'HH:mm')}
                                </span>
                                <span className="flex items-center px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
                                  {m.type === 'Online' ? <Video size={10} className="mr-1" /> : m.type === 'Call' ? <Phone size={10} className="mr-1" /> : <MapPin size={10} className="mr-1" />}
                                  {m.type}
                                </span>
                              </div>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-danger hover:bg-danger/10"
                              onClick={() => deleteMeeting(m.id)}
                            >
                              <X size={16} />
                            </Button>
                          </div>
                          {m.description && <p className="text-xs text-text-muted leading-relaxed">{m.description}</p>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-text-dim italic">No meetings scheduled.</p>
                  )}
                </div>

                {/* Projects Section */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-text-muted uppercase tracking-wider flex items-center">
                    <FolderOpen size={14} className="mr-2" />
                    Projects ({getProjectsForDay(selectedDay).length})
                  </h4>
                  
                  {getProjectsForDay(selectedDay).length > 0 ? (
                    <div className="space-y-3">
                      {getProjectsForDay(selectedDay).map(p => (
                        <div key={p.id} className="p-4 rounded-xl bg-bg-app border border-border-subtle flex items-center justify-between">
                          <div className="space-y-1">
                            <h5 className="font-bold text-text-primary">{p.clinicName}</h5>
                            <p className="text-xs text-text-muted">{p.doctorName}</p>
                          </div>
                          <span 
                            className="px-2 py-1 rounded-full text-[10px] font-bold"
                            style={{ backgroundColor: STAGE_COLORS[p.status]?.bg, color: STAGE_COLORS[p.status]?.text }}
                          >
                            {p.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-text-dim italic">No project deadlines or activities.</p>
                  )}
                </div>
              </div>

              <div className="p-4 bg-bg-app border-t border-border-subtle flex justify-end">
                <Button onClick={() => setIsDayModalOpen(false)}>Close</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Meeting Modal */}
      <AnimatePresence>
        {isAddMeetingModalOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-bg-card border border-border-subtle rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-border-subtle flex items-center justify-between">
                <h3 className="text-xl font-bold text-text-primary">Add New Meeting</h3>
                <button 
                  onClick={() => setIsAddMeetingModalOpen(false)}
                  className="p-2 hover:bg-bg-hover rounded-lg text-text-muted transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const date = formData.get('date') as string;
                const time = formData.get('time') as string;
                const duration = parseInt(formData.get('duration') as string);
                
                const startTime = new Date(`${date}T${time}`);
                const endTime = new Date(startTime.getTime() + duration * 60000);
                const slotId = `${format(startTime, 'yyyy-MM-dd')}_${startTime.getHours()}`;

                try {
                  const meetingRef = doc(collection(db, 'meetings'));
                  const slotRef = doc(db, 'public_slots', slotId);

                  await runTransaction(db, async (tx) => {
                    const slotSnap = await tx.get(slotRef);
                    if (slotSnap.exists()) {
                      throw new Error('SLOT_TAKEN');
                    }

                    tx.set(slotRef, {
                      date: format(startTime, 'yyyy-MM-dd'),
                      hour: startTime.getHours(),
                      bookedAt: startTime.toISOString(),
                    });

                    tx.set(meetingRef, {
                      title: formData.get('title') as string,
                      description: formData.get('description') as string,
                      startTime: startTime.toISOString(),
                      endTime: endTime.toISOString(),
                      type: formData.get('type') as any,
                      link: formData.get('link') as string,
                      status: 'Scheduled'
                    });
                  });

                  toast.success('Meeting scheduled');
                  setIsAddMeetingModalOpen(false);
                } catch (err: any) {
                  if (err?.message === 'SLOT_TAKEN') {
                    toast.error('This time slot is already locked/booked.');
                  } else {
                    toast.error('Failed to schedule meeting');
                  }
                }
              }} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-text-muted uppercase">Meeting Title</label>
                  <input 
                    name="title" 
                    required 
                    placeholder="e.g., Discovery Call"
                    className="w-full h-11 px-4 rounded-xl border border-border-subtle bg-bg-app text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-text-muted uppercase">Date</label>
                    <input 
                      name="date" 
                      type="date" 
                      required 
                      defaultValue={format(new Date(), 'yyyy-MM-dd')}
                      className="w-full h-11 px-4 rounded-xl border border-border-subtle bg-bg-app text-text-primary focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-text-muted uppercase">Time</label>
                    <input 
                      name="time" 
                      type="time" 
                      required 
                      defaultValue="10:00"
                      className="w-full h-11 px-4 rounded-xl border border-border-subtle bg-bg-app text-text-primary focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                    <label className="text-xs font-bold text-text-muted uppercase">Duration (min)</label>
                    <select 
                      name="duration" 
                      className="w-full h-11 px-4 rounded-xl border border-border-subtle bg-bg-app text-text-primary focus:border-accent focus:outline-none"
                    >
                      <option value="30">30 min</option>
                      <option value="60">1 hour</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-text-muted uppercase">Type</label>
                    <select 
                      name="type" 
                      className="w-full h-11 px-4 rounded-xl border border-border-subtle bg-bg-app text-text-primary focus:border-accent focus:outline-none"
                    >
                      <option value="Online">Online</option>
                      <option value="Call">Call</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex space-x-3">
                  <Button type="button" variant="ghost" className="flex-1" onClick={() => setIsAddMeetingModalOpen(false)}>Cancel</Button>
                  <Button type="submit" className="flex-1 bg-accent">Schedule</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
};
