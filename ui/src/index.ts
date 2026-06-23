// ── Theme ──────────────────────────────────────────────────────────────────
export { createTheme } from './theme/createTheme'
export { ThemeProvider, useTheme } from './theme/ThemeProvider'
export { builtInThemes, defaultTheme } from './theme/defaults'
export type { PortalTheme, ThemeOverrides, SidebarVariant, BorderRadiusPreset } from './theme/types'
export { ColorModeProvider, useColorMode } from './theme/ColorModeProvider'
export type { ColorMode } from './theme/ColorModeProvider'

// ── Auth types ────────────────────────────────────────────────────────────
export type {
  UseJwtAuthOptions,
  UseJwtAuthResult,
  UseMultiRoleAuthOptions,
  UseMultiRoleAuthResult,
  AuthUser,
  JwtPayload,
  LaravelAuthOptions,
} from './auth/types'

// ── Auth hooks ────────────────────────────────────────────────────────────
export { useJwtAuth } from './hooks/useJwtAuth'
export { useMultiRoleAuth } from './hooks/useMultiRoleAuth'
export { useLaravelSessionAuth } from './hooks/useLaravelSessionAuth'

// ── UI primitives ─────────────────────────────────────────────────────────
export { Button } from './components/ui/Button'
export type { ButtonProps, ButtonVariant, ButtonSize } from './components/ui/Button'
export { Input } from './components/ui/Input'
export type { InputProps } from './components/ui/Input'
export { Badge } from './components/ui/Badge'
export type { BadgeVariant } from './components/ui/Badge'
export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './components/ui/Card'
export type { CardProps } from './components/ui/Card'
export { AlertBanner } from './components/ui/AlertBanner'
export { LoadingSpinner, PageLoader } from './components/ui/LoadingSpinner'
export type { LoadingSpinnerVariant, PageLoaderProps } from './components/ui/LoadingSpinner'
export { DataTable, StatusBadge, ActionButtons } from './components/ui/DataTable'
export type { DataTableProps, TableColumn, StatusBadgeProps, ActionButtonsProps } from './components/ui/DataTable'
export { Select } from './components/ui/Select'
export type { SelectProps, SelectOption } from './components/ui/Select'
export { MultiSelect } from './components/ui/MultiSelect'
export type { MultiSelectProps, MultiSelectOption } from './components/ui/MultiSelect'
export { DatePicker } from './components/ui/DatePicker'
export type { DatePickerProps } from './components/ui/DatePicker'
export { DateTimePicker } from './components/ui/DateTimePicker'
export type { DateTimePickerProps } from './components/ui/DateTimePicker'

