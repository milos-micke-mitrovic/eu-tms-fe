import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import * as Collapsible from '@radix-ui/react-collapsible'
import { ChevronRight } from 'lucide-react'
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/shared/ui/overlay/popover'
import { Logo } from '@/shared/components/logo'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
} from '@/shared/ui/sidebar'
import { H4, BodySmall } from '@/shared/ui/typography'
import { useAuth } from '@/app/providers/auth-provider'
import { GlobalSearch } from '@/features/search/components/global-search'
import { NotificationBell } from '@/features/notifications/components/notification-bell'
import { UserMenu } from './user-menu'
import {
  APP_ROUTES,
  buildNav,
  isNavGroup,
  type NavGroup,
  type NavItem,
} from '@/app/routes/route-manifest'

export function AppSidebar() {
  const { t } = useTranslation('navigation')
  const { state } = useSidebar()
  const { user } = useAuth()
  const { pathname } = useLocation()
  const isCollapsed = state === 'collapsed'

  const renderItem = ({ key, path, icon: Icon }: NavItem) => (
    <SidebarMenuItem key={key}>
      <SidebarMenuButton
        asChild
        isActive={
          pathname === path ||
          (path !== '/dashboard' && pathname.startsWith(path))
        }
        tooltip={t(`sidebar.${key}`)}
      >
        <NavLink to={path}>
          <Icon className="size-4" />
          <BodySmall as="span">{t(`sidebar.${key}`)}</BodySmall>
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )

  // Generated from the route manifest; role filtering happens there.
  const nav = buildNav(APP_ROUTES, user?.role)

  const isGroupActive = (group: NavGroup) =>
    group.items.some(
      (item) => pathname === item.path || pathname.startsWith(item.path)
    )

  return (
    <Sidebar>
      <SidebarHeader
        className={`h-14 flex-row items-center border-b ${isCollapsed ? 'justify-center px-1' : 'gap-2 px-4'}`}
      >
        {isCollapsed ? (
          <SidebarTrigger />
        ) : (
          <>
            <Logo size="lg" className="shrink-0" />
            <H4>{t('common:app.name')}</H4>
            <SidebarTrigger className="text-muted-foreground ml-auto" />
          </>
        )}
      </SidebarHeader>
      <SidebarContent className="py-2">
        <SidebarGroup className="py-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              <SidebarMenuItem>
                <GlobalSearch />
              </SidebarMenuItem>
              <SidebarMenuItem>
                <NotificationBell variant="sidebar" />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {nav.main.map((entry) => {
          if (isNavGroup(entry)) {
            const active = isGroupActive(entry)

            // Collapsed: group icon with popover showing child items
            if (isCollapsed) {
              return (
                <SidebarGroup key={entry.label} className="py-0.5">
                  <SidebarGroupContent>
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <Popover>
                          <PopoverTrigger asChild>
                            <SidebarMenuButton
                              tooltip={t(entry.label)}
                              isActive={active}
                            >
                              <entry.icon className="size-4" />
                            </SidebarMenuButton>
                          </PopoverTrigger>
                          <PopoverContent
                            side="right"
                            align="start"
                            sideOffset={8}
                            className="w-48 p-1"
                          >
                            <p className="text-muted-foreground px-2 py-1.5 text-xs font-medium">
                              {t(entry.label)}
                            </p>
                            {entry.items.map((item) => (
                              <NavLink
                                key={item.key}
                                to={item.path}
                                className={({ isActive }) =>
                                  `flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm transition-colors ${
                                    isActive
                                      ? 'bg-sidebar-accent text-sidebar-accent-foreground border-sidebar-primary border-l-[3px] pl-[5px] font-medium'
                                      : 'hover:bg-accent/50'
                                  }`
                                }
                              >
                                <item.icon className="size-4" />
                                {t(`sidebar.${item.key}`)}
                              </NavLink>
                            ))}
                          </PopoverContent>
                        </Popover>
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              )
            }

            // Expanded: collapsible group with trigger
            return (
              <Collapsible.Root key={entry.label} defaultOpen={active}>
                <SidebarGroup className="py-0.5">
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <Collapsible.Trigger asChild>
                        <SidebarMenuButton
                          tooltip={t(entry.label)}
                          className="font-semibold [&[data-state=open]>svg.chevron]:rotate-90"
                        >
                          <entry.icon className="size-4" />
                          <BodySmall as="span" className="font-semibold">
                            {t(entry.label)}
                          </BodySmall>
                          <ChevronRight className="chevron text-muted-foreground ml-auto size-3.5 transition-transform duration-200" />
                        </SidebarMenuButton>
                      </Collapsible.Trigger>
                    </SidebarMenuItem>
                  </SidebarMenu>
                  <Collapsible.Content>
                    <SidebarGroupContent className="pl-4">
                      <SidebarMenu>{entry.items.map(renderItem)}</SidebarMenu>
                    </SidebarGroupContent>
                  </Collapsible.Content>
                </SidebarGroup>
              </Collapsible.Root>
            )
          }
          return (
            <SidebarGroup key={entry.key} className="py-0.5">
              <SidebarGroupContent>
                <SidebarMenu>{renderItem(entry)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )
        })}
        {/* Bottom nav items — pushed to end */}
        {nav.bottom.length > 0 && (
          <SidebarGroup className="mt-auto py-0.5">
            <SidebarGroupContent>
              <SidebarMenu>{nav.bottom.map(renderItem)}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <UserMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
