import Image from 'next/image';
import Link from 'next/link';
import logoDark from '@/assets/brand/logo-dark.png';
import logoLight from '@/assets/brand/logo-light.png';
import mark from '@/assets/brand/mark.png';

/** The brand icon on its own (no wordmark). Decorative: pair it with visible text. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return <Image src={mark} width={size} height={size} alt="" />;
}

/**
 * Full logo lockup (icon, wordmark and tagline) linking home.
 * `light` is for light backgrounds, `dark` for dark ones.
 */
export function Logo({
  href = '/',
  variant = 'light',
  className = 'h-10 w-auto sm:h-11',
}: {
  href?: string;
  variant?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <Link href={href} className="group flex shrink-0 items-center" aria-label="Influnza home">
      <Image
        src={variant === 'dark' ? logoDark : logoLight}
        alt="Influnza — Connect. Collaborate. Influence."
        className={`${className} transition-transform duration-300 group-hover:scale-[1.03]`}
        sizes="200px"
        loading="eager"
      />
    </Link>
  );
}