// ── New UI components (shadcn-equivalent) ────────────────────────────────────
export { Textarea } from './components/ui/Textarea'
export type { TextareaProps } from './components/ui/Textarea'
export { Switch } from './components/ui/Switch'
export type { SwitchProps } from './components/ui/Switch'
export { Checkbox } from './components/ui/Checkbox'
export type { CheckboxProps } from './components/ui/Checkbox'
export { RadioGroup } from './components/ui/RadioGroup'
export type { RadioGroupProps, RadioOption } from './components/ui/RadioGroup'
export { Progress } from './components/ui/Progress'
export type { ProgressProps } from './components/ui/Progress'
export { Skeleton, SkeletonText, SkeletonCard, TableSkeleton, GridSkeleton, ProfileSkeleton, SettingsSkeleton } from './components/ui/Skeleton'
export type { SkeletonProps, TableSkeletonProps } from './components/ui/Skeleton'
export { Separator } from './components/ui/Separator'
export type { SeparatorProps } from './components/ui/Separator'
export {
  Dialog,
  DialogRoot,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogClose,
} from './components/ui/Dialog'
export type {
  DialogProps,
  DialogRootProps,
  DialogTriggerProps,
  DialogPortalProps,
  DialogOverlayProps,
  DialogContentProps,
  DialogHeaderProps,
  DialogTitleProps,
  DialogDescriptionProps,
  DialogBodyProps,
  DialogFooterProps,
  DialogCloseProps,
  DialogSize,
} from './components/ui/Dialog'
export { Tabs, TabsList, TabsTrigger, TabsContent } from './components/ui/Tabs'
export type { TabsProps, TabsListProps, TabsTriggerProps, TabsContentProps } from './components/ui/Tabs'
export { Accordion, AccordionItem } from './components/ui/Accordion'
export type { AccordionProps, AccordionItemProps } from './components/ui/Accordion'
export { ToastProvider, useToast } from './components/ui/Toast'
export type { ToastItem, ToastVariant } from './components/ui/Toast'
export { Avatar, AvatarGroup } from './components/ui/Avatar'
export type { AvatarProps, AvatarGroupProps, AvatarSize } from './components/ui/Avatar'
export { Tooltip } from './components/ui/Tooltip'
export type { TooltipProps, TooltipPlacement } from './components/ui/Tooltip'
export { Stepper } from './components/ui/Stepper'
export type { StepperProps, StepItem } from './components/ui/Stepper'
export { StatsCard } from './components/ui/StatsCard'
export type { StatsCardProps } from './components/ui/StatsCard'
export { EmptyState } from './components/ui/EmptyState'
export type { EmptyStateProps } from './components/ui/EmptyState'
export { FileUpload } from './components/ui/FileUpload'
export type { FileUploadProps } from './components/ui/FileUpload'
export { Drawer } from './components/ui/Drawer'
export type { DrawerProps } from './components/ui/Drawer'
export { OTPInput } from './components/ui/OTPInput'
export type { OTPInputProps } from './components/ui/OTPInput'
export { NumberInput } from './components/ui/NumberInput'
export type { NumberInputProps } from './components/ui/NumberInput'
export { Slider } from './components/ui/Slider'
export type { SliderProps } from './components/ui/Slider'
export { TagInput } from './components/ui/TagInput'
export type { TagInputProps } from './components/ui/TagInput'
export { Timeline } from './components/ui/Timeline'
export type { TimelineProps, TimelineItem } from './components/ui/Timeline'
export { Popover } from './components/ui/Popover'
export type { PopoverProps, PopoverPlacement } from './components/ui/Popover'
export { Combobox } from './components/ui/Combobox'
export type { ComboboxProps, ComboboxOption } from './components/ui/Combobox'
export { ConfirmModal } from './components/ui/ConfirmModal'
export type { ConfirmModalProps, ConfirmModalVariant, ConfirmModalTableData } from './components/ui/ConfirmModal'
export { AlertModal } from './components/ui/AlertModal'
export type { AlertModalProps, AlertModalVariant } from './components/ui/AlertModal'
export { LanguageSwitcher } from './components/ui/LanguageSwitcher'
export type { LanguageSwitcherProps, LanguageOption } from './components/ui/LanguageSwitcher'

// ── Apache ECharts charts (Apache-2.0, open source) ──────────────────────────
// Peer deps: npm install echarts echarts-for-react
export {
  HCLineChart,
  HCSplineChart,
  HCAreaChart,
  HCAreaSplineChart,
  HCColumnChart,
  HCBarChart,
  HCPieChart,
  HCDonutChart,
  HCScatterChart,
  HCBubbleChart,
  HCGaugeChart,
  HCSolidGaugeChart,
  HCHeatmapChart,
  HCTreemapChart,
  HCWaterfallChart,
  HCFunnelChart,
  HCPolarChart,
  HCAreaRangeChart,
  HCColumnRangeChart,
  HCBoxPlotChart,
  HCStackedLineChart,
  HCStackedAreaChart,
  HCStepLineChart,
  HCStackedColumnChart,
  HCStackedBarChart,
  HCNightingaleChart,
  HCEffectScatterChart,
  HCCandlestickChart,
  HCTreeChart,
  HCSunburstChart,
  HCCalendarHeatmapChart,
  HCGraphChart,
  HCSankeyChart,
  HCParallelChart,
  HCThemeRiverChart,
  HCPictorialBarChart,
  HCBarLabelRotationChart,
  HCDataZoomColumnChart,
  HCBrushColumnChart,
  HCFinanceChart,
} from './components/charts/EChartsCharts'
export type {
  ChartDataPoint,
  ChartSeries as HCChartSeries,
  BaseChartProps,
  ScatterChartProps,
  BubbleChartProps,
  GaugeChartProps,
  HeatmapChartProps,
  TreemapChartProps,
  TreemapItem,
  WaterfallChartProps,
  PolarChartProps,
  AreaRangeChartProps,
  ColumnRangeChartProps,
  BoxPlotChartProps,
  StepLineChartProps,
  EffectScatterChartProps,
  CandlestickChartProps,
  TreeNode,
  TreeChartProps,
  SunburstItem,
  SunburstChartProps,
  CalendarHeatmapChartProps,
  GraphNode,
  GraphLink,
  GraphChartProps,
  SankeyNode,
  SankeyLink,
  SankeyChartProps,
  ParallelDimension,
  ParallelChartProps,
  ThemeRiverChartProps,
  PictorialBarChartProps,
  BarLabelRotationChartProps,
  DataZoomColumnChartProps,
  FinanceChartProps,
} from './components/charts/EChartsCharts'

