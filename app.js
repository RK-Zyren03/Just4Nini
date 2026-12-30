const STORAGE_KEY = 'cozy_scrapbook_v1';

    function getLocalDateString(date = new Date()) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }




    // Friendly starter data so the site feels alive right away

    const defaultData = {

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




    let state = loadData();




    // Load & Save helpers

    function loadData() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return structuredClone(defaultData);
        const saved = JSON.parse(raw);
        return mergeSavedData(structuredClone(defaultData), saved);
      } catch (e) {
        return structuredClone(defaultData);
      }
    }

    function mergeSavedData(base, saved) {
      if (!saved || typeof saved !== 'object') return base;
      return {
        ...base,
        ...saved,
        highlight: { ...base.highlight, ...(saved.highlight || {}) },
        points: { ...base.points, ...(saved.points || {}) }
      };
    }




    function saveData() {

      try {

        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

      } catch (e) {

        showToast('Could not save to browser storage.');

      }

      updateHomeStats();

    }




    function resetAllData() {

      state = structuredClone(defaultData);

      saveData();

      renderAll();

      showToast('Scrapbook reset to starter samples!');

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

        .replace(/"/g, '&quot;');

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




    // ==========================================

    // 1. HIGHLIGHT OF THE MONTH

    // ==========================================

    function renderHighlight() {

      const h = state.highlight;

      document.getElementById('highlight-month-badge').textContent = h.month;

      document.getElementById('highlight-title').textContent = h.title;

      document.getElementById('highlight-quote').textContent = h.quote;

      document.getElementById('highlight-note').textContent = h.note;




      const wrap = document.getElementById('highlight-image-wrap');

      if (h.image) {

        wrap.innerHTML = `<img src="${escapeHtml(h.image)}" alt="Highlight" class="w-full h-full object-cover rounded-xl" onerror="this.style.display='none'" />`;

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

      if (document.getElementById('eh-archive-old').checked) {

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

            onclick="deleteMemory('${mem.id}')"

            class="absolute top-2 right-2 w-7 h-7 rounded-full bg-cream/90 hover:bg-blush/60 text-xs font-bold text-charcoal/60 flex items-center justify-center"

            title="Remove memory"

          >✕</button>




          <div class="aspect-square w-full rounded-xl bg-gradient-to-br from-cream via-peach/30 to-blush/30 flex items-center justify-center overflow-hidden mb-4">

            ${mem.image

              ? `<img src="${escapeHtml(mem.image)}" alt="${escapeHtml(mem.title)}" class="w-full h-full object-cover" onerror="this.parentElement.innerHTML='<span class=text-5xl>${escapeHtml(mem.emoji || '📸')}</span>'" />`

              : `<span class="text-6xl">${escapeHtml(mem.emoji || '📸')}</span>`

            }

          </div>




          <span class="text-xs font-bold text-charcoal/55 uppercase tracking-wide">${escapeHtml(mem.date)}</span>

          <h3 class="font-bold text-lg text-charcoal mt-0.5">${escapeHtml(mem.title)}</h3>

          <p class="text-sm text-charcoal/75 mt-1 leading-relaxed">${escapeHtml(mem.note)}</p>

        </article>

      `).join('');

    }




    document.getElementById('add-memory-form').addEventListener('submit', e => {

      e.preventDefault();

      state.memories.push({

        id: 'm' + Date.now(),

        title: document.getElementById('mem-title').value.trim(),

        date: document.getElementById('mem-date').value,

        emoji: document.getElementById('mem-emoji').value.trim() || '📸',

        image: document.getElementById('mem-image').value.trim(),

        note: document.getElementById('mem-note').value.trim()

      });

      e.target.reset();

      toggleEl('add-memory-form');

      saveData();

      renderTimeline();

      showToast('Memory pinned to timeline! 📸');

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

            <button onclick="deleteLetter('${letter.id}')" class="text-xs font-bold text-charcoal/45 hover:text-charcoal">Delete letter</button>

            <button onclick="closeModal()" class="bg-blush hover:bg-blush/80 px-5 py-2 rounded-full text-sm font-bold">Close Envelope</button>

          </div>

        </div>

      `);

    }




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

                <button onclick="deleteDiary('${entry.id}')" class="text-xs font-bold text-charcoal/40 hover:text-charcoal px-1" title="Delete">✕</button>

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

            onclick="openJarNoteModal('${n.id}')"

            style="--rot: ${rot}deg; animation-delay: ${delay}s;"

            title="${meta.label} note"

            class="jar-note w-12 h-8 ${meta.bg} rounded-lg shadow-sm border border-white/80 flex items-center justify-center text-sm hover:scale-110 transition"

          >

            ${meta.emoji}

          </button>

        `;

      }).join('');

    }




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

            <button onclick="deleteJarNote('${note.id}')" class="text-xs font-bold text-charcoal/45 hover:text-charcoal">Remove note</button>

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

      document.getElementById('p2-name').value = p.p2Name;

      document.getElementById('p1-score').textContent = p.p1Score;

      document.getElementById('p2-score').textContent = p.p2Score;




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

      saveData();

      renderPoints();

      showToast('Scores reset for the new month!');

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




    document.getElementById('p1-name').addEventListener('change', e => {

      state.points.p1Name = e.target.value.trim() || 'Player 1';

      saveData();

      renderPoints();

    });

    document.getElementById('p2-name').addEventListener('change', e => {

      state.points.p2Name = e.target.value.trim() || 'Player 2';

      saveData();

      renderPoints();

    });




    // Initial Render

    function renderAll() {

      renderHighlight();

      renderTimeline();

      renderLetters();

      renderDiary();

      renderJar();

      renderPoints();

      updateHomeStats();

    }




    document.addEventListener('DOMContentLoaded', () => {

      const today = getLocalDateString();

      document.getElementById('mem-date').value = today;

      document.getElementById('diary-date').value = today;

      renderAll();

      const initialTab = location.hash.slice(1);
      if ([...document.querySelectorAll('.tab-btn')].some(btn => btn.dataset.tab === initialTab)) {
        switchTab(initialTab);
      }

    });
