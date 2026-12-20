import {
  DATA_TRANSFER,
  DEFAULT_VM_SIZE,
  IAAS_VMS,
  ON_PREMISE,
  PAAS,
  RESERVED_IAAS,
  SAAS,
  STORAGE,
  SYSTEM,
  type VmSizeKey,
} from "./config";

export interface Workload {
  users: number;
  traffic: number[]; // 24 hourly values, requests per second
  storageGb: number;
  dataOutGb: number;
  needsOsControl: boolean;
  dataOnCampus: boolean;
}

export type ServiceModel = "IaaS" | "PaaS" | "SaaS";
export type DeploymentModel = "public" | "private" | "hybrid" | "community";

export interface Recommendation {
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  reasons: string[];
}

export interface HourlyScaling {
  hour: number;
  rps: number;
  required: number; // instances needed this hour for target utilisation
  available: number; // instances actually serving this hour (1-hour scale-up delay)
  breach: boolean; // available < required
}

export interface ElasticityResult {
  hourly: HourlyScaling[];
  peakRps: number;
  peakInstances: number;
  fixedInstanceHours: number; // peak instances x 24, per day
  requiredInstanceHours: number; // sum of instances needed per hour, per day
  overProvisioningWastePct: number;
  moneySavedByScaling: number; // monthly saving vs fixed provisioning
  breachHours: number[];
  breachCount: number;
}

export interface CostBreakdown {
  option: string;
  compute: number;
  storage: number;
  transfer: number;
  total: number;
  note?: string;
}

// Total monthly cost for one named option (0 if the name is unknown).
export function totalFor(options: CostBreakdown[], optionName: string): number {
  return options.find((o) => o.option === optionName)?.total ?? 0;
}

export interface MixedPlanResult {
  vmSize: VmSizeKey;
  reservedInstances: number; // baseline covered by reserved instances
  reservedMonthly: number;
  onDemandInstanceHours: number; // over the whole month
  onDemandMonthly: number;
  totalMonthly: number;
  pureOnDemandMonthly: number;
  pureReservedMonthly: number;
  savingVsOnDemand: number;
  savingVsReserved: number;
}

export interface BreakEvenPoint {
  option: string;
  monthlyTotal: number;
  breakEvenMonth: number | null; // null means on-premise never becomes cheaper in 36 months
}

export interface BreakEvenSeriesPoint {
  month: number;
  onPremise: number;
  onDemandIaaS: number;
  reservedIaaS: number;
  paas: number;
  saas: number;
}

export interface BreakEvenResult {
  months: number;
  onPremiseOneTime: number;
  onPremiseMonthlyUpkeep: number; // upkeep + storage + transfer, per month
  points: BreakEvenPoint[];
  series: BreakEvenSeriesPoint[];
}

