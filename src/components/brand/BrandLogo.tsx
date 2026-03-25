
export function BrandLogo({ className }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path 
        d="M50 88.5L44.2 83.2C23.6 64.5 10 52.2 10 37C10 24.7 19.7 15 32 15C38.9 15 45.6 18.2 50 23.3C54.4 18.2 61.1 15 68 15C80.3 15 90 24.7 90 37C90 52.2 76.4 64.5 55.8 83.2L50 88.5Z" 
        fill="currentColor"
      />
      <path d="M22 35H32V25H38V35H48V41H38V51H32V41H22V35Z" fill="white" />
      <path d="M55 45C55 45 75 45 82 65C82 65 65 72 55 45Z" fill="white" />
      <path d="M50 50C50 50 65 60 68 80C68 80 52 82 50 50Z" fill="white" />
      <path d="M52 88V50" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
