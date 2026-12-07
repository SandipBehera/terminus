import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { VisitorTracking } from '../visitor-tracking';
import { Router } from '@angular/router';
import { Whatsapp, whatsappLink } from '../whatsapp/whatsapp';
import { LeadStore } from '../lead-store';

type ResKey = '2' | '3' ;
type PinKey = 'orr' | 'kok' | 'gac' | 'air';

interface Residence {
  title: string;
  size: string;
  desc: string;
  specs: [label: string, value: string][];
  plan: string;
  planAlt: string;
}

const RESIDENCES: Record<ResKey, Residence> = {
  '2': {
    title: '2 BHK',
    size: '1,200 – 1,275 sq.ft',
    desc: 'Efficient, light-filled homes with generous living rooms and a balcony off the living space — ideal for young families and first-time owners.',
    specs: [['Bedrooms', '2 with attached baths'], ['Balcony', 'Living-facing'], ['Utility', 'Dedicated'], ['Orientation', 'Vastu-compliant']],
    plan: 'line/2bhk-plan.jpg',
    planAlt: '2 BHK floor plans: North-East facing and West facing units, 1,200 sq.ft',
  },
  '3': {
    title: '3 BHK',
    size: '1,350 – 1,650 sq.ft',
    desc: 'Spacious three-bedroom homes with a separate dining zone, wide balconies and room to grow — designed for cross-ventilation.',
    specs: [['Bedrooms', '3 with attached baths'], ['Balconies', '2'], ['Utility', 'Dedicated'], ['Orientation', 'Vastu-compliant']],
    plan: 'line/3bhk-plan.jpg',
    planAlt: '3 BHK floor plans: two unit layouts with living and dining, three bedrooms and balconies',
  }
};

const PINS: Record<PinKey, [number, number]> = { orr: [88, 292], kok: [230, 190], gac: [380, 160], air: [400, 440] };

@Component({
  selector: 'app-line',
  imports: [Whatsapp],
  styleUrl: './line.css',
  templateUrl: './line.html',
  host: {
    '(window:scroll)': 'onScroll()',
    '(click)': 'onAnchorClick($event)',
  },
})
export class Line {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private swapTimer?: ReturnType<typeof setTimeout>;

  // spine + nav
  protected readonly progress = signal(0);
  protected readonly scrolled = signal(false);
  protected readonly menuOpen = signal(false);

  // residences tabs
  protected readonly tabs: { key: ResKey; label: string }[] = [
    { key: '2', label: '2 BHK' },
    { key: '3', label: '3 BHK' },
  ];
  protected readonly activeTab = signal<ResKey>('2');
  protected readonly shownTab = signal<ResKey>('2');
  protected readonly swapping = signal(false);
  protected readonly residence = computed(() => RESIDENCES[this.shownTab()]);

  // map
  protected readonly pin = signal<PinKey>('orr');
  protected readonly route = computed(() => {
    const [x, y] = PINS[this.pin()];
    return `M160 270 Q${(160 + x) / 2} ${Math.min(270, y) - 60} ${x} ${y}`;
  });

  // form
  protected readonly phoneError = signal(false);
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nm');
  private readonly phoneInput = viewChild<ElementRef<HTMLInputElement>>('ph');
  private readonly emailInput = viewChild<ElementRef<HTMLInputElement>>('em');
  private readonly purposeSelect = viewChild<ElementRef<HTMLSelectElement>>('pur');
  protected readonly configs = ['2 BHK', '3 BHK'];
  protected readonly config = signal(this.configs[0]);
  protected readonly sending = signal(false);
  protected readonly sendError = signal(false);
  private readonly leads = inject(LeadStore);
  private readonly router = inject(Router);
  protected readonly waHref = whatsappLink('The Line');
  private readonly planDialog = viewChild<ElementRef<HTMLDialogElement>>('planDialog');

  constructor(private VisitorTrackerService:VisitorTracking) {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.onScroll();
      // warm the cache so switching tabs doesn't wait on the other plan image
      Object.values(RESIDENCES).forEach((r) => (new Image().src = r.plan));

      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            const el = e.target as HTMLElement;
            el.classList.add('in');
            el.querySelectorAll<HTMLElement>('[data-count]').forEach((c) => this.count(c));
            if (el.dataset['count']) this.count(el);
            io.unobserve(el);
          }),
        { threshold: 0.15 },
      );
      this.host.nativeElement.querySelectorAll('.rv').forEach((el) => io.observe(el));

      destroyRef.onDestroy(() => {
        io.disconnect();
        clearTimeout(this.swapTimer);
      });
    });
  }

  protected onScroll(): void {
    const h = document.documentElement;
    this.progress.set((h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100);
    this.scrolled.set(h.scrollTop > 40);
  }

  /** In-page "#id" links: scroll within this route instead of navigating to "/#id" (base href). */
  protected onAnchorClick(event: MouseEvent): void {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const target = this.host.nativeElement.querySelector(link.getAttribute('href')!);
    if (!target) return;
    event.preventDefault();
    this.menuOpen.set(false);
    target.scrollIntoView();
  }

  protected selectTab(key: ResKey): void {
    if (key === this.activeTab()) return;
    this.activeTab.set(key);
    this.swapping.set(true);
    clearTimeout(this.swapTimer);
    this.swapTimer = setTimeout(() => {
      this.shownTab.set(key);
      this.swapping.set(false);
    }, 380);
  }

  protected openPlan(): void {
    this.planDialog()?.nativeElement.showModal();
  }

  /** Close when the backdrop (the dialog element itself) is clicked, not the image. */
  protected closePlan(event: MouseEvent): void {
    const dialog = this.planDialog()?.nativeElement;
    if (event.target === dialog) dialog.close();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const name = this.nameInput()?.nativeElement;
    const phone = this.phoneInput()?.nativeElement;
    if (!name || !phone) return;
    if (!name.value.trim()) {
      name.focus();
      return;
    }
    if (!/^[0-9+ ]{10,14}$/.test(phone.value.trim())) {
      this.phoneError.set(true);
      phone.focus();
      return;
    }
    this.phoneError.set(false);
    if (this.sending()) return;
    this.sending.set(true);
    this.sendError.set(false);
    this.leads
      .formSubmit({
        name: name.value.trim(),
        phone: phone.value.trim(),
        email: this.emailInput()?.nativeElement.value.trim() ?? '',
        projectName: 'The Line',
        interest: this.config(),
        purpose: this.purposeSelect()?.nativeElement.value ?? '',
      })
      .subscribe({
        next: () => {
          this.sending.set(false);
          // first name travels in navigation state, not the URL, so it stays out of logs and history
          this.router.navigate(['/thank-you'], {
            queryParams: { project: 'the-line' },
            state: { name: name.value.trim().split(/\s+/)[0] },
          });
        },
        error: () => {
          this.sending.set(false);
          this.sendError.set(true);
        },
      });
  }

  private count(el: HTMLElement): void {
    const target = Number.parseFloat(el.dataset['count']!);
    const dec = Number(el.dataset['dec']) || 0;
    const start = performance.now();
    const dur = 1800;
    const step = (now: number) => {
      const k = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - k, 4);
      el.textContent = (target * eased).toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  ngOnInit(): void {
    this.VisitorTrackerService.logVisitor('https://terminus-group.keyonprop.com/the-line').subscribe({
      next: (res) => console.log('Visitor logged', res),
      error: (err) => console.error('Error logging visitor:', err)
    });
  }
}
