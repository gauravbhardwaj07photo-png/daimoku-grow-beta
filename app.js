/**
 * Daimoku Grow - App State & Logic Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  try {
  
  // --- Constants & Database ---
  let GOAL_HOURS = 333;
  const REVIVAL_TARGET_SECONDS = 12000; // 3 hours 20 minutes (200 minutes)
  const DECAY_BUFFER_HOURS = 24; // 24 hours of healthy buffer before decay begins
  const DECAY_DURATION_HOURS = 72; // Takes 72 hours of neglect to go from 100% to 0% health
  
  // SGI Significant Anniversary Dates (recurring annually, months are 0-indexed)
  const SGI_SIGNIFICANT_DATES = [
    { month: 0, day: 2, title: "Daisaku Ikeda's Birthday (1928)", type: 'anniversary' },
    { month: 0, day: 26, title: "SGI Day (1975)", type: 'anniversary' },
    { month: 1, day: 11, title: "Josei Toda's Birthday (1900)", type: 'anniversary' },
    { month: 1, day: 16, title: "Nichiren Daishonin's Birthday (1222)", type: 'anniversary' },
    { month: 1, day: 27, title: "SGI-USA Women's Day (1990)", type: 'anniversary' },
    { month: 2, day: 5, title: "Men's Division Founded (1966)", type: 'anniversary' },
    { month: 2, day: 14, title: "SGI-USA Jr. High & High School Day (1993)", type: 'anniversary' },
    { month: 2, day: 16, title: "SGI Kosen-rufu Day (1958)", type: 'anniversary' },
    { month: 3, day: 2, title: "Josei Toda's Memorial (1958)", type: 'anniversary' },
    { month: 3, day: 24, title: "Soka Justice Day (1979)", type: 'anniversary' },
    { month: 3, day: 28, title: "Nichiren Buddhism Established (1253)", type: 'anniversary' },
    { month: 4, day: 3, title: "Soka Gakkai Day (May 3)", type: 'anniversary' },
    { month: 5, day: 6, title: "Tsunesaburo Makiguchi's Birthday (1871)", type: 'anniversary' },
    { month: 5, day: 10, title: "Women's Division Founded (1951)", type: 'anniversary' },
    { month: 5, day: 30, title: "Student Division Founded (1957)", type: 'anniversary' },
    { month: 6, day: 3, title: "SGI Day of Mentor and Disciple", type: 'anniversary' },
    { month: 6, day: 11, title: "Young Men's Division Founded (1951)", type: 'anniversary' },
    { month: 6, day: 16, title: "\"On Establishing the Correct Teaching for the Peace of the Land\" (1260)", type: 'anniversary' },
    { month: 6, day: 19, title: "Young Women's Division Founded (1951)", type: 'anniversary' },
    { month: 7, day: 24, title: "SGI-USA Men's Day / Daisaku Ikeda Joins Soka Gakkai (1947)", type: 'anniversary' },
    { month: 8, day: 5, title: "SGI-USA Youth Day (2003)", type: 'anniversary' },
    { month: 8, day: 12, title: "Tatsunokuchi Persecution (1271)", type: 'anniversary' },
    { month: 9, day: 2, title: "SGI World Peace Day (1960)", type: 'anniversary' },
    { month: 9, day: 5, title: "SGI-USA Day (1960)", type: 'anniversary' },
    { month: 9, day: 12, title: "Dai-Gohonzon Inscribed (1279)", type: 'anniversary' },
    { month: 9, day: 13, title: "Nichiren Daishonin's Memorial (1282)", type: 'anniversary' },
    { month: 10, day: 18, title: "Tsunesaburo Makiguchi's Memorial (1944) / Soka Gakkai Established (1930)", type: 'anniversary' },
    { month: 10, day: 28, title: "SGI Day of Spiritual Independence (1991)", type: 'anniversary' }
  ];

  // Specific 2026 Friday & Saturday SGI activities (Loaded from localStorage or defaults)
  const CALENDAR_ACTIVITIES_2026 = JSON.parse(localStorage.getItem('daimoku_calendar_activities')) || {
    "2026-01-02": { title: "Family Day", type: "meeting" },
    "2026-01-06": { title: "Coordinators Meeting (Online)", type: "meeting" },
    "2026-01-09": { title: "New Year Gosho and Zadankai", type: "meeting" },
    "2026-01-16": { title: "MD/WD Study Meeting", type: "meeting" },
    "2026-01-23": { title: "FD Meeting", type: "meeting" },
    "2026-01-30": { title: "Gosho Study", type: "meeting" },
    "2026-02-06": { title: "Coordinators Meeting", type: "meeting" },
    "2026-02-13": { title: "MD/WD Study Meeting", type: "meeting" },
    "2026-02-20": { title: "Family Day", type: "meeting" },
    "2026-02-27": { title: "Gosho Study", type: "meeting" },
    "2026-03-06": { title: "Coordinators Meeting", type: "meeting" },
    "2026-03-13": { title: "Gosho Study", type: "meeting" },
    "2026-03-20": { title: "MD/WD Study Meeting (Tentative)", type: "meeting" },
    "2026-03-27": { title: "Zadankai - Kosen-rufu Day (Mar 16)", type: "meeting" },
    "2026-04-03": { title: "Coordinators Meeting", type: "meeting" },
    "2026-04-10": { title: "FD Meeting", type: "meeting" },
    "2026-04-17": { title: "MD/WD/YD/SD Meeting", type: "meeting" },
    "2026-04-24": { title: "Gosho Study", type: "meeting" },
    "2026-05-01": { title: "Coordinators Meeting", type: "meeting" },
    "2026-05-08": { title: "Zadankai - Soka Gakkai Day (May 3)", type: "meeting" },
    "2026-05-15": { title: "MD/WD/YD/SD Meeting", type: "meeting" },
    "2026-05-22": { title: "Gosho Study", type: "meeting" },
    "2026-06-05": { title: "Coordinators Meeting", type: "meeting" },
    "2026-06-12": { title: "WD AGM", type: "meeting" },
    "2026-06-13": { title: "FD Meeting", type: "meeting" },
    "2026-06-19": { title: "Gosho Study", type: "meeting" },
    "2026-07-03": { title: "Zadankai", type: "meeting" },
    "2026-09-04": { title: "Coordinators Meeting", type: "meeting" },
    "2026-09-11": { title: "MD/WD/YD/SD Meeting", type: "meeting" },
    "2026-09-18": { title: "MD AGM", type: "meeting" },
    "2026-09-25": { title: "Gosho Study", type: "meeting" },
    "2026-10-02": { title: "Coordinators Meeting", type: "meeting" },
    "2026-10-09": { title: "Zadankai", type: "meeting" },
    "2026-10-16": { title: "MD/WD/YD/SD Meeting", type: "meeting" },
    "2026-10-23": { title: "Family Day", type: "meeting" },
    "2026-10-30": { title: "Gosho Study", type: "meeting" },
    "2026-11-06": { title: "Coordinators Meeting", type: "meeting" },
    "2026-11-13": { title: "MD/WD Study Meeting", type: "meeting" },
    "2026-11-14": { title: "FD Meeting", type: "meeting" },
    "2026-11-20": { title: "Zadankai - Founding Day (Nov 18)", type: "meeting" },
    "2026-11-27": { title: "Gosho Study", type: "meeting" },
    "2026-12-04": { title: "Coordinators Meeting", type: "meeting" },
    "2026-12-11": { title: "MD/WD/YD/SD Meeting", type: "meeting" },
    "2026-12-25": { title: "Gosho Study", type: "meeting" }
  };

  const SGI_HOLIDAYS_2026 = {};
  
  const QUOTES = [
    { text: "Even one daimoku can pervade the entire universe. Truly heartfelt and determined daimoku, therefore, has the power to move everything.", author: "Daisaku Ikeda Sensei" },
    { text: "In times of suffering, chant daimoku. In times of joy, chant daimoku. Chanting daimoku is itself happiness.", author: "Daisaku Ikeda Sensei" },
    { text: "Nam-myoho-renge-kyo is the fundamental power of the universe. Please chant resounding daimoku morning and evening with the vibrant rhythm of majestic horses galloping through the heavens.", author: "Daisaku Ikeda Sensei" },
    { text: "Daimoku chanted with the deep conviction that one's life is the entity of the Mystic Law cannot fail to resonate with the universe. You will definitely attain complete freedom.", author: "Daisaku Ikeda Sensei" },
    { text: "The important thing is to continue chanting daimoku, no matter what. Whether our prayers are answered right away or not, we must keep chanting, without harboring any doubts.", author: "Daisaku Ikeda Sensei" },
    { text: "When we take our problems to the Gohonzon and chant Nam-myoho-renge-kyo, courage wells forth and hope begins to shine in our hearts.", author: "Daisaku Ikeda Sensei" },
    { text: "Nichiren Buddhism is about starting from today, starting from this very moment, with a fresh determination. A person of chanting is never defeated.", author: "Daisaku Ikeda Sensei" },
    { text: "No prayer is unanswered. Sometimes the answer is immediate; sometimes it is a deeper transformation of our lives, building an indestructible fortress of happiness.", author: "Daisaku Ikeda Sensei" },
    { text: "To chant daimoku is to tap the sun of Buddhahood within our own hearts. It dispels all darkness in our life and fills us with boundless joy and courage.", author: "Daisaku Ikeda Sensei" },
    { text: "Through chanting Nam-myoho-renge-kyo, we can transform any poison into medicine. Any adversity becomes a source of growth and victory.", author: "Daisaku Ikeda Sensei" },
    { text: "Nichiren writes: 'Nam-myoho-renge-kyo is like the roar of a lion.' No illness, no obstacle, can stand in the way of a lion's roar.", author: "Daisaku Ikeda Sensei" },
    { text: "Chanting is the key that opens the treasury of the cosmos within our own lives. It is the dialogue between our soul and the universe.", author: "Daisaku Ikeda Sensei" },
    { text: "A person of chanting is never defeated. Even if you fall seven times, rise an eighth time with a powerful, resounding daimoku!", author: "Daisaku Ikeda Sensei" },
    { text: "Your prayers are the engine of your victory. Chant with specific targets and determinations, and take courageous action in your daily life.", author: "Daisaku Ikeda Sensei" },
    { text: "Consistency is the path to mastership. Chanting daily, even for a short time, builds an invincible fortress in your heart.", author: "Daisaku Ikeda Sensei" }
  ];

  // --- Achievements, Practice Ranks & Badges Logic (Defined early to prevent initialization errors) ---
  const ACHIEVEMENTS_LIST = [
    // --- STREAK ---
    { id: 'first_daimoku', title: "First Dew", desc: "Chant for the first time. Minimum 1 minute Daimoku recorded", icon: "fa-droplet", tier: "endeavor", check: (s) => s.sessions.some(x => x.durationSeconds >= 60) },
    { id: 'streak_3', title: "Sprout", desc: "Chant consecutively for 3 days. A quiet commitment begins to form like morning dew on a leaf.", icon: "fa-clover", tier: "endeavor", check: (s) => s.streak >= 3 },
    { id: 'streak_7', title: "Soka Resolve", desc: "Chant consecutively for 7 days. Your daily rhythm breaks through the soil of routine.", icon: "fa-seedling", tier: "endeavor", check: (s) => s.streak >= 7 },
    { id: 'streak_15', title: "Deepening Roots", desc: "Chant consecutively for 15 days. Standing steady and drawing silent strength from the earth.", icon: "fa-leaf", tier: "endeavor", check: (s) => s.streak >= 15 },
    { id: 'streak_30', title: "Steadfast Ichinen", desc: "Maintain consistency for 30 days. Establishing a powerful, single-minded determination in your daily life.", icon: "fa-fire", tier: "endeavor", check: (s) => s.streak >= 30 },
    { id: 'streak_90', title: "Lotus Pillar", desc: "Maintain consistency for 90 days. Weathering life's changes with an unshakeable, growing spirit.", icon: "fa-cloud-sun", tier: "endeavor", check: (s) => s.streak >= 90 },
    { id: 'streak_180', title: "Toda Medal", desc: "Chant consecutively for 180 days. Standing firm in faith, blooming pure above the mud of daily obstacles.", icon: "fa-monument", tier: "endeavor", check: (s) => s.streak >= 180 },
    { id: 'streak_365', title: "Shinichi's Vow", desc: "Chant daily for 365 days. Embodying the mentor-disciple spirit with an unbroken daily commitment to absolute victory.", icon: "fa-trophy", tier: "legendary", check: (s) => s.streak >= 365 },

    // --- FOCUS ---
    { id: 'session_15m', title: "Daimoku Fire", desc: "Log a continuous session of 15 minutes via timer or stopwatch. Cleansing the mind like a refreshing breeze.", icon: "fa-wind", tier: "endeavor", check: (s) => s.sessions.some(x => x.durationSeconds >= 900) },
    { id: 'session_30m', title: "Daimoku Thunder", desc: "Log a continuous session of 30 minutes. Your practice flows naturally, building steady momentum.", icon: "fa-water", tier: "endeavor", check: (s) => s.sessions.some(x => x.durationSeconds >= 1800) },
    { id: 'session_1h', title: "Daimoku Rain", desc: "Log a continuous session of 1 hour. Erecting a quiet monument of absolute concentration and peace.", icon: "fa-hourglass-half", tier: "endeavor", check: (s) => s.sessions.some(x => x.durationSeconds >= 3600) },
    { id: 'session_2h', title: "Treasure Tower", desc: "Log a continuous session of 2 hours. Sinking deep into the tranquil, bottomless depths of your own life.", icon: "fa-compass", tier: "endeavor", check: (s) => s.sessions.some(x => x.durationSeconds >= 7200) },
    { id: 'session_3h20m', title: "Lion's Roar", desc: "Log a continuous session of 3h 20m or more. A powerful, breakthrough chant that clears all obstacles.", icon: "icons/lion-head.png", tier: "rare", check: (s) => s.sessions.some(x => x.durationSeconds >= 12000) },

    // --- LIFETIME ---
    { id: 'total_1h', title: "First Leaf", desc: "Chant for the very first time. Planting the seed of Buddhahood and absolute happiness in your life.", icon: "fa-wand-magic-sparkles", tier: "endeavor", check: (s) => (s.totalSeconds / 3600) >= 1 },
    { id: 'total_10h', title: "Cherry Blossom", desc: "Reach 10 hours of total chanting. A young sapling rises, expressing hope and potential.", icon: "fa-bahai", tier: "endeavor", check: (s) => (s.totalSeconds / 3600) >= 10 },
    { id: 'total_30h', title: "Sun of Soka", desc: "Reach 30 hours of total chanting. Illumining your life and environment with the radiant light of Soka.", icon: "fa-sun", tier: "endeavor", check: (s) => (s.totalSeconds / 3600) >= 30 },
    { id: 'total_50h', title: "Bodhi Tree", desc: "Reach 50 hours of total chanting. Anchoring deep into the soil of daily discipline, unaffected by any storm.", icon: "fa-anchor", tier: "endeavor", check: (s) => (s.totalSeconds / 3600) >= 50 },
    { id: 'total_100h', title: "Mount Sumeru", desc: "Reach 100 hours of total chanting. Creating a shelter of peace and quiet encouragement for others.", icon: "fa-tree-city", tier: "endeavor", check: (s) => (s.totalSeconds / 3600) >= 100 },
    { id: 'total_150h', title: "Mount Fuji", desc: "Reach 150 hours of total chanting. Standing unshakeable and majestic, like Mount Fuji, against all adversity.", icon: "fa-mountain", tier: "endeavor", check: (s) => (s.totalSeconds / 3600) >= 150 },
    { id: 'total_200h', title: "Eagle Peak", desc: "Reach 200 hours of total chanting. Standing tall among giants in the global community of practitioners.", icon: "fa-tree", tier: "endeavor", check: (s) => (s.totalSeconds / 3600) >= 200 },
    { id: 'total_333h', title: "Shinichi's Triumph", desc: "Reach 333 hours of total chanting. Fully realizing the majestic tree milestone with President Ikeda's victorious spirit.", icon: "fa-crown", tier: "milestone", check: (s) => (s.totalSeconds / 3600) >= 333 },
    { id: 'daisado_medal', title: "Daisado Medal", desc: "Conferred when an active campaign in which you are contributing successfully reaches its target.", icon: "fa-medal", tier: "rare", check: (s) => {
      try {
        const dbContribs = MockFirebase.db.getCampaignContributions();
        const dbTargets = MockFirebase.db.getCampaignTargets();
        const dbCustomCampaigns = MockFirebase.db.getCustomCampaigns();
        const allCampaignIds = [...dbCustomCampaigns];
        const currentUser = MockFirebase.auth.getCurrentUser();
        if (!currentUser) return false;
        
        return allCampaignIds.some(cid => {
          const campaignContribs = dbContribs.filter(item => item.campaignId === cid);
          const globalSeconds = campaignContribs.reduce((sum, item) => sum + item.durationSeconds, 0);
          const globalHours = globalSeconds / 3600;
          const targetHours = dbTargets[cid] || 100;
          
          if (globalHours >= targetHours) {
            return campaignContribs.some(item => item.userEmail.toLowerCase() === currentUser.email.toLowerCase());
          }
          return false;
        });
      } catch (e) {
        console.error("Error in daisado_medal check:", e);
        return false;
      }
    } },

    // --- HABITS ---
    { id: 'early_bird', title: "Dawn Devotion", desc: "Chant before 8:00 AM. Welcoming the day with a clean mind and triumphant determination.", icon: "fa-mug-hot", tier: "endeavor", check: (s) => s.sessions.some(x => {
      const date = new Date(x.date);
      return !isNaN(date.getTime()) && date.getHours() < 8;
    }) },
    { id: 'night_owl', title: "Midnight Muse", desc: "Chant after 9:00 PM. Wrapping up the day in quiet reflection, sending peace to the world.", icon: "fa-cloud-moon", tier: "endeavor", check: (s) => s.sessions.some(x => {
      const date = new Date(x.date);
      return !isNaN(date.getTime()) && date.getHours() >= 21;
    }) },
    { id: 'diurnal_balance', title: "Buddha Day & Night", desc: "Chant in both morning (before 12 PM) and evening (after 6 PM) on the same day.", icon: "fa-circle-half-stroke", tier: "endeavor", check: (s) => {
      const days = {};
      s.sessions.forEach(x => {
        const d = new Date(x.date);
        if (!isNaN(d.getTime())) {
          const dateStr = d.toISOString().split('T')[0];
          if (!days[dateStr]) days[dateStr] = { morning: false, evening: false };
          if (d.getHours() < 12) days[dateStr].morning = true;
          if (d.getHours() >= 18) days[dateStr].evening = true;
        }
      });
      return Object.values(days).some(d => d.morning && d.evening);
    } },
    { id: 'weekend_warrior', title: "Weekend Sanctuary", desc: "Chant for at least 2 hours total over a single Saturday & Sunday.", icon: "fa-umbrella-beach", tier: "endeavor", check: (s) => {
      const weekendTotals = {};
      s.sessions.forEach(x => {
        const d = new Date(x.date);
        if (!isNaN(d.getTime())) {
          const day = d.getDay();
          if (day === 0 || day === 6) {
            const sat = new Date(d.getTime());
            sat.setDate(d.getDate() - (day === 0 ? 1 : 0));
            const satStr = sat.toISOString().split('T')[0];
            weekendTotals[satStr] = (weekendTotals[satStr] || 0) + x.durationSeconds;
          }
        }
      });
      return Object.values(weekendTotals).some(t => t >= 7200);
    } },

    // --- DETERMINATIONS ---
    { id: 'first_target', title: "Strong Ichinen", desc: "Create your first prayer target. Planting a deliberate vow in the garden of your life.", icon: "fa-bullseye", tier: "endeavor", check: (s) => s.targets.length >= 1 },
    { id: 'multi_target', title: "Many Vows, One Heart", desc: "Hold 3 active determinations at once - breadth of sincere prayer.", icon: "fa-heart", tier: "endeavor", check: (s) => s.targets.filter(x => !x.completed).length >= 3 },
    { id: 'target_completed', title: "Nanjo's Resolve", desc: "Complete your first prayer target. Watching a resolve bloom into a beautiful, solid reality.", icon: "fa-award", tier: "endeavor", check: (s) => s.targets.some(x => x.completed) },
    { id: 'victory_arch', title: "Kaneko Medal", desc: "Complete 3 prayer targets. A gorgeous medal of victory, representing gentle persistence and absolute proof.", icon: "fa-spa", tier: "milestone", check: (s) => s.targets.filter(x => x.completed).length >= 3 },

    // --- CAMPAIGN ---
    { id: 'soka_pioneer', title: "Shijo's Medal", desc: "Contribute to an SGI Campaign target. Embodying loyalty, courage, and global action for humanity's peace.", icon: "fa-users", tier: "endeavor", check: (s) => s.sessions.some(x => x.campaignId || (x.targetId && x.targetId.startsWith('campaign_'))) },
    { id: 'campaign_pillar', title: "Osaka Medal", desc: "Contribute to at least 3 distinct SGI campaigns over time - unwavering dedication to the collective vow.", icon: "fa-globe", tier: "legendary", check: (s) => {
      const ids = [...new Set(s.sessions.map(x => x.campaignId || (x.targetId && x.targetId.startsWith('campaign_') ? x.targetId.replace('campaign_', '') : null)).filter(Boolean))];
      return ids.length >= 3;
    } },

    // --- REVIVAL ---
    { id: 'self_healing', title: "Hossaku Kempon", desc: "Resume chanting after a break - love and attention always heals. Return after a 7-day gap.", icon: "fa-hand-holding-heart", tier: "endeavor", check: (s) => {
      if (s.sessions.length < 2) return false;
      const sorted = [...s.sessions].sort((a, b) => new Date(a.date) - new Date(b.date));
      for (let i = 1; i < sorted.length; i++) {
        const prev = new Date(sorted[i - 1].date);
        const curr = new Date(sorted[i].date);
        const gapMs = curr.getTime() - prev.getTime();
        const gapDays = gapMs / (1000 * 60 * 60 * 24);
        if (gapDays >= 7) return true;
      }
      return false;
    } },
    { id: 'phoenix_sprout', title: "Esho Funi", desc: "Successfully revive a withered plant back to life.", icon: "fa-fire-flame-curved", tier: "rare", check: (s) => {
      if (s.sessions.length < 4) return false;
      const sorted = [...s.sessions].sort((a, b) => new Date(a.date) - new Date(b.date));
      let gapCount = 0;
      for (let i = 1; i < sorted.length; i++) {
        const prev = new Date(sorted[i - 1].date);
        const curr = new Date(sorted[i].date);
        const gapMs = curr.getTime() - prev.getTime();
        const gapDays = gapMs / (1000 * 60 * 60 * 24);
        if (gapDays >= 7) gapCount++;
      }
      return gapCount >= 3;
    } }
  ];

  function getRankDetails(hours) {
    if (hours < 5) return { name: "Seeker", stars: 1 };
    if (hours < 20) return { name: "Believer", stars: 2 };
    if (hours < 100) return { name: "Practitioner", stars: 3 };
    if (hours < 300) return { name: "Bodhisattva", stars: 4 };
    return { name: "Buddhahood", stars: 5 };
  }

  function renderStars(container, count) {
    if (!container) return;
    container.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
      const star = document.createElement('i');
      if (i <= count) {
        star.className = 'fa-solid fa-star star-filled';
      } else {
        star.className = 'fa-regular fa-star star-empty';
      }
      container.appendChild(star);
    }
  }

  function setBadgeIcon(element, iconStr, isLarge = false) {
    if (!element) return;
    if (iconStr && iconStr.startsWith('emoji:')) {
      element.className = 'badge-emoji-icon';
      element.innerHTML = iconStr.substring(6);
      element.style.fontSize = isLarge ? '36px' : '22px';
      element.style.display = 'inline-block';
      element.style.lineHeight = '1';
      element.style.fontStyle = 'normal';
    } else if (iconStr && (iconStr.startsWith('image:') || iconStr.endsWith('.png') || iconStr.includes('/'))) {
      const src = iconStr.startsWith('image:') ? iconStr.substring(6) : iconStr;
      element.className = 'badge-image-icon';
      element.innerHTML = `<img src="${src}" style="width: ${isLarge ? '70px' : '38px'}; height: ${isLarge ? '70px' : '38px'}; object-fit: contain; border-radius: 50%; display: block;" />`;
      element.style.fontSize = '';
      element.style.display = 'block';
      element.style.lineHeight = '';
      element.style.fontStyle = '';
    } else {
      element.className = `fa-solid ${iconStr}`;
      element.innerHTML = '';
      element.style.fontSize = '';
      element.style.display = '';
      element.style.lineHeight = '';
      element.style.fontStyle = '';
    }
  }

  function renderAchievements() {
    const totalHours = (state.totalSeconds / 3600);
    const rank = getRankDetails(totalHours);
    
    // Update main dashboard stars
    const mainStarsContainer = document.getElementById('stars-progress-container');
    renderStars(mainStarsContainer, rank.stars);
    
    // Update main dashboard level text
    const starsLevelText = document.getElementById('stars-level-text');
    if (starsLevelText) {
      starsLevelText.textContent = `Level ${rank.stars}: ${rank.name}`;
    }
    
    // Update achievements view rank & stars
    const achRankName = document.getElementById('achievement-rank-name');
    const achStarsContainer = document.getElementById('achievement-stars-container');
    if (achRankName) achRankName.textContent = rank.name;
    renderStars(achStarsContainer, rank.stars);
    
    // Render Badges list
    const badgesContainer = document.getElementById('badges-list-container');
    if (!badgesContainer) return;
    
    badgesContainer.innerHTML = '';
    
    ACHIEVEMENTS_LIST.forEach(ach => {
      const isUnlocked = ach.check(state);
      const div = document.createElement('div');
      div.className = `badge-item ${isUnlocked ? 'unlocked' : 'locked'} ${ach.tier || 'endeavor'}`;
      div.style.cursor = 'pointer';
      
      const tierText = ach.tier || 'endeavor';
      div.innerHTML = `
        <div class="badge-icon-box">
          <i class="badge-icon-target"></i>
        </div>
        <div class="badge-info">
          <div class="badge-title-row">
            <span class="badge-title">${ach.title}</span>
            <span class="badge-tier-tag ${tierText}">${tierText}</span>
          </div>
          <span class="badge-desc">${ach.desc}</span>
        </div>
      `;
      
      setBadgeIcon(div.querySelector('.badge-icon-target'), ach.icon, false);
      
      div.addEventListener('click', () => {
        showBadgePreviewModal(ach, isUnlocked);
      });
      
      badgesContainer.appendChild(div);
    });
  }

  // --- App State ---
  let state = {
    totalSeconds: 0,
    health: 100,
    isDead: false,
    revivalSeconds: 0,
    lastChantedDate: new Date().toISOString(),
    sessions: [],
    streak: 0,
    targets: [], // [{ id, text, type, targetSeconds, accumulatedSeconds, completed }]
    treeDeterminations: [], // [{ text, lightCount }]
    karmaObstacles: [], // [{ id, obstacle, targetHours, accumulatedSeconds, completed, reflection }]
    activeAllianceId: null,
    lastNotifiedThreshold: 0, // Inactivity alerts: 0 (ok), 24, 72, 168 (7d), 360 (15d), 720 (30d)
    settings: {
      morningReminder: true,
      eveningReminder: true,
      potStyle: 'clay',
      treeTargetHours: 333,
      skyBackground: 'diurnal'
    },
    theme: 'theme-sage-light',
    dismissedAlerts: [], // Array of closed notification IDs
    revivalDates: [], // Dates of consecutive daimoku for revival while dead
    unlockedAchievements: [] // Array of persistently unlocked achievement IDs
  };

  let isCloudStateLoaded = false;
  let editingTargetId = null;
  const expandedTargetIds = new Set();

  // --- Timer Variables ---
  let timerInterval = null;
  let timerType = 'stopwatch'; // 'stopwatch' or 'countdown'
  let timerState = 'idle'; // 'idle', 'running', 'paused'
  let timerSecondsElapsed = 0;
  let countdownTargetSeconds = 1800; // Default 30 mins
  let timerStartTime = null;
  let timerAccumulatedPaused = 0; // ms accumulated before pause

  // --- Fireworks & Badge Celebration Variables (Moved to top to prevent startup TDZ errors) ---
  let celebrationQueue = [];
  let isCelebrationActive = false;
  let celebrationParticles = [];
  let celebrationRockets = [];
  let celebrationAnimationId = null;
  let celebrationCanvas = null;
  let celebrationCtx = null;
  let celebrationDurationTimeout = null;
  let isManualPreview = false;
  let editingCampaignId = null;

  // --- DOM Elements ---
  const views = document.querySelectorAll('.content-view');
  const navItems = document.querySelectorAll('.nav-item');
  const notificationBanner = document.getElementById('app-notification-banner');
  const notificationBannerText = document.getElementById('notification-banner-text');
  const notificationBannerClose = document.getElementById('notification-banner-close');
  
  // Dashboard elements
  const plantStageBadge = document.getElementById('plant-stage-badge');
  const plantMoodBadge = document.getElementById('plant-mood-badge');
  const plantHealthPercent = document.getElementById('plant-health-percent');
  const plantHealthFill = document.getElementById('plant-health-fill');
  const headerHealthValue = document.getElementById('header-health-value');
  const statTotalHours = document.getElementById('stat-total-hours');
  const progressPercentLabel = document.getElementById('progress-percent-label');
  const progressRemainingLabel = document.getElementById('progress-remaining-label');
  const journeyProgressFill = document.getElementById('journey-progress-fill');
  const journeyPercentValue = document.getElementById('journey-percent-value');
  
  // Revival elements
  const revivalProgressContainer = document.getElementById('revival-progress-container');
  const revivalTimeLabel = document.getElementById('revival-time-label');
  const revivalPercentLabel = document.getElementById('revival-percent-label');
  const revivalProgressFill = document.getElementById('revival-progress-fill');
  
  // Guidance & Share elements
  const guidanceText = document.getElementById('guidance-text');
  const guidanceAuthor = document.getElementById('guidance-author');
  const btnShareGuidance = document.getElementById('btn-share-guidance');
  const shareModal = document.getElementById('share-modal');
  const btnCloseShare = document.getElementById('btn-close-share');
  const shareCardCanvas = document.getElementById('share-card-canvas');
  const btnDownloadShare = document.getElementById('btn-download-share');

  // Campaign Share elements
  const campaignShareModal = document.getElementById('campaign-share-modal');
  const btnCloseCampaignShare = document.getElementById('btn-close-campaign-share');
  const campaignShareCardCanvas = document.getElementById('campaign-share-card-canvas');
  const btnDownloadCampaignShare = document.getElementById('btn-download-campaign-share');
  const btnWhatsappShareCampaign = document.getElementById('btn-whatsapp-share-campaign');
  let currentShareCampaignData = null;
  let currentShareMode = 'status'; // 'status', 'leaderboard'
  const campaignShareDataMap = {};


  // Timer elements
  const btnTimerStopwatch = document.getElementById('btn-timer-stopwatch');
  const btnTimerCountdown = document.getElementById('btn-timer-countdown');
  const countdownPresets = document.getElementById('countdown-presets');
  const presetButtons = document.querySelectorAll('.preset-btn');
  const presetCustomBtn = document.getElementById('preset-custom-btn');
  const customMinutesInputContainer = document.getElementById('custom-minutes-input-container');
  const customMinutesInput = document.getElementById('custom-minutes');
  const btnApplyCustomTime = document.getElementById('btn-apply-custom-time');
  const timerTimeDisplay = document.getElementById('timer-time-display');
  const timerStateLabel = document.getElementById('timer-state-label');
  const timerPersonalSelect = document.getElementById('timer-personal-select'); // legacy fallback
  const timerTargetPicker = document.getElementById('timer-target-picker');
  const timerTargetTrigger = document.getElementById('timer-target-trigger');
  const timerTargetDropdown = document.getElementById('timer-target-dropdown');
  let selectedTimerTargetIds = [];
  const timerCampaignSelect = document.getElementById('timer-campaign-select');
  const dashboardMiniTimer = document.getElementById('dashboard-mini-timer');
  const dashboardMiniTimerTime = document.getElementById('dashboard-mini-timer-time');
  
  // Timer Controls
  const btnTimerStart = document.getElementById('btn-timer-start');
  const btnTimerPause = document.getElementById('btn-timer-pause');
  const btnTimerStop = document.getElementById('btn-timer-stop');
  const btnTimerCancel = document.getElementById('btn-timer-cancel');
  
  // Manual Log
  const manualLogForm = document.getElementById('manual-log-form');
  const logHours = document.getElementById('log-hours');
  const logMinutes = document.getElementById('log-minutes');
  const logDateInput = document.getElementById('log-date');
  const manualPersonalSelect = document.getElementById('manual-personal-select'); // legacy fallback
  const manualTargetPicker = document.getElementById('manual-target-picker');
  const manualTargetTrigger = document.getElementById('manual-target-trigger');
  const manualTargetDropdown = document.getElementById('manual-target-dropdown');
  let selectedManualTargetIds = [];
  const manualCampaignSelect = document.getElementById('manual-campaign-select');

  // Targets view elements
  const addTargetForm = document.getElementById('add-target-form');
  const targetText = document.getElementById('target-text');
  const targetTypeSelect = document.getElementById('target-type-select');
  const targetHoursInputGroup = document.getElementById('target-hours-input-group');
  const targetHoursInput = document.getElementById('target-hours');
  const targetDeadlineInput = document.getElementById('target-deadline');
  const targetDeadlineInputGroup = document.getElementById('target-deadline-input-group');
  const activeTargetsList = document.getElementById('active-targets-list');
  const completedTargetsList = document.getElementById('completed-targets-list');
  const completedTargetsCount = document.getElementById('completed-targets-count');
  const btnToggleCompletedTargets = document.getElementById('btn-toggle-completed-targets');
  const completedTargetsCard = document.querySelector('.completed-targets-card');
  
  // Tree leaves modal elements
  const treeLeavesModal = document.getElementById('tree-leaves-modal');
  const btnCloseLeavesModal = document.getElementById('btn-close-leaves-modal');
  const addLeafForm = document.getElementById('add-leaf-form');
  const leafTextInput = document.getElementById('leaf-text-input');
  const leavesListContainer = document.getElementById('leaves-list-container');

  // Alchemist elements
  const addAlchemyForm = document.getElementById('add-alchemy-form');
  const alchemyObstacleInput = document.getElementById('alchemy-obstacle-input');
  const alchemyHoursInput = document.getElementById('alchemy-hours-input');
  const alchemyListContainer = document.getElementById('alchemy-list-container');

  // Estimator elements
  const estimatorTargetInput = document.getElementById('estimator-target');
  const estimatorSpeedInput = document.getElementById('estimator-speed');
  const estimatorDailyInput = document.getElementById('estimator-daily');
  const displayEstimatorTarget = document.getElementById('display-estimator-target');
  const displayEstimatorSpeed = document.getElementById('display-estimator-speed');
  const displayEstimatorDaily = document.getElementById('display-estimator-daily');
  const resultHours = document.getElementById('estimator-result-hours');
  const resultDays = document.getElementById('estimator-result-days');
  const summaryTargetCount = document.getElementById('summary-target-count');
  const summaryChantSpeed = document.getElementById('summary-chant-speed');
  const summaryDailyMinutes = document.getElementById('summary-daily-minutes');
  
  // History elements
  const btnClearHistory = document.getElementById('btn-clear-history');
  const logsListContainer = document.getElementById('logs-list-container');
  const analyticSessions = document.getElementById('analytic-sessions');
  const analyticStreak = document.getElementById('analytic-streak');
  const analyticAvgSession = document.getElementById('analytic-avg-session');
  
  // Settings elements
  const settingMorningReminder = document.getElementById('setting-morning-reminder');
  const settingEveningReminder = document.getElementById('setting-evening-reminder');
  const settingTreeTargetHours = document.getElementById('setting-tree-target-hours');
  const btnRequestNotifications = document.getElementById('btn-request-notifications');
  const btnTestGong = document.getElementById('btn-test-gong');
  const themeButtons = document.querySelectorAll('.theme-btn');



  // Pointwise determination buttons & text helper
  const btnAddNumberPoint = document.getElementById('btn-add-number-point');
  const btnAddBulletPoint = document.getElementById('btn-add-bullet-point');
  if (btnAddNumberPoint && targetText) {
    btnAddNumberPoint.addEventListener('click', () => {
      const val = targetText.value;
      const lines = val.split('\n').filter(l => l.trim().length > 0);
      const nextNum = lines.length + 1;
      const prefix = val.endsWith('\n') || val.length === 0 ? '' : '\n';
      targetText.value = val + prefix + `${nextNum}. `;
      targetText.focus();
    });
  }
  if (btnAddBulletPoint && targetText) {
    btnAddBulletPoint.addEventListener('click', () => {
      const val = targetText.value;
      const prefix = val.endsWith('\n') || val.length === 0 ? '' : '\n';
      targetText.value = val + prefix + '• ';
      targetText.focus();
    });
  }

  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // --- Web Audio API Gong Synthesizer ---
  function playGong() {
    const audio = document.getElementById('gong-audio');
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(e => console.warn('Audio playback failed', e));
    }
  }

  const btnManualGong = document.getElementById('btn-manual-gong');
  if (btnManualGong) {
    btnManualGong.addEventListener('click', playGong);
  }

  function saveActiveTimer() {
    if (timerState === 'idle') {
      localStorage.removeItem('daimoku_active_timer');
      return;
    }
    const activeIds = getSelectedTimerTargetIds();
    const timerData = {
      state: timerState,
      type: timerType,
      startTime: timerStartTime,
      accumulated: timerAccumulatedPaused,
      target: countdownTargetSeconds,
      personalTargetIds: activeIds,
      personalTargetId: activeIds[0] || null,
      lastActiveTime: Date.now()
    };
    localStorage.setItem('daimoku_active_timer', JSON.stringify(timerData));
  }

  function loadActiveTimer() {
    const saved = localStorage.getItem('daimoku_active_timer');
    if (saved) {
      try {
        const t = JSON.parse(saved);
        if (t.state === 'running' || t.state === 'paused') {
          const now = Date.now();
          const lastActive = t.lastActiveTime || now;
          const elapsedMs = (t.state === 'running' ? lastActive : t.startTime) - t.startTime + t.accumulated;
          const elapsedSecs = Math.floor(elapsedMs / 1000);
          
          if (elapsedSecs >= 5) {
            // Restore target selections so the auto-saved session is credited correctly
            const restoredIds = Array.isArray(t.personalTargetIds)
              ? t.personalTargetIds
              : (t.personalTargetId ? [t.personalTargetId] : []);
            setSelectedTimerTargetIds(restoredIds);
            saveChantSession(elapsedSecs, t.type);
            setSelectedTimerTargetIds([]); // Reset selection
            
            const mins = Math.floor(elapsedSecs / 60);
            const secs = elapsedSecs % 60;
            const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
            alert(`Your previous chanting session was closed or interrupted. We have automatically saved your progress of ${timeStr}! 🙏`);
          }
        }
        localStorage.removeItem('daimoku_active_timer');
        resetTimerControls();
      } catch(e) {
        console.error("Error reloading active timer:", e);
      }
    }
  }

  function migrateLocalToCloud(user) {
    const localStateStr = localStorage.getItem('daimoku_grow_state');
    let userState = null;
    
    if (localStateStr) {
      try {
        userState = JSON.parse(localStateStr);
      } catch (e) {}
    }
    
    if (!userState) {
      userState = {
        totalSeconds: 0,
        health: 100,
        isDead: false,
        revivalSeconds: 0,
        lastChantedDate: new Date().toISOString(),
        sessions: [],
        streak: 0,
        targets: [],
        treeDeterminations: [],
        karmaObstacles: [],
        activeAllianceId: null,
        journal: [],
        manualVictories: [],
        lastNotifiedThreshold: 0,
        settings: {
          morningReminder: true,
          eveningReminder: true,
          potStyle: 'clay',
          treeTargetHours: 333,
          skyBackground: 'diurnal'
        },
        theme: 'theme-sage-light',
        dismissedAlerts: []
      };
    }
    
    // Upload sessions to campaign contributions if they are associated with campaigns
    const contributions = MockFirebase.db.getCampaignContributions();
    let addedAny = false;
    
    userState.sessions.forEach(session => {
      if (session.targetId && session.targetId.startsWith('campaign_')) {
        const campaignId = session.targetId.replace('campaign_', '');
        
        // Check if this contribution is already in the database
        const alreadyExists = contributions.some(c => 
          c.userEmail === user.email && 
          c.date === session.date && 
          c.durationSeconds === session.durationSeconds
        );
        if (!alreadyExists) {
          contributions.push({
            id: session.id || (Date.now().toString() + '_' + Math.random().toString(36).substr(2, 5)),
            userEmail: user.email,
            username: user.username,
            block: user.block,
            campaignId: campaignId,
            durationSeconds: session.durationSeconds,
            date: session.date
          });
          addedAny = true;
        }
      }
    });
    
    if (addedAny) {
      MockFirebase.db.saveCampaignContributions(contributions);
    }
    
    MockFirebase.db.saveUserState(user.email, userState);
    return userState;
  }

  function loadUserStateForLoggedInUser(user) {
    isCloudStateLoaded = false;
    const normalizedEmail = user.email.toLowerCase().trim();
    const localCachedState = localStorage.getItem(`daimoku_db_state_${normalizedEmail}`);
    
    // 1. Load local cache synchronously first (restores any existing data instantly)
    if (localCachedState) {
      try {
        state = JSON.parse(localCachedState);
        applyLoadedStateSafeguards();
      } catch (e) {
        console.warn("Error parsing local cached state:", e);
      }
    } else {
      // Fallback to guest state if no user state exists yet
      const guestState = localStorage.getItem('daimoku_grow_state');
      if (guestState) {
        try {
          state = JSON.parse(guestState);
          applyLoadedStateSafeguards();
        } catch (e) {}
      }
    }
    
    // Apply header & visual updates instantly from local cache
    applyLoggedInUserVisuals(user);
    applyTimeDecay();
    updateUI();
    
    // 2. Fetch from cloud asynchronously to revalidate and sync
    MockFirebase.db.getUserState(user.email).then(cloudState => {
      if (cloudState) {
        let merged = false;
        
        if (!cloudState.sessions) cloudState.sessions = [];
        if (!cloudState.targets) cloudState.targets = [];
        if (!cloudState.unlockedAchievements) cloudState.unlockedAchievements = [];
        if (!cloudState.journal) cloudState.journal = [];
        if (!cloudState.manualVictories) cloudState.manualVictories = [];

        // Reconcile locally saved sessions (e.g. exit auto-saves)
        if (state && state.sessions) {
          state.sessions.forEach(localSess => {
            const existsInCloud = cloudState.sessions.some(cloudSess => 
              cloudSess.id === localSess.id || 
              (cloudSess.date === localSess.date && cloudSess.durationSeconds === localSess.durationSeconds)
            );
            if (!existsInCloud) {
              cloudState.sessions.push(localSess);
              merged = true;
              console.log("Merge: Uploading local offline session to cloud:", localSess);
              
              // Upload campaign contribution if applicable
              if (localSess.targetId && localSess.targetId.startsWith('campaign_')) {
                const campaignId = localSess.targetId.replace('campaign_', '');
                const contributions = MockFirebase.db.getCampaignContributions();
                const contribExists = contributions.some(c => 
                  c.userEmail === user.email && 
                  c.date === localSess.date && 
                  c.durationSeconds === localSess.durationSeconds
                );
                if (!contribExists) {
                  contributions.push({
                    id: localSess.id || (Date.now().toString() + '_' + Math.random().toString(36).substr(2, 5)),
                    userEmail: user.email,
                    username: user.username,
                    block: user.block,
                    campaignId: campaignId,
                    durationSeconds: localSess.durationSeconds,
                    date: localSess.date
                  });
                  MockFirebase.db.saveCampaignContributions(contributions);
                }
              }
            }
          });
          
          // Re-sort sessions descending by date
          cloudState.sessions.sort((a, b) => new Date(b.date) - new Date(a.date));
        }

        // Reconcile locally saved determinations/targets
        if (state && state.targets) {
          state.targets.forEach(localTarget => {
            const cloudTargetIdx = cloudState.targets.findIndex(cloudT => cloudT.id === localTarget.id);
            if (cloudTargetIdx === -1) {
              cloudState.targets.push(localTarget);
              merged = true;
            } else {
              const cloudT = cloudState.targets[cloudTargetIdx];
              if (localTarget.completed && !cloudT.completed) {
                cloudState.targets[cloudTargetIdx] = localTarget;
                merged = true;
              } else if (localTarget.accumulatedSeconds > cloudT.accumulatedSeconds) {
                cloudState.targets[cloudTargetIdx] = localTarget;
                merged = true;
              }
            }
          });
        }

        // Reconcile locally saved journal entries
        if (state && state.journal) {
          state.journal.forEach(localJ => {
            const existsInCloud = cloudState.journal.some(cloudJ => cloudJ.id === localJ.id);
            if (!existsInCloud) {
              cloudState.journal.push(localJ);
              merged = true;
            }
          });
          cloudState.journal.sort((a, b) => new Date(b.date) - new Date(a.date));
        }

        // Reconcile locally saved manual victories
        if (state && state.manualVictories) {
          state.manualVictories.forEach(localV => {
            const existsInCloud = cloudState.manualVictories.some(cloudV => cloudV.id === localV.id);
            if (!existsInCloud) {
              cloudState.manualVictories.push(localV);
              merged = true;
            }
          });
          cloudState.manualVictories.sort((a, b) => b.createdAt - a.createdAt);
        }

        if (merged) {
          // Re-calculate total seconds on merged state
          cloudState.totalSeconds = cloudState.sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
          MockFirebase.db.saveUserState(user.email, cloudState);
          console.log("Merge: Synced merged offline progress back to Firestore.");
        }
        
        state = cloudState;
      } else {
        // First time cloud user: migrate local state to cloud
        state = migrateLocalToCloud(user);
      }
      applyLoadedStateSafeguards();
      
      isCloudStateLoaded = true;
      
      // Reconcile user state with campaign contributions (self-healing)
      healUserStateFromContributions(user);
      
      // Save updated cloud state back to localStorage caches
      localStorage.setItem('daimoku_grow_state', JSON.stringify(state));
      localStorage.setItem(`daimoku_db_state_${normalizedEmail}`, JSON.stringify(state));
      
      // Redraw UI with fresh cloud data
      applyTimeDecay();
      rebuildRevivalDates();
      updateUI();
      console.log("Firebase sync: cloud state fetched and loaded.");
    }).catch(err => {
      isCloudStateLoaded = true;
      console.warn("Failed to fetch state from Firestore, running on local cache:", err);
    });
  }

  function healUserStateFromContributions(user) {
    if (!isCloudStateLoaded) {
      console.warn("State is not loaded from cloud yet, skipping self-healing.");
      return;
    }
    let stateChanged = false;
    if (!state) state = {};
    if (!state.sessions) state.sessions = [];
    
    const isTotalSecondsInvalid = isNaN(state.totalSeconds) || typeof state.totalSeconds !== 'number';
    
    // Re-map any existing incorrect sessions (self-repair schema differences)
    state.sessions.forEach(s => {
      if (s.durationSeconds === undefined && s.duration !== undefined) {
        s.durationSeconds = s.duration;
        stateChanged = true;
      }
      if (s.method === undefined && s.type !== undefined) {
        s.method = s.type;
        stateChanged = true;
      }
      if (s.campaignId === undefined && s.campaign !== undefined) {
        s.campaignId = s.campaign;
        stateChanged = true;
      }
    });

    if (stateChanged || isTotalSecondsInvalid) {
      // Recalculate totalSeconds safely
      state.totalSeconds = state.sessions.reduce((acc, s) => {
        return acc + (s.durationSeconds || 0);
      }, 0);
      
      // Sort sessions descending
      state.sessions.sort((a, b) => new Date(b.date) - new Date(a.date));
      
      // Recalculate decay, streaks and revival
      applyLoadedStateSafeguards();
      applyTimeDecay();
      calculateStreak();
      
      // Save state to local storage and Firestore
      saveState();
      console.log("Self-healing: personal state properties validated and repaired.");
    }
  }

  function applyLoadedStateSafeguards() {
    if (!state) state = {};
    if (state.sessions === undefined) state.sessions = [];
    if (state.streak === undefined) state.streak = 0;
    if (state.revivalSeconds === undefined) state.revivalSeconds = 0;
    if (state.isDead === undefined) state.isDead = false;
    if (state.targets === undefined) state.targets = [];
    if (state.lastNotifiedThreshold === undefined) state.lastNotifiedThreshold = 0;
    if (state.dismissedAlerts === undefined) state.dismissedAlerts = [];
    if (state.revivalDates === undefined) state.revivalDates = [];
    if (state.theme === undefined) state.theme = 'theme-sage-light';
    if (state.settings === undefined) {
      state.settings = { morningReminder: true, eveningReminder: true, potStyle: 'clay', treeTargetHours: 333, skyBackground: 'diurnal' };
    } else {
      if (state.settings.treeTargetHours === undefined) state.settings.treeTargetHours = 333;
      if (state.settings.skyBackground === undefined) state.settings.skyBackground = 'diurnal';
    }
    if (state.unlockedAchievements === undefined) state.unlockedAchievements = [];
    if (state.journal === undefined) state.journal = [];
    if (state.manualVictories === undefined) state.manualVictories = [];
    if (state.treeDeterminations === undefined) state.treeDeterminations = [];
    if (state.karmaObstacles === undefined) state.karmaObstacles = [];

    // Ensure lastChantedDate reflects the most recent chanting session
    if (state.sessions && state.sessions.length > 0) {
      const sorted = [...state.sessions].sort((a, b) => new Date(b.date) - new Date(a.date));
      if (sorted[0] && sorted[0].date && !isNaN(new Date(sorted[0].date).getTime())) {
        state.lastChantedDate = sorted[0].date;
      }
    } else if (!state.lastChantedDate || isNaN(new Date(state.lastChantedDate).getTime())) {
      state.lastChantedDate = new Date().toISOString();
    }
    
    // Apply saved theme
    document.body.className = state.theme || 'theme-sage-light';
  }

  function applyLoggedInUserVisuals(user) {
    // Rebuild revival dates (self-healing)
    rebuildRevivalDates();
    initializeUnlockedAchievements(true);
    
    // Save to active local state cache
    localStorage.setItem('daimoku_grow_state', JSON.stringify(state));
    

    
    // Update badge and buttons in header
    const badge = document.getElementById('user-block-badge');
    if (badge) {
      badge.textContent = `${user.block} Block`;
      badge.classList.remove('hidden');
    }
    
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
      logoutBtn.classList.remove('hidden');
    }
    updateCampaignTabVisibility();

    // Populate side menu user details
    const sideUsername = document.getElementById('side-menu-username');
    if (sideUsername) {
      sideUsername.textContent = user.username;
    }
    const sideLevel = document.getElementById('side-menu-level');
    if (sideLevel) {
      const totalHours = (state.accumulatedSeconds || 0) / 3600;
      let levelName = "Seed Planter";
      if (totalHours >= 333) levelName = "Infinite Forest";
      else if (totalHours >= 100) levelName = "Cosmic Tree";
      else if (totalHours >= 50) levelName = "Star Believer";
      else if (totalHours >= 10) levelName = "Star Seeker";
      
      sideLevel.textContent = `${user.block} Block • ${levelName}`;
    }
  }

  // --- PWA Native-like Notification Scheduling & Background Synchronization ---
  async function saveStateToCacheForServiceWorker() {
    if ('caches' in window) {
      try {
        const cache = await caches.open('daimoku-state-cache');
        const stateData = {
          lastChantedDate: state.lastChantedDate,
          health: state.health,
          isDead: state.isDead,
          settings: state.settings,
          sessions: state.sessions.map(s => ({ date: s.date })), // minimized to save cache size
          dismissedAlerts: state.dismissedAlerts || [],
          calendarActivities: CALENDAR_ACTIVITIES_2026
        };
        const stateResponse = new Response(JSON.stringify(stateData), {
          headers: { 'Content-Type': 'application/json' }
        });
        await cache.put('/notifications-state.json', stateResponse);
        console.log("Saved state to cache for service worker background usage.");
      } catch (e) {
        console.warn("Failed to save state to cache:", e);
      }
    }
  }

  async function schedulePWANotifications() {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }
    if (!('serviceWorker' in navigator)) {
      return;
    }
    
    try {
      const reg = await navigator.serviceWorker.ready;
      
      // Check if Notification Triggers are supported
      const isTriggersSupported = 'showTrigger' in Notification.prototype || (typeof TimestampTrigger !== 'undefined');
      
      if (isTriggersSupported) {
        console.log("Scheduling PWA notifications via Notification Triggers API...");
        
        const now = Date.now();
        
        // 1. Morning Chant Reminder (12:00 PM)
        let morningTime = new Date();
        morningTime.setHours(12, 0, 0, 0);
        if (morningTime.getTime() <= now) {
          morningTime.setDate(morningTime.getDate() + 1);
        }
        
        reg.showNotification("Morning Chant Reminder", {
          body: "It's past 12:00 PM! Don't forget to water your plant with morning chanting. 🌸",
          icon: "icons/icon-192.png",
          vibrate: [300, 100, 300],
          tag: "morning-reminder",
          showTrigger: new TimestampTrigger(morningTime.getTime())
        });
        
        // 2. Evening Chant Reminder (9:00 PM)
        let eveningTime = new Date();
        eveningTime.setHours(21, 0, 0, 0);
        if (eveningTime.getTime() <= now) {
          eveningTime.setDate(eveningTime.getDate() + 1);
        }
        
        reg.showNotification("Evening Chant Reminder", {
          body: "It's evening! Water your plant with evening chanting to keep it healthy. 🌙",
          icon: "icons/icon-192.png",
          vibrate: [300, 100, 300],
          tag: "evening-reminder",
          showTrigger: new TimestampTrigger(eveningTime.getTime())
        });
        
        // 3. Decay Reminders
        const lastChanted = new Date(state.lastChantedDate).getTime();
        
        // 24h neglect (Thirsty)
        const decay24hTime = lastChanted + 24 * 60 * 60 * 1000;
        if (decay24hTime > now) {
          reg.showNotification("Water me, please!", {
            body: "It has been 24 hours. My leaves are getting thirsty. I miss the sound of your Daimoku! 🌿",
            icon: "icons/icon-192.png",
            vibrate: [300, 100, 300],
            tag: "decay-24h",
            showTrigger: new TimestampTrigger(decay24hTime)
          });
        }
        
        // 72h neglect (Sad/Drooping)
        const decay72hTime = lastChanted + 72 * 60 * 60 * 1000;
        if (decay72hTime > now) {
          reg.showNotification("Oh no! I am weakening...", {
            body: "It has been 72 hours. I am beginning to droop. Let's chant together and restore my vitality! 💧",
            icon: "icons/icon-192.png",
            vibrate: [300, 100, 300],
            tag: "decay-72h",
            showTrigger: new TimestampTrigger(decay72hTime)
          });
        }
        
        // 7d neglect (Dying)
        const decay7dTime = lastChanted + 168 * 60 * 60 * 1000;
        if (decay7dTime > now) {
          reg.showNotification("I am about to die...", {
            body: "A whole week without Daimoku! I am drying up. Please water me with your chanting! 🥀",
            icon: "icons/icon-192.png",
            vibrate: [300, 100, 300, 100, 400],
            tag: "decay-7d",
            showTrigger: new TimestampTrigger(decay7dTime)
          });
        }
 
        // 15d neglect (Withered)
        const decay15dTime = lastChanted + 360 * 60 * 60 * 1000;
        if (decay15dTime > now) {
          reg.showNotification("Save my life!", {
            body: "15 days of silence. I have withered away. Let's bring this garden back! ❤️",
            icon: "icons/icon-192.png",
            vibrate: [300, 100, 300, 100, 400],
            tag: "decay-15d",
            showTrigger: new TimestampTrigger(decay15dTime)
          });
        }

        // 4. Calendar Event Reminders (One day prior at 7:00 PM)
        const eventDates = Object.keys(CALENDAR_ACTIVITIES_2026);
        eventDates.forEach(dateStr => {
          const event = CALENDAR_ACTIVITIES_2026[dateStr];
          if (event && event.type === 'meeting') {
            const eventDate = new Date(dateStr + 'T00:00:00');
            const reminderTime = new Date(eventDate.getTime());
            reminderTime.setDate(reminderTime.getDate() - 1);
            reminderTime.setHours(19, 0, 0, 0); // 7:00 PM
            
            const reminderTimestamp = reminderTime.getTime();
            if (reminderTimestamp > now) {
              reg.showNotification(`Meeting Reminder: ${event.title}`, {
                body: `Reminder: You have a scheduled ${event.title} tomorrow! 📅`,
                icon: "icons/icon-192.png",
                vibrate: [300, 100, 300],
                tag: `event-reminder-${dateStr}`,
                showTrigger: new TimestampTrigger(reminderTimestamp)
              });
            }
          }
        });
      } else {
        console.log("Notification Triggers API not supported. Falling back to background cache updates.");
        await saveStateToCacheForServiceWorker();
      }
    } catch (err) {
      console.warn("Failed to schedule PWA notifications:", err);
    }
  }

  function loadState() {
    const user = MockFirebase.auth.getCurrentUser();
    if (user) {
      loadUserStateForLoggedInUser(user);
    } else {
      isCloudStateLoaded = true;
      const saved = localStorage.getItem('daimoku_grow_state');
      if (saved) {
        try {
          state = JSON.parse(saved);
          // Ensure properties exist
          if (state.sessions === undefined) state.sessions = [];
          if (state.streak === undefined) state.streak = 0;
          if (state.revivalSeconds === undefined) state.revivalSeconds = 0;
          if (state.isDead === undefined) state.isDead = false;
          if (state.targets === undefined) state.targets = [];
          if (state.lastNotifiedThreshold === undefined) state.lastNotifiedThreshold = 0;
          if (state.dismissedAlerts === undefined) state.dismissedAlerts = [];
          if (state.revivalDates === undefined) state.revivalDates = [];
          if (state.unlockedAchievements === undefined) state.unlockedAchievements = [];
          
          // Apply saved theme
          document.body.className = state.theme || 'theme-sage-light';
        } catch (e) {
          console.error("Error loading state, resetting:", e);
        }
      }
    }
    
    // Run silent initialization of unlocked achievements
    initializeUnlockedAchievements(true);
    
    // Set manual form default date to today
    const localNow = new Date();
    const lYear = localNow.getFullYear();
    const lMonth = String(localNow.getMonth() + 1).padStart(2, '0');
    const lDay = String(localNow.getDate()).padStart(2, '0');
    const today = `${lYear}-${lMonth}-${lDay}`;
    logDateInput.value = today;
    logDateInput.max = today;
    if (targetDeadlineInput) {
      targetDeadlineInput.min = today;
    }
    
    // Rebuild revival dates (self-healing)
    rebuildRevivalDates();
    
    // Calculate decay on start
    applyTimeDecay();
    updateUI();
    loadActiveTimer();
    updateQuote();
    
    // Cache state and schedule PWA notifications
    saveStateToCacheForServiceWorker();
    schedulePWANotifications();
  }

  function saveState() {
    if (!isCloudStateLoaded) {
      console.warn("State is not loaded from cloud yet, skipping saveState to prevent data loss.");
      return;
    }
    localStorage.setItem('daimoku_grow_state', JSON.stringify(state));
    
    const user = MockFirebase.auth.getCurrentUser();
    if (user) {
      MockFirebase.db.saveUserState(user.email, state);
    }
    
    updateUI();
    
    // Cache state and schedule PWA notifications
    saveStateToCacheForServiceWorker();
    schedulePWANotifications();
  }

  // --- Inactivity Alert Evaluator using Ikeda Quotes ---
  function checkDecayNotifications(diffHours) {
    const hours = Math.floor(diffHours);
    let threshold = 0;
    let title = "";
    let message = "";
    
    if (hours >= 720) { // 30 days
      threshold = 720;
      title = "A dormant seed awaits you...";
      message = "One month has passed. I am completely withered, but my roots remember your voice. Daisaku Ikeda Sensei guides: 'Sincere effort can bring any withered plant back to life.' Chant at least 15 minutes daily for 3 consecutive days to revive me! 🌱";
    } else if (hours >= 360) { // 15 days
      threshold = 360;
      title = "Save my life!";
      message = "15 days of silence. I have withered away. Daisaku Ikeda Sensei guides: 'No matter what, keep chanting Nam-myoho-renge-kyo.' Sincere chanting for 3 consecutive days (min 15 mins daily) will bring me back! ❤️";
    } else if (hours >= 168) { // 7 days (1 week)
      threshold = 168;
      title = "I am about to die...";
      message = "A whole week without Daimoku! I am drying up. Daisaku Ikeda Sensei reminds us: 'Consistent efforts yield beautiful blooms.' Please water me with your chanting! 🥀";
    } else if (hours >= 72) { // 3 days (72 hours)
      threshold = 72;
      title = "Oh no! I am weakening...";
      message = "It has been 72 hours. I am beginning to droop. Daisaku Ikeda Sensei teaches: 'Even one daimoku can pervade the entire universe.' Let's chant together and restore my life-force! 💧";
    } else if (hours >= 24) { // 24 hours
      threshold = 24;
      title = "Water me, please!";
      message = "It has been 24 hours. My leaves are getting thirsty. I miss the sound of your Daimoku—it is required for my sustenance! 🌿";
    }
    
    // Only notify if we crossed a new threshold level
    if (threshold > 0 && state.lastNotifiedThreshold < threshold) {
      state.lastNotifiedThreshold = threshold;
      triggerNotification(title, message);
      saveState();
    }
  }

  function triggerNotification(title, message, type = '') {
    // 1. Show in-app banner
    if (notificationBanner && notificationBannerText) {
      notificationBannerText.textContent = message;
      notificationBanner.className = 'notification-banner'; // reset classes
      if (type) {
        notificationBanner.classList.add(type);
      } else if (state.isDead) {
        notificationBanner.classList.add('dead');
      } else if (state.health <= 40) {
        notificationBanner.classList.add('dying');
      } else {
        notificationBanner.classList.add('thirsty');
      }
      notificationBanner.classList.remove('hidden');
    }

    // 2. Fire OS-level Push Notification if permission granted (plays default system tone on phone)
    if ('Notification' in window && Notification.permission === 'granted') {
      const options = {
        body: message,
        icon: "icons/icon-192.png",
        vibrate: [300, 100, 300, 100, 400],
        tag: "daimoku-reminder",
        renotify: true,
        requireInteraction: true
      };

      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(reg => {
          reg.showNotification(title, options);
        });
      } else {
        new Notification(title, options);
      }
    }
  }

  // --- Plant Health Time Decay Algorithm ---
  function applyTimeDecay() {
    const now = new Date();
    const lastChanted = new Date(state.lastChantedDate);
    const diffMs = now - lastChanted;
    const diffHours = diffMs / (1000 * 60 * 60);
    
    // Trigger neglect warnings
    checkDecayNotifications(diffHours);
    
    if (state.isDead) return;
    
    if (diffHours > DECAY_BUFFER_HOURS) {
      const hoursToDecay = diffHours - DECAY_BUFFER_HOURS;
      // Health drops by (100 / DECAY_DURATION_HOURS) per hour after the 24h buffer
      const healthDrop = hoursToDecay * (100 / DECAY_DURATION_HOURS);
      state.health = Math.max(0, Math.round(100 - healthDrop));
      
      if (state.health <= 0) {
        state.isDead = true;
        state.health = 0;
        state.revivalSeconds = 0;
      }
    } else {
      state.health = 100; // Reset to 100% if within the 24h window
    }
  }

  // --- Navigation Router ---
  function initNavigation() {
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const viewId = item.id.replace('nav-', 'view-');
        
        // Switch nav active status
        navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        // Sync side menu items active styling
        const targetId = item.id.replace('nav-', '');
        const sideMenuItems = document.querySelectorAll('.side-menu-item');
        if (sideMenuItems) {
          sideMenuItems.forEach(mi => mi.classList.remove('active'));
          const matchingSideItem = document.querySelector(`.side-menu-item[data-target="${targetId}"]`);
          if (matchingSideItem) {
            matchingSideItem.classList.add('active');
          }
        }
        
        // Switch content view
        views.forEach(v => {
          if (v.id === viewId) {
            v.classList.add('active');
          } else {
            v.classList.remove('active');
          }
        });
        
        // Timer remains running in background when switching views
        
        // Refresh history UI when entering history view
        if (viewId === 'view-history') {
          renderHistoryLogs();
        }
        
        // Refresh achievements UI when entering badges view
        if (viewId === 'view-achievements') {
          renderAchievements();
        }
        
        // Start/Stop plant canvas render loop to save CPU/GPU cycles when hidden
        if (viewId === 'view-dashboard') {
          if (typeof PlantRenderer.resizeCanvas === 'function') {
            setTimeout(() => {
              PlantRenderer.resizeCanvas();
              PlantRenderer.startAnimation();
            }, 50);
          } else {
             PlantRenderer.startAnimation();
          }
        } else {
          if (typeof PlantRenderer.stopAnimation === 'function') {
            PlantRenderer.stopAnimation();
          }
        }
        
        // Render SGI Campaign if entering campaign view
        if (viewId === 'view-campaign') {
          renderCampaignDashboard();
        } else {
          stopFireworks();
        }

        // Render VC eBook Library when entering library view
        if (viewId === 'view-library' && window.VCLibrary) {
          window.VCLibrary.renderLibraryShelf();
        }
        
        setTimeout(() => {
          if (viewId === 'view-history') {
            renderHistoryLogs();
            updateHistoryAnalytics();
          }
          
          if (viewId === 'view-achievements') {
            renderAchievements();
          }
          
          if (viewId === 'view-calendar') {
            renderCalendar();
            renderSelectedDayEvents();
          }

          if (viewId === 'view-prayers') {
            renderTargetsList();
          }
          
          if (viewId === 'view-goals') {
            renderBlockGoals();
          }
          
          if (viewId === 'view-alliance') {
            updateAllianceUI();
          }
          
          if (viewId === 'view-victories') {
            renderVictories();
          }
          
          if (viewId === 'view-journal') {
            renderJournalEntries();
          }
          
          if (viewId === 'view-campaign') {
            renderCampaignDashboard();
          }
        }, 50);
      });
    });

    // Navigate to history view when clicking hours logged stat box
    const statBoxHoursLogged = document.getElementById('stat-box-hours-logged');
    if (statBoxHoursLogged) {
      statBoxHoursLogged.addEventListener('click', () => {
        const navHistory = document.getElementById('nav-history');
        if (navHistory) {
          navHistory.click();
        }
      });
    }

    // --- Collapsible Side Drawer Navigation Logic ---
    const btnMenu = document.getElementById('btn-menu');
    const sideMenu = document.getElementById('side-menu');
    const sideMenuBackdrop = document.getElementById('side-menu-backdrop');
    const btnCloseMenu = document.getElementById('btn-close-menu');
    const sideMenuItems = document.querySelectorAll('.side-menu-item');
    const btnMenuLogout = document.getElementById('btn-menu-logout');

    const toggleMenu = (open) => {
      if (open) {
        sideMenu.classList.add('active');
        sideMenuBackdrop.classList.add('active');
      } else {
        sideMenu.classList.remove('active');
        sideMenuBackdrop.classList.remove('active');
      }
    };

    if (btnMenu) btnMenu.addEventListener('click', () => toggleMenu(true));
    if (sideMenuBackdrop) sideMenuBackdrop.addEventListener('click', () => toggleMenu(false));
    if (btnCloseMenu) btnCloseMenu.addEventListener('click', () => toggleMenu(false));

    sideMenuItems.forEach(item => {
      item.addEventListener('click', () => {
        const target = item.getAttribute('data-target');
        const hiddenNavBtn = document.getElementById('nav-' + target);
        
        if (hiddenNavBtn) {
          // Trigger the view-routing click logic on hidden nav item
          hiddenNavBtn.click();
        }
        
        // Highlight active side menu item
        sideMenuItems.forEach(mi => mi.classList.remove('active'));
        item.classList.add('active');
        
        toggleMenu(false);
      });
    });

    if (btnMenuLogout) {
      btnMenuLogout.addEventListener('click', () => {
        toggleMenu(false);
        const headerLogoutBtn = document.getElementById('btn-logout');
        if (headerLogoutBtn) {
          headerLogoutBtn.click();
        }
      });
    }
  }

  // --- Daily Quotes Picker ---
  function updateQuote() {
    const today = new Date();
    const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
    const month = months[today.getMonth()];
    const day = today.getDate();
    const url = `https://www.sokaglobal.org/resources/daily-encouragement/${month}-${day}.html`;
    const proxyUrl1 = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const proxyUrl2 = `https://corsproxy.org/?${encodeURIComponent(url)}`;
    
    // Check localStorage cache first for today's date
    const todayStr = today.toISOString().split('T')[0];
    const cachedGuidance = localStorage.getItem('daimoku_cached_guidance');
    if (cachedGuidance) {
      try {
        const cached = JSON.parse(cachedGuidance);
        if (cached.date === todayStr && cached.quote && cached.author) {
          // Display instantly from cache
          guidanceText.textContent = cached.quote;
          guidanceAuthor.textContent = cached.author;
          return;
        }
      } catch (e) {
        console.warn("Error parsing cached daily guidance:", e);
      }
    }

    guidanceText.textContent = "Loading today's guidance...";
    guidanceAuthor.textContent = "";

    function fallbackQuote() {
      const start = new Date(today.getFullYear(), 0, 0);
      const diff = today - start;
      const oneDay = 1000 * 60 * 60 * 24;
      const dayOfYear = Math.floor(diff / oneDay);
      const quoteIndex = dayOfYear % QUOTES.length;
      guidanceText.textContent = '"' + QUOTES[quoteIndex].text + '"';
      guidanceAuthor.textContent = '— ' + QUOTES[quoteIndex].author;
    }

    // Try primary proxy (allorigins raw)
    fetch(proxyUrl1)
      .then(res => {
        if (!res.ok) throw new Error("Primary proxy status not OK");
        return res.text();
      })
      .then(html => {
        if (html) {
          parseAndDisplayHtml(html);
        } else {
          throw new Error("Primary proxy returned empty contents");
        }
      })
      .catch(err => {
        console.warn('Primary proxy failed, trying secondary proxy...', err);
        // Try secondary proxy (corsproxy.org)
        fetch(proxyUrl2)
          .then(res => {
            if (!res.ok) throw new Error("Secondary proxy status not OK");
            return res.text();
          })
          .then(html => {
            if (html) {
              parseAndDisplayHtml(html);
            } else {
              throw new Error("Secondary proxy returned empty content");
            }
          })
          .catch(err2 => {
            console.warn('Secondary proxy failed, trying direct fetch...', err2);
            // Try direct fetch as last resort
            fetch(url)
              .then(res => {
                if (!res.ok) throw new Error("Direct fetch status not OK");
                return res.text();
              })
              .then(html => {
                parseAndDisplayHtml(html);
              })
              .catch(err3 => {
                console.error('All fetch attempts failed:', err3);
                fallbackQuote();
              });
          });
      });

    function parseAndDisplayHtml(html) {
      try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const box = doc.querySelector('.box01');
        if (box) {
          const texts = box.querySelectorAll('.text');
          let quote = "";
          for (let textEl of texts) {
            // Ignore text containers that contain an image or a picture
            if (!textEl.querySelector('img') && !textEl.querySelector('picture')) {
              quote = textEl.textContent.trim();
              if (quote) break;
            }
          }
          
          if (!quote && texts.length > 0) {
            quote = texts[0].textContent.trim();
          }
          
          if (quote) {
            // Clean up any outer quotes to avoid duplicates
            let cleanedQuote = quote.replace(/^["'“](.*)["'”]$/, '$1');
            const finalQuote = `“${cleanedQuote}”`;
            
            let finalAuthor = `— Daisaku Ikeda`;
            const name = box.querySelector('.name');
            if (name) {
              const nameText = name.textContent.trim();
              if (nameText) {
                finalAuthor = `— Daisaku Ikeda (${nameText})`;
              }
            }
            
            // Set UI
            guidanceText.textContent = finalQuote;
            guidanceAuthor.textContent = finalAuthor;
            
            // Save to localStorage cache
            const cacheData = {
              date: todayStr,
              quote: finalQuote,
              author: finalAuthor
            };
            localStorage.setItem('daimoku_cached_guidance', JSON.stringify(cacheData));
          } else {
            fallbackQuote();
          }
        } else {
          fallbackQuote();
        }
      } catch (e) {
        console.error("Error parsing HTML:", e);
        fallbackQuote();
      }
    }
  }

  // --- Rendering UI States ---
  function updateUI() {
    GOAL_HOURS = (state && state.settings && state.settings.treeTargetHours) ? state.settings.treeTargetHours : 333;
    const statTargetHours = document.getElementById('stat-target-hours');
    if (statTargetHours) {
      statTargetHours.textContent = GOAL_HOURS;
    }
    
    // Update YYYY Goals Year dynamically
    const currentYear = new Date().getFullYear();
    const sideGoalsLabel = document.getElementById('side-menu-goals-label');
    if (sideGoalsLabel) {
      sideGoalsLabel.textContent = `${currentYear} Goals`;
    }
    const goalsViewTitle = document.getElementById('goals-view-title');
    if (goalsViewTitle) {
      goalsViewTitle.textContent = `${currentYear} Goals`;
    }
    applyTimeDecay();
    rebuildRevivalDates();
    const decimalHours = state.totalSeconds / 3600;
    const progressPercent = Math.min(100, Math.round((decimalHours / GOAL_HOURS) * 100));
    
    // Header & Vitality
    headerHealthValue.textContent = `${state.health}%`;
    plantHealthPercent.textContent = `${state.health}%`;
    plantHealthFill.style.width = `${state.health}%`;
    
    // Set health bar color warning states
    plantHealthFill.className = 'progress-bar-fill';
    if (state.health <= 10) {
      plantHealthFill.classList.add('danger-fill');
    } else if (state.health <= 40) {
      plantHealthFill.classList.add('warning-fill');
    }
    
    // Plant badges
    const stageInfo = PlantRenderer.getGrowthStage(decimalHours);
    const moodInfo = PlantRenderer.getPlantMood(state.health, state.isDead);
    
    plantStageBadge.textContent = stageInfo.name;
    plantMoodBadge.textContent = moodInfo;
    
    // Apply badge styling based on mood
    plantMoodBadge.className = 'badge mood-badge';
    if (state.isDead) {
      plantMoodBadge.classList.add('dead-badge');
    } else if (state.health <= 40) {
      plantMoodBadge.classList.add('thirsty-badge');
    }
    
    // Progress Card / Flanking Stats
    const totalMinutes = Math.floor(state.totalSeconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    statTotalHours.textContent = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    if (journeyPercentValue) {
      journeyPercentValue.textContent = `${progressPercent}%`;
    }
    progressPercentLabel.textContent = `${progressPercent}% of Journey`;
    const remaining = Math.max(0, GOAL_HOURS - decimalHours).toFixed(1);
    progressRemainingLabel.textContent = `${remaining}h remaining`;
    journeyProgressFill.style.width = `${progressPercent}%`;
    
    // Revival Card Visibility
    if (state.isDead) {
      revivalProgressContainer.classList.remove('hidden');
      
      let daysCount = getActiveRevivalStreak(state.revivalDates);
      
      revivalTimeLabel.textContent = `${daysCount} / 3 days completed`;
      
      const revPercent = Math.min(100, Math.round((daysCount / 3) * 100));
      revivalPercentLabel.textContent = `${revPercent}%`;
      revivalProgressFill.style.width = `${revPercent}%`;
      
      // Insert daily note if not already present
      let noteEl = revivalProgressContainer.querySelector('.revival-note');
      if (!noteEl) {
        noteEl = document.createElement('p');
        noteEl.className = 'revival-note';
        noteEl.style.cssText = 'font-size:11px; color:var(--text-muted); margin-top:6px; display:flex; align-items:center; gap:4px;';
        noteEl.innerHTML = '<i class="fa-solid fa-circle-info" style="color:var(--accent-wood);"></i> Note: Chant minimum 15 minutes daily to record a day.';
        revivalProgressContainer.appendChild(noteEl);
      }
    } else {
      revivalProgressContainer.classList.add('hidden');
    }
    
    // Update achievements and main dashboard stars
    renderAchievements();
    
    // Update streak badge on main dashboard
    const dashboardStreakBadge = document.getElementById('plant-streak-badge');
    const dashboardStreakValue = document.getElementById('dashboard-streak-value');
    if (dashboardStreakBadge && dashboardStreakValue) {
      if (state.streak > 0) {
        dashboardStreakValue.textContent = state.streak;
        dashboardStreakBadge.classList.remove('hidden');
      } else {
        dashboardStreakBadge.classList.add('hidden');
      }
    }

    // Update goal milestone estimate
    updateMilestoneEstimate();

    // Update Sky background scenery
    updateSkyTheme();
    
    // Trigger canvas state updates
    PlantRenderer.updateState(decimalHours, state.health, state.isDead, timerState === 'running', state.settings.treeTargetHours || 333, state.targets.filter(t => !t.completed), state.settings.skyBackground || 'diurnal', state.streak || 0);
    
    // Update pot style in PlantRenderer
    if (state.settings && state.settings.potStyle) {
      PlantRenderer.setPotStyle(state.settings.potStyle);
    } else {
      PlantRenderer.setPotStyle('clay');
    }
    
    // In-App Alerts Banner
    updateNotificationBanner();
    
    // Populate dropdown elements
    populateTargetDropdowns();
    
    // Settings switches
    settingMorningReminder.checked = state.settings.morningReminder;
    settingEveningReminder.checked = state.settings.eveningReminder;
    if (settingTreeTargetHours) {
      settingTreeTargetHours.value = state.settings.treeTargetHours || 333;
    }
    
    // Update theme toggle buttons highlights
    themeButtons.forEach(btn => {
      if (btn.getAttribute('data-theme') === state.theme) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update pot customizer buttons highlights
    const potButtons = document.querySelectorAll('.pot-btn');
    potButtons.forEach(btn => {
      if (btn.getAttribute('data-pot') === ((state.settings && state.settings.potStyle) || 'clay')) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update sky customizer buttons highlights
    const skyButtons = document.querySelectorAll('.sky-btn');
    skyButtons.forEach(btn => {
      if (btn.getAttribute('data-sky') === ((state.settings && state.settings.skyBackground) || 'diurnal')) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // History analytics
    updateHistoryAnalytics();

    // Update campaign tab visibility dynamically
    updateCampaignTabVisibility();

    // If SGI Campaign view is currently active, refresh it
    const viewCampaign = document.getElementById('view-campaign');
    if (viewCampaign && viewCampaign.classList.contains('active')) {
      renderCampaignDashboard();
    }
  }

  // --- In-App Notifications Drawer with Decay Milestones ---
  function updateNotificationBanner() {
    if (!state.dismissedAlerts) state.dismissedAlerts = [];
    
    const now = new Date();
    const lastChanted = new Date(state.lastChantedDate);
    const diffMs = now - lastChanted;
    const diffHours = diffMs / (1000 * 60 * 60);
    
    let activeAlert = null;

    // Check if an active campaign is announced today (High-Priority Alert Banner)
    const activeList = MockFirebase.db.getActiveCampaigns();
    if (activeList.length > 0 && isCampaignActiveToday(activeList[0])) {
      const activeId = activeList[0];
      const campaignNames = MockFirebase.db.getCampaignNames();
      const campaignName = campaignNames[activeId] || "New Campaign";
      const alertId = `campaign_announce_${activeId}`;
      if (!state.dismissedAlerts.includes(alertId)) {
        activeAlert = {
          id: alertId,
          type: 'info',
          message: `📢 Active Campaign Announced: "${campaignName}"! Visit the Campaign tab to see target goals and log hours to support the campaign! 🎯`
        };
      }
    }
    
    if (state.isDead) {
      if (diffHours >= 720) { // 30 days
        activeAlert = {
          id: 'neglect_30d',
          type: 'dead',
          message: "My roots still remember your voice. Daisaku Ikeda Sensei guides: 'Sincere effort can bring any withered plant back to life.' Chant at least 15 minutes daily for 3 consecutive days to revive me! 🌱"
        };
      } else if (diffHours >= 360) { // 15 days
        activeAlert = {
          id: 'neglect_15d',
          type: 'dead',
          message: "Save my life! I have completely withered. Daisaku Ikeda Sensei guides: 'No matter what, keep chanting Nam-myoho-renge-kyo.' Let's bring this garden back! ❤️"
        };
      } else {
        activeAlert = {
          id: 'neglect_dead',
          type: 'dead',
          message: "Your plant has withered from neglect! Chant at least 15 minutes a day for 3 consecutive days to revive it. 🙏🌱"
        };
      }
    } else if (diffHours >= 168) { // 7 days
      activeAlert = {
        id: 'neglect_7d',
        type: 'dying',
        message: "I am about to die! Please water me with your consistency. Daisaku Ikeda Sensei reminds us: 'Consistent efforts yield beautiful blooms.' 🥀"
      };
    } else if (diffHours >= 72) { // 72 hours
      activeAlert = {
        id: 'neglect_72h',
        type: 'dying',
        message: "I am drooping and shrinking! Daisaku Ikeda Sensei teaches: 'Even one daimoku can pervade the entire universe.' Let's chant together and restore my vitality! 💧"
      };
    } else if (diffHours >= 24) { // 24 hours
      activeAlert = {
        id: 'neglect_24h',
        type: 'thirsty',
        message: "I miss the sound of your Daimoku! It is required for my sustenance... please water me! 🌿"
      };
    }
    
    // If no decay alert is active, check daily reminders
    if (!activeAlert) {
      const hours = now.getHours();
      const dateTodayStr = now.toISOString().split('T')[0];
      
      if (state.settings.morningReminder && hours >= 12 && hours < 20) {
        const chantedToday = state.sessions.some(s => s.date.split('T')[0] === dateTodayStr);
        if (!chantedToday) {
          activeAlert = {
            id: `morning_${dateTodayStr}`,
            type: 'thirsty',
            message: "It's past 12:00 PM! Don't forget to water your plant with morning chanting. 🌸"
          };
        }
      } else if (state.settings.eveningReminder && hours >= 20) {
        const chantedSinceNoon = state.sessions.some(s => {
          const sDate = new Date(s.date);
          return sDate.toISOString().split('T')[0] === dateTodayStr && sDate.getHours() >= 12;
        });
        if (!chantedSinceNoon) {
          activeAlert = {
            id: `evening_${dateTodayStr}`,
            type: 'thirsty',
            message: "It's evening! Water your plant with evening chanting to keep it healthy. 🌙"
          };
        }
      }
    }
    
    // Render the banner
    if (notificationBanner) {
      if (activeAlert) {
        if (state.dismissedAlerts.includes(activeAlert.id)) {
          notificationBanner.className = 'notification-banner hidden';
        } else {
          if (notificationBannerText) {
            notificationBannerText.textContent = activeAlert.message;
          }
          notificationBanner.className = 'notification-banner';
          notificationBanner.classList.add(activeAlert.type);
          notificationBanner.setAttribute('data-active-alert-id', activeAlert.id);
          notificationBanner.classList.remove('hidden');
        }
      } else {
        notificationBanner.className = 'notification-banner hidden';
      }
    }
  }

  if (notificationBannerClose) {
    notificationBannerClose.addEventListener('click', () => {
      const alertId = notificationBanner ? notificationBanner.getAttribute('data-active-alert-id') : null;
      if (alertId) {
        if (!state.dismissedAlerts) state.dismissedAlerts = [];
        if (!state.dismissedAlerts.includes(alertId)) {
          state.dismissedAlerts.push(alertId);
        }
        saveState();
      }
      if (notificationBanner) {
        notificationBanner.classList.add('hidden');
      }
    });
  }

  // --- Timer Operations (Stopwatch & Countdown) ---
  if (btnTimerStopwatch) {
    btnTimerStopwatch.addEventListener('click', () => {
      if (timerState !== 'idle') return;
      timerType = 'stopwatch';
      btnTimerStopwatch.classList.add('active');
      if (btnTimerCountdown) btnTimerCountdown.classList.remove('active');
      if (countdownPresets) countdownPresets.classList.add('hidden');
      if (customMinutesInputContainer) customMinutesInputContainer.classList.add('hidden');
      resetTimerDisplay();
    });
  }

  if (btnTimerCountdown) {
    btnTimerCountdown.addEventListener('click', () => {
      if (timerState !== 'idle') return;
      timerType = 'countdown';
      btnTimerCountdown.classList.add('active');
      if (btnTimerStopwatch) btnTimerStopwatch.classList.remove('active');
      if (countdownPresets) countdownPresets.classList.remove('hidden');
      resetTimerDisplay();
    });
  }

  // Preset time selections
  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (timerState !== 'idle') return;
      
      presetButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      customMinutesInputContainer.classList.add('hidden');
      
      if (btn.id === 'preset-custom-btn') {
        customMinutesInputContainer.classList.remove('hidden');
      } else {
        const mins = parseInt(btn.getAttribute('data-mins'));
        countdownTargetSeconds = mins * 60;
        resetTimerDisplay();
      }
    });
  });

  if (btnApplyCustomTime) {
    btnApplyCustomTime.addEventListener('click', () => {
      if (timerState !== 'idle') return;
      const mins = Math.max(1, Math.min(1440, parseInt(customMinutesInput.value || 30)));
      customMinutesInput.value = mins;
      countdownTargetSeconds = mins * 60;
      resetTimerDisplay();
    });
  }

  function resetTimerDisplay() {
    if (timerType === 'stopwatch') {
      timerTimeDisplay.textContent = '00:00:00';
      timerSecondsElapsed = 0;
    } else {
      timerTimeDisplay.textContent = formatDuration(countdownTargetSeconds);
      timerSecondsElapsed = 0;
    }
    timerStateLabel.textContent = 'Ready';
  }

  function formatDuration(totalSeconds) {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    return [
      hrs.toString().padStart(2, '0'),
      mins.toString().padStart(2, '0'),
      secs.toString().padStart(2, '0')
    ].join(':');
  }

  // --- Screen Wake Lock API to prevent phone screen from sleeping during chanting ---
  let wakeLockSentinel = null;

  async function requestWakeLock() {
    try {
      if ('wakeLock' in navigator && !wakeLockSentinel) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', () => {
          wakeLockSentinel = null;
        });
      }
    } catch (err) {
      console.warn('Wake Lock request error or not supported:', err);
    }
  }

  function releaseWakeLock() {
    if (wakeLockSentinel) {
      try {
        wakeLockSentinel.release();
      } catch (e) {}
      wakeLockSentinel = null;
    }
  }

  // --- Lock Screen Timer Widget via Media Session API & Background Audio ---
  const timerMediaAudio = document.getElementById('timer-media-audio');

  function updateLockScreenMediaSession(displayTimeStr, isRunning) {
    if (!('mediaSession' in navigator)) return;

    try {
      const blockName = (state.userProfile && state.userProfile.block) ? `${state.userProfile.block} Block` : 'Daimoku Grow';
      const modeTitle = timerType === 'countdown' ? 'Focus Countdown' : 'Chanting Stopwatch';

      navigator.mediaSession.metadata = new MediaMetadata({
        title: `Chanting Daimoku 🦁🌸 (${displayTimeStr})`,
        artist: `${blockName} • ${modeTitle}`,
        album: `Current Session: ${displayTimeStr}`,
        artwork: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/lion-head.png', sizes: '512x512', type: 'image/png' }
        ]
      });

      navigator.mediaSession.playbackState = isRunning ? 'playing' : 'paused';

      if ('setPositionState' in navigator.mediaSession) {
        const totalDuration = timerType === 'countdown' ? countdownTargetSeconds : Math.max(timerSecondsElapsed, 1);
        const currentPos = Math.min(timerSecondsElapsed, totalDuration);
        navigator.mediaSession.setPositionState({
          duration: totalDuration,
          playbackRate: isRunning ? 1 : 0,
          position: currentPos
        });
      }
    } catch (e) {
      console.warn('Error updating Lock Screen media session:', e);
    }
  }

  function clearLockScreenMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = 'none';
      navigator.mediaSession.metadata = null;
    } catch (e) {}
  }

  function setupMediaSessionActionHandlers() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler('play', () => {
        resumeTimer(false);
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        pauseTimer();
      });
      navigator.mediaSession.setActionHandler('stop', () => {
        if (btnTimerStop) btnTimerStop.click();
      });
    } catch (e) {
      console.warn('MediaSession action handler setup error:', e);
    }
  }

  setupMediaSessionActionHandlers();

  // Start Chanting Timer
  if (btnTimerStart) {
    btnTimerStart.addEventListener('click', () => {
      resumeTimer(false);
    });
  }

  function resumeTimer(isBoot = false) {
    if (!isBoot) {
      playGong(); // Play gong on start
    }
    timerState = 'running';
    timerStartTime = Date.now();
    requestWakeLock();
    closeTargetPickerDropdowns();
    
    // Play silent background audio loop and initialize Lock Screen Media Session
    if (timerMediaAudio) {
      timerMediaAudio.play().catch(e => console.warn('Silent audio play failed:', e));
    }
    const initialDisplay = timerType === 'countdown' ? formatDuration(Math.max(0, countdownTargetSeconds - timerSecondsElapsed)) : formatDuration(timerSecondsElapsed);
    updateLockScreenMediaSession(initialDisplay, true);

    btnTimerStart.classList.add('hidden');
    btnTimerPause.classList.remove('hidden');
    btnTimerStop.classList.remove('hidden');
    btnTimerCancel.classList.remove('hidden');
    
    btnTimerStopwatch.disabled = true;
    btnTimerCountdown.disabled = true;
    presetButtons.forEach(b => b.disabled = true);
    btnApplyCustomTime.disabled = true;
    
    timerStateLabel.textContent = 'Focus';
    
    // Show dashboard mini timer
    if (dashboardMiniTimer) {
      dashboardMiniTimer.classList.remove('hidden');
    }
    
    const totalHours = (state.totalSeconds / 3600).toFixed(1);
    PlantRenderer.updateState(parseFloat(totalHours), state.health, state.isDead, true, state.settings.treeTargetHours || 333, state.targets.filter(t => !t.completed), state.settings.skyBackground || 'diurnal', state.streak || 0);
    saveActiveTimer();
    
    updateAllianceChantingState(true, 0);
    
    timerInterval = setInterval(() => {
      const now = Date.now();
      const elapsedMs = now - timerStartTime + timerAccumulatedPaused;
      
      saveActiveTimer(); // Keep active timer updated with the last active tick
      
      let displayTimeStr = '00:00:00';
      if (timerType === 'stopwatch') {
        timerSecondsElapsed = Math.floor(elapsedMs / 1000);
        displayTimeStr = formatDuration(timerSecondsElapsed);
        timerTimeDisplay.textContent = displayTimeStr;
      } else {
        timerSecondsElapsed = Math.floor(elapsedMs / 1000);
        const remaining = countdownTargetSeconds - timerSecondsElapsed;
        if (remaining <= 0) {
          // Timer finished!
          clearInterval(timerInterval);
          playGong();
          saveChantSession(countdownTargetSeconds, 'countdown');
          resetTimerControls();
          alert("Congratulations! Your chanting focus session is complete.");
          return;
        } else {
          displayTimeStr = formatDuration(remaining);
          timerTimeDisplay.textContent = displayTimeStr;
        }
      }
      
      if (timerSecondsElapsed > 0 && timerSecondsElapsed % 10 === 0) {
        updateAllianceChantingState(true, timerSecondsElapsed);
      }

      // Update dashboard mini timer text
      if (dashboardMiniTimerTime) {
        dashboardMiniTimerTime.textContent = displayTimeStr;
      }

      // Keep lock screen media session updated every second
      updateLockScreenMediaSession(displayTimeStr, true);
    }, 1000);
  }

  // Pause Timer
  if (btnTimerPause) {
    btnTimerPause.addEventListener('click', pauseTimer);
  }
  
  function pauseTimer() {
    if (timerState !== 'running') return;
    timerState = 'paused';
    releaseWakeLock();
    clearInterval(timerInterval);
    timerAccumulatedPaused += (Date.now() - timerStartTime);
    timerStateLabel.textContent = 'Paused';

    if (timerMediaAudio) {
      timerMediaAudio.pause();
    }
    const pauseDisplay = timerType === 'countdown' ? formatDuration(Math.max(0, countdownTargetSeconds - timerSecondsElapsed)) : formatDuration(timerSecondsElapsed);
    updateLockScreenMediaSession(pauseDisplay, false);

    btnTimerPause.classList.add('hidden');
    btnTimerStart.classList.remove('hidden');
    
    // Hide dashboard mini timer when paused
    if (dashboardMiniTimer) {
      dashboardMiniTimer.classList.add('hidden');
    }
    
    const totalHours = (state.totalSeconds / 3600).toFixed(1);
    PlantRenderer.updateState(parseFloat(totalHours), state.health, state.isDead, false, state.settings.treeTargetHours || 333, state.targets.filter(t => !t.completed), state.settings.skyBackground || 'diurnal', state.streak || 0);
    saveActiveTimer();
    
    updateAllianceChantingState(false, timerSecondsElapsed);
  }

  // Stop and record
  if (btnTimerStop) {
    btnTimerStop.addEventListener('click', () => {
      releaseWakeLock();
      playGong(); // Play gong on stop
      const duration = timerSecondsElapsed;
      if (duration >= 5) { // Only log if at least 5 seconds
        saveChantSession(duration, timerType);
      }
      updateAllianceChantingState(false, duration);
      resetTimerControls();
    });
  }

  // Reset controls
  if (btnTimerCancel) {
    btnTimerCancel.addEventListener('click', () => {
      resetTimerControls();
    });
  }

  function resetTimerControls() {
    timerState = 'idle';
    releaseWakeLock();
    clearInterval(timerInterval);
    timerAccumulatedPaused = 0;
    
    if (timerMediaAudio) {
      timerMediaAudio.pause();
      timerMediaAudio.currentTime = 0;
    }
    clearLockScreenMediaSession();

    updateAllianceChantingState(false, 0);
    
    btnTimerStart.classList.remove('hidden');
    btnTimerPause.classList.add('hidden');
    btnTimerStop.classList.add('hidden');
    btnTimerCancel.classList.add('hidden');
    
    btnTimerStopwatch.disabled = false;
    btnTimerCountdown.disabled = false;
    presetButtons.forEach(b => b.disabled = false);
    btnApplyCustomTime.disabled = false;
    
    // Reset selected target and campaign dropdowns
    setSelectedTimerTargetIds([]);
    closeTargetPickerDropdowns();
    if (timerCampaignSelect) timerCampaignSelect.value = '';
    
    // Hide dashboard mini timer
    if (dashboardMiniTimer) {
      dashboardMiniTimer.classList.add('hidden');
    }
    
    const totalHours = (state.totalSeconds / 3600).toFixed(1);
    PlantRenderer.updateState(parseFloat(totalHours), state.health, state.isDead, false, state.settings.treeTargetHours || 333, state.targets.filter(t => !t.completed), state.settings.skyBackground || 'diurnal', state.streak || 0);
    saveActiveTimer();
    resetTimerDisplay();
  }

  // Handle visibility changes to keep timer and wake lock resilient across backgrounding / phone unlock
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (timerState === 'running') {
        requestWakeLock();
        // Immediately sync elapsed time display upon returning to foreground
        const now = Date.now();
        const elapsedMs = now - timerStartTime + timerAccumulatedPaused;
        if (timerType === 'stopwatch') {
          timerSecondsElapsed = Math.floor(elapsedMs / 1000);
          const displayTimeStr = formatDuration(timerSecondsElapsed);
          if (timerTimeDisplay) timerTimeDisplay.textContent = displayTimeStr;
          if (dashboardMiniTimerTime) dashboardMiniTimerTime.textContent = displayTimeStr;
          updateLockScreenMediaSession(displayTimeStr, true);
        } else {
          timerSecondsElapsed = Math.floor(elapsedMs / 1000);
          const remaining = countdownTargetSeconds - timerSecondsElapsed;
          if (remaining <= 0) {
            clearInterval(timerInterval);
            releaseWakeLock();
            playGong();
            saveChantSession(countdownTargetSeconds, 'countdown');
            resetTimerControls();
            alert("Congratulations! Your chanting focus session is complete.");
          } else {
            const displayTimeStr = formatDuration(remaining);
            if (timerTimeDisplay) timerTimeDisplay.textContent = displayTimeStr;
            if (dashboardMiniTimerTime) dashboardMiniTimerTime.textContent = displayTimeStr;
            updateLockScreenMediaSession(displayTimeStr, true);
          }
        }
      }
    } else {
      // When page goes into background, persist current checkpoint to localStorage
      if (timerState === 'running' || timerState === 'paused') {
        saveActiveTimer();
      }
    }
  });

  window.addEventListener('pageshow', () => {
    if (timerState === 'running') {
      requestWakeLock();
    }
  });

  function saveChantSession(durationSeconds, method) {
    const now = new Date();
    
    // Check 24-hour daily limit
    const targetDateYMD = now.toISOString().split('T')[0];
    let alreadyChantedSecs = 0;
    state.sessions.forEach(s => {
      const sDateYMD = new Date(s.date).toISOString().split('T')[0];
      if (sDateYMD === targetDateYMD) {
        alreadyChantedSecs += s.durationSeconds;
      }
    });
    
    if (alreadyChantedSecs >= 86400) {
      alert("You have already logged 24 hours of chanting for today! This session cannot be saved.");
      return;
    }
    
    let actualDuration = durationSeconds;
    if (alreadyChantedSecs + durationSeconds > 86400) {
      actualDuration = 86400 - alreadyChantedSecs;
      const cappedMins = Math.floor(actualDuration / 60);
      alert(`Daily limit reached! Saving only the remaining ${cappedMins} minutes for today.`);
    }
    
    if (actualDuration <= 0) return;
    
    const personalTargetIds = getSelectedTimerTargetIds();
    const personalTargetId = personalTargetIds[0] || null;
    
    personalTargetIds.forEach(tId => {
      accumulateTimeToTarget(tId, actualDuration);
    });
    
    // Automatically contribute to all active campaigns for this user's block
    const currentUser = MockFirebase.auth.getCurrentUser();
    let primaryCampaignId = null;
    if (currentUser) {
      const activeCampaigns = getActiveCampaignsForUser(currentUser, now);
      if (activeCampaigns.length > 0) {
        primaryCampaignId = activeCampaigns[0];
        const targets = MockFirebase.db.getCampaignTargets();
        const contributions = MockFirebase.db.getCampaignContributions();
        
        activeCampaigns.forEach(cId => {
          const targetHours = targets[cId] || 100;
          const preSeconds = contributions
            .filter(item => item.campaignId === cId)
            .reduce((sum, item) => sum + item.durationSeconds, 0);
          const preHours = preSeconds / 3600;
          
          MockFirebase.db.addCampaignContribution(
            currentUser.email,
            currentUser.username,
            currentUser.block,
            cId,
            actualDuration,
            now.toISOString()
          );
          
          const postHours = preHours + (actualDuration / 3600);
          if (preHours < targetHours && postHours >= targetHours) {
            setTimeout(() => {
              playGong();
              alert(`🎉 VICTORY! Our collective SGI campaign has reached 100% of its target! Thank you for your victorious chanting! 🌸`);
            }, 600);
          }
        });
      }
    }
    
    // 1. Log Session Detail
    const session = {
      id: Date.now().toString(),
      date: now.toISOString(),
      durationSeconds: actualDuration,
      method: method,
      personalTargetIds: [...personalTargetIds],
      personalTargetId: personalTargetId,
      campaignId: primaryCampaignId,
      targetId: personalTargetId // fallback
    };
    
    state.sessions.unshift(session);
    
    // 2. Accumulate Chant Time
    state.lastNotifiedThreshold = 0; // Reset warning alert state
    state.dismissedAlerts = []; // Reset dismissed alerts on chanting activity
    // Always accumulate chanting time to total progress
    state.totalSeconds += actualDuration;
    
    if (state.isDead) {
      // Dead plant mode: check revival progress
      const dateTodayStr = now.toISOString().split('T')[0];
      updateRevivalProgress(dateTodayStr, actualDuration);
    } else {
      // Normal healthy mode
      state.health = 100; // Recover full hydration
      state.lastChantedDate = now.toISOString();
    }
    
    // 3. Streak Engine
    calculateStreak();
    
    saveState();
    
    // Check for newly unlocked achievements
    const unlockedAny = checkNewAchievements();
    if (!unlockedAny) {
      // Trigger encouragement custom modal if no achievements unlocked
      showEncouragementPopUp();
    }
  }

  function calculateStreak() {
    if (state.sessions.length === 0) {
      state.streak = 0;
      return;
    }
    
    let activeStreak = 0;
    const uniqueChantDates = new Set(
      state.sessions.map(s => s.date.split('T')[0])
    );
    
    const checkDate = new Date();
    // Loop backwards day by day to check if they chanted
    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (uniqueChantDates.has(dateStr)) {
        activeStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        // If they didn't chant today, check if they chanted yesterday. If they chanted yesterday, streak is still alive.
        if (activeStreak === 0) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];
          if (uniqueChantDates.has(yesterdayStr)) {
            activeStreak = 1; // Start with yesterday
            checkDate.setDate(checkDate.getDate() - 2); // continue from day before
            continue;
          }
        }
        break;
      }
    }
    
    state.streak = activeStreak;
  }

  // --- 24-hour entry restriction: if hours = 24, disable minutes ---
  if (logHours) {
    logHours.addEventListener('input', () => {
      const val = parseInt(logHours.value || 0);
      if (val >= 24) {
        logHours.value = 24;
        if (logMinutes) {
          logMinutes.value = 0;
          logMinutes.disabled = true;
          logMinutes.title = 'Minutes are disabled when hours is 24';
        }
      } else {
        if (logMinutes) {
          logMinutes.disabled = false;
          logMinutes.title = '';
        }
      }
    });
  }

  // Cap minutes input to 60 manually
  if (logMinutes) {
    logMinutes.addEventListener('input', () => {
      const val = parseInt(logMinutes.value || 0);
      if (val > 60) {
        logMinutes.value = 60;
      }
    });
  }

  // --- Manual Log Submission ---
  if (manualLogForm) {
    manualLogForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    let hrs = parseInt(logHours.value || 0);
    let mins = parseInt(logMinutes.value || 0);
    
    // Enforce 24h cap: if hours = 24, minutes must be 0
    if (hrs >= 24) {
      hrs = 24;
      mins = 0;
    }
    const totalSecs = (hrs * 3600) + (mins * 60);
    
    if (totalSecs <= 0) {
      alert("Please enter a valid duration!");
      return;
    }
    
    // Construct manual date using local time parts and current hours/minutes/seconds
    const now = new Date();
    
    // Prevent future date logs
    const lYear = now.getFullYear();
    const lMonth = String(now.getMonth() + 1).padStart(2, '0');
    const lDay = String(now.getDate()).padStart(2, '0');
    const todayLocalYMD = `${lYear}-${lMonth}-${lDay}`;
    
    if (logDateInput.value > todayLocalYMD) {
      alert("You cannot log chanting sessions for a future date!");
      return;
    }
    
    const dateParts = logDateInput.value.split('-');
    const selectedDate = new Date(
      parseInt(dateParts[0]),
      parseInt(dateParts[1]) - 1,
      parseInt(dateParts[2])
    );
    selectedDate.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds());
    
    const sessionDateString = selectedDate.toISOString();
    if (sessionDateString === "Invalid Date" || isNaN(selectedDate.getTime())) {
      alert("Invalid date selected!");
      return;
    }
    
    // Calculate total chanting already logged for the selected day
    const targetDateYMD = selectedDate.toISOString().split('T')[0];
    let alreadyChantedSecs = 0;
    state.sessions.forEach(s => {
      const sDateYMD = new Date(s.date).toISOString().split('T')[0];
      if (sDateYMD === targetDateYMD) {
        alreadyChantedSecs += s.durationSeconds;
      }
    });
    
    if (alreadyChantedSecs >= 86400) {
      alert("You have already logged 24 hours of chanting for this day!");
      return;
    }
    
    if (alreadyChantedSecs + totalSecs > 86400) {
      const remainingSecs = 86400 - alreadyChantedSecs;
      const remHrs = Math.floor(remainingSecs / 3600);
      const remMins = Math.floor((remainingSecs % 3600) / 60);
      alert(`Adding this session would exceed the 24-hour daily limit. You have already logged ${Math.floor(alreadyChantedSecs / 3600)}h ${Math.floor((alreadyChantedSecs % 3600) / 60)}m, so you can only add up to ${remHrs}h ${remMins}m for this day.`);
      return;
    }
    
    const personalTargetIds = getSelectedManualTargetIds();
    const personalTargetId = personalTargetIds[0] || null;
    
    personalTargetIds.forEach(tId => {
      accumulateTimeToTarget(tId, totalSecs);
    });
    
    // Automatically contribute to all active campaigns for this user's block on the logged date
    const currentUser = MockFirebase.auth.getCurrentUser();
    let primaryCampaignId = null;
    if (currentUser) {
      const activeCampaigns = getActiveCampaignsForUser(currentUser, sessionDateString);
      if (activeCampaigns.length > 0) {
        primaryCampaignId = activeCampaigns[0];
        const targets = MockFirebase.db.getCampaignTargets();
        const contributions = MockFirebase.db.getCampaignContributions();
        
        activeCampaigns.forEach(cId => {
          const targetHours = targets[cId] || 100;
          const preSeconds = contributions
            .filter(item => item.campaignId === cId)
            .reduce((sum, item) => sum + item.durationSeconds, 0);
          const preHours = preSeconds / 3600;
          
          MockFirebase.db.addCampaignContribution(
            currentUser.email,
            currentUser.username,
            currentUser.block,
            cId,
            totalSecs,
            sessionDateString
          );
          
          const postHours = preHours + (totalSecs / 3600);
          if (preHours < targetHours && postHours >= targetHours) {
            setTimeout(() => {
              playGong();
              alert(`🎉 VICTORY! Our collective SGI campaign has reached 100% of its target! Thank you for your victorious chanting! 🌸`);
            }, 600);
          }
        });
      }
    }
    
    const session = {
      id: Date.now().toString(),
      date: sessionDateString,
      durationSeconds: totalSecs,
      method: 'manual',
      personalTargetIds: [...personalTargetIds],
      personalTargetId: personalTargetId,
      campaignId: primaryCampaignId,
      targetId: personalTargetId // fallback
    };
    
    state.sessions.unshift(session);
    
    // Recalculate states
    // If the logged session is the newest session or logged today, reset the water lastChantedDate
    const isNewest = state.sessions.length === 1 || new Date(session.date) > new Date(state.lastChantedDate);
    
    state.lastNotifiedThreshold = 0; // Reset warning alert state
    state.totalSeconds += totalSecs;
    
    if (state.isDead) {
      updateRevivalProgress(sessionDateString, totalSecs);
    } else {
      state.health = 100;
      if (isNewest) state.lastChantedDate = session.date;
    }
    
    calculateStreak();
    saveState();
    
    // Check for newly unlocked achievements
    const unlockedAny = checkNewAchievements();
    if (!unlockedAny) {
      // Trigger encouragement custom modal if no achievements unlocked
      showEncouragementPopUp();
    }
    
    // Reset fields
    logHours.value = 0;
    logMinutes.value = 15;
    logMinutes.disabled = false;
    logMinutes.title = '';
    setSelectedManualTargetIds([]);
    closeTargetPickerDropdowns();
    if (manualCampaignSelect) manualCampaignSelect.value = '';
    
    alert(`Successfully logged ${hrs}h ${mins}m!`);
    
    // Auto redirect to dashboard
    const navDashboard = document.getElementById('nav-dashboard');
    if (navDashboard) navDashboard.click();
  });
}

  // --- History Log Views Render ---
  function renderHistoryLogs() {
    logsListContainer.innerHTML = '';
    
    if (state.sessions.length === 0) {
      logsListContainer.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-seedling"></i>
          <p>No chanting sessions recorded yet. Start chanting to grow your plant!</p>
        </div>
      `;
      return;
    }
    
    // Group sessions by month (key: YYYY-MM)
    const groups = {};
    const groupOrder = []; // To keep track of month order (newest first)
    
    state.sessions.forEach(session => {
      const date = new Date(session.date);
      if (isNaN(date.getTime())) return;
      
      const year = date.getFullYear();
      const month = date.getMonth(); // 0-11
      const key = `${year}-${String(month + 1).padStart(2, '0')}`;
      
      if (!groups[key]) {
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        groups[key] = {
          label: `${monthNames[month]} ${year}`,
          sessions: [],
          totalDuration: 0
        };
        groupOrder.push(key);
      }
      
      groups[key].sessions.push(session);
      groups[key].totalDuration += session.durationSeconds;
    });
    
    // Sort group keys in descending order (newest first)
    groupOrder.sort((a, b) => b.localeCompare(a));
    
    groupOrder.forEach((key, index) => {
      const group = groups[key];
      const section = document.createElement('div');
      section.className = 'history-month-section';
      
      // First month expanded by default, others collapsed
      if (index > 0) {
        section.classList.add('collapsed');
      }
      
      const totalMinutes = Math.floor(group.totalDuration / 60);
      const gHours = Math.floor(totalMinutes / 60);
      const gMins = totalMinutes % 60;
      const totalHours = gHours > 0 ? `${gHours}h ` : '';
      const totalMins = `${gMins}m`;
      const totalText = `Total: ${totalHours}${totalMins}`;
      
      section.innerHTML = `
        <div class="history-month-header">
          <div class="month-title">
            <span class="toggle-arrow"><i class="fa-solid fa-chevron-down"></i></span>
            <span class="month-name">${group.label}</span>
          </div>
          <div class="month-total">${totalText}</div>
        </div>
        <div class="history-month-body"></div>
      `;
      
      const header = section.querySelector('.history-month-header');
      header.addEventListener('click', () => {
        section.classList.toggle('collapsed');
      });
      
      const body = section.querySelector('.history-month-body');
      
      // Club sessions within this month BY DAY
      const days = {};
      const dayOrder = [];
      
      const now = new Date();
      const todayYMD = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const yest = new Date(Date.now() - 86400000);
      const yestYMD = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, '0')}-${String(yest.getDate()).padStart(2, '0')}`;

      group.sessions.forEach(session => {
        const sDate = new Date(session.date);
        if (isNaN(sDate.getTime())) return;
        const dKey = `${sDate.getFullYear()}-${String(sDate.getMonth() + 1).padStart(2, '0')}-${String(sDate.getDate()).padStart(2, '0')}`;
        
        if (!days[dKey]) {
          days[dKey] = {
            date: sDate,
            key: dKey,
            sessions: [],
            totalDurationSeconds: 0
          };
          dayOrder.push(dKey);
        }
        days[dKey].sessions.push(session);
        days[dKey].totalDurationSeconds += session.durationSeconds;
      });
      
      // Sort days in descending order (newest day first)
      dayOrder.sort((a, b) => b.localeCompare(a));
      
      dayOrder.forEach(dKey => {
        const dayData = days[dKey];
        // Sort sessions in that day descending by time
        dayData.sessions.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        const dayTotalMins = Math.round(dayData.totalDurationSeconds / 60);
        const dayH = Math.floor(dayTotalMins / 60);
        const dayM = dayTotalMins % 60;
        const dayHoursText = dayH > 0 ? `${dayH}h ${dayM}m` : '';
        
        let dayTag = '';
        if (dKey === todayYMD) {
          dayTag = '<span style="font-size: 10px; font-weight: 700; background: var(--primary); color: #fff; padding: 2px 7px; border-radius: 10px; margin-left: 6px;">Today</span>';
        } else if (dKey === yestYMD) {
          dayTag = '<span style="font-size: 10px; font-weight: 600; background: rgba(0,0,0,0.06); color: var(--text-muted); padding: 2px 7px; border-radius: 10px; margin-left: 6px;">Yesterday</span>';
        }
        
        const dayLabel = dayData.date.toLocaleDateString(undefined, { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        });
        
        const isToday = (dKey === todayYMD);
        const dayCard = document.createElement('div');
        dayCard.className = 'history-day-card';
        
        dayCard.innerHTML = `
          <div class="history-day-header">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="day-toggle-arrow" style="font-size: 10px; color: var(--text-muted); transition: transform 0.2s; transform: ${isToday ? 'rotate(0deg)' : 'rotate(-90deg)'};"><i class="fa-solid fa-chevron-down"></i></span>
              <div>
                <div style="display: flex; align-items: center;">
                  <strong style="font-size: 13.5px; color: var(--text-main); font-weight: 700;">${dayLabel}</strong>
                  ${dayTag}
                </div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 1px;">
                  ${dayData.sessions.length} session${dayData.sessions.length > 1 ? 's' : ''}
                </div>
              </div>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 14.5px; font-weight: 800; color: var(--primary);">${dayTotalMins} min</div>
              ${dayHoursText ? `<div style="font-size: 10.5px; color: var(--text-muted); font-weight: 600;">(${dayHoursText})</div>` : ''}
            </div>
          </div>
          <div class="history-day-sessions" style="display: ${isToday ? 'flex' : 'none'}; flex-direction: column; gap: 6px; padding: 8px 10px;"></div>
        `;
        
        const dayHeaderEl = dayCard.querySelector('.history-day-header');
        const daySessionsEl = dayCard.querySelector('.history-day-sessions');
        const dayArrowEl = dayCard.querySelector('.day-toggle-arrow');
        
        dayHeaderEl.addEventListener('click', () => {
          const isCollapsed = daySessionsEl.style.display === 'none';
          daySessionsEl.style.display = isCollapsed ? 'flex' : 'none';
          dayArrowEl.style.transform = isCollapsed ? 'rotate(0deg)' : 'rotate(-90deg)';
        });
        
        dayData.sessions.forEach(session => {
          const sDate = new Date(session.date);
          const timeString = sDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
          const durationMins = (session.durationSeconds / 60).toFixed(0);
          const hoursText = session.durationSeconds >= 3600 ? `${Math.floor(session.durationSeconds / 3600)}h ` : '';
          const minsText = `${durationMins % 60}m`;
          const durationText = `${hoursText}${minsText}`;
          
          let methodIcon = '<i class="fa-regular fa-clock" title="Stopwatch"></i>';
          if (session.method === 'countdown') {
            methodIcon = '<i class="fa-solid fa-hourglass-half" title="Focus Timer"></i>';
          } else if (session.method === 'manual') {
            methodIcon = '<i class="fa-solid fa-pen-to-square" title="Manual Log"></i>';
          }
          
          const sessionTargetIds = Array.isArray(session.personalTargetIds) && session.personalTargetIds.length > 0
            ? session.personalTargetIds
            : (session.personalTargetId ? [session.personalTargetId] : (session.targetId && !String(session.targetId).startsWith('campaign_') ? [session.targetId] : []));
          const sessionTargetNames = sessionTargetIds.map(tid => {
            const tObj = (state.targets || []).find(t => t.id === tid);
            if (tObj) return tObj.text;
            const oObj = (state.karmaObstacles || []).find(o => o.id === tid);
            if (oObj) return oObj.obstacle;
            return null;
          }).filter(Boolean);
          const targetBadgesHtml = sessionTargetNames.length > 0
            ? `<div class="session-targets-badges">${sessionTargetNames.map(n => `<span class="session-target-pill" title="${escapeHTML(n)}"><i class="fa-solid fa-bullseye" style="font-size: 9px;"></i> ${escapeHTML(n)}</span>`).join('')}</div>`
            : '';

          const sessionItem = document.createElement('div');
          sessionItem.className = 'day-session-item';
          
          sessionItem.innerHTML = `
            <div style="display: flex; align-items: flex-start; gap: 8px; min-width: 0; flex: 1;">
              <span style="color: var(--primary); font-size: 13px; margin-top: 2px;">${methodIcon}</span>
              <div style="min-width: 0; flex: 1;">
                <div>
                  <span style="font-weight: 700; color: var(--text-main); font-size: 12.5px;">${durationText}</span>
                  <span style="color: var(--text-muted); font-size: 11px; margin-left: 6px;">at ${timeString}</span>
                </div>
                ${targetBadgesHtml}
              </div>
            </div>
            <button class="btn-delete-log" data-id="${session.id}" title="Delete session" style="background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 4px 6px; font-size: 12px; opacity: 0.65; transition: opacity 0.2s, color 0.2s; flex-shrink: 0;">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          `;
          
          const delBtn = sessionItem.querySelector('.btn-delete-log');
          delBtn.addEventListener('mouseenter', () => { delBtn.style.color = 'var(--accent-danger)'; delBtn.style.opacity = '1'; });
          delBtn.addEventListener('mouseleave', () => { delBtn.style.color = 'var(--text-muted)'; delBtn.style.opacity = '0.65'; });
          delBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const id = session.id;
            if (confirm(`Are you sure you want to delete this chanting session of ${durationText} at ${timeString}? This will adjust your total progress.`)) {
              await deleteChantSession(id);
            }
          });
          
          daySessionsEl.appendChild(sessionItem);
        });
        
        body.appendChild(dayCard);
      });
      
      logsListContainer.appendChild(section);
    });
  }



  // --- Goal Milestone Estimator ---
  function updateMilestoneEstimate() {
    const estimateText = document.getElementById('milestone-estimate-text');
    if (!estimateText) return;

    const decimalHours = state.totalSeconds / 3600;
    const remainingHours = GOAL_HOURS - decimalHours;

    if (remainingHours <= 0) {
      estimateText.textContent = "Goal achieved! Your plant is a Majestic Tree! 🌳";
      return;
    }

    // Calculate hours chattered in the last 7 days
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    let secondsLastWeek = 0;
    state.sessions.forEach(s => {
      const sDate = new Date(s.date);
      if (sDate >= oneWeekAgo && sDate <= now) {
        secondsLastWeek += s.durationSeconds;
      }
    });

    const hoursLastWeek = secondsLastWeek / 3600;

    // Project target date
    if (hoursLastWeek > 0.05) {
      const weeksRemaining = remainingHours / hoursLastWeek;
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + (weeksRemaining * 7));
      
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      const formattedDate = targetDate.toLocaleDateString(undefined, options);
      
      estimateText.textContent = `Est. Tree Date: ${formattedDate} (~${hoursLastWeek.toFixed(1)}h/wk)`;
    } else {
      // Fallback: Check overall average chattered since their first record
      if (state.sessions.length > 0) {
        const dates = state.sessions.map(s => new Date(s.date).getTime());
        const firstDate = Math.min(...dates);
        const daysActive = Math.max(1, Math.ceil((now.getTime() - firstDate) / (24 * 60 * 60 * 1000)));
        const dailyRate = decimalHours / daysActive; // hours per day

        if (dailyRate > 0.01) {
          const daysRemaining = remainingHours / dailyRate;
          const targetDate = new Date();
          targetDate.setDate(targetDate.getDate() + daysRemaining);

          const options = { year: 'numeric', month: 'long', day: 'numeric' };
          const formattedDate = targetDate.toLocaleDateString(undefined, options);
          const weeklyRate = dailyRate * 7;
          estimateText.textContent = `Est. Tree Date: ${formattedDate} (~${weeklyRate.toFixed(1)}h/wk overall)`;
        } else {
          estimateText.textContent = "Est. Tree Date: -- (active chanting needed)";
        }
      } else {
        estimateText.textContent = "Est. Tree Date: -- (chant to calculate)";
      }
    }
  }



  // --- Sky Theme Switcher ---
  function updateSkyTheme() {
    const bgSetting = (state && state.settings && state.settings.skyBackground) ? state.settings.skyBackground : 'diurnal';
    let phase = 'day';
    
    if (bgSetting === 'diurnal') {
      const nowHour = new Date().getHours();
      if (nowHour >= 5 && nowHour < 9) {
        phase = 'sunrise';
      } else if (nowHour >= 9 && nowHour < 17) {
        phase = 'day';
      } else if (nowHour >= 17 && nowHour < 20) {
        phase = 'sunset';
      } else {
        phase = 'night';
      }
    } else {
      phase = bgSetting; // 'rainforest', 'cherryblossoms', 'mountains', 'beach', 'bustlingcity'
    }
    
    document.body.classList.remove(
      'diurnal-sunrise', 'diurnal-day', 'diurnal-sunset', 'diurnal-night',
      'diurnal-rainforest', 'diurnal-cherryblossoms', 'diurnal-mountains', 'diurnal-beach', 'diurnal-bustlingcity'
    );
    document.body.classList.add('diurnal-' + phase);
  }

  async function deleteChantSession(id) {
    const idx = state.sessions.findIndex(s => s.id === id);
    if (idx !== -1) {
      const deleted = state.sessions[idx];
      state.sessions.splice(idx, 1);
      
      // Reduce associated target(s) accumulated time if set
      const fallbackSingleTargetId = deleted.personalTargetId || (deleted.targetId && !String(deleted.targetId).startsWith('campaign_') ? deleted.targetId : null);
      const personalTargetIds = Array.isArray(deleted.personalTargetIds) && deleted.personalTargetIds.length > 0
        ? deleted.personalTargetIds
        : (fallbackSingleTargetId ? [fallbackSingleTargetId] : []);
      const campaignId = deleted.campaignId || (deleted.targetId && String(deleted.targetId).startsWith('campaign_') ? deleted.targetId.replace('campaign_', '') : null);

      personalTargetIds.forEach(tId => {
        const target = state.targets.find(t => t.id === tId);
        if (target) {
          target.accumulatedSeconds = Math.max(0, target.accumulatedSeconds - deleted.durationSeconds);
          if (target.completed && target.type === 'hours' && target.accumulatedSeconds < target.targetSeconds) {
            target.completed = false;
          }
          return;
        }
        if (state.karmaObstacles) {
          const obstacle = state.karmaObstacles.find(o => o.id === tId);
          if (obstacle) {
            obstacle.accumulatedSeconds = Math.max(0, obstacle.accumulatedSeconds - deleted.durationSeconds);
            if (obstacle.completed && obstacle.accumulatedSeconds < (obstacle.targetHours * 3600)) {
              obstacle.completed = false;
            }
          }
        }
      });

      if (campaignId) {
        const currentUser = MockFirebase.auth.getCurrentUser();
        if (currentUser) {
          // Delete matching contribution in Firestore and local mock
          await MockFirebase.db.deleteCampaignContribution(
            currentUser.email,
            campaignId,
            deleted.date,
            deleted.durationSeconds
          );
        }
      }
      
      // Reduce total time if healthy, or reduce revival time if dead
      if (state.isDead) {
        state.revivalSeconds = Math.max(0, state.revivalSeconds - deleted.durationSeconds);
      } else {
        state.totalSeconds = Math.max(0, state.totalSeconds - deleted.durationSeconds);
      }
      
      // Recalculate states
      if (state.sessions.length > 0) {
        state.lastChantedDate = state.sessions[0].date;
      } else {
        state.lastChantedDate = new Date().toISOString();
      }
      
      applyTimeDecay();
      calculateStreak();
      state.dismissedAlerts = []; // Reset dismissed alerts on chanting activity change
      saveState();
      renderHistoryLogs();
    }
  }

  // Clear all history
  if (btnClearHistory) {
    btnClearHistory.addEventListener('click', async () => {
      if (confirm("WARNING: This will delete ALL your chanting history and reset your plant to a seed. Proceed?")) {
        if (confirm("FINAL RECONFIRMATION: Are you completely sure you want to permanently erase all your chanting records? This cannot be undone.")) {
          const currentUser = MockFirebase.auth.getCurrentUser();
          if (currentUser) {
            await MockFirebase.db.clearUserCampaignContributions(currentUser.email);
          }
        
        state.totalSeconds = 0;
        state.health = 100;
        state.isDead = false;
        state.revivalSeconds = 0;
        state.lastChantedDate = new Date().toISOString();
        state.sessions = [];
        state.streak = 0;
        state.dismissedAlerts = [];
        
        // Reset target progress as well
        state.targets.forEach(t => {
          t.accumulatedSeconds = 0;
          t.completed = false;
        });
        
        saveState();
        renderHistoryLogs();
      }
    }
  });
}

  function updateHistoryAnalytics() {
    analyticSessions.textContent = state.sessions.length;
    analyticStreak.textContent = `${state.streak} days`;
    
    if (state.sessions.length === 0) {
      analyticAvgSession.textContent = '0m';
      return;
    }
    
    const sum = state.sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    const avgMins = Math.round((sum / state.sessions.length) / 60);
    if (avgMins >= 60) {
      const h = Math.floor(avgMins / 60);
      const m = avgMins % 60;
      analyticAvgSession.textContent = `${h}h ${m}m`;
    } else {
      analyticAvgSession.textContent = `${avgMins}m`;
    }
  }

  // --- Setting Configurations ---
  if (settingMorningReminder) {
    settingMorningReminder.addEventListener('change', (e) => {
      state.settings.morningReminder = e.target.checked;
      saveState();
    });
  }

  if (settingEveningReminder) {
    settingEveningReminder.addEventListener('change', (e) => {
      state.settings.eveningReminder = e.target.checked;
      saveState();
    });
  }

  if (settingTreeTargetHours) {
    settingTreeTargetHours.addEventListener('change', (e) => {
      const val = Math.max(1, parseInt(e.target.value) || 333);
      state.settings.treeTargetHours = val;
      saveState();
      updateUI();
    });
  }

  if (btnTestGong) {
    btnTestGong.addEventListener('click', () => {
      playGong();
    });
  }

  // --- Notification Permission & Setup Manager ---
  if (btnRequestNotifications) {
    // Set initial button state based on permission
    if (!('Notification' in window)) {
      btnRequestNotifications.textContent = 'Notifications Not Supported';
      btnRequestNotifications.disabled = true;
    } else if (Notification.permission === 'granted') {
      btnRequestNotifications.textContent = 'Notifications Enabled ✓';
      btnRequestNotifications.disabled = true;
    } else if (Notification.permission === 'denied') {
      btnRequestNotifications.textContent = 'Notifications Blocked in Browser';
      btnRequestNotifications.disabled = true;
    }

    btnRequestNotifications.addEventListener('click', () => {
      if (!('Notification' in window)) {
        alert("This browser does not support notifications.");
        return;
      }

      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          btnRequestNotifications.textContent = 'Notifications Enabled ✓';
          btnRequestNotifications.disabled = true;
          alert("Notification permissions granted!");

          const options = {
            body: "Great! Reminders are now set up to keep your virtual plant healthy.",
            icon: "icons/icon-192.png",
            vibrate: [300, 100, 300],
            tag: "daimoku-reminder",
            renotify: true
          };

          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then(reg => {
              reg.showNotification("Daimoku Grow", options);
            });
          } else {
            new Notification("Daimoku Grow", options);
          }
        } else {
          btnRequestNotifications.textContent = 'Notifications Blocked in Browser';
          btnRequestNotifications.disabled = true;
          alert("Notification permissions denied. In-app alerts will still be shown.");
        }
      });
    });
  }

  // Theme Swapper
  themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const themeClass = btn.getAttribute('data-theme');
      state.theme = themeClass;
      document.body.className = themeClass;
      saveState();
    });
  });

  // Pot Customizer Swapper
  const potButtons = document.querySelectorAll('.pot-btn');
  potButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const potStyle = btn.getAttribute('data-pot');
      if (!state.settings) {
        state.settings = { morningReminder: true, eveningReminder: true };
      }
      state.settings.potStyle = potStyle;
      PlantRenderer.setPotStyle(potStyle);
      saveState();
      updateUI();
    });
  });

  // Sky Customizer Swapper
  const skyButtons = document.querySelectorAll('.sky-btn');
  skyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const skyBg = btn.getAttribute('data-sky');
      if (!state.settings) {
        state.settings = { morningReminder: true, eveningReminder: true, potStyle: 'clay', treeTargetHours: 333 };
      }
      state.settings.skyBackground = skyBg;
      saveState();
      updateUI();
    });
  });

  // Helper to draw lotus path on canvas (Universal pure canvas bezier)
  function drawLotusWatermark(canvasCtx, cx, cy, size, color) {
    if (!canvasCtx || !size) return;
    canvasCtx.save();
    canvasCtx.translate(cx, cy);
    const s = size / 24;
    canvasCtx.scale(s, s);
    canvasCtx.translate(-12, -12); // Center of 24x24 path
    canvasCtx.fillStyle = color;
    
    // Draw the main outer petal
    canvasCtx.beginPath();
    canvasCtx.moveTo(12, 3);
    canvasCtx.bezierCurveTo(10, 7, 6, 9, 6, 13);
    canvasCtx.bezierCurveTo(6, 16, 9, 19, 12, 21);
    canvasCtx.bezierCurveTo(15, 19, 18, 16, 18, 13);
    canvasCtx.bezierCurveTo(18, 9, 14, 7, 12, 3);
    canvasCtx.closePath();
    canvasCtx.fill();

    // Draw the inner petal
    canvasCtx.beginPath();
    canvasCtx.moveTo(12, 7);
    canvasCtx.bezierCurveTo(13, 10, 16, 12, 16, 14);
    canvasCtx.bezierCurveTo(16, 16, 14, 18, 12, 18);
    canvasCtx.bezierCurveTo(10, 18, 8, 16, 8, 14);
    canvasCtx.bezierCurveTo(8, 12, 11, 10, 12, 7);
    canvasCtx.closePath();
    canvasCtx.fill();

    canvasCtx.restore();
  }

  // Draw the high-fidelity guidance share card
  function drawShareCard(canvas, quoteText, quoteAuthor) {
    const ctx = canvas.getContext('2d');
    
    // Set fixed resolution for sharing (800x800)
    canvas.width = 800;
    canvas.height = 800;
    
    // Default light theme values
    let bgGradStart = '#fcfbf7'; 
    let bgGradEnd = '#f5f3eb';   
    let textColor = '#2c3e50';   
    let authorColor = '#7f8c8d'; 
    let accentColor = '#8e7a5c'; 
    let lotusColor = 'rgba(142, 122, 92, 0.04)'; 
    let borderGradStart = '#dfd5bf'; 
    let borderGradEnd = '#bfa57a';

    // Apply colors according to theme
    if (document.body.classList.contains('theme-forest-dark')) {
      bgGradStart = '#162416';
      bgGradEnd = '#0b130b';
      textColor = '#e2ebe2';
      authorColor = '#a3cfa3';
      accentColor = '#dfd5bf';
      lotusColor = 'rgba(223, 213, 191, 0.05)';
      borderGradStart = '#5a7a5a';
      borderGradEnd = '#8eb38e';
    } else if (document.body.classList.contains('theme-wood-sand')) {
      bgGradStart = '#fcf9f5';
      bgGradEnd = '#f3e6d8';
      textColor = '#5e432c';
      authorColor = '#a8805f';
      accentColor = '#c48c5a';
      lotusColor = 'rgba(196, 140, 90, 0.04)';
      borderGradStart = '#e6cca8';
      borderGradEnd = '#c48c5a';
    }
    
    // 1. Draw Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 800, 800);
    bgGrad.addColorStop(0, bgGradStart);
    bgGrad.addColorStop(1, bgGradEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 800, 800);
    
    // 2. Draw Translucent Lotus Watermark in center
    drawLotusWatermark(ctx, 400, 400, 320, lotusColor);
    
    // 3. Draw Borders
    // Elegant frame border
    ctx.lineWidth = 4;
    const frameGrad = ctx.createLinearGradient(40, 40, 760, 760);
    frameGrad.addColorStop(0, borderGradStart);
    frameGrad.addColorStop(1, borderGradEnd);
    ctx.strokeStyle = frameGrad;
    ctx.strokeRect(40, 40, 720, 720);
    
    // Thin inner line
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = accentColor + '33'; // 20% opacity accent
    ctx.strokeRect(48, 48, 704, 704);
    
    // Corner notches
    ctx.fillStyle = accentColor;
    const cornerSize = 8;
    ctx.fillRect(38, 38, cornerSize, cornerSize);
    ctx.fillRect(762 - cornerSize/2, 38, cornerSize, cornerSize);
    ctx.fillRect(38, 762 - cornerSize/2, cornerSize, cornerSize);
    ctx.fillRect(762 - cornerSize/2, 762 - cornerSize/2, cornerSize, cornerSize);
    
    // 4. Draw Small Lotus Icon at top
    drawLotusWatermark(ctx, 400, 110, 48, accentColor);
    
    // 5. Wrap text
    let cleanText = quoteText.trim();
    // Wrap with double quotes if not present
    if (!cleanText.startsWith('"')) cleanText = `"${cleanText}`;
    if (!cleanText.endsWith('"')) cleanText = `${cleanText}"`;
    
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    let fontSize = 34;
    if (cleanText.length > 200) fontSize = 28;
    else if (cleanText.length < 100) fontSize = 38;
    
    ctx.font = `italic ${fontSize}px 'Playfair Display', Georgia, serif`;
    
    const maxWidth = 580;
    const lineHeight = fontSize * 1.45;
    
    const words = cleanText.split(' ');
    let lines = [];
    let currentLine = '';
    
    for (let n = 0; n < words.length; n++) {
      let testLine = currentLine + words[n] + ' ';
      let metrics = ctx.measureText(testLine);
      let testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        lines.push(currentLine.trim());
        currentLine = words[n] + ' ';
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine.trim());
    
    // Centering calculation
    const totalTextHeight = lines.length * lineHeight;
    let startY = 400 - (totalTextHeight / 2) + 20; // Offset for top logo
    
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 400, startY + (i * lineHeight));
    }
    
    // 6. Draw Divider Line
    const dividerY = startY + totalTextHeight + 40;
    ctx.beginPath();
    ctx.moveTo(350, dividerY);
    ctx.lineTo(450, dividerY);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // 7. Draw Author
    let cleanAuthor = quoteAuthor.trim();
    if (cleanAuthor.startsWith('—') || cleanAuthor.startsWith('-')) {
      cleanAuthor = cleanAuthor.substring(1).trim();
    }
    ctx.font = "bold 20px 'Outfit', 'Segoe UI', sans-serif";
    ctx.fillStyle = authorColor;
    ctx.fillText(cleanAuthor.toUpperCase(), 400, dividerY + 35);
    
    // 8. Draw App Branding
    ctx.font = "500 13px 'Outfit', 'Segoe UI', sans-serif";
    ctx.fillStyle = authorColor + '99'; // 60% opacity
    ctx.fillText("DAIMOKU GROW GALAXY", 400, 715);
  }

  // Share Guidance Event Listeners
  if (btnShareGuidance) {
    btnShareGuidance.addEventListener('click', () => {
      if (shareModal) {
        shareModal.style.display = 'flex';
        shareModal.classList.remove('hidden');
        
        // Render Guidance Card on Canvas
        const text = guidanceText.textContent;
        const author = guidanceAuthor.textContent || "Daisaku Ikeda";
        drawShareCard(shareCardCanvas, text, author);
      }
    });
  }

  if (btnCloseShare) {
    btnCloseShare.addEventListener('click', () => {
      if (shareModal) {
        shareModal.style.display = 'none';
        shareModal.classList.add('hidden');
      }
    });
  }

  if (btnDownloadShare) {
    btnDownloadShare.addEventListener('click', () => {
      if (shareCardCanvas) {
        const link = document.createElement('a');
        link.download = 'daimoku-guidance.png';
        link.href = shareCardCanvas.toDataURL('image/png');
        link.click();
      }
    });
  }

  // --- Daimoku Count Formatter (333 hours = 1 Million Daimoku) ---
  function formatDaimokuCount(hours, brief = false) {
    if (isNaN(hours) || hours <= 0) return brief ? "0" : "0 Daimoku";
    const daimoku = (hours * 1000000) / 333;
    if (daimoku >= 1000000) {
      const m = daimoku / 1000000;
      const mStr = m >= 10 ? m.toFixed(1) : (m % 1 === 0 ? m.toFixed(0) : m.toFixed(2).replace(/\.?0+$/, ''));
      return brief ? `${mStr}M` : `${mStr}M Daimoku`;
    } else if (daimoku >= 1000) {
      const k = daimoku / 1000;
      const kStr = k >= 10 ? k.toFixed(0) : k.toFixed(1).replace(/\.?0+$/, '');
      return brief ? `${kStr}k` : `${kStr}k Daimoku`;
    } else {
      return brief ? `${Math.round(daimoku)}` : `${Math.round(daimoku)} Daimoku`;
    }
  }

  // Canvas Rounded Rectangle Helper (Fully Sanitized)
  function drawCanvasRoundRect(ctx, x, y, width, height, radius, fill = true, stroke = false) {
    x = Number(x) || 0;
    y = Number(y) || 0;
    width = Math.max(0, Number(width) || 0);
    height = Math.max(0, Number(height) || 0);
    if (width === 0 || height === 0) return;
    
    let r = { tl: 8, tr: 8, br: 8, bl: 8 };
    if (typeof radius === 'number') {
      const val = Math.min(radius, width / 2, height / 2);
      r = { tl: val, tr: val, br: val, bl: val };
    } else if (typeof radius === 'object' && radius !== null) {
      const maxR = Math.min(width / 2, height / 2);
      r = {
        tl: Math.min(Number(radius.tl) || 0, maxR),
        tr: Math.min(Number(radius.tr) || 0, maxR),
        br: Math.min(Number(radius.br) || 0, maxR),
        bl: Math.min(Number(radius.bl) || 0, maxR)
      };
    }

    ctx.beginPath();
    ctx.moveTo(x + r.tl, y);
    ctx.lineTo(x + width - r.tr, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r.tr);
    ctx.lineTo(x + width, y + height - r.br);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r.br, y + height);
    ctx.lineTo(x + r.bl, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r.bl);
    ctx.lineTo(x, y + r.tl);
    ctx.quadraticCurveTo(x, y, x + r.tl, y);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  // Render High-Resolution, Mobile-Optimized Light Campaign Share Cards (Exact match to App Screens)
  function drawCampaignShareCard(canvas, mode = 'status', data) {
    if (!canvas || !data) return;
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const name = String(data.name || 'SGI Victory Campaign');
      const periodStr = String(data.periodStr || 'Active Campaign');
      const globalHours = Math.max(0, Number(data.globalHours) || 0);
      const targetHours = Math.max(1, Number(data.targetHours) || 1665);
      const progressPercent = Math.max(0, Math.min(100, Number(data.progressPercent) || ((globalHours / targetHours) * 100)));
      const progressPercentDisplay = String(data.progressPercentDisplay || `${progressPercent.toFixed(1)}%`);
      const timeLeftText = String(data.timeLeftText || '--');
      const timeLeftSub = String(data.timeLeftSub || 'Campaign active');
      const dailyStrideText = String(data.dailyStrideText || '--');
      const dailyStrideSub = String(data.dailyStrideSub || 'Stride towards victory');
      const estFinishVal = String(data.estFinishVal || '--');
      const estFinishSub = String(data.estFinishSub || 'Target completion');
      const personalHours = Math.max(0, Number(data.personalHours) || 0);
      const userBlock = String(data.userBlock || 'Your');
      const personalPercent = Math.max(0, Number(data.personalPercent) || 0);
      const blockSummaries = (Array.isArray(data.blockSummaries) && data.blockSummaries.length > 0) ? data.blockSummaries : [
        { name: 'Tagore Garden', hours: 0, color: '#e57373', isOwn: true }
      ];

      // Exact mobile aspect ratio (750 x 1150)
      const canvasW = 750;
      const canvasH = 1150;
      canvas.width = canvasW;
      canvas.height = canvasH;

      // App background theme (soft subtle sage gradient)
      const bgGrad = ctx.createLinearGradient(0, 0, 0, canvasH);
      bgGrad.addColorStop(0, '#f8faf7');
      bgGrad.addColorStop(0.5, '#f1f5f0');
      bgGrad.addColorStop(1, '#eaf0e8');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvasW, canvasH);

      // Subtle outer app card container
      ctx.fillStyle = '#f4f7f4';
      drawCanvasRoundRect(ctx, 16, 16, canvasW - 32, canvasH - 32, 28, true, false);
      ctx.strokeStyle = 'rgba(74, 124, 89, 0.2)';
      ctx.lineWidth = 1.5;
      drawCanvasRoundRect(ctx, 16, 16, canvasW - 32, canvasH - 32, 28, false, true);

      // Header Branding
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Small Leaf / App Icon
      ctx.fillStyle = '#2e7d32';
      ctx.font = "bold 14px -apple-system, sans-serif";
      ctx.fillText("🌿  DAIMOKU GROW  •  SGI CAMPAIGN", canvasW / 2, 54);

      // Campaign Name (Large & Bold)
      ctx.fillStyle = '#1b3b22';
      ctx.font = "bold 34px 'Playfair Display', Georgia, serif";
      ctx.fillText(name, canvasW / 2, 94);

      // Period Pill
      ctx.fillStyle = '#ffffff';
      drawCanvasRoundRect(ctx, 175, 122, 400, 32, 16, true, false);
      ctx.strokeStyle = 'rgba(74, 124, 89, 0.25)';
      ctx.lineWidth = 1;
      drawCanvasRoundRect(ctx, 175, 122, 400, 32, 16, false, true);

      ctx.fillStyle = '#4a7c59';
      ctx.font = "600 14px -apple-system, sans-serif";
      ctx.fillText(`📅  Period: ${periodStr}`, canvasW / 2, 138);

      if (mode === 'status') {
        // ==========================================
        // CARD 1: STATUS & PATH TO VICTORY
        // ==========================================

        const topStatY = 176;
        ctx.fillStyle = '#1b3b22';
        ctx.font = "bold 19px -apple-system, sans-serif";
        ctx.fillText(`📊  Total Chanted: ${globalHours.toFixed(1)} hrs (~${formatDaimokuCount(globalHours, true)})`, canvasW / 2, topStatY);

        ctx.fillStyle = '#2e7d32';
        ctx.font = "600 17px -apple-system, sans-serif";
        ctx.fillText(`🎯  Target: ${targetHours} hrs (~${formatDaimokuCount(targetHours, true)})  •  ${progressPercentDisplay}`, canvasW / 2, topStatY + 30);

        // Main White Card Container (Path to Victory)
        const mainCardY = 240;
        const mainCardW = 670;
        const mainCardH = 750;
        const mainCardX = 40;

        ctx.fillStyle = '#ffffff';
        drawCanvasRoundRect(ctx, mainCardX, mainCardY, mainCardW, mainCardH, 24, true, false);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.lineWidth = 1.5;
        drawCanvasRoundRect(ctx, mainCardX, mainCardY, mainCardW, mainCardH, 24, false, true);

        // Path to Victory Header Row
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1b3b22';
        ctx.font = "bold 21px -apple-system, sans-serif";
        ctx.fillText("🏆  PATH TO VICTORY", mainCardX + 28, mainCardY + 42);

        // Days left badge
        const badgeText = timeLeftText.includes('d') ? `${timeLeftText.split(' ')[0]} left` : 'Active';
        ctx.fillStyle = '#f8f4eb';
        drawCanvasRoundRect(ctx, mainCardX + mainCardW - 170, mainCardY + 24, 142, 34, 17, true, false);
        ctx.strokeStyle = '#e0cfa5';
        ctx.lineWidth = 1.2;
        drawCanvasRoundRect(ctx, mainCardX + mainCardW - 170, mainCardY + 24, 142, 34, 17, false, true);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#87510d';
        ctx.font = "bold 14px -apple-system, sans-serif";
        ctx.fillText(`⏳ ${badgeText}`, mainCardX + mainCardW - 99, mainCardY + 41);

        // 3 Giant Tiles (Time Remaining, Daily Stride, Projected Victory)
        const tileX = mainCardX + 22;
        const tileW = mainCardW - 44;
        const tileH = 150;
        const tileGap = 20;
        const startTileY = mainCardY + 80;

        // Tile 1: Time Remaining
        const t1Y = startTileY;
        ctx.fillStyle = '#f9faf7';
        drawCanvasRoundRect(ctx, tileX, t1Y, tileW, tileH, 18, true, false);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.07)';
        ctx.lineWidth = 1.2;
        drawCanvasRoundRect(ctx, tileX, t1Y, tileW, tileH, 18, false, true);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#6a8470';
        ctx.font = "bold 16.5px -apple-system, sans-serif";
        ctx.fillText("⏳  TIME REMAINING", canvasW / 2, t1Y + 34);

        ctx.fillStyle = '#14331c';
        ctx.font = "bold 42px -apple-system, sans-serif";
        ctx.fillText(timeLeftText, canvasW / 2, t1Y + 82);

        ctx.fillStyle = '#55705a';
        ctx.font = "500 16px -apple-system, sans-serif";
        ctx.fillText(timeLeftSub, canvasW / 2, t1Y + 122);

        // Tile 2: Daily Victory Stride (Highlighted Warm Amber Card)
        const t2Y = t1Y + tileH + tileGap;
        ctx.fillStyle = '#fff9ef';
        drawCanvasRoundRect(ctx, tileX, t2Y, tileW, tileH, 18, true, false);
        ctx.strokeStyle = '#e6be78';
        ctx.lineWidth = 2;
        drawCanvasRoundRect(ctx, tileX, t2Y, tileW, tileH, 18, false, true);

        ctx.fillStyle = '#b76e1c';
        ctx.font = "bold 15.5px -apple-system, sans-serif";
        ctx.fillText("🎯  DAILY VICTORY STRIDE", canvasW / 2, t2Y + 34);

        ctx.fillStyle = '#c87a1e';
        ctx.font = "bold 44px -apple-system, sans-serif";
        ctx.fillText(dailyStrideText, canvasW / 2, t2Y + 84);

        ctx.fillStyle = '#87510d';
        ctx.font = "600 16.5px -apple-system, sans-serif";
        ctx.fillText(dailyStrideSub, canvasW / 2, t2Y + 124);

        // Tile 3: Projected Victory
        const t3Y = t2Y + tileH + tileGap;
        ctx.fillStyle = '#f9faf7';
        drawCanvasRoundRect(ctx, tileX, t3Y, tileW, tileH, 18, true, false);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.07)';
        ctx.lineWidth = 1.2;
        drawCanvasRoundRect(ctx, tileX, t3Y, tileW, tileH, 18, false, true);

        ctx.fillStyle = '#6a8470';
        ctx.font = "bold 15px -apple-system, sans-serif";
        ctx.fillText("🏁  PROJECTED VICTORY", canvasW / 2, t3Y + 34);

        ctx.fillStyle = '#14331c';
        ctx.font = "bold 40px -apple-system, sans-serif";
        ctx.fillText(estFinishVal, canvasW / 2, t3Y + 82);

        ctx.fillStyle = '#55705a';
        ctx.font = "500 16px -apple-system, sans-serif";
        ctx.fillText(estFinishSub, canvasW / 2, t3Y + 122);

        // Footer Guidance Quote
        const footerY = 1030;
        ctx.fillStyle = '#3e5c46';
        ctx.font = "italic 16px 'Playfair Display', Georgia, serif";
        ctx.fillText('"Even one daimoku can pervade the entire universe. Resounding daimoku moves everything."', canvasW / 2, footerY);

        ctx.fillStyle = '#b76e1c';
        ctx.font = "bold 13px -apple-system, sans-serif";
        ctx.fillText("DAISAKU IKEDA", canvasW / 2, footerY + 28);

        ctx.fillStyle = '#7a9682';
        ctx.font = "600 12px -apple-system, sans-serif";
        ctx.fillText("DAIMOKU GROW  •  SOKA GAKKAI INTERNATIONAL", canvasW / 2, footerY + 68);

      } else if (mode === 'bucket') {
        // ==========================================
        // CARD 2: GRAND WATER BUCKET & GOAL PROGRESS
        // ==========================================

        const topStatY = 176;
        ctx.fillStyle = '#1b3b22';
        ctx.font = "bold 19px -apple-system, sans-serif";
        ctx.fillText(`🎯  Campaign Target: ${targetHours} hrs (~${formatDaimokuCount(targetHours, true)})`, canvasW / 2, topStatY);

        ctx.fillStyle = '#2e7d32';
        ctx.font = "600 17px -apple-system, sans-serif";
        ctx.fillText(`Total Chanted: ${globalHours.toFixed(1)} hrs (${progressPercentDisplay})  •  ${timeLeftText} Remaining`, canvasW / 2, topStatY + 30);

        // Main White Card Container
        const mainCardY = 240;
        const mainCardW = 670;
        const mainCardH = 750;
        const mainCardX = 40;

        ctx.fillStyle = '#ffffff';
        drawCanvasRoundRect(ctx, mainCardX, mainCardY, mainCardW, mainCardH, 24, true, false);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.lineWidth = 1.5;
        drawCanvasRoundRect(ctx, mainCardX, mainCardY, mainCardW, mainCardH, 24, false, true);

        // Header Row
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1b3b22';
        ctx.font = "bold 22px -apple-system, sans-serif";
        ctx.fillText("🌊  Campaign Victory Bucket", mainCardX + 28, mainCardY + 42);

        // Percentage badge on top right
        ctx.fillStyle = '#e8f5e9';
        drawCanvasRoundRect(ctx, mainCardX + mainCardW - 160, mainCardY + 24, 132, 34, 17, true, false);
        ctx.strokeStyle = '#81c784';
        ctx.lineWidth = 1.2;
        drawCanvasRoundRect(ctx, mainCardX + mainCardW - 160, mainCardY + 24, 132, 34, 17, false, true);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#2e7d32';
        ctx.font = "bold 16px -apple-system, sans-serif";
        ctx.fillText(progressPercentDisplay, mainCardX + mainCardW - 94, mainCardY + 41);

        // --- Grand Glass Bucket Graphic ---
        const bktX = mainCardX + 60;
        const bktY = mainCardY + 80;
        const bktW = 240;
        const bktH = 340;

        // Bucket Handle Arc
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(74, 124, 89, 0.4)';
        ctx.lineWidth = 5;
        ctx.arc(bktX + bktW / 2, bktY + 30, bktW * 0.45, Math.PI, 0);
        ctx.stroke();

        // Bucket Body (Glass background)
        const bktGrad = ctx.createLinearGradient(bktX, bktY, bktX + bktW, bktY + bktH);
        bktGrad.addColorStop(0, 'rgba(235, 245, 255, 0.6)');
        bktGrad.addColorStop(1, 'rgba(215, 235, 250, 0.85)');
        ctx.fillStyle = bktGrad;
        drawCanvasRoundRect(ctx, bktX, bktY, bktW, bktH, { tl: 14, tr: 14, bl: 42, br: 42 }, true, false);

        // Water Fill Level
        const fillFraction = Math.max(0.04, Math.min(1.0, progressPercent / 100));
        const waterH = Math.round(bktH * fillFraction);
        const waterY = bktY + bktH - waterH;

        ctx.save();
        // Clip to bucket container
        ctx.beginPath();
        drawCanvasRoundRect(ctx, bktX, bktY, bktW, bktH, { tl: 14, tr: 14, bl: 42, br: 42 }, false, false);
        ctx.clip();

        // Water Gradient Fill (Vibrant Aqua / Emerald)
        const waterGrad = ctx.createLinearGradient(bktX, waterY, bktX, bktY + bktH);
        waterGrad.addColorStop(0, '#26a69a');
        waterGrad.addColorStop(0.5, '#00897b');
        waterGrad.addColorStop(1, '#004d40');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(bktX, waterY, bktW, waterH);

        // Wave Crest Highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(bktX, waterY, bktW, 6);

        // Water reflection / shine
        const shineGrad = ctx.createLinearGradient(bktX, bktY, bktX + bktW * 0.35, bktY);
        shineGrad.addColorStop(0, 'rgba(255,255,255,0.4)');
        shineGrad.addColorStop(1, 'rgba(255,255,255,0.0)');
        ctx.fillStyle = shineGrad;
        ctx.fillRect(bktX, bktY, bktW * 0.35, bktH);

        ctx.restore();

        // Bucket Glass Outline & Rim
        ctx.strokeStyle = '#4a7c59';
        ctx.lineWidth = 3.5;
        drawCanvasRoundRect(ctx, bktX, bktY, bktW, bktH, { tl: 14, tr: 14, bl: 42, br: 42 }, false, true);

        // Big Percentage inside or across Bucket
        ctx.textAlign = 'center';
        ctx.fillStyle = waterH > bktH * 0.5 ? '#ffffff' : '#14331c';
        ctx.font = "900 44px -apple-system, sans-serif";
        ctx.fillText(progressPercentDisplay, bktX + bktW / 2, bktY + bktH / 2);

        // --- Target Milestone Markers (Right of Bucket) ---
        const markX = bktX + bktW + 30;
        const markW = 280;
        const milestones = [
          { pct: 100, hrs: targetHours, label: "100% Target", icon: "🏆", yOffset: 0.04 },
          { pct: 75, hrs: (targetHours * 0.75).toFixed(0), label: "75% Milestone", icon: "⭐", yOffset: 0.28 },
          { pct: 50, hrs: (targetHours * 0.5).toFixed(0), label: "50% Halfway", icon: "✨", yOffset: 0.52 },
          { pct: 25, hrs: (targetHours * 0.25).toFixed(0), label: "25% Foundation", icon: "🌱", yOffset: 0.76 }
        ];

        milestones.forEach(m => {
          const my = bktY + bktH * m.yOffset;
          const isReached = progressPercent >= m.pct;

          // Milestone Container
          ctx.fillStyle = isReached ? '#ecfdf5' : '#f9faf7';
          drawCanvasRoundRect(ctx, markX, my - 16, markW, 52, 12, true, false);
          ctx.strokeStyle = isReached ? '#10b981' : 'rgba(0,0,0,0.08)';
          ctx.lineWidth = isReached ? 2.2 : 1.2;
          drawCanvasRoundRect(ctx, markX, my - 16, markW, 52, 12, false, true);

          // Milestone Label & Value
          ctx.textAlign = 'left';
          ctx.fillStyle = isReached ? '#2e7d32' : '#334e38';
          ctx.font = "bold 15.5px -apple-system, sans-serif";
          ctx.fillText(`${m.icon}  ${m.label}`, markX + 14, my + 4);

          ctx.textAlign = 'right';
          ctx.fillStyle = isReached ? '#1b5e20' : '#14331c';
          ctx.font = "bold 15px -apple-system, sans-serif";
          ctx.fillText(`${m.hrs} hrs`, markX + markW - 14, my + 4);

          ctx.textAlign = 'left';
          ctx.fillStyle = '#6a8470';
          ctx.font = "600 12.5px -apple-system, sans-serif";
          ctx.fillText(`(~${formatDaimokuCount(Number(m.hrs), true)})`, markX + 34, my + 24);
        });

        // --- Bottom 2 Showcase Stat Cards ---
        const statBoxY = bktY + bktH + 28;
        const statBoxW = (mainCardW - 54) / 2;
        const statBoxH = 125;

        // Stat Box 1: Total Chanted (Highlighted Mint/Emerald)
        ctx.fillStyle = '#f0fdf4';
        drawCanvasRoundRect(ctx, mainCardX + 20, statBoxY, statBoxW, statBoxH + 10, 18, true, false);
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        drawCanvasRoundRect(ctx, mainCardX + 20, statBoxY, statBoxW, statBoxH + 10, 18, false, true);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#166534';
        ctx.font = "bold 14px -apple-system, sans-serif";
        ctx.fillText("💧  DAIMOKU IN BUCKET", mainCardX + 36, statBoxY + 32);

        ctx.fillStyle = '#14532d';
        ctx.font = "900 36px -apple-system, sans-serif";
        ctx.fillText(`${globalHours.toFixed(1)} hrs`, mainCardX + 36, statBoxY + 76);

        ctx.fillStyle = '#15803d';
        ctx.font = "700 15px -apple-system, sans-serif";
        ctx.fillText(`~${formatDaimokuCount(globalHours, true)} Daimoku`, mainCardX + 36, statBoxY + 108);

        // Stat Box 2: Water Remaining (Highlighted Warm Amber/Gold)
        ctx.fillStyle = '#fffbeb';
        drawCanvasRoundRect(ctx, mainCardX + 34 + statBoxW, statBoxY, statBoxW, statBoxH + 10, 18, true, false);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        drawCanvasRoundRect(ctx, mainCardX + 34 + statBoxW, statBoxY, statBoxW, statBoxH + 10, 18, false, true);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#92400e';
        ctx.font = "bold 14px -apple-system, sans-serif";
        ctx.fillText("⏳  REMAINING TO FILL", mainCardX + 50 + statBoxW, statBoxY + 32);

        ctx.fillStyle = '#b45309';
        ctx.font = "900 36px -apple-system, sans-serif";
        ctx.fillText(`${remainingHours.toFixed(1)} hrs`, mainCardX + 50 + statBoxW, statBoxY + 76);

        ctx.fillStyle = '#d97706';
        ctx.font = "700 15px -apple-system, sans-serif";
        ctx.fillText(`~${formatDaimokuCount(remainingHours, true)} Daimoku`, mainCardX + 50 + statBoxW, statBoxY + 108);

        // Footer Guidance Quote
        const footerY = 1030;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#3e5c46';
        ctx.font = "italic 16px 'Playfair Display', Georgia, serif";
        ctx.fillText('"Gathering even small drops creates a mighty ocean of victory."', canvasW / 2, footerY);

        ctx.fillStyle = '#b76e1c';
        ctx.font = "bold 13px -apple-system, sans-serif";
        ctx.fillText("DAISAKU IKEDA", canvasW / 2, footerY + 28);

        ctx.fillStyle = '#7a9682';
        ctx.font = "600 12px -apple-system, sans-serif";
        ctx.fillText("DAIMOKU GROW  •  SOKA GAKKAI INTERNATIONAL", canvasW / 2, footerY + 68);

      } else if (mode === 'leaderboard') {
        // ==========================================
        // CARD 3: SGI BLOCKS LEADERBOARD
        // ==========================================

        // Target Summary Line
        const topStatY = 176;
        ctx.fillStyle = '#1b3b22';
        ctx.font = "bold 19px -apple-system, sans-serif";
        ctx.fillText(`🎯  Campaign Target: ${targetHours} hrs (~${formatDaimokuCount(targetHours, true)})`, canvasW / 2, topStatY);

        ctx.fillStyle = '#2e7d32';
        ctx.font = "600 17px -apple-system, sans-serif";
        ctx.fillText(`Total Chanted: ${globalHours.toFixed(1)} hrs (${progressPercentDisplay})  •  ${timeLeftText} Remaining`, canvasW / 2, topStatY + 30);

        // Main White Card Container (SGI Blocks Leaderboard)
        const mainCardY = 240;
        const mainCardW = 670;
        const mainCardH = 750;
        const mainCardX = 40;

        ctx.fillStyle = '#ffffff';
        drawCanvasRoundRect(ctx, mainCardX, mainCardY, mainCardW, mainCardH, 24, true, false);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.lineWidth = 1.5;
        drawCanvasRoundRect(ctx, mainCardX, mainCardY, mainCardW, mainCardH, 24, false, true);

        // Card Header Row
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1b3b22';
        ctx.font = "bold 23px -apple-system, sans-serif";
        ctx.fillText("📊  SGI Blocks Leaderboard", mainCardX + 28, mainCardY + 44);

        // 5 Spacious Block Rows (Expansive layout without personal box)
        const rowX = mainCardX + 22;
        const rowW = mainCardW - 44;
        const rowH = 100;
        const rowGap = 18;
        const startRowY = mainCardY + 76;
        const maxBHours = Math.max(...blockSummaries.map(b => Number(b.hours) || 0), 1);

        blockSummaries.forEach((b, idx) => {
          const ry = startRowY + idx * (rowH + rowGap);
          const bHours = Math.max(0, Number(b.hours) || 0);
          const relPct = Math.max(0, Math.min(100, Math.round((bHours / maxBHours) * 100)));

          // Tile Container
          if (b.isOwn) {
            ctx.fillStyle = 'rgba(255, 248, 235, 0.9)';
            drawCanvasRoundRect(ctx, rowX, ry, rowW, rowH, 18, true, false);
            ctx.strokeStyle = '#d49b42';
            ctx.lineWidth = 1.8;
            drawCanvasRoundRect(ctx, rowX, ry, rowW, rowH, 18, false, true);
          } else {
            ctx.fillStyle = '#f9faf7';
            drawCanvasRoundRect(ctx, rowX, ry, rowW, rowH, 18, true, false);
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
            ctx.lineWidth = 1.2;
            drawCanvasRoundRect(ctx, rowX, ry, rowW, rowH, 18, false, true);
          }

          // Dot Color Indicator
          ctx.fillStyle = b.color || '#757575';
          ctx.beginPath();
          ctx.arc(rowX + 24, ry + 36, 8, 0, Math.PI * 2);
          ctx.fill();

          // Block Name
          ctx.textAlign = 'left';
          ctx.fillStyle = '#1b3b22';
          ctx.font = "bold 22px -apple-system, sans-serif";
          ctx.fillText(`${b.name || 'Block'} Block`, rowX + 42, ry + 37);

          // Hours Value (Right Aligned, Huge & Bold)
          ctx.textAlign = 'right';
          ctx.fillStyle = '#1b3b22';
          ctx.font = "bold 24px -apple-system, sans-serif";
          ctx.fillText(`${bHours.toFixed(1)} hrs`, rowX + rowW - 24, ry + 37);

          // Full-width Progress Bar underneath (Height 12px)
          const barTrackX = rowX + 22;
          const barTrackY = ry + 66;
          const barTrackW = rowW - 44;
          const barFillW = Math.max(0, Math.min(barTrackW, Math.round((relPct / 100) * barTrackW)));

          ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
          drawCanvasRoundRect(ctx, barTrackX, barTrackY, barTrackW, 12, 6, true, false);

          if (barFillW > 0) {
            ctx.fillStyle = b.color || '#26a69a';
            drawCanvasRoundRect(ctx, barTrackX, barTrackY, barFillW, 12, 6, true, false);
          }
        });

        // Footer Guidance Quote
        const footerY = 1030;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#3e5c46';
        ctx.font = "italic 16px 'Playfair Display', Georgia, serif";
        ctx.fillText('"Resounding daimoku morning and evening gallops through the universe."', canvasW / 2, footerY);

        ctx.fillStyle = '#b76e1c';
        ctx.font = "bold 13px -apple-system, sans-serif";
        ctx.fillText("DAISAKU IKEDA", canvasW / 2, footerY + 28);

        ctx.fillStyle = '#7a9682';
        ctx.font = "600 12px -apple-system, sans-serif";
        ctx.fillText("DAIMOKU GROW  •  SOKA GAKKAI INTERNATIONAL", canvasW / 2, footerY + 68);
      }
    } catch (err) {
      console.error('Error in drawCampaignShareCard:', err);
    }
  }

  // Campaign Share Modal Tab Switcher & Action Listeners
  const campaignShareTabBtns = document.querySelectorAll('.campaign-share-tab-btn');
  campaignShareTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      campaignShareTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentShareMode = btn.getAttribute('data-mode') || 'status';
      if (currentShareCampaignData && campaignShareCardCanvas) {
        drawCampaignShareCard(campaignShareCardCanvas, currentShareMode, currentShareCampaignData);
      }
    });
  });

  if (btnCloseCampaignShare) {
    btnCloseCampaignShare.addEventListener('click', () => {
      if (campaignShareModal) {
        campaignShareModal.style.display = 'none';
        campaignShareModal.classList.add('hidden');
      }
    });
  }

  if (btnDownloadCampaignShare) {
    btnDownloadCampaignShare.addEventListener('click', () => {
      if (campaignShareCardCanvas && currentShareCampaignData) {
        const link = document.createElement('a');
        link.download = `daimoku-campaign-${currentShareCampaignData.id || 'poster'}-${currentShareMode}.png`;
        link.href = campaignShareCardCanvas.toDataURL('image/png');
        link.click();
      }
    });
  }

  if (btnWhatsappShareCampaign) {
    btnWhatsappShareCampaign.addEventListener('click', async () => {
      if (!campaignShareCardCanvas || !currentShareCampaignData) return;
      
      const shareTitle = `${currentShareCampaignData.name} - Daimoku Update`;
      const shareText = `🙏 Daimoku Campaign Update: ${currentShareCampaignData.name}\nTotal Chanted: ${currentShareCampaignData.globalHours.toFixed(1)} / ${currentShareCampaignData.targetHours} hours (~${formatDaimokuCount(currentShareCampaignData.globalHours)} / ${formatDaimokuCount(currentShareCampaignData.targetHours)})\nProgress: ${currentShareCampaignData.progressPercentDisplay}\nKeep chanting for victory! 🌟`;

      if (navigator.share && campaignShareCardCanvas.toBlob) {
        try {
          campaignShareCardCanvas.toBlob(async (blob) => {
            if (!blob) return;
            const file = new File([blob], `campaign-${currentShareCampaignData.id}.png`, { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              try {
                await navigator.share({
                  title: shareTitle,
                  text: shareText,
                  files: [file]
                });
                return;
              } catch (e) {
                if (e.name !== 'AbortError') {
                  console.log("File share error, falling back to download:", e);
                } else {
                  return;
                }
              }
            }
            // Fallback if file sharing not accepted:
            const link = document.createElement('a');
            link.download = `campaign-${currentShareCampaignData.id}.png`;
            link.href = campaignShareCardCanvas.toDataURL('image/png');
            link.click();
          }, 'image/png');
        } catch (err) {
          console.log("Web share error:", err);
          const link = document.createElement('a');
          link.download = `campaign-${currentShareCampaignData.id}.png`;
          link.href = campaignShareCardCanvas.toDataURL('image/png');
          link.click();
        }
      } else {
        const link = document.createElement('a');
        link.download = `campaign-${currentShareCampaignData.id}.png`;
        link.href = campaignShareCardCanvas.toDataURL('image/png');
        link.click();
      }
    });
  }


  // --- Reminder Check Mechanism (12:00 PM and 9:00 PM Checks & Calendar Meeting Checks) ---
  function runNotificationsChecks() {
    const now = new Date();
    const hours = now.getHours();
    
    // Format check string so we don't repeat notifications within the same hour
    const dateTodayStr = now.toISOString().split('T')[0];
    
    // Check Morning Reminder (12:00 PM / Noon onwards)
    if (state.settings.morningReminder && hours >= 12 && hours < 21) {
      // Find if we already checked morning today
      const alreadyChecked = localStorage.getItem(`morning_check_${dateTodayStr}`);
      if (!alreadyChecked) {
        // Has user chanted today (before 12 PM)?
        const chantedToday = state.sessions.some(s => {
          const sDate = new Date(s.date);
          return sDate.toISOString().split('T')[0] === dateTodayStr;
        });
        
        if (!chantedToday) {
          triggerNotification("Morning Chant Reminder", "It's past 12:00 PM! Don't forget to water your plant with morning chanting.");
        }
        localStorage.setItem(`morning_check_${dateTodayStr}`, 'done');
      }
    }

    // Check Evening Reminder (9:00 PM / 21:00 onwards)
    if (state.settings.eveningReminder && hours >= 21) {
      const alreadyChecked = localStorage.getItem(`evening_check_${dateTodayStr}`);
      if (!alreadyChecked) {
        // Has user chanted since noon (12:00 PM) today?
        const chantedSinceNoon = state.sessions.some(s => {
          const sDate = new Date(s.date);
          return sDate.toISOString().split('T')[0] === dateTodayStr && sDate.getHours() >= 12;
        });
        
        if (!chantedSinceNoon) {
          triggerNotification("Evening Chant Reminder", "It's evening! Water your plant with evening chanting to keep it healthy.");
        }
        localStorage.setItem(`evening_check_${dateTodayStr}`, 'done');
      }
    }

    // Check Calendar Meeting Reminders (Eve of meeting at 7:00 PM / 19:00 onwards)
    if (hours >= 19) {
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      const event = CALENDAR_ACTIVITIES_2026[tomorrowStr];
      if (event && event.type === 'meeting') {
        const alreadyChecked = localStorage.getItem(`event_check_${tomorrowStr}`);
        if (!alreadyChecked) {
          triggerNotification(`Meeting Reminder: ${event.title}`, `Reminder: You have a scheduled ${event.title} tomorrow! 📅`);
          localStorage.setItem(`event_check_${tomorrowStr}`, 'done');
        }
      }
    }
  }

  // (triggerNotification is defined in the upper scope)




  // --- Targets & Determinations Manager ---
  
  // Toggle form input hours & deadline visibility
  if (targetTypeSelect) {
    targetTypeSelect.addEventListener('change', (e) => {
      if (e.target.value === 'hours') {
        if (targetHoursInputGroup) targetHoursInputGroup.classList.remove('hidden');
        if (targetDeadlineInputGroup) targetDeadlineInputGroup.classList.remove('hidden');
      } else {
        if (targetHoursInputGroup) targetHoursInputGroup.classList.add('hidden');
        if (targetDeadlineInputGroup) targetDeadlineInputGroup.classList.add('hidden');
      }
    });
  }

  // Submit target form
  if (addTargetForm) {
    addTargetForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = targetText.value.trim();
    const type = targetTypeSelect.value;
    const hours = parseInt(targetHoursInput.value || 10);
    const deadlineVal = targetDeadlineInput ? targetDeadlineInput.value : '';
    
    if (!text) return;
    
    // Prevent setting a target deadline in the past
    if (type === 'hours' && deadlineVal) {
      const now = new Date();
      const lYear = now.getFullYear();
      const lMonth = String(now.getMonth() + 1).padStart(2, '0');
      const lDay = String(now.getDate()).padStart(2, '0');
      const todayLocalYMD = `${lYear}-${lMonth}-${lDay}`;
      
      if (deadlineVal < todayLocalYMD) {
        alert("The target deadline cannot be in the past!");
        return;
      }
    }
    
    const newTarget = {
      id: Date.now().toString(),
      text: text,
      type: type,
      targetSeconds: type === 'hours' ? hours * 3600 : 0,
      accumulatedSeconds: 0,
      completed: false,
      deadline: type === 'hours' && deadlineVal ? deadlineVal : null
    };
    
    state.targets.push(newTarget);
    saveState();
    checkNewAchievements();
    
    // Reset form
    targetText.value = '';
    targetTypeSelect.value = 'none';
    if (targetHoursInputGroup) targetHoursInputGroup.classList.add('hidden');
    if (targetDeadlineInputGroup) targetDeadlineInputGroup.classList.add('hidden');
    if (targetDeadlineInput) targetDeadlineInput.value = '';
    
    renderTargetsList();
    alert("New determination created successfully!");
  });
  }

  // Accumulate time to target
  function accumulateTimeToTarget(targetId, seconds) {
    const target = state.targets.find(t => t.id === targetId);
    if (target && !target.completed) {
      target.accumulatedSeconds += seconds;
      
      // Auto-complete check
      if (target.type === 'hours' && target.accumulatedSeconds >= target.targetSeconds) {
        target.completed = true;
        alert(`Congratulations! You have completed your target: "${target.text}"! 🎉`);
        checkNewAchievements();
      }
      return;
    }
    
    // Check alchemist obstacles
    if (!state.karmaObstacles) state.karmaObstacles = [];
    const obstacle = state.karmaObstacles.find(o => o.id === targetId);
    if (obstacle && !obstacle.completed) {
      obstacle.accumulatedSeconds += seconds;
      
      const targetSecs = obstacle.targetHours * 3600;
      if (obstacle.accumulatedSeconds >= targetSecs) {
        obstacle.completed = true;
        setTimeout(() => {
          const reflection = prompt(`Congratulations! You have alchemized your worry into mission: "${obstacle.obstacle}"! 🎉\n\nPlease record your victory reflection (actual proof testimony):`, "I successfully overcame this obstacle through strong Daimoku!");
          obstacle.reflection = reflection || "Victoriously alchemized!";
          saveState();
          renderAlchemyList();
        }, 500);
      }
    }
  }

  function getSelectedTimerTargetIds() {
    return Array.isArray(selectedTimerTargetIds) ? [...selectedTimerTargetIds] : [];
  }

  function setSelectedTimerTargetIds(ids) {
    selectedTimerTargetIds = Array.isArray(ids) ? [...new Set(ids.filter(Boolean))] : [];
    syncTargetPickerUI('timer');
  }

  function getSelectedManualTargetIds() {
    return Array.isArray(selectedManualTargetIds) ? [...selectedManualTargetIds] : [];
  }

  function setSelectedManualTargetIds(ids) {
    selectedManualTargetIds = Array.isArray(ids) ? [...new Set(ids.filter(Boolean))] : [];
    syncTargetPickerUI('manual');
  }

  function closeTargetPickerDropdowns() {
    if (timerTargetDropdown && timerTargetTrigger) {
      timerTargetDropdown.classList.add('hidden');
      timerTargetTrigger.setAttribute('aria-expanded', 'false');
    }
    if (manualTargetDropdown && manualTargetTrigger) {
      manualTargetDropdown.classList.add('hidden');
      manualTargetTrigger.setAttribute('aria-expanded', 'false');
    }
  }

  function getTargetDisplayLabelById(id) {
    const t = (state.targets || []).find(item => item.id === id);
    if (t) return t.text;
    const o = (state.karmaObstacles || []).find(item => item.id === id);
    if (o) return o.obstacle;
    return null;
  }

  function syncTargetPickerUI(mode) {
    const isTimer = mode === 'timer';
    const trigger = isTimer ? timerTargetTrigger : manualTargetTrigger;
    const dropdown = isTimer ? timerTargetDropdown : manualTargetDropdown;
    const tipId = isTimer ? 'timer-target-pace-tip' : 'manual-target-pace-tip';
    const ids = isTimer ? selectedTimerTargetIds : selectedManualTargetIds;

    if (trigger) {
      const summaryEl = trigger.querySelector('.multi-target-summary');
      if (summaryEl) {
        if (ids.length === 0) {
          summaryEl.textContent = '-- General Chanting (None) --';
        } else if (ids.length === 1) {
          summaryEl.textContent = getTargetDisplayLabelById(ids[0]) || '1 Target Selected';
        } else {
          const names = ids.map(getTargetDisplayLabelById).filter(Boolean);
          summaryEl.textContent = `${ids.length} Targets: ${names.join(', ')}`;
        }
      }
    }

    if (dropdown) {
      const checkboxes = dropdown.querySelectorAll('input[type="checkbox"][data-target-id]');
      checkboxes.forEach(cb => {
        const tid = cb.getAttribute('data-target-id');
        const checked = ids.includes(tid);
        cb.checked = checked;
        const opt = cb.closest('.multi-target-option');
        if (opt) opt.classList.toggle('selected', checked);
      });
    }

    updateTargetPaceHint(mode, tipId);
  }

  function renderTargetPickerDropdown(mode) {
    const isTimer = mode === 'timer';
    const dropdown = isTimer ? timerTargetDropdown : manualTargetDropdown;
    if (!dropdown) return;

    const activeTargets = (state.targets || []).filter(t => !t.completed);
    const activeObstacles = (state.karmaObstacles || []).filter(o => !o.completed);
    const validIds = new Set([...activeTargets.map(t => t.id), ...activeObstacles.map(o => o.id)]);

    if (isTimer) {
      selectedTimerTargetIds = selectedTimerTargetIds.filter(id => validIds.has(id));
    } else {
      selectedManualTargetIds = selectedManualTargetIds.filter(id => validIds.has(id));
    }

    const currentIds = isTimer ? selectedTimerTargetIds : selectedManualTargetIds;
    dropdown.innerHTML = '';

    if (activeTargets.length === 0 && activeObstacles.length === 0) {
      dropdown.innerHTML = '<div style="padding: 10px; font-size: 12px; color: var(--text-muted); text-align: center;">No active determinations or targets yet.</div>';
      syncTargetPickerUI(mode);
      return;
    }

    const actionsBar = document.createElement('div');
    actionsBar.className = 'multi-target-actions';
    actionsBar.innerHTML = `
      <span style="font-size: 10.5px; color: var(--text-muted); font-weight: 600;">Select one or more targets</span>
      <button type="button" class="multi-target-clear-btn">Clear (General)</button>
    `;
    actionsBar.querySelector('.multi-target-clear-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      if (isTimer) {
        setSelectedTimerTargetIds([]);
        if (timerState === 'running' || timerState === 'paused') saveActiveTimer();
      } else {
        setSelectedManualTargetIds([]);
      }
    });
    dropdown.appendChild(actionsBar);

    const buildOption = (id, titleText, metaText) => {
      const label = document.createElement('label');
      label.className = 'multi-target-option' + (currentIds.includes(id) ? ' selected' : '');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.setAttribute('data-target-id', id);
      cb.checked = currentIds.includes(id);
      cb.addEventListener('change', () => {
        const list = isTimer ? selectedTimerTargetIds : selectedManualTargetIds;
        if (cb.checked) {
          if (!list.includes(id)) list.push(id);
        } else {
          const idx = list.indexOf(id);
          if (idx !== -1) list.splice(idx, 1);
        }
        syncTargetPickerUI(mode);
        if (isTimer && (timerState === 'running' || timerState === 'paused')) {
          saveActiveTimer();
        }
      });

      const textWrap = document.createElement('span');
      textWrap.className = 'multi-target-option-text';
      textWrap.textContent = titleText;
      if (metaText) {
        const metaSpan = document.createElement('span');
        metaSpan.className = 'multi-target-option-meta';
        metaSpan.textContent = metaText;
        textWrap.appendChild(metaSpan);
      }

      label.appendChild(cb);
      label.appendChild(textWrap);
      return label;
    };

    if (activeTargets.length > 0) {
      const grp = document.createElement('div');
      grp.className = 'multi-target-group-label';
      grp.textContent = 'Determinations';
      dropdown.appendChild(grp);
      activeTargets.forEach(t => {
        const meta = t.type === 'hours' ? `${(t.accumulatedSeconds / 3600).toFixed(1)}h / ${t.targetSeconds / 3600}h` : 'Ongoing Determination';
        dropdown.appendChild(buildOption(t.id, t.text, meta));
      });
    }

    if (activeObstacles.length > 0) {
      const grp = document.createElement('div');
      grp.className = 'multi-target-group-label';
      grp.textContent = 'Karma Alchemist Vault';
      dropdown.appendChild(grp);
      activeObstacles.forEach(o => {
        const meta = `${(o.accumulatedSeconds / 3600).toFixed(1)}h / ${o.targetHours}h`;
        dropdown.appendChild(buildOption(o.id, o.obstacle, meta));
      });
    }

    syncTargetPickerUI(mode);
  }

  // Populate drop-down selectors
  function populateTargetDropdowns() {
    renderTargetPickerDropdown('timer');
    renderTargetPickerDropdown('manual');
  }

  function formatSingleTargetPaceTip(t) {
    if (!t || t.type !== 'hours') return null;

    if (t.deadline) {
      const deadlineDate = new Date(t.deadline + 'T23:59:59');
      const now = new Date();
      const diffMs = deadlineDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays > 0) {
        const remainingHours = Math.max(0, (t.targetSeconds - t.accumulatedSeconds) / 3600);
        const minutesNeeded = Math.round((remainingHours * 60) / diffDays);

        if (remainingHours <= 0) {
          return { color: '#4caf50', html: `<i class="fa-solid fa-check"></i> Goal reached!` };
        } else if (minutesNeeded > 1440) {
          return { color: 'var(--accent-danger)', html: `<i class="fa-solid fa-triangle-exclamation"></i> Requires >24h/day` };
        } else if (minutesNeeded > 0) {
          const formatMins = minutesNeeded >= 60 ? `${Math.floor(minutesNeeded / 60)}h ${minutesNeeded % 60}m` : `${minutesNeeded}m`;
          const todayStr = new Date().toISOString().split('T')[0];
          const chantedTodaySeconds = state.sessions
            .filter(s => ((Array.isArray(s.personalTargetIds) && s.personalTargetIds.includes(t.id)) || s.personalTargetId === t.id || s.targetId === t.id) && s.date.split('T')[0] === todayStr)
            .reduce((sum, s) => sum + s.durationSeconds, 0);
          const chantedTodayMinutes = Math.round(chantedTodaySeconds / 60);
          const remainingMinutesToday = Math.max(0, minutesNeeded - chantedTodayMinutes);

          if (remainingMinutesToday <= 0) {
            return { color: 'var(--primary)', html: `<i class="fa-solid fa-circle-check"></i> Today's target (${formatMins}) met! 🎉` };
          }
          return { color: 'var(--primary)', html: `<i class="fa-regular fa-clock"></i> Target: ${formatMins}/day (${remainingMinutesToday}m left today)` };
        }
        return null;
      } else {
        const remainingHours = Math.max(0, (t.targetSeconds - t.accumulatedSeconds) / 3600);
        if (remainingHours <= 0) {
          return { color: '#4caf50', html: `<i class="fa-solid fa-check"></i> Completed!` };
        }
        return { color: 'var(--accent-danger)', html: `<i class="fa-solid fa-circle-exclamation"></i> Deadline passed! (${remainingHours.toFixed(1)}h left)` };
      }
    } else {
      const createdTime = parseInt(t.id);
      const daysElapsed = Math.max(1, Math.ceil((Date.now() - createdTime) / (24 * 60 * 60 * 1000)));
      const averageSecondsPerDay = t.accumulatedSeconds / daysElapsed;
      const avgMinutesPerDay = Math.round(averageSecondsPerDay / 60);
      const avgText = avgMinutesPerDay >= 60 ? `${Math.floor(avgMinutesPerDay / 60)}h ${avgMinutesPerDay % 60}m/day` : `${avgMinutesPerDay}m/day`;
      return { color: 'var(--text-muted)', html: `<i class="fa-solid fa-circle-info"></i> Pace: ${avgText} (No deadline set)` };
    }
  }

  function updateTargetPaceHint(modeOrSelectId, tipId) {
    const tip = document.getElementById(tipId);
    if (!tip) return;

    const isTimer = modeOrSelectId === 'timer' || modeOrSelectId === 'timer-personal-select';
    const targetIds = isTimer ? getSelectedTimerTargetIds() : getSelectedManualTargetIds();
    if (!targetIds || targetIds.length === 0) {
      tip.style.display = 'none';
      tip.innerHTML = '';
      return;
    }

    if (targetIds.length === 1) {
      const t = state.targets.find(item => item.id === targetIds[0]);
      const info = formatSingleTargetPaceTip(t);
      if (!info) {
        tip.style.display = 'none';
        tip.innerHTML = '';
        return;
      }
      tip.style.display = 'block';
      tip.style.color = info.color;
      tip.innerHTML = info.html;
      return;
    }

    const lines = [];
    targetIds.forEach(tid => {
      const t = state.targets.find(item => item.id === tid);
      const info = formatSingleTargetPaceTip(t);
      if (t && info) {
        const shortName = t.text.length > 26 ? t.text.slice(0, 26) + '...' : t.text;
        lines.push(`<div style="color:${info.color}; margin-top:2px;"><strong>${escapeHTML(shortName)}:</strong> ${info.html}</div>`);
      }
    });

    if (lines.length === 0) {
      tip.style.display = 'none';
      tip.innerHTML = '';
      return;
    }
    tip.style.display = 'block';
    tip.innerHTML = lines.join('');
  }

  // Render Targets View lists
  function renderTargetsList() {
    activeTargetsList.innerHTML = '';
    completedTargetsList.innerHTML = '';
    
    renderAlchemyList();
    
    const active = state.targets.filter(t => !t.completed);
    const completed = state.targets.filter(t => t.completed);
    
    // 1. Active Targets
    if (active.length === 0) {
      activeTargetsList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-bullseye"></i>
          <p>No active determinations. Set a target to focus your Daimoku!</p>
        </div>
      `;
    } else {
      active.forEach(t => {
        const item = document.createElement('div');
        item.className = 'target-item';
        
        let progressText = "Open-ended target";
        let progressBar = "";
        let plannerText = "";
        
        if (t.type === 'hours') {
          const accHours = (t.accumulatedSeconds / 3600).toFixed(1);
          const tgtHours = (t.targetSeconds / 3600).toFixed(0);
          const percent = Math.min(100, Math.round((t.accumulatedSeconds / t.targetSeconds) * 100));
          progressText = `${accHours} / ${tgtHours} hours chanting`;
          progressBar = `
            <div class="progress-bar-track" style="margin-top: 8px;">
              <div class="progress-bar-fill" style="width: ${percent}%;"></div>
            </div>
          `;
          
          // Calculate average rate
          const createdTime = parseInt(t.id);
          const daysElapsed = Math.max(1, Math.ceil((Date.now() - createdTime) / (24 * 60 * 60 * 1000)));
          const averageSecondsPerDay = t.accumulatedSeconds / daysElapsed;
          const avgMinutesPerDay = Math.round(averageSecondsPerDay / 60);
          
          let avgText = "";
          if (avgMinutesPerDay >= 60) {
            const h = Math.floor(avgMinutesPerDay / 60);
            const m = avgMinutesPerDay % 60;
            avgText = `${h}h ${m}m/day`;
          } else {
            avgText = `${avgMinutesPerDay}m/day`;
          }
          
          // Calculate estimated completion
          let estCompletionText = "Est. Completion: Not started yet";
          if (averageSecondsPerDay > 0) {
            const remainingSeconds = Math.max(0, t.targetSeconds - t.accumulatedSeconds);
            if (remainingSeconds <= 0) {
              estCompletionText = "Goal achieved!";
            } else {
              const daysRemaining = Math.ceil(remainingSeconds / averageSecondsPerDay);
              const estCompletionDate = new Date(Date.now() + daysRemaining * 24 * 60 * 60 * 1000);
              const estDateString = estCompletionDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
              estCompletionText = `Est. Completion: <strong>${estDateString}</strong> at current pace (${avgText})`;
            }
          }
          
          let paceBadge = "";
          if (t.deadline) {
            const deadlineDate = new Date(t.deadline + 'T23:59:59');
            const now = new Date();
            const diffMs = deadlineDate.getTime() - now.getTime();
            const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
            
            if (diffDays > 0) {
              const remainingHours = Math.max(0, (t.targetSeconds - t.accumulatedSeconds) / 3600);
              const minutesNeeded = Math.round((remainingHours * 60) / diffDays);
              
              if (remainingHours <= 0) {
                paceBadge = `
                  <div style="background: rgba(76,175,80,0.08); border: 1px solid rgba(76,175,80,0.2); color: #2e7d32; padding: 6px 10px; border-radius: 8px; font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 6px; margin-top: 6px;">
                    <i class="fa-solid fa-circle-check"></i> Goal reached! Completed in time!
                  </div>
                `;
              } else if (minutesNeeded > 1440) {
                paceBadge = `
                  <div style="background: rgba(217,83,79,0.08); border: 1px solid rgba(217,83,79,0.2); color: var(--accent-danger); padding: 6px 10px; border-radius: 8px; font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 6px; margin-top: 6px;">
                    <i class="fa-solid fa-triangle-exclamation"></i> Requires > 24 hours/day!
                  </div>
                `;
              } else if (minutesNeeded > 0) {
                const formatMins = minutesNeeded >= 60 ? `${Math.floor(minutesNeeded / 60)}h ${minutesNeeded % 60}m` : `${minutesNeeded}m`;
                paceBadge = `
                  <div style="background: var(--primary-light); border: 1px solid rgba(var(--primary-rgb), 0.2); color: var(--primary); padding: 6px 10px; border-radius: 8px; font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 6px; margin-top: 6px; width: 100%;">
                    <i class="fa-regular fa-clock"></i> Chant <strong style="color:var(--text-main); font-weight:700; margin-left: 2px; margin-right: 2px;">${formatMins}/day</strong> to complete in time (by ${t.deadline})
                  </div>
                `;
              }
            } else {
              const remainingHours = Math.max(0, (t.targetSeconds - t.accumulatedSeconds) / 3600);
              if (remainingHours <= 0) {
                paceBadge = `
                  <div style="background: rgba(76,175,80,0.08); border: 1px solid rgba(76,175,80,0.2); color: #2e7d32; padding: 6px 10px; border-radius: 8px; font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 6px; margin-top: 6px;">
                    <i class="fa-solid fa-circle-check"></i> Completed in time!
                  </div>
                `;
              } else {
                paceBadge = `
                  <div style="background: rgba(217,83,79,0.08); border: 1px solid rgba(217,83,79,0.2); color: var(--accent-danger); padding: 6px 10px; border-radius: 8px; font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 6px; margin-top: 6px;">
                    <i class="fa-solid fa-circle-exclamation"></i> Deadline passed! (${remainingHours.toFixed(1)}h left)
                  </div>
                `;
              }
            }
          } else {
            paceBadge = `
              <div style="background: var(--bg-card-header); border: 1px solid var(--border-color); color: var(--text-muted); padding: 6px 10px; border-radius: 8px; font-size: 11px; display: flex; align-items: center; gap: 6px; margin-top: 6px; width: 100%;">
                <i class="fa-solid fa-circle-info"></i> Set a deadline to track daily pace required to complete in time.
              </div>
            `;
          }
          
          plannerText = `
            <div class="target-stats-row" style="display:flex; flex-direction:column; gap:4px; margin-top:6px; font-size:11px; border-top:1px dashed rgba(0,0,0,0.05); padding-top:6px;">
              <span class="est-completion-text" style="color:var(--text-muted); margin-bottom: 2px;"><i class="fa-solid fa-chart-line" style="margin-right:4px;"></i> ${estCompletionText}</span>
              ${paceBadge}
            </div>
          `;
        }
        
        const isEditing = (editingTargetId === t.id);
        item.style.flexDirection = 'column';
        item.style.alignItems = 'stretch';
        item.style.gap = '0';
        
        if (isEditing) {
          item.innerHTML = `
            <div class="edit-target-form" style="display:flex; flex-direction:column; gap:10px; width:100%; padding: 4px;">
              <!-- Goal Text -->
              <div class="form-group" style="margin-bottom:0;">
                <label style="font-size:11px; font-weight:600; color:var(--text-muted); margin-bottom:4px; display:block;"><i class="fa-solid fa-bullseye"></i> Goal / Determination (Pointwise supported)</label>
                <textarea class="edit-target-text-input" rows="3" style="width: 100%; border: 1px solid var(--border-color); border-radius: 8px; padding: 8px 10px; font-size: 13.5px; background: var(--bg-card); color: var(--text-main); font-weight: 500; outline: none; box-sizing: border-box; resize: vertical; min-height: 68px; line-height: 1.45; font-family: inherit;" placeholder="e.g. Family health, pointwise determinations..." required>${escapeHTML(t.text)}</textarea>
              </div>
              
              ${t.type === 'hours' ? `
                <div style="display:flex; gap:10px;">
                  <div style="flex:1;">
                    <label style="font-size:11px; font-weight:600; color:var(--text-muted); margin-bottom:4px; display:block;"><i class="fa-solid fa-clock"></i> Target Hours</label>
                    <input type="number" class="edit-target-hours-input" value="${Math.round(t.targetSeconds / 3600)}" min="1" max="10000" style="width: 100%; border: 1px solid var(--border-color); border-radius: 8px; padding: 8px 10px; font-size: 13.5px; background: var(--bg-card); color: var(--text-main); font-weight: 600; outline: none; box-sizing: border-box;">
                  </div>
                  <div style="flex:1;">
                    <label style="font-size:11px; font-weight:600; color:var(--text-muted); margin-bottom:4px; display:block;"><i class="fa-solid fa-calendar"></i> Deadline Date</label>
                    <input type="date" class="edit-target-deadline-input" value="${t.deadline || ''}" style="width: 100%; border: 1px solid var(--border-color); border-radius: 8px; padding: 8px 10px; font-size: 13.5px; background: var(--bg-card); color: var(--text-main); font-weight: 600; outline: none; box-sizing: border-box;">
                  </div>
                </div>
              ` : ''}
              
              <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px;">
                <button class="btn btn-secondary btn-cancel-target" style="padding: 6px 12px; font-size: 12px; height:auto; margin:0; line-height:1;" data-id="${t.id}"><i class="fa-solid fa-xmark"></i> Cancel</button>
                <button class="btn btn-primary btn-save-target" style="padding: 6px 12px; font-size: 12px; height:auto; margin:0; line-height:1;" data-id="${t.id}"><i class="fa-solid fa-check"></i> Save Details</button>
              </div>
            </div>
          `;
          
          const saveBtn = item.querySelector('.btn-save-target');
          if (saveBtn) {
            saveBtn.addEventListener('click', () => {
              const textInput = item.querySelector('.edit-target-text-input');
              const newText = textInput.value.trim();
              if (!newText) {
                alert("Goal text cannot be empty!");
                return;
              }
              
              let newHours = "";
              let newDeadline = "";
              if (t.type === 'hours') {
                const hoursInput = item.querySelector('.edit-target-hours-input');
                const deadlineInput = item.querySelector('.edit-target-deadline-input');
                newHours = hoursInput.value.trim();
                newDeadline = deadlineInput.value;
              }
              
              updateTargetDetails(t.id, newText, newHours, newDeadline);
            });
          }
          const cancelBtn = item.querySelector('.btn-cancel-target');
          if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
              editingTargetId = null;
              renderTargetsList();
            });
          }
          const editInput = item.querySelector('.edit-target-text-input');
          if (editInput) {
            editInput.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                saveBtn.click();
              } else if (e.key === 'Escape') {
                editingTargetId = null;
                renderTargetsList();
              }
            });
            setTimeout(() => {
              editInput.focus();
              editInput.select();
            }, 50);
          }
        } else {
          const isExpanded = expandedTargetIds.has(t.id);
          
          item.innerHTML = `
            <div class="target-header" style="display:flex; justify-content:space-between; align-items:flex-start; cursor:pointer; width:100%; padding: 4px 0; user-select: none;">
              <div style="display:flex; align-items:flex-start; gap:8px; flex:1; min-width: 0;">
                <i class="fa-solid fa-chevron-right target-chevron" style="font-size:10px; color:var(--text-muted); transition: transform 0.2s; transform: ${isExpanded ? 'rotate(90deg)' : 'rotate(0deg)'}; flex-shrink: 0; margin-top: 5px;"></i>
                <div class="target-title" style="font-weight:600; color:var(--text-main); font-size:13.5px; white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere; line-height: 1.45; flex: 1;">${escapeHTML(t.text)}</div>
              </div>
              ${t.type === 'hours' ? `
                <span style="font-size:10.5px; font-weight:700; background:var(--primary-light); color:var(--primary); padding:2px 8px; border-radius:12px; margin-left:8px; flex-shrink:0;">${Math.min(100, Math.round((t.accumulatedSeconds / t.targetSeconds) * 100))}%</span>
              ` : ''}
            </div>
            
            <div class="target-expandable-content" style="display: ${isExpanded ? 'flex' : 'none'}; flex-direction:column; gap:10px; border-top:1px dashed rgba(0,0,0,0.05); margin-top:8px; padding-top:8px; width:100%;">
              <div style="display:flex; align-items:center; gap:8px;">
                <div class="target-checkbox-container" style="margin:0; flex-shrink:0;">
                  <div class="target-checkbox" title="Mark Completed">
                    <i class="fa-solid fa-check"></i>
                  </div>
                </div>
                <div class="target-content-box" style="flex:1; min-width: 0;">
                  <span class="target-progress-text" style="font-size:11.5px; color:var(--text-main); font-weight:600; display:block;">${progressText}</span>
                  ${progressBar}
                </div>
              </div>
              
              ${plannerText}
              
              <div class="target-actions" style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px; border-top:1px solid rgba(0,0,0,0.02); padding-top:6px;">
                <button class="btn btn-secondary btn-edit-target" data-id="${t.id}" style="padding:4px 10px; font-size:11px; height:auto; margin:0; line-height:1.2; display:flex; align-items:center; gap:4px; border: 1px solid var(--border-color); background:transparent; color:var(--text-main);"><i class="fa-regular fa-pen-to-square"></i> Edit Details</button>
                <button class="btn btn-secondary btn-delete-target" data-id="${t.id}" style="padding:4px 10px; font-size:11px; height:auto; margin:0; line-height:1.2; display:flex; align-items:center; gap:4px; border: 1px solid var(--border-color); background:transparent; color:var(--accent-danger);"><i class="fa-regular fa-trash-can"></i> Delete</button>
              </div>
            </div>
          `;
          
          const header = item.querySelector('.target-header');
          const content = item.querySelector('.target-expandable-content');
          const chevron = item.querySelector('.target-chevron');
          
          header.addEventListener('click', () => {
            const currentExpanded = (content.style.display === 'flex');
            if (currentExpanded) {
              content.style.display = 'none';
              chevron.style.transform = 'rotate(0deg)';
              expandedTargetIds.delete(t.id);
            } else {
              content.style.display = 'flex';
              chevron.style.transform = 'rotate(90deg)';
              expandedTargetIds.add(t.id);
            }
          });
          
          const editBtnEl = item.querySelector('.btn-edit-target');
          if (editBtnEl) {
            editBtnEl.addEventListener('mouseenter', () => { editBtnEl.style.background = 'var(--primary-light)'; editBtnEl.style.color = 'var(--primary)'; });
            editBtnEl.addEventListener('mouseleave', () => { editBtnEl.style.background = 'transparent'; editBtnEl.style.color = 'var(--text-main)'; });
            editBtnEl.addEventListener('click', (e) => {
              e.stopPropagation();
              editingTargetId = t.id;
              renderTargetsList();
            });
          }
          const deleteBtnEl = item.querySelector('.btn-delete-target');
          if (deleteBtnEl) {
            deleteBtnEl.addEventListener('mouseenter', () => { deleteBtnEl.style.background = 'rgba(217,83,79,0.08)'; });
            deleteBtnEl.addEventListener('mouseleave', () => { deleteBtnEl.style.background = 'transparent'; });
            deleteBtnEl.addEventListener('click', (e) => {
              e.stopPropagation();
              deleteTarget(t.id);
            });
          }
          const checkbox = item.querySelector('.target-checkbox');
          if (checkbox) {
            checkbox.addEventListener('click', (e) => {
              e.stopPropagation();
              toggleTargetCompleted(t.id);
            });
          }
        }
        
        activeTargetsList.appendChild(item);
      });
    }
    
    // 2. Completed Targets
    completedTargetsCount.textContent = completed.length;
    if (completed.length === 0) {
      completedTargetsList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-circle-check"></i>
          <p>No completed targets yet. Stay consistent and win!</p>
        </div>
      `;
    } else {
      completed.forEach(t => {
        const item = document.createElement('div');
        item.className = 'target-item completed';
        
        let progressText = "Completed";
        if (t.type === 'hours') {
          progressText = `Completed (${(t.targetSeconds/3600).toFixed(0)}h logged)`;
        }
        
        item.innerHTML = `
          <div class="target-checkbox-container">
            <div class="target-checkbox" title="Reactivate Target">
              <i class="fa-solid fa-check"></i>
            </div>
          </div>
          <div class="target-content-box" style="flex: 1; min-width: 0;">
            <div class="target-title" style="white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere; line-height: 1.45;">${escapeHTML(t.text)}</div>
            <span class="target-progress-text">${progressText}</span>
          </div>
          <button class="btn-delete-target" data-id="${t.id}" title="Delete Target"><i class="fa-regular fa-trash-can"></i></button>
        `;
        
        const checkbox = item.querySelector('.target-checkbox');
        if (checkbox) {
          checkbox.addEventListener('click', () => {
            toggleTargetCompleted(t.id);
          });
        }
        
        const deleteBtn = item.querySelector('.btn-delete-target');
        if (deleteBtn) {
          deleteBtn.addEventListener('click', () => {
            deleteTarget(t.id);
          });
        }
        
        completedTargetsList.appendChild(item);
      });
    }
  }

  function toggleTargetCompleted(id) {
    const target = state.targets.find(t => t.id === id);
    if (target) {
      target.completed = !target.completed;
      saveState();
      renderTargetsList();
      if (target.completed) {
        const unlockedAny = checkNewAchievements();
        if (!unlockedAny) {
          showEncouragementPopUp("Victory achieved on your determination! Your completed targets can be seen below.", "Congratulations on the Victory! 🏆");
        }
      }
    }
  }

  function deleteTarget(id) {
    const t = state.targets.find(target => target.id === id);
    const label = t ? (t.text.length > 50 ? t.text.substring(0, 50) + '...' : t.text) : 'this determination';
    if (confirm(`Are you sure you want to delete determination: "${label}"? This will remove it from your records.`)) {
      state.targets = state.targets.filter(t => t.id !== id);
      saveState();
      renderTargetsList();
    }
  }

  function updateTargetDetails(id, newText, newHours, newDeadline) {
    const target = state.targets.find(t => t.id === id);
    if (target) {
      target.text = newText;
      if (target.type === 'hours') {
        const hrs = parseInt(newHours);
        if (!isNaN(hrs) && hrs >= 1) {
          target.targetSeconds = hrs * 3600;
        }
        
        if (newDeadline) {
          const now = new Date();
          const lYear = now.getFullYear();
          const lMonth = String(now.getMonth() + 1).padStart(2, '0');
          const lDay = String(now.getDate()).padStart(2, '0');
          const todayLocalYMD = `${lYear}-${lMonth}-${lDay}`;
          
          if (newDeadline < todayLocalYMD) {
            alert("The target deadline cannot be in the past!");
            return;
          }
          target.deadline = newDeadline;
        } else {
          target.deadline = null;
        }
      }
      saveState();
      editingTargetId = null;
      renderTargetsList();
      populateTargetDropdowns();
    }
  }

  // Toggle completed targets list collapse
  if (btnToggleCompletedTargets) {
    btnToggleCompletedTargets.addEventListener('click', () => {
      if (completedTargetsCard) completedTargetsCard.classList.toggle('open');
      if (completedTargetsList) completedTargetsList.classList.toggle('collapsed');
    });
  }


  // --- Event Calendar Renderer ---
  let currentCalendarMonth = new Date().getMonth();
  let currentCalendarYear = new Date().getFullYear();
  let selectedDateStr = new Date().toISOString().split('T')[0]; // selected day defaults to today
  
  function getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  }
  
  function getFirstDayOfMonth(year, month) {
    return new Date(year, month, 1).getDay();
  }
  
  function getEventsForDate(dateStr) {
    const events = [];
    const date = new Date(dateStr + 'T12:00:00'); // set noon to avoid timezone shift
    if (isNaN(date.getTime())) return [];
    
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    const dayOfWeek = date.getDay(); // 0 is Sunday, 1 is Monday, etc.
    
    // 1. Recurring Monday Block Alliance Daimoku
    if (dayOfWeek === 1) {
      events.push({
        title: "Monday Block Alliance Daimoku",
        desc: "One (1) Hour Alliance Daimoku at Block level. Keep the rhythm strong!",
        type: "meeting",
        time: "7:00 PM"
      });
    }
    
    // 2. Coordinators' Alliance Daimoku: First Wednesday of the month
    if (dayOfWeek === 3 && day <= 7) {
      events.push({
        title: "Coordinators' Alliance Daimoku",
        desc: "District and Block leaders alliance Daimoku session.",
        type: "meeting",
        time: "7:00 PM"
      });
    }
    
    // 3. Significant SGI Anniversary dates (look up month and day)
    const anniversary = SGI_SIGNIFICANT_DATES.find(d => d.month === month && d.day === day);
    if (anniversary) {
      events.push({
        title: anniversary.title,
        desc: "Significant SGI Anniversary. A day of fresh determination and gratitude.",
        type: "anniversary",
        time: "All Day"
      });
    }
    
    // 4. Specific Friday & Saturday SGI activities (grows with custom events)
    if (CALENDAR_ACTIVITIES_2026[dateStr]) {
      const act = CALENDAR_ACTIVITIES_2026[dateStr];
      events.push({
        title: act.title,
        desc: "Scheduled activities for Friday/Saturday. Check with your block leaders for details.",
        type: act.type || "meeting",
        time: "Evening"
      });
    }
    
    // 5. National Holidays in 2026
    if (year === 2026 && SGI_HOLIDAYS_2026[dateStr]) {
      events.push({
        title: SGI_HOLIDAYS_2026[dateStr],
        desc: "National Holiday.",
        type: "holiday",
        time: "All Day"
      });
    }
    
    // 6. Campaign Periods (Dynamic)
    const activeCampaignsList = MockFirebase.db.getActiveCampaigns();
    const campaignDatesMap = MockFirebase.db.getCampaignDates();
    const targetDateMidnight = new Date(dateStr + 'T00:00:00').getTime();
    
    const campaignsConfig = [
      { id: 'youth_division', name: "Youth Division" },
      { id: 'may_3rd', name: "May 3rd" },
      { id: 'mens_division', name: "Men's Division" },
      { id: 'womens_division', name: "Women's Division" },
      { id: 'july_3rd', name: "July 3rd" },
      { id: 'november_18th', name: "November 18th" }
    ];
    
    let isCampaignPeriod = false;
    let activeCampaignNames = [];
    
    activeCampaignsList.forEach(cid => {
      const dates = campaignDatesMap[cid];
      if (dates && dates.start && dates.end) {
        const startT = new Date(dates.start + 'T00:00:00').getTime();
        const endT = new Date(dates.end + 'T23:59:59').getTime();
        if (targetDateMidnight >= startT && targetDateMidnight <= endT) {
          isCampaignPeriod = true;
          const meta = campaignsConfig.find(m => m.id === cid);
          if (meta) {
            activeCampaignNames.push(meta.name);
          }
        }
      }
    });
    
    if (isCampaignPeriod) {
      const namesStr = activeCampaignNames.join(" & ");
      events.push({
        title: namesStr ? `SGI Campaign (${namesStr})` : "SGI Campaign Period",
        desc: "Block chanting campaigns are active. Log your hours to help grow our collective garden!",
        type: "campaign",
        time: "Ongoing"
      });
    }
    
    // Ramadan & Vacations in 2026 (Static Holiday Highlights)
    if (year === 2026) {
      const dTime = date.getTime();
      // Ramadan: Feb 18 - Mar 19
      const feb18 = new Date("2026-02-18T00:00:00").getTime();
      const mar19 = new Date("2026-03-19T23:59:59").getTime();
      if (dTime >= feb18 && dTime <= mar19) {
        events.push({
          title: "Ramadan Period",
          desc: "Month of spiritual reflection and fasting.",
          type: "holiday",
          time: "Ongoing"
        });
      }
      
      // Summer Vacations: Jun 26 - Aug 29
      const jun26 = new Date("2026-06-26T00:00:00").getTime();
      const aug29 = new Date("2026-08-29T23:59:59").getTime();
      if (dTime >= jun26 && dTime <= aug29) {
        events.push({
          title: "Summer Vacation Period (Tentative)",
          desc: "Summer break vacation period.",
          type: "holiday",
          time: "Ongoing"
        });
      }
    }
    
    // Standardize event times based on day of week for meetings / activities
    events.forEach(e => {
      if (e.type === "meeting") {
        if (dayOfWeek === 1 || dayOfWeek === 3) {
          e.time = "7:00 PM";
        } else if (dayOfWeek === 5 || dayOfWeek === 6) {
          e.time = "11:00 AM";
        }
      }
    });
    
    return events;
  }

  function renderCalendar() {
    const monthYearLabel = document.getElementById('calendar-month-year');
    const daysGrid = document.getElementById('calendar-days-grid');
    if (!monthYearLabel || !daysGrid) return;
    
    daysGrid.innerHTML = '';
    
    const monthNames = [
      "January", "February", "March", "April", "May", "June", 
      "July", "August", "September", "October", "November", "December"
    ];
    
    monthYearLabel.textContent = `${monthNames[currentCalendarMonth]} ${currentCalendarYear}`;
    
    const daysCount = getDaysInMonth(currentCalendarYear, currentCalendarMonth);
    const firstDayIndex = getFirstDayOfMonth(currentCalendarYear, currentCalendarMonth);
    
    // Render blank cells for offset
    for (let i = 0; i < firstDayIndex; i++) {
      const emptyCell = document.createElement('div');
      emptyCell.className = 'calendar-day-cell empty';
      daysGrid.appendChild(emptyCell);
    }
    
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    // Render day cells
    for (let day = 1; day <= daysCount; day++) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day-cell';
      cell.textContent = day;
      
      const dateStr = `${currentCalendarYear}-${(currentCalendarMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      
      if (dateStr === todayStr) {
        cell.classList.add('today');
      }
      
      if (dateStr === selectedDateStr) {
        cell.classList.add('selected');
      }
      
      // Get events on this day to add classes for colored/bold numbers
      const events = getEventsForDate(dateStr);
      if (events.length > 0) {
        let primaryType = null;
        if (events.some(e => e.type === 'meeting')) {
          primaryType = 'meeting';
        } else if (events.some(e => e.type === 'anniversary')) {
          primaryType = 'anniversary';
        } else if (events.some(e => e.type === 'holiday')) {
          primaryType = 'holiday';
        } else if (events.some(e => e.type === 'campaign')) {
          primaryType = 'campaign';
        }
        
        if (primaryType) {
          cell.classList.add(`has-${primaryType}`);
        }
      }
      
      // Check if user chanted on this day
      const hasChanted = state.sessions.some(s => {
        const sDate = new Date(s.date);
        const matchStr = `${sDate.getFullYear()}-${String(sDate.getMonth() + 1).padStart(2, '0')}-${String(sDate.getDate()).padStart(2, '0')}`;
        return matchStr === dateStr;
      });
      
      if (hasChanted) {
        cell.classList.add('chanted');
        const leaf = document.createElement('i');
        leaf.className = 'fa-solid fa-leaf calendar-leaf-icon';
        cell.appendChild(leaf);
      }
      
      cell.addEventListener('click', () => {
        selectedDateStr = dateStr;
        const cells = daysGrid.querySelectorAll('.calendar-day-cell');
        cells.forEach(c => c.classList.remove('selected'));
        cell.classList.add('selected');
        renderSelectedDayEvents();
      });
      
      daysGrid.appendChild(cell);
    }
  }

  function renderSelectedDayEvents() {
    const dayLabel = document.getElementById('selected-day-label');
    const eventsList = document.getElementById('calendar-events-list');
    if (!dayLabel || !eventsList) return;
    
    const selDate = new Date(selectedDateStr + 'T12:00:00');
    dayLabel.textContent = selDate.toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const events = getEventsForDate(selectedDateStr);
    
    // Get chanting sessions on this day
    const daySessions = state.sessions.filter(s => {
      const sDate = new Date(s.date);
      const matchStr = `${sDate.getFullYear()}-${String(sDate.getMonth() + 1).padStart(2, '0')}-${String(sDate.getDate()).padStart(2, '0')}`;
      return matchStr === selectedDateStr;
    });
    
    eventsList.innerHTML = '';
    
    if (events.length === 0 && daySessions.length === 0) {
      eventsList.innerHTML = `
        <div class="empty-state" style="padding: 10px;">
          <i class="fa-regular fa-calendar" style="font-size:24px; color:var(--text-muted); margin-bottom: 6px;"></i>
          <p style="font-size:12px; color:var(--text-muted);">No activities scheduled for this day.</p>
        </div>
      `;
      return;
    }
    
    // Render schedule events
    events.forEach(e => {
      const div = document.createElement('div');
      div.className = `event-item ${e.type}`;
      div.innerHTML = `
        <span class="event-time-badge">${e.time}</span>
        <div class="event-details">
          <span class="event-title">${e.title}</span>
          <span class="event-desc">${e.desc}</span>
        </div>
      `;
      eventsList.appendChild(div);
    });

    // Render chanting sessions
    daySessions.forEach((s, idx) => {
      const div = document.createElement('div');
      div.className = 'event-item chanting';
      
      const totalMins = Math.floor(s.durationSeconds / 60);
      const sh = Math.floor(totalMins / 60);
      const sm = totalMins % 60;
      const durationText = sh > 0 ? `${sh}h ${sm}m` : `${sm}m`;
      const timeStr = new Date(s.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      div.innerHTML = `
        <span class="event-time-badge" style="background-color: var(--primary-light); color: var(--primary); font-weight: bold; display: flex; align-items: center; justify-content: center;">
          <i class="fa-solid fa-leaf"></i>
        </span>
        <div class="event-details">
          <span class="event-title">Daimoku Chanted</span>
          <span class="event-desc">Logged session: <strong>${durationText}</strong> at ${timeStr}</span>
        </div>
      `;
      eventsList.appendChild(div);
    });
  }

  // Bind Calendar Navigation
  const btnCalPrev = document.getElementById('btn-cal-prev');
  const btnCalNext = document.getElementById('btn-cal-next');
  if (btnCalPrev && btnCalNext) {
    btnCalPrev.addEventListener('click', () => {
      currentCalendarMonth--;
      if (currentCalendarMonth < 0) {
        currentCalendarMonth = 11;
        currentCalendarYear--;
      }
      renderCalendar();
    });
    
    btnCalNext.addEventListener('click', () => {
      currentCalendarMonth++;
      if (currentCalendarMonth > 11) {
        currentCalendarMonth = 0;
        currentCalendarYear++;
      }
      renderCalendar();
    });
  }


  // --- Fireworks Particle Engine ---
  let fireworksInterval = null;
  let fireworksCanvas = null;
  let fireworksCtx = null;
  let fireworksParticles = [];
  let fireworksRockets = [];
  
  function initFireworks(canvas) {
    fireworksCanvas = canvas;
    if (!fireworksCanvas) return;
    fireworksCtx = fireworksCanvas.getContext('2d');
    fireworksParticles = [];
    fireworksRockets = [];
    
    // Set resolution to match physical display dimensions
    const rect = fireworksCanvas.getBoundingClientRect();
    fireworksCanvas.width = rect.width || 320;
    fireworksCanvas.height = rect.height || 260;
    
    if (fireworksInterval) clearInterval(fireworksInterval);
    fireworksInterval = setInterval(updateAndDrawFireworks, 1000 / 60);
  }
  
  function stopFireworks() {
    if (fireworksInterval) {
      clearInterval(fireworksInterval);
      fireworksInterval = null;
    }
    if (fireworksCtx && fireworksCanvas) {
      fireworksCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    }
    fireworksCanvas = null;
    fireworksCtx = null;
  }
  
  function spawnFireworkRocket() {
    if (!fireworksCanvas) return;
    const w = fireworksCanvas.width;
    const h = fireworksCanvas.height;
    
    // Start at bottom, fly up to random height in top portion
    const rocket = {
      x: w * 0.2 + Math.random() * (w * 0.6),
      y: h,
      tx: w * 0.15 + Math.random() * (w * 0.7),
      ty: h * 0.15 + Math.random() * (h * 0.45),
      speed: 3 + Math.random() * 3,
      angle: 0,
      color: `hsl(${Math.random() * 360}, 100%, 65%)`
    };
    
    rocket.angle = Math.atan2(rocket.ty - rocket.y, rocket.tx - rocket.x);
    fireworksRockets.push(rocket);
  }
  
  function explodeFirework(x, y, color) {
    const particleCount = 45 + Math.floor(Math.random() * 25);
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3.5;
      fireworksParticles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: color,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.015,
        gravity: 0.04
      });
    }
  }
  
  function updateAndDrawFireworks() {
    if (!fireworksCanvas || !fireworksCtx) return;
    
    const w = fireworksCanvas.width;
    const h = fireworksCanvas.height;
    
    // Smooth trail clear
    fireworksCtx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    fireworksCtx.globalCompositeOperation = 'copy';
    fireworksCtx.fillRect(0, 0, w, h);
    fireworksCtx.globalCompositeOperation = 'source-over';
    
    // Launch logic
    if (Math.random() < 0.035 && fireworksRockets.length < 4) {
      spawnFireworkRocket();
    }
    
    // Rocket updates
    for (let i = fireworksRockets.length - 1; i >= 0; i--) {
      const r = fireworksRockets[i];
      const vx = Math.cos(r.angle) * r.speed;
      const vy = Math.sin(r.angle) * r.speed;
      
      r.x += vx;
      r.y += vy;
      
      fireworksCtx.beginPath();
      fireworksCtx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
      fireworksCtx.fillStyle = r.color;
      fireworksCtx.fill();
      
      const dx = r.tx - r.x;
      const dy = r.ty - r.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 10 || r.y < r.ty || r.y < 0) {
        explodeFirework(r.x, r.y, r.color);
        fireworksRockets.splice(i, 1);
      }
    }
    
    // Particle updates
    for (let i = fireworksParticles.length - 1; i >= 0; i--) {
      const p = fireworksParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.alpha -= p.decay;
      
      if (p.alpha <= 0) {
        fireworksParticles.splice(i, 1);
        continue;
      }
      
      fireworksCtx.save();
      fireworksCtx.globalAlpha = p.alpha;
      fireworksCtx.beginPath();
      fireworksCtx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
      fireworksCtx.fillStyle = p.color;
      fireworksCtx.fill();
      fireworksCtx.restore();
    }
  }

  // --- Campaign Helpers for Navigation Tab Visibility & Auto-Logging ---
  function getActiveCampaignsForUser(user, dateToCheck = null) {
    if (!user) return [];
    const activeList = MockFirebase.db.getActiveCampaigns() || [];
    const campaignDates = MockFirebase.db.getCampaignDates() || {};
    const targetBlocks = MockFirebase.db.getCampaignTargetBlocks() || {};
    const checkTime = dateToCheck ? new Date(dateToCheck).getTime() : Date.now();
    
    return activeList.filter(cId => {
      // Check target block audience
      const targetBlock = targetBlocks[cId] || 'All';
      if (targetBlock !== 'All' && targetBlock.toLowerCase() !== (user.block || '').toLowerCase()) {
        return false;
      }
      // Check start/end dates if set
      const dates = campaignDates[cId];
      if (dates && dates.start && dates.end) {
        const startT = new Date(dates.start + 'T00:00:00').getTime();
        const endT = new Date(dates.end + 'T23:59:59').getTime();
        if (checkTime < startT || checkTime > endT) {
          return false;
        }
      }
      return true;
    });
  }

  function isCampaignActiveToday(campaignId) {
    const activeList = MockFirebase.db.getActiveCampaigns() || [];
    if (!activeList.includes(campaignId)) return false;
    
    const campaignDates = MockFirebase.db.getCampaignDates() || {};
    const dates = campaignDates[campaignId];
    if (dates && dates.start && dates.end) {
      const now = new Date();
      const startT = new Date(dates.start + 'T00:00:00').getTime();
      const endT = new Date(dates.end + 'T23:59:59').getTime();
      const todayTime = now.getTime();
      return todayTime >= startT && todayTime <= endT;
    }
    return true;
  }
  
  function hasActiveCampaignToday() {
    const currentUser = MockFirebase.auth.getCurrentUser();
    if (!currentUser) return false;
    const active = getActiveCampaignsForUser(currentUser);
    return active.length > 0;
  }
  
  function updateCampaignTabVisibility() {
    const navCampaign = document.getElementById('nav-campaign');
    if (!navCampaign) return;
    
    const currentUser = MockFirebase.auth.getCurrentUser();
    if (!currentUser) {
      navCampaign.classList.add('hidden');
      return;
    }
    
    const activeCampaigns = getActiveCampaignsForUser(currentUser);
    if (activeCampaigns.length > 0) {
      navCampaign.classList.remove('hidden');
      triggerCampaignAnnouncement(activeCampaigns[0]);
    } else {
      navCampaign.classList.add('hidden');
      
      // Route user away if they are currently on the hidden campaign view
      const viewCampaign = document.getElementById('view-campaign');
      if (viewCampaign && viewCampaign.classList.contains('active')) {
        const navDashboard = document.getElementById('nav-dashboard');
        if (navDashboard) {
          navDashboard.click();
        }
      }
    }
  }

  function triggerCampaignAnnouncement(campaignId) {
    const key = `daimoku_grow_seen_campaign_${campaignId}`;
    const alreadySeen = localStorage.getItem(key);
    if (alreadySeen) return;

    const campaignNames = MockFirebase.db.getCampaignNames();
    const campaignDates = MockFirebase.db.getCampaignDates();
    const campaignTargetsMap = MockFirebase.db.getCampaignTargets();
    
    const name = campaignNames[campaignId] || "New Campaign";
    const dates = campaignDates[campaignId] || { start: 'TBD', end: 'TBD' };
    const target = campaignTargetsMap[campaignId] || 0;
    
    const modal = document.getElementById('campaign-announcement-modal');
    const titleEl = document.getElementById('campaign-announce-title');
    const durationEl = document.getElementById('campaign-announce-duration');
    const targetEl = document.getElementById('campaign-announce-target');
    
    if (modal && titleEl && durationEl && targetEl) {
      titleEl.textContent = name;
      durationEl.textContent = `${dates.start} to ${dates.end}`;
      targetEl.textContent = `${target} hours`;
      
      modal.style.display = 'flex';
      modal.classList.remove('hidden');
      
      const closeBtn = document.getElementById('btn-close-campaign-announce');
      if (closeBtn) {
        closeBtn.onclick = () => {
          modal.style.display = 'none';
          modal.classList.add('hidden');
          localStorage.setItem(key, 'true');
        };
      }
    }
  }

  // --- Campaign Canvas Animation Loops ---
  const campaignLoops = {};

  function initCampaignBucketCanvas(canvasId, progressPercent, blockSummaries) {
    // Run after a tiny timeout to ensure element exists in DOM
    setTimeout(() => {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      
      if (campaignLoops[canvasId]) {
        cancelAnimationFrame(campaignLoops[canvasId]);
      }
      
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      const w = rect.width || 160;
      const h = rect.height || 220;
      canvas.width = w;
      canvas.height = h;
      
      const bubbles = [];
      const maxBubbles = 15;
      for (let i = 0; i < maxBubbles; i++) {
        bubbles.push({
          x: Math.random() * (w - 20) + 10,
          y: h - Math.random() * (h * (progressPercent / 100)),
          r: 1.0 + Math.random() * 2.2,
          speedY: 0.35 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2
        });
      }
      
      let localWindTime = 0;
      
      function tick() {
        if (!document.getElementById(canvasId)) {
          delete campaignLoops[canvasId];
          return;
        }
        
        localWindTime += 0.035;
        ctx.clearRect(0, 0, w, h);
        
        // Background soft inner glow
        const bgGrad = ctx.createRadialGradient(w/2, h/2, 10, w/2, h/2, w);
        bgGrad.addColorStop(0, 'rgba(255, 255, 255, 0.02)');
        bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0.18)');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);
        
        const totalSeconds = blockSummaries.reduce((sum, b) => sum + b.seconds, 0);
        const fillHeight = h * (progressPercent / 100);
        
        if (fillHeight > 0) {
          let currentBaseY = h;
          const blocksOrder = ['Harmony', 'Faith', 'Courage', 'Compassion', 'Wisdom'];
          
          blocksOrder.forEach((bName, idx) => {
            const b = blockSummaries.find(item => item.name === bName);
            if (!b || b.seconds === 0) return;
            
            const fraction = b.seconds / totalSeconds;
            const layerHeight = fillHeight * fraction;
            const targetY = currentBaseY - layerHeight;
            
            let grad = ctx.createLinearGradient(0, targetY, 0, currentBaseY);
            if (bName === 'Wisdom') {
              grad.addColorStop(0, 'rgba(255, 213, 79, 0.88)');
              grad.addColorStop(1, 'rgba(255, 179, 0, 0.94)');
            } else if (bName === 'Compassion') {
              grad.addColorStop(0, 'rgba(244, 143, 177, 0.88)');
              grad.addColorStop(1, 'rgba(216, 27, 96, 0.94)');
            } else if (bName === 'Courage') {
              grad.addColorStop(0, 'rgba(239, 83, 80, 0.88)');
              grad.addColorStop(1, 'rgba(183, 28, 28, 0.94)');
            } else if (bName === 'Faith') {
              grad.addColorStop(0, 'rgba(66, 165, 245, 0.88)');
              grad.addColorStop(1, 'rgba(13, 71, 161, 0.94)');
            } else if (bName === 'Harmony') {
              grad.addColorStop(0, 'rgba(102, 187, 106, 0.88)');
              grad.addColorStop(1, 'rgba(27, 94, 32, 0.94)');
            }
            
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, currentBaseY);
            for (let x = 0; x <= w; x += 10) {
              const waveHeight = 2.5 * Math.sin(x * 0.05 + localWindTime * 2.0 + idx);
              ctx.lineTo(x, targetY + waveHeight);
            }
            ctx.lineTo(w, currentBaseY);
            ctx.closePath();
            ctx.fill();
            
            currentBaseY = targetY;
          });
          
          // Draw sparkling rising bubbles
          ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
          bubbles.forEach(p => {
            const topLimitY = h - fillHeight;
            p.y -= p.speedY;
            p.x += Math.sin(p.phase + localWindTime) * 0.12;
            
            if (p.y < topLimitY + 4) {
              p.y = h;
              p.x = Math.random() * (w - 20) + 10;
            }
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          });
          
          // Draw sloshing transparent top surface waves
          ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
          ctx.beginPath();
          const topSurfaceY = h - fillHeight;
          ctx.moveTo(0, topSurfaceY);
          for (let x = 0; x <= w; x += 8) {
            const topWave = 3.5 * Math.sin(x * 0.065 + localWindTime * 2.2);
            ctx.lineTo(x, topSurfaceY + topWave);
          }
          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.closePath();
          ctx.fill();
        }
        
        // Glossy reflections
        ctx.save();
        const glossGrad = ctx.createLinearGradient(0, 0, w, 0);
        glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
        glossGrad.addColorStop(0.2, 'rgba(255, 255, 255, 0.06)');
        glossGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
        glossGrad.addColorStop(0.8, 'rgba(255, 255, 255, 0.04)');
        glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
        ctx.fillStyle = glossGrad;
        ctx.fillRect(0, 0, w, h);
        
        // Diagonal highlight glare
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.beginPath();
        ctx.moveTo(w * 0.12, 0);
        ctx.lineTo(w * 0.28, 0);
        ctx.lineTo(w * 0.08, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        
        campaignLoops[canvasId] = requestAnimationFrame(tick);
      }
      
      campaignLoops[canvasId] = requestAnimationFrame(tick);
    }, 50);
  }

  function initCampaignVaseCanvas(canvasId, progressPercent, blockName) {
    // Run after a tiny timeout to ensure element exists in DOM
    setTimeout(() => {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      
      if (campaignLoops[canvasId]) {
        cancelAnimationFrame(campaignLoops[canvasId]);
      }
      
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      const w = rect.width || 220;
      const h = rect.height || 260;
      canvas.width = w;
      canvas.height = h;
      
      // Let's create beautiful petals falling
      const petals = [];
      const maxPetals = 12;
      for (let i = 0; i < maxPetals; i++) {
        petals.push({
          x: Math.random() * w,
          y: -20 - Math.random() * h,
          r: 3 + Math.random() * 4,
          speedY: 0.8 + Math.random() * 1.0,
          speedX: Math.random() * 0.6 - 0.3,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: 0.01 + Math.random() * 0.03,
          color: blockName === 'Wisdom' ? 'rgba(255, 215, 0, 0.7)' : 'rgba(255, 182, 193, 0.7)'
        });
      }
      
      // Floating lotuses
      const lotuses = [
        { x: w * 0.35, y: 0, targetX: w * 0.35, speed: 0.15, phase: 0 },
        { x: w * 0.65, y: 0, targetX: w * 0.65, speed: 0.25, phase: Math.PI }
      ];
      
      let time = 0;
      
      function tick() {
        if (!document.getElementById(canvasId)) {
          delete campaignLoops[canvasId];
          return;
        }
        
        time += 0.025;
        ctx.clearRect(0, 0, w, h);
        
        const cx = w / 2;
        const neckY = h * 0.35;
        const bulbMaxY = h * 0.7;
        const baseY = h * 0.9;
        
        function defineInnerVasePath(ctx) {
          ctx.beginPath();
          ctx.moveTo(cx - w * 0.16, neckY);
          ctx.quadraticCurveTo(cx - w * 0.4, bulbMaxY - h * 0.1, cx - w * 0.36, bulbMaxY);
          ctx.quadraticCurveTo(cx - w * 0.26, baseY, cx - w * 0.2, baseY);
          ctx.lineTo(cx + w * 0.2, baseY);
          ctx.quadraticCurveTo(cx + w * 0.26, baseY, cx + w * 0.36, bulbMaxY);
          ctx.quadraticCurveTo(cx + w * 0.4, bulbMaxY - h * 0.1, cx + w * 0.16, neckY);
          ctx.closePath();
        }
        
        // Draw Vase Background Glow
        ctx.save();
        defineInnerVasePath(ctx);
        const innerVaseBg = ctx.createRadialGradient(cx, bulbMaxY - 20, 10, cx, bulbMaxY - 20, w * 0.4);
        innerVaseBg.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
        innerVaseBg.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
        ctx.fillStyle = innerVaseBg;
        ctx.fill();
        ctx.restore();
        
        // Draw Liquid
        const fillHeight = (baseY - neckY) * (progressPercent / 100);
        const liquidLevelY = baseY - fillHeight;
        
        if (fillHeight > 0) {
          ctx.save();
          defineInnerVasePath(ctx);
          ctx.clip();
          
          const liquidGrad = ctx.createLinearGradient(0, liquidLevelY, 0, baseY);
          if (blockName === 'Wisdom') {
            liquidGrad.addColorStop(0, 'rgba(255, 215, 0, 0.85)');
            liquidGrad.addColorStop(1, 'rgba(184, 134, 11, 0.95)');
          } else {
            liquidGrad.addColorStop(0, 'rgba(0, 150, 136, 0.85)');
            liquidGrad.addColorStop(1, 'rgba(0, 77, 64, 0.95)');
          }
          
          ctx.fillStyle = liquidGrad;
          ctx.beginPath();
          ctx.moveTo(0, baseY + 20);
          for (let x = 0; x <= w; x += 10) {
            const waveY = liquidLevelY + 4 * Math.sin(x * 0.04 + time * 2.2);
            ctx.lineTo(x, waveY);
          }
          ctx.lineTo(w, baseY + 20);
          ctx.closePath();
          ctx.fill();
          
          // Draw floating lotuses
          lotuses.forEach(lotus => {
            lotus.phase += 0.02;
            const lotusX = lotus.targetX + 8 * Math.sin(lotus.phase);
            const lotusY = liquidLevelY + 4 * Math.sin(lotusX * 0.04 + time * 2.2) - 2;
            
            ctx.fillStyle = '#ff80ab';
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            
            ctx.save();
            ctx.translate(lotusX, lotusY);
            
            ctx.beginPath();
            ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#ff4081';
            ctx.beginPath();
            ctx.ellipse(-4, -2, 6, 3, -Math.PI/6, 0, Math.PI * 2);
            ctx.ellipse(4, -2, 6, 3, Math.PI/6, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#f50057';
            ctx.beginPath();
            ctx.ellipse(0, -4, 4, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#ffd600';
            ctx.beginPath();
            ctx.arc(0, -1, 2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
          });
          
          ctx.restore();
        }
        
        // Draw Falling Lotus Petals
        petals.forEach(p => {
          p.y += p.speedY;
          p.x += p.speedX + 0.5 * Math.sin(time + p.rot);
          p.rot += p.rotSpeed;
          
          if (p.y > liquidLevelY && progressPercent > 0) {
            p.y = -20;
            p.x = Math.random() * w;
          } else if (p.y > baseY) {
            p.y = -20;
            p.x = Math.random() * w;
          }
          
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.r);
          ctx.quadraticCurveTo(p.r * 1.5, 0, 0, p.r * 1.5);
          ctx.quadraticCurveTo(-p.r * 1.5, 0, 0, -p.r);
          ctx.fill();
          
          ctx.strokeStyle = 'rgba(255,255,255,0.4)';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(0, -p.r);
          ctx.lineTo(0, p.r * 0.8);
          ctx.stroke();
          
          ctx.restore();
        });
        
        // Draw The Glass/Crystal Vase Container
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 3;
        
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.24, neckY - 12);
        ctx.quadraticCurveTo(cx - w * 0.2, neckY - 4, cx - w * 0.16, neckY);
        ctx.quadraticCurveTo(cx - w * 0.4, bulbMaxY - h * 0.1, cx - w * 0.36, bulbMaxY);
        ctx.quadraticCurveTo(cx - w * 0.26, baseY, cx - w * 0.2, baseY);
        ctx.quadraticCurveTo(cx, baseY + 6, cx + w * 0.2, baseY);
        ctx.quadraticCurveTo(cx + w * 0.26, baseY, cx + w * 0.36, bulbMaxY);
        ctx.quadraticCurveTo(cx + w * 0.4, bulbMaxY - h * 0.1, cx + w * 0.16, neckY);
        ctx.quadraticCurveTo(cx + w * 0.2, neckY - 4, cx + w * 0.24, neckY - 12);
        ctx.quadraticCurveTo(cx, neckY - 18, cx - w * 0.24, neckY - 12);
        ctx.stroke();
        
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(cx, neckY - 12, w * 0.24, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.18, baseY);
        ctx.lineTo(cx - w * 0.18, baseY + 8);
        ctx.quadraticCurveTo(cx, baseY + 14, cx + w * 0.18, baseY + 8);
        ctx.lineTo(cx + w * 0.18, baseY);
        ctx.stroke();
        
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx - w * 0.26, bulbMaxY - 10, w * 0.08, Math.PI * 0.8, Math.PI * 1.3);
        ctx.stroke();
        
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx + w * 0.28, bulbMaxY + 10, w * 0.05, Math.PI * -0.2, Math.PI * 0.3);
        ctx.stroke();
        
        ctx.restore();
        
        // 100% Celebration Golden Lotus
        if (progressPercent >= 100) {
          ctx.save();
          ctx.translate(cx, neckY - 12);
          
          ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
          ctx.shadowBlur = 15 + 5 * Math.sin(time * 3);
          
          ctx.fillStyle = '#ffd700';
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.5;
          
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.quadraticCurveTo(6, -6, 0, 4);
          ctx.quadraticCurveTo(-6, -6, 0, -18);
          ctx.fill();
          ctx.stroke();
          
          ctx.beginPath();
          ctx.moveTo(-2, -14);
          ctx.quadraticCurveTo(-14, -8, -6, 2);
          ctx.quadraticCurveTo(2, -4, -2, -14);
          ctx.fill();
          ctx.stroke();
          
          ctx.beginPath();
          ctx.moveTo(2, -14);
          ctx.quadraticCurveTo(14, -8, 6, 2);
          ctx.quadraticCurveTo(-2, -4, 2, -14);
          ctx.fill();
          ctx.stroke();
          
          ctx.fillStyle = '#ffaa00';
          ctx.beginPath();
          ctx.ellipse(-8, 2, 10, 5, -Math.PI/8, 0, Math.PI*2);
          ctx.ellipse(8, 2, 10, 5, Math.PI/8, 0, Math.PI*2);
          ctx.fill();
          ctx.stroke();
          
          ctx.restore();
        }
        
        campaignLoops[canvasId] = requestAnimationFrame(tick);
      }
      
      tick();
    }, 40);
  }

  // --- Campaign View Dashboard Renderer ---
  function renderCampaignDashboard() {
    const detailsContainer = document.getElementById('campaign-view-details');
    if (!detailsContainer) return;
    
    if (!MockFirebase.db.isCampaignsLoaded() || !MockFirebase.db.isContributionsLoaded()) {
      detailsContainer.innerHTML = `
        <div class="empty-state" style="padding: 40px 20px; text-align: center;">
          <i class="fa-solid fa-spinner fa-spin" style="font-size: 36px; color: var(--primary); margin-bottom: 12px;"></i>
          <p style="font-size: 13px; color: var(--text-muted);">Syncing campaign database...</p>
        </div>
      `;
      stopFireworks();
      return;
    }
    
    const currentUser = MockFirebase.auth.getCurrentUser();
    if (!currentUser) {
      detailsContainer.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-lock"></i>
          <p>Please log in to view and participate in campaigns.</p>
        </div>
      `;
      stopFireworks();
      return;
    }
    
    const activeList = MockFirebase.db.getActiveCampaigns();
    const campaignDates = MockFirebase.db.getCampaignDates();
    const campaignNames = MockFirebase.db.getCampaignNames();
    const targetBlocks = MockFirebase.db.getCampaignTargetBlocks();
    const customCampaigns = MockFirebase.db.getCustomCampaigns();
    
    const allCampaignIds = [...customCampaigns];
    const campaigns = allCampaignIds
      .filter(id => isCampaignActiveToday(id))
      .filter(id => {
        const targetBlock = targetBlocks[id] || 'All';
        return targetBlock === 'All' || targetBlock.toLowerCase() === currentUser.block.toLowerCase();
      })
      .map(id => {
        const name = campaignNames[id] || id;
        return {
          id: id,
          name: name.endsWith("Campaign") ? name : name + " Campaign",
          icon: "fa-bullhorn"
        };
      });
    
    if (campaigns.length === 0) {
      detailsContainer.innerHTML = `
        <div class="empty-state" style="padding: 40px 20px; text-align: center;">
          <i class="fa-solid fa-bullhorn" style="font-size: 36px; color: var(--text-muted); margin-bottom: 12px; opacity: 0.5;"></i>
          <p style="font-size: 13.5px; color: var(--text-muted); font-weight: 600;">No Active Campaigns</p>
          <p style="font-size: 11.5px; color: var(--text-muted); margin-top: 4px; max-width: 280px; margin-left: auto; margin-right: auto; line-height: 1.4;">Active campaigns will appear here once activated by a block administrator in Settings.</p>
        </div>
      `;
      stopFireworks();
      return;
    }
    
    const targets = MockFirebase.db.getCampaignTargets();
    const contributions = MockFirebase.db.getCampaignContributions();
    const blocksList = ['Wisdom', 'Compassion', 'Courage', 'Faith', 'Harmony'];
    
    let htmlContent = '';
    let completedCampaignId = null;
    
    campaigns.forEach(campaign => {
      const selectedCampaignId = campaign.id;
      const campaignContribs = contributions.filter(item => item.campaignId === selectedCampaignId);
      
      const globalSeconds = campaignContribs.reduce((sum, item) => sum + item.durationSeconds, 0);
      const globalHours = globalSeconds / 3600;
      const targetHours = targets[selectedCampaignId] || 100;

      // Trigger 1M / milestone celebration announcement if reached and not yet notified
      if (typeof checkCampaignMilestoneNotification === 'function') {
        checkCampaignMilestoneNotification(selectedCampaignId, globalHours);
      }

      const targetDaimokuStr = formatDaimokuCount(targetHours, true);
      const globalDaimokuStr = formatDaimokuCount(globalHours, true);
      
      const rawPercent = (globalHours / targetHours) * 100;
      let progressPercentDisplay = "0%";
      if (globalHours >= targetHours) {
        progressPercentDisplay = "100%";
      } else if (rawPercent >= 10) {
        progressPercentDisplay = Math.round(rawPercent) + "%";
      } else if (rawPercent > 0) {
        progressPercentDisplay = rawPercent < 1 ? rawPercent.toFixed(1) + "%" : rawPercent.toFixed(1) + "%";
      } else {
        progressPercentDisplay = "0%";
      }
      const progressPercent = Math.min(100, Math.max(globalHours > 0 ? 3 : 0, Math.round(rawPercent)));
      
      const p1Mark = (targetHours / 4).toFixed(0);
      const p2Mark = (targetHours / 2).toFixed(0);
      const p3Mark = (3 * targetHours / 4).toFixed(0);
      const p4Mark = targetHours.toFixed(0);

      const p1Daimoku = formatDaimokuCount(targetHours * 0.25, true);
      const p2Daimoku = formatDaimokuCount(targetHours * 0.50, true);
      const p3Daimoku = formatDaimokuCount(targetHours * 0.75, true);
      const p4Daimoku = formatDaimokuCount(targetHours, true);
      
      const dates = campaignDates[selectedCampaignId] || { start: '', end: '' };
      let periodStr = "No date set";
      if (dates.start && dates.end) {
        const startD = new Date(dates.start + 'T00:00:00');
        const endD = new Date(dates.end + 'T00:00:00');
        periodStr = `${startD.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${endD.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
      }
      
      const blockTotals = {};
      blocksList.forEach(b => {
        blockTotals[b] = 0;
      });
      
      campaignContribs.forEach(item => {
        if (blockTotals[item.block] !== undefined) {
          blockTotals[item.block] += item.durationSeconds;
        }
      });
      
      const blockSummaries = blocksList.map(bName => {
        const seconds = blockTotals[bName];
        const hours = seconds / 3600;
        let color = '#757575';
        if (bName === 'Wisdom') color = '#ffb300';
        else if (bName === 'Compassion') color = '#d81b60';
        else if (bName === 'Courage') color = '#b71c1c';
        else if (bName === 'Faith') color = '#0d47a1';
        else if (bName === 'Harmony') color = '#1b5e20';
        
        return {
          name: bName,
          hours: hours,
          seconds: seconds,
          color: color,
          isOwn: (currentUser && currentUser.block) ? (bName.toLowerCase() === currentUser.block.toLowerCase()) : false
        };
      }).sort((a, b) => b.hours - a.hours);
      
      const maxBlockHours = Math.max(...blockSummaries.map(b => b.hours), 1);
      
      const userEmail = (currentUser && currentUser.email) ? currentUser.email.toLowerCase() : '';
      const personalSeconds = campaignContribs
        .filter(item => (item.userEmail || '').toLowerCase() === userEmail)
        .reduce((sum, item) => sum + item.durationSeconds, 0);
      const personalHours = personalSeconds / 3600;
      
      if (progressPercent >= 100 && !completedCampaignId) {
        completedCampaignId = selectedCampaignId;
      }
      
      // Calculate Est. Completion Date based on start date and daily average rate
      const now = new Date();
      const remainingHours = Math.max(0, targetHours - globalHours);
      
      let estFinishVal = "--";
      let estFinishSub = "Active chanting needed";
      let weeklyRate = 0;
      let dailyRateFormatted = "";
      
      if (globalHours >= targetHours) {
        estFinishVal = "Achieved! 🎉";
        estFinishSub = "Target reached";
      } else if (dates.start) {
        const startD = new Date(dates.start + 'T00:00:00');
        const msActive = now.getTime() - startD.getTime();
        const daysActive = Math.max(1, Math.ceil(msActive / (24 * 60 * 60 * 1000)));
        
        if (msActive < 0) {
          estFinishVal = "Starts Soon";
          estFinishSub = `Starts on ${startD.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
        } else {
          const dailyRate = globalHours / daysActive; // hours per day
          if (dailyRate > 0.01) {
            const daysRemainingPace = Math.ceil(remainingHours / dailyRate);
            const targetDate = new Date();
            targetDate.setDate(targetDate.getDate() + daysRemainingPace);
            
            const options = { month: 'short', day: 'numeric', year: 'numeric' };
            estFinishVal = targetDate.toLocaleDateString(undefined, options);
            weeklyRate = dailyRate * 7;
            
            if (dailyRate >= 1) {
              const h = Math.floor(dailyRate);
              const m = Math.round((dailyRate % 1) * 60);
              dailyRateFormatted = m > 0 ? `${h}h ${m}m/day` : `${h}h/day`;
            } else {
              dailyRateFormatted = `${Math.round(dailyRate * 60)}m/day`;
            }
            
            estFinishSub = `Current pace: ${dailyRateFormatted} (~${weeklyRate.toFixed(1)}h/wk)`;
          } else {
            estFinishVal = "In Progress";
            estFinishSub = "Chant to compute projected finish";
          }
        }
      }
      
      // Calculate Ideal Daily Pace Required to complete target within campaign period
      let idealPaceVal = "--";
      let idealPaceSub = "Set campaign period";
      let timeLeftVal = "--";
      let timeLeftSub = "Set end date";
      let daysLeftBadge = "";
      
      if (globalHours >= targetHours) {
        idealPaceVal = `<span style="color:#2e7d32; font-size:16px;">Goal Reached! 🎯</span>`;
        idealPaceSub = "Target completed in time";
        timeLeftVal = `<span style="color:#2e7d32; font-size:16px;">Goal Reached! 🎉</span>`;
        timeLeftSub = "Completed!";
        daysLeftBadge = "Completed";
      } else if (dates.end) {
        const endD = new Date(dates.end + 'T23:59:59');
        const diffMs = endD.getTime() - now.getTime();
        const daysLeft = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
        
        if (diffMs > 0) {
          const d = Math.floor(diffMs / (1000 * 60 * 60 * 24));
          const h = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const m = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
          
          if (d > 0) {
            timeLeftVal = `${d}d ${h}h <span style="font-size: 11px; font-weight: 600; color: var(--text-muted);">${m}m</span>`;
          } else {
            timeLeftVal = `${h}h ${m}m`;
          }
          const endFormatted = endD.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
          timeLeftSub = `Ends on ${endFormatted}`;
          
          const idealHoursPerDay = remainingHours / Math.max(1, daysLeft);
          const idealDaimokuDay = formatDaimokuCount(idealHoursPerDay, true);
          if (idealHoursPerDay >= 1) {
            const ih = Math.floor(idealHoursPerDay);
            const im = Math.round((idealHoursPerDay % 1) * 60);
            idealPaceVal = im > 0 ? `${ih}h ${im}m <span style="font-size: 11px; font-weight: 600; color: var(--text-muted);">/ day</span>` : `${ih}h <span style="font-size: 11px; font-weight: 600; color: var(--text-muted);">/ day</span>`;
          } else {
            const im = Math.max(1, Math.round(idealHoursPerDay * 60));
            idealPaceVal = `${im} mins <span style="font-size: 11px; font-weight: 600; color: var(--text-muted);">/ day</span>`;
          }
          idealPaceSub = `~${idealDaimokuDay}/day needed for victory`;
          daysLeftBadge = `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`;
        } else {
          timeLeftVal = `<span style="color:var(--accent-danger); font-size:15px;">Period Ended</span>`;
          timeLeftSub = "Campaign finished";
          idealPaceVal = `<span style="color:var(--accent-danger); font-size:15px;">Deadline Passed</span>`;
          idealPaceSub = `${remainingHours.toFixed(1)}h remaining`;
          daysLeftBadge = "Deadline passed";
        }
      } else {
        idealPaceVal = "--";
        idealPaceSub = "Set end date in Settings";
        timeLeftVal = "--";
        timeLeftSub = "Ongoing campaign";
        daysLeftBadge = "Ongoing";
      }
      
      const targetBlock = targetBlocks[selectedCampaignId] || 'All';

      // Store shareable payload for this campaign
      campaignShareDataMap[selectedCampaignId] = {
        id: selectedCampaignId,
        name: campaign.name,
        targetBlock: targetBlock,
        periodStr: periodStr,
        globalHours: globalHours,
        targetHours: targetHours,
        progressPercent: progressPercent,
        progressPercentDisplay: progressPercentDisplay,
        timeLeftText: timeLeftVal.replace(/<[^>]*>/g, '').trim(),
        timeLeftSub: timeLeftSub,
        dailyStrideText: idealPaceVal.replace(/<[^>]*>/g, '').trim(),
        dailyStrideSub: idealPaceSub,
        estFinishVal: estFinishVal.replace(/<[^>]*>/g, '').trim(),
        estFinishSub: estFinishSub,
        daysLeftBadge: daysLeftBadge,
        blockSummaries: blockSummaries,
        personalHours: personalHours,
        userBlock: (currentUser && currentUser.block) ? currentUser.block : 'Member',
        personalPercent: Math.round((personalHours / Math.max(blockSummaries.find(b => b.isOwn)?.hours || 1, 0.001)) * 100)
      };
      
      let visualHtml = '';
      if (targetBlock !== 'All') {
        visualHtml = `
          <!-- The Great Treasure Vase of Wisdom -->
          <div class="vase-wrapper" style="position: relative; display: flex; justify-content: center; align-items: center; margin: 30px auto 10px auto; width: 100%; max-width: 320px;">
            <div class="vase-container" style="position: relative; width: 220px; height: 260px;">
              <canvas id="campaign-vase-canvas-${selectedCampaignId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 1; display: block;"></canvas>
              <div class="vase-progress-value" style="font-size: 26px; font-weight: 800; color: #ffffff; text-shadow: 0 2px 10px rgba(0,0,0,0.65), 0 0 15px rgba(255,193,7,0.45); pointer-events: none; z-index: 6; position: absolute; top: 58%; left: 50%; transform: translate(-50%, -50%); transition: all 0.3s ease;">${progressPercentDisplay}</div>
            </div>
            
            <!-- Fireworks Celebration Overlay Canvas -->
            <canvas id="fireworks-canvas-${selectedCampaignId}" class="fireworks-canvas"></canvas>
          </div>
        `;
      } else {
        visualHtml = `
          <!-- Grand Glass Bucket Visual Card -->
          <div class="grand-bucket-wrapper" style="position: relative; display: flex; justify-content: center; align-items: center; margin: 30px auto 10px auto; width: 100%; max-width: 320px;">
            <div class="grand-bucket-container" style="position: relative; width: 160px; height: 220px; margin-right: 40px;">
              <div class="grand-bucket-handle" style="position: absolute; top: -24px; left: 5px; width: 150px; height: 80px; border: 3px solid var(--text-muted); border-bottom: none; border-radius: 75px 75px 0 0; pointer-events: none; z-index: 1; opacity: 0.35;"></div>
              <div class="grand-glass-bucket" style="width: 100%; height: 100%; background: rgba(255, 255, 255, 0.03); border: 3px solid rgba(255, 255, 255, 0.28); border-top: 1.5px solid rgba(255, 255, 255, 0.5); border-radius: 8px 8px 36px 36px; position: relative; overflow: hidden; box-shadow: 0 16px 36px rgba(0,0,0,0.2), inset 0 4px 15px rgba(255,255,255,0.1), inset 0 -10px 25px rgba(0,0,0,0.1); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); z-index: 2;">
                <!-- HTML5 Canvas liquid renderer -->
                <canvas id="campaign-bucket-canvas-${selectedCampaignId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 1; display: block;"></canvas>
                <div class="grand-bucket-progress-value" style="font-size: 26px; font-weight: 800; color: #ffffff; text-shadow: 0 2px 10px rgba(0,0,0,0.65), 0 0 15px rgba(255,255,255,0.25); pointer-events: none; z-index: 6; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); transition: all 0.3s ease;">${progressPercentDisplay}</div>
              </div>
              
              <!-- Dynamic Target Markers Overlaid with Hours & Daimoku Count -->
              <div class="bucket-target-markers">
                <div class="bucket-marker-line ${globalHours >= (targetHours * 0.25) ? 'filled' : ''}" style="bottom: 25%;">
                  <span class="bucket-marker-label">${p1Mark}h · ${p1Daimoku} (25%)</span>
                </div>
                <div class="bucket-marker-line ${globalHours >= (targetHours * 0.5) ? 'filled' : ''}" style="bottom: 50%;">
                  <span class="bucket-marker-label">${p2Mark}h · ${p2Daimoku} (50%)</span>
                </div>
                <div class="bucket-marker-line ${globalHours >= (targetHours * 0.75) ? 'filled' : ''}" style="bottom: 75%;">
                  <span class="bucket-marker-label">${p3Mark}h · ${p3Daimoku} (75%)</span>
                </div>
                <div class="bucket-marker-line ${globalHours >= targetHours ? 'filled' : ''}" style="bottom: 98%;">
                  <span class="bucket-marker-label">${p4Mark}h · ${p4Daimoku} (100%)</span>
                </div>
              </div>
            </div>
            
            <!-- Fireworks Celebration Overlay Canvas -->
            <canvas id="fireworks-canvas-${selectedCampaignId}" class="fireworks-canvas"></canvas>
          </div>
        `;
      }
      
      htmlContent += `
        <div class="card campaign-view-card active-campaign-container" style="margin-bottom: 24px; padding: 20px; border: var(--border); border-radius: 16px; background: var(--bg-card);">
          <div class="campaign-title-row" style="display:flex; flex-direction:column; gap:4px; margin-bottom: 16px; border-bottom: 1px solid rgba(0,0,0,0.05); padding-bottom: 10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; width:100%; flex-wrap:wrap; gap:6px;">
              <div style="display:flex; align-items:center; gap:10px;">
                <span class="campaign-header-icon" style="font-size:20px; color:var(--primary);"><i class="fa-solid ${campaign.icon || 'fa-bullhorn'}"></i></span>
                <h3 style="margin:0; font-family:var(--font-serif); font-size:20px; color:var(--text-main);">${campaign.name}</h3>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                ${targetBlock !== 'All' ? `<span style="background:rgba(255,215,0,0.12); color:#ffaa00; font-size:10px; font-weight:700; padding:4px 10px; border-radius:20px; border:1px solid rgba(255,215,0,0.25);"><i class="fa-solid fa-users"></i> ${targetBlock} Block</span>` : ''}
                <button class="btn-share-campaign" data-campaign-id="${selectedCampaignId}" title="Share Campaign Poster"><i class="fa-solid fa-share-nodes"></i> Share Card</button>
              </div>
            </div>
            <div class="campaign-period-badge" style="font-size: 11.5px; color: var(--text-muted); font-weight: 500; margin-left: 30px; margin-top: 2px;">
              <i class="fa-regular fa-calendar-days" style="margin-right: 4px;"></i> <strong>Period:</strong> ${periodStr}
            </div>
          </div>
          
          ${visualHtml}
          
          <div class="campaign-dates-desc" style="text-align: center; margin-top: 14px; margin-bottom: 6px; display: flex; flex-direction: column; gap: 4px; align-items: center;">
            <div style="font-size: 14.5px; color: var(--text-main); font-weight: 700;">
              <i class="fa-solid fa-calculator" style="color: var(--primary); margin-right: 5px;"></i> Total Chanted: <span style="color: var(--primary);">${globalHours.toFixed(1)} hrs</span> <span style="font-size: 12.5px; color: var(--text-muted); font-weight: 600;">(~${globalDaimokuStr} Daimoku)</span>
            </div>
            <div style="font-size: 13px; color: var(--text-muted); font-weight: 600;">
              <i class="fa-solid fa-bullseye" style="color: #e65100; margin-right: 4px;"></i> Target: <strong style="color: var(--text-main);">${targetHours} hrs</strong> (~${targetDaimokuStr} Daimoku) &nbsp;•&nbsp; <strong style="color: var(--primary);">${progressPercentDisplay}</strong>
            </div>
          </div>

          <!-- Highlighted Path to Victory & Countdown Showcase Card -->
          <div style="margin-top: 14px;">
              <button class="btn btn-primary btn-share-campaign btn-card-direct-share" data-campaign-id="${selectedCampaignId}" style="width: 100%; height: 46px; display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 700; font-size: 14px; border-radius: 12px; box-shadow: 0 4px 14px rgba(46,125,50,0.25); cursor: pointer;">
                <i class="fa-solid fa-share-nodes"></i> Share Campaign Card
              </button>
            </div>
            <div class="campaign-pace-highlight-card">
            <div class="campaign-pace-header">
              <div class="campaign-pace-title">
                <span style="background: var(--primary); color: #fff; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; box-shadow: 0 2px 6px rgba(var(--primary-rgb), 0.4);">
                  <i class="fa-solid fa-trophy"></i>
                </span>
                <span>Path to Victory</span>
              </div>
              <span style="font-size: 11px; font-weight: 700; color: var(--primary); background: rgba(var(--primary-rgb), 0.12); border: 1px solid rgba(var(--primary-rgb), 0.25); padding: 3px 9px; border-radius: 12px; display: flex; align-items: center; gap: 4px;">
                <i class="fa-regular fa-clock"></i> ${daysLeftBadge}
              </span>
            </div>

            <div class="campaign-pace-grid">
              <!-- Box 1 (Left): Time Remaining Countdown -->
              <div class="campaign-pace-box">
                <div class="campaign-pace-label">
                  <i class="fa-solid fa-hourglass-half" style="color: var(--primary);"></i> Time Remaining
                </div>
                <div class="campaign-pace-val-large" style="font-size: 17px; margin-top: 2px;">
                  ${timeLeftVal}
                </div>
                <div class="campaign-pace-sub">
                  ${timeLeftSub}
                </div>
              </div>

              <!-- Box 2 (Center): Daily Victory Stride (Primary Highlight) -->
              <div class="campaign-pace-box primary-highlight">
                <div class="campaign-pace-label">
                  <i class="fa-solid fa-fire" style="color: #ff9800;"></i> Daily Victory Stride
                </div>
                <div class="campaign-pace-val-large" style="color: var(--primary); font-size: 18px;">
                  ${idealPaceVal}
                </div>
                <div class="campaign-pace-sub">
                  ${idealPaceSub}
                </div>
              </div>

              <!-- Box 3 (Right): Projected Victory Date -->
              <div class="campaign-pace-box">
                <div class="campaign-pace-label">
                  <i class="fa-regular fa-calendar-check" style="color: var(--primary);"></i> Projected Victory
                </div>
                <div class="campaign-pace-val-large" style="font-size: 16px; margin-top: 2px;">
                  ${estFinishVal}
                </div>
                <div class="campaign-pace-sub">
                  ${estFinishSub}
                </div>
              </div>
            </div>
          </div>

          <!-- SGI Blocks Contribution Leaderboard -->
          <div class="card campaign-leaderboard-card">
            <h3 class="leaderboard-title"><i class="fa-solid fa-ranking-star"></i> SGI Blocks Leaderboard</h3>
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${blockSummaries.map(b => {
                const relPercent = Math.min(100, Math.round((b.hours / maxBlockHours) * 100));
                return `
                  <div class="block-row ${b.isOwn ? 'own-block' : ''}">
                    <div class="block-meta" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:nowrap; gap:8px;">
                      <div style="display:flex; align-items:center; gap:8px; min-width:0; flex-shrink:1;">
                        <span style="width: 10px; height: 10px; border-radius: 50%; background: ${b.color}; display: inline-block; flex-shrink: 0;"></span>
                        <strong style="color: var(--text-main); font-size: 13px; white-space: nowrap;">${b.name} Block${b.isOwn ? ' <span class="block-badge" style="background: rgba(38,166,154,0.18); color: #26a69a; font-size: 9px; padding: 2px 6px; border-radius: 6px; font-weight: 700; margin-left: 4px; vertical-align: middle; white-space: nowrap; display: inline-block; flex-shrink: 0;">Your Block</span>' : ''}</strong>
                      </div>
                      <span style="font-size: 13.5px; font-weight: 700; color: var(--text-main); white-space: nowrap; flex-shrink: 0;">${b.hours.toFixed(1)} hrs</span>
                    </div>
                    <div class="block-progress-track" style="background: rgba(255,255,255,0.05); height: 8px; border-radius: 4px; overflow: hidden; margin-top: 6px;">
                      <div class="block-progress-fill" style="width: ${relPercent}%; background: ${b.color}; height: 100%; border-radius: 4px; transition: width 0.5s ease;"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            
            <!-- Personal Campaign Contribution Info Box -->
            <div class="personal-campaign-contribution" style="margin-top: 14px; padding: 12px 14px; border: 1px dashed rgba(var(--primary-rgb), 0.35); border-radius: 12px; background: rgba(var(--primary-rgb), 0.04); display: flex; flex-direction: column; gap: 8px; width: 100%; box-sizing: border-box;">
              <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                <span class="personal-contrib-label" style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: var(--text-main);">
                  <i class="fa-solid fa-hands-praying" style="color: var(--primary); font-size: 14px;"></i>
                  <span>Your Personal Contribution</span>
                </span>
                <span class="personal-contrib-value" style="color: var(--primary); font-weight: 800; font-size: 14px; margin-left: 12px; white-space: nowrap;">${personalHours.toFixed(1)} hrs</span>
              </div>
              <div class="block-progress-track" style="background: rgba(0, 0, 0, 0.08); height: 8px; border-radius: 4px; overflow: hidden; width: 100%; position: relative;">
                <div class="block-progress-fill" style="width: ${Math.min(100, Math.max(personalHours > 0 ? 3 : 0, Math.round((personalHours / Math.max(blockSummaries.find(b => b.isOwn)?.hours || 1, 1)) * 100)))}%; background: var(--primary); height: 100%; border-radius: 4px; transition: width 0.4s ease;"></div>
              </div>
              <div style="font-size: 11px; color: var(--text-muted); text-align: right; font-weight: 500;">
                (${Math.round((personalHours / Math.max(blockSummaries.find(b => b.isOwn)?.hours || 0.001, 0.001)) * 100)}% of your block's total)
              </div>
            </div>
          </div>

          <!-- Block Coordinator Portal (On-Behalf Daimoku Entry) -->
          ${(currentUser.isCoordinator || currentUser.isAdmin) ? `
            <div class="card coordinator-portal-card" style="margin-top: 16px; padding: 16px; border: 1.5px dashed rgba(46, 125, 50, 0.45); border-radius: 14px; background: rgba(46, 125, 50, 0.04);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px solid rgba(46, 125, 50, 0.15); padding-bottom: 8px; flex-wrap: nowrap; gap: 8px;">
                <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                  <span style="background: #2e7d32; color: #fff; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0;">
                    <i class="fa-solid fa-clipboard-user"></i>
                  </span>
                  <h4 style="margin: 0; font-size: 13.5px; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Coordinator Portal</h4>
                </div>
                <span style="background: rgba(46, 125, 50, 0.15); color: #2e7d32; font-size: 10.5px; font-weight: 700; padding: 4px 8px; border-radius: 12px; white-space: nowrap; flex-shrink: 0;">
                  <i class="fa-solid fa-users"></i> ${currentUser.block} Block
                </span>
              </div>
              
              <p style="margin: 0 0 12px 0; font-size: 11.5px; color: var(--text-muted); line-height: 1.45;">
                Log collective or on-behalf Daimoku hours for members who cannot use the app directly. These hours will add to your block's campaign total without affecting your personal garden stats.
              </p>
              
              <form class="coordinator-bulk-entry-form" data-campaign-id="${selectedCampaignId}" style="display: flex; flex-direction: column; gap: 10px;">
                <div style="width: 100%;">
                  <label style="font-size: 11px; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 4px;">
                    On Behalf of (Member Name / Note)
                  </label>
                  <input type="text" class="coord-member-name" placeholder="e.g. Mrs. Sharma / Sunday Meeting" required style="width: 100%; padding: 9px 12px; border-radius: 8px; border: var(--border); background: var(--accent-cream); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                </div>
                
                <div style="display: flex; gap: 8px; width: 100%; flex-wrap: wrap;">
                  <div style="flex: 1; min-width: 75px;">
                    <label style="font-size: 11px; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 4px;">
                      Hours
                    </label>
                    <input type="number" min="0" max="10000" class="coord-hours-input" placeholder="0" value="0" style="width: 100%; padding: 9px 10px; border-radius: 8px; border: var(--border); background: var(--accent-cream); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                  </div>
                  
                  <div style="flex: 1; min-width: 75px;">
                    <label style="font-size: 11px; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 4px;">
                      Minutes (0-59)
                    </label>
                    <input type="number" min="0" max="59" class="coord-minutes-input" placeholder="0" value="0" style="width: 100%; padding: 9px 10px; border-radius: 8px; border: var(--border); background: var(--accent-cream); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                  </div>
                  
                  <div style="flex: 1.2; min-width: 120px;">
                    <label style="font-size: 11px; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 4px;">
                      Date (Past or Today)
                    </label>
                    <input type="date" class="coord-date-input" value="${new Date().toISOString().split('T')[0]}" max="${new Date().toISOString().split('T')[0]}" required style="width: 100%; padding: 9px 10px; border-radius: 8px; border: var(--border); background: var(--accent-cream); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
                  </div>
                </div>
                
                <button type="submit" class="btn btn-primary" style="width: 100%; height: 42px; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 13.5px; font-weight: 700; border-radius: 10px; margin-top: 4px;">
                  <i class="fa-solid fa-plus-circle"></i> Submit Bulk Hours for Block
                </button>
              </form>
              
              <!-- Recent Coordinator Entries Table -->
              <div class="coordinator-entries-list" style="margin-top: 14px; border-top: 1px dashed rgba(46,125,50,0.2); padding-top: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <span style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">
                    <i class="fa-solid fa-list-check" style="color: #2e7d32; margin-right: 4px;"></i> On-Behalf Submissions (${currentUser.block} Block):
                  </span>
                </div>
                ${(() => {
                  const userBlock = (currentUser && currentUser.block ? currentUser.block : '').toLowerCase();
                  const coordEntries = campaignContribs.filter(c => c.isCoordinatorEntry && (c.block || '').toLowerCase() === userBlock);
                  if (coordEntries.length === 0) {
                    return `<div style="font-size: 11.5px; color: var(--text-muted); font-style: italic; padding: 4px 0;">No on-behalf hours logged for ${currentUser.block} Block yet.</div>`;
                  }

                  // 1. Sort descending by date (latest date first)
                  coordEntries.sort((a, b) => {
                    const dateA = new Date(a.date).getTime() || 0;
                    const dateB = new Date(b.date).getTime() || 0;
                    if (dateB !== dateA) return dateB - dateA;
                    return (b.id || '').localeCompare(a.id || '');
                  });

                  // 2. Group by date YMD
                  const dateGroups = {};
                  const dateOrder = [];
                  const now = new Date();
                  const todayYMD = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                  const yest = new Date(Date.now() - 86400000);
                  const yestYMD = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, '0')}-${String(yest.getDate()).padStart(2, '0')}`;

                  let totalBlockCoordSecs = 0;
                  let thisWeekSecs = 0;
                  const startOfWeek = new Date();
                  startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7)); // Monday start
                  startOfWeek.setHours(0, 0, 0, 0);

                  coordEntries.forEach(entry => {
                    const durSec = Number(entry.durationSeconds) || 0;
                    totalBlockCoordSecs += durSec;
                    const entryDate = new Date(entry.date);
                    if (entryDate >= startOfWeek) {
                      thisWeekSecs += durSec;
                    }

                    const dKey = (entry.date ? entry.date.split('T')[0] : '') || 'Unknown Date';
                    if (!dateGroups[dKey]) {
                      dateGroups[dKey] = {
                        key: dKey,
                        date: isNaN(entryDate.getTime()) ? null : entryDate,
                        entries: [],
                        totalSeconds: 0
                      };
                      dateOrder.push(dKey);
                    }
                    dateGroups[dKey].entries.push(entry);
                    dateGroups[dKey].totalSeconds += durSec;
                  });

                  const totalBlockHrs = (totalBlockCoordSecs / 3600).toFixed(1);
                  const weekBlockHrs = (thisWeekSecs / 3600).toFixed(1);

                  let summaryBar = `
                    <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(46, 125, 50, 0.08); padding: 7px 10px; border-radius: 8px; margin-bottom: 8px; font-size: 11px;">
                      <span style="color: var(--text-main); font-weight: 600;">
                        <i class="fa-solid fa-layer-group" style="color: #2e7d32; margin-right: 4px;"></i> Total: <strong style="color: #2e7d32;">${totalBlockHrs} hrs</strong> (${coordEntries.length} entries)
                      </span>
                      <span style="color: var(--text-muted); font-size: 10.5px;">
                        This Week: <strong style="color: var(--primary);">${weekBlockHrs} hrs</strong>
                      </span>
                    </div>
                  `;

                  const groupsHTML = dateOrder.map((dKey, idx) => {
                    const group = dateGroups[dKey];
                    const isToday = (dKey === todayYMD);
                    const isYest = (dKey === yestYMD);
                    const shouldOpen = isToday || idx === 0;

                    let dayBadge = '';
                    if (isToday) {
                      dayBadge = '<span style="font-size: 9.5px; font-weight: 700; background: var(--primary); color: #fff; padding: 1.5px 6px; border-radius: 8px; margin-left: 4px;">Today</span>';
                    } else if (isYest) {
                      dayBadge = '<span style="font-size: 9.5px; font-weight: 600; background: rgba(0,0,0,0.06); color: var(--text-muted); padding: 1.5px 6px; border-radius: 8px; margin-left: 4px;">Yesterday</span>';
                    }

                    let formattedDateLabel = dKey;
                    if (group.date) {
                      formattedDateLabel = group.date.toLocaleDateString(undefined, { 
                        weekday: 'short', 
                        month: 'short', 
                        day: 'numeric' 
                      });
                    }

                    const grpHrs = Math.floor(group.totalSeconds / 3600);
                    const grpMins = Math.round((group.totalSeconds % 3600) / 60);
                    const grpTimeFormatted = grpHrs > 0 && grpMins > 0 
                      ? `${grpHrs}h ${grpMins}m` 
                      : (grpHrs > 0 ? `${grpHrs} hrs` : `${grpMins} mins`);

                    const entriesHTML = group.entries.map(entry => {
                      const totSec = Number(entry.durationSeconds) || 0;
                      const entryHrs = Math.floor(totSec / 3600);
                      const entryMins = Math.round((totSec % 3600) / 60);
                      const timeFormatted = entryHrs > 0 && entryMins > 0 
                        ? `${entryHrs}h ${entryMins}m` 
                        : (entryHrs > 0 ? `${entryHrs} hrs` : `${entryMins} mins`);

                      return `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 9px; background: var(--bg-card); border: 1px solid var(--border); border-radius: 6px; margin-bottom: 3px; font-size: 11.5px;">
                          <div style="min-width: 0; flex: 1; padding-right: 6px;">
                            <strong style="color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: inline-block; max-width: 170px; vertical-align: bottom;">${entry.onBehalfOf || 'Member'}</strong>: 
                            <span style="color: var(--primary); font-weight: 700; margin-left: 4px;">${timeFormatted}</span>
                          </div>
                          <button class="btn-delete-coord-entry" data-id="${entry.id || ''}" data-date="${entry.date}" data-duration="${entry.durationSeconds}" data-email="${entry.userEmail}" title="Delete entry" style="background: none; border: none; color: var(--accent-danger); cursor: pointer; padding: 3px 5px; font-size: 11px; flex-shrink: 0;"><i class="fa-regular fa-trash-can"></i></button>
                        </div>
                      `;
                    }).join('');

                    return `
                      <div class="coord-day-group" style="margin-bottom: 6px; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: rgba(0,0,0,0.015);">
                        <div class="coord-day-header" data-target="coord-day-${selectedCampaignId}-${dKey}" style="display: flex; justify-content: space-between; align-items: center; padding: 6px 9px; cursor: pointer; background: rgba(46, 125, 50, 0.05); user-select: none;">
                          <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
                            <i class="fa-solid fa-chevron-down coord-day-chevron" style="font-size: 9px; color: var(--text-muted); transition: transform 0.2s; transform: ${shouldOpen ? 'rotate(0deg)' : 'rotate(-90deg)'};"></i>
                            <strong style="font-size: 11.5px; color: var(--text-main);">${formattedDateLabel}</strong>
                            ${dayBadge}
                            <span style="font-size: 10px; color: var(--text-muted);">(${group.entries.length})</span>
                          </div>
                          <div style="font-size: 11.5px; font-weight: 800; color: var(--primary); white-space: nowrap; margin-left: 8px;">
                            ${grpTimeFormatted}
                          </div>
                        </div>
                        <div id="coord-day-${selectedCampaignId}-${dKey}" class="coord-day-body" style="display: ${shouldOpen ? 'flex' : 'none'}; flex-direction: column; gap: 2px; padding: 6px 8px; background: rgba(255,255,255,0.01);">
                          ${entriesHTML}
                        </div>
                      </div>
                    `;
                  }).join('');

                  return summaryBar + groupsHTML;
                })()}
              </div>
            </div>` : ''}
        </div>
      `;
    });
    
    detailsContainer.innerHTML = htmlContent;

    // Attach Share Campaign Button Listeners
    const shareCampaignBtns = detailsContainer.querySelectorAll('.btn-share-campaign');
    shareCampaignBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const campaignId = btn.getAttribute('data-campaign-id');
        let cData = campaignShareDataMap[campaignId];
        if (!cData) {
          const camp = (state.campaigns || []).find(c => c.id === campaignId) || { name: 'SGI Victory Campaign', targetHours: 1665 };
          cData = {
            id: campaignId,
            name: camp.name,
            targetBlock: 'All',
            periodStr: 'Active Campaign',
            globalHours: 0,
            targetHours: camp.targetHours || 1665,
            progressPercent: 0,
            progressPercentDisplay: '0%',
            timeLeftText: '--',
            timeLeftSub: 'Active Campaign',
            dailyStrideText: '--',
            dailyStrideSub: 'Stride towards victory',
            estFinishVal: '--',
            estFinishSub: 'Target completion',
            blockSummaries: [
              { name: 'Wisdom', hours: 0, color: '#ffb300', isOwn: true },
              { name: 'Compassion', hours: 0, color: '#d81b60', isOwn: false },
              { name: 'Courage', hours: 0, color: '#b71c1c', isOwn: false },
              { name: 'Harmony', hours: 0, color: '#1b5e20', isOwn: false },
              { name: 'Faith', hours: 0, color: '#0d47a1', isOwn: false }
            ],
            personalHours: 0,
            userBlock: (currentUser && currentUser.block) ? currentUser.block : 'Member',
            personalPercent: 0
          };
        }
        if (campaignShareModal && campaignShareCardCanvas) {
          currentShareCampaignData = cData;
          campaignShareModal.style.display = 'flex';
          campaignShareModal.classList.remove('hidden');
          requestAnimationFrame(() => {
            drawCampaignShareCard(campaignShareCardCanvas, currentShareMode, currentShareCampaignData);
          });
        }
      });
    });
    
    // Setup Coordinator Portal Bulk Entry submissions
    const coordForms = detailsContainer.querySelectorAll('.coordinator-bulk-entry-form');
    coordForms.forEach(form => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const campaignId = form.getAttribute('data-campaign-id');
        const memberName = (form.querySelector('.coord-member-name')?.value || '').trim();
        const hoursVal = parseFloat(form.querySelector('.coord-hours-input')?.value) || 0;
        const minutesVal = parseFloat(form.querySelector('.coord-minutes-input')?.value) || 0;
        const date = form.querySelector('.coord-date-input')?.value;
        const submitBtn = form.querySelector('button[type="submit"]');

        // Validation 1: Member Name / Note
        if (!memberName || memberName.length < 2) {
          alert("Please enter the member's name or meeting note (at least 2 characters).");
          return;
        }

        // Validation 2: Hours cannot be negative (no 24h cap, can be > 24)
        if (isNaN(hoursVal) || hoursVal < 0) {
          alert("Hours cannot be negative. Please enter a valid number of hours (0 or more).");
          return;
        }

        // Validation 3: Minutes must be between 0 and 59
        if (isNaN(minutesVal) || minutesVal < 0 || minutesVal >= 60) {
          alert("Minutes must be between 0 and 59. For 60 or more minutes, please convert into the Hours field.");
          return;
        }

        // Validation 4: Total duration must be > 0
        const totalMinutes = (hoursVal * 60) + minutesVal;
        if (totalMinutes <= 0) {
          alert("Please enter a total duration greater than 0 minutes.");
          return;
        }

        // Validation 5: Date check (past dates accepted, future dates blocked)
        if (!date) {
          alert("Please select a date.");
          return;
        }
        const chosenDate = new Date(date + 'T00:00:00');
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
        if (chosenDate > todayEnd) {
          alert("Future dates are not allowed. Past dates and today are acceptable.");
          return;
        }

        const durationSeconds = Math.round(totalMinutes * 60);
        const formattedTime = hoursVal > 0 && minutesVal > 0 
          ? `${hoursVal}h ${minutesVal}m` 
          : (hoursVal > 0 ? `${hoursVal} hrs` : `${minutesVal} mins`);

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';

        const userBlock = currentUser.block || 'Wisdom';

        try {
          await MockFirebase.db.addCoordinatorBulkContribution(
            currentUser.email,
            currentUser.username,
            userBlock,
            campaignId,
            durationSeconds,
            date + 'T12:00:00.000Z',
            memberName
          );
          alert(`Logged ${formattedTime} on behalf of "${memberName}" for ${userBlock} Block!`);
          form.reset();
          window.dispatchEvent(new Event('db-contributions-updated'));
        } catch (err) {
          alert("Failed to submit hours: " + err.message);
        } finally {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<i class="fa-solid fa-plus-circle"></i> Submit Bulk Hours for Block';
        }
      });
    });

    // Setup Coordinator Entry delete buttons
    const deleteCoordBtns = detailsContainer.querySelectorAll('.btn-delete-coord-entry');
    deleteCoordBtns.forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = btn.getAttribute('data-id');
        const date = btn.getAttribute('data-date');
        const duration = parseInt(btn.getAttribute('data-duration'));
        const email = btn.getAttribute('data-email');

        if (confirm("Are you sure you want to delete this on-behalf contribution?")) {
          btn.disabled = true;
          try {
            await MockFirebase.db.deleteCoordinatorContributionById(id, email, date, duration);
            window.dispatchEvent(new Event('db-contributions-updated'));
          } catch (err) {
            alert("Failed to delete entry: " + err.message);
            btn.disabled = false;
          }
        }
      });
    });

    // Setup loops for each active campaign bucket
    campaigns.forEach(campaign => {
      const selectedCampaignId = campaign.id;
      const canvasId = `campaign-bucket-canvas-${selectedCampaignId}`;
      const campaignContribs = contributions.filter(item => item.campaignId === selectedCampaignId);
      const targetHours = targets[selectedCampaignId] || 100;
      const globalSeconds = campaignContribs.reduce((sum, item) => sum + item.durationSeconds, 0);
      const globalHours = globalSeconds / 3600;
      const rawPercent = (globalHours / targetHours) * 100;
      const progressPercent = Math.min(100, Math.max(globalHours > 0 ? 3 : 0, Math.round(rawPercent)));
      
      const campaignBlockTotals = {};
      blocksList.forEach(b => {
        campaignBlockTotals[b] = 0;
      });
      campaignContribs.forEach(item => {
        if (campaignBlockTotals[item.block] !== undefined) {
          campaignBlockTotals[item.block] += item.durationSeconds;
        }
      });
      
      const campaignBlockSummaries = blocksList.map(bName => {
        const seconds = campaignBlockTotals[bName];
        const hours = seconds / 3600;
        let color = '#757575';
        if (bName === 'Wisdom') color = '#ffb300';
        else if (bName === 'Compassion') color = '#d81b60';
        else if (bName === 'Courage') color = '#b71c1c';
        else if (bName === 'Faith') color = '#0d47a1';
        else if (bName === 'Harmony') color = '#1b5e20';
        
        return {
          name: bName,
          hours: hours,
          seconds: seconds,
          color: color
        };
      });
      
      const targetBlock = targetBlocks[selectedCampaignId] || 'All';
      if (targetBlock !== 'All') {
        initCampaignVaseCanvas(`campaign-vase-canvas-${selectedCampaignId}`, progressPercent, targetBlock);
      } else {
        initCampaignBucketCanvas(canvasId, progressPercent, campaignBlockSummaries);
      }
    });
    
    if (completedCampaignId) {
      const fCanvas = document.getElementById(`fireworks-canvas-${completedCampaignId}`);
      if (fCanvas) {
        initFireworks(fCanvas);
      }
    } else {
      stopFireworks();
    }
  }


  // --- Admin Panel Collapsible & Render Operations ---
  const btnToggleAdmin = document.getElementById('btn-toggle-admin');
  const adminPanelContent = document.getElementById('admin-panel-content');
  const adminPanelCard = document.getElementById('admin-panel-card');
  
  if (btnToggleAdmin && adminPanelContent && adminPanelCard) {
    btnToggleAdmin.addEventListener('click', () => {
      adminPanelCard.classList.toggle('open');
      adminPanelContent.classList.toggle('collapsed');
    });
  }

  const btnToggleAdminUsers = document.getElementById('btn-toggle-admin-users');
  const adminUsersContent = document.getElementById('admin-users-content');
  const adminUsersCard = document.getElementById('admin-users-card');
  
  if (btnToggleAdminUsers && adminUsersContent && adminUsersCard) {
    btnToggleAdminUsers.addEventListener('click', () => {
      adminUsersCard.classList.toggle('open');
      adminUsersContent.classList.toggle('collapsed');
    });
  }

  const btnToggleAdminCalendar = document.getElementById('btn-toggle-admin-calendar');
  const adminCalendarContent = document.getElementById('admin-calendar-content');
  const adminCalendarCard = document.getElementById('admin-calendar-card');
  
  if (btnToggleAdminCalendar && adminCalendarContent && adminCalendarCard) {
    btnToggleAdminCalendar.addEventListener('click', () => {
      adminCalendarCard.classList.toggle('open');
      adminCalendarContent.classList.toggle('collapsed');
    });
  }

  function updateAdminCardsVisibility(isAdmin) {
    const pCard = document.getElementById('admin-panel-card');
    const cCard = document.getElementById('admin-calendar-card');
    const uCard = document.getElementById('admin-users-card');
    const gCard = document.getElementById('admin-goals-card');
    const vcCard = document.getElementById('admin-vc-library-card');
    
    if (isAdmin) {
      if (pCard) pCard.classList.remove('hidden');
      if (cCard) cCard.classList.remove('hidden');
      if (uCard) uCard.classList.remove('hidden');
      if (gCard) gCard.classList.remove('hidden');
      if (vcCard) vcCard.classList.remove('hidden');
      renderWhitelist();
      renderCampaignTargetsEditor();
      renderAdminCalendarSchedule();
      renderUsersList();
      renderBlockGoals();
      if (window.VCLibrary) window.VCLibrary.renderAdminVCBooksList();
    } else {
      if (pCard) pCard.classList.add('hidden');
      if (cCard) cCard.classList.add('hidden');
      if (uCard) uCard.classList.add('hidden');
      if (gCard) gCard.classList.add('hidden');
      if (vcCard) vcCard.classList.add('hidden');
    }
  }

  // Render the registered members list
  async function renderUsersList() {
    const container = document.getElementById('admin-users-list-container');
    if (!container) return;
    
    container.innerHTML = '<div style="font-size:12px; color:var(--text-muted); padding:10px 0;"><i class="fa-solid fa-spinner fa-spin"></i> Loading users...</div>';
    
    try {
      const currentUser = MockFirebase.auth.getCurrentUser();
      const users = await MockFirebase.db.getAllUsers();
      container.innerHTML = '';
      
      if (users.length === 0) {
        container.innerHTML = '<div style="font-size:12px; color:var(--text-muted); padding:10px 0;">No registered users found.</div>';
        return;
      }
      
      users.forEach(u => {
        const div = document.createElement('div');
        div.style.display = 'flex';
        div.style.flexDirection = 'column';
        div.style.gap = '8px';
        div.style.padding = '10px';
        div.style.background = 'rgba(255, 255, 255, 0.03)';
        div.style.border = '1px solid rgba(255, 255, 255, 0.08)';
        div.style.borderRadius = '10px';
        div.style.marginBottom = '8px';
        div.style.fontSize = '13px';
        
        const isSelf = currentUser && (u.email.toLowerCase() === currentUser.email.toLowerCase());
        div.innerHTML = `
          <div class="user-view-row" style="display:flex; justify-content:space-between; align-items:center; width:100%;">
            <div style="display:flex; flex-direction:column; gap:2px;">
              <span style="font-weight:700; font-size:14px; color:var(--text-main);">${u.username} ${u.isAdmin ? '<span style="background:var(--primary); color:#fff; font-size:9px; padding:2px 4px; border-radius:4px; margin-left:4px; font-weight:700;">ADMIN</span>' : (u.isCoordinator ? '<span style="background:#0284c7; color:#fff; font-size:9px; padding:2px 4px; border-radius:4px; margin-left:4px; font-weight:700;">COORDINATOR</span>' : '')}</span>
              <span style="color:var(--text-muted); font-size:12px;">${u.email}</span>
              <span style="font-size:11px; font-weight:600; color:var(--primary); margin-top:2px;">${u.block} Block</span>
            </div>
            <div style="display:flex; gap:6px;">
              <button class="btn-edit-user btn btn-secondary" style="padding:6px 10px; font-size:12px;" data-email="${u.email}"><i class="fa-solid fa-user-pen"></i> Edit</button>
              ${isSelf ? '' : `<button class="btn-delete-user" title="Delete Account" style="background:transparent; border:none; color:var(--accent-danger); cursor:pointer; padding:6px;" data-email="${u.email}"><i class="fa-regular fa-trash-can"></i></button>`}
            </div>
          </div>
          
          <div class="user-edit-form hidden" style="display:none; flex-direction:column; gap:8px; border-top:1px dashed rgba(255,255,255,0.15); padding-top:8px; margin-top:4px;">
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <div style="flex:1; min-width:120px;">
                <label style="font-size:10px; font-weight:700; color:var(--text-muted);">Username</label>
                <input type="text" class="edit-user-username" value="${u.username}" style="width:100%; padding:6px; border-radius:6px; border:var(--border); font-size:12px; background:var(--accent-cream); color:var(--text-main);">
              </div>
              <div style="flex:1.5; min-width:180px;">
                <label style="font-size:10px; font-weight:700; color:var(--text-muted);">Email</label>
                <input type="email" class="edit-user-email" value="${u.email}" style="width:100%; padding:6px; border-radius:6px; border:var(--border); font-size:12px; background:var(--accent-cream); color:var(--text-main);">
              </div>
              <div style="flex:1; min-width:100px;">
                <label style="font-size:10px; font-weight:700; color:var(--text-muted);">Block</label>
                <select class="edit-user-block" style="width:100%; padding:6px; border-radius:6px; border:var(--border); font-size:12px; background:var(--accent-cream); color:var(--text-main);">
                  <option value="Wisdom" ${u.block === 'Wisdom' ? 'selected' : ''}>Wisdom</option>
                  <option value="Compassion" ${u.block === 'Compassion' ? 'selected' : ''}>Compassion</option>
                  <option value="Courage" ${u.block === 'Courage' ? 'selected' : ''}>Courage</option>
                  <option value="Faith" ${u.block === 'Faith' ? 'selected' : ''}>Faith</option>
                  <option value="Harmony" ${u.block === 'Harmony' ? 'selected' : ''}>Harmony</option>
                </select>
              </div>
              <div style="flex:1; min-width:100px;">
                <label style="font-size:10px; font-weight:700; color:var(--text-muted);">Role</label>
                <select class="edit-user-role" style="width:100%; padding:6px; border-radius:6px; border:var(--border); font-size:12px; background:var(--accent-cream); color:var(--text-main);">
                  <option value="member" ${!u.isAdmin && !u.isCoordinator ? 'selected' : ''}>Member</option>
                  <option value="coordinator" ${u.isCoordinator && !u.isAdmin ? 'selected' : ''}>Block Coordinator</option>
                  <option value="admin" ${u.isAdmin ? 'selected' : ''}>Admin</option>
                </select>
              </div>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:6px; margin-top:4px;">
              <button class="btn-cancel-edit btn btn-secondary" style="padding:4px 8px; font-size:11px;">Cancel</button>
              <button class="btn-save-user btn btn-primary" style="padding:4px 10px; font-size:11px;" data-old-email="${u.email}">Save Changes</button>
            </div>
          </div>
        `;
        
        container.appendChild(div);
        
        const viewRow = div.querySelector('.user-view-row');
        const editForm = div.querySelector('.user-edit-form');
        const editBtn = div.querySelector('.btn-edit-user');
        const cancelBtn = div.querySelector('.btn-cancel-edit');
        const saveBtn = div.querySelector('.btn-save-user');
        const deleteBtn = div.querySelector('.btn-delete-user');
        
        if (editBtn && editForm && viewRow) {
          editBtn.addEventListener('click', () => {
            editForm.classList.remove('hidden');
            editForm.style.display = 'flex';
            viewRow.classList.add('hidden');
            viewRow.style.display = 'none';
          });
        }
        
        if (cancelBtn && editForm && viewRow) {
          cancelBtn.addEventListener('click', () => {
            editForm.classList.add('hidden');
            editForm.style.display = 'none';
            viewRow.classList.remove('hidden');
            viewRow.style.display = 'flex';
          });
        }
        
        if (saveBtn && editForm && viewRow) {
          saveBtn.addEventListener('click', async (e) => {
            const oldEmail = e.currentTarget.getAttribute('data-old-email');
            const newUsername = div.querySelector('.edit-user-username').value.trim();
            const newEmail = div.querySelector('.edit-user-email').value.trim().toLowerCase();
            const newBlock = div.querySelector('.edit-user-block').value;
            const selectedRole = div.querySelector('.edit-user-role').value;
            const newIsAdmin = (selectedRole === 'admin');
            const newIsCoordinator = (selectedRole === 'coordinator' || newIsAdmin);
            
            if (!newUsername || !newEmail) {
              alert("Username and Email are required.");
              return;
            }
            
            saveBtn.disabled = true;
            saveBtn.textContent = 'Saving...';
            
            try {
              await MockFirebase.db.adminUpdateUser(oldEmail, newEmail, newUsername, newBlock, newIsAdmin, newIsCoordinator);
              alert("Member account updated successfully!");
              
              const currentUser = MockFirebase.auth.getCurrentUser();
              if (currentUser && currentUser.email.toLowerCase() === oldEmail.toLowerCase()) {
                currentUser.username = newUsername;
                currentUser.email = newEmail;
                currentUser.block = newBlock;
                currentUser.isAdmin = newIsAdmin;
                currentUser.isCoordinator = (newIsCoordinator || newIsAdmin);
                localStorage.setItem('daimoku_session_user', JSON.stringify(currentUser));
                
                const blockBadge = document.getElementById('user-block-badge');
                if (blockBadge) blockBadge.textContent = `${newBlock} Block`;
              }
              
              await renderUsersList();
              renderWhitelist();
              updateUI();
            } catch (err) {
              alert("Failed to update user: " + err.message);
              saveBtn.disabled = false;
              saveBtn.textContent = 'Save Changes';
            }
          });
        }
        
        if (deleteBtn) {
          deleteBtn.addEventListener('click', async (e) => {
            const emailToDelete = e.currentTarget.getAttribute('data-email');
            if (confirm(`Are you sure you want to delete the account for ${emailToDelete}? This will remove their profile and database records.`)) {
              try {
                await MockFirebase.db.adminDeleteUser(emailToDelete);
                alert("Member account deleted successfully!");
                await renderUsersList();
                renderWhitelist();
                updateUI();
              } catch (err) {
                alert("Failed to delete user: " + err.message);
              }
            }
          });
        }
      });
    } catch (e) {
      container.innerHTML = '<div style="font-size:12px; color:var(--accent-danger); padding:10px 0;">Error loading users list.</div>';
    }
  }

  // Handle new account pre-creation form
  const adminCreateUserForm = document.getElementById('admin-create-user-form');
  const adminCreateIsAdmin = document.getElementById('admin-create-is-admin');
  const adminCreateIsCoord = document.getElementById('admin-create-is-coordinator');
  if (adminCreateIsAdmin && adminCreateIsCoord) {
    adminCreateIsAdmin.addEventListener('change', () => {
      if (adminCreateIsAdmin.checked) {
        adminCreateIsCoord.checked = true;
        adminCreateIsCoord.disabled = true;
      } else {
        adminCreateIsCoord.disabled = false;
      }
    });
  }

  if (adminCreateUserForm) {
    adminCreateUserForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('admin-create-username').value.trim();
      const email = document.getElementById('admin-create-email').value.trim().toLowerCase();
      const block = document.getElementById('admin-create-block').value;
      const isAdminChecked = adminCreateIsAdmin ? adminCreateIsAdmin.checked : false;
      const isCoordChecked = adminCreateIsCoord ? (adminCreateIsCoord.checked || isAdminChecked) : isAdminChecked;
      const btn = adminCreateUserForm.querySelector('button[type="submit"]');
      
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating...';
      
      try {
        const code = await MockFirebase.db.adminCreateUser(username, email, block, isAdminChecked, isCoordChecked);
        alert(`Account profile pre-created successfully!\n\nMember: ${username}\nEmail: ${email}\nBlock: ${block}\nRole: ${isAdminChecked ? 'Administrator' : (isCoordChecked ? 'Block Coordinator' : 'Member')}\nRegistration Code: ${code}\n\nThis email has also been added to the whitelist automatically.`);
        adminCreateUserForm.reset();
        if (adminCreateIsCoord) adminCreateIsCoord.disabled = false;
        await renderUsersList();
        renderWhitelist();
      } catch (err) {
        alert("Failed to create profile: " + err.message);
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Create Member Profile';
      }
    });
  }

  function resetCampaignFormState() {
    editingCampaignId = null;
    if (adminCreateCampaignForm) {
      adminCreateCampaignForm.reset();
      const activeToggleEl = document.getElementById('campaign-create-active');
      if (activeToggleEl) {
        activeToggleEl.checked = false;
        activeToggleEl.disabled = true;
        activeToggleEl.title = "Please enter a campaign title and target hours first.";
      }
      const formTitle = adminCreateCampaignForm.previousElementSibling;
      if (formTitle && formTitle.tagName === 'H4') {
        formTitle.textContent = "Create New Campaign";
      }
      const submitBtn = adminCreateCampaignForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.innerHTML = '<i class="fa-solid fa-bullhorn"></i> Create Campaign';
        submitBtn.disabled = false;
      }
      const cancelBtn = adminCreateCampaignForm.querySelector('.btn-cancel-edit');
      if (cancelBtn) {
        cancelBtn.remove();
      }
    }
  }

  // Handle custom campaign creation form
  const adminCreateCampaignForm = document.getElementById('admin-create-campaign-form');
  if (adminCreateCampaignForm) {
    const campaignCreateNameInput = document.getElementById('campaign-create-name');
    const campaignCreateTargetInput = document.getElementById('campaign-create-target');
    const campaignCreateEndInput = document.getElementById('campaign-create-end');
    const campaignCreateActiveInput = document.getElementById('campaign-create-active');
    
    if (campaignCreateNameInput && campaignCreateTargetInput && campaignCreateEndInput && campaignCreateActiveInput) {
      const validateActiveToggle = () => {
        const nameVal = campaignCreateNameInput.value.trim();
        const targetVal = campaignCreateTargetInput.value.trim();
        const endVal = campaignCreateEndInput.value;
        
        let hasPastEnd = false;
        if (endVal) {
          const endT = new Date(endVal + 'T23:59:59').getTime();
          if (Date.now() > endT) {
            hasPastEnd = true;
          }
        }
        
        if (!nameVal || !targetVal || hasPastEnd) {
          campaignCreateActiveInput.checked = false;
          campaignCreateActiveInput.disabled = true;
          if (hasPastEnd) {
            campaignCreateActiveInput.title = "Cannot mark an expired campaign as active.";
          } else {
            campaignCreateActiveInput.title = "Please enter a campaign title and target hours first.";
          }
        } else {
          campaignCreateActiveInput.disabled = false;
          campaignCreateActiveInput.title = "";
        }
      };
      
      campaignCreateNameInput.addEventListener('input', validateActiveToggle);
      campaignCreateTargetInput.addEventListener('input', validateActiveToggle);
      campaignCreateEndInput.addEventListener('input', validateActiveToggle);
      campaignCreateEndInput.addEventListener('change', validateActiveToggle);
      
      // Perform initial check
      validateActiveToggle();
    }

    adminCreateCampaignForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('campaign-create-name').value.trim();
      const targetHours = parseInt(document.getElementById('campaign-create-target').value);
      const start = document.getElementById('campaign-create-start').value;
      const end = document.getElementById('campaign-create-end').value;
      const isActive = document.getElementById('campaign-create-active').checked;
      const targetBlock = document.getElementById('campaign-create-target-block').value;
      
      const btn = adminCreateCampaignForm.querySelector('button[type="submit"]');
      
      // Basic validation
      if (!name) return;
      
      if (start && end && end < start) {
        alert("The campaign end date cannot be earlier than the start date!");
        return;
      }
      
      btn.disabled = true;
      
      try {
        if (editingCampaignId) {
          // Editing mode
          btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
          await MockFirebase.db.editCampaign(editingCampaignId, name, targetHours, { start, end }, isActive, targetBlock);
          alert(`Campaign "${name}" updated successfully!`);
          resetCampaignFormState();
        } else {
          // Creation mode
          const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/(^_+|_+$)/g, '');
          if (!id) {
            alert("Please enter a valid title containing alphanumeric characters.");
            btn.disabled = false;
            return;
          }
          btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating...';
          await MockFirebase.db.createCampaign(id, name, targetHours, { start, end }, isActive, targetBlock);
          alert(`Campaign "${name}" created successfully!`);
          adminCreateCampaignForm.reset();
        }
        
        renderCampaignTargetsEditor();
        renderCampaignDashboard();
        populateTargetDropdowns();
        updateCampaignTabVisibility();
        
        const calView = document.getElementById('view-calendar');
        if (calView && calView.classList.contains('active')) {
          renderCalendar();
        }
      } catch (err) {
        alert("Operation failed: " + err.message);
      } finally {
        btn.disabled = false;
        if (editingCampaignId) {
          btn.innerHTML = '<i class="fa-solid fa-save"></i> Save Changes';
        } else {
          btn.innerHTML = '<i class="fa-solid fa-bullhorn"></i> Create Campaign';
        }
      }
    });
  }

  function renderWhitelist() {
    const container = document.getElementById('whitelist-list-container');
    if (!container) return;
    
    if (!MockFirebase.db.isWhitelistLoaded()) {
      container.innerHTML = '<div style="font-size:12px; color:var(--text-muted); padding:15px 0; text-align:center;"><i class="fa-solid fa-spinner fa-spin"></i> Syncing whitelist...</div>';
      return;
    }
    
    const whitelist = MockFirebase.db.getWhitelist();
    container.innerHTML = '';
    
    if (whitelist.length === 0) {
      container.innerHTML = '<div style="font-size:12px; color:var(--text-muted); padding:10px 0;">No emails whitelisted yet.</div>';
      return;
    }
    
    whitelist.forEach(item => {
      const div = document.createElement('div');
      div.style.display = 'flex';
      div.style.justifyContent = 'space-between';
      div.style.alignItems = 'center';
      div.style.padding = '8px 10px';
      div.style.background = 'rgba(255, 255, 255, 0.05)';
      div.style.borderRadius = '8px';
      div.style.marginBottom = '6px';
      div.style.fontSize = '13px';
      
      div.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:2px;">
          <span style="font-weight:600;">${item.email}</span>
          <span style="font-size:11px; color:var(--text-muted);">Code: <code style="background:rgba(255,255,255,0.1); padding:2px 4px; border-radius:4px; font-weight:700; color:var(--primary); font-family: monospace;">${item.code}</code></span>
        </div>
        <button class="btn-delete-whitelist" data-email="${item.email}" style="background:transparent; border:none; color:var(--accent-danger); cursor:pointer; padding:4px;"><i class="fa-regular fa-trash-can"></i></button>
      `;
      
      const deleteBtn = div.querySelector('.btn-delete-whitelist');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', async (e) => {
          const emailToDelete = e.currentTarget.getAttribute('data-email');
          const adminEmails = [
            'admin@email.com',
            'admin1@email.com',
            'admin2@email.com',
            'admin3@email.com',
            'admin4@email.com',
            'admin5@email.com'
          ];
          if (adminEmails.includes(emailToDelete)) {
            alert("Cannot remove a default administrator email from the whitelist!");
            return;
          }
          
          const currentUser = MockFirebase.auth.getCurrentUser();
          if (currentUser && currentUser.email.toLowerCase() === emailToDelete.toLowerCase()) {
            alert("Cannot remove yourself from the whitelist!");
            return;
          }
          
          if (confirm(`Are you sure you want to remove ${emailToDelete} from the whitelist? This will revoke their access.`)) {
            let list = MockFirebase.db.getWhitelist();
            list = list.filter(w => w.email.toLowerCase() !== emailToDelete.toLowerCase());
            try {
              await MockFirebase.db.saveWhitelist(list);
              renderWhitelist();
            } catch (err) {
              alert("Failed to save whitelist: " + err.message);
            }
          }
        });
      }
      
      container.appendChild(div);
    });
  }

  const whitelistForm = document.getElementById('admin-whitelist-form');
  const whitelistInput = document.getElementById('whitelist-email-input');
  const whitelistCodeInput = document.getElementById('whitelist-code-input');
  if (whitelistForm && whitelistInput) {
    whitelistForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = whitelistInput.value.trim().toLowerCase();
      let code = whitelistCodeInput ? whitelistCodeInput.value.trim().toUpperCase() : '';
      if (!email) return;
      
      // If code not provided, auto generate a random one
      if (!code) {
        code = 'SGI-' + Math.floor(1000 + Math.random() * 9000);
      }
      
      const list = MockFirebase.db.getWhitelist();
      if (list.some(w => w.email.toLowerCase() === email)) {
        alert("Email is already whitelisted!");
        return;
      }
      
      list.push({ email: email, code: code });
      try {
        await MockFirebase.db.saveWhitelist(list);
        whitelistInput.value = '';
        if (whitelistCodeInput) whitelistCodeInput.value = '';
        renderWhitelist();
        alert(`Successfully whitelisted: ${email} with code: ${code}`);
      } catch (err) {
        alert("Failed to whitelist email: " + err.message);
      }
    });
  }

  function renderCampaignTargetsEditor() {
    const container = document.getElementById('campaign-targets-container');
    if (!container) return;
    
    if (!MockFirebase.db.isCampaignsLoaded()) {
      container.innerHTML = '<div style="font-size:12px; color:var(--text-muted); padding:15px 0; text-align:center;"><i class="fa-solid fa-spinner fa-spin"></i> Syncing campaigns...</div>';
      return;
    }
    
    const targets = MockFirebase.db.getCampaignTargets();
    const activeCampaigns = MockFirebase.db.getActiveCampaigns();
    const campaignDates = MockFirebase.db.getCampaignDates();
    const targetBlocks = MockFirebase.db.getCampaignTargetBlocks();
    container.innerHTML = '';
    
    const campaignNames = MockFirebase.db.getCampaignNames();
    const customCampaigns = MockFirebase.db.getCustomCampaigns();
    const allCampaignIds = [...customCampaigns];
    
    const campaigns = allCampaignIds.map(id => {
      return {
        id: id,
        name: campaignNames[id] || id,
        isCustom: true
      };
    });
    
    if (campaigns.length === 0) {
      container.innerHTML = '<div style="font-size:12px; color:var(--text-muted); padding:10px 0; text-align:center;">No custom campaigns created yet.</div>';
      return;
    }
    
    campaigns.forEach(c => {
      const div = document.createElement('div');
      div.style.display = 'flex';
      div.style.flexDirection = 'column';
      div.style.padding = '10px 0';
      div.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
      div.style.gap = '6px';
      
      const isActive = activeCampaigns.includes(c.id);
      const dates = campaignDates[c.id] || { start: '', end: '' };
      const blockAudience = targetBlocks[c.id] || 'All';
      
      let isExpired = false;
      if (dates && dates.end) {
        const endT = new Date(dates.end + 'T23:59:59').getTime();
        if (Date.now() > endT) {
          isExpired = true;
        }
      }
      
      div.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:13px; font-weight:600; color:var(--text-main);">${c.name}</span>
          <div style="display:flex; align-items:center; gap:8px;">
            <label style="display:flex; align-items:center; gap:4px; font-size:11px; font-weight:600; color:var(--text-muted); cursor:${isExpired ? 'not-allowed' : 'pointer'}; margin-bottom:0;">
              <input type="checkbox" class="campaign-active-toggle" data-id="${c.id}" ${isActive ? 'checked' : ''} ${isExpired ? 'disabled' : ''} style="accent-color: var(--primary); width:13px; height:13px; margin:0; cursor:${isExpired ? 'not-allowed' : 'pointer'};" title="${isExpired ? 'Cannot activate an expired campaign' : ''}">
              Active
            </label>
            <input type="number" class="campaign-target-input" data-id="${c.id}" value="${targets[c.id] || 100}" min="1" max="100000" style="width:60px; padding:6px; border-radius:6px; border:var(--border); background:var(--accent-cream); color:var(--text-main); font-size:12px; text-align:center; outline:none;" disabled>
            <span style="font-size:11px; color:var(--text-muted);">hours</span>
            <button class="btn-edit-campaign" data-id="${c.id}" ${isExpired ? 'disabled style="background:transparent; border:none; color:var(--text-main); opacity:0.4; cursor:not-allowed; padding:4px 6px; font-size:13px;"' : 'style="background:transparent; border:none; color:var(--text-main); cursor:pointer; padding:4px 6px; font-size:13px;"'} title="${isExpired ? 'Expired campaign cannot be edited' : 'Edit Campaign'}"><i class="fa-solid fa-pen-to-square"></i></button>
            <button class="btn-delete-campaign" data-id="${c.id}" style="background:transparent; border:none; color:var(--accent-danger); cursor:pointer; padding:4px 6px; font-size:13px;" title="Delete Campaign"><i class="fa-regular fa-trash-can"></i></button>
          </div>
        </div>
        <div style="font-size:11px; color:var(--text-muted); display:flex; justify-content:space-between; flex-wrap:wrap; gap:4px;">
          <span>Period: ${dates.start || 'N/A'} to ${dates.end || 'N/A'} ${isExpired ? '<strong style="color:var(--accent-danger);">(Expired)</strong>' : ''}</span>
          <span style="font-weight:600; color:var(--primary);">Audience: ${blockAudience === 'All' ? 'All Blocks' : blockAudience + ' Block'}</span>
        </div>
      `;
      
      // Edit button handler
      const editBtn = div.querySelector('.btn-edit-campaign');
      if (editBtn && !isExpired) {
        editBtn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          editingCampaignId = id;
          
          document.getElementById('campaign-create-name').value = c.name;
          document.getElementById('campaign-create-target').value = targets[c.id] || 100;
          document.getElementById('campaign-create-start').value = dates.start || '';
          document.getElementById('campaign-create-end').value = dates.end || '';
          
          const blockDropdown = document.getElementById('campaign-create-target-block');
          if (blockDropdown) {
            blockDropdown.value = blockAudience;
          }
          
          const activeToggleEl = document.getElementById('campaign-create-active');
          activeToggleEl.checked = isActive;
          if (isExpired) {
            activeToggleEl.checked = false;
            activeToggleEl.disabled = true;
            activeToggleEl.title = "Cannot mark an expired campaign as active.";
          } else {
            activeToggleEl.disabled = false;
            activeToggleEl.title = "";
          }
          
          const formTitle = adminCreateCampaignForm.previousElementSibling;
          if (formTitle && formTitle.tagName === 'H4') {
            formTitle.textContent = "Edit Campaign: " + c.name;
          }
          const submitBtn = adminCreateCampaignForm.querySelector('button[type="submit"]');
          if (submitBtn) {
            submitBtn.innerHTML = '<i class="fa-solid fa-save"></i> Save Changes';
            
            // Add Cancel button if not already present
            let cancelBtn = adminCreateCampaignForm.querySelector('.btn-cancel-edit');
            if (!cancelBtn) {
              cancelBtn = document.createElement('button');
              cancelBtn.type = 'button';
              cancelBtn.className = 'btn btn-secondary btn-cancel-edit';
              cancelBtn.style.marginTop = '6px';
              cancelBtn.style.padding = '10px 14px';
              cancelBtn.style.fontSize = '13px';
              cancelBtn.style.width = '100%';
              cancelBtn.innerHTML = '<i class="fa-solid fa-xmark"></i> Cancel Edit';
              cancelBtn.addEventListener('click', () => {
                resetCampaignFormState();
              });
              submitBtn.parentNode.appendChild(cancelBtn);
            }
          }
          
          // Scroll form into view
          adminCreateCampaignForm.scrollIntoView({ behavior: 'smooth' });
        });
      }
      
      const activeToggle = div.querySelector('.campaign-active-toggle');
      if (activeToggle) activeToggle.addEventListener('change', (e) => {
        const id = e.target.getAttribute('data-id');
        const checked = e.target.checked;
        
        let activeList = MockFirebase.db.getActiveCampaigns();
        if (checked) {
          activeList = [id]; // Set as the ONLY active campaign
        } else {
          activeList = activeList.filter(cid => cid !== id);
        }
        MockFirebase.db.saveActiveCampaigns(activeList);
        
        updateCampaignTabVisibility();
        renderCampaignTargetsEditor();
        renderCampaignDashboard();
        populateTargetDropdowns();
      });
      
      const deleteBtn = div.querySelector('.btn-delete-campaign');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', async (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          if (confirm("Are you sure you want to delete this custom campaign? This will remove all target settings and dates.")) {
            try {
              if (editingCampaignId === id) {
                resetCampaignFormState();
              }
              await MockFirebase.db.deleteCampaign(id);
              alert("Campaign deleted successfully!");
              renderCampaignTargetsEditor();
              renderCampaignDashboard();
              populateTargetDropdowns();
              updateCampaignTabVisibility();
            } catch (err) {
              alert("Failed to delete campaign: " + err.message);
            }
          }
        });
      }
      
      container.appendChild(div);
    });
  }

  function renderAdminCalendarSchedule() {
    const container = document.getElementById('admin-events-list-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Sort dates chronologically
    const dates = Object.keys(CALENDAR_ACTIVITIES_2026).sort();
    
    if (dates.length === 0) {
      container.innerHTML = '<div style="font-size:12px; color:var(--text-muted); padding:10px 0; text-align:center;">No custom events scheduled.</div>';
      return;
    }
    
    dates.forEach(dateStr => {
      const event = CALENDAR_ACTIVITIES_2026[dateStr];
      const div = document.createElement('div');
      div.style.display = 'flex';
      div.style.justifyContent = 'space-between';
      div.style.alignItems = 'center';
      div.style.padding = '6px 8px';
      div.style.background = 'rgba(255, 255, 255, 0.04)';
      div.style.borderRadius = '8px';
      div.style.fontSize = '12px';
      div.style.border = '1px solid rgba(255,255,255,0.02)';
      
      const typeBadgeColor = event.type === 'meeting' ? 'var(--primary)' : (event.type === 'anniversary' ? '#cc99ff' : 'var(--text-muted)');
      
      div.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:2px; flex:1; overflow:hidden;">
          <div style="display:flex; align-items:center; gap:6px;">
            <span style="font-weight:700; color:var(--text-main); font-family:monospace;">${dateStr}</span>
            <span style="font-size:10px; font-weight:700; text-transform:uppercase; color:white; background:${typeBadgeColor}; padding:1px 4px; border-radius:4px;">${event.type}</span>
          </div>
          <span style="color:var(--text-main); font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:180px;">${event.title}</span>
        </div>
        <div style="display:flex; gap:4px;">
          <button class="btn-edit-event" data-date="${dateStr}" style="background:transparent; border:none; color:var(--primary); cursor:pointer; padding:4px; font-size:13px;"><i class="fa-solid fa-pen-to-square"></i></button>
          <button class="btn-delete-event" data-date="${dateStr}" style="background:transparent; border:none; color:var(--accent-danger); cursor:pointer; padding:4px; font-size:13px;"><i class="fa-regular fa-trash-can"></i></button>
        </div>
      `;
      
      // Bind Edit Button
      const editBtn = div.querySelector('.btn-edit-event');
      if (editBtn) {
        editBtn.addEventListener('click', (e) => {
          const d = e.currentTarget.getAttribute('data-date');
          const ev = CALENDAR_ACTIVITIES_2026[d];
          const dateInput = document.getElementById('calendar-event-date');
          const titleInput = document.getElementById('calendar-event-title');
          const typeInput = document.getElementById('calendar-event-type');
          if (dateInput) dateInput.value = d;
          if (titleInput) titleInput.value = ev.title;
          if (typeInput) typeInput.value = ev.type || 'meeting';
          
          // Scroll the form into view smoothly
          const form = document.getElementById('admin-calendar-form');
          if (form) form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
      
      // Bind Delete Button
      const deleteBtn = div.querySelector('.btn-delete-event');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
          const d = e.currentTarget.getAttribute('data-date');
          if (confirm(`Remove event on ${d} ("${CALENDAR_ACTIVITIES_2026[d].title}")?`)) {
            delete CALENDAR_ACTIVITIES_2026[d];
            localStorage.setItem('daimoku_calendar_activities', JSON.stringify(CALENDAR_ACTIVITIES_2026));
            renderAdminCalendarSchedule();
            const calView = document.getElementById('view-calendar');
            if (calView && calView.classList.contains('active')) {
              renderCalendar();
            }
          }
        });
      }
      
      container.appendChild(div);
    });
  }

  // Handle calendar schedule form submission
  const adminCalendarForm = document.getElementById('admin-calendar-form');
  if (adminCalendarForm) {
    adminCalendarForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const dateInput = document.getElementById('calendar-event-date');
      const titleInput = document.getElementById('calendar-event-title');
      const typeInput = document.getElementById('calendar-event-type');
      
      if (!dateInput || !titleInput || !typeInput) return;
      
      const dateStr = dateInput.value;
      const title = titleInput.value.trim();
      const type = typeInput.value;
      
      if (!dateStr || !title) return;
      
      // Save or update
      CALENDAR_ACTIVITIES_2026[dateStr] = { title, type };
      localStorage.setItem('daimoku_calendar_activities', JSON.stringify(CALENDAR_ACTIVITIES_2026));
      
      // Clear title and date form values
      titleInput.value = '';
      
      renderAdminCalendarSchedule();
      const calView = document.getElementById('view-calendar');
      if (calView && calView.classList.contains('active')) {
        renderCalendar();
      }
      
      alert(`Event on ${dateStr} successfully added/updated! 📅`);
    });
  }


  // --- Authentication Screen Controllers & Overlays ---
  const authOverlay = document.getElementById('auth-overlay');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const forgotPasswordForm = document.getElementById('forgot-password-form');
  
  // Adjust recovery form fields based on Firebase configuration
  const recoveryPasswordGroup = document.getElementById('recovery-password-group');
  const recoveryNewPasswordInput = document.getElementById('recovery-new-password');
  const btnRecoverySubmit = document.getElementById('btn-recovery-submit');
  
  if (typeof isFirebaseConfigured !== 'undefined' && isFirebaseConfigured) {
    if (recoveryPasswordGroup) recoveryPasswordGroup.classList.add('hidden');
    if (recoveryNewPasswordInput) recoveryNewPasswordInput.required = false;
    if (btnRecoverySubmit) {
      btnRecoverySubmit.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Reset Email';
    }
  }
  
  function showAuthForm(formToShow) {
    loginForm.classList.remove('active');
    registerForm.classList.remove('active');
    forgotPasswordForm.classList.remove('active');
    formToShow.classList.add('active');
  }
  
  function hideAuthOverlay() {
    authOverlay.classList.add('hidden');
    authOverlay.style.display = 'none';
    // Resume animation if dashboard is active view
    const activeNav = document.querySelector('.nav-item.active');
    if (activeNav && activeNav.id === 'nav-dashboard') {
      setTimeout(() => {
        if (typeof PlantRenderer.resizeCanvas === 'function') {
          PlantRenderer.resizeCanvas();
        }
        if (typeof PlantRenderer.startAnimation === 'function') {
          PlantRenderer.startAnimation();
        }
      }, 50);
    }
    if (window.VCLibrary) {
      setTimeout(() => window.VCLibrary.handleDeepLink(), 100);
    }
  }
  
  function showAuthOverlay() {
    authOverlay.classList.remove('hidden');
    authOverlay.style.display = 'flex';
    showAuthForm(loginForm);
    updateAdminCardsVisibility(false);
    // Stop animation when user is locked/logged out
    if (typeof PlantRenderer.stopAnimation === 'function') {
      PlantRenderer.stopAnimation();
    }
  }

  // Native & Mock Biometric Credential Scanning
  function showBiometricScanningOverlay() {
    let overlay = document.getElementById('biometric-scan-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'biometric-scan-overlay';
      overlay.style.position = 'fixed';
      overlay.style.top = '0';
      overlay.style.left = '0';
      overlay.style.width = '100vw';
      overlay.style.height = '100vh';
      overlay.style.background = 'rgba(0, 0, 0, 0.7)';
      overlay.style.backdropFilter = 'blur(10px)';
      overlay.style.zIndex = '99999';
      overlay.style.display = 'flex';
      overlay.style.flexDirection = 'column';
      overlay.style.alignItems = 'center';
      overlay.style.justifyContent = 'center';
      overlay.style.color = '#ffffff';
      overlay.style.fontFamily = 'var(--font-sans)';
      
      overlay.innerHTML = `
        <div style="background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.2); padding: 40px; border-radius: 24px; text-align: center; max-width: 320px; box-shadow: 0 20px 40px rgba(0,0,0,0.3); display: flex; flex-direction: column; align-items: center; gap: 20px;">
          <div class="bio-icon" style="font-size: 60px; color: #10b981; animation: pulse 1.5s infinite ease-in-out;"><i class="fa-solid fa-fingerprint"></i></div>
          <div style="font-size: 18px; font-weight: 600;">Biometric Verification</div>
          <div style="font-size: 13px; color: #a3a3a3;">Please scan your fingerprint or verify your face to unlock Daimoku Grow.</div>
          <div style="width: 30px; height: 30px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #10b981; border-radius: 50%; animation: spin 1s infinite linear;"></div>
        </div>
        <style>
          @keyframes pulse {
            0% { transform: scale(1); opacity: 0.8; }
            50% { transform: scale(1.1); opacity: 1; text-shadow: 0 0 15px rgba(16, 185, 129, 0.5); }
            100% { transform: scale(1); opacity: 0.8; }
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        </style>
      `;
      document.body.appendChild(overlay);
    }
    overlay.style.display = 'flex';
  }
  
  function hideBiometricScanningOverlay() {
    const overlay = document.getElementById('biometric-scan-overlay');
    if (overlay) {
      overlay.style.display = 'none';
    }
  }

  async function performBiometricLogin() {
    const savedCred = localStorage.getItem('daimoku_biometric_credential');
    if (!savedCred) {
      alert("Biometric login is not enrolled. Please log in normally first and enable Biometric Lock in Settings.");
      return;
    }
    
    const credInfo = JSON.parse(savedCred);
    let authenticated = false;
    
    try {
      if (window.PublicKeyCredential) {
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);
        
        const options = {
          publicKey: {
            challenge: challenge,
            rp: { name: "Daimoku Grow" },
            user: {
              id: new Uint8Array(16),
              name: credInfo.email,
              displayName: credInfo.username
            },
            pubKeyCredParams: [{ type: "public-key", alg: -7 }],
            timeout: 60000,
            authenticatorSelection: {
              authenticatorAttachment: "platform",
              userVerification: "required"
            }
          }
        };
        
        showBiometricScanningOverlay();
        await new Promise(resolve => setTimeout(resolve, 800)); // smooth scanning delay
        const credential = await navigator.credentials.create(options);
        if (credential) {
          authenticated = true;
        }
      }
    } catch (e) {
      console.warn("Native WebAuthn failed or unsupported, using fallback mock.", e);
    }
    
    if (!authenticated) {
      showBiometricScanningOverlay();
      await new Promise(resolve => setTimeout(resolve, 1500)); // mock scan animation delay
      authenticated = true;
    }
    
    hideBiometricScanningOverlay();
    
    try {
      const user = await MockFirebase.auth.signIn(credInfo.email, credInfo.password);
      loadUserStateForLoggedInUser(user);
      hideAuthOverlay();
      
      updateAdminCardsVisibility(user.isAdmin);
      
      updateUI();
      renderTargetsList();
      populateTargetDropdowns();
      
      alert(`Welcome back, ${user.username}! Biometric login successful. 🌸`);
    } catch (err) {
      alert("Biometric login failed: " + err.message);
    }
  }

  // Form Submissions Listeners
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      
      try {
        const user = await MockFirebase.auth.signIn(email, password);
        loadUserStateForLoggedInUser(user);
        hideAuthOverlay();
        
        updateAdminCardsVisibility(user.isAdmin);
        
        updateUI();
        renderTargetsList();
        populateTargetDropdowns();
        
        // Auto redirect to dashboard
        const navDashboard = document.getElementById('nav-dashboard');
        if (navDashboard) navDashboard.click();
        
        alert(`Welcome back, ${user.username}! 🙏`);
      } catch(err) {
        alert("Login failed: " + err.message);
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('register-username').value.trim();
      const email = document.getElementById('register-email').value.trim();
      const password = document.getElementById('register-password').value;
      const block = document.getElementById('register-block').value;
      const code = document.getElementById('register-code').value.trim();
      
      if (password.length < 6) {
        alert("Password must be at least 6 characters.");
        return;
      }
      
      try {
        const user = await MockFirebase.auth.signUp(username, email, password, block, code);
        loadUserStateForLoggedInUser(user);
        hideAuthOverlay();
        
        updateAdminCardsVisibility(user.isAdmin);
        
        updateUI();
        renderTargetsList();
        populateTargetDropdowns();
        
        // Auto redirect to dashboard
        const navDashboard = document.getElementById('nav-dashboard');
        if (navDashboard) navDashboard.click();
        
        alert(`Account created successfully! Welcome to the ${block} Block, ${username}! 🌸`);
      } catch(err) {
        alert("Registration failed: " + err.message);
      }
    });
  }

  if (forgotPasswordForm) {
    forgotPasswordForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('recovery-email').value;
      
      const firebaseActive = (typeof isFirebaseConfigured !== 'undefined' && isFirebaseConfigured);
      let newPassword = '';
      
      if (!firebaseActive) {
        newPassword = document.getElementById('recovery-new-password').value;
        if (newPassword.length < 6) {
          alert("Password must be at least 6 characters.");
          return;
        }
      }
      
      try {
        await MockFirebase.auth.resetPassword(email, newPassword);
        if (!firebaseActive) {
          alert("Password updated successfully! Please log in with your new credentials.");
        }
        showAuthForm(loginForm);
      } catch(err) {
        alert("Error: " + err.message);
      }
    });
  }

  // Auth Screen Links toggles
  const linkToRegister = document.getElementById('link-to-register');
  if (linkToRegister) {
    linkToRegister.addEventListener('click', (e) => {
      e.preventDefault();
      showAuthForm(registerForm);
    });
  }
  
  const linkToLogin = document.getElementById('link-to-login');
  if (linkToLogin) {
    linkToLogin.addEventListener('click', (e) => {
      e.preventDefault();
      showAuthForm(loginForm);
    });
  }
  
  const linkToForgot = document.getElementById('link-to-forgot');
  if (linkToForgot) {
    linkToForgot.addEventListener('click', (e) => {
      e.preventDefault();
      showAuthForm(forgotPasswordForm);
    });
  }
  
  const linkToLoginFromRecovery = document.getElementById('link-to-login-from-recovery');
  if (linkToLoginFromRecovery) {
    linkToLoginFromRecovery.addEventListener('click', (e) => {
      e.preventDefault();
      showAuthForm(loginForm);
    });
  }
  
  const btnBiometricLogin = document.getElementById('btn-biometric-login');
  if (btnBiometricLogin) {
    btnBiometricLogin.addEventListener('click', performBiometricLogin);
  }

  // Biometric Setting Lock switch listener
  const settingBiometricLock = document.getElementById('setting-biometric-lock');
  if (settingBiometricLock) {
    const savedCred = localStorage.getItem('daimoku_biometric_credential');
    settingBiometricLock.checked = !!savedCred;
    
    settingBiometricLock.addEventListener('change', (e) => {
      const user = MockFirebase.auth.getCurrentUser();
      if (!user) {
        alert("Please log in first!");
        settingBiometricLock.checked = false;
        return;
      }
      
      if (e.target.checked) {
        const cred = {
          email: user.email,
          username: user.username,
          password: user.password
        };
        localStorage.setItem('daimoku_biometric_credential', JSON.stringify(cred));
        alert("Biometric Lock enrolled! You can now log in using FaceID/TouchID on this device.");
      } else {
        localStorage.removeItem('daimoku_biometric_credential');
        alert("Biometric Lock disabled.");
      }
    });
  }

  // Logout Button
  const btnLogoutHeader = document.getElementById('btn-logout');
  if (btnLogoutHeader) {
    btnLogoutHeader.addEventListener('click', () => {
      if (confirm("Are you sure you want to log out?")) {
        MockFirebase.auth.signOut();
        showAuthOverlay();
        
        // Hide badge and logout button in header
        document.getElementById('user-block-badge').classList.add('hidden');
        btnLogoutHeader.classList.add('hidden');

        
        // Hide admin cards
        updateAdminCardsVisibility(false);
        
        alert("You have logged out successfully.");
      }
    });
  }

  // initGardenSubviews deleted as subviews are rolled back to separate bottom navigation tabs

  // --- Boot Sequences ---
  loadState();
  
  // Ensure lastChantedDate is valid (fixes the blank/NaN bug)
  const parsedLastChanted = new Date(state.lastChantedDate);
  if (isNaN(parsedLastChanted.getTime())) {
    state.lastChantedDate = new Date().toISOString();
    state.health = 100;
  }
  
  initNavigation();
  updateSkyTheme();
  updateCampaignTabVisibility();
  updateQuote();
  renderTargetsList();
  populateTargetDropdowns();
  
  if (logDateInput) {
    logDateInput.addEventListener('change', populateTargetDropdowns);
  }
  
  if (timerTargetTrigger && timerTargetDropdown) {
    timerTargetTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = timerTargetDropdown.classList.contains('hidden');
      closeTargetPickerDropdowns();
      if (willOpen) {
        timerTargetDropdown.classList.remove('hidden');
        timerTargetTrigger.setAttribute('aria-expanded', 'true');
      }
    });
  }
  if (manualTargetTrigger && manualTargetDropdown) {
    manualTargetTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = manualTargetDropdown.classList.contains('hidden');
      closeTargetPickerDropdowns();
      if (willOpen) {
        manualTargetDropdown.classList.remove('hidden');
        manualTargetTrigger.setAttribute('aria-expanded', 'true');
      }
    });
  }
  document.addEventListener('click', (e) => {
    if (timerTargetPicker && !timerTargetPicker.contains(e.target) && manualTargetPicker && !manualTargetPicker.contains(e.target)) {
      closeTargetPickerDropdowns();
    }
  });
  
  // Check session status on boot
  const bootUser = MockFirebase.auth.getCurrentUser();
  if (bootUser) {
    hideAuthOverlay();
    updateCampaignTabVisibility();
    
    // Check admin status
    updateAdminCardsVisibility(bootUser.isAdmin);
    if (window.VCLibrary) window.VCLibrary.handleDeepLink();
  } else {
    showAuthOverlay();
    updateCampaignTabVisibility();
  }
  
  // Initialize Plant Canvas
  const canvasElement = document.getElementById('plant-canvas');
  PlantRenderer.init(canvasElement);
  if (typeof PlantRenderer.stopAnimation === 'function') {
    PlantRenderer.stopAnimation(); // Stop rendering loop until navigation routes to dashboard
  }
  
  if (canvasElement) {
    canvasElement.addEventListener('click', (e) => {
      const rect = canvasElement.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      
      const inCenterX = (clickX >= rect.width * 0.25) && (clickX <= rect.width * 0.75);
      const inCenterY = (clickY >= rect.height * 0.1) && (clickY <= rect.height * 0.7);
      
      if (inCenterX && inCenterY) {
        openLeavesModal();
      }
    });
  }
  
  // Run notification check immediately on boot, and check every 5 minutes
  runNotificationsChecks();
  setInterval(runNotificationsChecks, 1000 * 60 * 5);

  // --- Encouragement Pop-ups & Revival Helpers (Moved early definitions) ---

  const ENCOURAGEMENTS = [
    "Wonderful chanting! Every single Daimoku resounds throughout the entire universe! 🌌✨",
    "Brilliant effort! Your consistent Daimoku is watering the roots of your happiness! 🌸🌱",
    "Fantastic session! 'A person of chanting is never defeated.' Keep shining! 🦁☀️",
    "Amazing! Chanting Nam-myoho-renge-kyo is like the roar of a lion. Victory is yours! 🦁💪",
    "Beautiful rhythm! You are tapping the boundless wisdom of the universe within your heart! 💖🧘",
    "Superb consistency! Great trees grow from small, daily efforts. You are doing great! 🌳⭐",
    "Incredible focus! Your prayers are transforming any poison into sweet medicine! 🧪➡️🍬",
    "Resounding victory! Keep chanting with the vibrant rhythm of a galloping horse! 🐎✨",
    "Sincere and powerful! You have watered your garden with the light of Buddhahood! ☀️🌷",
    "Spectacular! No prayer is left unanswered. Trust in the power of your Daimoku! 🙏✨",
    "Chant with joy! Chanting Daimoku itself is the highest form of absolute happiness! 😊💖",
    "A fresh start today! Nichiren Buddhism is about starting from this very moment! 🌅🌱",
    "Magnificent dedication! You are building an indestructible fortress of happiness! 🏰💎",
    "Deep conviction! Your prayers are opening the golden treasury of your own life! 🪙✨",
    "Splendid rhythm! Consistent Daimoku morning and evening brings complete freedom! ☀️🌙",
    "Courageous heart! Your chanting dispels all darkness and brings forth infinite hope! 🌟🦁",
    "Wonderful dedication! The key to victory is to continue chanting, no matter what! 🙌🔥",
    "Inspirational effort! One day at a time, you are creating a beautiful, blooming life! 🌸🌺",
    "Joyful sound! Your voice is a song of peace that harmonizes your entire environment! 🎵🕊️",
    "Keep going! The lotus flower blooms most beautifully in the muddy water! 🪷💧",
    "Pure light! You have connected your life with the fundamental power of the cosmos! 🌌💫",
    "Radiant energy! Your chanting has filled your life with boundless courage and hope! ⚡☀️",
    "Masterful session! Consistency is the direct path to achieving your determinations! 🎯🏆",
    "Unshakeable faith! Even when it is tough, a sincere prayer moves everything! ⛰️🌊",
    "Fantastic chanting! Believe in yourself and the ultimate power of your own life-force! 🌟🧘",
    "Brilliant practice! You are developing the heart of a great champion! 🏆🦁",
    "Beautifully done! The sun of Buddhahood is rising in your heart right now! 🌅💛",
    "Chanting is power! Let's continue with fresh energy and dynamic action! 🚀✨",
    "Pure dedication! The seeds of victory you sow today will bloom into amazing flowers! 🌻✨",
    "Perfect harmony! Your Daimoku is the key to absolute peace and boundless joy! 🕊️💖"
  ];

  function showEncouragementPopUp(customText = "", customTitle = "") {
    const modal = document.getElementById('encouragement-modal');
    const msgEl = document.getElementById('encouragement-message');
    const titleEl = document.getElementById('encouragement-title');
    if (modal && msgEl) {
      if (customText) {
        msgEl.textContent = customText;
      } else {
        const randomIndex = Math.floor(Math.random() * ENCOURAGEMENTS.length);
        msgEl.textContent = ENCOURAGEMENTS[randomIndex];
      }
      if (titleEl) {
        titleEl.textContent = customTitle || "Session Recorded! 🙏";
      }
      modal.style.display = 'flex';
      modal.classList.remove('hidden');
    }
  }

  const btnCloseEncouragement = document.getElementById('btn-close-encouragement');
  if (btnCloseEncouragement) {
    btnCloseEncouragement.addEventListener('click', () => {
      const modal = document.getElementById('encouragement-modal');
      const titleEl = document.getElementById('encouragement-title');
      if (modal) {
        modal.style.display = 'none';
        modal.classList.add('hidden');
      }
      if (titleEl) {
        titleEl.textContent = "Session Recorded! 🙏";
      }
    });
  }

  // --- Fireworks & Badge Celebration System ---

  class CelebrationParticle {
    constructor(x, y, color) {
      this.x = x;
      this.y = y;
      this.color = color;
      this.radius = Math.random() * 3 + 1.5;
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.gravity = 0.1;
      this.friction = 0.98;
      this.alpha = 1;
      this.decay = Math.random() * 0.015 + 0.01;
    }

    update() {
      this.vx *= this.friction;
      this.vy *= this.friction;
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= this.decay;
    }

    draw(ctx) {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 6;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.restore();
    }
  }

  class CelebrationRocket {
    constructor(startX, startY, targetX, targetY, color, particleColors) {
      this.x = startX;
      this.y = startY;
      this.targetX = targetX;
      this.targetY = targetY;
      this.color = color;
      this.particleColors = particleColors;
      const dx = targetX - startX;
      const dy = targetY - startY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const speed = 10;
      this.vx = (dx / distance) * speed;
      this.vy = (dy / distance) * speed;
      this.exploded = false;
      this.trail = [];
    }

    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 8) this.trail.shift();
      this.x += this.vx;
      this.y += this.vy;
      if (this.vy >= 0 || this.y <= this.targetY) {
        this.exploded = true;
      }
    }

    draw(ctx) {
      ctx.save();
      if (this.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(this.trail[0].x, this.trail[0].y);
        for (let i = 1; i < this.trail.length; i++) {
          ctx.lineTo(this.trail[i].x, this.trail[i].y);
        }
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
      ctx.restore();
    }
  }

  function getColorsForRarity(rarity) {
    switch (rarity) {
      case 'legendary':
        return ['#ffd700', '#ffcc00', '#ffa500', '#ff8c00', '#ff4500', '#ffffff'];
      case 'rare':
        return ['#8a2be2', '#9370db', '#da70d6', '#ba55d3', '#ff00ff', '#ffffff'];
      case 'milestone':
        return ['#008080', '#20b2aa', '#3cb371', '#2e8b57', '#00ff7f', '#ffffff'];
      case 'endeavor':
      default:
        return ['#8ea68e', '#8fbc8f', '#98fb98', '#c2d9c2', '#e2ede2', '#ffffff'];
    }
  }

  function startFireworks(rarity) {
    celebrationCanvas = document.getElementById('celebration-canvas');
    if (!celebrationCanvas) return;
    celebrationCtx = celebrationCanvas.getContext('2d');
    isCelebrationActive = true;
    
    const dpr = window.devicePixelRatio || 1;
    celebrationCanvas.width = window.innerWidth * dpr;
    celebrationCanvas.height = window.innerHeight * dpr;
    celebrationCtx.scale(dpr, dpr);
    
    celebrationCanvas.style.width = window.innerWidth + 'px';
    celebrationCanvas.style.height = window.innerHeight + 'px';
    celebrationCanvas.style.display = 'block';
    
    celebrationParticles = [];
    celebrationRockets = [];
    
    if (celebrationAnimationId) {
      cancelAnimationFrame(celebrationAnimationId);
    }
    if (celebrationDurationTimeout) {
      clearTimeout(celebrationDurationTimeout);
    }
    
    const colors = getColorsForRarity(rarity);
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    // Launch a few initial rockets
    const numRockets = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numRockets; i++) {
      setTimeout(() => {
        if (!isCelebrationActive) return;
        const startX = w * (0.2 + Math.random() * 0.6);
        const startY = h;
        const targetX = w * (0.15 + Math.random() * 0.7);
        const targetY = h * (0.2 + Math.random() * 0.45);
        const color = colors[Math.floor(Math.random() * colors.length)];
        celebrationRockets.push(new CelebrationRocket(startX, startY, targetX, targetY, color, colors));
      }, i * 400);
    }
    
    // Continually launch rockets for 4 seconds
    const intervalId = setInterval(() => {
      if (!isCelebrationActive) {
        clearInterval(intervalId);
        return;
      }
      const startX = w * (0.2 + Math.random() * 0.6);
      const startY = h;
      const targetX = w * (0.15 + Math.random() * 0.7);
      const targetY = h * (0.2 + Math.random() * 0.45);
      const color = colors[Math.floor(Math.random() * colors.length)];
      celebrationRockets.push(new CelebrationRocket(startX, startY, targetX, targetY, color, colors));
    }, 1200);
    
    function animate() {
      celebrationCtx.clearRect(0, 0, w, h);
      
      // Update & Draw Rockets
      for (let i = celebrationRockets.length - 1; i >= 0; i--) {
        const rocket = celebrationRockets[i];
        rocket.update();
        rocket.draw(celebrationCtx);
        
        if (rocket.exploded) {
          const numParticles = rarity === 'legendary' ? 100 : (rarity === 'rare' ? 70 : 50);
          for (let p = 0; p < numParticles; p++) {
            const pColor = rocket.particleColors[Math.floor(Math.random() * rocket.particleColors.length)];
            celebrationParticles.push(new CelebrationParticle(rocket.x, rocket.y, pColor));
          }
          celebrationRockets.splice(i, 1);
        }
      }
      
      // Update & Draw Particles
      for (let i = celebrationParticles.length - 1; i >= 0; i--) {
        const particle = celebrationParticles[i];
        particle.update();
        particle.draw(celebrationCtx);
        
        if (particle.alpha <= 0) {
          celebrationParticles.splice(i, 1);
        }
      }
      
      if (isCelebrationActive) {
        celebrationAnimationId = requestAnimationFrame(animate);
      }
    }
    
    animate();
    
    celebrationDurationTimeout = setTimeout(() => {
      clearInterval(intervalId);
      stopFireworksGracefully();
    }, 6000);
  }

  function stopFireworksGracefully() {
    isCelebrationActive = false;
    celebrationRockets = [];
    setTimeout(() => {
      if (celebrationAnimationId) {
        cancelAnimationFrame(celebrationAnimationId);
        celebrationAnimationId = null;
      }
      const canvas = document.getElementById('celebration-canvas');
      if (canvas) {
        canvas.style.display = 'none';
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }, 1500);
  }

  function showBadgePreviewModal(badge, isUnlocked) {
    const modal = document.getElementById('badge-unlock-modal');
    const icon = document.getElementById('unlock-badge-icon');
    const tier = document.getElementById('unlock-badge-tier');
    const title = document.getElementById('unlock-badge-title');
    const desc = document.getElementById('unlock-badge-desc');
    const card = document.querySelector('.badge-unlock-card');
    const closeBtn = document.getElementById('btn-close-badge-unlock');
    
    if (modal && icon && tier && title && desc && card && closeBtn) {
      isManualPreview = true;
      
      setBadgeIcon(icon, badge.icon, true);
      title.textContent = badge.title;
      desc.textContent = badge.desc;
      
      const tierText = badge.tier || 'endeavor';
      tier.textContent = isUnlocked ? tierText : `${tierText} (Pending)`;
      tier.className = `badge-tier ${tierText}`;
      
      // Dynamic color style for center badge icon container
      const iconContainer = card.querySelector('.modal-badge-icon');
      if (iconContainer) {
        iconContainer.className = `modal-badge-icon ${tierText}`;
        if (!isUnlocked) {
          iconContainer.style.filter = 'grayscale(0.2) opacity(0.8)';
        } else {
          iconContainer.style.filter = 'none';
        }
      }
      
      card.classList.remove('legendary-glow', 'rare-glow', 'milestone-glow');
      card.classList.remove('swirl-anim', 'zoom-anim');
      
      if (isUnlocked) {
        if (tierText === 'legendary') card.classList.add('legendary-glow');
        else if (tierText === 'rare') card.classList.add('rare-glow');
        else if (tierText === 'milestone') card.classList.add('milestone-glow');
        
        card.classList.add('swirl-anim');
        closeBtn.textContent = "Awesome! 🎉";
        
        startFireworks(tierText);
      } else {
        card.classList.add('zoom-anim');
        closeBtn.textContent = "Close";
      }
      
      // Force restart CSS animation
      card.style.animation = 'none';
      void card.offsetWidth; /* trigger reflow */
      card.style.animation = '';
      
      modal.style.display = 'flex';
      modal.classList.remove('hidden');
    }
  }

  function queueBadgeCelebration(badge) {
    celebrationQueue.push(badge);
    if (!isCelebrationActive) {
      showNextCelebration();
    }
  }

  function showNextCelebration() {
    if (celebrationQueue.length === 0) {
      isCelebrationActive = false;
      return;
    }
    isCelebrationActive = true;
    isManualPreview = false;
    const badge = celebrationQueue.shift();
    
    const modal = document.getElementById('badge-unlock-modal');
    const icon = document.getElementById('unlock-badge-icon');
    const tier = document.getElementById('unlock-badge-tier');
    const title = document.getElementById('unlock-badge-title');
    const desc = document.getElementById('unlock-badge-desc');
    const card = document.querySelector('.badge-unlock-card');
    const closeBtn = document.getElementById('btn-close-badge-unlock');
    
    if (modal && icon && tier && title && desc && card) {
      setBadgeIcon(icon, badge.icon, true);
      title.textContent = badge.title;
      desc.textContent = badge.desc;
      
      const tierText = badge.tier || 'endeavor';
      tier.textContent = tierText;
      tier.className = `badge-tier ${tierText}`;
      
      if (closeBtn) {
        closeBtn.textContent = "Awesome! 🎉";
      }
      
      // Dynamic color style for center badge icon container
      const iconContainer = card.querySelector('.modal-badge-icon');
      if (iconContainer) {
        iconContainer.className = `modal-badge-icon ${tierText}`;
        iconContainer.style.filter = 'none';
      }
      
      card.classList.remove('legendary-glow', 'rare-glow', 'milestone-glow');
      card.classList.remove('swirl-anim', 'zoom-anim');
      
      if (tierText === 'legendary') card.classList.add('legendary-glow');
      else if (tierText === 'rare') card.classList.add('rare-glow');
      else if (tierText === 'milestone') card.classList.add('milestone-glow');

      card.classList.add('swirl-anim');
 
      // Force restart CSS animation for consecutive modals
      card.style.animation = 'none';
      void card.offsetWidth; /* trigger reflow */
      card.style.animation = '';
 
      modal.style.display = 'flex';
      modal.classList.remove('hidden');
      
      startFireworks(tierText);
    }
  }

  const btnCloseBadgeUnlock = document.getElementById('btn-close-badge-unlock');
  if (btnCloseBadgeUnlock) {
    btnCloseBadgeUnlock.addEventListener('click', () => {
      const modal = document.getElementById('badge-unlock-modal');
      if (modal) {
        modal.style.display = 'none';
        modal.classList.add('hidden');
      }
      
      stopFireworksGracefully();
      
      if (isManualPreview) {
        isManualPreview = false;
      } else {
        isCelebrationActive = false;
        showNextCelebration();
      }
    });
  }

  // Campaign 1 Million / Milestone Celebration Announcement Controller
  function checkCampaignMilestoneNotification(campaignId, globalHours) {
    if (isNaN(globalHours) || globalHours < 333) return;
    const cid = campaignId || 'campaign-1';
    // Never fire milestone popups for ended or inactive campaigns
    if (typeof isCampaignActiveToday === 'function' && !isCampaignActiveToday(cid)) return;
    const totalDaimoku = (globalHours * 1000000) / 333;
    const millionsDone = Math.floor(totalDaimoku / 1000000);
    if (millionsDone < 1) return;

    for (let m = 1; m <= millionsDone; m++) {
      const storageKey = `daimoku_milestone_${cid}_${m}M_announced`;
      if (!localStorage.getItem(storageKey)) {
        // Mark as seen immediately so it is ONE TIME ONLY
        localStorage.setItem(storageKey, 'true');
        showMilestoneAnnouncement(m);
        break;
      }
    }
  }

  function showMilestoneAnnouncement(milestoneMillion, type = 'campaign', isPreview = false) {
    const modal = document.getElementById('campaign-milestone-modal');
    const headline = document.getElementById('milestone-announce-headline');
    const subtext = document.getElementById('milestone-announce-subtext');
    if (!modal) return;

    if (typeof playGong === 'function') {
      playGong();
    }

    if (headline) {
      headline.innerHTML = `
        <div style="font-size: clamp(38px, 11vw, 50px); font-weight: 900; line-height: 1; letter-spacing: -0.5px; background: linear-gradient(135deg, #f59e0b 0%, #d97706 60%, #b45309 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; filter: drop-shadow(0 2px 8px rgba(217, 119, 6, 0.25)); font-family: var(--font-serif);">
          ${milestoneMillion} MILLION
        </div>
        <div style="font-size: 20px; font-weight: 800; letter-spacing: 1.5px; color: var(--primary); text-transform: uppercase; margin-top: 6px;">
          DAIMOKU DONE!
        </div>
      `;
    }
    if (subtext) {
      if (type === 'personal') {
        subtext.textContent = `A magnificent personal victory! You have chanted over ${milestoneMillion} Million Daimoku (${milestoneMillion * 333} hours)! Daisaku Ikeda teaches: "Those who chant Nam-myoho-renge-kyo are the happiest and strongest people in the world." 🌸`;
      } else {
        subtext.textContent = `Tremendous victory milestone achieved together across all blocks! We have reached ${milestoneMillion} Million Daimoku! Let's keep chanting towards total victory! 🦁🌸`;
      }
    }

    modal.style.display = 'flex';
    modal.classList.remove('hidden');

    const card = modal.querySelector('.badge-unlock-card');
    if (card) {
      card.style.animation = 'none';
      void card.offsetWidth;
      card.style.animation = '';
    }

    if (typeof startFireworks === 'function') {
      startFireworks('legendary');
    }
  }

  function dismissMilestoneAnnouncement() {
    isCelebrationActive = false;
    const modal = document.getElementById('campaign-milestone-modal');
    if (modal) {
      modal.style.display = 'none';
      modal.classList.add('hidden');
    }
    if (typeof stopFireworksGracefully === 'function') {
      stopFireworksGracefully();
    }
  }

  const btnCloseMilestoneAnnounce = document.getElementById('btn-close-milestone-announce');
  if (btnCloseMilestoneAnnounce) {
    btnCloseMilestoneAnnounce.addEventListener('click', dismissMilestoneAnnouncement);
  }

  const btnIconCloseMilestone = document.getElementById('btn-icon-close-milestone');
  if (btnIconCloseMilestone) {
    btnIconCloseMilestone.addEventListener('click', dismissMilestoneAnnouncement);
  }

  const milestoneModalOverlay = document.getElementById('campaign-milestone-modal');
  if (milestoneModalOverlay) {
    milestoneModalOverlay.addEventListener('click', (e) => {
      // Close if user taps on the dark backdrop outside the card
      if (e.target === milestoneModalOverlay) {
        dismissMilestoneAnnouncement();
      }
    });
  }

  // Unified Milestone Checker (Campaign & Personal 1M, 2M, etc.)
  function checkAllMilestoneAnnouncements() {
    // 1. Check only currently active (non-expired) campaigns
    try {
      if (typeof MockFirebase !== 'undefined' && MockFirebase.db && MockFirebase.db.isCampaignsLoaded()) {
        const contributions = MockFirebase.db.getCampaignContributions() || [];
        const customCampaigns = MockFirebase.db.getCustomCampaigns() || [];
        const allCampaignIds = [...customCampaigns];
        if (allCampaignIds.length === 0) allCampaignIds.push('campaign-1');
        
        allCampaignIds.forEach(cid => {
          if (typeof isCampaignActiveToday === 'function' && !isCampaignActiveToday(cid)) return;
          const cContribs = contributions.filter(item => item.campaignId === cid);
          const globalSecs = cContribs.reduce((sum, item) => sum + (Number(item.durationSeconds) || 0), 0);
          const globalHours = globalSecs / 3600;
          checkCampaignMilestoneNotification(cid, globalHours);
        });
      }
    } catch (e) {
      console.warn("Campaign milestone check error:", e);
    }

    // 2. Check personal total Daimoku (333h = 1M, 666h = 2M)
    try {
      if (typeof state !== 'undefined' && state && state.totalSeconds) {
        const personalHours = state.totalSeconds / 3600;
        const personalDaimoku = (personalHours * 1000000) / 333;
        const personalMillions = Math.floor(personalDaimoku / 1000000);
        if (personalMillions >= 1) {
          for (let m = 1; m <= personalMillions; m++) {
            const storageKey = `daimoku_personal_milestone_${m}M_announced`;
            if (!localStorage.getItem(storageKey)) {
              localStorage.setItem(storageKey, 'true');
              showMilestoneAnnouncement(m, 'personal');
              break;
            }
          }
        }
      }
    } catch (e) {
      console.warn("Personal milestone check error:", e);
    }
  }

  

  function checkNewAchievements() {
    if (!state.unlockedAchievements) {
      state.unlockedAchievements = [];
    }
    const newUnlocks = [];
    ACHIEVEMENTS_LIST.forEach(ach => {
      if (ach.check(state)) {
        if (!state.unlockedAchievements.includes(ach.id)) {
          state.unlockedAchievements.push(ach.id);
          newUnlocks.push(ach);
        }
      }
    });

    if (newUnlocks.length > 0) {
      saveState();
      newUnlocks.forEach(ach => {
        queueBadgeCelebration(ach);
      });
      return true;
    }
    return false;
  }

  function initializeUnlockedAchievements(silent = true) {
    if (!state.unlockedAchievements) {
      state.unlockedAchievements = [];
    }
    let stateChanged = false;
    ACHIEVEMENTS_LIST.forEach(ach => {
      if (ach.check(state)) {
        if (!state.unlockedAchievements.includes(ach.id)) {
          state.unlockedAchievements.push(ach.id);
          stateChanged = true;
        }
      }
    });
    if (stateChanged && silent) {
      localStorage.setItem('daimoku_grow_state', JSON.stringify(state));
      const user = MockFirebase.auth.getCurrentUser();
      if (user) {
        MockFirebase.db.saveUserState(user.email, state);
      }
    }

    // One-time retroactive badge showcase for the new animation update
    const hasRetriggered = localStorage.getItem('daimoku_grow_badges_retriggered_v34');
    if (!hasRetriggered && state.unlockedAchievements.length > 0) {
      state.unlockedAchievements.forEach(achId => {
        const ach = ACHIEVEMENTS_LIST.find(x => x.id === achId);
        if (ach) {
          queueBadgeCelebration(ach);
        }
      });
      localStorage.setItem('daimoku_grow_badges_retriggered_v34', 'true');
    }
  }

  function checkThreeConsecutiveDays(datesArray) {
    if (datesArray.length < 3) return false;
    const timestamps = datesArray.map(d => new Date(d + 'T12:00:00').getTime());
    const oneDayMs = 24 * 60 * 60 * 1000;
    
    for (let i = 0; i <= timestamps.length - 3; i++) {
      const t1 = timestamps[i];
      const t2 = timestamps[i+1];
      const t3 = timestamps[i+2];
      if (t2 - t1 === oneDayMs && t3 - t2 === oneDayMs) {
        return true;
      }
    }
    return false;
  }

  function getActiveRevivalDates(validDates) {
    if (!validDates || validDates.length === 0) return [];
    
    const sorted = [...new Set(validDates)].sort();
    const timestamps = sorted.map(d => new Date(d + 'T12:00:00').getTime());
    const oneDayMs = 24 * 60 * 60 * 1000;
    
    const todayLocalStr = new Date().toISOString().split('T')[0];
    const yesterdayLocalStr = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const todayT = new Date(todayLocalStr + 'T12:00:00').getTime();
    const yesterdayT = new Date(yesterdayLocalStr + 'T12:00:00').getTime();
    
    let lastIndex = -1;
    for (let i = timestamps.length - 1; i >= 0; i--) {
      if (timestamps[i] === todayT || timestamps[i] === yesterdayT) {
        lastIndex = i;
        break;
      }
    }
    
    if (lastIndex === -1) {
      return [];
    }
    
    const activeList = [sorted[lastIndex]];
    let expectedT = timestamps[lastIndex] - oneDayMs;
    
    for (let i = lastIndex - 1; i >= 0; i--) {
      if (timestamps[i] === expectedT) {
        activeList.unshift(sorted[i]);
        expectedT -= oneDayMs;
      } else {
        break; // Gap detected, streak broken
      }
    }
    
    return activeList;
  }

  function getActiveRevivalStreak(revivalDates) {
    return getActiveRevivalDates(revivalDates).length;
  }

  function rebuildRevivalDates() {
    // Recompute totalSeconds from sessions to ensure they are always in sync!
    if (state.sessions) {
      state.totalSeconds = state.sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    } else {
      state.totalSeconds = 0;
    }

    if (!state.sessions || state.sessions.length === 0) {
      state.revivalDates = [];
      return;
    }

    // 1. Group sessions by date (YYYY-MM-DD)
    const dateMap = {};
    state.sessions.forEach(s => {
      if (!s.date) return;
      const dateKey = s.date.split('T')[0];
      dateMap[dateKey] = (dateMap[dateKey] || 0) + s.durationSeconds;
    });

    // 2. Find all dates with at least 15 minutes (900 seconds)
    const validDates = Object.keys(dateMap).filter(dateKey => dateMap[dateKey] >= 900);
    validDates.sort(); // Sort chronologically

    // 3. Check if there are 3 consecutive days in the current active revival streak
    const activeRevivalCount = getActiveRevivalStreak(validDates);
    const consecutiveFound = activeRevivalCount >= 3;

    if (consecutiveFound) {
      if (state.isDead) {
        state.isDead = false;
        state.health = 100;
        state.revivalDates = [];
        state.lastNotifiedThreshold = 0; // Reset notification threshold
        
        // Reset lastChantedDate to the most recent session's date, or current time if none
        if (state.sessions && state.sessions.length > 0) {
          const sorted = [...state.sessions].sort((a, b) => new Date(b.date) - new Date(a.date));
          state.lastChantedDate = sorted[0].date;
        } else {
          state.lastChantedDate = new Date().toISOString();
        }
        
        localStorage.setItem('daimoku_grow_state', JSON.stringify(state));
        const user = MockFirebase.auth.getCurrentUser();
        if (user) {
          MockFirebase.db.saveUserState(user.email, state);
        }
        console.log("Self-healing: Plant revived based on 3-day active streak.");
      }
      return;
    }

    // 4. If the plant is dead, populate revivalDates with only active consecutive streak dates
    if (state.isDead) {
      state.revivalDates = getActiveRevivalDates(validDates);
    } else {
      state.revivalDates = [];
    }
  }

  function updateRevivalProgress(sessionDateStr, durationSeconds) {
    if (!state.isDead) return;
    if (!state.revivalDates) state.revivalDates = [];
    
    // Normalize date string to ignore any time component
    const normalizedDateStr = sessionDateStr.split('T')[0];
    
    const dateSessions = state.sessions.filter(s => s.date.split('T')[0] === normalizedDateStr);
    const totalSecsForDate = dateSessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    
    if (totalSecsForDate >= 900) { // 900 seconds = 15 minutes
      if (!state.revivalDates.includes(normalizedDateStr)) {
        state.revivalDates.push(normalizedDateStr);
        state.revivalDates.sort();
      }
    }
    
    // Enforce active consecutive streak filter on current revival progress dates
    state.revivalDates = getActiveRevivalDates(state.revivalDates);
    
    if (checkThreeConsecutiveDays(state.revivalDates)) {
      state.isDead = false;
      state.health = 100;
      state.revivalDates = [];
      state.lastNotifiedThreshold = 0; // Reset notification threshold
      
      // Reset lastChantedDate to the most recent session's date, or current time if none
      if (state.sessions && state.sessions.length > 0) {
        const sorted = [...state.sessions].sort((a, b) => new Date(b.date) - new Date(a.date));
        state.lastChantedDate = sorted[0].date;
      } else {
        state.lastChantedDate = new Date().toISOString();
      }
      
      localStorage.setItem('daimoku_grow_state', JSON.stringify(state));
      const user = MockFirebase.auth.getCurrentUser();
      if (user) {
        MockFirebase.db.saveUserState(user.email, state);
      }
      
      showEncouragementPopUp("Wonderful! Your plant has been successfully revived through 3 days of consecutive Daimoku! Keep the rhythm strong! 🪷🌸");
    }
  }

  // Periodic decay check while app is open (every 10 seconds)
  setInterval(() => {
    if (!state.isDead && timerState !== 'running' && MockFirebase.auth.getCurrentUser()) {
      applyTimeDecay();
      updateUI();
    }
  }, 10000);
  
  // Register PWA Service Worker
  if ('serviceWorker' in navigator) {
    // Force reload on new service worker activation
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!refreshing) {
        refreshing = true;
        console.log("Service Worker controller changed! Reloading page...");
        window.location.reload();
      }
    });

    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js?v=137')
        .then(async (reg) => {
          console.log('Service Worker registered successfully!', reg.scope);
          
          // Force update check safely
          if (reg.update) {
            reg.update().catch(err => {
              console.log("Service Worker update check skipped / offline:", err.message);
            });
          }
          
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log("New service worker version detected! Reloading to apply update...");
                window.location.reload();
              }
            });
          });
          
          // Auto-check for updates on focus, tab visibility change, and every 60 seconds
          const checkSWUpdate = () => {
            if (navigator.onLine && reg && reg.update) {
              reg.update().catch(() => {});
            }
          };
          window.addEventListener('focus', checkSWUpdate);
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') checkSWUpdate();
          });
          setInterval(checkSWUpdate, 60000);
          
          // Request permissions and register syncs
          try {
            if ('periodicSync' in reg) {
              const status = await navigator.permissions.query({
                name: 'periodic-background-sync',
              });
              if (status.state === 'granted') {
                await reg.periodicSync.register('check-decay-and-reminders', {
                  minInterval: 6 * 60 * 60 * 1000, // Check every 6 hours
                });
                console.log("Periodic background sync registered!");
              }
            }
            if ('sync' in reg) {
              await reg.sync.register('check-decay-and-reminders-sync');
              console.log("Background sync registered!");
            }
          } catch (syncErr) {
            console.warn("Sync registration skipped/failed:", syncErr);
          }
        })
        .catch(err => console.error('Service Worker registration failed:', err));
    });
  }

  // --- Auto Fullscreen ---
  function goFullscreen() {
    if (document.documentElement.requestFullscreen) {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.log(`Error attempting to enable fullscreen: ${err.message}`);
        });
      }
    } else if (document.documentElement.webkitRequestFullscreen) {
      if (!document.webkitFullscreenElement) {
        document.documentElement.webkitRequestFullscreen();
      }
    } else {
      console.log("Fullscreen API is not supported on this device/browser.");
    }
    document.body.removeEventListener('click', goFullscreen);
    document.body.removeEventListener('touchstart', goFullscreen);
  }
  
  document.body.addEventListener('click', goFullscreen);
  document.body.addEventListener('touchstart', goFullscreen);

  // Listen for real-time Firebase database changes (contributions & general state)
  window.addEventListener('db-contributions-updated', () => {
    checkAllMilestoneAnnouncements();
    console.log("Firebase sync: contributions updated.");
    const user = MockFirebase.auth.getCurrentUser();
    if (user) {
      healUserStateFromContributions(user);
    }
    updateUI();
    const viewCampaign = document.getElementById('view-campaign');
    if (viewCampaign && viewCampaign.classList.contains('active')) {
      renderCampaignDashboard();
    }
  });

  // Listen for real-time campaign settings modifications
  window.addEventListener('db-campaigns-updated', () => {
    console.log("Firebase sync: campaign configurations updated.");
    const user = MockFirebase.auth.getCurrentUser();
    if (user && user.isAdmin) {
      renderCampaignTargetsEditor();
    }
    updateCampaignTabVisibility();
  });

  // Listen for real-time whitelist access modifications
  window.addEventListener('db-whitelist-updated', () => {
    console.log("Firebase sync: whitelist updated.");
    const user = MockFirebase.auth.getCurrentUser();
    if (user && user.isAdmin) {
      renderWhitelist();
    }
  });

  // Listen for real-time member account updates
  window.addEventListener('db-users-updated', () => {
    console.log("Firebase sync: user profiles updated.");
    const user = MockFirebase.auth.getCurrentUser();
    if (user && user.isAdmin) {
      renderUsersList();
    }
  });

  function handleTimerExitAutoSave() {
    if (timerState === 'running' || timerState === 'paused') {
      const now = Date.now();
      const elapsedMs = (timerState === 'running' ? now : timerStartTime) - timerStartTime + timerAccumulatedPaused;
      const elapsedSecs = Math.floor(elapsedMs / 1000);
      if (elapsedSecs >= 5) {
        saveChantSession(elapsedSecs, timerType);
      }
      localStorage.removeItem('daimoku_active_timer');
    }
  }

  // Only auto-save on explicit beforeunload (e.g. tab closing/refresh).
  // Do NOT terminate timer on 'pagehide' as mobile browsers fire pagehide on screen sleep/app switch!
  window.addEventListener('beforeunload', handleTimerExitAutoSave);
  window.addEventListener('pagehide', () => {
    if (timerState === 'running' || timerState === 'paused') {
      saveActiveTimer();
    }
  });

  // --- Gratitude Journal & My Victories Rendering ---
  function escapeHTML(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderJournalEntries() {
    const entriesList = document.getElementById('journal-entries-list');
    if (!entriesList) return;
    if (!state.journal || state.journal.length === 0) {
      entriesList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-feather" style="font-size: 32px; color: var(--text-muted); margin-bottom: 12px;"></i>
          <p>Your gratitude journal is empty. Write down what you are grateful for today!</p>
        </div>
      `;
      return;
    }
    
    entriesList.innerHTML = '';
    state.journal.forEach(entry => {
      const dateStr = new Date(entry.date).toLocaleDateString(undefined, { 
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' 
      });
      const card = document.createElement('div');
      card.className = 'journal-entry-card';
      
      let tagStyle = 'background: rgba(var(--primary-rgb), 0.1); color: var(--primary);';
      if (entry.tag === 'victory') tagStyle = 'background: rgba(76, 175, 80, 0.1); color: #4caf50; border: 1px solid rgba(76, 175, 80, 0.2);';
      else if (entry.tag === 'gratitude') tagStyle = 'background: rgba(255, 152, 0, 0.1); color: #ff9800; border: 1px solid rgba(255, 152, 0, 0.2);';
      
      card.innerHTML = `
        <div class="journal-entry-header">
          <div class="journal-entry-title" style="font-weight: 700; font-size: 15px; color: var(--text-main);">${escapeHTML(entry.title)}</div>
          <div class="journal-entry-date">${dateStr}</div>
        </div>
        <div class="journal-entry-content" style="margin-top: 8px; font-size: 13px; line-height: 1.5; color: var(--text-main); white-space: pre-wrap;">${escapeHTML(entry.content)}</div>
        <div class="journal-entry-actions" style="margin-top: 12px; display: flex; justify-content: space-between; align-items: center;">
          <span class="journal-tag" style="${tagStyle} font-size: 10px; font-weight: 700; padding: 4px 8px; border-radius: 12px;">${entry.tag.toUpperCase()}</span>
          <button class="btn-delete-journal" data-id="${entry.id}" style="background:none; border:none; color:var(--accent-danger); cursor:pointer; font-size:14px; opacity:0.7;"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      `;
      
      const btnDelete = card.querySelector('.btn-delete-journal');
      btnDelete.addEventListener('click', () => {
        if (confirm("Delete this journal entry?")) {
          state.journal = state.journal.filter(j => j.id !== entry.id);
          saveState();
          renderJournalEntries();
        }
      });
      
      entriesList.appendChild(card);
    });
  }

  function renderVictories() {
    const completedList = document.getElementById('victories-targets-list');
    const manualList = document.getElementById('manual-victories-list');
    if (!completedList || !manualList) return;
    
    const completedCount = state.targets.filter(t => t.completed).length;
    const manualCount = state.manualVictories ? state.manualVictories.length : 0;
    const badgesCount = state.unlockedAchievements ? state.unlockedAchievements.length : 0;
    
    const countCompletedLabel = document.getElementById('victory-stat-completed');
    if (countCompletedLabel) countCompletedLabel.textContent = completedCount + manualCount;
    
    const countBadgesLabel = document.getElementById('victory-stat-badges');
    if (countBadgesLabel) countBadgesLabel.textContent = badgesCount;
    
    const completedTargets = state.targets.filter(t => t.completed);
    if (completedTargets.length === 0) {
      completedList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-circle-check" style="font-size: 32px; color: var(--text-muted); margin-bottom: 12px;"></i>
          <p>No completed determinations yet. Chant to complete your goals and see them listed here as victories!</p>
        </div>
      `;
    } else {
      completedList.innerHTML = '';
      completedTargets.forEach(t => {
        const dateStr = t.completedDate ? new Date(t.completedDate).toLocaleDateString(undefined, {
          month: 'short', day: 'numeric', year: 'numeric'
        }) : 'Completed';
        const hrsText = t.type === 'hours' ? ` (${t.targetSeconds/3600}h target achieved)` : ' (Open-ended goal achieved)';
        
        const item = document.createElement('div');
        item.className = 'target-item completed';
        item.style.background = 'rgba(76, 175, 80, 0.05)';
        item.style.border = '1px solid rgba(76, 175, 80, 0.15)';
        item.style.borderRadius = '8px';
        item.style.padding = '12px';
        item.style.marginBottom = '8px';
        item.style.display = 'flex';
        item.style.justifyContent = 'space-between';
        item.style.alignItems = 'center';
        
        item.innerHTML = `
          <div style="display: flex; align-items: flex-start; gap: 10px; flex: 1; min-width: 0; margin-right: 8px;">
            <span style="color: #4caf50; font-size: 16px; margin-top: 2px;"><i class="fa-solid fa-circle-check"></i></span>
            <div style="flex: 1; min-width: 0;">
              <div style="font-weight: 700; font-size: 13px; color: var(--text-main); white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere; line-height: 1.45;">${escapeHTML(t.text)}</div>
              <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 2px;">${hrsText}</div>
            </div>
          </div>
          <span style="font-size: 11px; font-weight: 600; color: #4caf50; background: rgba(76, 175, 80, 0.1); padding: 4px 8px; border-radius: 12px;">
            ${dateStr}
          </span>
        `;
        completedList.appendChild(item);
      });
    }

    if (!state.manualVictories || state.manualVictories.length === 0) {
      manualList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-award" style="font-size: 32px; color: var(--text-muted); margin-bottom: 12px;"></i>
          <p>No logged victories yet. Share your breakthroughs here!</p>
        </div>
      `;
    } else {
      manualList.innerHTML = '';
      state.manualVictories.forEach(v => {
        const item = document.createElement('div');
        item.className = 'target-item completed';
        item.style.background = 'rgba(255, 193, 7, 0.04)';
        item.style.border = '1px solid rgba(255, 193, 7, 0.15)';
        item.style.borderRadius = '8px';
        item.style.padding = '12px';
        item.style.marginBottom = '8px';
        item.style.display = 'flex';
        item.style.justifyContent = 'space-between';
        item.style.alignItems = 'center';
        
        item.innerHTML = `
          <div style="display: flex; align-items: center; gap: 10px; flex: 1; margin-right: 12px;">
            <span style="color: #ffc107; font-size: 16px;"><i class="fa-solid fa-award"></i></span>
            <div style="flex: 1;">
              <div style="font-weight: 700; font-size: 13px; color: var(--text-main);">${escapeHTML(v.title)}</div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 11px; font-weight: 600; color: #ffb300; background: rgba(255, 193, 7, 0.1); padding: 4px 8px; border-radius: 12px; white-space: nowrap;">
              ${escapeHTML(v.date)}
            </span>
            <button class="btn-delete-victory" data-id="${v.id}" style="background:none; border:none; color:var(--accent-danger); cursor:pointer; font-size:14px; opacity:0.7; padding:4px;"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        `;
        
        const btnDelete = item.querySelector('.btn-delete-victory');
        btnDelete.addEventListener('click', () => {
          if (confirm("Delete this victory entry?")) {
            state.manualVictories = state.manualVictories.filter(x => x.id !== v.id);
            saveState();
            renderVictories();
          }
        });
        
        manualList.appendChild(item);
      });
    }
  }

  // Bind Manual Victory Form submission
  const addVictoryForm = document.getElementById('add-victory-form');
  if (addVictoryForm) {
    addVictoryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const titleInput = document.getElementById('victory-title');
      const dateInput = document.getElementById('victory-date-input');
      
      const dateText = dateInput.value.trim();
      const yearRegex = /\b\d{4}\b/;
      if (!yearRegex.test(dateText)) {
        alert("Please specify a valid 4-digit year (e.g., 2026) in the date field.");
        return;
      }
      
      const victory = {
        id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 5),
        title: titleInput.value.trim(),
        date: dateText,
        createdAt: Date.now()
      };
      
      if (!state.manualVictories) state.manualVictories = [];
      state.manualVictories.unshift(victory);
      saveState();
      
      titleInput.value = '';
      dateInput.value = '';
      
      renderVictories();
      alert("Victory logged successfully! 🎉");
    });
  }

  // Bind Gratitude Journal Form submission
  const addJournalForm = document.getElementById('add-journal-form');
  if (addJournalForm) {
    addJournalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const titleInput = document.getElementById('journal-title');
      const contentInput = document.getElementById('journal-content');
      const tagSelect = document.getElementById('journal-tag-select');
      
      const entry = {
        id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 5),
        title: titleInput.value.trim(),
        content: contentInput.value.trim(),
        tag: tagSelect.value,
        date: new Date().toISOString()
      };
      
      if (!state.journal) state.journal = [];
      state.journal.unshift(entry);
      saveState();
      
      titleInput.value = '';
      contentInput.value = '';
      tagSelect.value = 'gratitude';
      
      renderJournalEntries();
      alert("Reflection saved to Gratitude Journal! 🙏");
    });
  }



  // VC eBook Library Admin Collapsible Listener
  const btnToggleAdminVCLibrary = document.getElementById('btn-toggle-admin-vc-library');
  const adminVCLibraryContent = document.getElementById('admin-vc-library-content');
  const adminVCLibraryCard = document.getElementById('admin-vc-library-card');
  if (btnToggleAdminVCLibrary && adminVCLibraryContent && adminVCLibraryCard) {
    btnToggleAdminVCLibrary.addEventListener('click', () => {
      adminVCLibraryContent.classList.toggle('collapsed');
      adminVCLibraryCard.classList.toggle('open');
    });
  }

  // SGI Block Goals Collapsible and Admin Listeners
  const btnToggleAdminGoals = document.getElementById('btn-toggle-admin-goals');
  const adminGoalsContent = document.getElementById('admin-goals-content');
  const adminGoalsCard = document.getElementById('admin-goals-card');
  if (btnToggleAdminGoals && adminGoalsContent && adminGoalsCard) {
    btnToggleAdminGoals.addEventListener('click', () => {
      adminGoalsContent.classList.toggle('collapsed');
      adminGoalsCard.classList.toggle('open');
    });
  }

  const adminUploadGoalsForm = document.getElementById('admin-upload-goals-form');
  if (adminUploadGoalsForm) {
    adminUploadGoalsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fileInput = document.getElementById('goals-image-input');
      if (!fileInput || fileInput.files.length === 0) return;
      
      const file = fileInput.files[0];
      const reader = new FileReader();
      reader.onload = async () => {
        const currentUser = MockFirebase.auth.currentUser;
        const goalsObj = {
          imageUrl: reader.result,
          uploadedBy: currentUser ? currentUser.email : 'admin',
          uploadedAt: Date.now()
        };
        
        try {
          await MockFirebase.db.saveBlockGoals(goalsObj);
          alert("Block goals flyer uploaded successfully! 🎉");
          fileInput.value = '';
          renderBlockGoals();
        } catch (err) {
          alert("Failed to upload block goals flyer: " + err.message);
        }
      };
      reader.readAsDataURL(file);
    });
  }
  
  const btnAdminDeleteGoals = document.getElementById('btn-admin-delete-goals');
  if (btnAdminDeleteGoals) {
    btnAdminDeleteGoals.addEventListener('click', async () => {
      if (confirm("Delete the current block goals flyer? This cannot be undone.")) {
        try {
          await MockFirebase.db.saveBlockGoals(null);
          alert("Block goals flyer deleted successfully.");
          renderBlockGoals();
        } catch (err) {
          alert("Failed to delete flyer: " + err.message);
        }
      }
    });
  }

  function renderBlockGoals() {
    const goalsView = document.getElementById('view-goals');
    if (!goalsView) return;
    
    const goalsData = MockFirebase.db.getBlockGoals();
    
    // Update goals view content
    const contentCard = goalsView.querySelector('.card');
    if (!contentCard) return;
    
    if (goalsData && goalsData.imageUrl) {
      contentCard.innerHTML = `
        <div style="text-align: center; display: flex; flex-direction: column; gap: 14px;">
          <img src="${goalsData.imageUrl}" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.15); margin: 0 auto; object-fit: contain;">
          <span style="font-size: 11px; color: var(--text-muted);">
            Uploaded by ${escapeHTML(goalsData.uploadedBy)} on ${new Date(goalsData.uploadedAt).toLocaleDateString()}
          </span>
        </div>
      `;
    } else {
      contentCard.innerHTML = `
        <div style="font-size: 48px; color: var(--primary); margin-bottom: 16px;"><i class="fa-solid fa-image"></i></div>
        <h3 style="font-family: var(--font-serif); margin-bottom: 8px;">Goals</h3>
        <p style="color: var(--text-muted); font-size: 13px; max-width: 320px; margin: 0 auto 24px auto; line-height: 1.5;">
          will be uploaded here by the administrator as an image file.
        </p>
        <div style="display: inline-block; padding: 6px 12px; background: rgba(var(--primary-rgb), 0.1); border: 1px solid rgba(var(--primary-rgb), 0.2); border-radius: 20px; color: var(--primary); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
          No Goals Uploaded Yet
        </div>
      `;
    }
    
    // Also update admin panel preview
    const adminPreview = document.getElementById('admin-current-goals-preview');
    const adminPreviewImg = document.getElementById('admin-goals-preview-img');
    if (adminPreview && adminPreviewImg) {
      if (goalsData && goalsData.imageUrl) {
        adminPreviewImg.src = goalsData.imageUrl;
        adminPreview.style.display = 'flex';
      } else {
        adminPreviewImg.src = '';
        adminPreview.style.display = 'none';
      }
    }
  }

  // Real-time synchronization listener
  window.addEventListener('db-block-goals-updated', () => {
    console.log("Firebase sync: block goals updated.");
    renderBlockGoals();
  });

  // --- Alliance Daimoku POC Logic ---
  let allianceAnimationId = null;
  let lastBothChanting = false;

  // Synthesized wind chime sound arpeggio
  function playAllianceChime() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (crystal chime chord)
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        
        // Plucked envelope
        gain.gain.setValueAtTime(0.25, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 1.0);
        
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 1.2);
      });
    } catch (e) {
      console.warn("Web Audio chime failed:", e);
    }
  }

  // Draw the animated celestial alignment line
  function drawAllianceConnection(isActive) {
    const canvas = document.getElementById('alliance-connector-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (!isActive) return;
    
    // Draw curved dotted line
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255, 193, 7, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -Math.floor(Date.now() / 100) % 28;
    
    // Curved bridge between self avatar (50, 36) and partner avatar (250, 36)
    ctx.moveTo(50, 36);
    ctx.bezierCurveTo(100, 5, 200, 5, 250, 36);
    ctx.stroke();
    
    // Energy particle arcing along the bridge
    const t = (Date.now() % 2500) / 2500;
    const x = (1-t)*(1-t)*(1-t)*50 + 3*(1-t)*(1-t)*t*100 + 3*(1-t)*t*t*200 + t*t*t*250;
    const y = (1-t)*(1-t)*(1-t)*36 + 3*(1-t)*(1-t)*t*5 + 3*(1-t)*t*t*5 + t*t*t*36;
    
    ctx.shadowBlur = 12;
    ctx.shadowColor = 'rgba(255, 193, 7, 0.9)';
    ctx.fillStyle = '#ffc107';
    ctx.beginPath();
    ctx.arc(x, y, 5.5, 0, 2 * Math.PI);
    ctx.fill();
    
    // Reset shadow
    ctx.shadowBlur = 0;
  }

  function startAllianceAnimation() {
    if (allianceAnimationId) return;
    function loop() {
      const banner = document.getElementById('alliance-glow-banner');
      const isBothChanting = banner && banner.style.display !== 'none';
      drawAllianceConnection(isBothChanting);
      allianceAnimationId = requestAnimationFrame(loop);
    }
    loop();
  }

  function stopAllianceAnimation() {
    if (allianceAnimationId) {
      cancelAnimationFrame(allianceAnimationId);
      allianceAnimationId = null;
    }
  }

  // Update alliance state on timer changes
  async function updateAllianceChantingState(isChanting, secondsElapsed) {
    if (!state || !state.activeAllianceId) return;
    const alliances = MockFirebase.db.getAlliances();
    const alliance = alliances.find(a => a.id === state.activeAllianceId);
    if (!alliance) return;
    
    const currentUser = MockFirebase.auth.getCurrentUser();
    const email = currentUser ? currentUser.email : 'guest';
    const member = alliance.members.find(m => m.email.toLowerCase() === email.toLowerCase());
    if (member) {
      member.isChanting = isChanting;
      member.secondsLogged = secondsElapsed;
      member.lastActive = Date.now();
      
      try {
        await MockFirebase.db.saveAlliance(alliance);
      } catch (err) {
        console.warn("Failed to save alliance state:", err);
      }
    }
  }

  // Update UI and states
  function updateAllianceUI() {
    const setupMode = document.getElementById('alliance-setup-mode');
    const roomMode = document.getElementById('alliance-room-mode');
    const summaryMode = document.getElementById('alliance-summary-mode');
    
    if (!state.activeAllianceId) {
      if (setupMode) setupMode.style.display = 'flex';
      if (roomMode) roomMode.style.display = 'none';
      if (summaryMode) summaryMode.style.display = 'none';
      stopAllianceAnimation();
      lastBothChanting = false;
      return;
    }
    
    const alliances = MockFirebase.db.getAlliances();
    const alliance = alliances.find(a => a.id === state.activeAllianceId);
    
    if (!alliance) {
      // Room got deleted or invalid ID
      state.activeAllianceId = null;
      saveState();
      if (setupMode) setupMode.style.display = 'flex';
      if (roomMode) roomMode.style.display = 'none';
      if (summaryMode) summaryMode.style.display = 'none';
      stopAllianceAnimation();
      lastBothChanting = false;
      return;
    }
    
    const currentUser = MockFirebase.auth.getCurrentUser();
    const email = currentUser ? currentUser.email : 'guest';
    const selfMember = alliance.members.find(m => m.email.toLowerCase() === email.toLowerCase());
    const otherMembers = alliance.members.filter(m => m.email.toLowerCase() !== email.toLowerCase());
    
    // 1. Conclusion check: if all finished, move status to completed (if there's more than 1 member)
    const allFinished = alliance.members.every(m => m.finished);
    if (allFinished && alliance.status === 'active' && alliance.members.length > 1) {
      alliance.status = 'completed';
      MockFirebase.db.saveAlliance(alliance);
      return; // DB update will trigger re-render
    }
    
    // 2. Completed / Summary view
    if (alliance.status === 'completed') {
      if (setupMode) setupMode.style.display = 'none';
      if (roomMode) roomMode.style.display = 'none';
      if (summaryMode) summaryMode.style.display = 'flex';
      
      stopAllianceAnimation();
      lastBothChanting = false;
      
      const summaryList = document.getElementById('alliance-summary-list');
      if (summaryList) {
        summaryList.innerHTML = '';
        alliance.members.forEach(member => {
          const mRow = document.createElement('div');
          mRow.style.cssText = "display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.05); padding: 8px 0;";
          
          const isSelf = member.email.toLowerCase() === email.toLowerCase();
          const nameSpan = document.createElement('span');
          nameSpan.style.cssText = "font-size: 12.5px; font-weight: 600; color: var(--text-main);";
          nameSpan.textContent = member.username + (isSelf ? " (You)" : "") + (member.block ? ` (${member.block})` : "");
          
          const timeSpan = document.createElement('span');
          timeSpan.style.cssText = "font-size: 13.5px; font-weight: 800; color: " + (isSelf ? "var(--primary)" : "var(--accent-gold)") + ";";
          timeSpan.textContent = `${Math.round(member.secondsLogged / 60)}m`;
          
          mRow.appendChild(nameSpan);
          mRow.appendChild(timeSpan);
          summaryList.appendChild(mRow);
        });
      }
      return;
    }
    
    // 3. Active Room view
    if (setupMode) setupMode.style.display = 'none';
    if (roomMode) roomMode.style.display = 'flex';
    if (summaryMode) summaryMode.style.display = 'none';
    
    document.getElementById('alliance-room-target').textContent = alliance.title;
    document.getElementById('alliance-room-code-display').textContent = alliance.code;
    
    // Render dynamic participants grid
    const participantsGrid = document.getElementById('alliance-participants-grid');
    if (participantsGrid) {
      participantsGrid.innerHTML = '';
      
      alliance.members.forEach(member => {
        const isSelf = member.email.toLowerCase() === email.toLowerCase();
        
        const mCol = document.createElement('div');
        mCol.style.cssText = "display: flex; flex-direction: column; align-items: center; gap: 8px; width: 95px;";
        
        // Avatar circle
        const avContainer = document.createElement('div');
        avContainer.className = "alliance-avatar-container";
        avContainer.style.cssText = "position: relative; width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: " + 
          (isSelf ? "rgba(var(--primary-rgb), 0.12)" : "rgba(255, 193, 7, 0.12)") + "; border: 2px " + (isSelf ? "dashed var(--primary)" : "dashed var(--accent-gold)") + ";";
        
        const icon = document.createElement('i');
        icon.className = isSelf ? "fa-solid fa-user-astronaut" : "fa-solid fa-user-friends";
        icon.style.cssText = "font-size: 24px; color: " + (isSelf ? "var(--primary)" : "var(--accent-gold)") + ";";
        avContainer.appendChild(icon);
        
        // Pulsating halo circle
        const halo = document.createElement('div');
        halo.className = "alliance-halo";
        halo.style.cssText = "display: " + (member.isChanting && !member.finished ? "block" : "none") + "; position: absolute; top: -6px; left: -6px; right: -6px; bottom: -6px; border-radius: 50%; border: 2px solid " + 
          (isSelf ? "rgba(var(--primary-rgb), 0.4)" : "rgba(255, 193, 7, 0.4)") + "; animation: pulseHalo 1.5s infinite;";
        avContainer.appendChild(halo);
        
        mCol.appendChild(avContainer);
        
        // Username & Block
        const nameSpan = document.createElement('span');
        nameSpan.style.cssText = "font-size: 11px; font-weight: 700; color: var(--text-main); text-align: center; text-overflow: ellipsis; overflow: hidden; width: 100%; white-space: nowrap;";
        nameSpan.textContent = member.username + (isSelf ? " (You)" : "");
        mCol.appendChild(nameSpan);
        
        if (member.block) {
          const blockSpan = document.createElement('span');
          blockSpan.style.cssText = "font-size: 9px; color: var(--text-muted); font-weight: 600; margin-top: -6px;";
          blockSpan.textContent = member.block;
          mCol.appendChild(blockSpan);
        }
        
        // Status Badge
        const statusSpan = document.createElement('span');
        statusSpan.style.cssText = "font-size: 9.5px; font-weight: 600; padding: 2px 8px; border-radius: 10px;";
        if (member.finished) {
          statusSpan.textContent = `✓ Done (${Math.round(member.secondsLogged / 60)}m)`;
          statusSpan.style.color = '#ffb300';
          statusSpan.style.background = 'rgba(255, 179, 0, 0.1)';
        } else if (member.isChanting) {
          statusSpan.textContent = '● Chanting';
          statusSpan.style.color = '#4caf50';
          statusSpan.style.background = 'rgba(76, 175, 80, 0.1)';
        } else {
          statusSpan.textContent = '○ Idle';
          statusSpan.style.color = 'var(--text-muted)';
          statusSpan.style.background = 'rgba(0,0,0,0.04)';
        }
        mCol.appendChild(statusSpan);
        
        participantsGrid.appendChild(mCol);
      });
    }
    
    // Determine if both/multiple are actively chanting (Self is chanting AND at least one partner is chanting)
    const selfChanting = selfMember && selfMember.isChanting && !selfMember.finished;
    const partnerChanting = otherMembers.some(m => m.isChanting && !m.finished);
    const bothChantingNow = selfChanting && partnerChanting;
    const banner = document.getElementById('alliance-glow-banner');
    
    if (banner) {
      if (bothChantingNow) {
        banner.style.display = 'block';
        startAllianceAnimation();
        
        // Play arpeggio sound exactly once on transition to aligned state
        if (!lastBothChanting) {
          playAllianceChime();
        }
        lastBothChanting = true;
      } else {
        banner.style.display = 'none';
        stopAllianceAnimation();
        drawAllianceConnection(false); // clear canvas
        lastBothChanting = false;
      }
    }
    
    // Render determinations of other members
    const partnerLeavesCard = document.getElementById('alliance-partner-leaves-card');
    const partnerLeavesList = document.getElementById('alliance-partner-leaves-list');
    if (partnerLeavesCard && partnerLeavesList) {
      partnerLeavesCard.style.display = 'block';
      partnerLeavesList.innerHTML = '';
      
      let totalDetsCount = 0;
      otherMembers.forEach(partner => {
        const partnerDets = partner.determinations || [];
        partnerDets.forEach(det => {
          totalDetsCount++;
          const itemDiv = document.createElement('div');
          itemDiv.style.cssText = "display: flex; justify-content: space-between; align-items: center; background: rgba(var(--primary-rgb), 0.04); border: var(--border); padding: 8px 12px; border-radius: 10px; margin-bottom: 4px;";
          
          const textCol = document.createElement('div');
          textCol.style.cssText = "display: flex; flex-direction: column; gap: 2px; text-align: left;";
          
          const txtSpan = document.createElement('span');
          txtSpan.style.cssText = "font-size: 11.5px; font-weight: 600; color: var(--text-main); white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere; line-height: 1.4;";
          txtSpan.textContent = `${partner.username}: ${det.text}`;
          textCol.appendChild(txtSpan);
          
          const lSpan = document.createElement('span');
          lSpan.style.cssText = "font-size: 9.5px; color: var(--accent-gold); font-weight: 700;";
          lSpan.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Sent: ${det.lightCount || 0}`;
          textCol.appendChild(lSpan);
          
          itemDiv.appendChild(textCol);
          
          const cheerBtn = document.createElement('button');
          cheerBtn.className = "btn-small btn-primary";
          cheerBtn.style.cssText = "padding: 4px 10px; font-size: 10px; height: 26px; border-radius: 8px;";
          cheerBtn.innerHTML = `<i class="fa-solid fa-fire-burner"></i> Send Light`;
          cheerBtn.addEventListener('click', () => {
            sendLightToPartner(partner.email, det.id);
          });
          itemDiv.appendChild(cheerBtn);
          
          partnerLeavesList.appendChild(itemDiv);
        });
      });
      
      if (totalDetsCount === 0) {
        partnerLeavesList.innerHTML = `
          <div style="text-align: center; padding: 10px; font-size: 11px; color: var(--text-muted);">
            No leaf determinations pinned yet.
          </div>
        `;
      }
    }
    
    // Sync received lights from alliance db document to local tree determinations
    if (selfMember && selfMember.determinations) {
      let localStateChanged = false;
      const treeDets = state.treeDeterminations || [];
      selfMember.determinations.forEach(servDet => {
        const localDet = treeDets.find(d => d.id === servDet.id);
        if (localDet && servDet.lightCount > localDet.lightCount) {
          localDet.lightCount = servDet.lightCount;
          localStateChanged = true;
          // Trigger beautiful sparkles on the main tree canvas!
          if (typeof PlantRenderer.triggerSparkles === 'function') {
            PlantRenderer.triggerSparkles();
          }
        }
      });
      if (localStateChanged) {
        saveState();
        renderLeavesList();
      }
    }
  }

  // Action: Create Alliance Form Submission
  const createAllianceForm = document.getElementById('create-alliance-form');
  if (createAllianceForm) {
    createAllianceForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const currentUser = MockFirebase.auth.getCurrentUser();
      const targetInput = document.getElementById('alliance-target-input');
      const shareUsernameCheck = document.getElementById('alliance-share-username');
      
      const title = targetInput.value.trim();
      const codeNum = Math.floor(100 + Math.random() * 900); // 3-digit random code
      const code = `ALL-${codeNum}`;
      const roomId = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 5);
      
      const selfName = (shareUsernameCheck && shareUsernameCheck.checked && currentUser) ? currentUser.username : "A block member";
      
      const newAlliance = {
        id: roomId,
        code: code,
        title: title,
        members: [
          {
            email: currentUser ? currentUser.email : 'guest',
            username: selfName,
            block: (currentUser && currentUser.block) ? currentUser.block : 'Active',
            isChanting: false,
            secondsLogged: 0,
            finished: false,
            lastActive: Date.now(),
            determinations: state.treeDeterminations || []
          }
        ],
        status: 'active',
        createdAt: Date.now()
      };
      
      try {
        await MockFirebase.db.saveAlliance(newAlliance);
        state.activeAllianceId = roomId;
        saveState();
        
        targetInput.value = '';
        updateAllianceUI();
        alert(`Alliance created! Share the code ${code} with your friend.`);
      } catch (err) {
        alert("Failed to create alliance session: " + err.message);
      }
    });
  }

  // Action: Join Alliance Form Submission
  const joinAllianceForm = document.getElementById('join-alliance-form');
  if (joinAllianceForm) {
    joinAllianceForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const currentUser = MockFirebase.auth.getCurrentUser();
      const codeInput = document.getElementById('alliance-code-input');
      const shareUsernameCheck = document.getElementById('alliance-join-share-username');
      
      const codeInputVal = codeInput.value.trim().toUpperCase();
      
      // Find the alliance with this code
      const alliances = MockFirebase.db.getAlliances();
      const alliance = alliances.find(a => a.code === codeInputVal && a.status === 'active');
      
      if (!alliance) {
        alert("Active Alliance session not found. Please verify the code.");
        return;
      }
      
      const email = currentUser ? currentUser.email : 'guest';
      // Check if already in the alliance
      if (alliance.members.some(m => m.email.toLowerCase() === email.toLowerCase())) {
        state.activeAllianceId = alliance.id;
        saveState();
        codeInput.value = '';
        updateAllianceUI();
        return;
      }
      
      // Add self to the alliance members list
      const selfName = (shareUsernameCheck && shareUsernameCheck.checked && currentUser) ? currentUser.username : "A block member";
      alliance.members.push({
        email: email,
        username: selfName,
        block: (currentUser && currentUser.block) ? currentUser.block : 'Active',
        isChanting: false,
        secondsLogged: 0,
        finished: false,
        lastActive: Date.now(),
        determinations: state.treeDeterminations || []
      });
      
      try {
        await MockFirebase.db.saveAlliance(alliance);
        state.activeAllianceId = alliance.id;
        saveState();
        
        codeInput.value = '';
        updateAllianceUI();
        alert("Joined Alliance successfully!");
      } catch (err) {
        alert("Failed to join alliance: " + err.message);
      }
    });
  }

  // Action: Goto Chant tab button
  const btnAllianceGotoChant = document.getElementById('btn-alliance-goto-chant');
  if (btnAllianceGotoChant) {
    btnAllianceGotoChant.addEventListener('click', () => {
      const chantBtn = document.getElementById('nav-chant');
      if (chantBtn) chantBtn.click();
    });
  }

  // Action: Finish session
  const btnAllianceFinish = document.getElementById('btn-alliance-finish');
  if (btnAllianceFinish) {
    btnAllianceFinish.addEventListener('click', () => {
      if (confirm("Are you finished chanting? This will record your final contribution and mark you as finished.")) {
        finishAllianceSession();
      }
    });
  }

  // Action: Close summary
  const btnAllianceCloseSummary = document.getElementById('btn-alliance-close-summary');
  if (btnAllianceCloseSummary) {
    btnAllianceCloseSummary.addEventListener('click', () => {
      state.activeAllianceId = null;
      saveState();
      updateAllianceUI();
      const dashboardBtn = document.getElementById('nav-dashboard');
      if (dashboardBtn) dashboardBtn.click();
    });
  }

  async function finishAllianceSession() {
    if (!state || !state.activeAllianceId) return;
    
    if (timerState === 'running') {
      const btnStop = document.getElementById('btn-timer-stop');
      if (btnStop) {
        btnStop.click();
      }
    }
    
    const alliances = MockFirebase.db.getAlliances();
    const alliance = alliances.find(a => a.id === state.activeAllianceId);
    if (!alliance) return;
    
    const currentUser = MockFirebase.auth.getCurrentUser();
    const email = currentUser ? currentUser.email : 'guest';
    const member = alliance.members.find(m => m.email.toLowerCase() === email.toLowerCase());
    if (member) {
      member.isChanting = false;
      member.finished = true;
      member.lastActive = Date.now();
      
      try {
        await MockFirebase.db.saveAlliance(alliance);
        updateAllianceUI();
      } catch (err) {
        console.warn("Failed to update finish status:", err);
      }
    }
  }

  // --- Tree of Wisdom Leaf Pinned Determinations Logic ---

  function openLeavesModal() {
    if (treeLeavesModal) {
      renderLeavesList();
      treeLeavesModal.style.display = 'flex';
    }
  }

  if (btnCloseLeavesModal) {
    btnCloseLeavesModal.addEventListener('click', () => {
      if (treeLeavesModal) treeLeavesModal.style.display = 'none';
    });
  }

  function renderLeavesList() {
    if (!leavesListContainer) return;
    leavesListContainer.innerHTML = '';
    
    const determinations = state.treeDeterminations || [];
    if (determinations.length === 0) {
      leavesListContainer.innerHTML = `
        <div style="text-align: center; padding: 12px; font-size: 11.5px; color: var(--text-muted);">
          No determinations pinned to your tree yet.
        </div>
      `;
      return;
    }
    
    determinations.forEach((item, idx) => {
      const row = document.createElement('div');
      row.style.cssText = "display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.05); padding:8px 12px; border-radius:10px;";
      
      const textCol = document.createElement('div');
      textCol.style.cssText = "display:flex; flex-direction:column; gap:2px;";
      
      const textSpan = document.createElement('span');
      textSpan.style.cssText = "font-size:12px; font-weight:600; color:var(--text-main); text-align:left; white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere; line-height: 1.4;";
      textSpan.textContent = item.text;
      textCol.appendChild(textSpan);
      
      const infoSpan = document.createElement('span');
      infoSpan.style.cssText = "font-size:10px; color:var(--accent-gold); font-weight:700; text-align:left;";
      infoSpan.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Daimoku Light: ${item.lightCount || 0}`;
      textCol.appendChild(infoSpan);
      
      row.appendChild(textCol);
      
      const delBtn = document.createElement('button');
      delBtn.className = "btn-icon";
      delBtn.style.cssText = "color:var(--text-muted); cursor:pointer; background:none; border:none;";
      delBtn.innerHTML = `<i class="fa-solid fa-trash-can"></i>`;
      delBtn.addEventListener('click', () => {
        if (confirm(`Are you sure you want to delete determination: "${item.text}"?`)) {
          state.treeDeterminations.splice(idx, 1);
          saveState();
          syncLocalDeterminationsToAlliance();
          renderLeavesList();
        }
      });
      row.appendChild(delBtn);
      
      leavesListContainer.appendChild(row);
    });
  }

  if (addLeafForm) {
    addLeafForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const txt = leafTextInput.value.trim();
      if (!txt) return;
      
      if (!state.treeDeterminations) state.treeDeterminations = [];
      if (state.treeDeterminations.length >= 3) {
        alert("Maximum of 3 determinations pinned to the tree leaves at a time.");
        return;
      }
      
      state.treeDeterminations.push({
        id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 4),
        text: txt,
        lightCount: 0
      });
      
      saveState();
      syncLocalDeterminationsToAlliance();
      leafTextInput.value = '';
      renderLeavesList();
    });
  }

  async function syncLocalDeterminationsToAlliance() {
    if (!state.activeAllianceId) return;
    const alliances = MockFirebase.db.getAlliances();
    const alliance = alliances.find(a => a.id === state.activeAllianceId);
    if (!alliance) return;
    
    const currentUser = MockFirebase.auth.getCurrentUser();
    const email = currentUser ? currentUser.email : 'guest';
    const member = alliance.members.find(m => m.email.toLowerCase() === email.toLowerCase());
    if (member) {
      member.determinations = state.treeDeterminations || [];
      try {
        await MockFirebase.db.saveAlliance(alliance);
      } catch (e) {
        console.warn("Failed to sync determinations to Alliance:", e);
      }
    }
  }

  async function sendLightToPartner(partnerEmail, determinationId) {
    if (!state.activeAllianceId) return;
    const alliances = MockFirebase.db.getAlliances();
    const alliance = alliances.find(a => a.id === state.activeAllianceId);
    if (!alliance) return;
    
    const partner = alliance.members.find(m => m.email.toLowerCase() === partnerEmail.toLowerCase());
    if (partner && partner.determinations) {
      const det = partner.determinations.find(d => d.id === determinationId);
      if (det) {
        det.lightCount = (det.lightCount || 0) + 1;
        try {
          await MockFirebase.db.saveAlliance(alliance);
          playAllianceChime();
          alert(`Sent Daimoku Light to support: "${det.text}"! ⚡✨`);
        } catch (e) {
          console.warn("Failed to send light:", e);
        }
      }
    }
  }

  // --- Karma to Mission Alchemist Vault Logic ---

  function renderAlchemyList() {
    if (!alchemyListContainer) return;
    alchemyListContainer.innerHTML = '';
    
    const obstacles = state.karmaObstacles || [];
    if (obstacles.length === 0) {
      alchemyListContainer.innerHTML = `
        <div class="empty-state" style="padding: 12px; border: 1px dashed rgba(255,255,255,0.05); border-radius: 12px;">
          <i class="fa-solid fa-flask"></i>
          <p style="font-size:12px; color:var(--text-muted); margin: 4px 0 0 0;">No worries sowed yet. Plant one to begin alchemizing!</p>
        </div>
      `;
      return;
    }
    
    obstacles.forEach((item, idx) => {
      const card = document.createElement('div');
      
      const targetSecs = item.targetHours * 3600;
      const accHours = (item.accumulatedSeconds / 3600).toFixed(1);
      const percent = Math.min(100, Math.round((item.accumulatedSeconds / targetSecs) * 100));
      
      if (item.completed) {
        card.style.cssText = "background: linear-gradient(135deg, rgba(255, 193, 7, 0.08) 0%, rgba(233, 30, 99, 0.04) 100%); border: 1px solid rgba(255, 193, 7, 0.25); padding: 14px; border-radius: 12px; display: flex; gap: 12px; align-items: flex-start; margin-bottom: 8px;";
        card.innerHTML = `
          <div style="background: rgba(255, 193, 7, 0.15); color: var(--accent-gold); width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 18px; box-shadow: 0 0 8px rgba(255,193,7,0.3);">
            <i class="fa-solid fa-seedling"></i>
          </div>
          <div style="flex: 1; text-align: left;">
            <h4 style="margin: 0 0 2px 0; font-size: 13px; font-weight: 700; color: var(--text-main); text-decoration: line-through;">${item.obstacle}</h4>
            <p style="margin: 0 0 6px 0; font-size: 11px; color: var(--accent-gold); font-weight: 600;">
              <i class="fa-solid fa-trophy"></i> Golden Lotus Fruit Unlocked (100% complete)
            </p>
            <div style="background: rgba(255,255,255,0.03); border-left: 2px solid var(--accent-gold); padding: 6px 10px; border-radius: 4px; font-size: 11.5px; color: var(--text-muted); font-style: italic;">
              "${item.reflection || 'Victoriously alchemized!'}"
            </div>
          </div>
          <button class="btn-icon" style="color: var(--text-muted); background: none; border: none; cursor: pointer; padding: 0 4px;" data-idx="${idx}"><i class="fa-solid fa-trash-can"></i></button>
        `;
      } else {
        card.style.cssText = "background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); padding: 14px; border-radius: 12px; display: flex; gap: 12px; align-items: flex-start; margin-bottom: 8px;";
        card.innerHTML = `
          <div style="background: rgba(255,255,255,0.04); color: var(--text-muted); width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 16px;">
            <i class="fa-solid fa-gem"></i>
          </div>
          <div style="flex: 1; text-align: left;">
            <h4 style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: var(--text-main);">${item.obstacle}</h4>
            <div style="display: flex; justify-content: space-between; font-size: 10.5px; color: var(--text-muted); font-weight: 600; margin-bottom: 6px;">
              <span>Alchemizing: ${percent}%</span>
              <span>${accHours}h / ${item.targetHours}h</span>
            </div>
            <div class="progress-bar-track" style="height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow:hidden;">
              <div class="progress-bar-fill" style="width: ${percent}%; height: 100%; background: var(--primary); border-radius: 3px; box-shadow: 0 0 8px var(--primary);"></div>
            </div>
          </div>
          <button class="btn-icon" style="color: var(--text-muted); background: none; border: none; cursor: pointer; padding: 0 4px;" data-idx="${idx}"><i class="fa-solid fa-trash-can"></i></button>
        `;
      }
      
      const delBtn = card.querySelector('.btn-icon');
      if (delBtn) {
        delBtn.addEventListener('click', (e) => {
          const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
          if (confirm("Are you sure you want to delete this alchemist seed? This will delete its logged target seconds.")) {
            state.karmaObstacles.splice(idx, 1);
            saveState();
            populateTargetDropdowns();
            renderAlchemyList();
          }
        });
      }
      
      alchemyListContainer.appendChild(card);
    });
  }

  if (addAlchemyForm) {
    addAlchemyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const obs = alchemyObstacleInput.value.trim();
      const hrs = parseInt(alchemyHoursInput.value);
      if (!obs || isNaN(hrs) || hrs <= 0) return;
      
      if (!state.karmaObstacles) state.karmaObstacles = [];
      state.karmaObstacles.push({
        id: 'alchemy_' + Date.now().toString() + '_' + Math.random().toString(36).substr(2, 4),
        obstacle: obs,
        targetHours: hrs,
        accumulatedSeconds: 0,
        completed: false,
        reflection: ''
      });
      
      saveState();
      populateTargetDropdowns();
      renderAlchemyList();
      
      alchemyObstacleInput.value = '';
      alchemyHoursInput.value = '10';
      alert("Obstacle seed sowed into the alchemist vault! Focus your chanting on this determination.");
    });
  }

  // --- Daimoku Target Estimator Logic ---

  function updateEstimatorCalculations() {
    if (!estimatorTargetInput || !estimatorSpeedInput || !estimatorDailyInput) return;

    const target = parseInt(estimatorTargetInput.value) || 100000;
    const speed = parseInt(estimatorSpeedInput.value) || 3000;
    const dailyMinutes = parseInt(estimatorDailyInput.value) || 30;

    // Display updates
    if (displayEstimatorTarget) {
      displayEstimatorTarget.textContent = target.toLocaleString();
    }
    if (displayEstimatorSpeed) {
      displayEstimatorSpeed.textContent = speed.toLocaleString() + ' / hr';
    }
    if (displayEstimatorDaily) {
      const hrs = Math.floor(dailyMinutes / 60);
      const mins = dailyMinutes % 60;
      let timeStr = "";
      if (hrs > 0) timeStr += hrs + " hr" + (hrs > 1 ? "s" : "") + " ";
      if (mins > 0 || timeStr === "") timeStr += mins + " min" + (mins > 1 ? "s" : "");
      displayEstimatorDaily.textContent = timeStr + ' / day';
    }

    // Calculations
    const hours = target / speed;
    const dailyHours = dailyMinutes / 60;
    const days = Math.ceil(hours / dailyHours);

    if (resultHours) resultHours.textContent = hours.toFixed(1);
    if (resultDays) resultDays.textContent = days.toLocaleString();

    if (summaryTargetCount) summaryTargetCount.textContent = target.toLocaleString();
    if (summaryChantSpeed) summaryChantSpeed.textContent = speed.toLocaleString();
    if (summaryDailyMinutes) summaryDailyMinutes.textContent = dailyMinutes;
  }

  const estimatorInputs = [estimatorTargetInput, estimatorSpeedInput, estimatorDailyInput];
  estimatorInputs.forEach(input => {
    if (input) {
      input.addEventListener('input', updateEstimatorCalculations);
      input.addEventListener('change', updateEstimatorCalculations);
    }
  });

  // Initial calculation trigger on boot
  updateEstimatorCalculations();

  // Real-time synchronization listeners
  window.addEventListener('db-alliances-updated', () => {
    updateAllianceUI();
  });

  window.addEventListener('db-user-profile-updated', () => {
    const user = MockFirebase.auth.getCurrentUser();
    if (user) {
      updateAdminCardsVisibility(user.isAdmin);
      updateCampaignTabVisibility();
      
      const badge = document.getElementById('user-block-badge');
      if (badge && user.block) {
        badge.textContent = `${user.block} Block`;
      }
      
      const headerUsername = document.getElementById('header-user-name');
      if (headerUsername && user.username) {
        headerUsername.textContent = user.username;
      }
      
      updateUI();
      renderCampaignDashboard();
    }
  });

  } catch (err) {
    console.error("Initialization Error:", err);
    var banner = document.getElementById('debug-error-banner');
    if (banner) {
      banner.style.display = 'block';
      banner.innerHTML += 'Caught Init Error: ' + err.message + '\nStack:\n' + err.stack + '\n\n';
    }
  }
});

