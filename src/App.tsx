import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import UpcomingView from './components/UpcomingView';
import CalendarView from './components/CalendarView';
import PlatformsView from './components/PlatformsView';
import RemindersView from './components/RemindersView';
import AnalyticsView from './components/AnalyticsView';
import NotesView from './components/NotesView';
import SettingsView from './components/SettingsView';
import ContestDetailModal from './components/ContestDetailModal';

import { Contest, UserProfile, Note } from './types';
import { generateDynamicContests, INITIAL_PROFILE, INITIAL_NOTES } from './data';
import { ApiService } from './utils/api_service';

export default function App() {
  const [onLandingPage, setOnLandingPage] = useState(true);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  // App States
  const [contests, setContests] = useState<Contest[]>([]);
  const [user, setUser] = useState<UserProfile>(INITIAL_PROFILE);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedContest, setSelectedContest] = useState<Contest | null>(null);
  const [loading, setLoading] = useState(true);

  // Load initial states from API
  useEffect(() => {
    async function loadInitialData() {
      try {
        setLoading(true);
        const [profileData, contestsRes, notesData] = await Promise.all([
          ApiService.getUserProfile(),
          ApiService.getContests(),
          ApiService.getNotes()
        ]);
        setUser(profileData);
        setContests(contestsRes.contests);
        setNotes(notesData);
      } catch (err) {
        console.error("Failed to fetch starting profiles/contests from backend:", err);
      } finally {
        setLoading(false);
      }
    }
    loadInitialData();
  }, []);

  // Actions
  const handleToggleBookmark = async (contestId: string) => {
    try {
      const res = await ApiService.toggleBookmark(contestId);
      setContests(res.contests);
      if (selectedContest?.id === contestId) {
        setSelectedContest(prev => prev ? { ...prev, bookmarked: !prev.bookmarked } : null);
      }
    } catch (err) {
      console.error("Error toggling bookmark:", err);
    }
  };

  const handleToggleReminder = async (contestId: string) => {
    try {
      const isAlreadyReminderActive = contests.find(c => c.id === contestId)?.reminderActive || false;
      const res = await ApiService.toggleReminder(contestId, 15, !isAlreadyReminderActive);
      setContests(res.contests);
      if (selectedContest?.id === contestId) {
        setSelectedContest(prev => prev ? { ...prev, reminderActive: !prev.reminderActive } : null);
      }
    } catch (err) {
      console.error("Error toggling reminder:", err);
    }
  };

  const handleToggleRegister = async (contestId: string) => {
    try {
      const res = await ApiService.toggleRegister(contestId);
      setContests(res.contests);
      if (selectedContest?.id === contestId) {
        setSelectedContest(prev => prev ? { ...prev, registered: !prev.registered } : null);
      }
    } catch (err) {
      console.error("Error toggling register status:", err);
    }
  };

  const handleUpdateProfile = async (updated: Partial<UserProfile>) => {
    try {
      const res = await ApiService.updateUserProfile(updated);
      setUser(res.user);
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };

  const handleUpdateHandles = async (platform: string, handle: string) => {
    try {
      const field = platform === 'codeforces' ? 'handle_cf' :
                    platform === 'atcoder' ? 'handle_atcoder' :
                    platform === 'codechef' ? 'handle_codechef' : 'handle_leetcode';
      const res = await ApiService.updateUserProfile({ [field]: handle });
      setUser(res.user);
    } catch (err) {
      console.error("Error updating handle:", err);
    }
  };

  // Notes state managers
  const handleAddNote = async (newNoteData: Omit<Note, 'id' | 'updatedAt'>) => {
    try {
      const res = await ApiService.saveNote(newNoteData);
      setNotes(res.notes);
    } catch (err) {
      console.error("Error adding note:", err);
    }
  };

  const handleUpdateNote = async (updatedNote: Note) => {
    try {
      const res = await ApiService.saveNote({
        id: updatedNote.id,
        title: updatedNote.title,
        content: updatedNote.content,
        contestId: updatedNote.contestId
      });
      setNotes(res.notes);
    } catch (err) {
      console.error("Error updating note:", err);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      const res = await ApiService.deleteNote(noteId);
      setNotes(res.notes);
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };

  const handleUpgradePro = async () => {
    try {
      const res = await ApiService.updateUserProfile({ proPlan: true });
      setUser(res.user);
      alert('Congratulations! You have unlocked Competitor Pro features. 🚀');
    } catch (err) {
      console.error("Error upgrading to pro:", err);
    }
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm('Are you sure you want to log out of the workspace?');
    if (confirmLogout) {
      setOnLandingPage(true);
    }
  };

  const handleSelectContestFromDetails = (contest: Contest) => {
    setSelectedContest(contest);
  };

  const handleOpenLinkedNoteTab = () => {
    setSelectedContest(null);
    setCurrentTab('notes');
  };

  // Find linked notes for the selected contest
  const associatedNotes = selectedContest 
    ? notes.filter(n => n.contestId === selectedContest.id)
    : [];

  // Bookmarks only filtered contests list
  const bookmarkedContests = contests.filter(c => c.bookmarked);

  return (
    <div className="relative min-h-screen bg-[#FAFBFD] font-sans overflow-x-hidden selection:bg-brand-lime selection:text-black">
      {/* Dynamic Landing Page router */}
      {onLandingPage ? (
        <LandingPage 
          onEnterWorkspace={() => setOnLandingPage(false)} 
          user={user}
          onUpdateProfile={handleUpdateProfile}
        />
      ) : (
        <div className="flex p-4 sm:p-6 gap-6 min-h-screen max-w-[1440px] mx-auto relative z-10">
          
          {/* Subtle Aurora Gradient Background Blobs */}
          <div className="noise-overlay" />
          <div className="aurora-blob-1 top-[10%] left-[5%]" />
          <div className="aurora-blob-2 top-[40%] right-[5%]" />
          <div className="aurora-blob-3 bottom-[5%] left-[25%]" />

          {/* Desktop Sidebar */}
          <div className="hidden lg:block w-68 shrink-0">
            <Sidebar 
              currentTab={currentTab} 
              setCurrentTab={setCurrentTab} 
              user={user}
              onUpgradePro={handleUpgradePro}
              onLogout={handleLogout}
            />
          </div>

          {/* Mobile Sidebar Drawer Overlay */}
          {isMobileSidebarOpen && (
            <div className="lg:hidden fixed inset-0 z-50 flex">
              {/* Backdrop */}
              <div 
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300"
                onClick={() => setIsMobileSidebarOpen(false)}
              />
              
              {/* Drawer Content */}
              <div className="relative flex flex-col w-72 max-w-[85vw] h-full bg-white shadow-2xl p-4 z-10">
                <Sidebar 
                  currentTab={currentTab} 
                  setCurrentTab={setCurrentTab} 
                  user={user}
                  onUpgradePro={handleUpgradePro}
                  onLogout={handleLogout}
                  onCloseMobileSidebar={() => setIsMobileSidebarOpen(false)}
                />
              </div>
            </div>
          )}

          {/* Main workspace panels */}
          <main id="app-workspace" className="flex-1 flex flex-col min-w-0 h-[calc(100vh-32px)] lg:h-[calc(100vh-48px)] overflow-y-auto pr-1 sm:pr-2">
            
            {/* Header top layer */}
            <Header 
              contests={contests}
              onSearch={() => {}}
              onSelectContest={handleSelectContestFromDetails}
              user={user}
              onOpenSidebar={() => setIsMobileSidebarOpen(true)}
            />

            {/* Selected tab content controller */}
            {currentTab === 'dashboard' && (
              <DashboardView 
                contests={contests}
                user={user}
                onSelectContest={handleSelectContestFromDetails}
                onToggleBookmark={handleToggleBookmark}
                onToggleReminder={handleToggleReminder}
                onToggleRegister={handleToggleRegister}
                onNavigateToTab={setCurrentTab}
              />
            )}

            {currentTab === 'upcoming' && (
              <UpcomingView 
                contests={contests}
                onSelectContest={handleSelectContestFromDetails}
                onToggleBookmark={handleToggleBookmark}
                onToggleReminder={handleToggleReminder}
                onToggleRegister={handleToggleRegister}
              />
            )}

            {currentTab === 'calendar' && (
              <CalendarView 
                contests={contests}
                user={user}
                onSelectContest={handleSelectContestFromDetails}
                onUpdateTimezone={(tz) => handleUpdateProfile({ timezone: tz })}
                onUpdateProfile={handleUpdateProfile}
              />
            )}

            {currentTab === 'platforms' && (
              <PlatformsView 
                user={user}
                onUpdateHandles={handleUpdateHandles}
              />
            )}

            {currentTab === 'reminders' && (
              <RemindersView 
                onUpgradePro={handleUpgradePro}
                proPlan={user.proPlan}
                user={user}
              />
            )}

            {currentTab === 'bookmarks' && (
              <UpcomingView 
                contests={bookmarkedContests}
                onSelectContest={handleSelectContestFromDetails}
                onToggleBookmark={handleToggleBookmark}
                onToggleReminder={handleToggleReminder}
                onToggleRegister={handleToggleRegister}
              />
            )}

            {currentTab === 'analytics' && (
              <AnalyticsView user={user} />
            )}

            {currentTab === 'notes' && (
              <NotesView 
                notes={notes}
                contests={contests}
                onAddNote={handleAddNote}
                onUpdateNote={handleUpdateNote}
                onDeleteNote={handleDeleteNote}
              />
            )}

            {currentTab === 'settings' && (
              <SettingsView 
                user={user}
                onUpdateProfile={handleUpdateProfile}
              />
            )}
          </main>
        </div>
      )}

      {/* Contest details modal popup */}
      {selectedContest && (
        <ContestDetailModal 
          contest={selectedContest}
          onClose={() => setSelectedContest(null)}
          onToggleBookmark={handleToggleBookmark}
          onToggleReminder={handleToggleReminder}
          onToggleRegister={handleToggleRegister}
          associatedNotes={associatedNotes}
          onOpenNotesTab={handleOpenLinkedNoteTab}
        />
      )}
    </div>
  );
}
