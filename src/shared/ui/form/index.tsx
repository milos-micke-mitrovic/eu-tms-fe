'use client'

import * as React from 'react'
import * as LabelPrimitive from '@radix-ui/react-label'
import { Slot } from '@radix-ui/react-slot'
import {
  Controller,
  FormProvider,
  useFormContext,
  useFormState,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
  type UseFormReturn,
} from 'react-hook-form'

import { HttpError } from '@/shared/api/http-client'
import { reportError } from '@/shared/monitoring/monitoring'
import { cn } from '@/shared/utils'
import { Label } from '../label'
import { Caption } from '../typography'

/**
 * `TFieldValues` is the schema input (what fields hold), `TTransformedValues`
 * the parsed output passed to `onSubmit` — e.g.
 * `useForm<z.input<typeof s>, unknown, z.output<typeof s>>` for schemas with `.default()`.
 */
type FormProps<
  TFieldValues extends FieldValues = FieldValues,
  TContext = unknown,
  TTransformedValues = TFieldValues,
> = Omit<React.ComponentProps<'form'>, 'onSubmit'> & {
  form: UseFormReturn<TFieldValues, TContext, TTransformedValues>
  onSubmit: (values: TTransformedValues) => void | Promise<void>
}

function Form<
  TFieldValues extends FieldValues = FieldValues,
  TContext = unknown,
  TTransformedValues = TFieldValues,
>({
  form,
  onSubmit,
  children,
  className,
  ...props
}: FormProps<TFieldValues, TContext, TTransformedValues>) {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    // Take the form element from the event (no ref read during render)
    const formElement = event.currentTarget
    form
      .handleSubmit(onSubmit, () => {
        // Auto-scroll to first error field
        requestAnimationFrame(() => {
          const firstError = formElement.querySelector('[aria-invalid="true"]')
          firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        })
      })(event)
      // react-hook-form rethrows what onSubmit throws. A failed save
      // (HttpError) was already toasted by the QueryClient onError, and the
      // form stays open since the code after `await mutateAsync` never ran -
      // don't also surface it as an unhandled rejection. Anything else is a
      // bug in the submit code: report it.
      .catch((error: unknown) => {
        if (error instanceof HttpError) return
        console.error(error)
        reportError(error, { source: 'form-submit' })
      })
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit} className={className} {...props}>
        {children}
      </form>
    </FormProvider>
  )
}

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName
}

const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue
)

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
>({
  ...props
}: ControllerProps<TFieldValues, TName, TTransformedValues>) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  )
}

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext)
  const itemContext = React.useContext(FormItemContext)
  const { getFieldState } = useFormContext()
  const formState = useFormState({ name: fieldContext.name })
  const fieldState = getFieldState(fieldContext.name, formState)

  if (!fieldContext) {
    throw new Error('useFormField should be used within <FormField>')
  }

  const { id } = itemContext

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  }
}

type FormItemContextValue = {
  id: string
}

const FormItemContext = React.createContext<FormItemContextValue>(
  {} as FormItemContextValue
)

function FormItem({ className, ...props }: React.ComponentProps<'div'>) {
  const id = React.useId()

  return (
    <FormItemContext.Provider value={{ id }}>
      <div
        data-slot="form-item"
        className={cn('grid gap-1', className)}
        {...props}
      />
    </FormItemContext.Provider>
  )
}

function FormLabel({
  className,
  required,
  children,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root> & { required?: boolean }) {
  const { error, formItemId } = useFormField()

  return (
    <Label
      data-slot="form-label"
      data-error={!!error}
      className={cn('data-[error=true]:text-destructive-text', className)}
      htmlFor={formItemId}
      {...props}
    >
      {children}
      {required && <span className="text-destructive-text">*</span>}
    </Label>
  )
}

function FormControl({ ...props }: React.ComponentProps<typeof Slot>) {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField()

  return (
    <Slot
      data-slot="form-control"
      id={formItemId}
      aria-describedby={
        !error
          ? `${formDescriptionId}`
          : `${formDescriptionId} ${formMessageId}`
      }
      aria-invalid={!!error}
      {...props}
    />
  )
}

function FormDescription({ className, children }: React.ComponentProps<'p'>) {
  const { formDescriptionId } = useFormField()

  return (
    <Caption
      data-slot="form-description"
      id={formDescriptionId}
      className={className}
    >
      {children}
    </Caption>
  )
}

function FormMessage({ className, children }: React.ComponentProps<'p'>) {
  const { error, formMessageId } = useFormField()
  const body = error ? String(error?.message ?? '') : children

  if (!body) {
    return null
  }

  return (
    <Caption
      data-slot="form-message"
      id={formMessageId}
      color="error"
      className={className}
    >
      {body}
    </Caption>
  )
}

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
}
