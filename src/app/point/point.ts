import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { VisitorTracking } from '../visitor-tracking';
import { Router } from '@angular/router';
import { Whatsapp, whatsappLink } from '../whatsapp/whatsapp';
import { LeadStore } from '../lead-store';

type Facing = 'East' | 'West' | 'North';
type Interest = 'visit' | 'brochure' | 'plans';

interface Img { src: string; alt: string; label?: string; }
interface Plan { page: number; size: string; facing: Facing; highlights: string[]; }
interface Spec { title: string; items: [label: string, text: string][]; }

const IMG = 'pointe/';

/** Villa types, one per brochure page 14–25. */
const PLANS: Plan[] = [
  { page: 14, size: '3,975', facing: 'West', highlights: ['Home theatre', 'Second-floor lawn', 'Sit-out', 'Pooja room'] },
  { page: 15, size: '4,534', facing: 'East', highlights: ['Theatre', 'Two terraces', 'Pantry', 'Puja room'] },
  { page: 16, size: '4,712', facing: 'East', highlights: ['Theatre', 'Bar unit', '22′6″ terrace', 'Puja room'] },
  { page: 17, size: '5,000', facing: 'North', highlights: ['Gym', 'Home theatre', 'Bar / lounge', '42′6″ terrace'] },
  { page: 18, size: '5,165', facing: 'East', highlights: ['Theatre', 'Bar + pantry', 'Open terrace', 'Lounge'] },
  { page: 19, size: '5,365', facing: 'East', highlights: ['Theatre', 'Party deck', 'Lawn area', 'Courtyard'] },
  { page: 20, size: '5,377', facing: 'West', highlights: ['Theatre', 'Party area', '41′6″ terrace', 'Balcony'] },
  { page: 21, size: '5,395', facing: 'West', highlights: ['Theatre', 'Bar', 'Terrace', 'Three sit-outs'] },
  { page: 22, size: '5,670', facing: 'East', highlights: ['Theatre', 'Party area', '42′ terrace', 'Balcony'] },
  { page: 23, size: '5,685', facing: 'West', highlights: ['28′6″ theatre', 'Party area', '46′ terrace', 'Balcony'] },
  { page: 24, size: '6,900', facing: 'East', highlights: ['Gym', 'Home theatre / bar', 'Outdoor terrace', 'Master suite'] },
  { page: 25, size: '6,900', facing: 'West', highlights: ['Gym', 'Home theatre / bar', '31′6″ deck', 'Master suite'] },
];

@Component({
  selector: 'app-point',
  imports: [Whatsapp],
  styleUrl: './point.css',
  templateUrl: './point.html',
  host: {
    '(window:scroll)': 'onScroll()',
    '(click)': 'onAnchorClick($event)',
  },
})
export class Point {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private swapTimer?: ReturnType<typeof setTimeout>;

  protected readonly img = IMG;
  protected readonly phone = '+919030515871';
  protected readonly phoneHref = 'tel:+919030515871';
  protected readonly email = 'info@keyonprop.com';

  // nav
  protected readonly scrolled = signal(false);
  protected readonly menuOpen = signal(false);

  // at a glance (brochure p5)
  protected readonly facts = [
    { value: '4.1', label: 'Acres of parks' },
    { value: '109', label: 'Sq. yards of common park space per villa' },
    { value: '1.13', label: 'Utilized FAR (floor area ratio)' },
    { value: '4.9', label: 'Villas per acre' },
    { value: '15', label: 'Parks in total' },
    { value: '02', label: 'Large parks of half an acre each' },
    { value: '80%', label: 'Park-facing villas' },
    { value: 'Back Alley', label: 'For services & delivery' },
    { value: '01', label: 'Acre of dedicated amenity space' },
  ];

  // interiors (brochure p12–13)
  protected readonly interiors: Img[] = [
    { src: IMG + 'int-living-room.jpg', alt: 'Living room with a fluted timber wall', label: 'Living Room' },
    { src: IMG + 'int-lounge.jpg', alt: 'First-floor lounge overlooking a double-height void', label: 'Lounge' },
    { src: IMG + 'int-home-theatre.jpg', alt: 'Home theatre with red recliners', label: 'Home Theatre' },
    { src: IMG + 'int-master-bedroom.jpg', alt: 'Master bedroom with walk-in wardrobe', label: 'Master Bedroom' },
    { src: IMG + 'int-dining.jpg', alt: 'Dining room opening onto the garden', label: 'Dining' },
    { src: IMG + 'int-family-lounge.jpg', alt: 'Family lounge with garden view', label: 'Family Lounge' },
    { src: IMG + 'int-bathroom.jpg', alt: 'Marble bathroom with walk-in shower', label: 'Bathroom' },
    { src: IMG + 'int-walk-in-closet.jpg', alt: 'Glass-fronted walk-in closet', label: 'Walk-in Closet' },
  ];