// ── Charts (requires recharts peer dependency) ────────────────────────────────
export { PortalBarChart } from './components/charts/BarChart'
export type { PortalBarChartProps, ChartSeries } from './components/charts/BarChart'
export { PortalLineChart } from './components/charts/LineChart'
export type { PortalLineChartProps } from './components/charts/LineChart'
export { PortalAreaChart } from './components/charts/AreaChart'
export type { PortalAreaChartProps } from './components/charts/AreaChart'
export { PortalDonutChart } from './components/charts/DonutChart'
export type { PortalDonutChartProps, DonutSlice } from './components/charts/DonutChart'

// ── Brand / layout components ─────────────────────────────────────────────
export { BrandLogo } from './components/layout/BrandLogo'
export type { BrandLogoProps, LogoSize } from './components/layout/BrandLogo'
export { TricolorBar } from './components/layout/TricolorBar'
export type { TricolorBarProps } from './components/layout/TricolorBar'
export { SocialLinks } from './components/layout/SocialLinks'
export type { SocialLinksProps, SocialLink } from './components/layout/SocialLinks'
export { PoweredBy } from './components/layout/PoweredBy'
export type { PoweredByProps } from './components/layout/PoweredBy'
export { Sidebar } from './components/layout/Sidebar'
export type { SidebarProps } from './components/layout/Sidebar'
export { SidebarRail } from './components/layout/SidebarRail'
export type { SidebarRailProps } from './components/layout/SidebarRail'
export { DashboardLayout } from './components/layout/DashboardLayout'
export type { DashboardLayoutProps } from './components/layout/DashboardLayout'
export { HeaderNav } from './components/layout/HeaderNav'
export type { HeaderNavProps } from './components/layout/HeaderNav'
export type { NavItem, NavGroup, UserInfo, PoweredByConfig } from './components/layout/types'
export { PageShell } from './components/layout/PageShell'
export type { PageShellProps } from './components/layout/PageShell'
export { Breadcrumbs } from './components/layout/Breadcrumbs'
export type { BreadcrumbsProps, BreadcrumbItem } from './components/layout/Breadcrumbs'
export { PageFooter } from './components/layout/PageFooter'
export type { PageFooterProps, FooterSocialLink } from './components/layout/PageFooter'
export { DashboardFullPage, dashboardFullPageSurfaceClass } from './components/layout/DashboardFullPage'
export type { DashboardFullPageProps } from './components/layout/DashboardFullPage'
export { SettingsLayout, SettingsPanel } from './components/layout/SettingsLayout'
export type { SettingsLayoutProps, SettingsPanelProps, SettingsSection } from './components/layout/SettingsLayout'

// ── Login components ──────────────────────────────────────────────────────
export { AuthPageShell } from './components/login/AuthPageShell'
export type { AuthPageShellProps } from './components/login/AuthPageShell'
export { LoginPage } from './components/login/LoginPage'
export type { LoginPageProps, LoginSubmitValues } from './components/login/LoginPage'
export { ForgotPasswordPage } from './components/login/ForgotPasswordPage'
export type { ForgotPasswordPageProps, ForgotPasswordSubmitValues } from './components/login/ForgotPasswordPage'
export { ResetPasswordPage } from './components/login/ResetPasswordPage'
export type { ResetPasswordPageProps } from './components/login/ResetPasswordPage'
export { RegisterPage } from './components/login/RegisterPage'
export type { RegisterPageProps } from './components/login/RegisterPage'
export { LoginHeroPanel } from './components/login/LoginHeroPanel'
export type { HeroPanelProps, HeroSocialLink } from './components/login/LoginHeroPanel'
export { AuthPageFooter } from './components/login/AuthPageFooter'
export type { AuthFooterProps } from './components/login/AuthPageFooter'
export { CaptchaField, validateCaptchaInput } from './components/login/CaptchaField'
export type { CaptchaFieldProps } from './components/login/CaptchaField'
export { AuthStepper } from './components/login/AuthStepper'
export type { AuthStepperProps, AuthStep } from './components/login/AuthStepper'
export { GooglePlayBadge, AppStoreBadge } from './components/login/StoreBadges'
export { LoginCard } from './components/login/LoginCard'
export { LoginHeader } from './components/login/LoginHeader'
export { RoleSelectSplash } from './components/login/RoleSelectSplash'
export type { RoleSelectSplashProps, RoleOption } from './components/login/RoleSelectSplash'
export { ShooterRegistrationForm } from './components/login/ShooterRegistrationForm'
export type { ShooterRegistrationFormProps } from './components/login/ShooterRegistrationForm'

