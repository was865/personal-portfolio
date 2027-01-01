"use client"

export default function PrintButton({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="h-11 whitespace-nowrap rounded-full bg-gray-900 px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9882a] dark:bg-white dark:text-gray-900"
    >
      {children}
    </button>
  )
}
