import { createClient } from '@supabase/supabase-js';

const STORAGE_KEY = 'cozy_scrapbook_v1';
const SUPABASE_CONFIG_KEY = 'cozy_scrapbook_supabase_config_v1';
const COUPLE_ID_KEY = 'cozy_scrapbook_couple_id_v1';
const DATE_IDEAS = [
  'Make homemade pizza and invent a silly topping rating system',
  'Take a sunset walk and bring a warm drink',
  'Visit a bookstore and pick a book for each other',
  'Have a board-game night with a tiny prize for the winner',
  'Try a new dessert place and share one treat',
  'Make a playlist together, then listen to it on a walk',
  'Do a thrift-store challenge with a small budget',
  'Cook a recipe neither of you has tried before',
  'Have a picnic at a nearby park',
  'Visit a museum or gallery on a free-entry day',
  'Build a blanket fort and watch a favorite movie',
  'Go stargazing with snacks and a constellation app',
  'Take a photo walk and find five purple things',
  'Make each other a paper postcard',
  'Try a cozy cafe and rate the hot chocolate',
  'Have a no-phones hour and ask each other fun questions',
  'Pick a random neighborhood and explore it together',
  'Do a puzzle with music and snacks',
  'Make a dessert from ingredients already at home',
  'Visit a farmers market and choose one new ingredient'
];
const ACTIVITY_POINT_RANGES = {
  date: { label: 'Date completed', min: 2, max: 5 },
  dare: { label: 'Dare completed', min: 1, max: 3 },
  thoughtful: { label: 'Thoughtful gesture', min: 1, max: 4 },
  challenge: { label: 'Shared challenge', min: 1, max: 5 }
};

    function getLocalDateString(date = new Date()) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }




    // Friendly starter data so the site feels alive right away

    const legacyDemoData = {

      highlight: {

        month: 'December 2026',

        title: 'Finally Talking Properly & Laughing for Hours',

        quote: '"Some conversations just make the whole week feel a little lighter."',

        note: 'Starting our digital scrapbook to keep track of fun moments, inside jokes, and future hangouts.',

        emoji: '☕✨',

        image: ''

      },

      archive: [

        {

          month: 'November 2026',

          title: 'The Month It All Started',

          quote: '"Glad we started actually talking."',

          emoji: '🍂'

        }

      ],

      memories: [

        {

          id: 'm1',

          date: '2026-12-12',

          title: 'Our First Long Chat',

          note: 'Somehow talked way past midnight and forgot to check the clock.',

          emoji: '🌙',

          image: ''

        },

        {

          id: 'm2',

          date: '2026-12-20',

          title: 'Future Coffee / Boba Run',

          note: 'Placeholder polaroid for the first photo we eventually take together!',

          emoji: '🧋',

          image: ''

        },

        {

          id: 'm3',

          date: '2026-12-29',

          title: 'Built This Scrapbook',

          note: 'Late-night project turned into a cozy little corner of the internet.',

          emoji: '💻',

          image: ''

        }

      ],

      letters: [

        {

          id: 'l1',

          emoji: '😮‍💨',

          title: "Open when you're having a long day",

          body: "Take a deep breath and unclench your jaw! Whatever made today exhausting doesn't get to ruin your night. Go grab a comfy drink, put on your favorite playlist, and remember you're doing great."

        },

        {

          id: 'l2',

          emoji: '🥱',

          title: "Open when you're bored",

          body: "Quick challenge: think of the most random food combination you'd actually defend in court, and text it to me. Also, you could add a new silly dare to the Points tab!"

        },

        {

          id: 'l3',

          emoji: '😂',

          title: "Open when you need a laugh",

          body: "Why don't scientists trust atoms? Because they make up everything! Okay, maybe that was a 4/10 joke, so here's a reminder of the time we laughed over literally nothing."

        },

        {

          id: 'l4',

          emoji: '🌌',

          title: "Open when you can't sleep",

          body: "Put your phone brightness down, drink a sip of water, and pick a random movie you've already seen ten times to replay in your head. Tomorrow is a fresh day—hope you get some good rest."

        }

      ],

      diary: [

        {

          id: 'd1',

          author: 'Alex',

          date: '2026-12-29',

          unlockDate: '',

          note: 'Putting together this scrapbook tonight. Excited to fill it up with actual memories and funny notes over the next few months!'

        },

        {

          id: 'd2',

          author: 'Alex',

          date: '2026-12-29',

          unlockDate: '2027-01-31',

          note: 'Future time capsule note: Hope January treated us kindly and we crossed at least one thing off our hangout ideas list!'

        }

      ],

      jar: [

        { id: 'j1', mood: 'happy', message: 'Your laugh genuinely makes conversations 10x better.' },

        { id: 'j2', mood: 'grateful', message: 'Really appreciate how honest and patient we have been with each other.' },

        { id: 'j3', mood: 'silly', message: 'Reminder: we still need to settle the debate on the best late-night snack.' },

        { id: 'j4', mood: 'soft', message: 'Hope you have a really calm, cozy week ahead.' },

        { id: 'j5', mood: 'vent', message: 'Whenever something feels awkward or off, it is totally okay to drop a note here and talk about it slowly.' }

      ],

      points: {

        p1Name: 'Player 1',

        p1Score: 3,

        p2Name: 'Player 2',

        p2Score: 2,
        scoreHistory: [],
        dares: [

          'Send a voice note singing a cartoon theme song',

          'Use a goofy profile picture for 24 hours',

          'Share an embarrassing middle school story'

        ],

        rewards: [

          'Picks the next movie or show to watch',

          'Gets a free coffee or boba treat',

          'Chooses the next hangout spot'

        ]

      }

    };

    const defaultData = {
      highlight: { month: '', title: '', quote: '', note: '', emoji: '', image: '' },
      archive: [],
      memories: [],
      letters: [],
      diary: [],
      jar: [],
      dateIdeas: [],
      points: {
        p1Name: 'Person 1',
        p1Score: 0,
        p2Name: 'Person 2',
        p2Score: 0,
        scoreHistory: [],
        dares: [],
        rewards: []
      }
    };




    let state = loadData();

    let supabaseClient = null;
    let currentUser = null;
    let currentMembership = null;
    let currentCouple = null;
    let pairMembers = [];
    let realtimeChannel = null;
    let calendarEvents = [];
    let sharedMedia = [];
    let virtualFlowers = [];
    let reminderInterval = null;
    let calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    let selectedDateIdea = '';
    let dateWheelSpinning = false;
    let sharedSaveTimer = null;
    const remindersShown = new Set();




    // Load & Save helpers

    function loadData() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return structuredClone(defaultData);
        const saved = JSON.parse(raw);
        return mergeSavedData(structuredClone(defaultData), removeLegacySamples(saved));
      } catch (e) {
        return structuredClone(defaultData);
      }
    }

    function removeLegacySamples(saved) {
      if (!saved || typeof saved !== 'object') return saved;
      const migrated = { ...saved };
      for (const key of ['memories', 'letters', 'diary', 'jar']) {
        const sampleIds = new Set((legacyDemoData[key] || []).map(item => item.id));
        migrated[key] = Array.isArray(saved[key]) ? saved[key].filter(item => !sampleIds.has(item?.id)) : [];
      }
      const sampleArchive = legacyDemoData.archive[0];
      migrated.archive = Array.isArray(saved.archive)
        ? saved.archive.filter(item => item?.title !== sampleArchive.title || item?.month !== sampleArchive.month)
        : [];
      migrated.dateIdeas = Array.isArray(saved.dateIdeas) ? saved.dateIdeas : [];
      migrated.points = { ...defaultData.points, ...(saved.points || {}) };
      for (const key of ['dares', 'rewards']) {
        const sampleItems = new Set(legacyDemoData.points[key]);
        migrated.points[key] = Array.isArray(migrated.points[key])
          ? migrated.points[key].filter(item => !sampleItems.has(item))
          : [];
      }
      if (migrated.points.p1Name === 'Player 1') migrated.points.p1Name = 'Person 1';
      if (migrated.points.p2Name === 'Player 2') migrated.points.p2Name = 'Person 2';
      if (migrated.points.p1Name === 'Person 1' && migrated.points.p2Name === 'Person 2'
        && migrated.points.p1Score === 3 && migrated.points.p2Score === 2) {
        migrated.points.p1Score = 0;
        migrated.points.p2Score = 0;
      }
      if (saved.highlight?.title === legacyDemoData.highlight.title) {
        migrated.highlight = { ...defaultData.highlight, ...(saved.highlight || {}), title: '', quote: '', note: '', emoji: '', image: '', month: '' };
      }
      return migrated;
    }

    function mergeSavedData(base, saved) {
      if (!saved || typeof saved !== 'object') return base;
      const cleaned = removeLegacySamples(saved);
      const points = cleaned.points && typeof cleaned.points === 'object'
        ? { ...base.points, ...cleaned.points }
        : base.points;
      return {
        ...base,
        ...cleaned,
        highlight: { ...base.highlight, ...(cleaned.highlight || {}) },
        memories: Array.isArray(cleaned.memories) ? cleaned.memories : [],
        letters: Array.isArray(cleaned.letters) ? cleaned.letters : [],
        diary: Array.isArray(cleaned.diary) ? cleaned.diary : [],
        jar: Array.isArray(cleaned.jar) ? cleaned.jar : [],
        dateIdeas: Array.isArray(cleaned.dateIdeas) ? cleaned.dateIdeas : [],
        archive: Array.isArray(cleaned.archive) ? cleaned.archive : [],
        points: {
          ...points,
          dares: Array.isArray(points.dares) ? points.dares : [],
          rewards: Array.isArray(points.rewards) ? points.rewards : [],
          scoreHistory: Array.isArray(points.scoreHistory) ? points.scoreHistory : []
        }
      };
    }

    function showGateError(error) {
      const element = document.getElementById('gate-error');
      element.textContent = error?.message || String(error);
      element.classList.remove('hidden');
    }

    function setGateStep(step) {
      const ids = { connection: 'connection-form', auth: 'auth-step', pair: 'pair-step' };
      for (const [name, id] of Object.entries(ids)) {
        document.getElementById(id)?.classList.toggle('hidden', name !== step);
      }
      document.getElementById('gate-error').classList.add('hidden');
    }

    function setGateStatus(message) {
      document.getElementById('gate-status').textContent = message;
    }

    async function initializeCloud() {
      document.getElementById('gate-error').classList.add('hidden');
      let config;
      try {
        config = JSON.parse(localStorage.getItem(SUPABASE_CONFIG_KEY) || 'null');
      } catch {
        localStorage.removeItem(SUPABASE_CONFIG_KEY);
      }
      if (!config?.url || !config?.anonKey) {
        setGateStep('connection');
        return;
      }

      try {
        supabaseClient = createClient(config.url, config.anonKey);
        const { data: { session }, error } = await supabaseClient.auth.getSession();
        if (error) throw error;
        await handleAuthSession(session);
        supabaseClient.auth.onAuthStateChange((_event, nextSession) => {
          setTimeout(() => {
            handleAuthSession(nextSession).catch(showGateError);
          }, 0);
        });
      } catch (error) {
        showGateError(error);
        setGateStep('connection');
      }
    }

    async function handleAuthSession(session) {
      const previousUser = currentUser;
      currentUser = session?.user || null;
      if (!currentUser) {
        if (realtimeChannel) supabaseClient.removeChannel(realtimeChannel);
        realtimeChannel = null;
        clearInterval(reminderInterval);
        reminderInterval = null;
        calendarEvents = [];
        sharedMedia = [];
        virtualFlowers = [];
        currentMembership = null;
        currentCouple = null;
        pairMembers = [];
        document.getElementById('app-shell').classList.add('hidden');
        document.getElementById('app-shell').classList.remove('flex');
        document.getElementById('cloud-gate').classList.remove('hidden');
        setGateStep('auth');
        setGateStatus('Sign in or create an account to start your private shared scrapbook.');
        return;
      }
      if (previousUser && previousUser.id !== currentUser.id) {
        if (realtimeChannel) supabaseClient.removeChannel(realtimeChannel);
        realtimeChannel = null;
        clearInterval(reminderInterval);
        reminderInterval = null;
        currentMembership = null;
        currentCouple = null;
        pairMembers = [];
        calendarEvents = [];
        sharedMedia = [];
        virtualFlowers = [];
        document.getElementById('app-shell').classList.add('hidden');
        document.getElementById('app-shell').classList.remove('flex');
        document.getElementById('cloud-gate').classList.remove('hidden');
      }
      if (currentMembership && currentMembership.user_id === currentUser.id) return;

      const { data: member, error: memberError } = await supabaseClient
        .from('couple_members')
        .select('couple_id,user_id,slot,nickname')
        .eq('user_id', currentUser.id)
        .maybeSingle();
      if (memberError) throw memberError;
      if (!member) {
        currentMembership = null;
        document.getElementById('cloud-gate').classList.remove('hidden');
        setGateStep('pair');
        setGateStatus(`Signed in as ${currentUser.email}. Create a shared space or join with an invite code.`);
        return;
      }
      currentMembership = member;
      const { data: couple, error: coupleError } = await supabaseClient
        .from('couples')
        .select('id,invite_code')
        .eq('id', member.couple_id)
        .single();
      if (coupleError) throw coupleError;
      currentCouple = couple;

      const { data: members, error: membersError } = await supabaseClient
        .from('couple_members')
        .select('user_id,slot,nickname')
        .eq('couple_id', couple.id)
        .order('slot');
      if (membersError) throw membersError;
      pairMembers = members;

      const { data: shared, error: dataError } = await supabaseClient
        .from('couple_data')
        .select('data')
        .eq('couple_id', couple.id)
        .maybeSingle();
      if (dataError) throw dataError;
      if (shared?.data) {
        state = mergeSavedData(structuredClone(defaultData), shared.data);
      }
      applyPairNicknames();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (!shared) await writeSharedData();

      await fetchCalendarEvents();
      await Promise.all([fetchSharedMedia(), fetchVirtualFlowers()]);
      renderAll();
      document.getElementById('pair-identity').textContent =
        `${currentMembership.nickname} · ${currentUser.email} · Invite code: ${currentCouple.invite_code}`;
      document.getElementById('cloud-gate').classList.add('hidden');
      document.getElementById('app-shell').classList.remove('hidden');
      document.getElementById('app-shell').classList.add('flex');
      setGateStatus('');
      subscribeToPairChanges();
      startReminderChecks();
    }

    function applyPairNicknames() {
      state.points.p1Name = pairMembers.find(member => member.slot === 1)?.nickname || 'Person 1';
      state.points.p2Name = pairMembers.find(member => member.slot === 2)?.nickname || 'Person 2';
      document.querySelector('#event-for option[value="1"]').textContent = state.points.p1Name;
      document.querySelector('#event-for option[value="2"]').textContent = state.points.p2Name;
      document.querySelector('#flower-recipient option[value="1"]').textContent = state.points.p1Name;
      document.querySelector('#flower-recipient option[value="2"]').textContent = state.points.p2Name;
    }

    async function writeSharedData() {
      if (!supabaseClient || !currentCouple || !currentUser) return;
      const { error } = await supabaseClient
        .from('couple_data')
        .upsert({
          couple_id: currentCouple.id,
          data: state,
          updated_by: currentUser.id
        }, { onConflict: 'couple_id' });
      if (error) throw error;
    }

    function subscribeToPairChanges() {
      if (realtimeChannel) supabaseClient.removeChannel(realtimeChannel);
      realtimeChannel = supabaseClient.channel(`couple-${currentCouple.id}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'couple_data',
          filter: `couple_id=eq.${currentCouple.id}`
        }, payload => {
          if (!payload.new?.data) return;
          state = mergeSavedData(structuredClone(defaultData), payload.new.data);
          applyPairNicknames();
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          renderAll();
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'calendar_events',
          filter: `couple_id=eq.${currentCouple.id}`
        }, () => fetchCalendarEvents().catch(error => showToast(`Calendar sync failed: ${error.message}`)))
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'shared_media',
          filter: `couple_id=eq.${currentCouple.id}`
        }, () => fetchSharedMedia().catch(error => showToast(`Moment sync failed: ${error.message}`)))
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'virtual_flowers',
          filter: `couple_id=eq.${currentCouple.id}`
        }, () => fetchVirtualFlowers().catch(error => showToast(`Flower sync failed: ${error.message}`)))
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'couple_members',
          filter: `couple_id=eq.${currentCouple.id}`
        }, () => refreshPairMembers().catch(error => showToast(`Nickname sync failed: ${error.message}`)))
        .subscribe();
    }

    async function refreshPairMembers() {
      const { data, error } = await supabaseClient
        .from('couple_members')
        .select('user_id,slot,nickname')
        .eq('couple_id', currentCouple.id)
        .order('slot');
      if (error) throw error;
      pairMembers = data;
      currentMembership = pairMembers.find(member => member.user_id === currentUser.id);
      applyPairNicknames();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      renderPoints();
      document.getElementById('pair-identity').textContent =
        `${currentMembership.nickname} · ${currentUser.email} · Invite code: ${currentCouple.invite_code}`;
    }

    function queueSharedSave() {
      if (!currentCouple || !currentUser) return;
      clearTimeout(sharedSaveTimer);
      sharedSaveTimer = setTimeout(() => {
        writeSharedData().catch(error => showToast(`Sync failed: ${error.message}`));
      }, 300);
    }


    function saveData() {

      try {

        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

      } catch (e) {

        showToast('Could not save to browser storage.');

      }

      updateHomeStats();
      queueSharedSave();

    }




    function resetAllData() {

      state = structuredClone(defaultData);

      saveData();

      renderAll();

      showToast('Scrapbook content cleared. Calendar plans were kept.');

    }




    // UI Helpers

    function showToast(msg) {

      const toast = document.getElementById('toast');

      toast.textContent = msg;

      toast.classList.remove('opacity-0', 'translate-y-4');

      setTimeout(() => {

        toast.classList.add('opacity-0', 'translate-y-4');

      }, 2400);

    }




    function toggleEl(id) {

      const el = document.getElementById(id);

      el.classList.toggle('hidden');

    }




    let modalTrigger = null;

    function getModalFocusableElements(overlay) {
      return [...overlay.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )].filter(element => !element.closest('[hidden]') && element.getClientRects().length > 0);
    }

    function openModal(html) {
      const overlay = document.getElementById('modal-overlay');
      if (overlay.classList.contains('hidden')) modalTrigger = document.activeElement;
      document.getElementById('modal-content').innerHTML = html;
      overlay.classList.remove('hidden');
      overlay.classList.add('flex');
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Scrapbook dialog');
      const firstFocusable = getModalFocusableElements(overlay)[0];
      firstFocusable?.focus();
    }


    function closeModal() {
      const overlay = document.getElementById('modal-overlay');
      overlay.classList.add('hidden');
      overlay.classList.remove('flex');
      overlay.removeAttribute('role');
      overlay.removeAttribute('aria-modal');
      overlay.removeAttribute('aria-label');
      if (modalTrigger?.isConnected && typeof modalTrigger.focus === 'function') modalTrigger.focus();
      modalTrigger = null;
    }

    document.addEventListener('keydown', event => {
      const overlay = document.getElementById('modal-overlay');
      if (overlay.classList.contains('hidden')) return;

      if (event.key === 'Escape') {
        closeModal();
        return;
      }

      if (event.key !== 'Tab') return;
      const focusable = getModalFocusableElements(overlay);
      if (!focusable.length) {
        event.preventDefault();
        document.getElementById('modal-box').focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !overlay.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !overlay.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    });




    function closeModalOnBackdrop(e) {

      if (e.target.id === 'modal-overlay') closeModal();

    }




    let pendingConfirmAction = null;

    function openConfirmModal(message, onConfirm) {

      pendingConfirmAction = onConfirm;

      openModal(`

        <div class="text-center space-y-4 pt-2">

          <div class="text-3xl">🤔</div>

          <p class="font-bold text-charcoal">${escapeHtml(message)}</p>

          <div class="flex justify-center gap-3 pt-2">

            <button onclick="closeModal()" class="px-5 py-2 rounded-full text-sm font-bold bg-cream hover:bg-peach/40">Cancel</button>

            <button onclick="executeConfirm()" class="px-5 py-2 rounded-full text-sm font-bold bg-blush hover:bg-blush/80">Yes, do it</button>

          </div>

        </div>

      `);

    }




    function executeConfirm() {

      if (pendingConfirmAction) pendingConfirmAction();

      pendingConfirmAction = null;

      closeModal();

    }




    function escapeHtml(str) {

      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    }




    // Tab Navigation

    function switchTab(tabId) {
      document.querySelectorAll('.tab-panel').forEach(panel => {
        const active = panel.id === `tab-${tabId}`;
        panel.classList.toggle('active', active);
        panel.hidden = !active;
      });

      document.querySelectorAll('.tab-btn').forEach(btn => {
        const active = btn.dataset.tab === tabId;
        btn.setAttribute('aria-selected', String(active));
        btn.tabIndex = active ? 0 : -1;
        btn.classList.toggle('bg-blush', active);
        btn.classList.toggle('text-charcoal', active);
        btn.classList.toggle('shadow-sm', active);
        btn.classList.toggle('bg-softwhite', !active);
        btn.classList.toggle('text-charcoal/75', !active);
      });
      history.replaceState(null, '', `#${tabId}`);
    }


    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      btn.addEventListener('keydown', event => {
        const buttons = [...document.querySelectorAll('.tab-btn')];
        const index = buttons.indexOf(btn);
        let nextIndex = null;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % buttons.length;
        if (event.key === 'ArrowLeft') nextIndex = (index - 1 + buttons.length) % buttons.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = buttons.length - 1;
        if (nextIndex !== null) {
          event.preventDefault();
          buttons[nextIndex].focus();
          switchTab(buttons[nextIndex].dataset.tab);
        }
      });
    });

    function toLocalDateTimeInput(date) {
      return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    }

    async function fetchCalendarEvents() {
      if (!currentCouple) return;
      const { data, error } = await supabaseClient
        .from('calendar_events')
        .select('id,title,details,starts_at,reminder_minutes,with_person,created_by')
        .eq('couple_id', currentCouple.id)
        .order('starts_at');
      if (error) throw error;
      calendarEvents = data;
      renderCalendar();
      checkScheduledReminders();
    }

    async function fetchSharedMedia() {
      if (!currentCouple) return;
      const { data: rows, error } = await supabaseClient
        .from('shared_media')
        .select('id,couple_id,uploaded_by,storage_path,media_type,file_name,mime_type,file_size_bytes,caption,visibility,created_at')
        .eq('couple_id', currentCouple.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      if (!rows.length) {
        sharedMedia = [];
        renderCreativeCorner();
        renderTimeline();
        return;
      }
      const { data: urls, error: urlError } = await supabaseClient.storage
        .from('pair-moments')
        .createSignedUrls(rows.map(row => row.storage_path), 3600);
      if (urlError) throw urlError;
      const urlsByPath = new Map(urls.map(item => [item.path, item.signedUrl]));
      sharedMedia = rows.map(row => {
        const signedUrl = urlsByPath.get(row.storage_path);
        if (!signedUrl) throw new Error(`Could not create a secure link for ${row.file_name}.`);
        return { ...row, signedUrl };
      });
      renderCreativeCorner();
      renderTimeline();
    }

    async function fetchVirtualFlowers() {
      if (!currentCouple) return;
      const { data, error } = await supabaseClient
        .from('virtual_flowers')
        .select('id,created_by,flower_emoji,recipient,message,created_at')
        .eq('couple_id', currentCouple.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      virtualFlowers = data;
      renderCreativeCorner();
    }

    function renderMomentCard(moment, random = false) {
      const mediaElement = moment.media_type === 'video'
        ? `<video src="${escapeHtml(moment.signedUrl)}" controls preload="metadata" class="w-full max-h-72 rounded-xl bg-charcoal object-contain"></video>`
        : `<img src="${escapeHtml(moment.signedUrl)}" alt="${moment.media_type === 'drawing' ? 'Saved drawing' : 'Shared photo'}" loading="lazy" class="w-full max-h-72 rounded-xl bg-white object-contain">`;
      const owner = pairMembers.find(member => member.user_id === moment.uploaded_by);
      const visibility = moment.visibility === 'private' ? 'Private' : 'Shared';
      const removeButton = moment.uploaded_by === currentUser?.id
        ? `<button type="button" data-delete-moment="${escapeHtml(moment.id)}" class="text-xs font-bold text-charcoal/60 hover:text-charcoal">Remove</button>`
        : '';
      return `<article class="rounded-2xl border border-lavender/60 bg-cream p-3 space-y-2">
        ${mediaElement}
        ${moment.caption ? `<p class="text-sm whitespace-pre-wrap">${escapeHtml(moment.caption)}</p>` : ''}
        <div class="flex items-center justify-between gap-2 text-xs text-charcoal/60">
          <span>${escapeHtml(visibility)} · ${escapeHtml(owner?.nickname || 'You')} · ${escapeHtml(new Date(moment.created_at).toLocaleDateString())}</span>
          ${random ? '' : removeButton}
        </div>
      </article>`;
    }

    function renderCreativeCorner() {
      const gallery = document.getElementById('shared-gallery');
      const flowers = document.getElementById('flower-feed');
      if (!gallery || !flowers) return;
      gallery.innerHTML = sharedMedia.length
        ? sharedMedia.map(moment => renderMomentCard(moment)).join('')
        : '<p class="sm:col-span-2 lg:col-span-3 text-center text-sm text-charcoal/60 py-5">Your saved drawings and moments will show up here.</p>';
      flowers.innerHTML = virtualFlowers.length
        ? virtualFlowers.map(flower => {
          const sender = pairMembers.find(member => member.user_id === flower.created_by);
          const recipient = flower.recipient === '1' ? state.points.p1Name
            : flower.recipient === '2' ? state.points.p2Name : 'Both of you';
          return `<article class="rounded-2xl bg-cream border border-blush/60 p-4 flex gap-3 items-start">
            <span class="text-3xl" aria-hidden="true">${escapeHtml(flower.flower_emoji)}</span>
            <div class="min-w-0">
              <p class="font-bold">${escapeHtml(sender?.nickname || 'Someone')} sent flowers to ${escapeHtml(recipient)}</p>
              ${flower.message ? `<p class="text-sm text-charcoal/75 mt-1 whitespace-pre-wrap">${escapeHtml(flower.message)}</p>` : ''}
              <p class="text-xs text-charcoal/55 mt-2">${escapeHtml(new Date(flower.created_at).toLocaleString())}</p>
            </div>
          </article>`;
        }).join('')
        : '<p class="sm:col-span-2 text-center text-sm text-charcoal/60 py-4">Your first virtual bouquet is waiting to be sent.</p>';
    }

    async function uploadMedia(file, mediaType, caption, visibility) {
      if (!currentCouple || !currentUser) throw new Error('Sign in and join your shared space before saving moments.');
      const maxSize = 50 * 1024 * 1024;
      const allowedTypes = new Set([
        'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/heic', 'image/heif',
        'video/mp4', 'video/webm', 'video/quicktime'
      ]);
      if (!file || !allowedTypes.has(file.type)) {
        throw new Error('Choose a PNG, JPEG, GIF, WebP, HEIC, MP4, WebM, or MOV file.');
      }
      if (file.size < 1 || file.size > maxSize) throw new Error('Each file must be 50 MB or less.');
      if ((mediaType === 'drawing' && file.type !== 'image/png')
        || (mediaType === 'image' && !file.type.startsWith('image/'))
        || (mediaType === 'video' && !file.type.startsWith('video/'))) {
        throw new Error('The selected file does not match its media type.');
      }
      const extensionByType = {
        'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif',
        'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif',
        'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov'
      };
      const path = `${currentCouple.id}/${currentUser.id}/${crypto.randomUUID()}.${extensionByType[file.type]}`;
      const { error: uploadError } = await supabaseClient.storage
        .from('pair-moments')
        .upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;

      const { data: metadata, error: metadataError } = await supabaseClient.from('shared_media').insert({
        couple_id: currentCouple.id,
        uploaded_by: currentUser.id,
        storage_path: path,
        media_type: mediaType,
        file_name: file.name.slice(0, 160) || `moment.${extensionByType[file.type]}`,
        mime_type: file.type,
        file_size_bytes: file.size,
        caption: caption.trim(),
        visibility
      }).select('id').single();
      if (metadataError) {
        const { error: cleanupError } = await supabaseClient.storage.from('pair-moments').remove([path]);
        if (cleanupError) {
          throw new Error(`${metadataError.message} The uploaded file could not be cleaned up: ${cleanupError.message}`);
        }
        throw metadataError;
      }
      await fetchSharedMedia();
      return metadata.id;
    }

    async function saveDrawing(event) {
      event.preventDefault();
      const canvas = document.getElementById('draw-canvas');
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(file => file ? resolve(file) : reject(new Error('Could not export the drawing.')), 'image/png');
      });
      await uploadMedia(
        new File([blob], `drawing-${Date.now()}.png`, { type: 'image/png' }),
        'drawing',
        document.getElementById('drawing-caption').value,
        document.getElementById('drawing-visibility').value
      );
      clearDrawing();
      document.getElementById('drawing-caption').value = '';
      showToast('Drawing saved.');
    }

    async function saveUploadedMedia(event) {
      event.preventDefault();
      const form = event.currentTarget;
      const file = document.getElementById('media-file').files[0];
      const submitButton = form.querySelector('[type="submit"]');
      if (!file) {
        showToast('Choose a photo or video first.');
        return;
      }
      submitButton.disabled = true;
      try {
        const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
        await uploadMedia(
          file,
          mediaType,
          document.getElementById('media-caption').value,
          document.getElementById('media-visibility').value
        );
        form.reset();
        showToast('Your moment was uploaded.');
      } finally {
        submitButton.disabled = false;
      }
    }

    async function saveMemory(event) {
      event.preventDefault();
      const form = event.currentTarget;
      const submitButton = form.querySelector('[type="submit"]');
      const file = document.getElementById('mem-file').files[0];
      submitButton.disabled = true;
      try {
        const mediaId = file
          ? await uploadMedia(file, 'image', document.getElementById('mem-note').value, 'shared')
          : '';
        state.memories.push({
          id: crypto.randomUUID(),
          title: document.getElementById('mem-title').value.trim(),
          date: document.getElementById('mem-date').value,
          emoji: document.getElementById('mem-emoji').value.trim() || '📸',
          image: document.getElementById('mem-image').value.trim(),
          mediaId,
          note: document.getElementById('mem-note').value.trim()
        });
        form.reset();
        document.getElementById('mem-date').value = getLocalDateString();
        toggleEl('add-memory-form');
        saveData();
        renderTimeline();
        showToast('Memory pinned to timeline! 📸');
      } finally {
        submitButton.disabled = false;
      }
    }

    async function deleteMoment(id) {
      const moment = sharedMedia.find(item => item.id === id);
      if (!moment || moment.uploaded_by !== currentUser?.id) return;
      const { error: metadataError } = await supabaseClient
        .from('shared_media')
        .delete()
        .eq('id', id)
        .eq('couple_id', currentCouple.id);
      if (metadataError) throw metadataError;
      const { error: storageError } = await supabaseClient.storage
        .from('pair-moments')
        .remove([moment.storage_path]);
      if (storageError) {
        await fetchSharedMedia();
        throw new Error(`Moment removed from the scrapbook, but its file cleanup failed: ${storageError.message}`);
      }
      await fetchSharedMedia();
      showToast('Moment removed.');
    }

    async function sendVirtualFlowers(event) {
      event.preventDefault();
      if (!currentCouple || !currentUser) throw new Error('Sign in and join your shared space before sending flowers.');
      const { error } = await supabaseClient.from('virtual_flowers').insert({
        couple_id: currentCouple.id,
        created_by: currentUser.id,
        flower_emoji: document.getElementById('flower-type').value,
        recipient: document.getElementById('flower-recipient').value,
        message: document.getElementById('flower-message').value.trim()
      });
      if (error) throw error;
      document.getElementById('flower-message').value = '';
      await fetchVirtualFlowers();
      showToast('A little bouquet was sent.');
    }

    function showRandomSharedMoment() {
      const view = document.getElementById('random-moment-view');
      const choices = sharedMedia.filter(moment => moment.visibility === 'shared');
      if (!choices.length) {
        view.innerHTML = '<p class="text-sm text-charcoal/65">Add a shared photo, video, or drawing first and we’ll pick one for you.</p>';
        view.classList.remove('hidden');
        return;
      }
      const moment = choices[Math.floor(Math.random() * choices.length)];
      view.innerHTML = renderMomentCard(moment, true);
      view.classList.remove('hidden');
    }

    function clearDrawing() {
      const canvas = document.getElementById('draw-canvas');
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    function bindDrawingCanvas() {
      const canvas = document.getElementById('draw-canvas');
      const context = canvas.getContext('2d');
      clearDrawing();
      context.lineCap = 'round';
      context.lineJoin = 'round';
      let drawing = false;
      const point = event => {
        const bounds = canvas.getBoundingClientRect();
        return {
          x: (event.clientX - bounds.left) * canvas.width / bounds.width,
          y: (event.clientY - bounds.top) * canvas.height / bounds.height
        };
      };
      canvas.addEventListener('pointerdown', event => {
        drawing = true;
        canvas.setPointerCapture(event.pointerId);
        const position = point(event);
        context.beginPath();
        context.moveTo(position.x, position.y);
      });
      canvas.addEventListener('pointermove', event => {
        if (!drawing) return;
        const position = point(event);
        context.strokeStyle = document.getElementById('draw-color').value;
        context.lineWidth = Number(document.getElementById('draw-size').value) * canvas.width / canvas.getBoundingClientRect().width;
        context.lineTo(position.x, position.y);
        context.stroke();
      });
      const stopDrawing = () => { drawing = false; };
      canvas.addEventListener('pointerup', stopDrawing);
      canvas.addEventListener('pointercancel', stopDrawing);
      document.getElementById('clear-drawing').addEventListener('click', clearDrawing);
      document.getElementById('drawing-form').addEventListener('submit', event => {
        saveDrawing(event).catch(error => showToast(`Could not save drawing: ${error.message}`));
      });
      document.getElementById('media-upload-form').addEventListener('submit', event => {
        saveUploadedMedia(event).catch(error => showToast(`Could not upload moment: ${error.message}`));
      });
      document.getElementById('flower-form').addEventListener('submit', event => {
        sendVirtualFlowers(event).catch(error => showToast(`Could not send flowers: ${error.message}`));
      });
      document.getElementById('shared-gallery').addEventListener('click', event => {
        const button = event.target.closest('[data-delete-moment]');
        if (button) deleteMoment(button.dataset.deleteMoment).catch(error => showToast(`Could not remove moment: ${error.message}`));
      });
      document.getElementById('random-moment').addEventListener('click', showRandomSharedMoment);
    }

    function renderCalendar() {
      const monthLabel = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(calendarCursor);
      document.getElementById('calendar-month').textContent = monthLabel;
      const list = document.getElementById('calendar-events');
      const visible = calendarEvents.filter(event => {
        const start = new Date(event.starts_at);
        return start.getFullYear() === calendarCursor.getFullYear() && start.getMonth() === calendarCursor.getMonth();
      });
      if (!visible.length) {
        list.innerHTML = '<p class="text-center text-charcoal/60 py-8">Nothing scheduled this month yet. Add a plan below.</p>';
        return;
      }
      list.innerHTML = visible.map(event => {
        const start = new Date(event.starts_at);
        const when = new Intl.DateTimeFormat(undefined, {
          weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(start);
        const who = event.with_person === '1' ? state.points.p1Name
          : event.with_person === '2' ? state.points.p2Name : 'Both of you';
        const reminder = Number(event.reminder_minutes) > 0
          ? `Reminder ${Number(event.reminder_minutes) === 1440
            ? '1 day'
            : Number(event.reminder_minutes) >= 60
              ? `${Number(event.reminder_minutes) / 60}h`
              : `${event.reminder_minutes}m`} before`
          : 'No reminder';
        return `<article class="rounded-2xl border border-lavender/60 bg-cream p-4 flex items-start justify-between gap-4">
          <div class="min-w-0">
            <p class="text-xs font-bold uppercase tracking-wide text-forest">${escapeHtml(when)} · ${escapeHtml(who)}</p>
            <h3 class="font-bold text-charcoal mt-1">${escapeHtml(event.title)}</h3>
            ${event.details ? `<p class="text-sm text-charcoal/70 mt-1 whitespace-pre-wrap">${escapeHtml(event.details)}</p>` : ''}
            <p class="text-xs text-charcoal/60 mt-2">${escapeHtml(reminder)}</p>
          </div>
          <button type="button" data-delete-event="${escapeHtml(event.id)}" aria-label="Delete ${escapeHtml(event.title)}" class="text-sm font-bold text-charcoal/55 hover:text-charcoal">Remove</button>
        </article>`;
      }).join('');
    }

    async function removeCalendarEvent(id) {
      const { error } = await supabaseClient
        .from('calendar_events')
        .delete()
        .eq('id', id)
        .eq('couple_id', currentCouple.id);
      if (error) throw error;
      await fetchCalendarEvents();
      showToast('Calendar plan removed.');
    }

    function checkScheduledReminders() {
      const canNotify = 'Notification' in window && Notification.permission === 'granted';
      const now = Date.now();
      for (const event of calendarEvents) {
        const minutes = Number(event.reminder_minutes);
        if (!minutes) continue;
        const start = Date.parse(event.starts_at);
        const reminderAt = start - minutes * 60000;
        if (now < reminderAt || now >= start || remindersShown.has(event.id)) continue;
        remindersShown.add(event.id);
        const who = event.with_person === '1' ? state.points.p1Name
          : event.with_person === '2' ? state.points.p2Name : 'Both of you';
        const body = `${who} · ${new Date(start).toLocaleString()}`;
        if (canNotify) {
          const notification = new Notification(`Coming up: ${event.title}`, { body });
          notification.onclick = () => window.focus();
        } else {
          showToast(`Reminder: ${event.title} · ${body}`);
        }
      }
    }

    function startReminderChecks() {
      checkScheduledReminders();
      clearInterval(reminderInterval);
      reminderInterval = setInterval(checkScheduledReminders, 15000);
    }

    function renderDateIdeas() {
      const list = document.getElementById('custom-date-ideas');
      if (!state.dateIdeas.length) {
        list.innerHTML = '<li class="sm:col-span-2 text-center text-sm text-charcoal/60 py-4">Your saved ideas will show up here.</li>';
      } else {
        list.innerHTML = state.dateIdeas.map(idea => `<li class="flex items-center justify-between gap-3 bg-softwhite border border-sage/50 rounded-2xl p-4 text-sm">
          <span>${escapeHtml(idea.text)}</span>
          <button type="button" data-remove-idea="${escapeHtml(idea.id)}" aria-label="Remove idea ${escapeHtml(idea.text)}" class="font-bold text-charcoal/55 hover:text-charcoal">×</button>
        </li>`).join('');
      }
      drawDateIdeaWheel();
    }

    function getDateIdeas() {
      return [...DATE_IDEAS, ...state.dateIdeas.map(idea => idea.text)];
    }

    function drawDateIdeaWheel() {
      const canvas = document.getElementById('date-idea-wheel');
      if (!canvas || dateWheelSpinning) return;
      const context = canvas.getContext('2d');
      const ideas = getDateIdeas();
      const center = canvas.width / 2;
      const radius = center - 8;
      const slice = (Math.PI * 2) / ideas.length;
      const colors = ['#D8C8F0', '#B8DEC9', '#E9E0F7', '#F0EDF8', '#C8E8D7'];
      context.clearRect(0, 0, canvas.width, canvas.height);

      ideas.forEach((idea, index) => {
        const start = -Math.PI / 2 - slice / 2 + index * slice;
        const end = start + slice;
        const middle = start + slice / 2;
        context.beginPath();
        context.moveTo(center, center);
        context.arc(center, center, radius, start, end);
        context.closePath();
        context.fillStyle = colors[index % colors.length];
        context.fill();
        context.strokeStyle = '#FFFEFF';
        context.lineWidth = 3;
        context.stroke();

        const maxLabelLength = ideas.length > 24 ? 7 : ideas.length > 15 ? 10 : 15;
        const label = idea.length > maxLabelLength ? `${idea.slice(0, maxLabelLength - 1)}…` : idea;
        context.save();
        context.translate(center, center);
        context.rotate(middle);
        context.textAlign = 'right';
        context.textBaseline = 'middle';
        context.fillStyle = '#202A35';
        context.font = `bold ${ideas.length > 20 ? 10 : 12}px Nunito, sans-serif`;
        context.fillText(label, radius - 14, 0);
        context.restore();
      });

      context.beginPath();
      context.arc(center, center, 23, 0, Math.PI * 2);
      context.fillStyle = '#FFFEFF';
      context.fill();
      context.strokeStyle = '#D6C3EE';
      context.lineWidth = 3;
      context.stroke();

      canvas.style.transition = 'none';
      canvas.style.transform = 'rotate(0deg)';
    }

    function spinDateIdeaWheel() {
      if (dateWheelSpinning) return;
      const ideas = getDateIdeas();
      const selectedIndex = Math.floor(Math.random() * ideas.length);
      const canvas = document.getElementById('date-idea-wheel');
      const button = document.getElementById('spin-date-wheel');
      const sliceDegrees = 360 / ideas.length;
      const finalRotation = 360 * 6 - selectedIndex * sliceDegrees;
      dateWheelSpinning = true;
      button.disabled = true;
      document.querySelectorAll('#custom-date-ideas button, #date-idea-form button, #date-idea-form input')
        .forEach(control => { control.disabled = true; });
      document.getElementById('date-idea-text').textContent = 'The wheel is spinning…';
      document.getElementById('schedule-date-idea').disabled = true;
      canvas.style.transition = 'transform 5s cubic-bezier(0.12, 0.78, 0.15, 1)';
      requestAnimationFrame(() => {
        canvas.style.transform = `rotate(${finalRotation}deg)`;
      });

      canvas.addEventListener('transitionend', () => {
        selectedDateIdea = ideas[selectedIndex];
        document.getElementById('date-idea-text').textContent = `🎉 ${selectedDateIdea}`;
        document.getElementById('schedule-date-idea').disabled = false;
        button.disabled = false;
        document.querySelectorAll('#date-idea-form button, #date-idea-form input')
          .forEach(control => { control.disabled = false; });
        document.querySelectorAll('#custom-date-ideas button')
          .forEach(control => { control.disabled = false; });
        dateWheelSpinning = false;
        drawDateIdeaWheel();
      }, { once: true });
    }

    async function saveCalendarPlan(event) {
      event.preventDefault();
      const form = event.currentTarget;
      const startsAt = new Date(form.elements.startsAt.value);
      if (Number.isNaN(startsAt.getTime())) {
        showToast('Choose a valid date and time.');
        return;
      }
      const { error } = await supabaseClient.from('calendar_events').insert({
        couple_id: currentCouple.id,
        created_by: currentUser.id,
        title: form.elements.title.value.trim(),
        details: form.elements.details.value.trim(),
        starts_at: startsAt.toISOString(),
        reminder_minutes: Number(form.elements.reminderMinutes.value),
        with_person: form.elements.withPerson.value
      });
      if (error) throw error;
      form.reset();
      form.elements.startsAt.value = toLocalDateTimeInput(new Date(Date.now() + 60 * 60 * 1000));
      form.elements.reminderMinutes.value = '15';
      await fetchCalendarEvents();
      showToast('Shared calendar plan saved.');
    }

    async function saveCustomDateIdea(event) {
      event.preventDefault();
      const input = document.getElementById('custom-date-idea');
      const text = input.value.trim();
      if (!text) return;
      state.dateIdeas.push({ id: crypto.randomUUID(), text });
      input.value = '';
      saveData();
      renderDateIdeas();
      showToast('Date idea saved for both of you.');
    }

    function scheduleSelectedDateIdea() {
      if (!selectedDateIdea) return;
      document.getElementById('event-title').value = selectedDateIdea;
      document.getElementById('event-start').value =
        toLocalDateTimeInput(new Date(Date.now() + 24 * 60 * 60 * 1000));
      switchTab('calendar');
      document.getElementById('event-title').focus();
    }

    function bindSharedFeatures() {
      document.getElementById('calendar-prev').addEventListener('click', () => {
        calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
        renderCalendar();
      });
      document.getElementById('calendar-next').addEventListener('click', () => {
        calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
        renderCalendar();
      });
      document.getElementById('calendar-events').addEventListener('click', event => {
        const button = event.target.closest('[data-delete-event]');
        if (button) removeCalendarEvent(button.dataset.deleteEvent).catch(error => showToast(`Could not remove plan: ${error.message}`));
      });
      document.getElementById('event-form').addEventListener('submit', event => {
        saveCalendarPlan(event).catch(error => showToast(`Could not save plan: ${error.message}`));
      });
      document.getElementById('notification-permission').addEventListener('click', async () => {
        if (!('Notification' in window)) {
          showToast('This browser does not support notifications.');
          return;
        }
        const permission = await Notification.requestPermission();
        showToast(permission === 'granted' ? 'Browser reminders enabled while this page is open.' : 'Notification permission was not granted.');
        checkScheduledReminders();
      });
      document.getElementById('spin-date-wheel').addEventListener('click', spinDateIdeaWheel);
      document.getElementById('schedule-date-idea').addEventListener('click', scheduleSelectedDateIdea);
      document.getElementById('date-idea-form').addEventListener('submit', event => {
        saveCustomDateIdea(event).catch(error => showToast(`Could not save idea: ${error.message}`));
      });
      document.getElementById('custom-date-ideas').addEventListener('click', event => {
        const button = event.target.closest('[data-remove-idea]');
        if (!button || dateWheelSpinning) return;
        state.dateIdeas = state.dateIdeas.filter(idea => idea.id !== button.dataset.removeIdea);
        saveData();
        renderDateIdeas();
      });
      document.getElementById('score-activity-form').addEventListener('submit', awardActivityPoints);
      document.getElementById('event-start').value =
        toLocalDateTimeInput(new Date(Date.now() + 60 * 60 * 1000));
    }

    async function handleConnectionSubmit(event) {
      event.preventDefault();
      document.getElementById('gate-error').classList.add('hidden');
      const url = document.getElementById('supabase-url').value.trim().replace(/\/+$/, '');
      const anonKey = document.getElementById('supabase-anon-key').value.trim();
      try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.supabase.co')) {
          throw new Error('Enter the HTTPS project URL shown in Supabase.');
        }
        if (anonKey.startsWith('sb_secret_') || anonKey.includes('service_role')) {
          throw new Error('Use the publishable/anon key, never a secret or service-role key.');
        }
        localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify({ url, anonKey }));
        await initializeCloud();
      } catch (error) {
        showGateError(error);
      }
    }

    async function handleSignUp(event) {
      event.preventDefault();
      const form = event.currentTarget;
      const { error } = await supabaseClient.auth.signUp({
        email: form.elements.email.value.trim(),
        password: form.elements.password.value,
        options: { emailRedirectTo: new URL('./', window.location.href).href }
      });
      if (error) throw error;
      setGateStatus('Account created. If email confirmation is enabled in Supabase, confirm your address, then sign in.');
    }

    async function handleSignIn(event) {
      event.preventDefault();
      const form = event.currentTarget;
      const { error } = await supabaseClient.auth.signInWithPassword({
        email: form.elements.email.value.trim(),
        password: form.elements.password.value
      });
      if (error) throw error;
    }

    async function createSharedSpace(event) {
      event.preventDefault();
      const nickname = document.getElementById('create-nickname').value.trim();
      const { error } = await supabaseClient.rpc('create_couple', { p_nickname: nickname });
      if (error) throw error;
      await handleAuthSession({ user: currentUser });
    }

    async function joinSharedSpace(event) {
      event.preventDefault();
      const nickname = document.getElementById('join-nickname').value.trim();
      const inviteCode = document.getElementById('invite-code').value.trim().toUpperCase();
      const { error } = await supabaseClient.rpc('join_couple', {
        p_invite_code: inviteCode,
        p_nickname: nickname
      });
      if (error) throw error;
      await handleAuthSession({ user: currentUser });
    }

    async function signOut() {
      const { error } = await supabaseClient.auth.signOut();
      if (error) throw error;
    }

    async function changeSupabaseProject() {
      if (supabaseClient) {
        const { error } = await supabaseClient.auth.signOut();
        if (error) throw error;
      }
      localStorage.removeItem(SUPABASE_CONFIG_KEY);
      window.location.reload();
    }

    async function updateNickname(slot, value) {
      if (!currentMembership || currentMembership.slot !== slot) return;
      const nickname = value.trim().slice(0, 32) || `Person ${slot}`;
      const { error } = await supabaseClient
        .from('couple_members')
        .update({ nickname })
        .eq('couple_id', currentCouple.id)
        .eq('user_id', currentUser.id);
      if (error) throw error;
      await refreshPairMembers();
      saveData();
      showToast('Your nickname was updated for both of you.');
    }

    function bindCloudControls() {
      document.getElementById('connection-form').addEventListener('submit', event => {
        handleConnectionSubmit(event).catch(showGateError);
      });
      document.getElementById('signup-form').addEventListener('submit', event => {
        handleSignUp(event).catch(showGateError);
      });
      document.getElementById('signin-form').addEventListener('submit', event => {
        handleSignIn(event).catch(showGateError);
      });
      document.getElementById('create-couple-form').addEventListener('submit', event => {
        createSharedSpace(event).catch(showGateError);
      });
      document.getElementById('join-couple-form').addEventListener('submit', event => {
        joinSharedSpace(event).catch(showGateError);
      });
      for (const id of ['signout-button', 'gate-signout-button']) {
        document.getElementById(id).addEventListener('click', () => signOut().catch(showGateError));
      }
      document.getElementById('change-project-button').addEventListener('click', () => {
        changeSupabaseProject().catch(showGateError);
      });
      document.getElementById('copy-invite-button').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(currentCouple.invite_code);
          showToast('Invite code copied.');
        } catch {
          showToast(`Share this invite code: ${currentCouple.invite_code}`);
        }
      });
      document.getElementById('p1-name').addEventListener('change', event => {
        updateNickname(1, event.target.value).catch(error => showToast(`Could not update nickname: ${error.message}`));
      });
      document.getElementById('p2-name').addEventListener('change', event => {
        updateNickname(2, event.target.value).catch(error => showToast(`Could not update nickname: ${error.message}`));
      });
    }



    // ==========================================

    // 1. HIGHLIGHT OF THE MONTH

    // ==========================================

    function renderHighlight() {

      const h = state.highlight;

      document.getElementById('highlight-month-badge').textContent =
        h.month || new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(new Date());

      document.getElementById('highlight-title').textContent = h.title || 'Add your first favorite moment';

      document.getElementById('highlight-quote').textContent = h.quote || 'Your shared story starts whenever you are ready.';

      document.getElementById('highlight-note').textContent = h.note || '';




      const wrap = document.getElementById('highlight-image-wrap');

      if (h.image) {

        wrap.innerHTML = `<img src="${escapeHtml(h.image)}" alt="Highlight" class="w-full h-full object-cover rounded-xl" />`;
        wrap.querySelector('img').addEventListener('error', event => event.currentTarget.remove());

      } else {

        wrap.innerHTML = `

          <div class="text-5xl mb-2">${escapeHtml(h.emoji || '✨')}</div>

          <span class="text-xs font-bold text-charcoal/65 uppercase tracking-wider">Photo Placeholder</span>

        `;

      }




      const archiveEl = document.getElementById('highlight-archive-list');

      archiveEl.innerHTML = state.archive.map(item => `

        <div class="bg-cream rounded-2xl p-4 border border-peach/50 flex flex-col gap-1">

          <div class="flex items-center justify-between">

            <span class="text-xs font-bold text-charcoal/60 uppercase">${escapeHtml(item.month)}</span>

            <span class="text-lg">${escapeHtml(item.emoji || '✨')}</span>

          </div>

          <h4 class="font-bold text-charcoal text-sm">${escapeHtml(item.title)}</h4>

          <p class="text-xs italic text-charcoal/70">${escapeHtml(item.quote)}</p>

        </div>

      `).join('');
      if (!state.archive.length) {
        archiveEl.innerHTML = '<p class="col-span-full text-sm text-charcoal/60">Your past highlights will appear here.</p>';
      }

    }




    function openEditHighlightModal() {

      const h = state.highlight;

      openModal(`

        <h3 class="text-xl font-bold text-charcoal mb-4">✏️ Edit Highlight of the Month</h3>

        <form onsubmit="saveHighlight(event)" class="space-y-3">

          <div>

            <label class="block text-xs font-bold text-charcoal/70 mb-1">Month Label</label>

            <input id="eh-month" type="text" required value="${escapeHtml(h.month)}" class="w-full px-3 py-2 rounded-xl bg-cream border border-blush/60 text-sm" />

          </div>

          <div>

            <label class="block text-xs font-bold text-charcoal/70 mb-1">Title</label>

            <input id="eh-title" type="text" required value="${escapeHtml(h.title)}" class="w-full px-3 py-2 rounded-xl bg-cream border border-blush/60 text-sm" />

          </div>

          <div>

            <label class="block text-xs font-bold text-charcoal/70 mb-1">Favorite Quote</label>

            <input id="eh-quote" type="text" value="${escapeHtml(h.quote)}" class="w-full px-3 py-2 rounded-xl bg-cream border border-blush/60 text-sm" />

          </div>

          <div>

            <label class="block text-xs font-bold text-charcoal/70 mb-1">Short Note</label>

            <textarea id="eh-note" rows="2" class="w-full px-3 py-2 rounded-xl bg-cream border border-blush/60 text-sm">${escapeHtml(h.note)}</textarea>

          </div>

          <div class="grid grid-cols-2 gap-3">

            <div>

              <label class="block text-xs font-bold text-charcoal/70 mb-1">Emoji</label>

              <input id="eh-emoji" type="text" value="${escapeHtml(h.emoji || '')}" class="w-full px-3 py-2 rounded-xl bg-cream border border-blush/60 text-sm" />

            </div>

            <div>

              <label class="block text-xs font-bold text-charcoal/70 mb-1">Image URL (opt.)</label>

              <input id="eh-image" type="url" value="${escapeHtml(h.image || '')}" placeholder="https://..." class="w-full px-3 py-2 rounded-xl bg-cream border border-blush/60 text-sm" />

            </div>

          </div>

          <label class="flex items-center gap-2 text-xs font-bold text-charcoal/75 pt-1 cursor-pointer">

            <input id="eh-archive-old" type="checkbox" class="rounded" />

            Save previous highlight to Past Months Archive

          </label>

          <div class="flex justify-end gap-2 pt-2">

            <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-full text-sm font-bold text-charcoal/60">Cancel</button>

            <button type="submit" class="bg-sage hover:bg-sage/80 px-5 py-2 rounded-full text-sm font-bold">Save Highlight</button>

          </div>

        </form>

      `);

    }




    function saveHighlight(e) {

      e.preventDefault();

      if (document.getElementById('eh-archive-old').checked
        && (state.highlight.month || state.highlight.title)) {

        state.archive.unshift({

          month: state.highlight.month,

          title: state.highlight.title,

          quote: state.highlight.quote,

          emoji: state.highlight.emoji || '✨'

        });

      }

      state.highlight = {

        month: document.getElementById('eh-month').value.trim(),

        title: document.getElementById('eh-title').value.trim(),

        quote: document.getElementById('eh-quote').value.trim(),

        note: document.getElementById('eh-note').value.trim(),

        emoji: document.getElementById('eh-emoji').value.trim() || '✨',

        image: document.getElementById('eh-image').value.trim()

      };

      saveData();

      renderHighlight();

      closeModal();

      showToast('Highlight updated! ✨');

    }




    function updateHomeStats() {

      document.getElementById('stat-memories').textContent = state.memories.length;

      document.getElementById('stat-letters').textContent = state.letters.length;

      document.getElementById('stat-jar').textContent = state.jar.length;




      const { p1Name, p1Score, p2Name, p2Score } = state.points;

      const leaderEl = document.getElementById('stat-leader');

      if (p1Score > p2Score) leaderEl.textContent = p1Name;

      else if (p2Score > p1Score) leaderEl.textContent = p2Name;

      else leaderEl.textContent = "It's a Tie!";

    }




    // ==========================================

    // 2. MEMORY TIMELINE & CALENDAR

    // ==========================================

    function renderTimeline() {

      const grid = document.getElementById('timeline-grid');

      const sorted = [...state.memories].sort((a, b) => b.date.localeCompare(a.date));




      if (!sorted.length) {

        grid.innerHTML = `<p class="col-span-full text-center text-charcoal/60 py-8">No memories yet — add your first polaroid above!</p>`;

        return;

      }




      grid.innerHTML = sorted.map(mem => `

        <article class="polaroid bg-white p-4 pb-6 rounded-2xl shadow-polaroid border border-peach/30 transition duration-300 flex flex-col relative">

          <button
            type="button"
            data-delete-memory="${escapeHtml(mem.id)}"
            aria-label="Remove memory: ${escapeHtml(mem.title)}"

            class="absolute top-2 right-2 w-7 h-7 rounded-full bg-cream/90 hover:bg-blush/60 text-xs font-bold text-charcoal/60 flex items-center justify-center"

            title="Remove memory"

          >✕</button>




          <div class="aspect-square w-full rounded-xl bg-gradient-to-br from-cream via-peach/30 to-blush/30 flex items-center justify-center overflow-hidden mb-4">

            ${(sharedMedia.find(item => item.id === mem.mediaId)?.signedUrl || mem.image)
              ? `<img src="${escapeHtml(sharedMedia.find(item => item.id === mem.mediaId)?.signedUrl || mem.image)}" data-fallback-emoji="${escapeHtml(mem.emoji || '📸')}" alt="${escapeHtml(mem.title)}" class="w-full h-full object-cover" />`

              : `<span class="text-6xl">${escapeHtml(mem.emoji || '📸')}</span>`

            }

          </div>




          <span class="text-xs font-bold text-charcoal/55 uppercase tracking-wide">${escapeHtml(mem.date)}</span>

          <h3 class="font-bold text-lg text-charcoal mt-0.5">${escapeHtml(mem.title)}</h3>

          <p class="text-sm text-charcoal/75 mt-1 leading-relaxed">${escapeHtml(mem.note)}</p>

        </article>

      `).join('');
      grid.querySelectorAll('img[data-fallback-emoji]').forEach(image => {
        image.addEventListener('error', event => {
          const fallback = document.createElement('span');
          fallback.className = 'text-6xl';
          fallback.textContent = event.currentTarget.dataset.fallbackEmoji;
          event.currentTarget.replaceWith(fallback);
        });
      });

    }

    document.getElementById('timeline-grid').addEventListener('click', event => {
      const button = event.target.closest('[data-delete-memory]');
      if (button) deleteMemory(button.dataset.deleteMemory);
    });




    document.getElementById('add-memory-form').addEventListener('submit', event => {
      saveMemory(event).catch(error => showToast(`Could not save memory: ${error.message}`));
    });




    function deleteMemory(id) {

      state.memories = state.memories.filter(m => m.id !== id);

      saveData();

      renderTimeline();

      showToast('Memory removed.');

    }




    // ==========================================

    // 3. "OPEN WHEN..." LETTERS

    // ==========================================

    function renderLetters() {

      const grid = document.getElementById('letters-grid');

      const colors = ['bg-blush/35', 'bg-peach/40', 'bg-sage/40', 'bg-lavender/50', 'bg-butter/60'];




      grid.innerHTML = state.letters.map((letItem, idx) => `

        <button
          type="button"
          data-letter-id="${escapeHtml(letItem.id)}"
          aria-label="Open letter: ${escapeHtml(letItem.title)}"
          class="envelope-card cursor-pointer ${colors[idx % colors.length]} rounded-3xl p-6 border-2 border-white shadow-soft flex flex-col items-center text-center gap-3 relative"
        >

          <div class="w-16 h-16 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-3xl">

            ${escapeHtml(letItem.emoji || '💌')}

          </div>

          <h3 class="font-bold text-charcoal text-base leading-snug">${escapeHtml(letItem.title)}</h3>

          <span class="text-xs font-bold uppercase tracking-wider text-charcoal/60 bg-white/60 px-3 py-1 rounded-full">Open letter</span>
        </button>
      `).join('');
      if (!state.letters.length) {
        grid.innerHTML = '<p class="col-span-full text-center text-charcoal/60 py-8">No letters yet. Write one for a future moment.</p>';
      }
    }

    document.getElementById('letters-grid').addEventListener('click', event => {
      const button = event.target.closest('[data-letter-id]');
      if (button) openLetterModal(button.dataset.letterId);
    });




    function openLetterModal(id) {

      const letter = state.letters.find(l => l.id === id);

      if (!letter) return;

      openModal(`

        <div class="space-y-4 pt-1">

          <div class="flex items-center gap-3">

            <span class="text-4xl">${escapeHtml(letter.emoji || '💌')}</span>

            <h3 class="text-xl font-bold text-charcoal leading-tight">${escapeHtml(letter.title)}</h3>

          </div>

          <div class="bg-cream rounded-2xl p-5 border border-blush/40 text-charcoal/85 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">

            ${escapeHtml(letter.body)}

          </div>

          <div class="flex items-center justify-between pt-1">

            <button type="button" data-delete-letter="${escapeHtml(letter.id)}" class="text-xs font-bold text-charcoal/45 hover:text-charcoal">Delete letter</button>

            <button onclick="closeModal()" class="bg-blush hover:bg-blush/80 px-5 py-2 rounded-full text-sm font-bold">Close Envelope</button>

          </div>

        </div>

      `);

    }

    document.getElementById('modal-content').addEventListener('click', event => {
      const button = event.target.closest('[data-delete-letter]');
      if (button) deleteLetter(button.dataset.deleteLetter);
      const jarButton = event.target.closest('[data-delete-jar-note]');
      if (jarButton) deleteJarNote(jarButton.dataset.deleteJarNote);
    });




    document.getElementById('add-letter-form').addEventListener('submit', e => {

      e.preventDefault();

      state.letters.push({

        id: 'l' + Date.now(),

        title: document.getElementById('let-title').value.trim(),

        emoji: document.getElementById('let-emoji').value.trim() || '💌',

        body: document.getElementById('let-body').value.trim()

      });

      e.target.reset();

      toggleEl('add-letter-form');

      saveData();

      renderLetters();

      showToast('New letter sealed! 💌');

    });




    function deleteLetter(id) {

      state.letters = state.letters.filter(l => l.id !== id);

      saveData();

      renderLetters();

      closeModal();

      showToast('Letter removed.');

    }




    // ==========================================

    // 4. MINI DIARY / TIME CAPSULE

    // ==========================================

    function renderDiary() {

      const list = document.getElementById('diary-list');

      const today = getLocalDateString();

      const sorted = [...state.diary].sort((a, b) => b.date.localeCompare(a.date));




      if (!sorted.length) {

        list.innerHTML = `<p class="text-center text-charcoal/60 py-6">No diary entries yet.</p>`;

        return;

      }




      list.innerHTML = sorted.map(entry => {

        const isLocked = entry.unlockDate && entry.unlockDate > today;

        return `

          <div class="bg-softwhite rounded-3xl p-5 shadow-soft border ${isLocked ? 'border-lavender bg-lavender/15' : 'border-sage/50'} flex flex-col gap-2">

            <div class="flex flex-wrap items-center justify-between gap-2">

              <div class="flex items-center gap-2">

                <span class="bg-peach/60 text-charcoal text-xs font-bold px-3 py-1 rounded-full">${escapeHtml(entry.author)}</span>

                <span class="text-xs font-semibold text-charcoal/60">${escapeHtml(entry.date)}</span>

              </div>

              <div class="flex items-center gap-2">

                ${isLocked

                  ? `<span class="text-xs font-bold bg-lavender px-3 py-1 rounded-full text-charcoal">🔒 Unlocks ${escapeHtml(entry.unlockDate)}</span>`

                  : `<span class="text-xs font-bold bg-sage/60 px-3 py-1 rounded-full text-charcoal">🔓 Unlocked</span>`

                }

                <button type="button" data-delete-diary="${escapeHtml(entry.id)}" aria-label="Delete diary entry" class="text-xs font-bold text-charcoal/40 hover:text-charcoal px-1" title="Delete">✕</button>

              </div>

            </div>

            ${isLocked

              ? `<p class="text-sm italic text-charcoal/60 pt-1">This time capsule entry is sealed until ${escapeHtml(entry.unlockDate)}! Come back then to read it.</p>`

              : `<p class="text-sm sm:text-base text-charcoal/85 leading-relaxed pt-1 whitespace-pre-wrap">${escapeHtml(entry.note)}</p>`

            }

          </div>

        `;

      }).join('');

    }

    document.getElementById('diary-list').addEventListener('click', event => {
      const button = event.target.closest('[data-delete-diary]');
      if (button) deleteDiary(button.dataset.deleteDiary);
    });




    document.getElementById('add-diary-form').addEventListener('submit', e => {

      e.preventDefault();

      state.diary.push({

        id: 'd' + Date.now(),

        author: document.getElementById('diary-author').value.trim(),

        date: document.getElementById('diary-date').value,

        unlockDate: document.getElementById('diary-unlock').value,

        note: document.getElementById('diary-note').value.trim()

      });

      e.target.reset();

      document.getElementById('diary-date').value = getLocalDateString();

      saveData();

      renderDiary();

      showToast('Diary entry saved! 📔');

    });




    function deleteDiary(id) {

      state.diary = state.diary.filter(d => d.id !== id);

      saveData();

      renderDiary();

      showToast('Entry removed.');

    }




    // ==========================================

    // 5. FEELINGS JAR

    // ==========================================

    const moodMeta = {

      happy: { label: 'Happy', emoji: '😊', bg: 'bg-butter' },

      grateful: { label: 'Grateful', emoji: '🌿', bg: 'bg-sage' },

      soft: { label: 'Soft / Sweet', emoji: '💗', bg: 'bg-blush' },

      vent: { label: 'On My Mind', emoji: '☁️', bg: 'bg-lavender' },

      silly: { label: 'Silly', emoji: '🤪', bg: 'bg-peach' }

    };




    function renderJar() {

      const container = document.getElementById('jar-visual-notes');

      document.getElementById('jar-count-label').textContent = `${state.jar.length} folded note${state.jar.length === 1 ? '' : 's'} inside the jar`;




      container.innerHTML = state.jar.map((n, i) => {

        const meta = moodMeta[n.mood] || moodMeta.happy;

        const rot = ((i % 5) - 2) * 8;

        const delay = (i % 4) * 0.4;

        return `

          <button

            data-open-jar-note="${escapeHtml(n.id)}"

            style="--rot: ${rot}deg; animation-delay: ${delay}s;"

            title="${meta.label} note"

            class="jar-note w-12 h-8 ${meta.bg} rounded-lg shadow-sm border border-white/80 flex items-center justify-center text-sm hover:scale-110 transition"

          >

            ${meta.emoji}

          </button>

        `;

      }).join('');

    }

    document.getElementById('jar-visual-notes').addEventListener('click', event => {
      const button = event.target.closest('[data-open-jar-note]');
      if (button) openJarNoteModal(button.dataset.openJarNote);
    });




    function pullRandomJarNote() {

      if (!state.jar.length) {

        showToast('The jar is empty! Drop a note inside first.');

        return;

      }

      const note = state.jar[Math.floor(Math.random() * state.jar.length)];

      openJarNoteModal(note.id);

    }




    function openJarNoteModal(id) {

      const note = state.jar.find(n => n.id === id);

      if (!note) return;

      const meta = moodMeta[note.mood] || moodMeta.happy;

      openModal(`

        <div class="text-center space-y-4 pt-2">

          <div class="inline-flex items-center gap-2 ${meta.bg} px-4 py-1.5 rounded-full text-xs font-bold text-charcoal">

            <span>${meta.emoji}</span>

            <span>${meta.label} Note</span>

          </div>

          <p class="bg-cream rounded-2xl p-5 border border-peach/40 text-charcoal text-base leading-relaxed">

            "${escapeHtml(note.message)}"

          </p>

          <div class="flex items-center justify-between pt-2">

            <button type="button" data-delete-jar-note="${escapeHtml(note.id)}" class="text-xs font-bold text-charcoal/45 hover:text-charcoal">Remove note</button>

            <button onclick="closeModal()" class="bg-charcoal text-cream px-5 py-2 rounded-full text-sm font-bold">Put Back in Jar</button>

          </div>

        </div>

      `);

    }




    document.getElementById('add-jar-form').addEventListener('submit', e => {

      e.preventDefault();

      const mood = document.querySelector('input[name="jar-mood"]:checked').value;

      state.jar.push({

        id: 'j' + Date.now(),

        mood,

        message: document.getElementById('jar-message').value.trim()

      });

      e.target.reset();

      saveData();

      renderJar();

      showToast('Note folded & dropped into the jar! 🫙');

    });




    function deleteJarNote(id) {

      state.jar = state.jar.filter(n => n.id !== id);

      saveData();

      renderJar();

      closeModal();

      showToast('Note removed from jar.');

    }




    // ==========================================

    // 6. POINTS, DARES & REWARDS

    // ==========================================

    function renderPoints() {

      const p = state.points;

      document.getElementById('p1-name').value = p.p1Name;
      document.getElementById('p1-name').disabled = !currentMembership || currentMembership.slot !== 1;

      document.getElementById('p2-name').value = p.p2Name;
      document.getElementById('p2-name').disabled = !currentMembership || currentMembership.slot !== 2;

      document.getElementById('p1-score').textContent = p.p1Score;

      document.getElementById('p2-score').textContent = p.p2Score;
      document.querySelector('#score-activity-form [name="player"] option[value="1"]').textContent = p.p1Name;
      document.querySelector('#score-activity-form [name="player"] option[value="2"]').textContent = p.p2Name;
      const history = document.getElementById('score-history');
      history.innerHTML = p.scoreHistory.length
        ? [...p.scoreHistory].slice(-8).reverse().map(item => {
          const playerName = item.player === 1 ? p.p1Name : p.p2Name;
          const detail = item.details ? ` · ${escapeHtml(item.details)}` : '';
          return `<li class="flex items-start justify-between gap-3 rounded-xl bg-cream px-3 py-2 text-sm">
            <span><strong>${escapeHtml(playerName)}</strong> · ${escapeHtml(item.activity)}${detail}<span class="block text-xs text-charcoal/55">${escapeHtml(new Date(item.createdAt).toLocaleString())}</span></span>
            <strong class="shrink-0 text-forest">+${escapeHtml(item.points)} pts</strong>
          </li>`;
        }).join('')
        : '<li class="text-sm text-charcoal/60">No point rolls yet. Log something fun to get started.</li>';




      const banner = document.getElementById('winner-banner');

      if (p.p1Score > p.p2Score) {

        banner.innerHTML = `<p class="font-display font-bold text-lg text-charcoal">🎉 ${escapeHtml(p.p1Name)} is currently in the lead by ${p.p1Score - p.p2Score} point${p.p1Score - p.p2Score === 1 ? '' : 's'}!</p><p class="text-xs text-charcoal/70 mt-0.5">${escapeHtml(p.p2Name)}, time to catch up or prepare for a silly dare!</p>`;

      } else if (p.p2Score > p.p1Score) {

        banner.innerHTML = `<p class="font-display font-bold text-lg text-charcoal">🎉 ${escapeHtml(p.p2Name)} is currently in the lead by ${p.p2Score - p.p1Score} point${p.p2Score - p.p1Score === 1 ? '' : 's'}!</p><p class="text-xs text-charcoal/70 mt-0.5">${escapeHtml(p.p1Name)}, time to catch up or prepare for a silly dare!</p>`;

      } else {

        banner.innerHTML = `<p class="font-display font-bold text-lg text-charcoal">🤝 It's currently a tie at ${p.p1Score}–${p.p2Score}!</p><p class="text-xs text-charcoal/70 mt-0.5">Next mini-challenge breaks the tie.</p>`;

      }




      renderSimpleList('dares-list', 'dares', p.dares, 'bg-peach/30');

      renderSimpleList('rewards-list', 'rewards', p.rewards, 'bg-sage/30');

    }




    function renderSimpleList(elId, key, items, bgClass) {

      document.getElementById(elId).innerHTML = items.map((item, idx) => `

        <li class="flex items-center justify-between gap-2 ${bgClass} px-3.5 py-2.5 rounded-xl text-sm text-charcoal">

          <span>${escapeHtml(item)}</span>

          <button onclick="removeListItem('${key}', ${idx})" class="text-charcoal/45 hover:text-charcoal font-bold text-xs">✕</button>

        </li>

      `).join('');

    }




    function updateScore(player, delta) {

      if (player === 1) state.points.p1Score = Math.max(0, state.points.p1Score + delta);

      else state.points.p2Score = Math.max(0, state.points.p2Score + delta);

      saveData();

      renderPoints();

    }




    function resetScores() {

      state.points.p1Score = 0;

      state.points.p2Score = 0;
      state.points.scoreHistory = [];

      saveData();

      renderPoints();

      showToast('Scores reset for the new month!');
    }

    function awardActivityPoints(event) {
      event.preventDefault();
      if (!currentUser || !currentMembership) {
        showToast('Sign in to log a scored activity.');
        return;
      }
      const form = event.currentTarget;
      const player = Number(form.elements.player.value);
      const activity = ACTIVITY_POINT_RANGES[form.elements.activity.value];
      if (![1, 2].includes(player) || !activity) {
        showToast('Choose a person and activity before rolling.');
        return;
      }
      const points = Math.floor(Math.random() * (activity.max - activity.min + 1)) + activity.min;
      if (player === 1) state.points.p1Score += points;
      else state.points.p2Score += points;
      state.points.scoreHistory.push({
        id: crypto.randomUUID(),
        player,
        activity: activity.label,
        details: form.elements.details.value.trim(),
        points,
        createdAt: new Date().toISOString()
      });
      form.reset();
      saveData();
      renderPoints();
      showToast(`🎲 ${activity.label}: rolled +${points} points!`);
    }




    function addListItem(e, key, inputId) {

      e.preventDefault();

      const input = document.getElementById(inputId);

      const val = input.value.trim();

      if (!val) return;

      state.points[key].push(val);

      input.value = '';

      saveData();

      renderPoints();

    }




    function removeListItem(key, idx) {

      state.points[key].splice(idx, 1);

      saveData();

      renderPoints();

    }




    // Initial Render

    function renderAll() {

      renderHighlight();

      renderTimeline();

      renderLetters();

      renderDiary();

      renderJar();

      renderPoints();
      renderDateIdeas();
      renderCalendar();
      renderCreativeCorner();

      updateHomeStats();

    }




    document.addEventListener('DOMContentLoaded', () => {

      const today = getLocalDateString();

      document.getElementById('mem-date').value = today;

      document.getElementById('diary-date').value = today;

      bindCloudControls();
      bindSharedFeatures();
      bindDrawingCanvas();
      initializeCloud().catch(showGateError);

      const initialTab = location.hash.slice(1);
      if ([...document.querySelectorAll('.tab-btn')].some(btn => btn.dataset.tab === initialTab)) {
        switchTab(initialTab);
      }

    });

    Object.assign(window, {
      openConfirmModal,
      resetAllData,
      openEditHighlightModal,
      switchTab,
      toggleEl,
      pullRandomJarNote,
      resetScores,
      updateScore,
      closeModal,
      executeConfirm,
      saveHighlight,
      deleteMemory,
      openLetterModal,
      deleteLetter,
      deleteDiary,
      openJarNoteModal,
      deleteJarNote,
      addListItem,
      removeListItem
    });
