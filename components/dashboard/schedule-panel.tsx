'use client';

import * as React from 'react';
import Link from 'next/link';
import { Check, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/shared/image-with-fallback';
import { useToggleScheduleSlot } from '@/hooks/use-dashboard';
import type { ScheduleSlot } from '@/types';

const WEEK_DAYS = [
  { key: '2026-11-30', label: 'Mon', day: '30' },
  { key: '2026-12-01', label: 'Tue', day: '01' },
  { key: '2026-12-02', label: 'Wed', day: '02' },
  { key: '2026-12-03', label: 'Thu', day: '03' },
  { key: '2026-12-04', label: 'Fri', day: '04' },
  { key: '2026-12-05', label: 'Sat', day: '05' },
  { key: '2026-12-06', label: 'Sun', day: '06' },
];

interface SchedulePanelProps {
  scheduleByDay: Record<string, ScheduleSlot[]>;
  recoveryRate?: number;
  totalPatients?: number;
}

export function SchedulePanel({
  scheduleByDay,
  recoveryRate = 84,
  totalPatients = 15,
}: SchedulePanelProps) {
  const [selectedDay, setSelectedDay] = React.useState('2026-11-30');
  const toggleSlot = useToggleScheduleSlot();

  const slots = scheduleByDay[selectedDay] ?? [];
  const completedCount = slots.filter((s) => s.completed).length;
  const progressPct =
    slots.length > 0
      ? Math.round((completedCount / slots.length) * 100)
      : recoveryRate;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (progressPct / 100) * circumference;

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#64748B]">
                November – December 2026
              </p>
              <CardTitle className="mt-0.5 text-base">
                Clinical Schedule
              </CardTitle>
            </div>
            <span className="rounded-full bg-[#F4F5F7] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] tabular-nums">
              {slots.length} rounds
            </span>
          </div>

          {/* Interactive 7-day horizontal strip */}
          <div
            className="mt-4 grid grid-cols-7 gap-1"
            role="tablist"
            aria-label="Select day of week"
          >
            {WEEK_DAYS.map((d) => {
              const isActive = d.key === selectedDay;
              return (
                <button
                  key={d.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedDay(d.key)}
                  className={`flex flex-col items-center justify-center rounded-full py-2.5 text-center transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1E2022] text-white shadow-sm'
                      : 'text-[#64748B] hover:bg-[#F4F5F7] hover:text-[#0F172A]'
                  }`}
                >
                  <span className="text-[10px] font-medium">{d.label}</span>
                  <span className="mt-1 text-xs font-bold tabular-nums">
                    {d.day}
                  </span>
                  {isActive && (
                    <span className="mt-1 h-1 w-1 rounded-full bg-white" />
                  )}
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pt-1">
          {slots.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-[#F8F9FA] px-4 py-8 text-center">
              <Clock className="mx-auto mb-2 h-5 w-5 text-[#64748B]" />
              <p className="text-xs font-semibold text-[#0F172A]">
                No scheduled rounds
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Select Monday–Wednesday to inspect active rounds.
              </p>
            </div>
          ) : (
            <div className="relative space-y-3 pl-5">
              {/* Vertical timeline line */}
              <div
                aria-hidden="true"
                className="absolute left-[7px] top-3 bottom-3 w-[1.5px] bg-[#E5E7EB]"
              />

              {slots.map((slot) => {
                const isFeatured = Boolean(slot.featured);
                return (
                  <div key={slot.id} className="relative">
                    {/* Timeline dot */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-5 top-4 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 ${
                        slot.completed
                          ? 'border-[#1E2022] bg-[#1E2022]'
                          : 'border-slate-300 bg-white'
                      }`}
                    />

                    <div
                      className={`rounded-2xl p-3.5 transition-all ${
                        isFeatured
                          ? 'bg-topographic-dark text-white shadow-md'
                          : 'border border-[#E5E7EB] bg-[#F8F9FA]/80 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p
                              className={`text-sm font-semibold truncate ${
                                isFeatured ? 'text-white' : 'text-[#0F172A]'
                              }`}
                            >
                              {slot.title}
                            </p>
                          </div>
                          <p
                            className={`mt-0.5 text-xs line-clamp-2 ${
                              isFeatured ? 'text-slate-300' : 'text-[#64748B]'
                            }`}
                          >
                            {slot.subtitle}
                          </p>
                        </div>
                        <span
                          className={`text-[11px] font-mono tabular-nums shrink-0 ${
                            isFeatured ? 'text-slate-300' : 'text-[#64748B]'
                          }`}
                        >
                          {slot.time}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <Link
                          href={`/doctors/${slot.doctorId}`}
                          className="flex items-center gap-2 min-w-0 hover:opacity-85"
                        >
                          <ImageWithFallback
                            src={slot.doctorAvatar}
                            alt={slot.doctorName}
                            fallbackText={slot.doctorName}
                            className="h-6 w-6 rounded-full border border-white/20 shrink-0"
                          />
                          <span
                            className={`truncate text-xs font-medium ${
                              isFeatured ? 'text-slate-200' : 'text-slate-700'
                            }`}
                          >
                            {slot.doctorName}
                          </span>
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            toggleSlot.mutate({
                              dayKey: selectedDay,
                              slotId: slot.id,
                            })
                          }
                          aria-label={
                            slot.completed
                              ? `Mark ${slot.title} as pending`
                              : `Mark ${slot.title} as completed`
                          }
                          className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors cursor-pointer shrink-0 ${
                            slot.completed
                              ? isFeatured
                                ? 'border-white bg-white text-[#1E2022]'
                                : 'border-[#1E2022] bg-[#1E2022] text-white'
                              : isFeatured
                              ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                              : 'border-slate-300 bg-white text-slate-400 hover:border-[#1E2022]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Circular Caseload / Rounds Tracker Ring */}
      <Card>
        <CardContent className="flex items-center justify-between gap-4 p-5">
          <div>
            <p className="text-xs font-medium text-[#64748B]">
              Daily Tracker
            </p>
            <h4 className="mt-0.5 font-display text-base font-semibold text-[#0F172A]">
              {slots.length > 0 ? 'Rounds Completed' : 'Clinical Stability'}
            </h4>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              {slots.length > 0
                ? `${completedCount} of ${slots.length} rounds checked`
                : `${totalPatients} active registry patients`}
            </p>
          </div>

          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#1D56DB"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute font-mono text-sm font-bold text-[#0F172A] tabular-nums">
              {progressPct}%
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
