"use client";

import React from "react";

export function AllGlobeIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="globeOcean" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFFDF5" />
          <stop offset="55%" stopColor="#F5ECCF" />
          <stop offset="100%" stopColor="#D7C38A" />
        </radialGradient>
        <linearGradient id="globeLand" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A9B963" />
          <stop offset="100%" stopColor="#7C8D3E" />
        </linearGradient>
        <linearGradient id="brassStand" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C9A25B" />
          <stop offset="50%" stopColor="#9A7231" />
          <stop offset="100%" stopColor="#6D4D1C" />
        </linearGradient>
      </defs>
      {/* Subtle ground shadow */}
      <ellipse cx="20" cy="36.5" rx="8.5" ry="1.8" fill="rgba(0,0,0,0.12)" />
      {/* Pedestal base */}
      <ellipse cx="20" cy="34.5" rx="6.5" ry="2" fill="url(#brassStand)" />
      <rect x="18.6" y="30" width="2.8" height="4.5" rx="1" fill="url(#brassStand)" />
      {/* Tilted globe sphere */}
      <circle cx="20.5" cy="17.5" r="10.2" fill="url(#globeOcean)" />
      {/* Stylized continents */}
      <path
        d="M15 11.5c1.8-.8 4.2-.6 5.2.8.8 1-.3 2.5-1.5 3.1-1.3.6-1 2-.1 3.1 1 1.1.3 2.8-1 3.1-1.5.3-3-1-3.4-2.5-.5-1.8-.4-6.9.8-7.6Z"
        fill="url(#globeLand)"
        opacity="0.92"
      />
      <path
        d="M23.2 12.2c1.6-.4 3.8.9 4.5 2.6.6 1.5.1 3.8-1.2 4.6-1.2.8-2.3-.2-2.6-1.4-.3-1.2-1.8-1.7-2-3.2-.2-1.2.3-2.3 1.3-2.6Z"
        fill="url(#globeLand)"
        opacity="0.88"
      />
      <path
        d="M21 22.8c1.5-.3 3.2.5 3.5 1.8.3 1.1-1.1 2-2.5 1.9-1.4-.1-2.2-1.2-1.9-2.4.1-.6.4-1.2.9-1.3Z"
        fill="url(#globeLand)"
        opacity="0.85"
      />
      {/* Specular highlight */}
      <ellipse
        cx="17.2"
        cy="13.2"
        rx="3.2"
        ry="1.8"
        transform="rotate(-28 17.2 13.2)"
        fill="#FFFFFF"
        opacity="0.55"
      />
      {/* Brass meridian arc */}
      <path
        d="M18.5 5.2C11.4 6.4 7 13.2 8.2 20.3c1.1 6.7 7.1 11.2 13.8 10.1"
        stroke="url(#brassStand)"
        strokeWidth="2.1"
        strokeLinecap="round"
        fill="none"
      />
      {/* Top & bottom finial pins */}
      <circle cx="18.8" cy="5.3" r="1.4" fill="url(#brassStand)" />
      <circle cx="22.1" cy="30.2" r="1.2" fill="url(#brassStand)" />
    </svg>
  );
}

export function HomesHouseIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="treeCanopy" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#9CD959" />
          <stop offset="60%" stopColor="#5FA832" />
          <stop offset="100%" stopColor="#3B7A1E" />
        </radialGradient>
        <linearGradient id="houseWall" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E6E7EB" />
        </linearGradient>
        <linearGradient id="houseRoof" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4A4E57" />
          <stop offset="100%" stopColor="#262930" />
        </linearGradient>
        <linearGradient id="coralDoor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FF385C" />
          <stop offset="100%" stopColor="#D70466" />
        </linearGradient>
      </defs>
      {/* Ground shadow */}
      <ellipse cx="20" cy="36" rx="14" ry="2" fill="rgba(0,0,0,0.12)" />
      {/* Tree behind right side */}
      <rect x="28.6" y="24" width="2.6" height="11" rx="1" fill="#7D5A3C" />
      <circle cx="30" cy="16.5" r="7.2" fill="url(#treeCanopy)" />
      <circle cx="26.5" cy="19.5" r="4.5" fill="url(#treeCanopy)" />
      <circle cx="33" cy="19" r="4.2" fill="#4E8E26" />
      {/* Chimney */}
      <rect x="9.8" y="13.5" width="3" height="7" rx="0.6" fill="#4D515A" />
      {/* House side shadow wall */}
      <path d="M24 12.5 L30.5 18 V34.5 H24 Z" fill="#CFD3DA" />
      {/* House main front facade */}
      <path d="M8.5 20.5 L24 11.8 V34.5 H8.5 Z" fill="url(#houseWall)" />
      {/* Sloped dark slate roof */}
      <path
        d="M6.2 21.2 L24.3 10.6 L32 17.6 L30.3 19.2 L24 13.5 L7.6 22.8 Z"
        fill="url(#houseRoof)"
      />
      {/* Upper tiny window */}
      <rect x="19.2" y="17" width="3" height="2.4" rx="0.4" fill="#374151" />
      {/* Bright coral front door */}
      <rect x="13.6" y="23.2" width="5.6" height="11.3" rx="0.8" fill="url(#coralDoor)" />
      <circle cx="18" cy="29" r="0.65" fill="#FDE68A" />
      {/* Small greenery planters */}
      <rect x="9.5" y="31.5" width="3.2" height="3" rx="0.6" fill="#5A606A" />
      <circle cx="11.1" cy="30.8" r="1.7" fill="#5FA832" />
      <rect x="20" y="31.5" width="3.2" height="3" rx="0.6" fill="#5A606A" />
      <circle cx="21.6" cy="30.8" r="1.7" fill="#5FA832" />
    </svg>
  );
}

