import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/shared/utils'
import { Spinner } from './spinner'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        destructive:
          'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40',
        outline:
          'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost:
          'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
        icon: 'size-9',
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
        'icon-xs': 'size-5 [&_svg]:size-3.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  prefixIcon,
  suffixIcon,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
    prefixIcon?: React.ReactNode
    suffixIcon?: React.ReactNode
  }) {
  const isDisabled = disabled || loading

  // Slot needs exactly one child, so asChild renders the child as-is
  // (no spinner / prefix / suffix icons).
  if (asChild) {
    return (
      <Slot
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {children}
      </Slot>
    )
  }

  return (
    <button
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={isDisabled}
      {...props}
    >
      {loading ? <Spinner size="sm" className="text-current" /> : prefixIcon}
      {children}
      {suffixIcon}
    </button>
  )
}

type IconButtonProps = Omit<React.ComponentProps<'button'>, 'children'> &
  Omit<VariantProps<typeof buttonVariants>, 'size'> & {
    icon: React.ReactNode
    size?: 'xs' | 'sm' | 'default' | 'lg'
    loading?: boolean
    'aria-label': string
  }

function IconButton({
  className,
  variant,
  size = 'default',
  loading = false,
  disabled,
  icon,
  ...props
}: IconButtonProps) {
  const sizeMap = {
    xs: 'icon-xs',
    sm: 'icon-sm',
    default: 'icon',
    lg: 'icon-lg',
  } as const

  const isDisabled = disabled || loading

  return (
    <button
      data-slot="icon-button"
      className={cn(
        buttonVariants({ variant, size: sizeMap[size], className })
      )}
      disabled={isDisabled}
      {...props}
    >
      {loading ? <Spinner size="sm" className="text-current" /> : icon}
    </button>
  )
}

export { Button, IconButton, buttonVariants }