  // floor plans
  protected readonly facings: ('All' | Facing)[] = ['All', 'East', 'West', 'North'];
  protected readonly facing = signal<'All' | Facing>('All');
  protected readonly plans = computed(() => {
    const f = this.facing();
    return f === 'All' ? PLANS : PLANS.filter((p) => p.facing === f);
  });
  protected readonly activePlan = signal<Plan>(PLANS[0]);
  protected readonly shownPlan = signal<Plan>(PLANS[0]);
  protected readonly swapping = signal(false);

  // amenities (brochure p7)
  protected readonly amenities: Img[] = [
    { src: IMG + 'amenity-pool.jpg', alt: 'Swimming pool with timber deck', label: 'Pool' },
    { src: IMG + 'amenity-green.jpg', alt: 'Clubhouse and its green lawns', label: 'Green Spaces' },
    { src: IMG + 'amenity-banquet.jpg', alt: 'Banquet hall', label: 'Banquet Hall' },
    { src: IMG + 'amenity-lounge.jpg', alt: 'Clubhouse lounge areas', label: 'Lounge Areas' },
  ];
  protected readonly otherAmenities = ['Amphitheatre', 'Kitchen', 'Pantry Island', 'Toilets', 'Pre-function', 'Cafe'];

  // landscape (brochure p8–9)
  protected readonly zones: Img[] = [
    { src: IMG + 'zone-active.jpg', alt: 'Landscaped garden with a fountain, stream and seating pods' },
    { src: IMG + 'zone-plaza.jpg', alt: 'Central plaza with play area and fountain' },
    { src: IMG + 'zone-park.jpg', alt: 'Pocket green between rows of villas' },
  ];
  protected readonly landscape: Img[] = [
    { src: IMG + 'landscape-canopy.jpg', alt: 'Canopy sculpture on the central promenade at night' },
    { src: IMG + 'landscape-pillars.jpg', alt: 'Illuminated pillar sculptures in a fountain' },
    { src: IMG + 'landscape-leaf.jpg', alt: 'Illuminated leaf sculpture in a fountain' },
  ];

  // master plan legend (brochure p26)
  protected readonly legend = [
    ['A', 'Entrance Area'], ['B', 'Club House'], ['C', 'Central Promenade'], ['D', 'Pocket Greens'],
    ['E', 'Service Alley'], ['F', 'Court Driveway'], ['G', 'Major Green-01'], ['H', 'Major Green-02'],
  ];
  protected readonly masterPlan: Img = { src: IMG + 'master-plan.jpg', alt: 'Master plan of The Pointe with 192 numbered villa plots, parks and clubhouse', label: 'Master Plan' };

  // location (brochure p4)
  protected readonly distances = [
    { name: 'Statue of Equality', km: '04', min: '08' },
    { name: 'JIMS Homoeopathic Medical College & Hospital', km: '06', min: '09' },
    { name: 'Institute of Management Technology', km: '07', min: '10' },
    { name: 'Nehru Outer Ring Road Exit', km: '10', min: '13' },
    { name: 'Rajiv Gandhi International Airport', km: '17', min: '21' },
    { name: 'Delhi Public School', km: '21', min: '27' },
    { name: 'Continental Hospital', km: '33', min: '36' },
    { name: 'TCS Adibatla', km: '35', min: '46' },
    { name: 'HITEC City', km: '37', min: '43' },
  ];
  protected readonly locationMap: Img = { src: IMG + 'location-map.jpg', alt: 'Map of Hyderabad showing The Pointe in Gollur near the Statue of Equality and the airport', label: 'Location' };

