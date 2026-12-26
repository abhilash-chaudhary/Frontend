import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bell,
  Bookmark,
  Bot,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  GitCompare,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Sparkles,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortal } from '../../context/PortalContext';

function NavItem({ item, collapsed, isMobile, onNavigate }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={isMobile ? onNavigate : undefined}
      title={collapsed && !isMobile ? item.label : undefined}
      className={({ isActive }) =>
        `group relative flex items-center justify-between border-l-2 py-2.5 pl-3 pr-2 transition-colors ${
          isActive
            ? 'border-brand bg-raised text-ink'
            : 'border-transparent text-muted hover:bg-raised/60 hover:text-ink'
        }`
      }
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
        {(!collapsed || isMobile) && (
          <span className="truncate text-[12.5px] font-medium">{item.label}</span>
        )}
      </span>
      {(!collapsed || isMobile) && item.badge ? (
        <span className="ml-2 min-w-[18px] bg-accent-soft px-1 py-0.5 text-center font-mono text-[8.5px] font-semibold text-accent">
          {item.badge}
        </span>
      ) : null}
      {collapsed && !isMobile && item.badge ? (
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent" />
      ) : null}
    </NavLink>
  );
}

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { unreadCount, compareIds, savedIds } = usePortal();
  const navigate = useNavigate();

  const groups = [
    {
      label: 'Workspace',
      items: [
        { to: '/dashboard', label: t('dashboard.menu.overview'), icon: LayoutDashboard, end: true },
        { to: '/dashboard/profile', label: t('dashboard.menu.myProfile'), icon: User },
        {
          to: '/dashboard/complete-profile',
          label: t('dashboard.menu.completeProfile'),
          icon: UserCheck,
        },
        { to: '/dashboard/recommended', label: t('dashboard.menu.recommended'), icon: Sparkles },
      ],
    },
    {
      label: 'Scheme library',
      items: [
        { to: '/schemes', label: t('dashboard.menu.browseAll'), icon: Search },
        {
          to: '/dashboard/saved',
          label: t('dashboard.menu.saved'),
          icon: Bookmark,
          badge: savedIds.length || null,
        },
        {
          to: '/dashboard/compare',
          label: t('dashboard.menu.compare'),
          icon: GitCompare,
          badge: compareIds.length || null,
        },
        {
          to: '/dashboard/applications',
          label: t('dashboard.menu.applications'),
          icon: ClipboardCheck,
        },
      ],
    },
    {
      label: 'Citizen support',
      items: [
        {
          to: '/dashboard/notifications',
          label: t('dashboard.menu.notifications'),
          icon: Bell,
          badge: unreadCount || null,
        },
        { to: '/dashboard/assistant', label: t('dashboard.menu.assistant'), icon: Bot },
        { to: '/dashboard/settings', label: t('dashboard.menu.settings'), icon: Settings },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = (user?.name || 'Citizen')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const renderContent = (isMobile = false) => (
    <div className="flex h-full flex-col">
      <div className="flex h-[52px] items-center justify-between border-b border-line px-4">
        {(!collapsed || isMobile) && (
          <span className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-faint">
            Citizen desk
          </span>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-[2px] p-1 text-muted transition-colors hover:bg-raised hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Toggle sidebar"
            className="mx-auto rounded-[2px] p-1 text-faint transition-colors hover:bg-raised hover:text-ink"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-5" aria-label="Citizen workspace navigation">
        {groups.map((group, groupIndex) => (
          <div key={group.label} className={groupIndex > 0 ? 'mt-5' : ''}>
            {(!collapsed || isMobile) && (
              <p className="mb-2 px-3 font-mono text-[8px] font-medium uppercase tracking-[0.14em] text-faint">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavItem
                  key={item.to}
                  item={item}
                  collapsed={collapsed}
                  isMobile={isMobile}
                  onNavigate={onCloseMobile}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-line px-2.5 py-3">
        {(!collapsed || isMobile) ? (
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-brand font-mono text-[10px] font-medium text-white">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-medium text-ink">{user?.name}</p>
              <p className="truncate font-mono text-[8px] uppercase tracking-[0.08em] text-faint">
                {user?.userId}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label={t('nav.logout')}
              title={t('nav.logout')}
              className="rounded-[2px] p-1.5 text-faint transition-colors hover:bg-raised hover:text-accent"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleLogout}
            aria-label={t('nav.logout')}
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-[2px] text-faint transition-colors hover:bg-raised hover:text-accent"
          >
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden shrink-0 border-r border-line bg-surface transition-[width] duration-200 lg:block no-print ${
          collapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        <div className="sticky top-[108px] h-[calc(100vh-108px)] overflow-y-auto">
          {renderContent(false)}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#0B1713]/60" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full w-[280px] border-r border-line bg-surface shadow-soft">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
