import { APP_VERSION } from '@/shared/monitoring/monitoring'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { TFunction } from 'i18next'
import { toast } from 'sonner'
import { Logo } from '@/shared/components'
import { EMAIL_REGEX } from '@/shared/utils'
import {
  useLogin,
  useAuth,
  getUserDisplayName,
  getDefaultRoute,
  decodeJwt,
  jwtPayloadToUser,
} from '@/features/auth'
import {
  Mail,
  Lock,
  Truck,
  Route,
  BarChart3,
  Shield,
  ArrowRight,
} from 'lucide-react'
import { ThemeToggle } from '@/shared/components/theme-toggle'
import { LanguageSwitcher } from '@/shared/components/language-switcher'
import {
  Button,
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  Input,
} from '@/shared/ui'
import { usePageTitle } from '@/shared/hooks'

const createLoginSchema = (t: TFunction) =>
  z.object({
    email: z.string().regex(EMAIL_REGEX, t('login.validation.emailInvalid')),
    password: z.string().min(1, t('login.validation.passwordRequired')),
  })

type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>

const features = [
  { icon: Truck, labelKey: 'login.features.fleet' },
  { icon: Route, labelKey: 'login.features.routes' },
  { icon: BarChart3, labelKey: 'login.features.expenses' },
  { icon: Shield, labelKey: 'login.features.documents' },
] as const

export function LoginPage() {
  const { t } = useTranslation('auth')
  usePageTitle(t('login.title'))
  const navigate = useNavigate()
  const { login } = useAuth()
  const loginMutation = useLogin()

  const loginSchema = useMemo(() => createLoginSchema(t), [t])

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const response = await loginMutation.mutateAsync({
        email: values.email.trim(),
        password: values.password,
      })
      const payload = decodeJwt(response.accessToken)
      if (!payload) {
        toast.error(t('login.error.generic'))
        return
      }
      const user = {
        ...jwtPayloadToUser(payload),
        firstName: response.firstName ?? payload.first_name ?? '',
        lastName: response.lastName ?? payload.last_name ?? '',
      }
      login(user, response.accessToken, response.refreshToken)
      toast.success(t('login.welcomeBack', { name: getUserDisplayName(user) }))
      navigate(getDefaultRoute(user))
    } catch (error) {
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        toast.error(t('login.error.networkError'))
      } else {
        toast.error(t('login.error.invalidCredentials'))
      }
    }
  }

  return (
    <div className="bg-background flex min-h-screen">
      {/* Left: brand panel. Fixed deep-teal stops (not --primary, which is
          light in dark mode) so it reads the same in both themes. */}
      <aside className="relative hidden w-1/2 flex-col overflow-hidden bg-[linear-gradient(150deg,#05211f_0%,#0a3f3a_45%,#0d6b61_100%)] text-white lg:flex xl:w-[55%]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_40rem_at_85%_-10%,rgba(45,212,191,0.22),transparent_60%),radial-gradient(40rem_30rem_at_-10%_110%,rgba(45,212,191,0.12),transparent_60%)]"
        />
        <RouteLine />

        <div className="relative flex flex-1 flex-col justify-between p-12 xl:p-16">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
              <Logo size="md" />
            </div>
            <span className="text-lg font-semibold tracking-tight">
              {t('common:app.name')}
            </span>
          </div>

          <div className="max-w-lg">
            <p className="text-4xl leading-[1.15] font-semibold tracking-tight text-balance xl:text-5xl">
              {t('login.branding.headline')}
            </p>
            <p className="mt-5 text-lg leading-relaxed text-white/70">
              {t('login.branding.description')}
            </p>

            <ul className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5">
              {features.map(({ icon: Icon, labelKey }) => (
                <li key={labelKey} className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/10">
                    <Icon className="size-4 text-teal-200" aria-hidden />
                  </span>
                  <span className="text-sm font-medium text-white/85">
                    {t(labelKey)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-white/45">
            &copy; {new Date().getFullYear()} Skyhard
            <span className="mx-2">·</span>
            <span className="font-mono">v{APP_VERSION}</span>
          </p>
        </div>
      </aside>

      {/* Right: the form, flat on the page background */}
      <main className="relative flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="absolute top-4 right-4 flex items-center gap-1">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>

        <div className="w-full max-w-sm">
          {/* Logo on small screens, where the brand panel is hidden */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="bg-primary flex size-10 items-center justify-center rounded-xl">
              <Logo size="sm" className="text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold tracking-tight">
              {t('common:app.name')}
            </span>
          </div>

          <h1 className="text-foreground text-2xl font-semibold tracking-tight">
            {t('login.title')}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {t('login.subtitle')}
          </p>

          <Form form={form} onSubmit={onSubmit} className="mt-8 space-y-5">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('login.email')}</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder={t('login.emailPlaceholder')}
                      prefixIcon={<Mail />}
                      autoComplete="email"
                      autoFocus
                      className="h-11"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('login.password')}</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder={t('login.passwordPlaceholder')}
                      prefixIcon={<Lock />}
                      autoComplete="current-password"
                      className="h-11"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="h-11 w-full text-sm font-semibold"
              loading={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                t('login.submitting')
              ) : (
                <span className="flex items-center gap-2">
                  {t('login.submit')}
                  <ArrowRight className="size-4" />
                </span>
              )}
            </Button>
          </Form>

          <p className="text-muted-foreground mt-8 text-center text-xs leading-relaxed">
            {t('login.info.hint')}
          </p>
        </div>
      </main>
    </div>
  )
}

/** A faint dashed route with stops: the brand panel's only decoration. */
function RouteLine() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full"
      viewBox="0 0 800 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <path
        d="M 560 960 C 600 840, 780 780, 720 640 S 580 420, 690 300 S 820 140, 860 60"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="2"
        strokeDasharray="2 10"
        strokeLinecap="round"
      />
      {[
        [720, 640],
        [690, 300],
      ].map(([cx, cy]) => (
        <g key={cx}>
          <circle cx={cx} cy={cy} r="14" fill="rgba(45,212,191,0.10)" />
          <circle cx={cx} cy={cy} r="5" fill="rgba(153,246,228,0.55)" />
        </g>
      ))}
    </svg>
  )
}
