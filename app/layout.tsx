import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className="bg-slate-100 text-slate-800 h-full overflow-hidden">
        <div className="w-[90%] mx-auto h-full py-6">
          <div className="bg-white shadow-xl rounded-2xl p-8 h-full flex flex-col overflow-hidden">
            {children}
          </div>
        </div>
      </body>
    </html>
  )
}
