import React from "react";

export function CloudWiseMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Celestial outer arc */}
      <circle
        cx="20"
        cy="20"
        r="17.5"
        stroke="#B79A6C"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      {/* Classical temple arch */}
      <path
        d="M12.5 29V18.5C12.5 14.3579 15.8579 11 20 11C24.1421 11 27.5 14.3579 27.5 18.5V29"
        stroke="#20232A"
        strokeWidth="1.5"
      />
      <path
        d="M15.5 29V19C15.5 16.5147 17.5147 14.5 20 14.5C22.4853 14.5 24.5 16.5147 24.5 19V29"
        stroke="#71344F"
        strokeWidth="1.25"
      />
      {/* Plinth */}
      <line x1="9.5" y1="29.5" x2="30.5" y2="29.5" stroke="#20232A" strokeWidth="1.5" />
      {/* Celestial sphere */}
      <circle cx="20" cy="20.5" r="2.2" fill="#71344F" />
    </svg>
  );
}

export function TempleDivider({
  label,
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-4 ${className}`} aria-hidden={!label}>
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#B79A6C]/50 to-[#B79A6C]/60" />
      <div className="flex items-center gap-2.5">
        <span className="h-1.5 w-1.5 rotate-45 border border-[#B79A6C] bg-[#71344F]" />
        {label && (
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7A5F34]">
            {label}
          </span>
        )}
        <span className="h-1.5 w-1.5 rotate-45 border border-[#B79A6C] bg-[#71344F]" />
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#B79A6C]/50 to-[#B79A6C]/60" />
    </div>
  );
}

export function CelestialAstrolabe({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 420"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="210" cy="210" r="196" stroke="#B79A6C" strokeWidth="0.75" strokeOpacity="0.45" />
      <circle
        cx="210"
        cy="210"
        r="166"
        stroke="#354D5C"
        strokeWidth="0.75"
        strokeDasharray="4 6"
        strokeOpacity="0.35"
      />
      <ellipse
        cx="210"
        cy="210"
        rx="194"
        ry="74"
        transform="rotate(-24 210 210)"
        stroke="#B79A6C"
        strokeWidth="0.9"
        strokeOpacity="0.55"
      />
      <ellipse
        cx="210"
        cy="210"
        rx="180"
        ry="58"
        transform="rotate(32 210 210)"
        stroke="#71344F"
        strokeWidth="0.75"
        strokeOpacity="0.35"
      />
      <circle cx="348" cy="112" r="5" fill="#B79A6C" fillOpacity="0.7" />
      <circle cx="72" cy="296" r="4" fill="#71344F" fillOpacity="0.65" />
    </svg>
  );
}
