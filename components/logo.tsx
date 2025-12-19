// components/Logo.tsx
import Image from 'next/image';
import Link from 'next/link';

interface LogoProps {
  variant?: 'default' | 'white' | 'dark';
  size?: 'small' | 'medium' | 'large';
  showTagline?: boolean;
  href?: string;
  className?: string;
}

export default function Logo({
  variant = 'default',
  size = 'medium',
  showTagline = true,
  href = '/',
  className = '',
}: LogoProps) {
  // Size configurations
  const sizeConfig = {
    small: {
      height: 32,
      width: 120,
      textSize: 'text-lg',
      taglineSize: 'text-[8px]',
    },
    medium: {
      height: 40,
      width: 150,
      textSize: 'text-2xl',
      taglineSize: 'text-[10px]',
    },
    large: {
      height: 56,
      width: 200,
      textSize: 'text-3xl',
      taglineSize: 'text-xs',
    },
  };

  const config = sizeConfig[size];

  // Color variants
  const colorClasses = {
    default: 'text-gray-900',
    white: 'text-white',
    dark: 'text-gray-900',
  };

  const taglineColorClasses = {
    default: 'text-gray-600',
    white: 'text-gray-200',
    dark: 'text-gray-600',
  };

  // Determine logo source based on variant
  const logoSrc = variant === 'white' ? '/logo-white.png' : '/logo.png';

  const logoContent = (
    <div className={`flex items-center ${className}`}>
      {/* Option 1: Use Image Logo */}
      <div className="flex flex-col">
        <Image
          src={logoSrc}
          alt="ZESAB Logo"
          width={config.width}
          height={config.height}
          className="object-contain"
          priority
        />
        {showTagline && (
          <div
            className={`${taglineColorClasses[variant]} ${config.taglineSize} tracking-wide mt-0.5`}
          >
            Click. Learn. Conquer.
          </div>
        )}
      </div>

      {/* Option 2: Text-Based Logo (fallback if no image) */}
      {/* Uncomment this if you prefer text logo or as fallback */}
      {/* <div className="flex flex-col">
        <div className={`${config.textSize} font-bold tracking-tight ${colorClasses[variant]}`}>
          ZESAB
        </div>
        {showTagline && (
          <div className={`${taglineColorClasses[variant]} ${config.taglineSize} tracking-wide`}>
            Click. Learn. Conquer.
          </div>
        )}
      </div> */}
    </div>
  );

  // If href is provided, wrap in Link
  if (href) {
    return (
      <Link href={href} className="transition-opacity hover:opacity-80">
        {logoContent}
      </Link>
    );
  }

  return logoContent;
}

// Specialized variants for common use cases
export function NavLogo({ isScrolled }: { isScrolled?: boolean }) {
  return (
    <Logo
      variant={isScrolled ? 'default' : 'white'}
      size="medium"
      showTagline={true}
      href="/"
    />
  );
}

export function FooterLogo() {
  return (
    <Logo
      variant="white"
      size="medium"
      showTagline={false}
      href="/"
    />
  );
}

export function DashboardLogo() {
  return (
    <Logo
      variant="white"
      size="small"
      showTagline={false}
      href="/student/dashboard"
    />
  );
}