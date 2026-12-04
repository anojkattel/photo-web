{/* Footer */}
            <footer className={`flex flex-col justify-between gap-2 border-t py-6 text-[10px] sm:flex-row sm:items-center ${cardBorder} ${muted}`}>
              <p>© 2026 LensStudio. All rights reserved.</p>
              <div className="flex flex-wrap gap-4">
                <Link to="/faq" className="hover:text-amber-600">
                  Help center
                </Link>
                <Link to="/contact" className="hover:text-amber-600">
                  Contact
                </Link>
                <Link to="/admin/settings" className="hover:text-amber-600">
                  Settings
                </Link>
              </div>
            </footer>