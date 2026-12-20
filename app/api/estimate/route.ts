import { NextResponse } from "next/server";
import { estimate, validateWorkload } from "@/lib/calculator";
import { IAAS_VMS, type VmSizeKey } from "@/lib/config";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid workload." }, { status: 400 });
  }

  const { vmSize, ...workloadInput } = body as Record<string, unknown>;

  let vmSizeKey: VmSizeKey | undefined;
  if (vmSize !== undefined) {
    if (typeof vmSize !== "string" || !(vmSize in IAAS_VMS)) {
      return NextResponse.json(
        { error: "vmSize must be one of: small, medium, large." },
        { status: 400 }
      );
    }
    vmSizeKey = vmSize as VmSizeKey;
  }

  const checked = validateWorkload(workloadInput);
  if (!checked.ok) {
    return NextResponse.json(
      { error: "Invalid workload.", details: checked.errors },
      { status: 400 }
    );
  }

  return NextResponse.json(estimate(checked.value, vmSizeKey));
}
