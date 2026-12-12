// Safe Storage Wrapper to prevent crashes in Incognito / strict privacy settings
window.SafeStorage = {
    _memory: {},
    isSupported: function() {
        try {
            const test = '__test__';
            window.localStorage.setItem(test, test);
            window.localStorage.removeItem(test);
            return true;
        } catch(e) {
            return false;
        }
    }(),
    getItem: function(key) {
        if (this.isSupported) {
            try { return window.localStorage.getItem(key); } catch(e) {}
        }
        return this._memory[key] || null;
    },
    setItem: function(key, value) {
        if (this.isSupported) {
            try { window.localStorage.setItem(key, value); return; } catch(e) {}
        }
        this._memory[key] = String(value);
    },
    removeItem: function(key) {
        if (this.isSupported) {
            try { window.localStorage.removeItem(key); return; } catch(e) {}
        }
        delete this._memory[key];
    }
};

        // --- Global State ---
        const STATE = {
            user: null,
            currentProject: null,
            data: [],
            allSettings: [], // Store ALL {project, name, price, detail, color}
            projectRoomTypes: [], // Store current project's types
            allRoomStatuses: [], // Store ALL room statuses
            projectRoomStatuses: [], // Store current project's room statuses
            lastFetch: 0,
            currentView: 'dashboard',
            currentBuildingFilter: null,
            currentFloor: null,
            roomListViewMode: 'floor_plan',
            layouts: {}, // Floor layout templates per building
            buildingStripes: {}, // Building header color config
            summaryCards: [], // Custom aggregate summary cards
            cardOrder: {}, // Custom card display order per project
            // --- Furniture Management ---
            furnitureItems: [],      // รายการเฟอร์ทั้งหมดของโครงการ
            roomFurniture: {},       // เฟอร์ในห้อง per building: { "A1": { "A1101": { "ทีวี": 1 }, ... } }
            furnitureStock: {        // สต๊อก
                buildings: {},       // { "A1": { "ทีวี": 3, "แอร์": 1 }, ... }
                central: {}          // { "ทีวี": 1, "พัดลม": 2 }
            }
        };
        // Card grouping configs loaded from backend (cardKey -> { enabled, groups: [{name, buildings: []}] })
        STATE.cardGroups = {};

        const GOLF_VIEW_ZONES = {
            'A': ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'],
            'B': ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7'],
            'C&M': ['C1', 'M1', 'C4', 'C5', 'C6', 'C7', 'M2'],
            'P': ['P1', 'P2', 'P3']
        };

        // --- Real-time Updates Listener ---
        window.addEventListener('roomsDataUpdated', (e) => {
            const { project, data } = e.detail;

            // Process the data like loadProject() does
            const processedData = data.map(item => ({
                ...item,
                roomType: item.roomType ? item.roomType.toString().trim() : 'Standard',
                status: item.status ? item.status.toString().trim() : 'ห้องว่าง'
            }));

            // Update local cache
            const cacheKey = `dms_data_${project}`;
            window.SafeStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: processedData }));

            // If it's the currently active project, update STATE and view
            if (STATE.currentProject === project) {
                STATE.data = processedData;
                if (STATE.currentView === 'dashboard') renderDashboard();
                else if (STATE.currentView === 'visual_map') renderVisualMap();
                else if (STATE.currentView === 'room_list' && STATE.currentBuildingFilter) {
                    renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
                }
            }
        });

        // --- Real-time Furniture Updates Listener ---
        window.addEventListener('roomFurnitureUpdated', (e) => {
            const { project, data } = e.detail;
            if (STATE.currentProject === project) {
                STATE.roomFurniture = data;
                if (STATE.currentView === 'furniture_map' && typeof renderFurnitureMap === 'function') {
                    renderFurnitureMap();
                } else if (STATE.currentView === 'furniture_detail' && typeof renderFurnitureRoomDetail === 'function') {
                    renderFurnitureRoomDetail();
                }
            }
        });

        // --- Real-time Furniture Stock Listener ---
        window.addEventListener('furnitureStockUpdated', (e) => {
            const { project, data } = e.detail;
            if (STATE.currentProject === project) {
                STATE.furnitureStock = data;
                if (STATE.currentView === 'furniture_map' && typeof renderFurnitureMap === 'function') {
                    renderFurnitureMap();
                } else if (STATE.currentView === 'furniture_detail' && typeof renderFurnitureRoomDetail === 'function') {
                    renderFurnitureRoomDetail();
                } else if (STATE.currentView === 'furniture_stock' && typeof renderFurnitureStockPanel === 'function') {
                    renderFurnitureStockPanel();
                }
            }
        });

        document.addEventListener('DOMContentLoaded', () => {
            checkSession();
            const tInput = document.getElementById('inp_tenantName');
            const sInput = document.getElementById('inp_status');
            if (tInput) {
                tInput.addEventListener('input', (e) => {
                    if (e.target.value.trim().length > 0) sInput.value = 'ไม่ว่าง';
                    else if (sInput.value === 'ไม่ว่าง') sInput.value = 'ห้องว่าง';
                });
            }
        });

        // --- Core API (Firebase Version) ---
        // แทนที่ google.script.run ด้วย Firestore operations โดยตรง
        async function callApi(action, payload = {}, options = {}) {
            if (!options.silent) showLoading(true);
            try {
                const result = await firebaseApiHandler({ action, payload });
                if (!options.silent) showLoading(false);
                return result;
            } catch (error) {
                if (!options.silent) showLoading(false);
                showToast('Error', error.message, 'error');
                throw error;
            }
        }

        // --- Auth & Init (Firebase Version) ---
        let _isManualLoginInProgress = false;
        let _initializedSessionUid = null;

        async function handleLogin(e) {
            e.preventDefault();
            if (_isManualLoginInProgress) return;
            _isManualLoginInProgress = true;
            showLoading(true, 'กำลังเข้าสู่ระบบ...');
            try {
                const username = document.getElementById('username').value.trim();
                const password = document.getElementById('password').value;
                const res = await handleLoginFirebase(username, password);
                showLoading(false);
                if (res.success) {
                    STATE.user = res.user;
                    window.SafeStorage.setItem('dms_user', JSON.stringify(res.user));
                    window.SafeStorage.setItem('dms_login_time', Date.now().toString());
                    const uid = (auth.currentUser && auth.currentUser.uid) || res.user.id || 'signed_in';
                    _initializedSessionUid = uid;
                    await initApp();
                } else {
                    showToast('Login Failed', res.message, 'error');
                }
            } catch (err) {
                showLoading(false);
                showToast('Login Failed', err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ', 'error');
            } finally {
                _isManualLoginInProgress = false;
            }
        }

        async function handleRegister(e) {
            e.preventDefault();
            showLoading(true, 'กำลังลงทะเบียน...');
            const username = document.getElementById('reg_username').value.trim();
            const password = document.getElementById('reg_password').value;
            const email = document.getElementById('reg_email').value.trim();
            const res = await handleRegisterFirebase(username, password, email);
            showLoading(false);
            if (res.success) {
                showToast('สำเร็จ', res.message, 'success');
                switchAuthMode('login');
                document.getElementById('registerForm').reset();
            } else {
                showToast('ผิดพลาด', res.message, 'error');
            }
        }

        function saveSession(user) { window.SafeStorage.setItem('dms_user', JSON.stringify(user)); }

        async function checkSession() {
            if (window.authPersistenceReady) {
                try { await window.authPersistenceReady; } catch (e) {}
            }

            // 3-day session expiry check (await signOut cleanly, do NOT return early so onAuthStateChanged stays attached)
            const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
            const loginTime = window.SafeStorage.getItem('dms_login_time');
            if (loginTime && (Date.now() - parseInt(loginTime)) > THREE_DAYS_MS) {
                window.SafeStorage.removeItem('dms_user');
                window.SafeStorage.removeItem('dms_login_time');
                _initializedSessionUid = null;
                try { await auth.signOut(); } catch (e) {}
                showToast('Session Expired', 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่', 'error');
            }

            // ใช้ Firebase Auth state listener
            auth.onAuthStateChanged(async (firebaseUser) => {
                // Skip duplicate init while handleLogin() is actively handling sign-in
                if (_isManualLoginInProgress) return;

                if (firebaseUser) {
                    // Already initialized for this authenticated user
                    if (_initializedSessionUid === firebaseUser.uid && STATE.user) return;

                    // User is signed in — ดึงข้อมูลจาก Firestore
                    try {
                        const userData = await getCurrentUserData();
                        if (userData) {
                            STATE.user = userData;
                            window.SafeStorage.setItem('dms_user', JSON.stringify(userData));
                            if (!window.SafeStorage.getItem('dms_login_time')) {
                                window.SafeStorage.setItem('dms_login_time', Date.now().toString());
                            }
                            _initializedSessionUid = firebaseUser.uid;
                            await initApp();
                        } else {
                            // Firebase Auth user exists but no Firestore user profile
                            _initializedSessionUid = null;
                            window.SafeStorage.removeItem('dms_user');
                            const viewMain = document.getElementById('view-main');
                            if (viewMain) viewMain.style.display = 'none';
                            const viewLogin = document.getElementById('view-login');
                            if (viewLogin) viewLogin.style.display = 'flex';
                        }
                    } catch (e) {
                        console.error('checkSession error:', e);
                        _initializedSessionUid = null;
                        const viewLogin = document.getElementById('view-login');
                        if (viewLogin) viewLogin.style.display = 'flex';
                    }
                } else {
                    // Not authenticated in Firebase Auth — clear any stale localStorage user
                    // (Never enter initApp without Firebase Auth, because Firestore rules require authentication)
                    _initializedSessionUid = null;
                    STATE.user = null;
                    window.SafeStorage.removeItem('dms_user');
                    const viewMain = document.getElementById('view-main');
                    if (viewMain) viewMain.style.display = 'none';
                    const viewLogin = document.getElementById('view-login');
                    if (viewLogin) viewLogin.style.display = 'flex';
                }
            });
        }

        function logout() {
            showConfirmModal(
                'ยืนยันการออกจากระบบ',
                'คุณแน่ใจหรือไม่ว่าต้องการออกจากระบบ?',
                async () => {
                    _initializedSessionUid = null;
                    try {
                        if (typeof handleLogoutFirebase === 'function') {
                            await handleLogoutFirebase();
                        } else {
                            await auth.signOut();
                        }
                    } catch (e) {
                        console.warn('Firebase signOut error:', e);
                    }
                    window.SafeStorage.removeItem('dms_user');
                    window.SafeStorage.removeItem('dms_login_time');
                    STATE.user = null;
                    STATE.currentProject = null;
                    STATE.data = [];
                    const viewMain = document.getElementById('view-main');
                    viewMain.style.display = 'none';
                    
                    const viewLogin = document.getElementById('view-login');
                    viewLogin.style.display = 'flex';
                    
                    document.getElementById('loginForm').reset();
                },
                'fa-solid fa-power-off text-orange-500',
                'bg-orange-50'
            );
        }

        function switchAuthMode(mode) {
            document.getElementById('loginForm').classList.add('hidden');
            document.getElementById('registerForm').classList.add('hidden');
            document.getElementById('forgotForm').classList.add('hidden');
            
            if (mode === 'register') {
                document.getElementById('registerForm').classList.remove('hidden');
            } else if (mode === 'forgot') {
                document.getElementById('forgotForm').classList.remove('hidden');
            } else {
                document.getElementById('loginForm').classList.remove('hidden');
            }
        }

        async function handleForgotPassword(e) {
            e.preventDefault();
            const email = document.getElementById('forgot_email').value;
            if (!email) return;

            showLoading(true);
            try {
                await auth.sendPasswordResetEmail(email);
                showLoading(false);
                showToast('สำเร็จ', 'ลิงก์รีเซ็ตรหัสผ่านถูกส่งไปยังอีเมลของคุณแล้ว', 'success');
                switchAuthMode('login');
                document.getElementById('forgotForm').reset();
            } catch (error) {
                showLoading(false);
                let msg = error.message;
                if (error.code === 'auth/user-not-found') {
                    msg = 'ไม่พบผู้ใช้งานที่ใช้อีเมลนี้ในระบบ';
                }
                showToast('ข้อผิดพลาด', msg, 'error');
            }
        }

        async function initApp() {
            const viewLogin = document.getElementById('view-login');
            viewLogin.style.display = 'none';
            
            const viewMain = document.getElementById('view-main');
            viewMain.style.display = 'flex';
            
            const displayUserName = (STATE.user && (STATE.user.name || STATE.user.username)) || 'ผู้ใช้งาน';
            if (STATE.user && !STATE.user.name) STATE.user.name = displayUserName;
            const userDisplayEl = document.getElementById('userDisplay');
            if (userDisplayEl) userDisplayEl.innerText = displayUserName;
            const userDisplayMobileEl = document.getElementById('userDisplayMobile');
            if (userDisplayMobileEl) userDisplayMobileEl.innerText = displayUserName;
            const initialChar = displayUserName.trim().charAt(0).toUpperCase() || 'U';
            const avatarBtnEl = document.getElementById('profileAvatarInitial');
            if (avatarBtnEl) avatarBtnEl.innerText = initialChar;
            const avatarDropEl = document.getElementById('profileDropdownAvatar');
            if (avatarDropEl) avatarDropEl.innerText = initialChar;
            const roleEl = document.getElementById('userRoleDisplay');
            if (roleEl) roleEl.innerText = (STATE.user && STATE.user.role) ? `${STATE.user.role} • Active` : 'Active';

            // Check Admin Menus Access consistently on both Login & Session Restore
            const isAdmin = STATE.user && STATE.user.role === 'Admin';
            const navLogsD = document.getElementById('nav_admin_logs');
            if (navLogsD) navLogsD.classList.toggle('hidden', !isAdmin);
            updateFurnitureMenuVisibility();

            if (typeof initUserPresence === "function" && STATE.user) {
                initUserPresence(STATE.user);
            }
            if (typeof listenToUserConversations === "function" && STATE.user && (STATE.user.name || STATE.user.username)) {
                listenToUserConversations(STATE.user.name || STATE.user.username);
            }

            // Load global room types & room statuses FIRST so new devices always have settings ready
            try {
                await fetchSettings();
            } catch (err) {
                console.warn('[initApp] fetchSettings failed:', err);
            }

            // Auto-select: restore last project or auto-select if only 1 project
            const lastProject = window.SafeStorage.getItem('dms_lastProject');
            if (lastProject && STATE.user && STATE.user.projects && STATE.user.projects.includes(lastProject)) {
                selectProject(lastProject);
            } else if (STATE.user && STATE.user.projects && STATE.user.projects.length === 1) {
                selectProject(STATE.user.projects[0]);
            } else {
                showProjectSelector();
            }
        }

        function _refreshActiveViewAfterSettingsLoad() {
            const v = STATE.currentView;
            if (v === 'dashboard') renderDashboard();
            else if (v === 'visual_map') renderVisualMap();
            else if (v === 'room_list' && STATE.currentBuildingFilter) renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
            else if (v === 'settings_room_types' && typeof renderSettingsRoomTypes === 'function') renderSettingsRoomTypes(null, true);
            else if (v === 'settings_room_statuses' && typeof renderSettingsRoomStatuses === 'function') renderSettingsRoomStatuses(true);
            else if (v === 'settings_card_order' && typeof renderSettingsCardOrder === 'function') renderSettingsCardOrder(null, true);
            else if (v === 'settings_summary_cards' && typeof renderSettingsSummaryCards === 'function') renderSettingsSummaryCards(null, true);
            else if (v === 'settings_card_groups' && typeof renderSettingsCardGroups === 'function') renderSettingsCardGroups(null, null, true);
        }

        function fetchSettings() {
            const p1 = callApi('getSettings', {}, { silent: true }).then(res => {
                if (res && res.success) {
                    STATE.allSettings = res.roomTypes || [];
                    if (STATE.currentProject) {
                        STATE.projectRoomTypes = STATE.allSettings.filter(s => s.project === STATE.currentProject);
                    }
                    _refreshActiveViewAfterSettingsLoad();
                }
            }).catch(err => console.error('[fetchSettings:roomTypes]', err));

            const p2 = callApi('getRoomStatuses', {}, { silent: true }).then(res => {
                if (res && res.success) {
                    STATE.allRoomStatuses = res.statuses || [];
                    if (STATE.currentProject) {
                        STATE.projectRoomStatuses = STATE.allRoomStatuses.filter(s => s.project === STATE.currentProject);
                    }
                    _refreshActiveViewAfterSettingsLoad();
                }
            }).catch(err => console.error('[fetchSettings:roomStatuses]', err));

            return Promise.all([p1, p2]);
        }

        function ensureDefaultRoomStatuses(project) {
            // Safe no-op: Do not auto-inject default statuses into existing project configurations.
            // Custom statuses saved by the user are authoritative.
        }

        function fetchLayouts(project) {
            console.log('[fetchLayouts] Calling getLayouts for project:', project || STATE.currentProject);
            return callApi('getLayouts', { project: project || STATE.currentProject }, { silent: true }).then(res => {
                console.log('[fetchLayouts] API response:', res ? JSON.stringify(res).substring(0, 500) : 'NULL');
                if (!res) {
                    console.error('[fetchLayouts] Response is null — backend may have crashed or returned undefined');
                    return;
                }
                if (res.success) {
                    STATE.layouts = {};
                    (res.layouts || []).forEach(l => {
                        console.log('[fetchLayouts] Processing building:', l.building, 'layout keys:', l.layout ? Object.keys(l.layout) : 'null');
                        // Backward compatibility: old format had topRow/bottomRow at building level
                        // New format has floor keys: { "2": { topRow, bottomRow, ... }, "3": ... }
                        if (l.layout && l.layout.topRow) {
                            console.log('[fetchLayouts] SKIPPING old format for building:', l.building);
                            return;
                        }
                        STATE.layouts[l.building] = l.layout;
                        console.log('[fetchLayouts] Stored layout for', l.building);
                    });
                    console.log('[fetchLayouts] Final STATE.layouts keys:', Object.keys(STATE.layouts));
                } else {
                    console.log('[fetchLayouts] API returned success=false:', res.message);
                }
            }).catch(err => {
                console.error('[fetchLayouts] Error:', err);
            });
        }

        function fetchSummaryCards(project) {
            return callApi('getSummaryCards', { project: project || STATE.currentProject }, { silent: true }).then(res => {
                if (res && res.success) {
                    STATE.summaryCards = res.summaryCards || [];
                    if (STATE.currentView === 'dashboard') renderDashboard();
                }
            }).catch(err => {
                console.error('[fetchSummaryCards] Error:', err);
            });
        }

        function fetchCardOrder(project) {
            return callApi('getCardOrder', { project: project || STATE.currentProject }, { silent: true }).then(res => {
                if (res && res.success) {
                    const p = project || STATE.currentProject;
                    if (!STATE.cardOrder) STATE.cardOrder = {};
                    if (!STATE.hiddenCards) STATE.hiddenCards = {};
                    STATE.cardOrder[p] = res.order || [];
                    STATE.hiddenCards[p] = res.hiddenCards || [];
                    if (STATE.currentView === 'dashboard') renderDashboard();
                }
            }).catch(err => {
                console.error('[fetchCardOrder] Error:', err);
            });
        }

        // --- Navigation & Data ---
        function showProjectSelector() {
            STATE.currentView = 'selector';
            const container = document.getElementById('mainContent');
            let html = `
                <div class="max-w-4xl mx-auto pt-5 md:pt-10 px-3.5 md:px-4 pb-24 fade-in-up">
                    <div class="text-center mb-6 md:mb-10">
                        <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 mb-2.5 shadow-xs">
                            <i class="fa-solid fa-building-circle-check text-xl"></i>
                        </div>
                        <h2 class="text-xl md:text-3xl font-extrabold text-gray-800">เลือกโครงการที่ต้องการจัดการ</h2>
                        <p class="text-xs md:text-sm text-gray-500 mt-1">แตะที่ชื่อโครงการเพื่อเข้าสู่หน้าผังห้องพัก</p>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
            `;
            STATE.user.projects.forEach(p => {
                const isCurrent = STATE.currentProject === p;
                html += `
                    <div onclick="selectProject('${p}')" class="bg-white rounded-2xl shadow-sm hover:shadow-xl transition cursor-pointer p-4 md:p-6 border-2 ${isCurrent ? 'border-emerald-500 ring-2 ring-emerald-500/15 bg-emerald-50/20' : 'border-gray-100 hover:border-emerald-300'} flex items-center md:block gap-4">
                        <div class="w-12 h-12 md:w-14 md:h-14 rounded-2xl ${isCurrent ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-600'} flex items-center justify-center shrink-0 md:mb-4 shadow-xs">
                            <i class="fa-solid fa-city text-xl md:text-2xl"></i>
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2">
                                <h3 class="text-base md:text-xl font-extrabold text-gray-800 truncate">${p}</h3>
                                ${isCurrent ? '<span class="bg-emerald-100 text-emerald-700 text-[11px] px-2 py-0.5 rounded-full font-bold shrink-0">กำลังเปิด</span>' : ''}
                            </div>
                            <p class="text-gray-500 text-xs md:text-sm mt-0.5 md:mt-1">จัดการข้อมูลห้องพักและเฟอร์นิเจอร์</p>
                        </div>
                        <i class="fa-solid fa-chevron-right text-gray-300 md:hidden"></i>
                    </div>`;
            });
            html += `</div></div>`;
            container.innerHTML = html;
            document.getElementById('navProjectName').innerText = STATE.currentProject || "เลือกโครงการ";
            document.querySelector('aside').classList.add('hidden');
        }

        function selectProject(p) {
            STATE.currentProject = p;
            // Reset furniture list on project switch until loaded, hiding menu if project has no furniture
            STATE.furnitureItems = [];
            updateFurnitureMenuVisibility();
            // Filter Settings for this Project
            STATE.projectRoomTypes = (STATE.allSettings || []).filter(s => s.project === p);
            STATE.projectRoomStatuses = (STATE.allRoomStatuses || []).filter(s => s.project === p);

            document.getElementById('navProjectName').innerText = p;
            document.querySelector('aside').classList.remove('hidden');
            renderDashboard();
            // Save last selected project for auto-restore
            window.SafeStorage.setItem('dms_lastProject', p);

            // Ensure global settings are fetched if not yet loaded
            if (!STATE.allSettings || STATE.allSettings.length === 0 || !STATE.allRoomStatuses || STATE.allRoomStatuses.length === 0) {
                fetchSettings();
            }

            if (typeof fixOwnershipTypoInFirestore === 'function') {
                fixOwnershipTypoInFirestore(p).then(changed => {
                    if (changed) {
                        fetchSettings();
                        fetchSummaryCards(p);
                        fetchCardOrder(p);
                    }
                });
            }

            // Load project settings & room data in parallel so nothing blocks behind layouts
            fetchLayouts(p).catch(err => { console.error('[selectProject] fetchLayouts failed:', err); });
            fetchBuildingStripes(p);
            fetchCardGroups(p);
            fetchSummaryCards(p);
            fetchCardOrder(p);
            fetchFurnitureData(p);
            fetchProjectData(p);
        }

        function fetchProjectData(project, forceRefresh = false, silent = false) {
            const cacheKey = `dms_data_${project}`;
            const cached = window.SafeStorage.getItem(cacheKey);

            const refreshView = () => {
                if (STATE.currentView === 'dashboard') renderDashboard();
                else if (STATE.currentView === 'visual_map') renderVisualMap();
                else if (STATE.currentView === 'room_list' && STATE.currentBuildingFilter) {
                    renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
                }
                else if (STATE.currentView === 'available_view') { /* Do nothing */ }
                else if (STATE.currentView === 'daily_summary') { /* Do nothing */ }
                else renderDashboard();
            };

            // 1. If cache exists, use it immediately for fast rendering (even if we fetch again later)
            if (!forceRefresh && cached) {
                try {
                    const parsed = JSON.parse(cached);
                    STATE.data = parsed.data;
                    refreshView();
                    // We DO NOT return here, we proceed to callApi to ensure onSnapshot is hooked up
                } catch (e) { /* ignore */ }
            }

            // 2. Always call API to establish real-time listener
            callApi('getProjectData', { project }, { silent: silent }).then(res => {
                if (res.success) {
                    STATE.data = res.data.map(item => ({
                        ...item,
                        roomType: item.roomType ? item.roomType.toString().trim().replace(/โอนกรมสิทธิ์/g, 'โอนกรรมสิทธิ์') : 'Standard',
                        status: item.status ? item.status.toString().trim().replace(/โอนกรมสิทธิ์/g, 'โอนกรรมสิทธิ์') : 'ห้องว่าง'
                    }));

                    window.SafeStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: STATE.data }));

                    // Also reload layouts on force refresh so they stay in sync
                    if (forceRefresh) {
                        fetchLayouts(project).then(() => {
                            refreshView();
                            if (!silent) showToast('Success', 'อัปเดตข้อมูลแล้ว', 'success');
                        });
                    } else {
                        refreshView();
                    }
                }
            });
        }

        // --- Furniture Menu Visibility (Show only if project has configured furniture items) ---
        window.updateFurnitureMenuVisibility = function() {
            const hasFurniture = Array.isArray(STATE.furnitureItems) && STATE.furnitureItems.length > 0;
            const navDesk = document.getElementById('nav_furniture_desktop');
            const navMob = document.getElementById('nav_furniture_mobile');
            if (navDesk) navDesk.classList.toggle('hidden', !hasFurniture);
            if (navMob) {
                navMob.classList.toggle('hidden', !hasFurniture);
                navMob.classList.toggle('flex', hasFurniture);
            }
        };

        // --- Furniture Data Fetching ---
        async function fetchFurnitureData(project) {
            const p1 = callApi('getFurnitureItems', { project }, { silent: true }).then(res => {
                if (res && res.success) {
                    if (STATE.currentProject === project) {
                        STATE.furnitureItems = res.data || [];
                        updateFurnitureMenuVisibility();
                    }
                }
            }).catch(err => console.error('[fetchFurnitureItems] Error:', err));

            const p2 = callApi('getRoomFurniture', { project }, { silent: true }).then(res => {
                if (res && res.success) {
                    STATE.roomFurniture = res.data || {};
                }
            }).catch(err => console.error('[fetchRoomFurniture] Error:', err));

            const p3 = callApi('getFurnitureStock', { project }, { silent: true }).then(res => {
                if (res && res.success) {
                    STATE.furnitureStock = res.data || { buildings: {}, central: {} };
                }
            }).catch(err => console.error('[fetchFurnitureStock] Error:', err));
            
            await Promise.all([p1, p2, p3]);
        }

        // --- Notification System ---
        function toggleNotificationPanel() {
            const panel = document.getElementById('notifPanel');
            panel.classList.toggle('hidden');
            if (!panel.classList.contains('hidden')) {
                renderNotificationList();
                // Mark all as read
                const log = JSON.parse(window.SafeStorage.getItem('dms_notification_log') || '[]');
                log.forEach(n => n.read = true);
                window.SafeStorage.setItem('dms_notification_log', JSON.stringify(log));
                updateNotifBadge();
            }
        }

        // Close notification panel when clicking outside
        document.addEventListener('click', (e) => {
            const wrapper = document.getElementById('notifBellWrapper');
            const panel = document.getElementById('notifPanel');
            if (wrapper && panel && !wrapper.contains(e.target)) {
                panel.classList.add('hidden');
            }
        });

        function checkExpiredBookingNotifications() {
            const expiredRooms = getCountableRooms(STATE.data).filter(r => isBookingExpired(r));
            if (expiredRooms.length === 0) return;

            // Get previously notified room keys
            const storageKey = `dms_notified_expired_${STATE.currentProject}`;
            const notifiedSet = new Set(JSON.parse(window.SafeStorage.getItem(storageKey) || '[]'));

            // Find NEW expired rooms not previously notified
            const newExpired = expiredRooms.filter(r => !notifiedSet.has(r.roomNo));

            if (newExpired.length > 0) {
                // Add to notified set
                newExpired.forEach(r => notifiedSet.add(r.roomNo));
                window.SafeStorage.setItem(storageKey, JSON.stringify([...notifiedSet]));

                // Add to notification log
                const logKey = 'dms_notification_log';
                const log = JSON.parse(window.SafeStorage.getItem(logKey) || '[]');
                const now = new Date().toISOString();

                newExpired.forEach(r => {
                    const dateForBooking = r.bookingDate || r.moveInDate;
                    const bookDate = dateForBooking ? formatDateThai(dateForBooking) : '-';
                    const diffDays = dateForBooking ? Math.floor((new Date() - new Date(dateForBooking)) / (1000 * 60 * 60 * 24)) : 0;
                    const displayLabel = getRoomDisplayLabel(r);
                    log.unshift({
                        id: `${r.roomNo}_${Date.now()}`,
                        roomNo: r.roomNo,
                        message: `ห้อง ${displayLabel} หลุดจอง (จองมา ${diffDays} วัน, วันที่จอง: ${bookDate})`,
                        timestamp: now,
                        read: false,
                        project: STATE.currentProject
                    });
                });

                // Keep max 100 log entries
                if (log.length > 100) log.length = 100;
                window.SafeStorage.setItem(logKey, JSON.stringify(log));

                // Show toast for new expired rooms
                const roomList = newExpired.map(r => getRoomDisplayLabel(r)).join(', ');
                setTimeout(() => {
                    showToast('🔔 หลุดจองใหม่!', `ห้อง ${roomList} หลุดจอง (เกินกำหนด)`, 'error');
                }, 500);
            }

            updateNotifBadge();
        }

        function updateNotifBadge() {
            const log = JSON.parse(window.SafeStorage.getItem('dms_notification_log') || '[]');
            const unreadCount = log.filter(n => !n.read).length;
            const badge = document.getElementById('notifBadge');
            if (unreadCount > 0) {
                badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
                badge.classList.remove('hidden');
            } else {
                badge.classList.add('hidden');
            }
        }

        function renderNotificationList() {
            const log = JSON.parse(window.SafeStorage.getItem('dms_notification_log') || '[]');
            const container = document.getElementById('notifList');

            if (log.length === 0) {
                container.innerHTML = `
                    <div class="p-6 text-center text-gray-500 text-sm">
                        <i class="fa-regular fa-bell-slash text-3xl mb-2 opacity-30"></i>
                        <p>ไม่มีการแจ้งเตือน</p>
                    </div>`;
                return;
            }

            container.innerHTML = log.map(n => {
                const timeStr = formatThaiShortDateTime(n.timestamp);
                return `
                    <div class="px-4 py-3 ${n.read ? 'bg-white' : 'bg-orange-50'} hover:bg-gray-50 transition cursor-pointer" onclick="const idx='${STATE.data.find(r=>r.roomNo===n.roomNo)?.rowIndex}'; if(idx && idx!=='undefined') openModal(idx); else showToast('Error', 'ไม่พบข้อมูลห้องนี้ (อาจถูกลบไปแล้ว)', 'error');">
                        <div class="flex items-start gap-3">
                            <div class="bg-orange-100 text-orange-600 p-1.5 rounded-lg flex-shrink-0 mt-0.5">
                                <i class="fa-solid fa-clock text-sm"></i>
                            </div>
                            <div class="flex-1 min-w-0">
                                <p class="text-sm font-bold text-gray-800">${n.roomNo} <span class="text-orange-500 font-normal text-xs">หลุดจอง</span></p>
                                <p class="text-[11px] text-gray-500 mt-0.5 truncate">${n.message}</p>
                                <p class="text-[11px] text-gray-500 mt-1"><i class="fa-regular fa-clock mr-1"></i>${timeStr}</p>
                            </div>
                            ${!n.read ? '<div class="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0 mt-2"></div>' : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }

        function clearNotificationLog() {
            window.SafeStorage.removeItem('dms_notification_log');
            window.SafeStorage.removeItem(`dms_notified_expired_${STATE.currentProject}`);
            renderNotificationList();
            updateNotifBadge();
            showToast('Success', 'ล้างการแจ้งเตือนทั้งหมดแล้ว', 'success');
        }


        function updateActiveNav(i) {
            const indexToView = {
                0: 'dashboard',
                1: 'map',
                2: 'furniture',
                3: 'golf_booking',
                4: 'messaging',
                5: 'settings',
                6: 'logs',
                7: 'store'
            };
            const targetView = (typeof i === 'string') ? i : (i === -1 ? '__none__' : indexToView[i] || '');

            document.querySelectorAll('.nav-item').forEach((l, idx) => {
                const viewAttr = l.getAttribute('data-view');
                const isMatch = targetView 
                    ? (targetView === '__none__' ? false : (viewAttr === targetView || l.id === ('nav_' + targetView) || l.id === ('nav_' + targetView + '_desktop')))
                    : (idx === i);
                l.classList.toggle('active-nav', !!isMatch);
            });
            document.querySelectorAll('.nav-item-mobile').forEach((l, idx) => {
                const viewAttr = l.getAttribute('data-view');
                const isMatch = targetView 
                    ? (targetView === '__none__' ? false : (viewAttr === targetView || l.id === ('nav_' + targetView + '_mobile')))
                    : (idx === i);
                l.classList.toggle('active-mobile', !!isMatch);
            });
        }
        function openReportModal() {
            // Reset Date Filters
            const dateMode = document.getElementById('rpt_date_mode');
            if (dateMode) {
                dateMode.value = 'all';
                toggleReportDateInputs();
            }
            const startDate = document.getElementById('rpt_start_date');
            if (startDate) startDate.value = '';
            const endDate = document.getElementById('rpt_end_date');
            if (endDate) endDate.value = '';

            const container = document.getElementById('rpt_type_container');
            if (container) {
                container.innerHTML = '';
                // Generate checkboxes based on Project Settings
                STATE.projectRoomTypes.forEach(t => {
                    const colorClass = `text-${t.color}-500`;
                    const borderClass = `hover:bg-${t.color}-50`;

                    const html = `
                        <label class="flex items-center space-x-2 border p-2 rounded-lg ${borderClass} cursor-pointer transition text-sm">
                            <input type="checkbox" name="rpt_type" value="${t.name}" checked class="rounded ${colorClass}">
                                <span class="font-medium text-gray-700">${t.name}</span>
                            </label>
                    `;
                    container.insertAdjacentHTML('beforeend', html);
                });
            }

            // Populate Building Filter
            const buildingSelect = document.getElementById('rpt_building');
            buildingSelect.innerHTML = '<option value="All">ทุกตึก</option>';
            const buildings = [...new Set(STATE.data.map(r => parseRoomInfo(r.roomNo).building))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
            buildings.forEach(b => {
                const opt = document.createElement('option');
                opt.value = b;
                opt.innerText = typeof formatBuildingOptionLabel === 'function' ? formatBuildingOptionLabel(b) : `ตึก ${b}`;
                buildingSelect.appendChild(opt);
            });

            // Pre-select current building filter if active
            if (STATE.currentBuildingFilter && buildings.includes(STATE.currentBuildingFilter)) {
                buildingSelect.value = STATE.currentBuildingFilter;
            }

            // Populate Floor based on selected building
            onReportBuildingChange();

            document.getElementById('reportModal').classList.remove('hidden');
        }

        function onReportBuildingChange() {
            const buildingSelect = document.getElementById('rpt_building');
            const floorSelect = document.getElementById('rpt_floor');
            const selectedBuilding = buildingSelect.value;

            floorSelect.innerHTML = '<option value="All">ทุกชั้น</option>';

            let sourceData = STATE.data;
            if (selectedBuilding !== 'All') {
                sourceData = sourceData.filter(r => parseRoomInfo(r.roomNo).building === selectedBuilding);
            }

            const floors = new Set();
            sourceData.forEach(r => floors.add(parseRoomInfo(r.roomNo).floor));
            const sortedFloors = Array.from(floors).sort((a, b) => a - b);

            sortedFloors.forEach(f => {
                const opt = document.createElement('option');
                opt.value = f; opt.innerText = `ชั้น ${f}`;
                floorSelect.appendChild(opt);
            });
        }
        function closeReportModal() { document.getElementById('reportModal').classList.add('hidden'); }
        function toggleAllCheckboxes(name) { const checkboxes = document.querySelectorAll(`input[name = "${name}"]`); const allChecked = Array.from(checkboxes).every(c => c.checked); checkboxes.forEach(c => c.checked = !allChecked); }

        function toggleReportDateInputs() {
            const mode = document.getElementById('rpt_date_mode').value;
            const rangeFields = document.getElementById('rpt_date_range_fields');
            const monthField = document.getElementById('rpt_date_month_field');

            if (mode === 'range') {
                rangeFields.classList.remove('hidden');
                monthField.classList.add('hidden');
            } else if (mode === 'month') {
                rangeFields.classList.add('hidden');
                monthField.classList.remove('hidden');
                populateReportMonths();
            } else {
                rangeFields.classList.add('hidden');
                monthField.classList.add('hidden');
            }
        }

        function populateReportMonths() {
            const select = document.getElementById('rpt_month_select');
            if (!select) return;

            const monthSet = new Set();
            STATE.data.forEach(r => {
                // Include both moveInDate and bookingDate for month options
                [r.moveInDate, r.bookingDate].forEach(dateVal => {
                    if (dateVal) {
                        const d = new Date(dateVal);
                        if (!isNaN(d.getTime())) {
                            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                            monthSet.add(key);
                        }
                    }
                });
            });

            const sortedMonths = [...monthSet].sort().reverse(); // Newest first
            const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

            if (sortedMonths.length === 0) {
                select.innerHTML = '<option value="">ไม่มีข้อมูลวันที่ในระบบ</option>';
                return;
            }

            select.innerHTML = sortedMonths.map(m => {
                const [y, mo] = m.split('-');
                const thaiYear = parseInt(y) + 543;
                const label = thaiMonths[parseInt(mo) - 1] + ' ' + thaiYear;
                return `<option value="${m}">${label}</option>`;
            }).join('');
        }

        // --- User Management Frontend ---
        function renderSettingsUsers() {
            STATE.currentView = 'settings_users';
            showLoading(true);

            callApi('getUsers', { user: STATE.user }).then(res => {
                showLoading(false);
                if (!res.success) { showToast('Error', res.message, 'error'); return; }

                const users = res.users;

                let html = `
                <div class="max-w-6xl mx-auto p-6 fade-in-up">
                    <button onclick="renderSettings()" class="mb-4 text-gray-500 hover:text-blue-600 flex items-center text-sm font-bold"><i class="fa-solid fa-arrow-left mr-2"></i> กลับไปหน้าตั้งค่ารวม</button>
                    
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-2xl font-bold text-gray-800 flex items-center"><i class="fa-solid fa-users-gear mr-2 text-blue-600"></i> จัดการผู้ใช้ (User Management)</h2>
                        <button onclick="openUserModal()" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-md flex items-center text-sm"><i class="fa-solid fa-plus mr-2"></i> เพิ่มผู้ใช้ใหม่</button>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        ${users.map(u => `
                            <div class="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-gray-100 p-6 flex flex-col hover:shadow-lg transition-all duration-300 relative group overflow-hidden">
                                <!-- Top bar: Role & Status -->
                                <div class="flex justify-between items-start mb-4">
                                    <span class="${u.role === 'Admin' ? 'bg-purple-50 text-purple-600 border-purple-200' : 'bg-blue-50 text-blue-600 border-blue-200'} border text-xs px-2.5 py-1 rounded-lg font-semibold tracking-wide flex items-center">
                                        <i class="fa-solid ${u.role === 'Admin' ? 'fa-user-shield' : 'fa-user'} mr-1.5"></i> ${u.role}
                                    </span>
                                    <span class="${u.status === 'Active' ? 'bg-green-50 text-green-600 border-green-200' : 'bg-red-50 text-red-600 border-red-200'} border text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold">
                                        ${u.status}
                                    </span>
                                </div>
                                
                                <!-- User Info -->
                                <div class="flex items-center gap-4 mb-5">
                                    <div class="w-12 h-12 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-500 font-bold text-xl flex-shrink-0 border border-gray-200">
                                        ${u.username.charAt(0).toUpperCase()}
                                    </div>
                                    <div class="min-w-0">
                                        <h3 class="text-lg font-bold text-gray-900 truncate">${u.username}</h3>
                                        <p class="text-sm text-gray-500 truncate"><i class="fa-regular fa-envelope mr-1.5 opacity-70"></i>${u.email}</p>
                                    </div>
                                </div>

                                <!-- Access info -->
                                <div class="mt-auto bg-gray-50 rounded-xl p-3 mb-4">
                                    <p class="text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">การเข้าถึง</p>
                                    <p class="text-sm text-gray-700 font-medium line-clamp-2" title="${u.role === 'Admin' ? 'All' : u.access}">
                                        ${u.role === 'Admin' ? '<span class="text-gray-500 italic"><i class="fa-solid fa-infinity text-xs mr-1"></i> เข้าถึงได้ทั้งหมด</span>' : (u.access || '-')}
                                    </p>
                                </div>

                                <!-- Actions -->
                                <div class="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                                    <button onclick='openChatWithUser("${u.username}", "${u.role}")' class="flex items-center justify-center px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-semibold hover:bg-blue-100 transition-colors" title="ส่งข้อความหาผู้ใช้นี้"><i class="fa-solid fa-comment-dots mr-1.5"></i> ข้อความ</button>
                                    <button onclick='openUserModal(${JSON.stringify(u)})' class="flex items-center justify-center px-4 py-2 bg-gray-50 text-gray-700 rounded-lg text-sm font-semibold hover:bg-blue-50 hover:text-blue-600 transition-colors">
                                        <i class="fa-solid fa-pen-to-square mr-2"></i> แก้ไข
                                    </button>
                                    <button onclick='deleteUser("${u.id}", "${u.username}")' class="flex items-center justify-center px-3 py-2 bg-gray-50 text-gray-500 rounded-lg text-sm hover:bg-red-50 hover:text-red-600 transition-colors" title="ลบผู้ใช้">
                                        <i class="fa-solid fa-trash-can"></i>
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                        `;

                document.getElementById('mainContent').innerHTML = html;
            });
        }

        function openUserModal(user = null) {
            let title = user ? "แก้ไขผู้ใช้" : "เพิ่มผู้ใช้ใหม่";
            let btnText = user ? "บันทึกการแก้ไข" : "สร้างบัญชี";

            // Use global PROJECTS list (includes City Condo!)
            const allProjects = (typeof PROJECTS !== 'undefined' && Array.isArray(PROJECTS) && PROJECTS.length > 0)
                ? PROJECTS
                : ["กอล์ฟวิว", "กอล์ฟซิตี้", "กอล์ฟแมนชั่น", "เมเปิลซิตี้", "เมเปิลแมนชั่น", "City Condo"];

            const userAccessList = user && user.access
                ? (Array.isArray(user.access) ? user.access : String(user.access).split(',').map(s => s.trim()).filter(Boolean))
                : [];

            let accessHtml = allProjects.map(p => {
                let checked = userAccessList.includes(p) ? 'checked' : '';
                return `<label class="flex items-center space-x-2 text-sm cursor-pointer"><input type="checkbox" name="user_access" value="${p}" ${checked} class="rounded text-emerald-600 focus:ring-emerald-500"><span>${p}</span></label>`;
            }).join('');

            const existingEmail = user && user.email ? String(user.email).trim() : '';

            let html = `
                <div id="userModal" role="dialog" aria-modal="true" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50 animate-fade-in">
                            <div class="relative bg-white rounded-xl shadow-2xl p-6 sm:p-8 max-w-md w-full mx-4">
                                <div class="flex justify-between items-center mb-6">
                                    <h3 class="text-xl font-bold text-gray-800">${title}</h3>
                                    <button type="button" onclick="closeUserModal()" aria-label="ปิดหน้าต่าง" class="modal-close-btn w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition"><i class="fa-solid fa-xmark text-xl"></i></button>
                                </div>
                                <div class="space-y-4">
                                    <input type="hidden" id="u_id" value="${user ? user.id : ''}">
                                        <div>
                                            <label for="u_username" class="block text-sm font-medium text-gray-700 mb-1">ชื่อผู้ใช้ (Login) <span class="text-red-500">*</span></label>
                                            <input type="text" id="u_username" value="${user ? escapeHtml(user.username) : ''}" autocapitalize="none" autocorrect="off" spellcheck="false" class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none ${user ? 'bg-gray-100 text-gray-600' : ''}" ${user ? 'readonly' : ''}>
                                        </div>
                                        ${!user ? `
                                        <div>
                                            <label for="u_password" class="block text-sm font-medium text-gray-700 mb-1">รหัสผ่าน <span class="text-red-500">*</span> <span class="text-xs text-gray-500 font-normal">(อย่างน้อย 6 ตัวอักษร)</span></label>
                                            <input type="password" id="u_password" class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="อย่างน้อย 6 ตัวอักษร">
                                        </div>
                                        ` : `
                                        <input type="hidden" id="u_password" value="">
                                        ${existingEmail ? `
                                        <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center justify-between gap-2">
                                            <div class="text-xs text-blue-800">
                                                <div class="font-bold">รีเซ็ตรหัสผ่าน</div>
                                                <div class="text-[11px] opacity-85">ส่งลิงก์ตั้งรหัสผ่านใหม่ไปยังอีเมลผู้ใช้นี้</div>
                                            </div>
                                            <button type="button" onclick="sendAdminPasswordReset('${escapeHtml(existingEmail)}')" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition shrink-0">
                                                <i class="fa-solid fa-paper-plane mr-1"></i> ส่งลิงก์
                                            </button>
                                        </div>
                                        ` : ''}
                                        `}
                                        <div>
                                            <label for="u_email" class="block text-sm font-medium text-gray-700 mb-1">อีเมล ${!user ? '<span class="text-red-500">*</span> <span class="text-xs text-gray-500 font-normal">(จำเป็นสำหรับล็อกอิน)</span>' : ''}</label>
                                            <input type="email" id="u_email" value="${escapeHtml(existingEmail)}" class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none ${existingEmail ? 'bg-gray-100 text-gray-600' : ''}" ${existingEmail ? 'readonly' : ''} placeholder="name@example.com">
                                            ${existingEmail ? '<p class="text-[11px] text-gray-500 mt-1">* อีเมลถูกผูกกับระบบล็อกอินแล้ว (ล็อกไว้เพื่อป้องกันล็อกอินไม่ได้)</p>' : ''}
                                        </div>

                                        <div class="grid grid-cols-2 gap-4">
                                            <div>
                                                <label for="u_role" class="block text-sm font-medium text-gray-700 mb-1">สิทธิ์ (Role)</label>
                                                <select id="u_role" class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" onchange="toggleAccessSection()">
                                                    <option value="Project User" ${user && user.role === 'Project User' ? 'selected' : ''}>Project User</option>
                                                    <option value="Admin" ${user && user.role === 'Admin' ? 'selected' : ''}>Admin</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label for="u_status" class="block text-sm font-medium text-gray-700 mb-1">สถานะ</label>
                                                <select id="u_status" class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                                                    <option value="Active" ${user && user.status === 'Active' ? 'selected' : ''}>ใช้งานปกติ</option>
                                                    <option value="Inactive" ${user && user.status === 'Inactive' ? 'selected' : ''}>ระงับใช้งาน</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div id="u_access_section" class="${user && user.role === 'Admin' ? 'hidden' : ''}">
                                            <label class="block text-sm font-medium text-gray-700 mb-2">สิทธิ์เข้าถึงโครงการ</label>
                                            <div class="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                                ${accessHtml}
                                            </div>
                                        </div>

                                        <button type="button" onclick="saveUser()" class="w-full bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 transition font-bold shadow-lg mt-2 min-h-[44px]">${btnText}</button>
                                </div>
                            </div>
                </div>
                        `;

            // Remove existing modal if any
            const existing = document.getElementById('userModal');
            if (existing) existing.remove();

            document.body.insertAdjacentHTML('beforeend', html);
        }

        async function sendAdminPasswordReset(email) {
            if (!email) return showToast('Error', 'ผู้ใช้นี้ยังไม่มีอีเมลในระบบ', 'error');
            showLoading(true, 'กำลังส่งลิงก์รีเซ็ตรหัสผ่าน...');
            try {
                await auth.sendPasswordResetEmail(email);
                showLoading(false);
                showToast('สำเร็จ', `ส่งลิงก์รีเซ็ตรหัสผ่านไปที่ ${email} แล้ว`, 'success');
            } catch (err) {
                showLoading(false);
                showToast('ผิดพลาด', err.message || 'ไม่สามารถส่งลิงก์ได้', 'error');
            }
        }

        function closeUserModal() {
            const el = document.getElementById('userModal');
            if (el) el.remove();
        }

        function toggleAccessSection() {
            const role = document.getElementById('u_role').value;
            const sec = document.getElementById('u_access_section');
            if (role === 'Admin') sec.classList.add('hidden'); else sec.classList.remove('hidden');
        }

        function saveUser() {
            const id = document.getElementById('u_id').value;
            const username = document.getElementById('u_username').value.trim();
            const password = document.getElementById('u_password').value;
            const email = document.getElementById('u_email').value.trim();
            const role = document.getElementById('u_role').value;
            const status = document.getElementById('u_status').value;

            if (!username) { showToast('Warning', 'กรุณาระบุชื่อผู้ใช้', 'error'); return; }
            if (!id) {
                if (!email || !email.includes('@')) { showToast('Warning', 'กรุณาระบุอีเมลที่ถูกต้อง', 'error'); return; }
                if (!password || password.length < 6) { showToast('Warning', 'กรุณากำหนดรหัสผ่านอย่างน้อย 6 ตัวอักษร', 'error'); return; }
            }

            const access = Array.from(document.querySelectorAll('input[name="user_access"]:checked')).map(c => c.value).join(', ');

            const userData = { id, username, password, email, role, status, access };
            const action = id ? 'edit' : 'add';

            showLoading(true, id ? 'กำลังบันทึกการแก้ไข...' : 'กำลังสร้างบัญชีผู้ใช้...');
            callApi('manageUser', { user: STATE.user, action, userData }).then(res => {
                showLoading(false);
                if (res.success) {
                    showToast('Success', res.message, 'success');
                    closeUserModal();
                    renderSettingsUsers();
                } else {
                    showToast('Error', res.message, 'error');
                }
            });
        }

        function deleteUser(id, username) {
            if (!confirm(`ยืนยันการลบผู้ใช้ "${username}" ?`)) return;

            showLoading(true);
            callApi('manageUser', { user: STATE.user, action: 'delete', userData: { id } }).then(res => {
                showLoading(false);
                if (res.success) {
                    showToast('Success', res.message, 'success');
                    renderSettingsUsers();
                } else {
                    showToast('Error', res.message, 'error');
                }
            });
        }
        // ==========================================
        // AUDIT LOGS & FULL BACKUP
        // ==========================================
        function getStatusColor(status) {
            if (!status) return '#9ca3af'; // gray-400
            
            // Check dynamic statuses first
            if (STATE.projectRoomStatuses) {
                const custom = STATE.projectRoomStatuses.find(s => s.name === status);
                if (custom) {
                    if (custom.colorType === 'hex') {
                        return custom.color;
                    } else {
                        // Predefined color mapping to hex
                        const tailwindHex = {
                            'red': '#ef4444',
                            'emerald': '#10b981',
                            'yellow': '#eab308',
                            'cyan': '#06b6d4',
                            'purple': '#a855f7',
                            'gray': '#6b7280',
                            'blue': '#3b82f6'
                        };
                        return tailwindHex[custom.color] || '#6b7280';
                    }
                }
            }

            // Fallback to legacy hardcoded logic
            if (status.includes('ไม่ว่าง') || status.includes('มีลูกค้า')) return '#ef4444'; // red-500
            if (status.includes('ห้องว่าง') || status.includes('ว่าง')) return '#10b981'; // emerald-500
            if (status.includes('จอง')) return '#eab308'; // yellow-500
            if (status.includes('คืนประกัน')) return '#06b6d4'; // cyan-500
            if (status.includes('ตัดหนี')) return '#a855f7'; // purple-500
            if (status.includes('ซ่อม') || status.includes('ปรับปรุง')) return '#6b7280'; // gray-500
            if (status.includes('Add') || status.includes('Edit') || status.includes('Delete')) return '#3b82f6'; // blue-500
            return '#6b7280'; // default gray
        }

        function getStatusConfig(status) {
            let config = { colorType: 'predefined', color: 'gray', name: status || 'ว่าง' };
            if (!status) {
                config.color = 'emerald';
                return config;
            }
            
            // Check dynamic statuses first
            if (STATE.projectRoomStatuses) {
                const custom = STATE.projectRoomStatuses.find(s => s.name === status);
                if (custom) {
                    return custom;
                }
            }

            // Fallback
            if (status.includes('ว่าง')) config.color = 'emerald';
            else if (status.includes('ไม่ว่าง')) config.color = 'red';
            else if (status.includes('จอง')) config.color = 'yellow';
            else if (status.includes('ซ่อม') || status.includes('ปรับปรุง')) config.color = 'gray';
            else if (status.includes('คืนประกัน')) config.color = 'cyan';
            else if (status.includes('ตัดหนี')) config.color = 'purple';
            
            return config;
        }

        function getIconForStatus(status) {
            if (!status) return 'fa-door-open';
            if (status === 'all') return 'fa-border-all';
            if (status.includes('ไม่ว่าง') || status.includes('ลูกค้า')) return 'fa-user-check';
            if (status.includes('ว่าง')) return 'fa-door-open';
            if (status.includes('จอง')) return 'fa-calendar-check';
            if (status.includes('คืนประกัน')) return 'fa-money-bill-transfer';
            if (status.includes('ตัดหนี')) return 'fa-user-slash';
            if (status.includes('ซ่อม') || status.includes('ปรับปรุง') || status.includes('ชำรุด')) return 'fa-screwdriver-wrench';
            return 'fa-tag';
        }

        // Initialize logs state
        if (!STATE.logsDate) {
            STATE.logsDate = new Date();
            STATE.logsFilter = { project: null, search: '' };
            STATE.logsSortDesc = true;
        }

        async function renderLogs() {
            STATE.currentView = 'logs';
            updateActiveNav('logs');
            
            if (STATE.logsFilter.project === null) {
                STATE.logsFilter.project = STATE.currentProject || '';
            }
            
            const dateStr = STATE.logsDate.toISOString().split('T')[0];
            
            let html = `
                <div class="max-w-6xl mx-auto p-6 fade-in-up">
                    <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center"><i class="fa-solid fa-clock-rotate-left mr-2 text-indigo-600"></i> ประวัติการทำงาน (Audit Logs)</h2>
                    
                    <!-- Controls -->
                    <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div class="flex items-center gap-2">
                            <button onclick="changeLogsDate(-1)" class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 hover:bg-gray-100 transition"><i class="fa-solid fa-chevron-left text-gray-600"></i></button>
                            <input type="date" id="logsDatePicker" value="${dateStr}" onchange="selectLogsDate(this.value)" class="border border-gray-300 rounded-lg px-3 py-2 text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500">
                            <button onclick="changeLogsDate(1)" class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 hover:bg-gray-100 transition"><i class="fa-solid fa-chevron-right text-gray-600"></i></button>
                        </div>
                        <div class="flex flex-1 md:justify-end gap-3 items-center">
                            <select id="logsProjectFilter" onchange="applyLogsFilter()" class="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 max-w-[150px]">
                                <option value="">ทุกโครงการ</option>
                                ${PROJECTS.map(p => `<option value="${p}" ${STATE.logsFilter.project === p ? 'selected' : ''}>${p}</option>`).join('')}
                            </select>
                            <div class="relative max-w-[200px]">
                                <i class="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm"></i>
                                <input type="text" id="logsSearchFilter" placeholder="ค้นหา พนักงาน, ห้อง..." value="${STATE.logsFilter.search}" oninput="applyLogsFilter()" class="border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 w-full">
                            </div>
                            <button onclick="toggleLogsSort()" class="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition flex items-center gap-2">
                                <i class="fa-solid ${STATE.logsSortDesc ? 'fa-arrow-down-short-wide' : 'fa-arrow-up-wide-short'}"></i> 
                                ${STATE.logsSortDesc ? 'ใหม่ล่าสุดก่อน' : 'เก่าสุดก่อน'}
                            </button>
                        </div>
                    </div>

                    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div class="p-8 text-center" id="logsLoading">
                            <i class="fa-solid fa-spinner fa-spin text-3xl text-apple-blue mb-3"></i>
                            <p class="text-gray-500">กำลังโหลดประวัติการทำงาน...</p>
                        </div>
                        <div class="overflow-x-auto">
                            <table class="w-full text-sm text-left text-gray-500 hidden" id="logsTable">
                                <thead class="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                    <tr>
                                        <th class="px-6 py-4">เวลา</th>
                                        <th class="px-6 py-4">ผู้ใช้งาน</th>
                                        <th class="px-6 py-4">โครงการ</th>
                                        <th class="px-6 py-4">เลขห้อง</th>
                                        <th class="px-6 py-4">สถานะที่เปลี่ยนไป</th>
                                    </tr>
                                </thead>
                                <tbody id="logsTbody" class="divide-y divide-gray-100">
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
            document.getElementById('mainContent').innerHTML = html;
            if (typeof initThaiDateInputs === 'function') initThaiDateInputs(document.getElementById('mainContent'));
            fetchAndRenderLogs();
        }

        window.changeLogsDate = function(offset) {
            STATE.logsDate.setDate(STATE.logsDate.getDate() + offset);
            renderLogs();
        };

        window.selectLogsDate = function(val) {
            if (val) {
                STATE.logsDate = new Date(val);
                renderLogs();
            }
        };

        window.applyLogsFilter = function() {
            STATE.logsFilter.project = document.getElementById('logsProjectFilter').value;
            STATE.logsFilter.search = document.getElementById('logsSearchFilter').value.toLowerCase();
            renderLogsTbody();
        };

        window.toggleLogsSort = function() {
            STATE.logsSortDesc = !STATE.logsSortDesc;
            renderLogs(); // Re-fetch to sort properly from DB if needed, or just re-sort locally
        };

        let currentLogsData = []; // Store fetched logs for local filtering

        async function fetchAndRenderLogs() {
            try {
                const startOfDay = new Date(STATE.logsDate);
                startOfDay.setHours(0, 0, 0, 0);
                const endOfDay = new Date(STATE.logsDate);
                endOfDay.setHours(23, 59, 59, 999);

                // Fetch by date range and sort direction
                const query = db.collection('logs')
                    .where('timestamp', '>=', firebase.firestore.Timestamp.fromDate(startOfDay))
                    .where('timestamp', '<=', firebase.firestore.Timestamp.fromDate(endOfDay))
                    .orderBy('timestamp', STATE.logsSortDesc ? 'desc' : 'asc')
                    .limit(500); // safety limit

                const snapshot = await query.get();
                
                document.getElementById('logsLoading').classList.add('hidden');
                document.getElementById('logsTable').classList.remove('hidden');
                
                currentLogsData = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    data.id = doc.id;
                    if (data.timestamp) data.jsDate = data.timestamp.toDate();
                    currentLogsData.push(data);
                });

                renderLogsTbody();
                
            } catch (error) {
                console.error(error);
                document.getElementById('logsLoading').innerHTML = `<div class="text-red-500"><i class="fa-solid fa-circle-exclamation text-2xl mb-2"></i><br>เกิดข้อผิดพลาด: ${error.message}</div>`;
                document.getElementById('logsLoading').classList.remove('hidden');
                document.getElementById('logsTable').classList.add('hidden');
            }
        }

        function renderLogsTbody() {
            const tbody = document.getElementById('logsTbody');
            
            // Apply client-side filters
            const filtered = currentLogsData.filter(d => {
                if (STATE.logsFilter.project && d.project !== STATE.logsFilter.project) return false;
                if (STATE.logsFilter.search) {
                    const q = STATE.logsFilter.search;
                    const matchUser = (d.user || '').toLowerCase().includes(q);
                    const matchRoom = (d.room || '').toLowerCase().includes(q);
                    const matchAction = (d.action || '').toLowerCase().includes(q);
                    const matchStatus = (d.status || '').toLowerCase().includes(q);
                    if (!matchUser && !matchRoom && !matchAction && !matchStatus) return false;
                }
                return true;
            });

            if (filtered.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="px-6 py-8 text-center text-gray-500"><i class="fa-solid fa-folder-open text-2xl mb-2"></i><br>ไม่พบประวัติการทำงานตามเงื่อนไขที่เลือก</td></tr>`;
                return;
            }
            
            let rowsHtml = '';
            filtered.forEach(data => {
                let dateStr = 'Unknown';
                if (data.jsDate) {
                    dateStr = data.jsDate.toLocaleTimeString('th-TH'); // Only show time since we know the date
                }
                
                const statusColor = getStatusColor(data.status || '');
                
                rowsHtml += `
                    <tr class="hover:bg-gray-50 transition">
                        <td class="px-6 py-4 whitespace-nowrap text-gray-500">${dateStr}</td>
                        <td class="px-6 py-4 font-medium text-gray-900">${data.user || '-'}</td>
                        <td class="px-6 py-4 text-gray-600">${data.project || '-'}</td>
                        <td class="px-6 py-4 font-bold text-gray-700">${data.room || '-'}</td>
                        <td class="px-6 py-4">
                            <span class="px-2 py-1 text-xs rounded-lg font-bold" style="background-color: ${statusColor}20; color: ${statusColor}; border: 1px solid ${statusColor}40;">
                                ${data.action ? `[${data.action}] ` : ''}${data.status || data.info || '-'}
                            </span>
                        </td>
                    </tr>
                `;
            });
            tbody.innerHTML = rowsHtml;
        }

        async function backupFullDatabase() {
            if (!confirm('ต้องการดาวน์โหลดสำรองข้อมูลห้องของทุกโครงการใช่หรือไม่? (อาจใช้เวลาสักครู่)')) return;
            
            showLoading(true);
            try {
                // Fetch ALL rooms from Firestore
                const snapshot = await db.collection('rooms').get();
                
                // Group by project
                const projectsData = {};
                snapshot.docs.forEach(doc => {
                    const d = doc.data();
                    const p = d.project || 'Unknown';
                    if (!projectsData[p]) projectsData[p] = [];
                    projectsData[p].push(d);
                });
                
                const wb = XLSX.utils.book_new();
                
                // Create a sheet for each project
                Object.keys(projectsData).forEach(project => {
                    // Sort rooms numerically/alphabetically
                    const sorted = projectsData[project].sort((a, b) => (a.roomNo||'').localeCompare(b.roomNo||'', undefined, { numeric: true }));
                    
                    // Format for Excel mapping the 13 columns original Google Sheet format
                    const exportRows = sorted.map(d => {
                        return {
                            'เลขห้อง': d.roomNo || '',
                            'ชื่อ': '',
                            'โทร': '',
                            'บัตร': '',
                            'ที่อยู่': '',
                            'Mate': '',
                            'Mateโทร': '',
                            'สถานะ': d.status || 'ห้องว่าง',
                            'วันที่เข้าอยู่': d.moveInDate || '',
                            'ประเภท': d.roomType || 'Standard',
                            'หมายเหตุ': d.remark || '',
                            'ห้องตัวอย่าง': d.isSampleRoom ? 'Y' : '',
                            'วันที่ทำจอง': d.bookingDate || ''
                        };
                    });
                    
                    const ws = XLSX.utils.json_to_sheet(exportRows);
                    XLSX.utils.book_append_sheet(wb, ws, project);
                });
                
                // Add Logs sheet
                try {
                    const logsSnap = await db.collection('logs').orderBy('timestamp', 'desc').limit(500).get();
                    if (!logsSnap.empty) {
                        const logsRows = logsSnap.docs.map(doc => {
                            const d = doc.data();
                            return {
                                'Timestamp': d.timestamp ? d.timestamp.toDate().toISOString() : '',
                                'User': d.user || '',
                                'Project': d.project || '',
                                'Room': d.room || '',
                                'Action': d.action || '',
                                'Status': d.status || ''
                            };
                        });
                        const wsLogs = XLSX.utils.json_to_sheet(logsRows);
                        XLSX.utils.book_append_sheet(wb, wsLogs, "Logs");
                    }
                } catch(e) { console.warn("Could not backup logs", e); }
                
                const dateStr = new Date().toISOString().split('T')[0];
                XLSX.writeFile(wb, `Pinehurst_Backup_${dateStr}.xlsx`);
                
                showLoading(false);
                showToast('Success', 'ดาวน์โหลดข้อมูลสำรองเรียบร้อยแล้ว', 'success');
                
            } catch (error) {
                showLoading(false);
                console.error(error);
                showToast('Error', 'เกิดข้อผิดพลาด: ' + error.message, 'error');
            }
        }

        // --- Profile Dropdown Menu ---
        window.toggleProfileMenu = function() {
            const dd = document.getElementById('profileDropdown');
            const btn = document.getElementById('profileMenuBtn');
            if (!dd) return;
            // Close notification panel if open
            const notifPanel = document.getElementById('notifPanel');
            if (notifPanel && !notifPanel.classList.contains('hidden')) {
                notifPanel.classList.add('hidden');
            }
            const willOpen = dd.classList.contains('hidden');
            dd.classList.toggle('hidden', !willOpen);
            if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        };

        window.closeProfileMenu = function() {
            const dd = document.getElementById('profileDropdown');
            const btn = document.getElementById('profileMenuBtn');
            if (dd) dd.classList.add('hidden');
            if (btn) btn.setAttribute('aria-expanded', 'false');
        };

        document.addEventListener('click', (e) => {
            const wrapper = document.getElementById('profileMenuWrapper');
            const dd = document.getElementById('profileDropdown');
            if (wrapper && dd && !dd.classList.contains('hidden') && !wrapper.contains(e.target)) {
                closeProfileMenu();
            }
        });

        // --- Dark Mode Theme Management ---
        window.applyTheme = function(theme) {
            const isDark = theme === 'dark';
            document.documentElement.classList.toggle('dark', isDark);
            window.SafeStorage.setItem('dms_theme', isDark ? 'dark' : 'light');

            const themeMeta = document.querySelector('meta[name="theme-color"]');
            if (themeMeta) {
                themeMeta.setAttribute('content', isDark ? '#0f172a' : '#059669');
            }

            document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
                btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
                btn.setAttribute('title', isDark ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด');
                const moon = btn.querySelector('.theme-icon-moon');
                const sun = btn.querySelector('.theme-icon-sun');
                if (moon) moon.classList.toggle('hidden', isDark);
                if (sun) sun.classList.toggle('hidden', !isDark);
            });
        };

        window.toggleTheme = function() {
            const isCurrentlyDark = document.documentElement.classList.contains('dark');
            window.applyTheme(isCurrentlyDark ? 'light' : 'dark');
        };

        document.addEventListener('DOMContentLoaded', () => {
            const savedTheme = window.SafeStorage.getItem('dms_theme') || 'light';
            window.applyTheme(savedTheme);
        });

        // --- Global Escape Key Modal / Overlay Handler ---
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;

            const alertModal = document.getElementById('alertModal');
            if (alertModal && !alertModal.classList.contains('hidden')) {
                if (typeof closeAlertModal === 'function') closeAlertModal();
                return;
            }

            const notifPanel = document.getElementById('notifPanel');
            if (notifPanel && !notifPanel.classList.contains('hidden')) {
                notifPanel.classList.add('hidden');
                return;
            }

            const profileDropdown = document.getElementById('profileDropdown');
            if (profileDropdown && !profileDropdown.classList.contains('hidden')) {
                closeProfileMenu();
                return;
            }

            const removableIds = [
                'remarkHistoryDetailsModal',
                'editFurnitureRemarkModal',
                'roomFurnitureHistoryModal',
                'stockItemHistoryModal',
                'returnedInStockReportModal',
                'furnitureReportModal',
                'furnitureActionModal',
                'addCentralStockModal',
                'furnitureEditorModal',
                'buildingAliasModal',
                'deleteConfirmModal'
            ];
            for (const id of removableIds) {
                const el = document.getElementById(id);
                if (el && !el.classList.contains('hidden')) {
                    el.remove();
                    return;
                }
            }

            const closeHandlers = [
                { id: 'customLabelModal', fn: typeof _closeCustomLabelModal === 'function' ? _closeCustomLabelModal : null },
                { id: 'stripeEditorModal', fn: typeof closeStripeEditor === 'function' ? closeStripeEditor : null },
                { id: 'newMsgModal', fn: typeof closeNewMessageModal === 'function' ? closeNewMessageModal : null },
                { id: 'roomTypeModal', fn: typeof closeRoomTypeModal === 'function' ? closeRoomTypeModal : null },
                { id: 'roomStatusModal', fn: typeof closeRoomStatusModal === 'function' ? closeRoomStatusModal : null },
                { id: 'summaryCardModal', fn: typeof closeSummaryCardModal === 'function' ? closeSummaryCardModal : null },
                { id: 'userModal', fn: typeof closeUserModal === 'function' ? closeUserModal : null }
            ];
            for (const item of closeHandlers) {
                const el = document.getElementById(item.id);
                if (el && !el.classList.contains('hidden') && item.fn) {
                    item.fn();
                    return;
                }
            }

            const reportModal = document.getElementById('reportModal');
            if (reportModal && !reportModal.classList.contains('hidden')) {
                if (typeof closeReportModal === 'function') closeReportModal();
                return;
            }

            const roomModal = document.getElementById('roomModal');
            if (roomModal && !roomModal.classList.contains('hidden')) {
                if (typeof closeModal === 'function') closeModal();
                return;
            }

            // Fallback: close any other topmost dynamic modal overlay in body
            const fixedOverlays = Array.from(document.body.children).filter((el) =>
                el.classList &&
                el.classList.contains('fixed') &&
                el.classList.contains('inset-0') &&
                !el.classList.contains('hidden') &&
                !['loadingOverlay', 'alertModal', 'roomModal', 'reportModal', 'toast', 'toastContainer', 'bottomRightChatNotifContainer'].includes(el.id)
            );
            if (fixedOverlays.length > 0) {
                fixedOverlays[fixedOverlays.length - 1].remove();
            }
        });
    