// ── Missing shadcn-equivalent components ─────────────────────────────────────
export { Alert, AlertTitle, AlertDescription } from './components/ui/Alert'
export type { AlertProps, AlertVariant, AlertTitleProps, AlertDescriptionProps } from './components/ui/Alert'
export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from './components/ui/AlertDialog'
export type {
  AlertDialogProps,
  AlertDialogTriggerProps,
  AlertDialogContentProps,
  AlertDialogHeaderProps,
  AlertDialogTitleProps,
  AlertDialogDescriptionProps,
  AlertDialogFooterProps,
  AlertDialogActionProps,
  AlertDialogCancelProps,
} from './components/ui/AlertDialog'
export {
  Table, TableHeader, TableBody, TableFooter,
  TableRow, TableHead, TableCell, TableCaption,
  TableCheckboxHead, TableCheckboxCell,
  useTableSelection,
} from './components/ui/Table'
export type {
  TableProps,
  TableCheckboxHeadProps, TableCheckboxCellProps,
  UseTableSelectionResult,
} from './components/ui/Table'
export { Label } from './components/ui/Label'
export type { LabelProps } from './components/ui/Label'
export {
  Pagination, PaginationContent, PaginationItem,
  PaginationLink, PaginationPrevious, PaginationNext,
  PaginationEllipsis, PaginationBar,
} from './components/ui/Pagination'
export type { PaginationBarProps, PaginationLinkProps } from './components/ui/Pagination'
export { ScrollArea, ScrollBar } from './components/ui/ScrollArea'
export type { ScrollAreaProps, ScrollBarProps } from './components/ui/ScrollArea'
export { Toggle, ToggleGroup, ToggleGroupItem } from './components/ui/Toggle'
export type {
  ToggleProps, ToggleGroupProps, ToggleGroupItemProps,
  ToggleVariant, ToggleSize,
} from './components/ui/Toggle'
export { Collapsible, CollapsibleTrigger, CollapsibleContent } from './components/ui/Collapsible'
export type {
  CollapsibleProps, CollapsibleTriggerProps, CollapsibleContentProps,
} from './components/ui/Collapsible'

// ── Utilities ─────────────────────────────────────────────────────────────
export { cn } from './lib/cn'
export {
  PHONE_COUNTRIES, DEFAULT_PHONE_COUNTRY,
  getCountryFlag, splitPhoneNumber, formatPhoneForStorage, validatePhoneNumber,
} from './lib/phone-countries'
export type { PhoneCountry } from './lib/phone-countries'

// ── New components from C&J ───────────────────────────────────────────────
export { ImageViewer, useImageViewer } from './components/ui/ImageViewer'
export type { ImageViewerProps } from './components/ui/ImageViewer'
export { DropdownMenu } from './components/ui/DropdownMenu'
export type { DropdownMenuProps, DropdownMenuItem } from './components/ui/DropdownMenu'
export { PhoneInput } from './components/ui/PhoneInput'
export type { PhoneInputProps } from './components/ui/PhoneInput'
export { ProfilePhotoInput } from './components/ui/ProfilePhotoInput'
export type { ProfilePhotoInputProps } from './components/ui/ProfilePhotoInput'
export { AttendanceCalendar } from './components/ui/AttendanceCalendar'
export type { AttendanceCalendarProps, AttendanceRecord } from './components/ui/AttendanceCalendar'
export { NotificationBell } from './components/ui/NotificationBell'
export type { NotificationBellProps, NotificationItem, NotificationType } from './components/ui/NotificationBell'
