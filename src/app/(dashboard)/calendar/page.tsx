"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Calendar as CalendarIcon,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Post } from "@/types";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPosts() {
      try {
        const res = await fetch("/api/posts");
        const data = await res.json();
        if (data.posts) {
          setPosts(data.posts);
        }
      } catch (e) {
        console.error("Error loading calendar posts:", e);
      } finally {
        setLoading(false);
      }
    }
    loadPosts();
  }, []);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Build calendar matrix
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysArray = [];
  for (let i = 0; i < firstDayIndex; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysArray.push(d);
  }

  // Helper to find posts scheduled for a day
  const getPostsForDay = (day: number) => {
    return posts.filter((p) => {
      if (!p.scheduled_at) return false;
      const d = new Date(p.scheduled_at);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
    });
  };

  const today = new Date();

  return (
    <div className="space-y-6">
      {/* Calendar Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Content Calendar</h1>
          <p className="text-xs text-slate-500">Plan and coordinate your automated LinkedIn posting schedule.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-3 text-xs font-bold text-slate-800 min-w-[130px] text-center">
              {monthNames[month]} {year}
            </span>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <Link href="/compose">
            <Button size="sm" className="bg-[#0a66c2] hover:bg-[#004182] text-xs font-bold gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              <span>Schedule Post</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Day Headers */}
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center py-3 text-xs font-bold text-slate-600 uppercase tracking-wider">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Days Matrix */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
          {daysArray.map((day, idx) => {
            const dayPosts = day ? getPostsForDay(day) : [];
            const isToday =
              day === today.getDate() &&
              month === today.getMonth() &&
              year === today.getFullYear();

            return (
              <div
                key={idx}
                className={`min-h-[120px] p-2 flex flex-col justify-between transition-colors ${
                  day ? "bg-white hover:bg-slate-50/70" : "bg-slate-50/40"
                }`}
              >
                {day ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold h-6 w-6 rounded-full flex items-center justify-center ${
                          isToday ? "bg-[#0a66c2] text-white" : "text-slate-700"
                        }`}
                      >
                        {day}
                      </span>
                      <Link
                        href={`/compose`}
                        className="text-slate-300 hover:text-[#0a66c2] opacity-0 hover:opacity-100 p-0.5"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {/* Posts inside day */}
                    <div className="space-y-1.5 my-1">
                      {dayPosts.map((p) => (
                        <div
                          key={p.id}
                          className="p-1.5 rounded-md bg-blue-50/80 border border-blue-200 text-left cursor-pointer hover:border-blue-400 transition-all shadow-2xs"
                        >
                          <div className="flex items-center gap-1 text-[10px] font-bold text-[#0a66c2]">
                            <Clock className="h-3 w-3" />
                            <span>
                              {p.scheduled_at
                                ? new Date(p.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                                : "Scheduled"}
                            </span>
                          </div>
                          <p className="text-[11px] font-medium text-slate-800 line-clamp-1 mt-0.5">
                            {p.content}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div />
                  </>
                ) : (
                  <div />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