export function ExperiencesBalloonIcon({
  className = "h-8 w-8",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="balloonBase" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFA24C" />
          <stop offset="55%" stopColor="#FF5A36" />
          <stop offset="100%" stopColor="#C82333" />
        </radialGradient>
        <linearGradient id="balloonStripe" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFCA62" />
          <stop offset="100%" stopColor="#F58220" />
        </linearGradient>
        <linearGradient id="basketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DFC097" />
          <stop offset="100%" stopColor="#9C7346" />
        </linearGradient>
      </defs>
      {/* Subtle ground shadow */}
      <ellipse cx="20" cy="37" rx="5.5" ry="1.3" fill="rgba(0,0,0,0.12)" />
      {/* Suspension ropes */}
      <line x1="16.5" y1="26.5" x2="17.3" y2="30.5" stroke="#8C6B4A" strokeWidth="0.9" />
      <line x1="23.5" y1="26.5" x2="22.7" y2="30.5" stroke="#8C6B4A" strokeWidth="0.9" />
      {/* Woven wicker basket */}
      <rect x="16.6" y="30.3" width="6.8" height="5.2" rx="1.2" fill="url(#basketGrad)" />
      <line x1="16.8" y1="32.2" x2="23.2" y2="32.2" stroke="#7E5B34" strokeWidth="0.7" />
      <line x1="16.8" y1="34" x2="23.2" y2="34" stroke="#7E5B34" strokeWidth="0.7" />
      {/* Balloon envelope */}
      <path
        d="M20 4.2C13 4.2 8.6 9.4 8.6 15.8c0 5.1 4.2 9.4 7.7 11.2h7.4c3.5-1.8 7.7-6.1 7.7-11.2C31.4 9.4 27 4.2 20 4.2Z"
        fill="url(#balloonBase)"
      />
      {/* Vertical shaded gores/stripes */}
      <path
        d="M20 4.2c-3.2 0-5.4 5.2-5.4 11.6 0 4.8 1.5 9.1 3.1 11.2h4.6c1.6-2.1 3.1-6.4 3.1-11.2 0-6.4-2.2-11.6-5.4-11.6Z"
        fill="url(#balloonStripe)"
        opacity="0.88"
      />
      <path
        d="M20 4.2c-1.3 0-2.3 5.2-2.3 11.6 0 4.8.6 9.1 1.3 11.2h2c.7-2.1 1.3-6.4 1.3-11.2 0-6.4-1-11.6-2.3-11.6Z"
        fill="#E63946"
        opacity="0.78"
      />
      {/* Rim collar */}
      <rect x="16" y="26.2" width="8" height="1.5" rx="0.7" fill="#A62B38" />
      {/* Gloss highlight */}
      <ellipse
        cx="15.2"
        cy="10.5"
        rx="2.1"
        ry="4.2"
        transform="rotate(14 15.2 10.5)"
        fill="#FFFFFF"
        opacity="0.32"
      />
    </svg>
  );
}

export function ServicesBellIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bellDome" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#F3F4F6" />
          <stop offset="35%" stopColor="#CBD5E1" />
          <stop offset="72%" stopColor="#7A8494" />
          <stop offset="100%" stopColor="#47505E" />
        </linearGradient>
        <linearGradient id="bellBase" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1F242D" />
          <stop offset="50%" stopColor="#3B4250" />
          <stop offset="100%" stopColor="#14171D" />
        </linearGradient>
      </defs>
      {/* Ground shadow */}
      <ellipse cx="20" cy="34" rx="14.5" ry="2.2" fill="rgba(0,0,0,0.16)" />
      {/* Top plunger */}
      <rect x="18.8" y="10.5" width="2.4" height="3.2" fill="#64748B" />
      <ellipse cx="20" cy="10.3" rx="2.7" ry="1.1" fill="#CBD5E1" />
      {/* Silver metallic dome */}
      <path
        d="M8.2 27.2C8.2 19.6 13.4 13.4 20 13.4s11.8 6.2 11.8 13.8H8.2Z"
        fill="url(#bellDome)"
      />
      {/* Specular gleam on dome */}
      <path
        d="M12.5 24.5c.8-4.5 3.2-7.8 6.2-9"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Matte black base */}
      <path
        d="M6.2 27.2h27.6c.8 0 1.4.6 1.4 1.4v1.6c0 1.2-1 2.2-2.2 2.2H7c-1.2 0-2.2-1-2.2-2.2v-1.6c0-.8.6-1.4 1.4-1.4Z"
        fill="url(#bellBase)"
      />
      <rect x="6.5" y="27.2" width="27" height="1" fill="#6B7280" opacity="0.45" />
    </svg>
  );
}
