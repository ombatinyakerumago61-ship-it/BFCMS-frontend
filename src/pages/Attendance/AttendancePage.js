import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Checkbox } from '../../components/ui/checkbox';
import { Plus, Calendar, Users, AlertTriangle, FileText, Mail, Download } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API_URL = (process.env.REACT_APP_API_URL || "https://bfcms-backend-production.up.railway.app") + '/api';
console.log("API URL:", process.env.REACT_APP_API_URL);

export default function AttendancePage() {
  const [events, setEvents] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [members, setMembers] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [markDialogOpen, setMarkDialogOpen] = useState(false);
  const [attendanceMarks, setAttendanceMarks] = useState({});
  const [eventForm, setEventForm] = useState({
    event_name: '',
    event_date: new Date().toISOString().split('T')[0],
    event_type: ''
  });

  const fetchData = async () => {
    try {
      const [eventsRes, warningsRes, membersRes] = await Promise.all([
        axios.get(`${API_URL}/attendance/events`),
        axios.get(`${API_URL}/attendance/warnings`),
        axios.get(`${API_URL}/members`)
      ]);
      setEvents(eventsRes.data);
      setWarnings(warningsRes.data);
      setMembers(membersRes.data);
    } catch (error) {
      toast.error('Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/attendance/events`, eventForm);
      toast.success('Event created successfully');
      setEventDialogOpen(false);
      setEventForm({ event_name: '', event_date: new Date().toISOString().split('T')[0], event_type: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to create event');
    }
  };

  const openMarkAttendance = async (event) => {
    setSelectedEvent(event);
    try {
      const recordsRes = await axios.get(`${API_URL}/attendance/records/${event.id}`);
      setAttendanceRecords(recordsRes.data);
      
      // Initialize marks
      const marks = {};
      members.forEach(m => {
        const existing = recordsRes.data.find(r => r.member_id === m.id);
        marks[m.id] = existing ? existing.status : 'absent';
      });
      setAttendanceMarks(marks);
      setMarkDialogOpen(true);
    } catch (error) {
      toast.error('Failed to load attendance records');
    }
  };

  const handleMarkAttendance = async () => {
    try {
      const marks = Object.entries(attendanceMarks).map(([member_id, status]) => ({
        event_id: selectedEvent.id,
        member_id,
        status
      }));
      await axios.post(`${API_URL}/attendance/mark`, marks);
      toast.success('Attendance marked successfully');
      setMarkDialogOpen(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to mark attendance');
    }
  };

  const downloadWarningLetter = async (warningId) => {
    try {
      const response = await axios.get(`${API_URL}/attendance/warnings/${warningId}/letter`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `warning_letter_${warningId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Letter downloaded');
      fetchData();
    } catch (error) {
      toast.error('Failed to download letter');
    }
  };

  const sendWarningEmail = async (warningId) => {
    try {
      await axios.post(`${API_URL}/attendance/warnings/${warningId}/send-email`);
      toast.success('Warning email sent successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to send email');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-[#1E3A5F]">Attendance Tracker</h1>
            <p className="text-muted-foreground">Track meeting attendance and manage warnings</p>
          </div>
          <Dialog open={eventDialogOpen} onOpenChange={setEventDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#1E3A5F] hover:bg-[#2B4F7F]">
                <Plus className="w-4 h-4 mr-2" /> Create Event
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Attendance Event</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div>
                  <Label>Event Name *</Label>
                  <Input value={eventForm.event_name} onChange={(e) => setEventForm({...eventForm, event_name: e.target.value})} placeholder="e.g., Sunday Rehearsal" />
                </div>
                <div>
                  <Label>Event Date *</Label>
                  <Input type="date" value={eventForm.event_date} onChange={(e) => setEventForm({...eventForm, event_date: e.target.value})} />
                </div>
                <div>
                  <Label>Event Type *</Label>
                  <Select value={eventForm.event_type} onValueChange={(v) => setEventForm({...eventForm, event_type: v})}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rehearsal">Rehearsal</SelectItem>
                      <SelectItem value="meeting">Meeting</SelectItem>
                      <SelectItem value="performance">Performance</SelectItem>
                      <SelectItem value="workshop">Workshop</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full bg-[#F7931E] hover:bg-[#FFD700]">Create Event</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="events" className="space-y-4">
          <TabsList>
            <TabsTrigger value="events" className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Events</TabsTrigger>
            <TabsTrigger value="warnings" className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Warnings
              {warnings.length > 0 && <Badge variant="destructive" className="ml-1">{warnings.length}</Badge>}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="events">
            <Card>
              <CardHeader>
                <CardTitle>Attendance Events</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Event Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Present</TableHead>
                      <TableHead>Absent</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell>{new Date(event.event_date).toLocaleDateString()}</TableCell>
                        <TableCell className="font-medium">{event.event_name}</TableCell>
                        <TableCell className="capitalize">{event.event_type}</TableCell>
                        <TableCell><Badge variant="default" className="bg-green-500">{event.total_present}</Badge></TableCell>
                        <TableCell><Badge variant="destructive">{event.total_absent}</Badge></TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline" onClick={() => openMarkAttendance(event)}>
                            <Users className="w-4 h-4 mr-1" /> Mark Attendance
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {events.length === 0 && (
                      <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No events created yet</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="warnings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-600">
                  <AlertTriangle className="w-5 h-5" /> Attendance Warnings (3+ Consecutive Absences)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Membership #</TableHead>
                      <TableHead>Consecutive Absences</TableHead>
                      <TableHead>Date Generated</TableHead>
                      <TableHead>Letter</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {warnings.map((warning) => (
                      <TableRow key={warning.id}>
                        <TableCell className="font-medium">{warning.member_name}</TableCell>
                        <TableCell>{warning.membership_number}</TableCell>
                        <TableCell><Badge variant="destructive">{warning.consecutive_absences}</Badge></TableCell>
                        <TableCell>{new Date(warning.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant={warning.letter_generated ? 'default' : 'secondary'}>
                            {warning.letter_generated ? 'Generated' : 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={warning.email_sent ? 'default' : 'secondary'} className={warning.email_sent ? 'bg-green-500' : ''}>
                            {warning.email_sent ? 'Sent' : 'Not Sent'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => downloadWarningLetter(warning.id)}>
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => sendWarningEmail(warning.id)} disabled={warning.email_sent}>
                              <Mail className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {warnings.length === 0 && (
                      <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No attendance warnings</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Mark Attendance Dialog */}
        <Dialog open={markDialogOpen} onOpenChange={setMarkDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Mark Attendance - {selectedEvent?.event_name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Present</TableHead>
                    <TableHead>Absent</TableHead>
                    <TableHead>Excused</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{member.full_name}</p>
                          <p className="text-xs text-muted-foreground">{member.membership_number}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Checkbox checked={attendanceMarks[member.id] === 'present'} onCheckedChange={() => setAttendanceMarks({...attendanceMarks, [member.id]: 'present'})} />
                      </TableCell>
                      <TableCell>
                        <Checkbox checked={attendanceMarks[member.id] === 'absent'} onCheckedChange={() => setAttendanceMarks({...attendanceMarks, [member.id]: 'absent'})} />
                      </TableCell>
                      <TableCell>
                        <Checkbox checked={attendanceMarks[member.id] === 'excused'} onCheckedChange={() => setAttendanceMarks({...attendanceMarks, [member.id]: 'excused'})} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setMarkDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleMarkAttendance} className="bg-[#F7931E] hover:bg-[#FFD700]">Save Attendance</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
