"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import { Button } from "./button"

const Select = React.forwardRef<
  React.ElementRef<typeof HTMLSelectElement>,
  React.ComponentPropsWithoutRef<typeof HTMLSelectElement>
>(({ className, ...props }, ref) => {
  return (
    <select
      className={cn(
        "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      ref={ref}
      {...props}
    />
  )
})
Select.displayName = "Select"

const SelectTrigger = React.forwardRef<React.ElementRef<typeof Button>, React.ComponentPropsWithoutRef<typeof Button>>(
  ({ className, children, ...props }, ref) => (
    <Button variant="outline" size="sm" className={cn("justify-between", className)} ref={ref} {...props}>
      {children}
    </Button>
  ),
)
SelectTrigger.displayName = "SelectTrigger"

const SelectContent = React.forwardRef<
  React.ElementRef<typeof HTMLDivElement>,
  React.ComponentPropsWithoutRef<typeof HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    className={cn(
      "z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[side=bottom]:animate-slide-in-from-top data-[side=left]:animate-slide-in-from-right data-[side=right]:animate-slide-in-from-left data-[side=top]:animate-slide-in-from-bottom",
      className,
    )}
    ref={ref}
    {...props}
  >
    {children}
  </div>
))
SelectContent.displayName = "SelectContent"

const SelectItem = React.forwardRef<
  React.ElementRef<typeof HTMLDivElement>,
  React.ComponentPropsWithoutRef<typeof HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    className={cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 px-8 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    ref={ref}
    {...props}
  >
    {children}
  </div>
))
SelectItem.displayName = "SelectItem"

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof HTMLDivElement>,
  React.ComponentPropsWithoutRef<typeof HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div className={cn("py-1.5 px-8 font-semibold text-sm", className)} ref={ref} {...props}>
    {children}
  </div>
))
SelectLabel.displayName = "SelectLabel"

const SelectValue = React.forwardRef<
  React.ElementRef<typeof HTMLSpanElement>,
  React.ComponentPropsWithoutRef<typeof HTMLSpanElement>
>(({ className, children, ...props }, ref) => (
  <span className={cn("line-clamp-1", className)} ref={ref} {...props}>
    {children}
  </span>
))
SelectValue.displayName = "SelectValue"

export { Select, SelectTrigger, SelectContent, SelectItem, SelectLabel, SelectValue }