export interface EstimateResult {
  workload: Workload;
  recommendation: Recommendation;
  costs: {
    storage: number;
    transfer: number;
    options: CostBreakdown[];
    cheapest: string;
    currency: string;
  };
  elasticity: ElasticityResult;
  mixedPlan: MixedPlanResult;
  breakEven: BreakEvenResult;
  assumptions: string[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

// Instances needed in an hour = ceil(rps / (capacity x target utilisation)), never below min.
export function instancesNeeded(rps: number, capacityRps: number): number {
  if (rps <= 0) return SYSTEM.minInstances;
  const usable = capacityRps * SYSTEM.targetUtilisation;
  return Math.max(SYSTEM.minInstances, Math.ceil(rps / usable));
}

// Simulate 24 hours of scaling with a 1-hour scale-up delay.
// Hour 0 is provisioned before the curve starts. For hour h >= 1, instances that
// can serve are those provisioned for hour h - 1. A shortfall is an SLA breach hour.
export function simulateElasticity(
  traffic: number[],
  capacityRps: number,
  pricePerHour: number
): ElasticityResult {
  if (traffic.length !== SYSTEM.hoursPerDay) {
    throw new Error(`Traffic curve must have exactly ${SYSTEM.hoursPerDay} hourly values.`);
  }

  const required = traffic.map((rps) => instancesNeeded(rps, capacityRps));
  const available = required.map((_, h) =>
    h === 0 ? required[0] : Math.max(SYSTEM.minInstances, required[h - 1])
  );

  const hourly: HourlyScaling[] = traffic.map((rps, hour) => ({
    hour,
    rps,
    required: required[hour],
    available: available[hour],
    breach: available[hour] < required[hour],
  }));

  const peakInstances = Math.max(...required);
  const fixedInstanceHours = peakInstances * SYSTEM.hoursPerDay;
  const requiredInstanceHours = required.reduce((a, b) => a + b, 0);
  const breachHours = hourly.filter((h) => h.breach).map((h) => h.hour);

  return {
    hourly,
    peakRps: Math.max(...traffic),
    peakInstances,
    fixedInstanceHours,
    requiredInstanceHours,
    overProvisioningWastePct:
      fixedInstanceHours > 0
        ? round2(((fixedInstanceHours - requiredInstanceHours) / fixedInstanceHours) * 100)
        : 0,
    moneySavedByScaling: round2(
      (fixedInstanceHours - requiredInstanceHours) * pricePerHour * SYSTEM.daysPerMonth
    ),
    breachHours,
    breachCount: breachHours.length,
  };
}

export function recommend(workload: Workload): Recommendation {
  const peakRps = Math.max(...workload.traffic);
  const minRps = Math.min(...workload.traffic);
  const reasons: string[] = [];

  let serviceModel: ServiceModel;
  if (workload.needsOsControl) {
    serviceModel = "IaaS";
    reasons.push("You need OS-level control, so the app recommends IaaS (virtual machines).");
  } else if (workload.users <= 25 && peakRps <= 50) {
    serviceModel = "SaaS";
    reasons.push(
      "You have a small team and low traffic, so a ready-made SaaS subscription is simplest."
    );
  } else {
    serviceModel = "PaaS";
    reasons.push(
      "You do not need OS-level control, so the app runs on PaaS and the provider manages the servers."
    );
  }

  let deploymentModel: DeploymentModel;
  const bursts = peakRps > 0 && peakRps >= Math.max(1, minRps) * 2;
  if (workload.dataOnCampus) {
    if (bursts) {
      deploymentModel = "hybrid";
      reasons.push(
        "Data must stay on campus and traffic has big peaks, so keep data on campus and burst to the public cloud (hybrid)."
      );
    } else {
      deploymentModel = "private";
      reasons.push("Data must stay on campus, so use a private deployment.");
    }
  } else {
    deploymentModel = "public";
    reasons.push(
      "No rule says data must stay on campus, so a public cloud deployment is the default."
    );
  }

  return { serviceModel, deploymentModel, reasons };
}

export function estimate(workload: Workload, vmSizeKey: VmSizeKey = DEFAULT_VM_SIZE): EstimateResult {
  const vm = IAAS_VMS[vmSizeKey];
  const storage = round2(workload.storageGb * STORAGE.pricePerGbMonth);
  const transfer = round2(workload.dataOutGb * DATA_TRANSFER.pricePerGb);
  const extras = round2(storage + transfer);
  const hours = SYSTEM.hoursPerMonth;
  const days = SYSTEM.daysPerMonth;

  // The 24-hour traffic curve repeats every day for the 30-day month.
  // On-demand IaaS: pay per instance-hour needed each day, for all 30 days.
  const iaasSim = simulateElasticity(workload.traffic, vm.capacityRps, vm.pricePerHour);
  const onDemandCompute = round2(iaasSim.requiredInstanceHours * days * vm.pricePerHour);

  // Reserved IaaS: 40% off, but charged for all 720 hours of the month.
  const reservedCompute = round2(hours * vm.pricePerHour * (1 - RESERVED_IAAS.discount));

  // PaaS: scales one instance at a time, 150 req/s per instance, 30 days.
  const paasSim = simulateElasticity(workload.traffic, PAAS.capacityRps, PAAS.pricePerHour);
  const paasCompute = round2(paasSim.requiredInstanceHours * days * PAAS.pricePerHour);

  // SaaS: flat price per user per month, unlimited capacity.
  const saasCompute = round2(workload.users * SAAS.pricePerUserPerMonth);

  // On-premise: one-time cost spread over 36 months, plus monthly power and upkeep.
  const onPremiseCompute = round2(
    ON_PREMISE.oneTimeCost / ON_PREMISE.amortiseMonths + ON_PREMISE.monthlyUpkeep
  );

  const options: CostBreakdown[] = [
    {
      option: "On-demand IaaS",
      compute: onDemandCompute,
      storage,
      transfer,
      total: round2(onDemandCompute + extras),
      note: `${iaasSim.requiredInstanceHours} instance-hours/day x ${days} days at Rs ${vm.pricePerHour}/hr (${vm.label})`,
    },
    {
      option: "Reserved IaaS",
      compute: reservedCompute,
      storage,
      transfer,
      total: round2(reservedCompute + extras),
      note: `${RESERVED_IAAS.discount * 100}% off, charged for all ${hours} hours`,
    },
    {
      option: "PaaS",
      compute: paasCompute,
      storage,
      transfer,
      total: round2(paasCompute + extras),
      note: `${paasSim.requiredInstanceHours} instance-hours/day x ${days} days at Rs ${PAAS.pricePerHour}/hr`,
    },
    {
      option: "SaaS",
      compute: saasCompute,
      storage,
      transfer,
      total: round2(saasCompute + extras),
      note: `${workload.users} users x Rs ${SAAS.pricePerUserPerMonth}/user/month`,
    },
    {
      option: "On-premise",
      compute: onPremiseCompute,
      storage,
      transfer,
      total: round2(onPremiseCompute + extras),
      note: `Rs ${ON_PREMISE.oneTimeCost} over ${ON_PREMISE.amortiseMonths} months + Rs ${ON_PREMISE.monthlyUpkeep}/month upkeep`,
    },
  ];

  const cheapest = options.reduce((best, o) => (o.total < best.total ? o : best)).option;

  return {
    workload,
    recommendation: recommend(workload),
    costs: {
      storage,
      transfer,
      options,
      cheapest,
      currency: "INR",
    },
    elasticity: iaasSim,
    mixedPlan: computeMixedPlan(workload, vmSizeKey),
    breakEven: computeBreakEven(options),
    assumptions: [
      `A month is ${SYSTEM.daysPerMonth} days = ${SYSTEM.hoursPerMonth} hours.`,
      `Target utilisation is ${SYSTEM.targetUtilisation * 100}% and the minimum is ${SYSTEM.minInstances} instance per hour.`,
      `Hour 0 is provisioned before the curve starts; after that, a new instance serves traffic only from the next hour (scale-up delay ${SYSTEM.scaleUpDelayHours} hour).`,
      `The ${SYSTEM.hoursPerDay}-hour traffic curve repeats every day for the ${SYSTEM.daysPerMonth}-day month.`,
      "Over-provisioning waste compares fixed peak provisioning with the instances needed each hour.",
      "Money saved by scaling is the monthly saving from fixed peak provisioning to per-hour scaling.",
      "Storage and data transfer are added to every option for a fair comparison.",
    ],
  };
}

// Bonus: mixed plan = reserved instances for the base load + on-demand for peaks.
//
// One reserved instance is billed for all 720 hours of the month. It saves money
// only if the on-demand hours it replaces cost more than the reserved price.
// Example (VM Large): reserved costs 720 x 16 x 0.6 = Rs 6,912 per month.
// Replacing on-demand saves 16 x 30 = Rs 480 per hour of the day, so one reserved
// instance pays off only if it is needed for 15 or more hours per day.
// The best baseline is therefore the 15th-largest hourly requirement.
export function computeMixedPlan(
  workload: Workload,
  vmSizeKey: VmSizeKey = DEFAULT_VM_SIZE
): MixedPlanResult {
  const vm = IAAS_VMS[vmSizeKey];
  const days = SYSTEM.daysPerMonth;
  const reservedHourly = vm.pricePerHour * (1 - RESERVED_IAAS.discount);
  const reservedCostPerInstance = SYSTEM.hoursPerMonth * reservedHourly;

  // Sort hourly needs from largest to smallest.
  const sorted = workload.traffic
    .map((rps) => instancesNeeded(rps, vm.capacityRps))
    .sort((a, b) => b - a);
  const peak = sorted[0];

  // Number of hours per day for which one reserved instance must be needed to pay off.
  const breakEvenHours = Math.floor(reservedCostPerInstance / (days * vm.pricePerHour)) + 1;
  const reservedInstances =
    breakEvenHours <= SYSTEM.hoursPerDay ? sorted[breakEvenHours - 1] : 0;

  // Any need above the reserved baseline runs on-demand.
  const dailyOnDemandHours = sorted.reduce((sum, need) => sum + Math.max(0, need - reservedInstances), 0);
  const onDemandInstanceHours = dailyOnDemandHours * days;
  const dailyRequiredHours = sorted.reduce((sum, need) => sum + need, 0);

  const reservedMonthly = round2(reservedInstances * reservedCostPerInstance);
  const onDemandMonthly = round2(onDemandInstanceHours * vm.pricePerHour);
  const totalMonthly = round2(reservedMonthly + onDemandMonthly);
  const pureOnDemandMonthly = round2(dailyRequiredHours * days * vm.pricePerHour);
  const pureReservedMonthly = round2(peak * reservedCostPerInstance);

  return {
    vmSize: vmSizeKey,
    reservedInstances,
    reservedMonthly,
    onDemandInstanceHours,
    onDemandMonthly,
    totalMonthly,
    pureOnDemandMonthly,
    pureReservedMonthly,
    savingVsOnDemand: round2(pureOnDemandMonthly - totalMonthly),
    savingVsReserved: round2(pureReservedMonthly - totalMonthly),
  };
}

// Bonus: month in which on-premise becomes cheaper than each cloud option.
export function computeBreakEven(options: CostBreakdown[]): BreakEvenResult {
  const upfront = ON_PREMISE.oneTimeCost;
  const onPremOption = options.find((o) => o.option === "On-premise");
  const extras = onPremOption ? round2(onPremOption.storage + onPremOption.transfer) : 0;
  const monthlyUpkeep = ON_PREMISE.monthlyUpkeep + extras;

  const keyFor: Record<string, keyof Omit<BreakEvenSeriesPoint, "month" | "onPremise"> | null> = {
    "On-demand IaaS": "onDemandIaaS",
    "Reserved IaaS": "reservedIaaS",
    PaaS: "paas",
    SaaS: "saas",
  };

  const cloudOptions = options.filter((o) => o.option !== "On-premise");

  const points: BreakEvenPoint[] = cloudOptions.map((o) => {
    const gap = o.total - monthlyUpkeep;
    let breakEvenMonth: number | null = null;
    if (gap > 0) {
      const m = Math.ceil(upfront / gap);
      if (m <= ON_PREMISE.amortiseMonths) breakEvenMonth = m;
    }
    return { option: o.option, monthlyTotal: o.total, breakEvenMonth };
  });

  const series: BreakEvenSeriesPoint[] = [];
  for (let month = 1; month <= ON_PREMISE.amortiseMonths; month++) {
    const point: BreakEvenSeriesPoint = {
      month,
      onPremise: round2(upfront + monthlyUpkeep * month),
      onDemandIaaS: 0,
      reservedIaaS: 0,
      paas: 0,
      saas: 0,
    };
    for (const o of cloudOptions) {
      const key = keyFor[o.option];
      if (key) point[key] = round2(o.total * month);
    }
    series.push(point);
  }

  return {
    months: ON_PREMISE.amortiseMonths,
    onPremiseOneTime: upfront,
    onPremiseMonthlyUpkeep: round2(monthlyUpkeep),
    points,
    series,
  };
}

export function validateWorkload(input: unknown): { ok: true; value: Workload } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (typeof input !== "object" || input === null) {
    return { ok: false, errors: ["Body must be a JSON object."] };
  }
  const raw = input as Record<string, unknown>;

  const num = (key: string, min = 0) => {
    const v = raw[key];
    if (typeof v !== "number" || !Number.isFinite(v)) {
      errors.push(`${key} must be a number.`);
      return 0;
    }
    if (v < min) {
      errors.push(`${key} must be at least ${min}.`);
    }
    return v;
  };

  const users = num("users", 1);
  const storageGb = num("storageGb", 0);
  const dataOutGb = num("dataOutGb", 0);

  let traffic: number[] = [];
  if (!Array.isArray(raw.traffic)) {
    errors.push("traffic must be an array of 24 hourly requests-per-second values.");
  } else if (raw.traffic.length !== SYSTEM.hoursPerDay) {
    errors.push(`traffic must have exactly ${SYSTEM.hoursPerDay} values.`);
  } else {
    traffic = raw.traffic.map((v, i) => {
      if (typeof v !== "number" || !Number.isFinite(v) || v < 0) {
        errors.push(`traffic[${i}] must be a number of 0 or more.`);
        return 0;
      }
      return v;
    });
  }

  const bool = (key: string) => {
    const v = raw[key];
    if (typeof v !== "boolean") {
      errors.push(`${key} must be true or false.`);
      return false;
    }
    return v;
  };
  const needsOsControl = bool("needsOsControl");
  const dataOnCampus = bool("dataOnCampus");

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: { users, traffic, storageGb, dataOutGb, needsOsControl, dataOnCampus },
  };
}
