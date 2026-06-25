'use client'

import React, { type ReactNode, useState, useMemo, useCallback, useRef, useEffect } from 'react'
import {
  Eye, CheckCircle, XCircle, Pencil, Trash2,
  ChevronUp, ChevronDown, ChevronsUpDown,
  ChevronLeft, ChevronRight,
  Search, X, Settings2,
} from 'lucide-react'
import { cn } from '../../lib/cn'
import { Checkbox }   from './Checkbox'
import { TableSkeleton } from './Skeleton'
import { Tooltip }    from './Tooltip'
import { Badge }      from './Badge'

// ── Column definition ────────────────────────────────────────────────────────

export interface TableColumn<T = any> {
  key: string
  header: string
  render?: (item: any, index: number) => ReactNode
  className?: string
  style?: React.CSSProperties
  headerClassName?: string
  sortable?: boolean
  searchable?: boolean
  filterOptions?: { value: string; label: string }[]
  width?: string
  align?: 'left' | 'center' | 'right'
  /** When false, the column can't be hidden via the column-toggle menu. */
  hideable?: boolean
}

// ── DataTable props ──────────────────────────────────────────────────────────

export interface DataTableProps<T = any> {
  columns: TableColumn<T>[]
  data: T[]
  keyExtractor: (item: T) => string | number
  emptyMessage?: string
  isLoading?: boolean
  loadingRows?: number
  className?: string
  style?: React.CSSProperties
  onRowClick?: (item: T) => void
  searchable?: boolean
  searchPlaceholder?: string
  pagination?: boolean
  defaultPageSize?: number
  pageSizeOptions?: number[]
  selectable?: boolean
  onSelectionChange?: (items: T[], keys: (string | number)[]) => void
  /** Controlled: pass a set of row keys to override internal selection state */
  selectedKeys?: (string | number)[]
  /** Extra ReactNode rendered inside the blue selection bar (e.g. bulk-action buttons) */
  selectionActions?: React.ReactNode
  striped?: boolean
  compact?: boolean
  stickyHeader?: boolean
  title?: string
  description?: string
  toolbar?: ReactNode
  /**
   * Render any action(s) per row — pass <ActionButtons />, <DropdownMenu />,
   * or any custom ReactNode. Automatically appends a right-aligned "Actions" column.
   * The column header label can be changed with `actionsHeader`.
   *
   * @example
   * rowActions={(item) => (
   *   <ActionButtons showView showEdit
   *     onView={() => router.push(`/item/${item.id}`)}
   *     onEdit={() => handleEdit(item)}
   *   />
   * )}
   *
   * @example
   * rowActions={(item) => (
   *   <DropdownMenu items={[
   *     { label: 'View',   icon: <Eye />,    onClick: () => handleView(item)   },
   *     { label: 'Delete', icon: <Trash2 />, onClick: () => handleDelete(item), variant: 'danger' },
   *   ]} />
   * )}
   */
  rowActions?: (item: T, index: number) => ReactNode
  /** Header label for the actions column (default: empty — no header text) */
  actionsHeader?: string
  /** Show a "Columns" menu in the toolbar to toggle column visibility. */
  columnToggle?: boolean
}

type SortDir = 'asc' | 'desc' | null
const DEFAULT_PAGE_SIZES = [10, 25, 50, 100]

