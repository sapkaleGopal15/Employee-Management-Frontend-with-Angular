import {
  Component,
  inject,
  OnInit,
  HostListener,
  ViewChild,
  ElementRef,
  DestroyRef
} from '@angular/core';

import {
  Router,
  RouterOutlet,
  RouterLink,
  ActivatedRoute,
  NavigationEnd
} from '@angular/router';

import { filter } from 'rxjs';

import { takeUntilDestroyed } from
  '@angular/core/rxjs-interop';


import { Sidebar } from
  '../sidebar/sidebar';

import { Navbar } from
  '../navbar/navbar';

import { Footer } from
  '../footer/footer';

import { LogoutModal } from
  '../../shared/components/logout-modal/logout-modal';

import { AuthService } from
  '../../core/services/auth.service';


@Component({
  selector: 'app-admin-layout',

  imports: [
    RouterOutlet,
    RouterLink,
    Sidebar,
    Navbar,
    Footer,
    LogoutModal
  ],

  templateUrl: './admin-layout.html',

  styleUrl: './admin-layout.css'
})
export class AdminLayout implements OnInit {

  private readonly router =
    inject(Router);

  private readonly activatedRoute =
    inject(ActivatedRoute);

  private readonly authService =
    inject(AuthService);

  private readonly destroyRef =
    inject(DestroyRef);


  @ViewChild('logoutModalTrigger')
  private logoutModalTrigger!: ElementRef<HTMLButtonElement>;


  sidebarCollapsed = false;

  mobileSidebarOpen = false;

  isMobile = false;

  pageTitle = 'Dashboard';

  breadcrumb = 'Dashboard';


  ngOnInit(): void {

    this.checkScreenSize();

    this.restoreSidebarState();

    this.updatePageInformation();


    this.router.events.pipe(

      filter(
        event => event instanceof NavigationEnd
      ),

      takeUntilDestroyed(this.destroyRef)

    ).subscribe(() => {

      this.updatePageInformation();

      this.closeMobileSidebar();

    });

  }


  // Detect screen resize

  @HostListener('window:resize')
  onResize(): void {

    this.checkScreenSize();

  }


  // Close mobile sidebar with Escape key

  @HostListener('document:keydown.escape')
  onEscape(): void {

    this.closeMobileSidebar();

  }


  // Check device screen width

  private checkScreenSize(): void {

    this.isMobile = window.innerWidth < 992;


    if (!this.isMobile) {

      this.mobileSidebarOpen = false;

    }

  }


  // Toggle sidebar

  toggleSidebar(): void {

    if (this.isMobile) {

      this.mobileSidebarOpen =
        !this.mobileSidebarOpen;

    } else {

      this.sidebarCollapsed =
        !this.sidebarCollapsed;


      this.saveSidebarState();

    }

  }


  // Close mobile sidebar

  closeMobileSidebar(): void {

    this.mobileSidebarOpen = false;

  }


  // Save desktop sidebar preference

  private saveSidebarState(): void {

    try {

      localStorage.setItem(

        'ems_sidebar_collapsed',

        JSON.stringify(this.sidebarCollapsed)

      );

    } catch (error) {

      console.warn(
        'Unable to save sidebar state.',
        error
      );

    }

  }


  // Restore desktop sidebar preference

  private restoreSidebarState(): void {

    try {

      const savedState = localStorage.getItem(
        'ems_sidebar_collapsed'
      );


      this.sidebarCollapsed =
        savedState === 'true';

    } catch {

      this.sidebarCollapsed = false;

    }

  }


  // Get page information from active route

  private updatePageInformation(): void {

    let currentRoute = this.activatedRoute;


    while (currentRoute.firstChild) {

      currentRoute = currentRoute.firstChild;

    }


    this.pageTitle =

      currentRoute.snapshot.data['pageTitle']

      ?? 'Dashboard';


    this.breadcrumb =

      currentRoute.snapshot.data['breadcrumb']

      ?? this.pageTitle;

  }


  // Open logout modal

  openLogoutModal(): void {

    this.closeMobileSidebar();

    this.logoutModalTrigger.nativeElement.click();

  }


  // Logout after Bootstrap modal closes

  logout(): void {

    const modal = document.getElementById(
      'logoutModal'
    );


    if (modal?.classList.contains('show')) {

      modal.addEventListener(

        'hidden.bs.modal',

        () => this.authService.logout(),

        { once: true }

      );

    } else {

      this.authService.logout();

    }

  }

}