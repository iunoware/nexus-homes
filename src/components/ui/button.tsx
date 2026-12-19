import Link from "next/link";
import type { LinkProps } from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

type ButtonStyleProps = {
  children: ReactNode;
  variant?: "primary" | "inverse";
  className?: string;
};

type ButtonAsLinkProps = ButtonStyleProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonStyleProps | "href"> & {
    href: LinkProps["href"];
  };

type ButtonAsButtonProps = ButtonStyleProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonStyleProps | "type"> & {
    href?: undefined;
    type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  };

export type ButtonProps = ButtonAsLinkProps | ButtonAsButtonProps;

const variantStyles = {
  primary: {
    base: "bg-navy text-white",
    panel: "bg-gold",
    textHover: "group-hover:text-navy",
    arrow: "bg-gold text-navy group-hover:bg-navy group-hover:text-white",
  },
  inverse: {
    base: "bg-gold text-navy",
    panel: "bg-navy",
    textHover: "group-hover:text-white",
    arrow: "bg-navy text-white group-hover:bg-gold group-hover:text-navy",
  },
};

function ButtonContent({
  children,
  variant,
}: {
  children: ReactNode;
  variant: "primary" | "inverse";
}) {
  const styles = variantStyles[variant];

  return (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-0 z-0 translate-x-full transition-transform duration-500 ease-smooth group-hover:translate-x-0 motion-reduce:transition-none ${styles.panel}`}
      />
      <span className={`relative z-10 transition-colors duration-500 ease-smooth ${styles.textHover} motion-reduce:transition-none`}>
        {children}
      </span>
      <span
        aria-hidden="true"
        className={`relative z-10 flex size-11.5 shrink-0 items-center justify-center overflow-hidden transition-colors duration-500 ease-smooth ${styles.arrow} motion-reduce:transition-none`}
      >
        <span className="relative size-5.5 overflow-hidden">
          <span className="absolute inset-0 transition-transform duration-450 ease-smooth group-hover:translate-x-[150%] group-hover:translate-y-[-150%] motion-reduce:transition-none">
            <svg className="size-full" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <path d="M4 18 18 4M6 4h12v12" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
          <span className="absolute inset-0 translate-x-[-150%] translate-y-[150%] transition-transform duration-450 ease-smooth group-hover:translate-x-0 group-hover:translate-y-0 motion-reduce:transition-none">
            <svg className="size-full" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <path d="M4 18 18 4M6 4h12v12" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
        </span>
      </span>
    </>
  );
}

const buttonClassName =
  "group relative inline-flex min-h-[60px] items-center gap-[30px] overflow-hidden py-[7px] pl-[22px] pr-[7px] text-sm font-semibold transition-colors duration-500 ease-smooth active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100";

export function Button(props: ButtonProps) {
  if ("href" in props && props.href !== undefined) {
    const {
      children,
      variant = "primary",
      className = "",
      href,
      ...linkAttributes
    } = props;
    const styles = variantStyles[variant];
    const classes = `${buttonClassName} ${styles.base} ${className}`;

    return (
      <Link href={href} className={classes} {...linkAttributes}>
        <ButtonContent variant={variant}>{children}</ButtonContent>
      </Link>
    );
  }

  const {
    children,
    variant = "primary",
    className = "",
    type = "button",
    ...buttonAttributes
  } = props as ButtonAsButtonProps;
  const styles = variantStyles[variant];
  const classes = `${buttonClassName} ${styles.base} ${className}`;

  return (
    <button type={type} className={classes} {...buttonAttributes}>
      <ButtonContent variant={variant}>{children}</ButtonContent>
    </button>
  );
}
