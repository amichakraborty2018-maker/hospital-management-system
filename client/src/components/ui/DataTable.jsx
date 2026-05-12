import React, { useState, useCallback, useEffect } from 'react'
import { SkeletonTable } from './Skeleton'

export const DataTable = ({
  columns,
  data,
  loading,
  onSearch,
  onPageChange,
  total,
  page = 1,
  limit = 10,
  searchPlaceholder = 'Search...',
  emptyMessage = 'No data found'
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [debounceTimer, setDebounceTimer] = useState(null)

  const totalPages = Math.ceil(total / limit)

  // Debounced search
  useEffect(() => {
    clearTimeout(debounceTimer)
    const timer = setTimeout(() => {
      if (onSearch) {
        onSearch(searchTerm)
      }
    }, 300)
    setDebounceTimer(timer)

    return () => clearTimeout(timer)
  }, [searchTerm, onSearch])

  const handlePrevious = () => {
    if (page > 1) {
      onPageChange(page - 1)
    }
  }

  const handleNext = () => {
    if (page < totalPages) {
      onPageChange(page + 1)
    }
  }

  const handlePageClick = (pageNum) => {
    onPageChange(pageNum)
  }

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = []
    const maxPages = 5
    let startPage = Math.max(1, page - Math.floor(maxPages / 2))
    let endPage = Math.min(totalPages, startPage + maxPages - 1)

    if (endPage - startPage + 1 < maxPages) {
      startPage = Math.max(1, endPage - maxPages + 1)
    }

    if (startPage > 1) {
      pages.push(1)
      if (startPage > 2) pages.push('...')
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i)
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) pages.push('...')
      pages.push(totalPages)
    }

    return pages
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Search Bar */}
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-900">Results</h2>
        <div className="relative w-64">
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <svg
            className="absolute right-3 top-2.5 w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        {loading ? (
          <SkeletonTable rows={5} />
        ) : data && data.length > 0 ? (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className="px-6 py-3 text-left text-sm font-semibold text-gray-900"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((row, idx) => (
                <tr
                  key={row._id || idx}
                  className="hover:bg-gray-50 transition"
                >
                  {columns.map((column) => (
                    <td
                      key={`${row._id || idx}-${column.key}`}
                      className="px-6 py-4 text-sm text-gray-700"
                    >
                      {column.render
                        ? column.render(row[column.key], row)
                        : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="w-full p-8 text-center">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-gray-500 text-lg">{emptyMessage}</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-600">
            Showing page <span className="font-semibold">{page}</span> of{' '}
            <span className="font-semibold">{totalPages}</span> (Total:{' '}
            <span className="font-semibold">{total}</span>)
          </p>

          <div className="flex gap-2">
            <button
              onClick={handlePrevious}
              disabled={page === 1 || loading}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              ← Previous
            </button>

            <div className="flex gap-1">
              {getPageNumbers().map((pageNum, idx) => (
                <button
                  key={idx}
                  onClick={() =>
                    typeof pageNum === 'number' && handlePageClick(pageNum)
                  }
                  disabled={pageNum === '...' || page === pageNum || loading}
                  className={`px-3 py-2 rounded-lg transition ${
                    pageNum === page
                      ? 'bg-primary-600 text-white'
                      : 'border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
            </div>

            <button
              onClick={handleNext}
              disabled={page === totalPages || loading}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable
