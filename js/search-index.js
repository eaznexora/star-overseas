/**
 * Star Overseas Education Consultants — Site-Wide Smart Search Catalog & Fuzzy Engine
 * Covers all 36 University pages, 8 Country hubs, Global destinations, Courses & Core pages.
 */
(function () {
    'use strict';

    const SEARCH_INDEX = [
        // ── 8 Dedicated Country Destination Hubs (countries/*.html) ──────────
        {
            id: 'dest-russia',
            title: 'Study MBBS in Russia',
            subtitle: 'Low-cost NMC & WHO approved federal medical universities',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'countries/russia.html',
            flag: 'https://flagcdn.com/w40/ru.png',
            keywords: 'russia russian rusia russa kazan orenburg ural south chelyabinsk yekaterinburg mbbs medical doctor english medium fees hostel'
        },
        {
            id: 'dest-uzbekistan',
            title: 'Study MBBS in Uzbekistan',
            subtitle: 'Tashkent, Samarkand, Bukhara & Andijan State medical institutes',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'countries/uzbekistan.html',
            flag: 'https://flagcdn.com/w40/uz.png',
            keywords: 'uzbekistan uzbek uzbekisthan tashkent samarkand bukhara bukara andijan mbbs medical doctor fees central asia'
        },
        {
            id: 'dest-kazakhstan',
            title: 'Study MBBS in Kazakhstan',
            subtitle: '5-year English-medium MBBS in Almaty, Astana & Shymkent',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'countries/kazakhstan.html',
            flag: 'https://flagcdn.com/w40/kz.png',
            keywords: 'kazakhstan kazak kazakstan kazakhastan almaty astana shymkent asfendiyarov al farabi mbbs medical central asia'
        },
        {
            id: 'dest-georgia',
            title: 'Study MBBS in Georgia',
            subtitle: 'European curriculum, high USMLE/NExT readiness in Tbilisi',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'countries/georgia.html',
            flag: 'https://flagcdn.com/w40/ge.png',
            keywords: 'georgia geogia gerogia tbilisi tblisi seu tsmu european mbbs medical doctor'
        },
        {
            id: 'dest-nepal',
            title: 'Study MBBS in Nepal',
            subtitle: 'Closest cultural & NMC clinical parity with Indian MBBS',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'countries/nepal.html',
            flag: 'https://flagcdn.com/w40/np.png',
            keywords: 'nepal nepali kathmandu katmandu dharan chitwan janakpur lumbini bpkihs kusms cmc kist mbbs medical'
        },
        {
            id: 'dest-bangladesh',
            title: 'Study MBBS in Bangladesh',
            subtitle: 'Top FMGE/NExT pass rates & familiar tropical clinical cases',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'countries/bangladesh.html',
            flag: 'https://flagcdn.com/w40/bd.png',
            keywords: 'bangladesh bangla dhaka enam ad din monno shahabuddin uttara sikder anwar khan mbbs medical saarc'
        },
        {
            id: 'dest-egypt',
            title: 'Study MBBS in Egypt',
            subtitle: 'Historic public universities in Cairo, Alexandria & Mansoura',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'countries/egypt.html',
            flag: 'https://flagcdn.com/w40/eg.png',
            keywords: 'egypt egpyt cairo cario ain shams alexandria mansoura nahda mbbs medical doctor clinical'
        },
        {
            id: 'dest-uae',
            title: 'Study in the UAE (Dubai)',
            subtitle: 'Global branch campuses, Business, Tech & Medical degrees in Dubai',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'countries/uae.html',
            flag: 'https://flagcdn.com/w40/ae.png',
            keywords: 'uae dubai dubaiy abudhabi sharjah emirates middlesex business mba tech computer science'
        },

        // ── Global Destination Hubs & Additional Featured Countries ────────
        {
            id: 'dest-uk',
            title: 'Study in United Kingdom (UK)',
            subtitle: '1-year Masters, Russell Group & 2-year Post-Study Work Visa',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'universities.html',
            flag: 'https://flagcdn.com/w40/gb.png',
            keywords: 'uk united kingdom london manchester birmingham masters mba data science engineering work visa'
        },
        {
            id: 'dest-germany',
            title: 'Study in Germany',
            subtitle: 'Low/zero tuition public universities for Engineering, STEM & IT',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'universities.html',
            flag: 'https://flagcdn.com/w40/de.png',
            keywords: 'germany german deutschland munich tum automotive mechanical cs it ms masters low fees'
        },
        {
            id: 'dest-australia',
            title: 'Study in Australia',
            subtitle: 'Group of Eight universities, Healthcare, Tech & PR pathways',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'universities.html',
            flag: 'https://flagcdn.com/w40/au.png',
            keywords: 'australia aussie melbourne sydney healthcare biotech cyber security pr visa'
        },
        {
            id: 'dest-ireland',
            title: 'Study in Ireland',
            subtitle: 'European tech, aviation & pharma career hub in Dublin',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'universities.html',
            flag: 'https://flagcdn.com/w40/ie.png',
            keywords: 'ireland dublin aviation tech pharma european english speaking'
        },
        {
            id: 'dest-kyrgyzstan',
            title: 'Study MBBS in Kyrgyzstan & Central Asia',
            subtitle: 'Explore accredited Central Asian medical options & Bishkek arrivals',
            category: 'Country',
            filterGroup: 'destinations',
            url: 'destinations.html',
            flag: 'https://flagcdn.com/w40/kg.png',
            keywords: 'kyrgyzstan bishkek manas central asia mbbs medical destinations'
        },

        // ── Courses & Core Guidance Pages ──────────────────────────────────
        {
            id: 'course-mbbs',
            title: 'MBBS & MD Medicine Abroad',
            subtitle: 'NMC & WHO recognized medical degrees across 8+ partner nations',
            category: 'Course',
            filterGroup: 'courses',
            url: 'courses.html',
            icon: 'fa-user-doctor',
            keywords: 'mbbs md medical doctor neet undergraduate medicine clinic clinical rotations'
        },
        {
            id: 'course-engineering',
            title: 'Engineering & Technology Programs',
            subtitle: 'Automotive, Mechanical, Civil & Electrical UG/PG degrees abroad',
            category: 'Course',
            filterGroup: 'courses',
            url: 'courses.html',
            icon: 'fa-gears',
            keywords: 'engineering btech mtech ms mechanical automotive civil germany uk uae'
        },
        {
            id: 'course-it',
            title: 'Computer Science, AI & Data Science',
            subtitle: 'High-demand software, cyber security & analytics programs',
            category: 'Course',
            filterGroup: 'courses',
            url: 'courses.html',
            icon: 'fa-laptop-code',
            keywords: 'computer science cs it information technology data science ai cybersecurity software'
        },
        {
            id: 'course-mba',
            title: 'MBA & Business Management',
            subtitle: 'Global executive management, finance & entrepreneurship tracks',
            category: 'Course',
            filterGroup: 'courses',
            url: 'courses.html',
            icon: 'fa-chart-line',
            keywords: 'mba business management finance bba uae dubai uk australia'
        },
        {
            id: 'course-aviation',
            title: 'Aviation & Commercial Pilot Training',
            subtitle: 'CPL, ATPL & aviation management pathway academies',
            category: 'Course',
            filterGroup: 'courses',
            url: 'courses.html',
            icon: 'fa-plane-departure',
            keywords: 'aviation pilot cpl atpl aerospace flying training management'
        },
        {
            id: 'core-universities',
            title: 'All Partner Universities Directory',
            subtitle: 'Compare tuition fees, country, intake & NMC status side-by-side',
            category: 'Guide',
            filterGroup: 'universities',
            url: 'universities.html',
            icon: 'fa-building-columns',
            keywords: 'universities colleges top university compare fees shortlist list'
        },
        {
            id: 'core-destinations',
            title: 'All Study Abroad Destinations',
            subtitle: 'Compare living costs, weather, visa rules & eligibility by country',
            category: 'Guide',
            filterGroup: 'destinations',
            url: 'destinations.html',
            icon: 'fa-earth-americas',
            keywords: 'destinations countries compare where to study abroad'
        },
        {
            id: 'core-studyabroad',
            title: 'Essential Study Abroad Guides & NEET/Visa Rules',
            subtitle: 'NMC gazette checklists, documentation, scholarships & timelines',
            category: 'Guide',
            filterGroup: 'courses',
            url: 'studyabroad.html',
            icon: 'fa-book-open',
            keywords: 'guide guides essential nmc who neet cutoff eligibility visa accommodation'
        },
        {
            id: 'core-enquiry',
            title: 'Book Free Admissions Counselling & Fee Estimate (Visa / Loan)',
            subtitle: '1-on-1 counselling, admissions, fee breakdown, visa filing & hostel care',
            category: 'Guide',
            filterGroup: 'courses',
            url: 'enquiry.html',
            icon: 'fa-headset',
            keywords: 'enquiry admission apply counselling consultation fees fee loan visa scholarship free'
        },
        {
            id: 'core-gallery',
            title: 'Campus Visits, Arrivals & Student Gallery',
            subtitle: 'Authentic photos and videos from airport welcomes & campuses',
            category: 'Guide',
            filterGroup: 'universities',
            url: 'gallery.html',
            icon: 'fa-images',
            keywords: 'gallery photos videos campus tour arrival hostel food student life'
        },
        {
            id: 'core-about',
            title: 'About Star Overseas & Director Shakeel Sir',
            subtitle: '30+ years experience guiding 10,000+ students from Mumbai',
            category: 'Guide',
            filterGroup: 'courses',
            url: 'about.html',
            icon: 'fa-award',
            keywords: 'about shakeel sir founder director star overseas mumbai trust experience'
        },
        {
            id: 'core-home',
            title: 'Star Overseas Home & Admissions Overview',
            subtitle: 'Mumbai MBBS & Global Higher Education Consultants',
            category: 'Guide',
            filterGroup: 'courses',
            url: 'index.html',
            icon: 'fa-house',
            keywords: 'home homepage main overview star overseas mumbai'
        },
        {
            id: 'core-contact',
            title: 'Contact Star Overseas Mumbai Corporate Office',
            subtitle: 'Call +91 98504 58236 or visit Kurla West / Bhiwandi office',
            category: 'Guide',
            filterGroup: 'courses',
            url: 'contact.html',
            icon: 'fa-location-dot',
            keywords: 'contact address phone email mumbai kurla office location helpline'
        },

        // ── All 36 Partner Universities (universities/*.html) ──────────────
        { id: 'uni-kfu', title: 'Kazan Federal University', subtitle: 'MBBS in Russia · Kazan, Tatarstan', category: 'University', filterGroup: 'universities', url: 'universities/kazan-federal-university.html', flag: 'https://flagcdn.com/w40/ru.png', keywords: 'kazan federal kfu russia mbbs md medical' },
        { id: 'uni-ksmu', title: 'Kazan State Medical University', subtitle: 'MBBS in Russia · Historic State Medical University', category: 'University', filterGroup: 'universities', url: 'universities/kazan-state-medical-university.html', flag: 'https://flagcdn.com/w40/ru.png', keywords: 'kazan state ksmu russia mbbs md medical' },
        { id: 'uni-orenburg', title: 'Orenburg State Medical University', subtitle: 'MBBS in Russia · Indian Hostels & High FMGE Pass Rate', category: 'University', filterGroup: 'universities', url: 'universities/orenburg-state-medical-university.html', flag: 'https://flagcdn.com/w40/ru.png', keywords: 'orenburg orsmu russia mbbs medical' },
        { id: 'uni-susu', title: 'South Ural State University', subtitle: 'Russia · Chelyabinsk Multi-Disciplinary & Medical Programs', category: 'University', filterGroup: 'universities', url: 'universities/south-ural-state-university.html', flag: 'https://flagcdn.com/w40/ru.png', keywords: 'south ural susu chelyabinsk russia engineering mbbs' },
        { id: 'uni-usmu', title: 'Ural State Medical University', subtitle: 'MBBS in Russia · Yekaterinburg Top Research Hub', category: 'University', filterGroup: 'universities', url: 'universities/ural-state-medical-university.html', flag: 'https://flagcdn.com/w40/ru.png', keywords: 'ural state usmu yekaterinburg russia mbbs medical' },

        { id: 'uni-tashkent', title: 'Tashkent State Medical University', subtitle: 'MBBS in Uzbekistan · Capital Premier Medical Institute', category: 'University', filterGroup: 'universities', url: 'universities/tashkent-state-medical-university.html', flag: 'https://flagcdn.com/w40/uz.png', keywords: 'tashkent tma tsmu uzbekistan mbbs medical' },
        { id: 'uni-samarkand', title: 'Samarkand State Medical University', subtitle: 'MBBS in Uzbekistan · High Clinical Exposure & Indian Mess', category: 'University', filterGroup: 'universities', url: 'universities/samarkand-state-medical-university.html', flag: 'https://flagcdn.com/w40/uz.png', keywords: 'samarkand sammu ssmu uzbekistan mbbs medical' },
        { id: 'uni-bukhara', title: 'Bukhara State Medical Institute', subtitle: 'MBBS in Uzbekistan · Modern Teaching Hospitals', category: 'University', filterGroup: 'universities', url: 'universities/bukhara-state-medical-institute.html', flag: 'https://flagcdn.com/w40/uz.png', keywords: 'bukhara bsmi uzbekistan mbbs medical shakeel' },
        { id: 'uni-andijan', title: 'Andijan State Medical Institute', subtitle: 'MBBS in Uzbekistan · Affordable Medical Degree', category: 'University', filterGroup: 'universities', url: 'universities/andijan-state-medical-institute.html', flag: 'https://flagcdn.com/w40/uz.png', keywords: 'andijan asmi uzbekistan mbbs medical' },

        { id: 'uni-kaznmu', title: 'Asfendiyarov Kazakh National Medical University', subtitle: 'MBBS in Kazakhstan · Almaty Top Ranked National University', category: 'University', filterGroup: 'universities', url: 'universities/kazakh-national-medical-university.html', flag: 'https://flagcdn.com/w40/kz.png', keywords: 'asfendiyarov kaznmu kazakh national almaty kazakhstan mbbs medical' },
        { id: 'uni-alfarabi', title: 'Al-Farabi Kazakh National University', subtitle: 'MBBS & Global Degrees in Kazakhstan · Almaty', category: 'University', filterGroup: 'universities', url: 'universities/al-farabi-kazakh-national-university.html', flag: 'https://flagcdn.com/w40/kz.png', keywords: 'al farabi alfarabi kaznu almaty kazakhstan mbbs medical' },
        { id: 'uni-astana', title: 'Astana Medical University', subtitle: 'MBBS in Kazakhstan · Capital City State University', category: 'University', filterGroup: 'universities', url: 'universities/astana-medical-university.html', flag: 'https://flagcdn.com/w40/kz.png', keywords: 'astana amu kazakhstan mbbs medical' },
        { id: 'uni-skma', title: 'South Kazakhstan Medical Academy', subtitle: 'MBBS in Kazakhstan · Shymkent Large Indian Cohort', category: 'University', filterGroup: 'universities', url: 'universities/south-kazakhstan-medical-academy.html', flag: 'https://flagcdn.com/w40/kz.png', keywords: 'south kazakhstan medical academy skma shymkent mbbs' },

        { id: 'uni-tsmu', title: 'Tbilisi State Medical University (TSMU)', subtitle: 'MBBS in Georgia · Leading European Medical University', category: 'University', filterGroup: 'universities', url: 'universities/tbilisi-state-medical-university.html', flag: 'https://flagcdn.com/w40/ge.png', keywords: 'tbilisi tsmu georgia mbbs md usmle european medical' },
        { id: 'uni-seu', title: 'SEU – Georgian National University', subtitle: 'MBBS in Georgia · Modern Tbilisi Campus & Simulation Labs', category: 'University', filterGroup: 'universities', url: 'universities/seu-georgian-national-university.html', flag: 'https://flagcdn.com/w40/ge.png', keywords: 'seu georgian national university tbilisi georgia mbbs medical' },

        { id: 'uni-bpkihs', title: 'B.P. Koirala Institute of Health Sciences (BPKIHS)', subtitle: 'MBBS in Nepal · Dharan Public Medical Institute', category: 'University', filterGroup: 'universities', url: 'universities/bp-koirala-institute-of-health-sciences.html', flag: 'https://flagcdn.com/w40/np.png', keywords: 'bp koirala bpkihs dharan nepal mbbs medical' },
        { id: 'uni-kusms', title: 'Kathmandu University School of Medical Sciences (KUSMS)', subtitle: 'MBBS in Nepal · Dhulikhel Premier Medical School', category: 'University', filterGroup: 'universities', url: 'universities/kathmandu-university-school-of-medical-sciences.html', flag: 'https://flagcdn.com/w40/np.png', keywords: 'kathmandu kusms dhulikhel nepal mbbs medical' },
        { id: 'uni-cmc', title: 'Chitwan Medical College (CMC)', subtitle: 'MBBS in Nepal · Bharatpur Teaching Hospital', category: 'University', filterGroup: 'universities', url: 'universities/chitwan-medical-college.html', flag: 'https://flagcdn.com/w40/np.png', keywords: 'chitwan cmc bharatpur nepal mbbs medical' },
        { id: 'uni-janaki', title: 'Janaki Medical College', subtitle: 'MBBS in Nepal · Janakpur Clinical Training', category: 'University', filterGroup: 'universities', url: 'universities/janaki-medical-college.html', flag: 'https://flagcdn.com/w40/np.png', keywords: 'janaki janakpur nepal mbbs medical' },
        { id: 'uni-kist', title: 'KIST Medical College', subtitle: 'MBBS in Nepal · Lalitpur Kathmandu Valley', category: 'University', filterGroup: 'universities', url: 'universities/kist-medical-college.html', flag: 'https://flagcdn.com/w40/np.png', keywords: 'kist lalitpur kathmandu nepal mbbs medical' },
        { id: 'uni-lumbini', title: 'Lumbini Medical College', subtitle: 'MBBS in Nepal · Palpa Affiliated Teaching Hospital', category: 'University', filterGroup: 'universities', url: 'universities/lumbini-medical-college.html', flag: 'https://flagcdn.com/w40/np.png', keywords: 'lumbini lmc palpa nepal mbbs medical' },

        { id: 'uni-cairo', title: 'Cairo University (Kasr Al Ainy)', subtitle: 'MBBS in Egypt · Historic Public Medical Faculty', category: 'University', filterGroup: 'universities', url: 'universities/cairo-university.html', flag: 'https://flagcdn.com/w40/eg.png', keywords: 'cairo kasr al ainy egypt mbbs medical' },
        { id: 'uni-ainshams', title: 'Ain Shams University (Faculty of Medicine)', subtitle: 'MBBS in Egypt · Cairo Leading Teaching Hospital', category: 'University', filterGroup: 'universities', url: 'universities/ain-shams-university.html', flag: 'https://flagcdn.com/w40/eg.png', keywords: 'ain shams cairo egypt mbbs medical' },
        { id: 'uni-alexandria', title: 'Alexandria University (Faculty of Medicine)', subtitle: 'MBBS in Egypt · Coastal Public Medical School', category: 'University', filterGroup: 'universities', url: 'universities/alexandria-university.html', flag: 'https://flagcdn.com/w40/eg.png', keywords: 'alexandria egypt mbbs medical' },
        { id: 'uni-mansoura', title: 'Mansoura University (Faculty of Medicine)', subtitle: 'MBBS in Egypt · Specialized Clinical Centers', category: 'University', filterGroup: 'universities', url: 'universities/mansoura-university.html', flag: 'https://flagcdn.com/w40/eg.png', keywords: 'mansoura manchester program egypt mbbs medical' },
        { id: 'uni-nahda', title: 'Nahda University in Beni Suef (NUB)', subtitle: 'MBBS in Egypt · Modern Private Campus', category: 'University', filterGroup: 'universities', url: 'universities/nahda-university.html', flag: 'https://flagcdn.com/w40/eg.png', keywords: 'nahda nub beni suef egypt mbbs medical' },

        { id: 'uni-dnmc', title: 'Dhaka National Medical College', subtitle: 'MBBS in Bangladesh · Old Dhaka High FMGE Track', category: 'University', filterGroup: 'universities', url: 'universities/dhaka-national-medical-college.html', flag: 'https://flagcdn.com/w40/bd.png', keywords: 'dhaka national dnmc bangladesh mbbs medical' },
        { id: 'uni-enam', title: 'Enam Medical College', subtitle: 'MBBS in Bangladesh · Savar 1000-Bed Hospital', category: 'University', filterGroup: 'universities', url: 'universities/enam-medical-college.html', flag: 'https://flagcdn.com/w40/bd.png', keywords: 'enam savar dhaka bangladesh mbbs medical' },
        { id: 'uni-akmmc', title: 'Anwar Khan Modern Medical College', subtitle: 'MBBS in Bangladesh · Dhanmondi Clinical Excellence', category: 'University', filterGroup: 'universities', url: 'universities/anwar-khan-modern-medical-college.html', flag: 'https://flagcdn.com/w40/bd.png', keywords: 'anwar khan akmmc dhanmondi dhaka bangladesh mbbs medical' },
        { id: 'uni-addin', title: "Ad-din Women's Medical College", subtitle: 'MBBS in Bangladesh · Dhaka Safe Women-Only Campus', category: 'University', filterGroup: 'universities', url: 'universities/ad-din-womens-medical-college.html', flag: 'https://flagcdn.com/w40/bd.png', keywords: 'ad din womens dhaka bangladesh girls mbbs medical' },
        { id: 'uni-addinsakina', title: "Ad-din Sakina Women's Medical College", subtitle: 'MBBS in Bangladesh · Jessore Women-Only College', category: 'University', filterGroup: 'universities', url: 'universities/ad-din-sakina-womens-medical-college.html', flag: 'https://flagcdn.com/w40/bd.png', keywords: 'ad din sakina womens jessore bangladesh girls mbbs medical' },
        { id: 'uni-monno', title: 'Monno Medical College', subtitle: 'MBBS in Bangladesh · Manikganj Teaching Hospital', category: 'University', filterGroup: 'universities', url: 'universities/monno-medical-college.html', flag: 'https://flagcdn.com/w40/bd.png', keywords: 'monno manikganj bangladesh mbbs medical' },
        { id: 'uni-shahabuddin', title: 'Shahabuddin Medical College', subtitle: 'MBBS in Bangladesh · Gulshan Dhaka', category: 'University', filterGroup: 'universities', url: 'universities/shahabuddin-medical-college.html', flag: 'https://flagcdn.com/w40/bd.png', keywords: 'shahabuddin gulshan dhaka bangladesh mbbs medical' },
        { id: 'uni-uttara', title: 'Uttara Adhunik Medical College', subtitle: 'MBBS in Bangladesh · Uttara Dhaka Clinical Hub', category: 'University', filterGroup: 'universities', url: 'universities/uttara-adhunik-medical-college.html', flag: 'https://flagcdn.com/w40/bd.png', keywords: 'uttara adhunik uamc dhaka bangladesh mbbs medical' },
        { id: 'uni-sikder', title: "Z. H. Sikder Women's Medical College", subtitle: 'MBBS in Bangladesh · Dhaka Women Medical Institute', category: 'University', filterGroup: 'universities', url: 'universities/zh-sikder-womens-medical-college.html', flag: 'https://flagcdn.com/w40/bd.png', keywords: 'zh sikder womens dhaka bangladesh girls mbbs medical' },

        { id: 'uni-mdx', title: 'Middlesex University Dubai', subtitle: 'UK Degree in UAE · Business, IT, Law & Psychology', category: 'University', filterGroup: 'universities', url: 'universities/middlesex-uni-dubai.html', flag: 'https://flagcdn.com/w40/ae.png', keywords: 'middlesex mdx dubai uae uk degree business mba engineering psychology computer science' }
    ];

    const QUERY_SYNONYMS = {
        rusia: 'russia',
        russa: 'russia',
        russian: 'russia',
        uzbek: 'uzbekistan',
        uzbekisthan: 'uzbekistan',
        bukara: 'bukhara',
        tashknt: 'tashkent',
        samarknd: 'samarkand',
        kazak: 'kazakhstan',
        kazakstan: 'kazakhstan',
        kazakhastan: 'kazakhstan',
        geogia: 'georgia',
        gerogia: 'georgia',
        tblisi: 'tbilisi',
        tibilisi: 'tbilisi',
        dubai: 'uae',
        emirates: 'uae',
        bangla: 'bangladesh',
        egpyt: 'egypt',
        cario: 'cairo',
        katmandu: 'kathmandu',
        doctor: 'mbbs',
        medicine: 'mbbs',
        medical: 'mbbs',
        neet: 'mbbs',
        fees: 'enquiry',
        fee: 'enquiry',
        cost: 'enquiry',
        admission: 'enquiry',
        admissions: 'enquiry',
        apply: 'enquiry',
        visa: 'enquiry',
        loan: 'enquiry',
        counselling: 'enquiry',
        counseling: 'enquiry',
        scholarship: 'studyabroad',
        pilot: 'aviation',
        software: 'computer',
        ai: 'computer',
        tech: 'computer'
    };

    const POPULAR_CHIPS = [
        { label: 'MBBS in Russia', query: 'Russia', url: 'countries/russia.html' },
        { label: 'Uzbekistan', query: 'Uzbekistan', url: 'countries/uzbekistan.html' },
        { label: 'Georgia', query: 'Georgia', url: 'countries/georgia.html' },
        { label: 'Kazakhstan', query: 'Kazakhstan', url: 'countries/kazakhstan.html' },
        { label: 'UAE', query: 'UAE', url: 'countries/uae.html' },
        { label: 'Top Universities', query: 'Universities', url: 'universities.html' }
    ];

    const RECOMMENDED_FALLBACK_IDS = [
        'dest-russia',
        'dest-uzbekistan',
        'dest-georgia',
        'dest-kazakhstan',
        'uni-kfu',
        'uni-mdx'
    ];

    function getBasePrefix() {
        const path = (window.location.pathname || '').replace(/\\/g, '/').toLowerCase();
        if (path.includes('/countries/') || path.includes('/universities/')) {
            return '../';
        }
        return '';
    }

    function resolveUrl(relUrl) {
        return getBasePrefix() + relUrl;
    }

    function normalizeText(str) {
        return String(str || '')
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function levenshtein(a, b) {
        if (a === b) return 0;
        if (!a.length) return b.length;
        if (!b.length) return a.length;
        const m = a.length;
        const n = b.length;
        if (Math.abs(m - n) > 2) return 3;
        const dp = Array.from({ length: n + 1 }, (_, i) => i);
        for (let i = 1; i <= m; i++) {
            let prev = dp[0];
            dp[0] = i;
            for (let j = 1; j <= n; j++) {
                const temp = dp[j];
                if (a[i - 1] === b[j - 1]) {
                    dp[j] = prev;
                } else {
                    dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
                }
                prev = temp;
            }
        }
        return dp[n];
    }

    function scoreItem(item, tokens, rawNorm) {
        const titleNorm = normalizeText(item.title);
        const subNorm = normalizeText(item.subtitle);
        const kwNorm = normalizeText(item.keywords);
        const allWords = `${titleNorm} ${subNorm} ${kwNorm}`.split(' ');

        let score = 0;
        let matchedTokens = 0;

        if (titleNorm.includes(rawNorm)) score += 90;
        if (titleNorm.startsWith(rawNorm)) score += 45;
        if (subNorm.includes(rawNorm)) score += 30;
        if (kwNorm.includes(rawNorm)) score += 20;

        for (const token of tokens) {
            const expanded = QUERY_SYNONYMS[token] || token;
            const variants = expanded === token ? [token] : [token, expanded];
            let tokenHit = 0;

            for (const v of variants) {
                if (titleNorm.includes(v)) {
                    tokenHit = Math.max(tokenHit, 45);
                } else if (subNorm.includes(v)) {
                    tokenHit = Math.max(tokenHit, 25);
                } else if (kwNorm.includes(v)) {
                    tokenHit = Math.max(tokenHit, 20);
                } else if (v.length >= 4) {
                    const maxEdits = v.length >= 6 ? 2 : 1;
                    for (const w of allWords) {
                        if (w.length >= 4 && levenshtein(v, w) <= maxEdits) {
                            tokenHit = Math.max(tokenHit, 16);
                            break;
                        }
                    }
                }
            }

            if (tokenHit > 0) {
                matchedTokens++;
                score += tokenHit;
            }
        }

        if (tokens.length > 1 && matchedTokens === tokens.length) {
            score += 40;
        }
        if (matchedTokens === 0 && score === 0) return 0;

        if (item.category === 'Country') score += 8;
        else if (item.category === 'Course') score += 5;

        return score;
    }

    function searchCatalog(rawQuery, filterGroup) {
        const norm = normalizeText(rawQuery);
        const activeGroup = filterGroup && filterGroup !== 'all' ? filterGroup : null;
        const pool = activeGroup
            ? SEARCH_INDEX.filter(item => item.filterGroup === activeGroup)
            : SEARCH_INDEX;

        if (!norm) {
            return {
                query: '',
                isFallback: false,
                results: pool.slice(0, 12).map(item => ({ ...item, resolvedUrl: resolveUrl(item.url) }))
            };
        }

        const tokens = norm.split(' ').filter(Boolean);
        const scored = [];

        for (const item of pool) {
            const s = scoreItem(item, tokens, norm);
            if (s > 0) {
                scored.push({
                    ...item,
                    score: s,
                    resolvedUrl: resolveUrl(item.url)
                });
            }
        }

        scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));

        if (scored.length === 0) {
            const recs = RECOMMENDED_FALLBACK_IDS
                .map(id => SEARCH_INDEX.find(i => i.id === id))
                .filter(Boolean)
                .map(item => ({ ...item, resolvedUrl: resolveUrl(item.url) }));

            return {
                query: String(rawQuery || '').trim(),
                isFallback: true,
                results: recs
            };
        }

        return {
            query: String(rawQuery || '').trim(),
            isFallback: false,
            results: scored
        };
    }

    window.STAR_SEARCH_CATALOG = SEARCH_INDEX;
    window.STAR_SEARCH_CHIPS = POPULAR_CHIPS;
    window.starResolveUrl = resolveUrl;
    window.starSmartSearch = searchCatalog;
})();
