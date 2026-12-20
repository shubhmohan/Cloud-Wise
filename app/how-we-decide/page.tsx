import {
  DATA_TRANSFER,
  IAAS_VMS,
  ON_PREMISE,
  PAAS,
  RESERVED_IAAS,
  SAAS,
  STORAGE,
  SYSTEM,
} from "@/lib/config";

export default function HowWeDecidePage() {
  const reservedPerVm = SYSTEM.hoursPerMonth * IAAS_VMS.large.pricePerHour * (1 - RESERVED_IAAS.discount);
  const savingPerHourOfDay = IAAS_VMS.large.pricePerHour * SYSTEM.daysPerMonth;
  const mixedBreakEvenHours = Math.floor(reservedPerVm / savingPerHourOfDay) + 1;

  return (
    <div className="container prose">
      <div className="hero hero-small">
        <h1>How we decide</h1>
        <p>Every rule and formula CloudWise uses. All values come from one config file: lib/config.ts.</p>
      </div>

      <section className="card">
        <h2>1. Workload inputs</h2>
        <ul>
          <li>Users, storage in GB, data transfer out in GB per month.</li>
          <li>A 24-hour traffic curve in requests per second, one value per hour.</li>
          <li>Whether the team needs OS-level control.</li>
          <li>Whether data must stay on campus.</li>
        </ul>
      </section>

      <section className="card">
        <h2>2. Recommendation rules</h2>
        <h3>Service model</h3>
        <ol>
          <li>
            <strong>IaaS</strong> if OS-level control is needed. The team manages the operating system and software.
          </li>
          <li>
            <strong>SaaS</strong> if OS-level control is not needed, users are 25 or fewer, and peak traffic is 50
            requests per second or less. A ready-made subscription is simplest for a small team.
          </li>
          <li>
            <strong>PaaS</strong> in all other cases. The provider manages the servers and the team only deploys code.
          </li>
        </ol>
        <h3>Deployment model</h3>
        <ol>
          <li>
            <strong>Hybrid</strong> if data must stay on campus and peak traffic is at least 2x the lowest hourly
            traffic. Keep data on campus and burst to the public cloud for peaks.
          </li>
          <li>
            <strong>Private</strong> if data must stay on campus and traffic is steady. Keep everything on campus.
          </li>
          <li>
            <strong>Public</strong> if data does not need to stay on campus. This is the default.
          </li>
        </ol>
        <p className="muted small">Community deployment is not recommended because no input describes a shared group of organisations.</p>
      </section>

      <section className="card">
        <h2>3. Cost formulas (month = 30 days = {SYSTEM.hoursPerMonth} hours)</h2>
        <p>The 24-hour traffic curve repeats every day for the 30-day month.</p>
        <ul>
          <li>
            <strong>On-demand IaaS:</strong> sum of instances needed each hour x {SYSTEM.daysPerMonth} days x ₹
            {IAAS_VMS.large.pricePerHour}/hour (VM Large, {IAAS_VMS.large.capacityRps} req/s). Small and medium have the
            same price per request per second.
          </li>
          <li>
            <strong>Reserved IaaS:</strong> {SYSTEM.hoursPerMonth} hours x VM price x (1 - {RESERVED_IAAS.discount * 100}%
            off). Charged for all {SYSTEM.hoursPerMonth} hours whatever the traffic.
          </li>
          <li>
            <strong>PaaS:</strong> sum of instances needed each hour x {SYSTEM.daysPerMonth} days x ₹{PAAS.pricePerHour}
            /hour (capacity {PAAS.capacityRps} req/s, scales one instance at a time).
          </li>
          <li>
            <strong>SaaS:</strong> users x ₹{SAAS.pricePerUserPerMonth} per user per month. Unlimited capacity.
          </li>
          <li>
            <strong>On-premise:</strong> ₹{ON_PREMISE.oneTimeCost.toLocaleString("en-IN")} one-time spread over{" "}
            {ON_PREMISE.amortiseMonths} months (₹{Math.round(ON_PREMISE.oneTimeCost / ON_PREMISE.amortiseMonths)}/month)
            plus ₹{ON_PREMISE.monthlyUpkeep.toLocaleString("en-IN")}/month for power and upkeep.
          </li>
          <li>
            <strong>Storage:</strong> GB x ₹{STORAGE.pricePerGbMonth} per GB-month.
          </li>
          <li>
            <strong>Data transfer out:</strong> GB x ₹{DATA_TRANSFER.pricePerGb} per GB.
          </li>
        </ul>
        <p>Storage and data transfer are added to every option for a fair comparison.</p>
      </section>

      <section className="card">
        <h2>4. Elasticity simulator</h2>
        <p>Instances needed in an hour is:</p>
        <div className="code-block">
          instances needed = max({SYSTEM.minInstances}, ceil(requests per second ÷ (instance capacity ×{" "}
          {SYSTEM.targetUtilisation})))
        </div>
        <ul>
          <li>Target utilisation is {SYSTEM.targetUtilisation * 100}% per instance.</li>
          <li>Minimum {SYSTEM.minInstances} instance at every hour.</li>
          <li>
            Scale-up delay is {SYSTEM.scaleUpDelayHours} hour. Hour 0 is provisioned before the curve starts. For every
            later hour, the instances serving traffic are the ones provisioned for the previous hour. A new instance
            launched in hour h only serves from hour h + 1.
          </li>
          <li>
            <strong>SLA breach hour:</strong> an hour where the instances available are fewer than the instances needed.
          </li>
          <li>
            <strong>Fixed provisioning for the peak:</strong> running the peak number of instances for all 24 hours.
          </li>
          <li>
            <strong>Over-provisioning waste %:</strong> (fixed instance-hours - needed instance-hours) ÷ fixed
            instance-hours × 100.
          </li>
          <li>
            <strong>Money saved by scaling (per month):</strong> (fixed instance-hours - needed instance-hours) × hourly
            VM price × {SYSTEM.daysPerMonth} days.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>5. Bonus calculations</h2>
        <h3>Mixed plan</h3>
        <p>
          A reserved instance is billed for all {SYSTEM.hoursPerMonth} hours of the month at{" "}
          {RESERVED_IAAS.discount * 100}% off. The app checks how many hours per day that instance is needed. It pays
          off only when those on-demand hours cost more than the reserved price. For VM Large, one reserved instance
          costs ₹{reservedPerVm.toLocaleString("en-IN")} per month and replaces ₹
          {savingPerHourOfDay.toLocaleString("en-IN")} of on-demand cost per hour of the day, so it pays off at{" "}
          {mixedBreakEvenHours} or more hours per day.
        </p>
        <p>
          The best baseline is the {mixedBreakEvenHours}th-largest hourly requirement. The app reserves that many
          instances for the base load and runs any need above it on-demand for all {SYSTEM.daysPerMonth} days.
        </p>
        <h3>On-premise break-even</h3>
        <p>
          On-premise cumulative cost at month m = one-time cost + monthly running cost × m, where monthly running cost
          is power and upkeep (₹{ON_PREMISE.monthlyUpkeep.toLocaleString("en-IN")}) + storage + data transfer. Cloud
          cumulative cost at month m = monthly cloud total × m. The break-even month is the first month where on-premise cumulative cost is less than
          or equal to the cloud cumulative cost. If it never happens within {ON_PREMISE.amortiseMonths} months, the app
          says &quot;not within 36 months&quot;.
        </p>
      </section>

      <section className="card">
        <h2>6. AI helper</h2>
        <p>
          The plain-English helper sends your description to a free AI model (Groq or Hugging Face) and asks for the same
          workload fields as the form. The reply is validated with the same rules as a manual POST to
          /api/estimate. If the reply is not valid, the form is not changed.
        </p>
      </section>
    </div>
  );
}
