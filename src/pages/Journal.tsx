import { useState, useMemo, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { getUserJournalEntries, createCustomEntry, updateCustomEntry, deleteJournalEntryById, saveJournalEntry, deleteJournalEntry } from '@/services/journalService';
import { dataSource } from '@/lib/api';
import { motion } from 'framer-motion';
import { BookOpenCheck, Calendar, Search, Plus, Pencil, Trash2, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import type { UserJournalEntry } from '@/types/platform';

const ENTRIES_PER_PAGE = 10;

export default function Journal() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());

  // Entry dialog state
  const [showEntryDialog, setShowEntryDialog] = useState(false);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryText, setEntryText] = useState('');
  const [editingEntry, setEditingEntry] = useState<UserJournalEntry | null>(null);

  // Fetch all journal entries for the user
  const { data: journalEntries = [], isLoading } = useQuery({
    queryKey: ['all-journal-entries', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return await getUserJournalEntries(user.id);
    },
    enabled: !!user?.id,
  });

  // Mutations for entries
  const createEntryMutation = useMutation({
    mutationFn: async ({ title, text }: { title: string; text: string }) => {
      if (!user?.id) throw new Error('User not authenticated');
      return await createCustomEntry(user.id, title, text);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-journal-entries', user?.id] });
      toast({ title: 'Entry created', description: 'Your journal entry has been saved.' });
      handleCloseEntryDialog();
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const updateCustomEntryMutation = useMutation({
    mutationFn: async ({ id, title, text }: { id: string; title: string; text: string }) => {
      return await updateCustomEntry(id, title, text);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-journal-entries', user?.id] });
      toast({ title: 'Entry updated', description: 'Your journal entry has been updated.' });
      handleCloseEntryDialog();
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const updateReflectionMutation = useMutation({
    mutationFn: async ({ lessonId, promptIndex, title, text }: { lessonId: string; promptIndex: number; title: string; text: string }) => {
      if (!user?.id) throw new Error('User not authenticated');
      return await saveJournalEntry(user.id, lessonId, promptIndex, text, title);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-journal-entries', user?.id] });
      toast({ title: 'Reflection updated', description: 'Your reflection has been updated.' });
      handleCloseEntryDialog();
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const deleteCustomEntryMutation = useMutation({
    mutationFn: async (entryId: string) => {
      if (!user?.id) throw new Error('User not authenticated');
      return await deleteJournalEntryById(user.id, entryId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-journal-entries', user?.id] });
      toast({ title: 'Entry deleted', description: 'Your journal entry has been removed.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const deleteReflectionMutation = useMutation({
    mutationFn: async ({ lessonId, promptIndex }: { lessonId: string; promptIndex: number }) => {
      if (!user?.id) throw new Error('User not authenticated');
      return await deleteJournalEntry(user.id, lessonId, promptIndex);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-journal-entries', user?.id] });
      toast({ title: 'Reflection deleted', description: 'Your reflection has been removed.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  // Fetch lessons to get lesson names
  const { data: allLevels = [] } = useQuery({
    queryKey: ['all-levels'],
    queryFn: () => dataSource.getAllLevels(),
  });

  // Helper to get lesson info
  const getLessonInfo = useCallback((lessonId: string | null) => {
    if (!lessonId) return null;
    for (const level of allLevels) {
      const lesson = level.lessons?.find((l) => l.id === lessonId);
      if (lesson) {
        return {
          levelId: level.id,
          levelName: level.name,
          lessonTitle: lesson.title,
        };
      }
    }
    return null;
  }, [allLevels]);

  // Flatten all entries into a single array with metadata
  const allEntriesFlattened = useMemo(() => {
    return journalEntries
      .map(entry => ({
        ...entry,
        lessonInfo: getLessonInfo(entry.lesson_id),
      }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [journalEntries, getLessonInfo]);

  // Filter entries by search
  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return allEntriesFlattened;

    const query = searchQuery.toLowerCase();
    return allEntriesFlattened.filter(entry =>
      entry.title?.toLowerCase().includes(query) ||
      entry.entry_text.toLowerCase().includes(query) ||
      entry.lessonInfo?.lessonTitle.toLowerCase().includes(query)
    );
  }, [allEntriesFlattened, searchQuery]);

  // Paginate entries
  const totalPages = Math.ceil(filteredEntries.length / ENTRIES_PER_PAGE);
  const paginatedEntries = useMemo(() => {
    const startIndex = (currentPage - 1) * ENTRIES_PER_PAGE;
    return filteredEntries.slice(startIndex, startIndex + ENTRIES_PER_PAGE);
  }, [filteredEntries, currentPage]);

  // Reset to page 1 when search changes
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  // Toggle expand/collapse
  const toggleExpanded = (entryId: string) => {
    setExpandedEntries(prev => {
      const next = new Set(prev);
      if (next.has(entryId)) {
        next.delete(entryId);
      } else {
        next.add(entryId);
      }
      return next;
    });
  };

  // Get preview (first 3 lines)
  const getPreview = (text: string) => {
    const lines = text.split('\n');
    if (lines.length <= 3) return text;
    return lines.slice(0, 3).join('\n');
  };

  const needsExpand = (text: string) => {
    return text.split('\n').length > 3 || text.length > 300;
  };

  // Entry dialog handlers
  const handleOpenNewEntryDialog = () => {
    setEditingEntry(null);
    setEntryTitle('');
    setEntryText('');
    setShowEntryDialog(true);
  };

  const handleEditEntry = (entry: UserJournalEntry) => {
    setEditingEntry(entry);
    setEntryTitle(entry.title || '');
    setEntryText(entry.entry_text);
    setShowEntryDialog(true);
  };

  const handleCloseEntryDialog = () => {
    setShowEntryDialog(false);
    setEditingEntry(null);
    setEntryTitle('');
    setEntryText('');
  };

  const handleSaveEntry = () => {
    if (!entryTitle.trim() || !entryText.trim()) {
      toast({ title: 'Error', description: 'Title and content are required.', variant: 'destructive' });
      return;
    }

    if (editingEntry) {
      // Editing existing entry
      if (editingEntry.entry_type === 'custom') {
        updateCustomEntryMutation.mutate({ id: editingEntry.id, title: entryTitle, text: entryText });
      } else if (editingEntry.entry_type === 'reflection' && editingEntry.lesson_id && editingEntry.prompt_index !== null) {
        updateReflectionMutation.mutate({
          lessonId: editingEntry.lesson_id,
          promptIndex: editingEntry.prompt_index,
          title: entryTitle,
          text: entryText
        });
      }
    } else {
      // Creating new custom entry
      createEntryMutation.mutate({ title: entryTitle, text: entryText });
    }
  };

  const handleDeleteEntry = (entry: UserJournalEntry) => {
    const message = entry.entry_type === 'reflection'
      ? 'Are you sure you want to delete this reflection? This cannot be undone.'
      : 'Are you sure you want to delete this entry? This cannot be undone.';

    if (confirm(message)) {
      if (entry.entry_type === 'custom') {
        deleteCustomEntryMutation.mutate(entry.id);
      } else if (entry.entry_type === 'reflection' && entry.lesson_id && entry.prompt_index !== null) {
        deleteReflectionMutation.mutate({ lessonId: entry.lesson_id, promptIndex: entry.prompt_index });
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="text-center space-y-3 sm:space-y-4">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gold/10">
              <BookOpenCheck className="w-6 h-6 sm:w-8 sm:h-8 text-gold" />
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold">My Journal</h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto px-4">
              A personal collection of reflections and insights
            </p>
          </div>

          {/* Search and New Entry */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative w-full sm:flex-1 sm:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search entries..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10 h-10"
              />
            </div>
            <Button
              onClick={handleOpenNewEntryDialog}
              className="gap-2 bg-gold hover:bg-gold/90 w-full sm:w-auto h-10"
            >
              <Plus className="w-4 h-4" />
              New Entry
            </Button>
          </div>

          {/* Stats */}
          <div className="flex justify-center gap-4 sm:gap-6 text-center py-3 sm:py-4 border-y border-border">
            <div>
              <div className="text-xl sm:text-2xl font-bold text-gold">{filteredEntries.length}</div>
              <div className="text-xs text-muted-foreground">
                {searchQuery ? 'Results' : 'Total Entries'}
              </div>
            </div>
            {!searchQuery && (
              <>
                <div className="w-px bg-border" />
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-gold">
                    {journalEntries.filter(e => e.entry_type === 'custom').length}
                  </div>
                  <div className="text-xs text-muted-foreground">Personal</div>
                </div>
                <div className="w-px bg-border" />
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-gold">
                    {journalEntries.filter(e => e.entry_type === 'reflection').length}
                  </div>
                  <div className="text-xs text-muted-foreground">Reflections</div>
                </div>
              </>
            )}
          </div>

          {/* Entries */}
          {isLoading ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground">Loading your journal...</p>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="text-center py-16">
              <BookOpenCheck className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
              <h3 className="text-xl font-semibold mb-2">No entries yet</h3>
              <p className="text-muted-foreground">
                {searchQuery
                  ? 'No entries match your search'
                  : 'Start reflecting on your lessons or create a custom entry'}
              </p>
            </div>
          ) : (
            <>
              {/* Entry Cards */}
              <div className="space-y-3">
                {paginatedEntries.map((entry) => {
                  const isExpanded = expandedEntries.has(entry.id);
                  const showExpandButton = needsExpand(entry.entry_text);
                  const displayText = isExpanded ? entry.entry_text : getPreview(entry.entry_text);

                  return (
                    <Card key={entry.id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              {entry.entry_type === 'custom' ? (
                                <Badge variant="outline" className="bg-purple-500/10 border-purple-500/30 text-purple-600">
                                  Personal
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="bg-gold/10 border-gold/30 text-gold">
                                  Reflection
                                </Badge>
                              )}
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Calendar className="w-3 h-3" />
                                <time dateTime={entry.created_at}>
                                  {new Date(entry.created_at).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  })}
                                </time>
                              </div>
                            </div>

                            <h3 className="text-lg font-semibold">
                              {entry.title || 'Untitled Entry'}
                            </h3>

                            {entry.lessonInfo && (
                              <p className="text-sm text-muted-foreground">
                                Level {entry.lessonInfo.levelId} • {entry.lessonInfo.lessonTitle}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditEntry(entry)}
                              className="h-8 w-8 p-0"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteEntry(entry)}
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="pt-0 space-y-2">
                        <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
                          {displayText}
                          {!isExpanded && showExpandButton && '...'}
                        </p>

                        {showExpandButton && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleExpanded(entry.id)}
                            className="gap-1 text-xs h-7 -ml-2"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="w-3 h-3" />
                                Show Less
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3 h-3" />
                                Read More
                              </>
                            )}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>

                  <div className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="gap-1"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </motion.div>
      </main>

      {/* Entry Dialog */}
      <Dialog open={showEntryDialog} onOpenChange={setShowEntryDialog}>
        <DialogContent className="max-w-3xl max-h-[85vh] sm:max-h-[80vh] overflow-y-auto mx-4">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {editingEntry ?
                (editingEntry.entry_type === 'reflection' ? 'Edit Reflection' : 'Edit Journal Entry')
                : 'New Journal Entry'}
            </DialogTitle>
            <DialogDescription>
              {editingEntry ?
                (editingEntry.entry_type === 'reflection'
                  ? 'Update your lesson reflection.'
                  : 'Update your personal journal entry.')
                : 'Create a new personal journal entry.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Title</label>
              <Input
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
                placeholder="Give your entry a title..."
                className="w-full"
                disabled={editingEntry?.entry_type === 'reflection'}
              />
              {editingEntry?.entry_type === 'reflection' && (
                <p className="text-xs text-muted-foreground mt-1">
                  Reflection titles are based on the lesson question and cannot be changed.
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Entry</label>
              <textarea
                value={entryText}
                onChange={(e) => setEntryText(e.target.value)}
                placeholder="Write your thoughts..."
                className="w-full p-4 rounded-lg border border-input bg-background resize-none min-h-[300px] focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCloseEntryDialog}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveEntry}
              className="bg-purple-500 hover:bg-purple-600"
              disabled={createEntryMutation.isPending || updateCustomEntryMutation.isPending || updateReflectionMutation.isPending}
            >
              <BookOpenCheck className="w-4 h-4 mr-2" />
              {editingEntry ? 'Update Entry' : 'Save Entry'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
