
'use client';

import React, { useState, lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid, BookOpen, GitMerge, User, Trophy, ShoppingBag, CalendarCheck, Notebook, CalendarDays, Timer, Wind, Sword, Bot, Bell, FileText, Plus, Lock
} from 'lucide-react';

import Header from '@/components/layout/Header';
import { AppSidebar, AppSidebarTrigger } from '@/components/layout/SidebarNav';
import { Button } from '@/components/ui/button';
import { useUser } from '@/context/UserContext';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const CreateTaskDialog = lazy(() => import('@/components/tasks/CreateTaskDialog').then(module => ({ default: module.CreateTaskDialog })));

const navGroups = [
  {
    name: "Core",
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid, requiredLevel: 1 },
      { href: '/tasks', label: 'Quests', icon: BookOpen, requiredLevel: 1 },
      { href: '/dungeons', label: 'Special Quests', icon: GitMerge, requiredLevel: 5 }
    ]
  },
  {
    name: "Character",
    items: [
      { href: '/character', label: 'Character', icon: User, requiredLevel: 1 },
      { href: '/achievements', label: 'Achievements', icon: Trophy, requiredLevel: 1 },
      { href: '/shop', label: 'Rewards', icon: ShoppingBag, requiredLevel: 1 }
    ]
  },
  {
      name: "Review",
      items: [
        { href: '/journal', label: 'Journal', icon: Notebook, requiredLevel: 1 },
        { href: '/weekly-review', label: 'Weekly Review', icon: CalendarCheck, requiredLevel: 1 },
        { href: '/notes', label: 'Notes', icon: FileText, requiredLevel: 1 },
      ]
  },
  {
      name: "Tools",
      items: [
          { href: '/timetable', label: 'Timetable', icon: CalendarDays, requiredLevel: 1 },
          { href: '/pomodoro', label: 'Pomodoro', icon: Timer, requiredLevel: 1 },
          { href: '/breathing', label: 'Breathing', icon: Wind, requiredLevel: 1 },
      ]
  },
  {
      name: "Challenges",
      items: [
          { href: '/boss-fight', label: 'Boss Fight', icon: Sword, requiredLevel: 1 },
          { href: '/coach', label: 'AI Coach', icon: Bot, requiredLevel: 10 },
          { href: '/notifications', label: 'Notifications', icon: Bell, requiredLevel: 1 }
      ]
  }
];


export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useUser();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  if (!user) {
    return (
        <div className="flex min-h-screen w-full items-center justify-center">
            Loading your adventure...
        </div>
    )
  }

  const unreadNotifications = user.notifications?.filter(n => !n.read).length || 0;

  return (
    <TooltipProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar
            navGroups={navGroups}
            pathname={pathname}
            userLevel={user.level}
            unreadNotifications={unreadNotifications}
        />
        <div className="flex flex-1 flex-col">
          <Header />
          <main className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3 }}
                className="p-4 sm:p-6 lg:p-8"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
      <div className="fixed bottom-6 right-6 z-50">
        <Button 
          size="lg" 
          className="rounded-full h-14 w-14 shadow-lg shadow-primary/30"
          onClick={() => setIsCreateDialogOpen(true)}
          aria-label="Create New Quest"
        >
          <Plus className="h-6 w-6" />
        </Button>
      </div>
      <Suspense fallback={<div/>}>
        {isCreateDialogOpen && <CreateTaskDialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen} />}
      </Suspense>
    </TooltipProvider>
  );
}
