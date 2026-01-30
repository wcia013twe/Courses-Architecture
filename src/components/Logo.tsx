const logoMark = '/assets/THH-Black-No-BG.png';

interface LogoProps {
  /**
   * Logo sizing system:
   * - 'header': App header/top nav (40-48px) - for Header component
   * - 'header-mobile': Mobile header (40px minimum)
   * - 'sidebar': Sidebar/menu (48-56px) - for Sidebar component
   * - 'auth': Auth pages (56px) - for Auth page
   * - 'onboarding-sm': Small onboarding badge (16-20px)
   * - 'onboarding-lg': Large onboarding hero (56-72px responsive)
   * - 'landing': Landing page hero (largest, 80px+ responsive)
   * 
   * Legacy sizes (mapped to new system for backward compatibility):
   * - 'sm' -> 'onboarding-sm'
   * - 'md' -> 'header'
   * - 'lg' -> 'sidebar'
   * - 'xl' -> 'auth'
   * - '2xl', '3xl', '4xl' -> 'landing' (onboarding pages retain existing behavior)
   */
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | 
         'header' | 'header-mobile' | 'sidebar' | 'auth' | 
         'onboarding-sm' | 'onboarding-lg' | 'landing';
  className?: string;
}

// Fixed pixel-based heights for brand consistency
// These are intentional and should NOT auto-scale based on container
const sizeClasses: Record<string, string> = {
  // App context sizes (fixed, authoritative)
  'header': 'h-10 min-h-[40px]',           // 40px - header desktop
  'header-mobile': 'h-10 min-h-[40px]',    // 40px - header mobile (never shrinks)
  'sidebar': 'h-12 min-h-[48px]',          // 48px - sidebar
  'auth': 'h-14 min-h-[56px]',             // 56px - auth pages
  
  // Onboarding context sizes (preserve existing behavior)
  'onboarding-sm': 'h-5',                  // 20px - small badge
  'onboarding-lg': 'h-14 md:h-18',         // 56-72px - onboarding hero
  'landing': 'h-20 md:h-24',               // 80-96px - landing hero
  
  // Legacy size mappings (backward compatibility)
  'sm': 'h-5',                             // Maps to onboarding-sm
  'md': 'h-10 min-h-[40px]',               // Maps to header
  'lg': 'h-12 min-h-[48px]',               // Maps to sidebar
  'xl': 'h-14 min-h-[56px]',               // Maps to auth
  '2xl': 'h-20 md:h-24',                   // Large onboarding
  '3xl': 'h-24 md:h-32',                   // Larger onboarding
  '4xl': 'h-28 md:h-36',                   // Landing/entry hero
};

const Logo = ({ size = 'md', className = '' }: LogoProps) => {
  return (
    <img 
      src={logoMark} 
      alt="Bsovereign" 
      className={`${sizeClasses[size]} w-auto object-contain flex-shrink-0 ${className}`}
    />
  );
};

export default Logo;