// ── DataTable ────────────────────────────────────────────────────────────────

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  keyExtractor,
  emptyMessage = 'No data available',
  isLoading = false,
  loadingRows = 6,
  className,
  style,
  onRowClick,
  searchable = false,
  searchPlaceholder = 'Search…',
  pagination = false,
  defaultPageSize = 10,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  selectable = false,
  onSelectionChange,
  selectedKeys: controlledSelectedKeys,
  selectionActions,
  striped = false,
  compact = false,
  stickyHeader = false,
  title,
  description,
  toolbar,
  rowActions,
  actionsHeader = '',
  columnToggle = false,
}: DataTableProps<T>) {

  const [globalSearch,  setGlobalSearch]  = useState('')
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({})
  const [sortKey,       setSortKey]       = useState<string | null>(null)
  const [sortDir,       setSortDir]       = useState<SortDir>(null)
  const [page,          setPage]          = useState(1)
  const [pageSize,      setPageSize]      = useState(defaultPageSize)
  const [internalSelected, setInternalSelected] = useState<Set<string | number>>(new Set())
  const isControlled = controlledSelectedKeys !== undefined
  const selected = isControlled ? new Set(controlledSelectedKeys) : internalSelected
  const [openFilter,    setOpenFilter]    = useState<string | null>(null)

  // ── Column visibility ───────────────────────────────────────────────────────
  const [visibleKeys, setVisibleKeys] = useState<string[]>(() => columns.map((c) => c.key))
  const [colMenuOpen, setColMenuOpen] = useState(false)
  const colMenuRef = useRef<HTMLDivElement>(null)

  // Keep visibleKeys in sync when the column set changes structurally
  const columnKeysStr = columns.map((c) => c.key).join(',')
  useEffect(() => {
    setVisibleKeys(columns.map((c) => c.key))
  }, [columnKeysStr]) // eslint-disable-line react-hooks/exhaustive-deps

  // Close the column menu on outside click
  useEffect(() => {
    if (!colMenuOpen) return
    const handler = (e: MouseEvent) => {
      if (!colMenuRef.current?.contains(e.target as Node)) setColMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [colMenuOpen])

  const renderedColumns = columnToggle ? columns.filter((c) => visibleKeys.includes(c.key)) : columns
  const hideableKeys = columns.filter((c) => c.hideable !== false).map((c) => c.key)
  const visibleHideable = visibleKeys.filter((k) => hideableKeys.includes(k))
  const isLastVisibleHideable = (key: string) => visibleHideable.length === 1 && visibleHideable[0] === key
  function toggleColumn(key: string) {
    setVisibleKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }

  // ── Filtered + sorted data ──────────────────────────────────────────────────
  const processed = useMemo(() => {
    let rows = [...data]
    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase()
      rows = rows.filter((row) =>
        columns.some((col) => {
          const val = row[col.key]
          return val != null && String(val).toLowerCase().includes(q)
        })
      )
    }
    Object.entries(columnFilters).forEach(([key, val]) => {
      if (!val.trim()) return
      const q = val.toLowerCase()
      rows = rows.filter((row) => {
        const v = row[key]
        return v != null && String(v).toLowerCase().includes(q)
      })
    })
    if (sortKey && sortDir) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortKey] ?? ''
        const bv = b[sortKey] ?? ''
        const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true })
        return sortDir === 'asc' ? cmp : -cmp
      })
    }
    return rows
  }, [data, globalSearch, columnFilters, sortKey, sortDir, columns])

  const totalRows   = processed.length
  const totalPages  = pagination ? Math.max(1, Math.ceil(totalRows / pageSize)) : 1
  const visibleRows = pagination
    ? processed.slice((page - 1) * pageSize, page * pageSize)
    : processed

  const activeFiltersCount =
    Object.values(columnFilters).filter(Boolean).length + (globalSearch ? 1 : 0)

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleGlobalSearch = useCallback((v: string) => { setGlobalSearch(v); setPage(1) }, [])
  const handleColumnFilter = useCallback((key: string, v: string) => {
    setColumnFilters((prev) => ({ ...prev, [key]: v })); setPage(1)
  }, [])
  const clearAllFilters = useCallback(() => {
    setGlobalSearch(''); setColumnFilters({}); setPage(1)
  }, [])

  function handleSort(key: string) {
    // nrai behaviour: toggle asc/desc on the active column
    if (sortKey !== key) { setSortKey(key); setSortDir('asc') }
    else setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
  }
  function toggleFilter(key: string) {
    setOpenFilter((prev) => (prev === key ? null : key))
  }

  // ── Selection ───────────────────────────────────────────────────────────────
  function applyNext(next: Set<string | number>) {
    if (!isControlled) setInternalSelected(next)
    const keys = [...next]
    onSelectionChange?.(data.filter((r) => next.has(keyExtractor(r))), keys)
  }
  function toggleRow(id: string | number) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id); else next.add(id)
    applyNext(next)
  }
  function toggleAll() {
    const allIds = visibleRows.map(keyExtractor)
    const allSel = allIds.every((id) => selected.has(id))
    const next = new Set(selected)
    allIds.forEach((id) => (allSel ? next.delete(id) : next.add(id)))
    applyNext(next)
  }

  const allVisibleSelected = visibleRows.length > 0 && visibleRows.every((r) => selected.has(keyExtractor(r)))
  const someSelected = selected.size > 0

  // ── Pagination pages ────────────────────────────────────────────────────────
  const pageNumbers = useMemo<(number | '…')[]>(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const nums: (number | '…')[] = [1]
    if (page > 3) nums.push('…')
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) nums.push(i)
    if (page < totalPages - 2) nums.push('…')
    nums.push(totalPages)
    return nums
  }, [page, totalPages])

  const totalColspan = renderedColumns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)

  if (isLoading) {
    const colCount = Math.max(totalColspan, 1)
    return (
      <div
        className={cn('flex flex-col bg-surface-primary rounded-[8px] border border-separator-opaque overflow-hidden', className)}
        style={{ boxShadow: 'var(--shadow-sm)', ...style }}
      >
        {(title || description || searchable || toolbar) && (
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-separator-opaque">
            <div className="min-w-0 flex-1">
              {title       && <p className="text-[13px] font-semibold text-label-primary leading-tight">{title}</p>}
              {description && <p className="text-xs text-label-tertiary mt-0.5">{description}</p>}
            </div>
            {toolbar && <div className="flex items-center gap-2 shrink-0">{toolbar}</div>}
          </div>
        )}
        <TableSkeleton rows={loadingRows} cols={colCount} className="border-0 shadow-none rounded-none" />
      </div>
    )
  }

  return (
    <div
      className={cn('flex flex-col bg-surface-primary rounded-[8px] border border-separator-opaque overflow-hidden', className)}
      style={{ boxShadow: 'var(--shadow-sm)', ...style }}
    >
      {/* ── Selection bar (opt-in) ──────────────────────────────────────────── */}
      {selectable && someSelected && (
        <div
          className="flex items-center justify-between gap-3 px-4 py-2 text-xs font-medium text-white"
          style={{ background: 'var(--primary,#000080)' }}
        >
          <span>{selected.size} row{selected.size !== 1 ? 's' : ''} selected</span>
          <div className="flex items-center gap-3">
            {selectionActions}
            <button
              onClick={() => applyNext(new Set())}
              className="text-white/70 hover:text-white underline underline-offset-2 transition-colors text-xs"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* ── Toolbar: Total + controls (nrai header bar) ──────────────────────── */}
      <div className="dt-toolbar">
        <div className="flex items-baseline gap-2 min-w-0">
          {title && <span className="text-[13px] font-semibold text-label-primary truncate">{title}</span>}
          <span className="dt-toolbar-count">Total: {totalRows} {totalRows === 1 ? 'Record' : 'Records'}</span>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap justify-end">
          {toolbar}
          {searchable && (
            <div className="flex items-center gap-1.5 rounded-sm border border-separator-opaque bg-surface-primary px-2.5 py-1 min-w-[180px] focus-within:border-primary transition-colors">
              <Search className="h-3.5 w-3.5 text-label-tertiary shrink-0" />
              <input
                value={globalSearch}
                onChange={(e) => handleGlobalSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-transparent text-[12px] text-label-primary placeholder:text-label-tertiary outline-none"
              />
              {globalSearch && (
                <button onClick={() => handleGlobalSearch('')} className="text-label-tertiary hover:text-label-primary transition-colors">
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
          {activeFiltersCount > 0 && (
            <button onClick={clearAllFilters} className="btn-plain btn-sm">
              Clear {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''}
            </button>
          )}
          {pagination && (
            <label className="flex items-center gap-1.5 text-[11px] text-label-tertiary whitespace-nowrap">
              Rows per page
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
                className="rounded-sm border border-separator-opaque bg-surface-primary px-1.5 py-1 text-[12px] text-label-primary outline-none cursor-pointer"
              >
                {pageSizeOptions.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          )}
          {columnToggle && (
            <div className="relative" ref={colMenuRef}>
              <button
                type="button"
                onClick={() => setColMenuOpen((v) => !v)}
                className="btn-secondary btn-sm inline-flex items-center gap-1.5"
                aria-haspopup="menu"
                aria-expanded={colMenuOpen}
              >
                <Settings2 className="h-3.5 w-3.5" />
                Columns
              </button>
              {colMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-1.5 z-50 min-w-[200px] max-h-[280px] overflow-y-auto bg-surface-primary rounded-[8px] border border-separator-opaque shadow-lg p-1.5"
                >
                  <div className="px-2 pt-1 pb-1.5 mb-1 border-b border-separator text-[11px] font-semibold text-label-tertiary uppercase tracking-wide">
                    Toggle columns
                  </div>
                  {columns.map((col) => {
                    const isVisible = visibleKeys.includes(col.key)
                    const locked = col.hideable === false || (isVisible && isLastVisibleHideable(col.key))
                    return (
                      <label
                        key={col.key}
                        className={cn(
                          'flex items-center gap-2 px-2 py-1.5 rounded-sm text-[12px] text-label-secondary select-none transition-colors',
                          locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-surface-secondary',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={isVisible}
                          disabled={locked}
                          onChange={() => !locked && toggleColumn(col.key)}
                          className="accent-[color:var(--primary,#000080)]"
                        />
                        <span className="truncate">{col.header}</span>
                      </label>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Table (nrai .data-table) ─────────────────────────────────────────── */}
      <div className="overflow-x-auto">
        <table className={cn('data-table', compact && 'is-compact', striped && 'is-striped')}>
          <thead className={cn(stickyHeader && 'sticky top-0 z-10')}>
            <tr>
              {selectable && (
                <th style={{ width: 40 }}>
                  <div className="dt-th">
                    <Checkbox
                      size="sm"
                      checked={allVisibleSelected}
                      indeterminate={!allVisibleSelected && someSelected}
                      onChange={toggleAll}
                    />
                  </div>
                </th>
              )}
              {renderedColumns.map((col) => {
                const isActive   = sortKey === col.key
                const filterable = !!(col.searchable || col.filterOptions?.length)
                const filterOn   = openFilter === col.key
                const hasValue   = !!columnFilters[col.key]
                return (
                  <th key={col.key} style={{ width: col.width }} className={col.headerClassName}>
                    <div className="dt-th">
                      <span className={cn(
                        col.align === 'center' && 'mx-auto',
                        col.align === 'right'  && 'ml-auto',
                      )}>{col.header}</span>
                      {(col.sortable || filterable) && (
                        <div className="dt-th-icons">
                          {col.sortable && (
                            <button type="button" className="dt-icon-btn" onClick={() => handleSort(col.key)} aria-label="Sort">
                              {isActive && sortDir === 'asc' ? (
                                <ChevronUp className="h-3.5 w-3.5" style={{ color: 'var(--primary,#000080)' }} />
                              ) : isActive && sortDir === 'desc' ? (
                                <ChevronDown className="h-3.5 w-3.5" style={{ color: 'var(--primary,#000080)' }} />
                              ) : (
                                <ChevronsUpDown className="h-3.5 w-3.5" />
                              )}
                            </button>
                          )}
                          {filterable && (
                            <button
                              type="button"
                              className="dt-icon-btn"
                              data-active={filterOn || hasValue}
                              onClick={() => toggleFilter(col.key)}
                              aria-label="Filter"
                            >
                              <Search className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    {filterOn && filterable && (
                      <div className="dt-filter">
                        {col.filterOptions?.length ? (
                          <select
                            autoFocus
                            value={columnFilters[col.key] ?? ''}
                            onChange={(e) => handleColumnFilter(col.key, e.target.value)}
                            className="input-base text-[11px]"
                          >
                            <option value="">All</option>
                            {col.filterOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        ) : (
                          <div className="flex items-center gap-1">
                            <input
                              autoFocus
                              value={columnFilters[col.key] ?? ''}
                              onChange={(e) => handleColumnFilter(col.key, e.target.value)}
                              placeholder={`Search ${col.header.toLowerCase()}…`}
                              className="input-base text-[11px]"
                            />
                            {hasValue && (
                              <button type="button" className="dt-icon-btn" onClick={() => handleColumnFilter(col.key, '')} aria-label="Clear filter">
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </th>
                )
              })}
              {rowActions && (
                <th style={{ width: 1 }} className="whitespace-nowrap">
                  <div className="dt-th"><span>{actionsHeader}</span></div>
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={totalColspan} className="dt-empty">{emptyMessage}</td>
              </tr>
            )}
            {visibleRows.map((item, index) => {
              const id = keyExtractor(item)
              const isSelected = selected.has(id)
              const isClickable = !!(onRowClick || selectable)
              return (
                <tr
                  key={id}
                  onClick={() => { onRowClick?.(item); if (selectable) toggleRow(id) }}
                  className={cn(isSelected && 'is-selected', isClickable && 'cursor-pointer')}
                >
                  {selectable && (
                    <td onClick={(e) => { e.stopPropagation(); toggleRow(id) }}>
                      <Checkbox size="sm" checked={isSelected} onChange={() => toggleRow(id)} />
                    </td>
                  )}
                  {renderedColumns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        col.align === 'center' && 'text-center',
                        col.align === 'right'  && 'text-right',
                        col.className,
                      )}
                      style={col.style}
                    >
                      {col.render ? col.render(item, index) : (item[col.key] ?? '—')}
                    </td>
                  ))}
                  {rowActions && (
                    <td className="dt-actions text-right" onClick={(e) => e.stopPropagation()}>
                      {rowActions(item, index)}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* ── Footer pagination (nrai) ─────────────────────────────────────────── */}
      {pagination && totalRows > 0 && (
        <div className="dt-footer">
          <span className="dt-footer-range tabular-nums">
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalRows)} of {totalRows.toLocaleString('en-IN')}
          </span>
          <div className="flex items-center gap-0.5">
            <button type="button" className="dt-page-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
              <ChevronLeft className="h-4 w-4" />
            </button>
            {pageNumbers.map((p, i) =>
              p === '…' ? (
                <span key={`el-${i}`} className="dt-page-ellipsis">…</span>
              ) : (
                <button
                  key={p}
                  type="button"
                  className={cn('dt-page-btn', page === p && 'is-active')}
                  onClick={() => setPage(p as number)}
                  aria-current={page === p ? 'page' : undefined}
                >
                  {p}
                </button>
              )
            )}
            <button type="button" className="dt-page-btn" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} aria-label="Next page">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── StatusBadge — uses Badge component with mapped variants ───────────────────

const STATUS_TO_BADGE: Record<string, {
  variant: 'active' | 'pending' | 'inactive' | 'rejected' | 'primary' | 'navy' | 'saffron' | 'green'
}> = {
  active:    { variant: 'active'   },
  approved:  { variant: 'active'   },
  completed: { variant: 'navy'     },
  paid:      { variant: 'green'    },
  scheduled: { variant: 'primary'  },
  pending:   { variant: 'pending'  },
  review:    { variant: 'navy'     },
  inactive:  { variant: 'inactive' },
  draft:     { variant: 'inactive' },
  rejected:  { variant: 'rejected' },
  cancelled: { variant: 'rejected' },
  blocked:   { variant: 'rejected' },
}

export interface StatusBadgeProps {
  status?: string | null
  className?: string
  style?: React.CSSProperties
}

export function StatusBadge({ status, className, style }: StatusBadgeProps) {
  const key    = (status ?? '').toLowerCase()
  const config = STATUS_TO_BADGE[key]
  return (
    <Badge
      variant={config?.variant ?? 'inactive'}
      className={cn('capitalize', className)}
      style={style}
    >
      {status ?? '—'}
    </Badge>
  )
}

// ── ActionButtons — matching C&J individual icon-button style, wrapped in Tooltip ──

export interface ActionButtonsProps {
  onView?:    () => void
  onApprove?: () => void
  onReject?:  () => void
  onEdit?:    () => void
  onDelete?:  () => void
  showView?:    boolean
  showApprove?: boolean
  showReject?:  boolean
  showEdit?:    boolean
  showDelete?:  boolean
  disabled?:        boolean
  approveDisabled?: boolean
  rejectDisabled?:  boolean
}

export function ActionButtons({
  onView, onApprove, onReject, onEdit, onDelete,
  showView    = false,
  showApprove = false,
  showReject  = false,
  showEdit    = false,
  showDelete  = false,
  disabled        = false,
  approveDisabled = false,
  rejectDisabled  = false,
}: ActionButtonsProps) {
  return (
    <div className="flex items-center gap-1">
      {showView && (
        <Tooltip content="View" placement="top">
          <button
            type="button"
            onClick={onView}
            disabled={disabled}
            aria-label="View"
            className="p-1.5 rounded-md text-blue-600 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
        </Tooltip>
      )}
      {showApprove && (
        <Tooltip content="Approve" placement="top">
          <button
            type="button"
            onClick={onApprove}
            disabled={disabled || approveDisabled}
            aria-label="Approve"
            className="p-1.5 rounded-md text-green-600 hover:bg-green-50 hover:text-green-700 disabled:text-label-tertiary disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
          >
            <CheckCircle className="w-4 h-4" />
          </button>
        </Tooltip>
      )}
      {showReject && (
        <Tooltip content="Reject" placement="top">
          <button
            type="button"
            onClick={onReject}
            disabled={disabled || rejectDisabled}
            aria-label="Reject"
            className="p-1.5 rounded-md text-orange-500 hover:bg-orange-50 hover:text-orange-600 disabled:text-label-tertiary disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
          >
            <XCircle className="w-4 h-4" />
          </button>
        </Tooltip>
      )}
      {showEdit && (
        <Tooltip content="Edit" placement="top">
          <button
            type="button"
            onClick={onEdit}
            disabled={disabled}
            aria-label="Edit"
            className="p-1.5 rounded-md text-label-secondary hover:bg-surface-secondary hover:text-label-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
        </Tooltip>
      )}
      {showDelete && (
        <Tooltip content="Delete" placement="top">
          <button
            type="button"
            onClick={onDelete}
            disabled={disabled}
            aria-label="Delete"
            className="p-1.5 rounded-md text-red-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </Tooltip>
      )}
    </div>
  )
}
