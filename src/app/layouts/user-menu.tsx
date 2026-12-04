import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ChevronRight,
  Languages,
  LogOut,
  MessageSquareText,
  Moon,
  Sun,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/overlay/dropdown-menu'
import { SidebarMenuButton, useSidebar } from '@/shared/ui/sidebar'
import { Caption, Label } from '@/shared/ui/typography'
import { useTheme } from '@/shared/components/theme-provider'
import {
  LANGUAGES,
  changeLanguage,
} from '@/shared/components/language-switcher'
import { useFeedbackMailto } from '@/shared/components/feedback-button'
import { useAuth } from '@/app/providers/auth-provider'
import { useLogout } from '@/features/auth/api'
import { getUserDisplayName, getUserInitials } from '@/features/auth/utils'

/**
 * Sidebar footer: the signed-in user. Opens a menu with everything personal:
 * theme, language, feedback and logout (they used to sit in a top bar).
 */
export function UserMenu() {
  const { t, i18n } = useTranslation('common')
  const { state, isMobile } = useSidebar()
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const logoutMutation = useLogout()
  const navigate = useNavigate()
  const feedbackMailto = useFeedbackMailto()
  const collapsed = state === 'collapsed'
  const name = user ? getUserDisplayName(user) : ''

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync()
    } catch {
      // Continue with local logout even if the API call fails
    }
    logout()
    navigate('/login')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size="lg"
          tooltip={name}
          aria-label={`${t('userMenu.account')}: ${name}`}
          className="data-[state=open]:bg-sidebar-accent"
        >
          <div className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
            {user ? getUserInitials(user) : '?'}
          </div>
          {!collapsed && (
            <>
              <div className="flex min-w-0 flex-1 flex-col">
                <Label truncate>{name}</Label>
                <Caption truncate className="text-muted-foreground">
                  {user?.email}
                </Caption>
              </div>
              {/* Same chevron as the nav groups: the menu opens to the right. */}
              <ChevronRight className="text-muted-foreground ml-auto size-3.5" />
            </>
          )}
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={isMobile ? 'top' : 'right'}
        align="end"
        sideOffset={8}
        className="w-60"
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col">
            <span className="truncate text-sm font-medium">{name}</span>
            <span className="text-muted-foreground truncate text-xs">
              {user?.email}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuLabel className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
          {theme === 'dark' ? (
            <Moon className="size-3.5" />
          ) : (
            <Sun className="size-3.5" />
          )}
          {t('userMenu.theme')}
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={(next) => {
            if (next !== theme) toggleTheme()
          }}
        >
          <DropdownMenuRadioItem value="light">
            {t('userMenu.light')}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            {t('userMenu.dark')}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
          <Languages className="size-3.5" />
          {t('userMenu.language')}
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={i18n.language}
          onValueChange={(code) => changeLanguage(i18n, code)}
        >
          {LANGUAGES.map(({ code, label }) => (
            <DropdownMenuRadioItem key={code} value={code}>
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />
        {feedbackMailto && (
          <DropdownMenuItem asChild>
            <a href={feedbackMailto()}>
              <MessageSquareText />
              {t('feedback.button')}
            </a>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => void handleLogout()}
        >
          <LogOut />
          {t('auth:logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