  // specifications (brochure p27)
  protected readonly specs: Spec[] = [
    { title: 'Structure & Finishes', items: [
      ['Foundation & structural frame', 'RCC framed structure to withstand wind and seismic load.'],
      ['Superstructure', 'Conventional masonry structure.'],
      ['Plastering', 'External: 20mm thick plastering. Internal: 12mm thick plastering.'],
      ['External painting', 'Textured and smooth finish combination with two coats of exterior emulsion paint and architectural features.'],
      ['Internal painting', 'Smooth putty-finished plaster with two coats of premium acrylic emulsion paint of the best brands.'],
      ['Staircase railing', 'Stainless steel handrail with glass railing.'],
    ] },
    { title: 'Flooring & Tiling', items: [
      ['Rooms', 'Double-charged vitrified tiles in all living, dining, kitchen and bedrooms except the master bedroom.'],
      ['Master bedroom', 'Laminated wooden flooring.'],
      ['Toilets', 'Anti-skid ceramic tile flooring; glazed ceramic tile dado up to false ceiling height.'],
      ['Living balconies', 'Vitrified tiles in all balconies.'],
      ['Staircase', 'Granite flooring.'],
      ['Outdoor deck', 'UPVC flooring for under-decking and WPC flooring for decks (additional scope & cost).'],
      ['Kitchen & utility dado', 'Glazed ceramic tiles up to 2′ above the kitchen platform; ceramic tiles up to 3′ in the utility (additional scope & cost).'],
    ] },
    { title: 'Doors & Windows', items: [
      ['Main door', 'Teak wood frame and shutter as per design.'],
      ['Internal doors', 'Engineered wood frames with veneer doors and good quality hardware.'],
      ['French doors', 'Powder-coated aluminium with tinted float glass panelled shutters and designer hardware of reputed brands.'],
      ['Windows', 'Powder-coated aluminium with tinted float glass and thermal sealant, with provision for a mosquito mesh track.'],
    ] },
    { title: 'Kitchen & Bathrooms', items: [
      ['Platform & sink', 'Granite platform with stainless steel sink (additional scope & cost).'],
      ['Water & exhausts', 'Treated water from the community water treatment plant; provision for RO system, exhaust fan and chimney.'],
      ['Utility / wet kitchen', 'Provision for dishwasher and washing machine in the utility area.'],
      ['Sanitary fittings', 'Vanity wash basin / counter-top in the master bedroom; wall-mounted EWC (Kohler or equivalent).'],
      ['Faucets', 'Single-lever wall mixer cum shower; chrome-plated faucets of reputed make (Kohler or equivalent). Provision for heat pumps in all bathrooms.'],
    ] },
    { title: 'Electrical & Services', items: [
      ['Main', 'MCBs for each distribution board, with a prepaid metering system.'],
      ['Power outlets', 'AC points in all bedrooms and the living room; kitchen points for chimney, fridge, microwave, mixer and washing machine; geyser points in all bathrooms.'],
      ['Air conditioning', 'Provision for a VRF air-conditioning system compatible with Daikin / Mitsubishi or equivalent.'],
      ['Lifts', 'Lift provision will be given.'],
      ['Power backup', '100% power backup for each villa from a centralised DG facility.'],
      ['Solar & gas', 'Provision for solar panels on the terrace / roof. Central gas bank at extra cost.'],
      ['Communication', 'TV, telephone and data points in the home theatre, living room and all bedrooms; an integrated app connects villas with main security.'],
    ] },
    { title: 'Water & Sustainability', items: [
      ['Water supply', 'Underground water supply to each villa through a centralised hydro-pneumatic system of reputed make.'],
      ['Sewage treatment', 'An STP of adequate capacity as per norms; treated water is reused for landscaping and flushing.'],
      ['Rainwater harvesting', 'Rainwater from terraces and open areas is led to harvesting pits to recharge the ground water.'],
    ] },
    { title: 'Community & Security', items: [
      ['Clubhouse & amenities', 'Gym, café / dining, amphitheatre, multipurpose activity space, banquet / multi-purpose hall with guest rooms, terrace tennis court and indoor shuttle courts. Swimming pool with changing rooms and open showers.'],
      ['Security', '24×7 manned security booth, with surveillance cameras at main security and along the central promenade.'],
      ['Street lighting', 'Street light system as per the design.'],
    ] },
  ];
  protected readonly notInScope = [
    'Pergolas at balcony and terrace levels (additional scope and cost)',
    'Porch for parking (additional scope and cost)',
    'Furniture, appliances, lighting elements, false ceiling and wall décor',
    'Home theatre and gymnasium equipment',
  ];

