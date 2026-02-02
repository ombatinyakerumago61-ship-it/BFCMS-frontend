import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription
} from '../../components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '../../components/ui/select';
import { toast } from 'sonner';
import {
  Bell, Plus, Calendar, User, Download, Image as ImageIcon, FileText, 
  Trash2, Edit, Eye, Megaphone, Sparkles, X
} from 'lucide-react';

const API_URL = (process.env.REACT_APP_API_URL || "https://bfcms-backend-production.up.railway.app") + '/api';
console.log("API URL:", process.env.REACT_APP_API_URL);

const departments = [
  { value: 'all', label: 'All Members' },
  { value: 'soprano', label: 'Soprano' },
  { value: 'alto', label: 'Alto' },
  { value: 'tenor', label: 'Tenor' },
  { value: 'bass', label: 'Bass' },
  { value: 'instruments', label: 'Instruments' },
  { value: 'media', label: 'Media/Technical' }
];

export default function NoticeBoard() {
  const { user, canManageNotices } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);
  
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetDepartment, setTargetDepartment] = useState('all');
  const [expiryDate, setExpiryDate] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentData, setAttachmentData] = useState('');
  const [attachmentType, setAttachmentType] = useState('');
  
  const fileInputRef = useRef(null);
  const isSuperAdmin = user?.role === 'super_admin';

  useEffect(() => { fetchNotices(); }, []);

  const fetchNotices = async () => {
    try {
      const response = await axios.get(`${API_URL}/notices`);
      setNotices(response.data);
    } catch (error) {
      toast.error('Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setTargetDepartment('all');
    setExpiryDate('');
    setAttachmentName('');
    setAttachmentData('');
    setAttachmentType('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast.error('File size must be less than 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const ext = file.name.toLowerCase().split('.').pop();
      let type = 'file';
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) type = 'image';
      else if (ext === 'pdf') type = 'pdf';

      setAttachmentName(file.name);
      setAttachmentData(reader.result);
      setAttachmentType(type);
    };
    reader.readAsDataURL(file);
  };

  const clearAttachment = () => {
    setAttachmentName('');
    setAttachmentData('');
    setAttachmentType('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddNotice = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Please fill in title and content');
      return;
    }
    try {
      const submitData = {
        title: title.trim(),
        content: content.trim(),
        target_department: targetDepartment === 'all' ? '' : targetDepartment,
        expiry_date: expiryDate || '',
        attachment_name: attachmentName,
        attachment_data: attachmentData,
        attachment_type: attachmentType
      };
      await axios.post(`${API_URL}/notices`, submitData);
      toast.success('Notice posted successfully');
      setIsAddDialogOpen(false);
      resetForm();
      fetchNotices();
    } catch (error) {
      toast.error('Failed to post notice');
      console.error(error);
    }
  };

  const handleEditNotice = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Please fill in title and content');
      return;
    }
    try {
      const submitData = {
        title: title.trim(),
        content: content.trim(),
        target_department: targetDepartment === 'all' ? '' : targetDepartment,
        expiry_date: expiryDate || '',
        attachment_name: attachmentName,
        attachment_data: attachmentData,
        attachment_type: attachmentType
      };
      await axios.put(`${API_URL}/notices/${selectedNotice.id}`, submitData);
      toast.success('Notice updated successfully');
      setIsEditDialogOpen(false);
      resetForm();
      fetchNotices();
    } catch (error) {
      toast.error('Failed to update notice');
    }
  };

  const handleDelete = async (noticeId) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;
    try {
      await axios.delete(`${API_URL}/notices/${noticeId}`);
      toast.success('Notice deleted');
      fetchNotices();
    } catch (error) {
      toast.error('Failed to delete notice');
    }
  };

  const downloadAttachment = async (notice) => {
    try {
      const response = await axios.get(`${API_URL}/notices/${notice.id}/attachment`);
      const { file_name, file_data } = response.data;
      
      const link = document.createElement('a');
      link.href = file_data;
      link.download = file_name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Download started');
    } catch (error) {
      toast.error('Failed to download attachment');
    }
  };

  const viewNotice = (notice) => {
    setSelectedNotice(notice);
    setIsViewDialogOpen(true);
  };

  const startEdit = (notice) => {
    setSelectedNotice(notice);
    setTitle(notice.title || '');
    setContent(notice.content || '');
    setTargetDepartment(notice.target_department || 'all');
    setExpiryDate(notice.expiry_date || '');
    setAttachmentName(notice.attachment_name || '');
    setAttachmentData(notice.attachment_data || '');
    setAttachmentType(notice.attachment_type || '');
    setIsEditDialogOpen(true);
  };

  const openAddDialog = () => {
    resetForm();
    setIsAddDialogOpen(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric' 
      });
    } catch {
      return dateString;
    }
  };

  const NoticeFormContent = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="notice-title">Title *</Label>
        <Input
          id="notice-title"
          data-testid="notice-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter notice title"
          autoComplete="off"
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="notice-content">Content *</Label>
        <Textarea
          id="notice-content"
          data-testid="notice-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your notice content here..."
          rows={5}
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Target Audience</Label>
          <Select value={targetDepartment} onValueChange={setTargetDepartment}>
            <SelectTrigger>
              <SelectValue placeholder="Select audience" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept.value} value={dept.value}>{dept.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="expiry-date">Expiry Date</Label>
          <Input 
            id="expiry-date"
            type="date" 
            value={expiryDate} 
            onChange={(e) => setExpiryDate(e.target.value)}
          />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label>Attachment (Image or PDF)</Label>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*,.pdf" 
          className="hidden" 
        />
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => fileInputRef.current?.click()} 
          className="w-full"
        >
          {attachmentName ? (
            <span className="flex items-center gap-2">
              {attachmentType === 'image' ? <ImageIcon className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              {attachmentName}
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Image or PDF
            </span>
          )}
        </Button>
        
        {attachmentData && attachmentType === 'image' && (
          <div className="mt-2 relative inline-block">
            <img src={attachmentData} alt="Preview" className="max-h-40 rounded-lg" />
            <Button 
              size="sm" 
              variant="destructive" 
              className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
              onClick={clearAttachment}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        )}
        
        {attachmentData && attachmentType === 'pdf' && (
          <div className="mt-2 p-3 bg-red-50 rounded-lg flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm">
              <FileText className="w-4 h-4 text-red-500" />
              {attachmentName}
            </span>
            <Button size="sm" variant="ghost" onClick={clearAttachment}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold flex items-center gap-3">
              <Megaphone className="w-8 h-8 text-[#F7931E]" />
              Notice Board
            </h1>
            <p className="text-muted-foreground mt-1">
              {notices.length} announcements • Stay updated with choir activities
            </p>
          </div>
          {(canManageNotices() || isSuperAdmin) && (
            <Button 
              onClick={openAddDialog}
              className="bg-[#1E3A5F] hover:bg-[#2B4F7F] rounded-full px-6"
            >
              <Plus className="w-5 h-5 mr-2" /> Post Notice
            </Button>
          )}
        </div>

        {/* Notices Grid */}
        {loading ? (
          <div className="text-center py-12">
            <span className="w-8 h-8 border-4 border-[#F7931E]/30 border-t-[#F7931E] rounded-full animate-spin inline-block" />
          </div>
        ) : notices.length === 0 ? (
          <Card className="text-center py-12">
            <Bell className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground">No notices posted yet</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notices.map((notice) => (
              <Card key={notice.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
                {/* Image Preview */}
                {notice.attachment_type === 'image' && notice.attachment_data && (
                  <div className="relative h-48 bg-gray-100 overflow-hidden">
                    <img 
                      src={notice.attachment_data} 
                      alt={notice.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 right-2">
                      <Button 
                        size="sm" 
                        variant="secondary" 
                        className="opacity-0 group-hover:opacity-100 transition-opacity" 
                        onClick={() => downloadAttachment(notice)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
                
                {/* PDF Indicator */}
                {notice.attachment_type === 'pdf' && (
                  <div className="h-32 bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                    <div className="text-center text-white">
                      <FileText className="w-12 h-12 mx-auto mb-2" />
                      <p className="text-sm font-medium">{notice.attachment_name}</p>
                    </div>
                  </div>
                )}

                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg line-clamp-2">{notice.title}</CardTitle>
                    {notice.target_department && (
                      <Badge variant="outline" className="shrink-0 capitalize">{notice.target_department}</Badge>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent className="pb-2">
                  <p className="text-sm text-muted-foreground line-clamp-3">{notice.content}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" /> {notice.created_by_name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {formatDate(notice.created_at)}
                    </span>
                  </div>
                </CardContent>

                <CardFooter className="pt-2 border-t flex gap-2">
                  <Button size="sm" variant="ghost" className="flex-1" onClick={() => viewNotice(notice)}>
                    <Eye className="w-4 h-4 mr-1" /> View
                  </Button>
                  {notice.has_attachment && (
                    <Button size="sm" variant="ghost" onClick={() => downloadAttachment(notice)}>
                      <Download className="w-4 h-4" />
                    </Button>
                  )}
                  {(isSuperAdmin || notice.created_by === user?.id) && (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => startEdit(notice)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => handleDelete(notice.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {/* Add Notice Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#F7931E]" /> Post New Notice
              </DialogTitle>
              <DialogDescription>
                Create a new announcement for choir members
              </DialogDescription>
            </DialogHeader>
            <NoticeFormContent />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button 
                data-testid="submit-notice-btn" 
                onClick={handleAddNotice} 
                className="bg-[#F7931E] hover:bg-[#FFD700]"
              >
                Post Notice
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Notice Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl">{selectedNotice?.title}</DialogTitle>
              <DialogDescription asChild>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" /> {selectedNotice?.created_by_name}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" /> {formatDate(selectedNotice?.created_at)}
                  </span>
                  {selectedNotice?.target_department && (
                    <Badge variant="outline" className="capitalize">{selectedNotice.target_department}</Badge>
                  )}
                </div>
              </DialogDescription>
            </DialogHeader>
            
            {selectedNotice?.attachment_type === 'image' && selectedNotice?.attachment_data && (
              <div className="my-4">
                <img src={selectedNotice.attachment_data} alt={selectedNotice.title} className="w-full rounded-lg" />
              </div>
            )}
            
            {selectedNotice?.attachment_type === 'pdf' && (
              <div className="my-4 p-6 bg-red-50 rounded-lg text-center">
                <FileText className="w-16 h-16 mx-auto text-red-500 mb-2" />
                <p className="font-medium">{selectedNotice.attachment_name}</p>
                <Button className="mt-4" onClick={() => downloadAttachment(selectedNotice)}>
                  <Download className="w-4 h-4 mr-2" /> Download PDF
                </Button>
              </div>
            )}

            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap">{selectedNotice?.content}</p>
            </div>

            {selectedNotice?.has_attachment && (
              <DialogFooter>
                <Button onClick={() => downloadAttachment(selectedNotice)} className="bg-[#F7931E]">
                  <Download className="w-4 h-4 mr-2" /> Download Attachment
                </Button>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Notice Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-[#F7931E]" /> Edit Notice
              </DialogTitle>
              <DialogDescription>
                Update the notice details
              </DialogDescription>
            </DialogHeader>
            <NoticeFormContent />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleEditNotice} className="bg-[#F7931E] hover:bg-[#FFD700]">
                Update Notice
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
