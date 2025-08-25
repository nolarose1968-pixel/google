/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useMemo, ReactNode, useEffect, useCallback } from 'react';
import { ChevronUp, ChevronDown, ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight, Loader } from 'lucide-react';
import { fetchFromApi } from '../services/adminApiService';

export interface ColumnDef<T> {
  key: keyof T;
  header: string;
  cell?: (item: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  apiEndpoint?: string; // For self-fetching data
  data?: T[]; // For client-side processing
  searchPlaceholder?: string;
  itemsPerPage?: number;
  initialQuery?: Record<string, string>; // For fixed query params
  refetchKey?: number; // To trigger refetch
}

interface PaginatedResponse<T> {
  rows: T[];
  total: number;
}

type SortDirection = 'asc' | 'desc';

const DataTable = <T extends object>({
  columns,
  apiEndpoint,
  data = [],
  searchPlaceholder = "Search...",
  itemsPerPage = 10,
  initialQuery,
  refetchKey = 0,
}: DataTableProps<T>) => {
  // State for self-fetching mode
  const [rows, setRows] = useState<T[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [loading, setLoading] = useState(false);

  // Shared state
  const [filter, setFilter] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof T; direction: SortDirection } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // --- Data Fetching Logic (for server-side operations) ---
  const fetchData = useCallback(async () => {
    if (!apiEndpoint) return;
    setLoading(true);

    const params = new URLSearchParams(initialQuery);
    if (filter) params.set('filter', filter);
    if (sortConfig) params.set('sort', `${String(sortConfig.key)}:${sortConfig.direction}`);
    params.set('page', String(currentPage));
    params.set('size', String(itemsPerPage));

    try {
        const response = (await fetchFromApi(apiEndpoint, params)) as PaginatedResponse<T>;
        setRows(response.rows);
        setTotalRows(response.total);
    } catch (error) {
        console.error("Failed to fetch table data:", error);
        setRows([]);
        setTotalRows(0);
    } finally {
        setLoading(false);
    }
  }, [apiEndpoint, filter, sortConfig, currentPage, itemsPerPage, initialQuery, refetchKey]);

  useEffect(() => {
    if (apiEndpoint) {
        fetchData();
    }
  }, [fetchData, apiEndpoint]);

  // --- Client-Side Data Processing Logic ---
  const clientSideData = useMemo(() => {
    if (apiEndpoint) return { paginated: [], totalPages: 0 }; // Not used in API mode

    const filtered = data.filter(item =>
        columns.some(col => String(item[col.key]).toLowerCase().includes(filter.toLowerCase()))
    );

    const sorted = [...filtered].sort((a, b) => {
        if (!sortConfig) return 0;
        const { key, direction } = sortConfig;
        if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
        if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
        return 0;
    });

    const start = (currentPage - 1) * itemsPerPage;
    return {
      paginated: sorted.slice(start, start + itemsPerPage),
      totalPages: Math.ceil(sorted.length / itemsPerPage),
    };
  }, [data, filter, sortConfig, currentPage, itemsPerPage, columns, apiEndpoint]);

  // --- Unified variables for rendering ---
  const isApiMode = !!apiEndpoint;
  const currentRows = isApiMode ? rows : clientSideData.paginated;
  const totalPages = isApiMode ? Math.ceil(totalRows / itemsPerPage) : clientSideData.totalPages;


  const handleSort = (key: keyof T) => {
    let direction: SortDirection = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  const Pagination = () => {
    if (totalPages <= 1) return null;
    return (
        <div className="flex items-center justify-between text-sm text-gray-400 mt-4">
            <span>
                Page {currentPage} of {totalPages} ({isApiMode ? totalRows : data.length} items)
            </span>
            <div className="flex items-center gap-1">
                <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="p-1.5 rounded-md hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"><ChevronsLeft size={16}/></button>
                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 rounded-md hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"><ChevronLeft size={16}/></button>
                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1.5 rounded-md hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"><ChevronRight size={16}/></button>
                <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="p-1.5 rounded-md hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"><ChevronsRight size={16}/></button>
            </div>
        </div>
    )
  }

  return (
    <div className="bg-[#1E1E1E] rounded-lg border border-white/5 p-4">
      <input
        type="text"
        placeholder={searchPlaceholder}
        value={filter}
        onChange={(e) => {
            setFilter(e.target.value);
            setCurrentPage(1);
        }}
        className="w-full max-w-xs p-2 mb-4 bg-[#2C2C2C] border border-white/10 rounded-md text-sm"
      />
      <div className="overflow-x-auto relative">
         {loading && (
            <div className="absolute inset-0 bg-black/50 z-10 flex items-center justify-center">
                <Loader className="animate-spin text-white"/>
            </div>
         )}
        <table className="w-full text-sm text-left">
          <thead className="bg-white/5 text-xs text-gray-300 uppercase">
            <tr>
              {columns.map(col => (
                <th key={String(col.key)} className="p-3 cursor-pointer select-none" onClick={() => handleSort(col.key)}>
                  <div className="flex items-center gap-1">
                    {col.header}
                    {sortConfig?.key === col.key ? (
                      sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                    ) : <div className="w-[14px] h-[14px]"></div>}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-gray-200">
            {currentRows.map((item, index) => (
              <tr key={index} className="border-b border-white/5 hover:bg-white/[.02]">
                {columns.map(col => (
                  <td key={String(col.key)} className="p-3">
                    {col.cell ? col.cell(item) : String(item[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
             {currentRows.length === 0 && !loading && (
                <tr>
                    <td colSpan={columns.length} className="text-center p-6 text-gray-500">
                        No results found.
                    </td>
                </tr>
             )}
          </tbody>
        </table>
      </div>
      <Pagination />
    </div>
  );
};

export default DataTable;
