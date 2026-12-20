import type { Workload } from "./calculator";

export interface WorkloadTemplate {
  id: string;
  name: string;
  description: string;
  users: number;
  storageGb: number;
  dataOutGb: number;
  needsOsControl: boolean;
  dataOnCampus: boolean;
  traffic: number[]; // 24 hourly requests-per-second values
}

export const TEMPLATES: WorkloadTemplate[] = [
  {
    id: "college-erp",
    name: "College ERP",
    description: "Staff and students use it in college hours. Quiet at night.",
    users: 800,
    storageGb: 200,
    dataOutGb: 300,
    needsOsControl: false,
    dataOnCampus: true,
    traffic: [5, 3, 3, 3, 5, 15, 80, 220, 500, 650, 700, 720, 600, 550, 620, 700, 650, 480, 200, 80, 40, 20, 10, 5],
  },
  {
    id: "food-delivery",
    name: "Food delivery app",
    description: "Big lunch and dinner peaks, low traffic late at night.",
    users: 2500,
    storageGb: 150,
    dataOutGb: 500,
    needsOsControl: false,
    dataOnCampus: false,
    traffic: [20, 10, 5, 5, 5, 10, 25, 50, 80, 100, 140, 220, 380, 320, 180, 120, 130, 180, 300, 450, 520, 420, 220, 80],
  },
  {
    id: "startup-website",
    name: "Startup website",
    description: "Small steady load with an evening peak.",
    users: 300,
    storageGb: 50,
    dataOutGb: 120,
    needsOsControl: true,
    dataOnCampus: false,
    traffic: [15, 10, 8, 8, 10, 15, 30, 60, 90, 120, 130, 140, 150, 140, 160, 180, 220, 280, 320, 300, 240, 160, 80, 35],
  },
];

export function templateToWorkload(t: WorkloadTemplate): Workload {
  return {
    users: t.users,
    traffic: [...t.traffic],
    storageGb: t.storageGb,
    dataOutGb: t.dataOutGb,
    needsOsControl: t.needsOsControl,
    dataOnCampus: t.dataOnCampus,
  };
}

export const DEFAULT_WORKLOAD: Workload = templateToWorkload(TEMPLATES[0]);
