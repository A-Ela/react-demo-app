const HONORIFICS = /^(mr|mrs|ms|miss|dr|prof)\.?$/i;

/** Up to two initials, skipping titles such as "Mrs." or "Dr.". */
export function getInitials(name = '') {
  return name
    .split(' ')
    .filter((part) => part && !HONORIFICS.test(part))
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

/** Decorative initials badge; the person's name is always rendered next to it. */
export default function Avatar({ name, size = 'md' }) {
  return (
    <span className={`avatar avatar-${size}`} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}
