import mongoose from 'mongoose';
import User from '../models/User.js';
import Blog from '../models/Blog.js';

export const DEFAULT_BLOGS = [
  {
    slug: 'pm-surya-ghar-subsidy-guide-pune',
    title: 'PM Surya Ghar Muft Bijli Yojana: Complete Step-by-Step Guide for Pune & PCMC Homeowners',
    category: 'Government Schemes & Subsidies',
    date: 'February 2025',
    readTimeMinutes: 5,
    author: 'Aquasol Technical Team',
    coverImage: '/images/blogs/blog_pm_surya_ghar.jpg',
    featuredImage: '/images/blogs/blog_pm_surya_ghar.jpg',
    summary:
      'Everything Pune homeowners need to know about claiming up to ₹78,000 direct subsidy and getting 300 free electricity units per month under the Central Government solar scheme.',
    content: `The **PM Surya Ghar: Muft Bijli Yojana** is a landmark central government initiative launched to power 1 crore Indian households with clean, free rooftop solar energy. In Pune, PCMC, and across Maharashtra, thousands of homeowners are drastically slashing their monthly MSEDCL power bills down to zero while claiming direct cash subsidies into their Aadhaar-linked bank accounts.

### Central Government Direct Subsidy Breakdown:
* **1 kW System**: **₹30,000** direct subsidy (Ideal for 1-2 BHK flats, saving approx. 120-140 electricity units per month)
* **2 kW System**: **₹60,000** direct subsidy (Ideal for 2-3 BHK homes, saving approx. 240-280 units per month)
* **3 kW & Above**: **₹78,000** maximum direct subsidy cap (Covers entire household electrical consumption including ACs, refrigerators, and water pumps)
* **Group Housing Societies (GHS/RWA)**: **₹18,000 per kW** up to 500 kW for common area lighting, elevators, and water pumping

### 6-Step Turnkey Process in Pune:
1. **Rooftop Inspection & Feasibility**: Aquasol engineers conduct shadow analysis and measure your RCC slab or metal shed to recommend the ideal kW capacity.
2. **National Portal Registration**: We register your application on the national PM Surya Ghar portal using your MSEDCL Consumer Number.
3. **Technical Sanction by MSEDCL**: Mahavitaran approves load feasibility and allocates Aquasol as your authorized vendor.
4. **Precision Installation**: High-efficiency DCR-compliant Mono PERC / TopCon panels, galvanized mounting structures, and smart on-grid inverters are installed.
5. **Bi-Directional Net-Meter Synchronization**: MSEDCL inspectors inspect the plant, seal the net-meter, and synchronize the system with the grid.
6. **Direct Bank Account Credit**: The commissioning report is generated, and the ₹78,000 direct subsidy is credited to your bank account within 30 days!

### Collateral-Free Solar Loans at 7% Interest
Leading nationalised banks (SBI, Canara Bank, Bank of Maharashtra) provide collateral-free solar loans with subsidized interest rates. For most Pune homeowners, the monthly loan EMI is less than the electricity bill savings!`,
    tags: ['PM Surya Ghar', 'Solar Subsidy', 'Pune Solar', 'MSEDCL', 'Zero Bill'],
    isFeatured: true,
    isPublished: true,
    publishedAt: new Date('2025-02-15T10:00:00Z'),
  },
  {
    slug: 'solar-water-heater-servicing-descaling-tips',
    title: 'Why Regular Descaling & Servicing Is Essential for Your Solar Water Heater in Pune',
    category: 'Maintenance & Servicing',
    date: 'January 2025',
    readTimeMinutes: 4,
    author: 'Aquasol Service Engineering',
    coverImage: '/images/blogs/blog_solar_water_heater.jpg',
    featuredImage: '/images/blogs/blog_solar_water_heater.jpg',
    summary:
      'Hard water scale in Pune borewells can reduce solar heating efficiency by over 40%. Learn why professional descaling, seal replacements, and tank maintenance save money.',
    content: `Many residents across Baner, Hinjawadi, Wagholi, Hadapsar, and Kothrud notice that after 2-3 years of trouble-free operation, their solar water heater fails to produce boiling hot water. In most cases, the weather is not the problem—hard water scale deposition is the real culprit.

### What Happens Inside Evacuated Glass Tubes (ETC)?
Borewell and tanker water in Pune contain high levels of dissolved calcium and magnesium carbonates. Under intense solar heat, these minerals precipitate and form a chalky white crust inside glass tubes and collector headers. This crust acts as a thermal insulator, preventing solar radiation from transferring into the water.

### Essential Annual Maintenance Checklist:
* **Food-Grade Chemical Descaling**: Thoroughly cleans limescale deposits without damaging inner stainless steel or copper tanks.
* **Silicon Rubber Grommet & Seal Replacement**: Prevents slow leaks and thermal loss caused by weathered, cracked rubber seals.
* **Sacrificial Magnesium Anode Inspection**: Neutralizes electrochemical corrosion and protects the inner tank from pinhole leaks.
* **Auxiliary Electric Heating Element Testing**: Ensures seamless hot water supply during overcast monsoon days with automatic thermostat protection.

### When to Choose Specialized Argon Arc (TIG) Welding?
If your inner SS-304/316 tank develops pinhole leaks from mineral pitting, our certified technicians perform food-grade **Argon Arc (TIG) Welding** directly on-site, restoring your tank to full strength at a fraction of the replacement cost!`,
    tags: ['Solar Servicing', 'Water Heater Repair', 'Argon Welding', 'Descaling', 'Pune Maintenance'],
    isFeatured: false,
    isPublished: true,
    publishedAt: new Date('2025-01-20T10:00:00Z'),
  },
  {
    slug: 'solar-water-heater-vs-heat-pump-comparison',
    title: 'Solar Water Heater vs Heat Pump: Which Water Heating Solution Fits Your Villa or Society?',
    category: 'Product Guide',
    date: 'February 2025',
    readTimeMinutes: 6,
    author: 'Aquasol Renewable Systems Group',
    coverImage: '/images/blogs/blog_heat_pump.jpg',
    featuredImage: '/images/blogs/blog_heat_pump.jpg',
    summary:
      'An engineering comparison between Solar Water Heating (ETC/FPC) and Thermodynamic Heat Pumps for bungalows, apartments, hotels, and hospitals in Maharashtra.',
    content: `Selecting the right central hot water system is critical for energy savings, roof space optimization, and 24x7 hot water reliability. Here is an objective comparison between traditional Solar Water Heaters and modern Thermodynamic Air-Source Heat Pumps.

### Key Engineering Differences:
1. **Solar Water Heaters (ETC/FPC Systems)**:
   * **Energy Source**: Harnesses direct solar thermal radiation.
   * **Operating Cost**: **Zero electricity cost** during sunny daylight hours.
   * **Roof Space**: Requires substantial shadow-free south-facing rooftop area.
   * **Monsoon Performance**: Relies on backup electric heating element during heavy rains.

2. **Thermodynamic Air-Source Heat Pumps**:
   * **Energy Source**: Absorbs ambient heat from the surrounding air using eco-friendly refrigerant cycles.
   * **Electricity Savings**: Delivers **70% to 75% power savings** compared to conventional electric geysers (COP of 3.8 to 4.2).
   * **Roof Space**: Extremely compact footprint; can be installed on balconies, utility terraces, or basements.
   * **All-Weather Reliability**: Delivers 55°C to 60°C hot water 365 days a year, unaffected by heavy clouds or rain.

### Recommendation Summary:
* **Choose Solar Water Heating if**: You have open terrace space, receive uninterrupted sunlight, and want completely free hot water for 300+ days a year.
* **Choose Heat Pump if**: You have a luxury villa with high-flow rain showers, limited terrace area, or require guaranteed pressurized hot water around the clock without high electric bills.`,
    tags: ['Heat Pump', 'Solar Water Heater', 'Energy Efficiency', 'Villa Solutions', 'COP'],
    isFeatured: false,
    isPublished: true,
    publishedAt: new Date('2025-02-05T10:00:00Z'),
  },
  {
    slug: 'msedcl-solar-net-metering-pune-guide',
    title: 'How Solar Net-Metering Works with MSEDCL in Pune: Grid Export & Billing Explained',
    category: 'Technical & Regulations',
    date: 'January 2025',
    readTimeMinutes: 5,
    author: 'Aquasol Grid Compliance Team',
    coverImage: '/images/blogs/blog_net_metering.jpg',
    featuredImage: '/images/blogs/blog_net_metering.jpg',
    summary:
      'Understand how bi-directional smart net-meters work, how excess solar energy is banked with Mahavitaran, and how to achieve zero-rupee electricity bills in Pune.',
    content: `A grid-connected rooftop solar plant connects directly to the MSEDCL (Maharashtra State Electricity Distribution Co. Ltd.) distribution network through a smart **Bi-Directional Net-Meter**. Here is how it eliminates your electricity bills.

### How Net-Metering Works in Practice:
* **Daytime Self-Consumption**: Your solar panels generate electricity during the day. Your home appliances consume this solar electricity first.
* **Surplus Power Export**: Any extra power your appliances do not need is automatically exported to the MSEDCL grid. Your net meter records these export units.
* **Nighttime Power Draw**: At night, you draw power from the grid as normal, and the meter logs your import units.
* **Monthly Net Settlement**: MSEDCL calculates:
  $$\\text{Billed Units} = \\text{Imported Units} - \\text{Exported Units}$$
* If your exported units exceed your imports, the surplus units are banked and carried forward to offset future billing cycles!

### Turnkey Grid Compliance by Aquasol:
* Online feasibility submission and sanction on the Mahavitaran portal
* Supply of certified Class-1.0s bi-directional smart meters
* On-site testing, inspection coordination, and official grid synchronization clearance.`,
    tags: ['Net Metering', 'MSEDCL', 'Mahavitaran', 'Grid Connected', 'Solar Billing'],
    isFeatured: false,
    isPublished: true,
    publishedAt: new Date('2025-01-10T10:00:00Z'),
  },
  {
    slug: 'commercial-industrial-solar-roi-depreciation-pune',
    title: 'Commercial & Industrial Solar for Pune Factories: 40% Accelerated Depreciation & 3-Year ROI',
    category: 'Commercial Solar',
    date: 'December 2024',
    readTimeMinutes: 6,
    author: 'Aquasol Corporate Solutions',
    coverImage: '/images/blogs/blog_commercial_solar.jpg',
    featuredImage: '/images/blogs/blog_commercial_solar.jpg',
    summary:
      'Commercial electricity tariffs in Maharashtra exceed ₹12-14 per unit. Discover how industrial rooftop solar delivers rapid payback and massive tax benefits for MIDC factories.',
    content: `For manufacturing plants, cold storages, IT campuses, and commercial complexes in MIDC Chakan, Bhosari, Talegaon, and Ranjangaon, electricity represents a substantial operating expense.

### Why Industrial Solar Delivers 30%+ IRR:
1. **Commercial Tariff Arbitrage**: Grid electricity in Maharashtra costs ₹11 to ₹14 per unit for HT/LT commercial consumers. Solar levelized cost (LCOE) is under **₹2.20 per unit** over a 25-year plant life!
2. **40% Accelerated Tax Depreciation**: Under Section 32 of the Income Tax Act, businesses can claim up to 40% accelerated depreciation on solar capital expenditure in the first year alone.
3. **Rapid Payback in 3 to 3.5 Years**: Commercial rooftop solar installations typically recover the entire capital investment within 3 years, followed by 20+ years of virtually free clean power.
4. **Structural Non-Penetrative Mounting**: Installed on industrial metal sheds using non-penetrative aluminum clamps that preserve roof waterproofing.

### Schedule an Industrial Site Feasibility Audit
Aquasol provides turnkey engineering, procurement, and construction (EPC), including structural load audits, harmonic compliance testing, and SCADA-based remote cloud monitoring.`,
    tags: ['Commercial Solar', 'Industrial Solar', 'Accelerated Depreciation', 'MIDC Pune', 'ROI'],
    isFeatured: false,
    isPublished: true,
    publishedAt: new Date('2024-12-15T10:00:00Z'),
  },
];

