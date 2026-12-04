type BrandProps = {
  className?: string;
};

export default function Brand({ className = "" }: BrandProps) {
  return (
    <span className={`cf-brand ${className}`.trim()}>
      <svg
        className="cf-brand-mark"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cf-orange" x1="8" y1="5" x2="29" y2="29" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFD21F" />
            <stop offset="1" stopColor="#FF681D" />
          </linearGradient>
          <linearGradient id="cf-cyan" x1="35" y1="5" x2="58" y2="33" gradientUnits="userSpaceOnUse">
            <stop stopColor="#18D8FF" />
            <stop offset="1" stopColor="#1685FF" />
          </linearGradient>
          <linearGradient id="cf-green" x1="4" y1="36" x2="28" y2="59" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00F078" />
            <stop offset="1" stopColor="#00CFAE" />
          </linearGradient>
          <linearGradient id="cf-purple" x1="35" y1="37" x2="59" y2="62" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E326FF" />
            <stop offset="1" stopColor="#8A22FF" />
          </linearGradient>
        </defs>

        <path d="M24 4H39C39 17 31 27 18 32L4 32C4 18 12 8 24 4Z" fill="url(#cf-orange)" />
        <path d="M40 4C53 9 60 19 60 32H45C32 27 25 17 24 4H40Z" fill="url(#cf-cyan)" />
        <path d="M4 32H18C31 37 39 47 39 60H24C12 56 4 46 4 32Z" fill="url(#cf-green)" />
        <path d="M45 32H60C60 46 52 56 40 60H24C25 47 32 37 45 32Z" fill="url(#cf-purple)" />
      </svg>

      <span className="cf-brand-word">
        <span className="cf-brand-cross">Cross</span><span className="cf-brand-flow">flow</span>
      </span>
    </span>
  );
}
