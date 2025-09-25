export function AppFooter() {
  return (
    <footer className="w-full app-footer">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="flex items-center justify-center space-x-6 text-sm text-muted-foreground">
            <span className="hover:text-foreground cursor-pointer transition-all duration-200">Pro</span>
            <span className="hover:text-foreground cursor-pointer transition-all duration-200">Enterprise</span>
            <span className="hover:text-foreground cursor-pointer transition-all duration-200">Store</span>
            <span className="hover:text-foreground cursor-pointer transition-all duration-200">Blog</span>
            <span className="hover:text-foreground cursor-pointer transition-all duration-200">Careers</span>
            <span className="hover:text-foreground cursor-pointer transition-all duration-200">English (English) ▼</span>
            <span className="hover:text-foreground cursor-pointer transition-all duration-200">?</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