let hasBootstrapped = false;

export const bootstrapDefaultData = async () => {
  if (hasBootstrapped || mongoose.connection.readyState !== 1) return;

  try {
    const adminUsername = (process.env.ADMIN_USERNAME || 'aquasol_admin').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'AquaSol@2026';

    const userCount = await User.countDocuments();
    if (userCount === 0) {
      await User.create({
        name: 'Aquasol Blog Admin',
        username: adminUsername,
        email: 'admin@aquasolenergy.in',
        password: adminPassword,
        role: 'admin',
        isActive: true,
      });
      console.log(`[Bootstrap] Default admin account created (username: ${adminUsername})`);
    } else {
      const existingAdminWithoutUsername = await User.findOne({ username: { $exists: false } });
      if (existingAdminWithoutUsername) {
        existingAdminWithoutUsername.username = adminUsername;
        await existingAdminWithoutUsername.save({ validateBeforeSave: false });
      }
    }

    const blogCount = await Blog.countDocuments();
    if (blogCount === 0) {
      await Blog.insertMany(DEFAULT_BLOGS);
      console.log(`[Bootstrap] Seeded ${DEFAULT_BLOGS.length} default blog articles.`);
    }

    hasBootstrapped = true;
  } catch (err) {
    console.warn('[Bootstrap Notice]:', err.message);
  }
};