  // lightbox
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('lightbox');
  protected readonly lbItems = signal<Img[]>([]);
  protected readonly lbIndex = signal(0);
  protected readonly lbCurrent = computed(() => this.lbItems()[this.lbIndex()]);

  // form
  protected readonly interests: { key: Interest; label: string }[] = [
    { key: 'visit', label: 'Site visit' },
    { key: 'brochure', label: 'Brochure' },
    { key: 'plans', label: 'Floor plans' },
  ];
  protected readonly interest = signal<Interest>('visit');
  protected readonly phoneError = signal(false);
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nm');
  private readonly phoneInput = viewChild<ElementRef<HTMLInputElement>>('ph');
  private readonly emailInput = viewChild<ElementRef<HTMLInputElement>>('em');
  protected readonly sending = signal(false);
  protected readonly sendError = signal(false);
  private readonly leads = inject(LeadStore);
  private readonly router = inject(Router);
  protected readonly waHref = whatsappLink('The Pointe');

  constructor(private VisitorTrackerService:VisitorTracking) {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.onScroll();

      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            const el = e.target as HTMLElement;
            el.classList.add('in');
            el.querySelectorAll<HTMLElement>('[data-count]').forEach((c) => this.count(c));
            io.unobserve(el);
          }),
        { threshold: 0.12 },
      );
      this.host.nativeElement.querySelectorAll('.rv').forEach((el) => io.observe(el));

      destroyRef.onDestroy(() => {
        io.disconnect();
        clearTimeout(this.swapTimer);
      });
    });
  }

  protected planSrc(p: Plan): string {
    return `${IMG}plan-p${p.page}.jpg`;
  }

  protected planImg(p: Plan): Img {
    return { src: this.planSrc(p), alt: `${p.facing} facing ${p.size} sq.ft villa: ground, first and second floor plans`, label: `${p.facing} facing · ${p.size} sq.ft` };
  }

  protected setFacing(f: 'All' | Facing): void {
    this.facing.set(f);
    const list = this.plans();
    if (!list.includes(this.activePlan())) this.selectPlan(list[0]);
  }

  protected selectPlan(p: Plan): void {
    if (p === this.activePlan()) return;
    this.activePlan.set(p);
    this.swapping.set(true);
    clearTimeout(this.swapTimer);
    this.swapTimer = setTimeout(() => {
      this.shownPlan.set(p);
      this.swapping.set(false);
    }, 300);
  }

  protected openLightbox(items: Img[], index = 0): void {
    this.lbItems.set(items);
    this.lbIndex.set(index);
    this.dialog()?.nativeElement.showModal();
  }

  protected step(delta: number): void {
    const n = this.lbItems().length;
    this.lbIndex.set((this.lbIndex() + delta + n) % n);
  }

  protected onLightboxKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') this.step(1);
    if (event.key === 'ArrowLeft') this.step(-1);
  }

  /** Close when the backdrop (the dialog element itself) is clicked. */
  protected onLightboxClick(event: MouseEvent): void {
    const dialog = this.dialog()?.nativeElement;
    if (event.target === dialog) dialog.close();
  }

  protected onScroll(): void {
    this.scrolled.set(document.documentElement.scrollTop > 40);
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

  protected submit(event: Event): void {
    event.preventDefault();
    const name = this.nameInput()?.nativeElement;
    const phone = this.phoneInput()?.nativeElement;
    if (!name || !phone) return;
    if (!name.value.trim()) {
      name.focus();
      return;
    }
    if (!/^[0-9+ ]{10,15}$/.test(phone.value.trim())) {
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
        projectName: 'The Pointe',
        interest: this.interests.find((i) => i.key === this.interest())?.label ?? '',
      })
      .subscribe({
        next: () => {
          this.sending.set(false);
          // first name travels in navigation state, not the URL, so it stays out of logs and history
          this.router.navigate(['/thank-you'], {
            queryParams: { project: 'the-pointe' },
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
    this.VisitorTrackerService.logVisitor('https://terminus-group.keyonprop.com/the-pointe').subscribe({
      next: (res) => console.log('Visitor logged', res),
      error: (err) => console.error('Error logging visitor:', err)
    });
  }
  
}
