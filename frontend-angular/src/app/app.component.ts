import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="relative z-10 flex h-screen overflow-hidden">

      <!-- Sidebar -->
      <aside class="w-60 shrink-0 flex flex-col border-r border-white/5 bg-black/30 backdrop-blur-sm">
        <!-- Logo -->
        <div class="px-6 py-6 border-b border-white/5">
          <div class="flex items-center gap-2.5">
            <span class="text-2xl text-yellow-400">✦</span>
            <div>
              <p class="font-display text-white font-semibold text-sm leading-none">Book Generator</p>
              <p class="text-xs text-white/30 mt-0.5 font-mono">Admin Dashboard</p>
            </div>
          </div>
        </div>

        <!-- Nav -->
        <nav class="flex-1 px-3 py-4 space-y-1">
          <a routerLink="/dashboard" routerLinkActive="bg-yellow-400/10 text-yellow-300 border-yellow-400/30"
             class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/50
                    hover:text-white hover:bg-white/5 border border-transparent transition-all duration-150">
            <span>◈</span> Dashboard
          </a>
          <a routerLink="/books" routerLinkActive="bg-yellow-400/10 text-yellow-300 border-yellow-400/30"
             class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/50
                    hover:text-white hover:bg-white/5 border border-transparent transition-all duration-150">
            <span>◎</span> Books
          </a>
        </nav>

        <!-- Footer link -->
        <div class="px-6 py-4 border-t border-white/5">
          <a href="http://localhost:3000" target="_blank"
             class="text-xs text-white/30 hover:text-yellow-400 transition-colors font-mono">
            → Open Generator App
          </a>
        </div>
      </aside>

      <!-- Main -->
      <main class="flex-1 overflow-y-auto">
        <router-outlet />
      </main>
    </div>
  `
})
export class AppComponent {}
