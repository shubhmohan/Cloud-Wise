// All CloudWise system parameters and ABES Cloud rate card values live here.
// Change a value here to change the whole app (useful for the viva live change).

export const SYSTEM = {
  problem: 2,
  hoursPerDay: 24,
  daysPerMonth: 30,
  hoursPerMonth: 720,
  targetUtilisation: 0.7, // 70% per instance
  minInstances: 1, // at every hour
  scaleUpDelayHours: 1, // a new instance serves traffic only from the next hour
} as const;

export type VmSizeKey = "small" | "medium" | "large";

export interface VmSize {
  label: string;
  vcpu: number;
  ramGb: number;
  pricePerHour: number; // INR
  capacityRps: number; // requests per second
}

export const IAAS_VMS: Record<VmSizeKey, VmSize> = {
  small: {
    label: "IaaS VM Small (2 vCPU, 4 GB)",
    vcpu: 2,
    ramGb: 4,
    pricePerHour: 4,
    capacityRps: 100,
  },
  medium: {
    label: "IaaS VM Medium (4 vCPU, 8 GB)",
    vcpu: 4,
    ramGb: 8,
    pricePerHour: 8,
    capacityRps: 200,
  },
  large: {
    label: "IaaS VM Large (8 vCPU, 16 GB)",
    vcpu: 8,
    ramGb: 16,
    pricePerHour: 16,
    capacityRps: 400,
  },
};

// Default VM size used for the cost comparison.
export const DEFAULT_VM_SIZE: VmSizeKey = "large";

export const RESERVED_IAAS = {
  discount: 0.4, // 40% off, charged for all 720 hours of the month
} as const;

export const PAAS = {
  pricePerHour: 6,
  capacityRps: 150,
} as const;

export const SAAS = {
  pricePerUserPerMonth: 150,
} as const;

export const ON_PREMISE = {
  oneTimeCost: 240000, // INR over 36 months
  amortiseMonths: 36,
  monthlyUpkeep: 3000, // power and upkeep
} as const;

export const STORAGE = {
  pricePerGbMonth: 2, // INR per GB-month
} as const;

export const DATA_TRANSFER = {
  pricePerGb: 5, // INR per GB out
} as const;
