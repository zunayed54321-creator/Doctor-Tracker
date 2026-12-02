'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { MonthlyPatientStat, PatientsPerDoctorStat } from '@/types';

interface DashboardChartsProps {
  monthlyStats: MonthlyPatientStat[];
  patientsPerDoctor: PatientsPerDoctorStat[];
  isLoading?: boolean;
}

type ChartView = 'overview' | 'new' | 'perDoctor';

const CHART_TABS: ReadonlyArray<{ id: ChartView; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'new', label: 'New Intakes' },
  { id: 'perDoctor', label: 'Patients per Doctor' },
];

const VIEW_META: Record<ChartView, { title: string; subtitle: string }> = {
  overview: {
    title: 'Monthly Patient Statistics',
    subtitle: 'New intakes vs active caseload trajectory',
  },
  new: {
    title: 'New Patient Intakes',
    subtitle: 'Monthly newly admitted patient volume',
  },
  perDoctor: {
    title: 'Patients per Doctor',
    subtitle: "Click a bar to inspect that physician's patient roster",
  },
};

const emptySubscribe = () => () => {};

export function DashboardCharts({
  monthlyStats,
  patientsPerDoctor,
  isLoading,
}: DashboardChartsProps) {
  const router = useRouter();
  const [activeView, setActiveView] = React.useState<ChartView>('overview');
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (isLoading || !isMounted) {
    return (
      <Card className="w-full">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-2">
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3.5 w-64" />
          </div>
          <Skeleton className="h-9 w-72 rounded-full" />
        </CardHeader>
        <CardContent className="pt-2">
          <Skeleton className="h-72 w-full rounded-xl" />
        </CardContent>
      </Card>
    );
  }

  const { title, subtitle } = VIEW_META[activeView];

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-2">
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label="Clinical chart view"
          className="inline-flex items-center gap-1 rounded-full bg-[#F4F5F7] p-1 overflow-x-auto no-scrollbar max-w-full"
        >
          {CHART_TABS.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveView(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB] focus-visible:ring-offset-1 ${
                  isActive
                    ? 'bg-[#1E2022] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="pt-2">
        <div className="h-72 w-full">
          {activeView === 'perDoctor' ? (
            patientsPerDoctor.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-[#64748B]">
                No doctor caseload data for the selected filter.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={patientsPerDoctor}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E5E7EB"
                  />
                  <XAxis
                    dataKey="shortName"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: '#F4F5F7' }}
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid #E5E7EB',
                      boxShadow: '0 10px 25px rgba(15,23,42,0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="patientCount"
                    name="Assigned Patients"
                    radius={[10, 10, 4, 4]}
                    maxBarSize={48}
                    className="cursor-pointer"
                  >
                    {patientsPerDoctor.map((entry, idx) => (
                      <Cell
                        key={entry.doctorId}
                        fill={idx === 0 ? '#1E2022' : '#1D56DB'}
                        fillOpacity={idx === 0 ? 1 : 0.85}
                        onClick={() => router.push(`/doctors/${entry.doctorId}`)}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyStats}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="activeCasesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1D56DB" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#1D56DB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="newPatientsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E2022" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#1E2022" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5E7EB"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 10px 25px rgba(15,23,42,0.08)',
                    fontSize: '12px',
                  }}
                />
                {activeView === 'overview' && (
                  <Area
                    type="monotone"
                    dataKey="activeCases"
                    name="Active Cases"
                    stroke="#1D56DB"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#activeCasesGrad)"
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="newPatients"
                  name="New Patients"
                  stroke="#1E2022"
                  strokeWidth={2.2}
                  fillOpacity={1}
                  fill="url(#newPatientsGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="mt-3 flex items-center gap-5 text-xs text-[#64748B] tabular-nums">
          {activeView === 'perDoctor' ? (
            <span>
              Distribution across {patientsPerDoctor.length} specialist
              {patientsPerDoctor.length === 1 ? '' : 's'}
            </span>
          ) : (
            <>
              {activeView === 'overview' && (
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1D56DB]" />
                  Active Cases
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1E2022]" />
                New Intakes
              </span>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
