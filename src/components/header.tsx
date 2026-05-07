import { Globe, Mail } from "lucide-react";

export default function Header() {
  return (
    <header className="border-b border-border bg-background sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-semibold text-foreground">
                Payment Gateway Demo
              </h1>
              <p className="text-xs text-muted-foreground">Divyansh Kanojia</p>
            </div>

            <div className="sm:hidden">
              <h1 className="text-lg font-semibold text-foreground">
                Payment Gateway Demo
              </h1>
              <p className="text-xs text-muted-foreground">Divyansh Kanojia</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-4">
              <a
                href="https://divyanshkanojia.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Portfolio
              </a>

              <a
                href="mailto:anshkanojia2@gmail.com"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                target="_blank"
              >
                anshkanojia2@gmail.com
              </a>
            </div>

            <div className="flex sm:hidden items-center gap-3">
              <a
                href="https://divyanshkanojia.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Globe className="w-5 h-5" />
              </a>

              <a
                href="mailto:anshkanojia2@gmail.com"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
