import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { ToniGuide } from '@/components/ToniGuide';
import { GlobalFooter } from '@/components/GlobalFooter';
import { usePlatform } from '@/contexts/PlatformContext';
import { TutorialOverlay } from '@/components/tutorial';
import { useTutorial } from '@/hooks/useTutorial';
import { tutorialSteps } from '@/components/tutorial/tutorialSteps';

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, levels } = usePlatform();
  const location = useLocation();
  const { isActive, currentStep, startTutorial, isCompleted, nextStep, skipTutorial, completeTutorial, totalSteps } = useTutorial();

  const currentLevel = levels.find(l => l.id === user.currentLevel);

  // Auto-trigger tutorial on first login to dashboard
  useEffect(() => {
    // Only auto-start if:
    // 1. User is on the dashboard page
    // 2. Tutorial hasn't been completed before
    // 3. Tutorial is not already active
    const shouldAutoStart =
      location.pathname === '/dashboard' &&
      !isCompleted &&
      !isActive;

    if (shouldAutoStart) {
      // Delay to let page settle and ensure sidebar is rendered
      const timer = setTimeout(() => {
        startTutorial();
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [location.pathname, isCompleted, isActive, startTutorial]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Sidebar
        user={user}
        levels={levels}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lg:pl-72 flex-1 flex flex-col transition-all duration-300 ease-out">
        <Header user={user} onMenuClick={() => setSidebarOpen(true)} />

        <main className="container py-10 px-6 max-w-5xl flex-1">
          <Outlet />
        </main>

        <GlobalFooter />
      </div>

      <ToniGuide currentLevel={currentLevel || null} user={user} />

      {/* Tutorial Overlay - renders when tutorial is active */}
      {isActive && (
        <TutorialOverlay
          step={tutorialSteps[currentStep]}
          currentStepNumber={currentStep + 1}
          totalSteps={totalSteps}
          onNext={nextStep}
          onSkip={skipTutorial}
          onClose={completeTutorial}
        />
      )}
    </div>
  );
}
