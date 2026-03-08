import { useState } from 'react';
import { useQueue } from '@/context/QueueContext';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Megaphone, 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  Pin,
  Monitor
} from 'lucide-react';
import { toast } from 'sonner';
import type { Announcement } from '@/types';

export default function AnnouncementsSection() {
  const { announcements, createAnnouncement, updateAnnouncement, deleteAnnouncement } = useQueue();
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    isPinned: false,
    showOnDisplay: true,
  });

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    if (editingAnnouncement) {
      updateAnnouncement(editingAnnouncement.id, formData);
      toast.success('Announcement updated');
    } else {
      createAnnouncement({
        ...formData,
        createdBy: user?.id || '',
        createdByName: `${user?.firstName} ${user?.lastName}`,
        isActive: true,
      });
      toast.success('Announcement created');
    }

    resetForm();
    setIsDialogOpen(false);
  };

  const handleEdit = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      message: announcement.message,
      isPinned: announcement.isPinned,
      showOnDisplay: announcement.showOnDisplay,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this announcement?')) {
      deleteAnnouncement(id);
      toast.success('Announcement deleted');
    }
  };

  const handleToggleActive = (announcement: Announcement) => {
    updateAnnouncement(announcement.id, { isActive: !announcement.isActive });
    toast.success(announcement.isActive ? 'Announcement hidden' : 'Announcement activated');
  };

  const resetForm = () => {
    setFormData({
      title: '',
      message: '',
      isPinned: false,
      showOnDisplay: true,
    });
    setEditingAnnouncement(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Announcement List */}
      <Card className="card-umak">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl flex items-center gap-2">
            <Megaphone className="w-5 h-5" />
            Announcements
          </CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2" onClick={resetForm}>
                <Plus className="w-4 h-4" />
                New
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  {editingAnnouncement ? 'Edit Announcement' : 'New Announcement'}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="Enter announcement title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    placeholder="Enter announcement message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="pinned"
                      checked={formData.isPinned}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, isPinned: checked })
                      }
                    />
                    <Label htmlFor="pinned" className="flex items-center gap-2">
                      <Pin className="w-4 h-4" />
                      Pin to top
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="display"
                      checked={formData.showOnDisplay}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, showOnDisplay: checked })
                      }
                    />
                    <Label htmlFor="display" className="flex items-center gap-2">
                      <Monitor className="w-4 h-4" />
                      Show on display
                    </Label>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button className="flex-1" onClick={handleSubmit}>
                    {editingAnnouncement ? 'Update' : 'Post'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {announcements.length > 0 ? (
              announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className={`p-4 rounded-xl border ${
                    announcement.isActive
                      ? 'bg-card border-border'
                      : 'bg-secondary/30 border-transparent opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold">{announcement.title}</h4>
                        {announcement.isPinned && (
                          <Badge variant="secondary" className="gap-1">
                            <Pin className="w-3 h-3" />
                            Pinned
                          </Badge>
                        )}
                        {announcement.showOnDisplay && (
                          <Badge variant="outline" className="gap-1">
                            <Monitor className="w-3 h-3" />
                            Display
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {announcement.message}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>By {announcement.createdByName}</span>
                        <span>•</span>
                        <span>{new Date(announcement.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleToggleActive(announcement)}
                      >
                        <Eye className={`w-4 h-4 ${announcement.isActive ? '' : 'opacity-50'}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleEdit(announcement)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => handleDelete(announcement.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Megaphone className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No announcements yet</p>
                <p className="text-sm">Create your first announcement</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Live Preview */}
      <Card className="card-umak">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Monitor className="w-5 h-5" />
            Live Display Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-[#0B1C3E] rounded-2xl p-6 text-white">
            <div className="text-center mb-6">
              <h3 className="text-lg font-bold opacity-80">Announcements</h3>
            </div>
            
            {announcements.filter((a) => a.isActive && a.showOnDisplay).length > 0 ? (
              <div className="space-y-4">
                {announcements
                  .filter((a) => a.isActive && a.showOnDisplay)
                  .slice(0, 1)
                  .map((announcement) => (
                    <div key={announcement.id} className="text-center">
                      <h4 className="text-xl font-bold mb-3">{announcement.title}</h4>
                      <p className="text-white/80 leading-relaxed">
                        {announcement.message}
                      </p>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center text-white/50 py-8">
                <p>No active announcements</p>
              </div>
            )}
          </div>

          <div className="mt-4 text-sm text-muted-foreground">
            <p>This is how announcements will appear on the live display.</p>
            <p>Only active announcements with "Show on display" enabled will be shown.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
