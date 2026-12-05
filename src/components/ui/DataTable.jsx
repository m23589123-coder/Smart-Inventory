import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, SearchX } from 'lucide-react'
import EmptyState from './EmptyState'
import { useApp } from '../../state/context'

const compare = (a, b, lang) => {
  if (a === b) return 0
  if (a === null || a === undefined) return 1
  if (b === null || b === undefined) return -1
  return typeof a === 'number' ? a - b : String(a).localeCompare(String(b), lang)
}

/**
 * Sortable, paginated table. On narrow screens each row becomes a card, driven
 * by the same markup (see `data-label`).
 *
 * columns: { key, header, render(row), sortValue?(row), numeric?, primary? }
 * Pass `sort` + `onSortChange` to control sorting from outside.
 */
export default function DataTable({
  columns,
  rows,
  rowKey = (row) => row.id,
  onRowClick,
  rowClassName,
  sort: controlledSort,
  onSortChange,
  initialSort = null,
  pageSize = 10,
  resetKey = '',
  emptyTitle,
  emptyText,
  emptyAction,
  caption,
}) {
  const { t, lang, format, isRtl } = useApp()
  const [ownSort, setOwnSort] = useState(initialSort)
  const [pageState, setPageState] = useState({ key: resetKey, page: 1 })
  const sort = controlledSort !== undefined ? controlledSort : ownSort
  const setSort = onSortChange ?? setOwnSort

  const sortColumn = sort && columns.find((c) => c.key === sort.key)
  const sorted = sortColumn
    ? [...rows].sort((a, b) => {
        const result = compare(sortColumn.sortValue(a), sortColumn.sortValue(b), lang)
        return sort.direction === 'asc' ? result : -result
      })
    : rows

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize))
  // A new filter or search starts again from the first page.
  const page = pageState.key === resetKey ? Math.min(pageState.page, pages) : 1
  const goTo = (next) => setPageState({ key: resetKey, page: next })
  const visible = sorted.slice((page - 1) * pageSize, page * pageSize)

  const toggleSort = (key) => {
    setSort({ key, direction: sort?.key === key && sort.direction === 'asc' ? 'desc' : 'asc' })
    goTo(1)
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={emptyTitle ?? t('c.noResults')}
        text={emptyText ?? t('c.noResultsHint')}
        action={emptyAction}
      />
    )
  }

  const Prev = isRtl ? ChevronRight : ChevronLeft
  const Next = isRtl ? ChevronLeft : ChevronRight
  const sortable = columns.filter((c) => c.sortValue)

  return (
    <div className="data-table">
      {sortable.length > 0 && !onSortChange && (
        <div className="mobile-sort">
          <label>
            {t('c.sortBy')}
            <select value={sort?.key ?? ''} onChange={(e) => setSort({ key: e.target.value, direction: 'asc' })}>
              {!sort && <option value="">—</option>}
              {sortable.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.header}
                </option>
              ))}
            </select>
          </label>
          {sort && (
            <button type="button" className="icon-btn bordered" onClick={() => toggleSort(sort.key)}>
              {sort.direction === 'asc' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
              <span className="sr-only">{t(sort.direction === 'asc' ? 'c.ascending' : 'c.descending')}</span>
            </button>
          )}
        </div>
      )}

      <div className="table-scroll">
        <table>
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((column) => {
                const active = sort?.key === column.key
                const SortIcon = !active ? ChevronsUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className={column.numeric ? 'numeric' : undefined}
                    aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                  >
                    {column.sortValue ? (
                      <button type="button" onClick={() => toggleSort(column.key)} className={active ? 'is-sorted' : undefined}>
                        {column.header}
                        <SortIcon size={13} aria-hidden="true" />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr
                key={rowKey(row)}
                className={`${onRowClick ? 'is-clickable' : ''} ${rowClassName?.(row) ?? ''}`}
                onClick={
                  onRowClick
                    ? (e) => {
                        if (!e.target.closest('a, button')) onRowClick(row)
                      }
                    : undefined
                }
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    data-label={column.header}
                    className={`${column.numeric ? 'numeric' : ''} ${column.primary ? 'cell-primary' : ''} ${column.key === 'actions' ? 'cell-actions' : ''}`}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>
          {t('c.showing', {
            from: format.number((page - 1) * pageSize + 1),
            to: format.number(Math.min(page * pageSize, sorted.length)),
            total: format.number(sorted.length),
          })}
        </span>
        {pages > 1 && (
          <div className="pagination">
            <button type="button" className="icon-btn bordered" disabled={page === 1} onClick={() => goTo(page - 1)} aria-label={t('c.prev')}>
              <Prev size={16} />
            </button>
            <span>{t('c.page', { page: format.number(page), pages: format.number(pages) })}</span>
            <button type="button" className="icon-btn bordered" disabled={page === pages} onClick={() => goTo(page + 1)} aria-label={t('c.next')}>
              <Next size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
