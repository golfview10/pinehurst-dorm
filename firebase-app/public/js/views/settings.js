        // --- Settings View ---
        function renderSettings() {
            STATE.currentView = 'settings';
            const isAdmin = STATE.user && STATE.user.role === 'Admin';
            const hasGolfAccess = isAdmin || (STATE.user && STATE.user.projects && STATE.user.projects.includes('กอล์ฟวิว'));
            let html = `
                <div class="max-w-2xl mx-auto p-3.5 sm:p-6 fade-in-up pb-24">
                    <h2 class="text-xl sm:text-3xl font-extrabold text-[#1D1D1F] mb-4 sm:mb-6 tracking-tight px-1">เมนูและตั้งค่าระบบ</h2>

                    <!-- Mobile Quick Shortcuts (Visible on phone < 768px) -->
                    <div class="md:hidden mb-5">
                        <div class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-1">เมนูด่วน</div>
                        <div class="grid grid-cols-2 gap-2.5">
                            <button onclick="showProjectSelector()" class="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-3 text-left active:scale-98 transition">
                                <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                                    <i class="fa-solid fa-building-circle-arrow-right text-base"></i>
                                </div>
                                <div class="min-w-0">
                                    <div class="font-bold text-sm text-gray-900 truncate">เปลี่ยนโครงการ</div>
                                    <div class="text-[11px] text-emerald-600 font-medium truncate">${STATE.currentProject || 'เลือกโครงการ'}</div>
                                </div>
                            </button>
                            ${isAdmin ? `
                            <button onclick="renderLogs()" class="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-3 text-left active:scale-98 transition">
                                <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                    <i class="fa-solid fa-clock-rotate-left text-base"></i>
                                </div>
                                <div class="min-w-0">
                                    <div class="font-bold text-sm text-gray-900 truncate">ประวัติทำงาน</div>
                                    <div class="text-[11px] text-gray-500 truncate">Audit Logs</div>
                                </div>
                            </button>
                            ` : ''}
                            ${hasGolfAccess ? `
                            <a href="https://script.google.com/macros/s/AKfycbwuKrZEc-7YxKWWKidlB7Up5aQ3ygiKMLyw7qJe7phK2bKV4gg9N0H4BzBuool-4XWpJw/exec" target="_blank" class="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-3 text-left active:scale-98 transition">
                                <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                                    <i class="fa-solid fa-calendar-check text-base"></i>
                                </div>
                                <div class="min-w-0">
                                    <div class="font-bold text-sm text-gray-900 truncate">ใบจองกอล์ฟวิว</div>
                                    <div class="text-[11px] text-gray-500 truncate">เปิดระบบจอง</div>
                                </div>
                            </a>
                            ` : ''}
                            <a href="https://script.google.com/macros/s/AKfycbyy0ybdwRRBVeb7wc3XH0wbKvkQNfdO1K_ho50dakuRBuYbd7C3LT1uLL0IDholdJKM/exec" target="_blank" class="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-3 text-left active:scale-98 transition">
                                <div class="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
                                    <i class="fa-solid fa-store text-base"></i>
                                </div>
                                <div class="min-w-0">
                                    <div class="font-bold text-sm text-gray-900 truncate">ร้านค้า</div>
                                    <div class="text-[11px] text-gray-500 truncate">ระบบร้านค้า</div>
                                </div>
                            </a>
                        </div>
                    </div>
                    <div class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-1 md:hidden">ตั้งค่าระบบ</div>
                    
                    <!-- Group 1: General -->
                    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                        <div onclick="renderSettingsRoomTypes()" class="flex items-center gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <i class="fa-solid fa-tags text-sm"></i>
                            </div>
                            <div class="flex-grow text-left">
                                <h3 class="font-medium text-[16px] text-gray-900">ประเภทห้องพัก</h3>
                            </div>
                            <i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-blue-500 transition-colors"></i>
                        </div>

                        <div onclick="renderSettingsRoomStatuses()" class="flex items-center gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <i class="fa-solid fa-palette text-sm"></i>
                            </div>
                            <div class="flex-grow text-left">
                                <h3 class="font-medium text-[16px] text-gray-900">จัดการสถานะห้องพัก</h3>
                            </div>
                            <i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-emerald-500 transition-colors"></i>
                        </div>

                        <div onclick="renderLayoutEditor()" class="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-purple-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <i class="fa-solid fa-grip text-sm"></i>
                            </div>
                            <div class="flex-grow text-left">
                                <h3 class="font-medium text-[16px] text-gray-900 flex items-center gap-2">
                                    จัดเรียงผังห้อง & ใส่อีโมจิ
                                    <span class="text-xs bg-purple-100 text-purple-700 font-bold px-2 py-0.5 rounded-full">ผังห้อง & อีโมจิ</span>
                                </h3>
                                <p class="text-xs text-gray-500 mt-0.5">จัดรูปแบบผังห้อง, ลำดับห้อง, ห้องสูท และใส่อีโมจิบอกทิศ/ข้างตึก</p>
                            </div>
                            <i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-purple-500 transition-colors"></i>
                        </div>
                    </div>

                    <!-- Group 2: Dashboard & Cards -->
                    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                        <div onclick="renderSettingsCardGroups()" class="flex items-center gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <i class="fa-solid fa-layer-group text-sm"></i>
                            </div>
                            <div class="flex-grow text-left">
                                <h3 class="font-medium text-[16px] text-gray-900">ตั้งค่ากลุ่มตัวเลขการ์ด</h3>
                            </div>
                            <i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-indigo-500 transition-colors"></i>
                        </div>

                        <div onclick="renderSettingsSummaryCards()" class="flex items-center gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-teal-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <i class="fa-solid fa-calculator text-sm"></i>
                            </div>
                            <div class="flex-grow text-left">
                                <h3 class="font-medium text-[16px] text-gray-900">การ์ดสรุปยอดรวม (Summary Cards)</h3>
                            </div>
                            <i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-teal-500 transition-colors"></i>
                        </div>

                        <div onclick="renderSettingsCardOrder()" class="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <i class="fa-solid fa-arrow-down-up-across-line text-sm"></i>
                            </div>
                            <div class="flex-grow text-left">
                                <h3 class="font-medium text-[16px] text-gray-900">จัดเรียงลำดับการ์ด (Card Ordering)</h3>
                            </div>
                            <i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-amber-500 transition-colors"></i>
                        </div>
                    </div>

                    <!-- Group 3: Data & Admin -->
                    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                        <div onclick="renderSettingsFurniture()" class="flex items-center gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-orange-400 text-white flex items-center justify-center shrink-0 shadow-sm" style="background-color: #fb923c; color: #ffffff;">
                                <i class="fa-solid fa-couch text-sm" style="color: #ffffff;"></i>
                            </div>
                            <div class="flex-grow text-left">
                                <h3 class="font-medium text-[16px] text-gray-900">จัดการเฟอร์นิเจอร์</h3>
                            </div>
                            <i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-orange-400 transition-colors"></i>
                        </div>

                        <div onclick="if(STATE.user && STATE.user.role === 'Admin') renderSettingsBatchBuilding(); else showToast('Access Denied', 'สำหรับ Admin เท่านั้น', 'error');" 
                             class="flex items-center gap-3 p-4 border-b border-gray-100 ${STATE.user && STATE.user.role === 'Admin' ? 'hover:bg-gray-50 cursor-pointer' : 'opacity-60 cursor-not-allowed'} transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm" style="background-color: #4f46e5; color: #ffffff;">
                                <i class="fa-solid fa-city text-sm" style="color: #ffffff;"></i>
                            </div>
                            <div class="flex-grow flex items-center justify-between">
                                <div>
                                    <h3 class="font-medium text-[16px] text-gray-900">สร้างตึกใหม่ / เพิ่มห้องชุด</h3>
                                    <p class="text-xs text-gray-500 mt-0.5">สร้างตึกและห้องพักเป็นชุด กำหนดจำนวนชั้นและจำนวนห้องแต่ละชั้น</p>
                                </div>
                                ${!STATE.user || STATE.user.role !== 'Admin' ? '<span class="text-[11px] font-bold text-gray-500 uppercase tracking-wider bg-gray-200 px-1.5 py-0.5 rounded ml-2">Admin Only</span>' : ''}
                            </div>
                            ${!STATE.user || STATE.user.role !== 'Admin' ? '<i class="fa-solid fa-lock text-gray-300 text-sm ml-2"></i>' : '<i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-indigo-600 transition-colors ml-2"></i>'}
                        </div>

                        <div onclick="if(STATE.user && STATE.user.role === 'Admin') renderSettingsRoomRecycleBin(); else showToast('Access Denied', 'สำหรับ Admin เท่านั้น', 'error');" 
                             class="flex items-center gap-3 p-4 border-b border-gray-100 ${STATE.user && STATE.user.role === 'Admin' ? 'hover:bg-gray-50 cursor-pointer' : 'opacity-60 cursor-not-allowed'} transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm" style="background-color: #f43f5e; color: #ffffff;">
                                <i class="fa-solid fa-trash-can text-sm" style="color: #ffffff;"></i>
                            </div>
                            <div class="flex-grow flex items-center justify-between">
                                <div>
                                    <h3 class="font-medium text-[16px] text-gray-900">ถังขยะห้องพัก & กู้คืนข้อมูล</h3>
                                    <p class="text-xs text-gray-500 mt-0.5">ประวัติห้องที่ถูกลบ สามารถกู้คืนได้ภายใน 30 วันก่อนถูกลบถาวร</p>
                                </div>
                                ${!STATE.user || STATE.user.role !== 'Admin' ? '<span class="text-[11px] font-bold text-gray-500 uppercase tracking-wider bg-gray-200 px-1.5 py-0.5 rounded ml-2">Admin Only</span>' : ''}
                            </div>
                            ${!STATE.user || STATE.user.role !== 'Admin' ? '<i class="fa-solid fa-lock text-gray-300 text-sm ml-2"></i>' : '<i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-rose-500 transition-colors ml-2"></i>'}
                        </div>

                        <div onclick="if(STATE.user.role === 'Admin') renderSettingsUsers(); else showToast('Access Denied', 'สำหรับ Admin เท่านั้น', 'error');" 
                             class="flex items-center gap-3 p-4 border-b border-gray-100 ${STATE.user.role === 'Admin' ? 'hover:bg-gray-50 cursor-pointer' : 'opacity-60 cursor-not-allowed'} transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm" style="background-color: #2563eb; color: #ffffff;">
                                <i class="fa-solid fa-users text-sm" style="color: #ffffff;"></i>
                            </div>
                            <div class="flex-grow flex items-center gap-2">
                                <h3 class="font-medium text-[16px] text-gray-900">จัดการผู้ใช้</h3>
                                ${STATE.user.role !== 'Admin' ? '<span class="text-[11px] font-bold text-gray-500 uppercase tracking-wider bg-gray-200 px-1.5 py-0.5 rounded">Admin Only</span>' : ''}
                            </div>
                            ${STATE.user.role !== 'Admin' ? '<i class="fa-solid fa-lock text-gray-300 text-sm"></i>' : '<i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-blue-600 transition-colors"></i>'}
                        </div>

                        <div onclick="if(STATE.user && STATE.user.role === 'Admin') renderSettingsRoomCsv(); else showToast('Access Denied', 'สำหรับ Admin เท่านั้น', 'error');" 
                             class="flex items-center gap-3 p-4 border-b border-gray-100 ${STATE.user && STATE.user.role === 'Admin' ? 'hover:bg-gray-50 cursor-pointer' : 'opacity-60 cursor-not-allowed'} transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm" style="background-color: #059669; color: #ffffff;">
                                <i class="fa-solid fa-file-csv text-sm" style="color: #ffffff;"></i>
                            </div>
                            <div class="flex-grow flex items-center justify-between">
                                <div>
                                    <h3 class="font-medium text-[16px] text-gray-900">นำเข้า / ส่งออกข้อมูลห้อง (CSV/Excel)</h3>
                                    <p class="text-xs text-gray-500 mt-0.5">Export ออกมาแก้ไขเป็นชุด และ Import กลับเข้าระบบอย่างปลอดภัย</p>
                                </div>
                                ${!STATE.user || STATE.user.role !== 'Admin' ? '<span class="text-[11px] font-bold text-gray-500 uppercase tracking-wider bg-gray-200 px-1.5 py-0.5 rounded ml-2">Admin Only</span>' : ''}
                            </div>
                            ${!STATE.user || STATE.user.role !== 'Admin' ? '<i class="fa-solid fa-lock text-gray-300 text-sm ml-2"></i>' : '<i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-emerald-600 transition-colors ml-2"></i>'}
                        </div>

                        <div onclick="backupFullDatabase()" id="btn_backup_db" class="hidden flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer transition-colors group">
                            <div class="w-8 h-8 rounded-lg bg-gray-800 text-white flex items-center justify-center shrink-0 shadow-sm" style="background-color: #1f2937; color: #ffffff;">
                                <i class="fa-solid fa-database text-sm" style="color: #ffffff;"></i>
                            </div>
                            <div class="flex-grow text-left">
                                <h3 class="font-medium text-[16px] text-gray-900">สำรองข้อมูล (Backup)</h3>
                            </div>
                            <i class="fa-solid fa-chevron-right text-gray-300 text-sm group-hover:text-gray-800 transition-colors"></i>
                        </div>
                    </div>
                </div>
                        
                        `;
            document.getElementById('mainContent').innerHTML = html;
            updateActiveNav('settings');
            
            // Show Admin tools if role is admin
            if (STATE.user && STATE.user.role === 'Admin') {
                const btnBackup = document.getElementById('btn_backup_db');
                if (btnBackup) btnBackup.classList.remove('hidden');
            }
        }

        // --- Settings: Card Groups ---
        function renderSettingsCardGroups(targetProject = null, selectedCard = null) {
            STATE.currentView = 'settings_card_groups';
            const project = targetProject || (document.getElementById('cg_project_select') && document.getElementById('cg_project_select').value) || STATE.currentProject;
            const cardKey = selectedCard || (document.getElementById('cg_card_select') && document.getElementById('cg_card_select').value) || 'vacant';

            // Ensure project data is loaded
            if (!project) return showToast('Error', 'กรุณาเลือกโครงการก่อน');

            const allBuildings = [...new Set(STATE.data.map(r => parseRoomInfo(r.roomNo).building))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

            const hasCustoms = STATE.projectRoomStatuses && STATE.projectRoomStatuses.length > 0;
            let CARD_OPTIONS = [];
            if (hasCustoms) {
                const keyMapReverse = {
                    'ห้องว่าง': 'vacant', 'ว่าง': 'vacant',
                    'ห้องจอง': 'reserved', 'จอง': 'reserved',
                    'ปรับปรุง': 'repair', 'รอซ่อม': 'repair', 'ชำรุด': 'repair',
                    'ห้องออกคืนประกัน': 'refund', 'คืนประกัน': 'refund',
                    'ห้องตัดหนี': 'writeoff', 'ตัดหนี': 'writeoff',
                    'ไม่ว่าง': 'occupied'
                };
                CARD_OPTIONS = STATE.projectRoomStatuses.map(s => ({
                    key: keyMapReverse[s.name] || s.name,
                    label: s.name
                }));
            } else {
                CARD_OPTIONS = [
                    { key: 'vacant', label: 'ห้องว่าง' },
                    { key: 'occupied', label: 'ไม่ว่าง' },
                    { key: 'reserved', label: 'ห้องจอง' },
                    { key: 'refund', label: 'ออกคืนประกัน' },
                    { key: 'writeoff', label: 'ตัดหนี' },
                    { key: 'repair', label: 'ปรับปรุง' }
                ];
            }
            CARD_OPTIONS.push({ key: 'all', label: 'ทั้งหมด' });

            // If cardKey is vacant but vacant is not in options, map it to the first option
            let activeCardKey = cardKey;
            if (!CARD_OPTIONS.find(o => o.key === activeCardKey)) {
                activeCardKey = CARD_OPTIONS[0].key;
            }

            const cfg = STATE.cardGroups && STATE.cardGroups[activeCardKey] ? STATE.cardGroups[activeCardKey] : { enabled: false, groups: [] };

            let html = `
                <div class="max-w-2xl mx-auto p-4 sm:p-6 fade-in-up pb-24">
                    <button onclick="renderSettings()" class="mb-6 text-gray-500 hover:text-apple-blue flex items-center text-sm font-semibold transition-colors w-fit"><i class="fa-solid fa-arrow-left mr-2"></i> กลับไปหน้าตั้งค่ารวม</button>
                    
                    <h2 class="text-3xl font-bold text-[#1D1D1F] mb-8 tracking-tight flex items-center">
                        <div class="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mr-3 shadow-sm border border-indigo-100/50">
                            <i class="fa-solid fa-layer-group text-indigo-500 text-lg"></i>
                        </div>
                        ตั้งค่ากลุ่มตัวเลขการ์ด
                    </h2>

                    <div class="bg-white rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-4 sm:p-6">
                        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 pb-6 border-b border-gray-100">
                            <div class="flex flex-wrap items-center gap-4">
                                <div class="flex items-center gap-2 bg-[#F5F5F7] p-1.5 rounded-[14px]">
                                    <label class="text-xs text-gray-500 font-bold uppercase tracking-wider pl-2">โครงการ</label>
                                    <select id="cg_project_select" onchange="renderSettingsCardGroups(this.value, '${cardKey}')" class="bg-white border-0 rounded-lg px-3 py-1.5 text-sm font-semibold text-[#1D1D1F] shadow-sm outline-none cursor-pointer focus:ring-2 focus:ring-apple-blue/20">
                                        ${STATE.user.projects.map(p => `<option value="${p}" ${p === project ? 'selected' : ''}>${p}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="flex items-center gap-2 bg-[#F5F5F7] p-1.5 rounded-[14px]">
                                    <label class="text-xs text-gray-500 font-bold uppercase tracking-wider pl-2">การ์ด</label>
                                    <select id="cg_card_select" onchange="renderSettingsCardGroups(null, this.value)" class="bg-white border-0 rounded-lg px-3 py-1.5 text-sm font-semibold text-[#1D1D1F] shadow-sm outline-none cursor-pointer focus:ring-2 focus:ring-apple-blue/20">
                                        ${CARD_OPTIONS.map(o => `<option value="${o.key}" ${o.key === activeCardKey ? 'selected' : ''}>${o.label}</option>`).join('')}
                                    </select>
                                </div>
                            </div>
                            
                            <label class="relative inline-flex items-center cursor-pointer select-none">
                                <div class="relative w-11 h-6">
                                    <input id="cg_enabled" type="checkbox" ${cfg.enabled ? 'checked' : ''} class="sr-only peer">
                                    <div class="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-apple-blue shadow-inner transition-colors"></div>
                                    <div class="absolute top-[2px] left-[2px] bg-white border-gray-300 border rounded-full h-5 w-5 transition-transform peer-checked:translate-x-full peer-checked:border-white shadow-sm"></div>
                                </div>
                                <span class="ml-3 text-sm font-semibold text-gray-700">แยกตัวเลขตามกลุ่มตึก</span>
                            </label>
                        </div>

                        <div id="cg_groups_container" class="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                            ${cfg.groups && cfg.groups.length > 0 ? cfg.groups.map((g, idx) => renderCardGroupRowHtml(idx, g, allBuildings)).join('') : renderCardGroupRowHtml(0, { name: 'กลุ่ม 1', buildings: [] }, allBuildings)}
                        </div>

                        <div class="pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-gray-100 mt-6">
                            <div class="text-xs text-gray-500 font-medium flex items-center bg-gray-50 px-3 py-1.5 rounded-lg">
                                <i class="fa-solid fa-circle-info mr-2 text-gray-500"></i> ตึกเดียวกันไม่ควรอยู่มากกว่า 1 กลุ่ม
                            </div>
                            <div class="flex items-center gap-3 w-full sm:w-auto">
                                <button onclick="addCardGroupRow()" class="flex-1 sm:flex-none px-5 py-2.5 bg-gray-100 text-gray-700 hover:bg-gray-200 font-semibold rounded-xl transition-colors text-sm"><i class="fa-solid fa-plus mr-1"></i> เพิ่มกลุ่ม</button>
                                <button onclick="saveCardGroups()" class="flex-1 sm:flex-none px-6 py-2.5 bg-apple-blue text-white hover:bg-blue-600 font-semibold rounded-xl shadow-[0_4px_12px_rgba(0,122,255,0.3)] transition-all active:scale-[0.98] text-sm">บันทึกการตั้งค่า</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('mainContent').innerHTML = html;
            updateActiveNav('settings');

            function renderCardGroupRowHtml(idx, g, allBuildings) {
                const selected = Array.isArray(g.buildings) ? g.buildings : [];
                return `
                    <div class="cardgroup-row p-5 border border-gray-100 rounded-2xl bg-[#FBFBFD] shadow-sm relative group" data-idx="${idx}">
                        <div class="flex justify-between items-center mb-4 pb-4 border-b border-gray-100">
                            <input value="${escapeHtml(g.name || '')}" class="cg_name bg-transparent border-0 font-bold text-lg text-[#1D1D1F] outline-none placeholder-gray-300 w-full" placeholder="ชื่อกลุ่ม (เช่น ตึก 8 ชั้น)" />
                            <button onclick="this.closest('.cardgroup-row').remove();" class="text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"><i class="fa-solid fa-trash mr-1"></i> ลบ</button>
                        </div>
                        <div class="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2.5 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                            ${allBuildings.map(b => {
                                const isSel = selected.includes(b);
                                return `
                                <label class="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border ${isSel ? 'bg-blue-50 border-blue-200 text-apple-blue font-bold shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 font-medium'} cursor-pointer transition-all duration-200 select-none">
                                    <input type="checkbox" class="cg_building hidden" value="${b}" ${isSel ? 'checked' : ''} onchange="
                                        if(this.checked) {
                                            this.parentElement.className = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border bg-blue-50 border-blue-200 text-apple-blue font-bold shadow-sm cursor-pointer transition-all duration-200 select-none';
                                        } else {
                                            this.parentElement.className = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 font-medium cursor-pointer transition-all duration-200 select-none';
                                        }
                                    " />
                                    <span class="text-sm tracking-wide">${b}</span>
                                </label>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `;
            }

            // Helper to escape
            function escapeHtml(str) { return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
        }

        function addCardGroupRow() {
            const container = document.getElementById('cg_groups_container');
            if (!container) return;
            // Recompute buildings
            const allBuildings = [...new Set(STATE.data.map(r => parseRoomInfo(r.roomNo).building))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
            const idx = container.querySelectorAll('.cardgroup-row').length;
            const div = document.createElement('div');
            div.className = 'cardgroup-row p-5 border border-gray-100 rounded-2xl bg-[#FBFBFD] shadow-sm relative group mt-4';
            div.dataset.idx = idx;
            div.innerHTML = `
                <div class="flex justify-between items-center mb-4 pb-4 border-b border-gray-100">
                    <input value="กลุ่ม ${idx + 1}" class="cg_name bg-transparent border-0 font-bold text-lg text-[#1D1D1F] outline-none placeholder-gray-300 w-full" placeholder="ชื่อกลุ่ม (เช่น ตึก 8 ชั้น)" />
                    <button onclick="this.closest('.cardgroup-row').remove();" class="text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"><i class="fa-solid fa-trash mr-1"></i> ลบ</button>
                </div>
                <div class="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2.5 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    ${allBuildings.map(b => `
                        <label class="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 font-medium cursor-pointer transition-all duration-200 select-none">
                            <input type="checkbox" class="cg_building hidden" value="${b}" onchange="
                                if(this.checked) {
                                    this.parentElement.className = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border bg-blue-50 border-blue-200 text-apple-blue font-bold shadow-sm cursor-pointer transition-all duration-200 select-none';
                                } else {
                                    this.parentElement.className = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 font-medium cursor-pointer transition-all duration-200 select-none';
                                }
                            " />
                            <span class="text-sm tracking-wide">${b}</span>
                        </label>
                    `).join('')}
                </div>
            `;
            container.appendChild(div);
        }

        function saveCardGroups() {
            const project = document.getElementById('cg_project_select').value;
            const cardKey = document.getElementById('cg_card_select').value;
            const enabled = !!document.getElementById('cg_enabled').checked;

            const rows = Array.from(document.querySelectorAll('.cardgroup-row'));
            const groups = rows.map(r => {
                const nameEl = r.querySelector('.cg_name');
                const name = nameEl ? nameEl.value.trim() : '';
                const buildings = Array.from(r.querySelectorAll('.cg_building:checked')).map(c => c.value);
                return { name, buildings };
            }).filter(g => g.name && g.buildings && g.buildings.length > 0);

            // Validate no duplicate building across groups
            const used = new Set();
            for (let g of groups) {
                for (let b of g.buildings) {
                    if (used.has(b)) return showToast('Validation', `ตึก ${b} ถูกเลือกซ้ำในหลายกลุ่ม`, 'error');
                    used.add(b);
                }
            }

            callApi('saveCardGroups', { project, cardKey, enabled, groups }).then(res => {
                if (res && res.success) {
                    showToast('สำเร็จ', res.message || 'บันทึกเรียบร้อย', 'success');
                    // reload
                    fetchCardGroups(project);
                } else showToast('ผิดพลาด', res.message || 'ไม่สามารถบันทึกได้', 'error');
            }).catch(err => showToast('Error', err.message, 'error'));
        }

        function renderSettingsRoomTypes(targetProject = null) {
            STATE.currentView = 'settings_room_types';
            const editProject = targetProject || STATE.currentProject;

            // Filter displayed rows
            const displayTypes = STATE.allSettings.filter(s => s.project === editProject);

            let html = `
                <div class="max-w-2xl mx-auto p-4 sm:p-6 fade-in-up pb-24">
                    <button onclick="renderSettings()" class="mb-4 text-gray-500 hover:text-emerald-600 flex items-center text-sm font-bold"><i class="fa-solid fa-arrow-left mr-2"></i> กลับไปหน้าตั้งค่ารวม</button>
                    
                    <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center"><i class="fa-solid fa-tags mr-2 text-emerald-600"></i> จัดการประเภทห้องพัก</h2>
                    
                    <!-- Room Types Section -->
                        <div class="bg-white rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-4 sm:p-6 mb-6">
                            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                                <div class="flex items-center gap-2 bg-[#F5F5F7] p-1.5 rounded-[14px]">
                                    <label class="text-xs text-gray-500 font-bold uppercase tracking-wider pl-2">โครงการ</label>
                                    <select onchange="renderSettingsRoomTypes(this.value)" class="bg-white border-0 rounded-lg px-3 py-1.5 text-sm font-semibold text-[#1D1D1F] shadow-sm outline-none cursor-pointer focus:ring-2 focus:ring-emerald-500">
                                        ${STATE.user.projects.map(p => `<option value="${p}" ${p === editProject ? 'selected' : ''}>${p}</option>`).join('')}
                                    </select>
                                </div>

                                <button onclick="openRoomTypeModal(null, '${editProject}')" class="text-sm bg-emerald-600 text-white px-5 py-2.5 rounded-xl hover:bg-emerald-700 font-semibold shadow-[0_4px_12px_rgba(16,185,129,0.3)] flex items-center transition-all active:scale-[0.98] w-full sm:w-auto justify-center"><i class="fa-solid fa-plus mr-2"></i> เพิ่มประเภทห้องใหม่</button>
                            </div>

                            <div class="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-8 flex items-start gap-3 shadow-sm">
                                <div class="bg-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                                    <i class="fa-solid fa-circle-info text-indigo-500"></i>
                                </div>
                                <div class="text-sm text-indigo-800 leading-relaxed">
                                    <span class="font-bold">หมวดหมู่ (Category)</span> — ใช้จัดกลุ่มประเภทที่ชื่อคล้ายกันแต่ราคาต่างกัน เช่น ตั้ง Category เป็น <span class="font-bold">"HISO"</span> ให้ทั้ง <span class="bg-white px-1 py-0.5 rounded text-indigo-600 text-xs">"HISO (TV)"</span> และ <span class="bg-white px-1 py-0.5 rounded text-indigo-600 text-xs">"HISO (ธรรมดา)"</span> → จะถูกนำไปรวมคำนวณเป็นกลุ่มเดียวในหน้า Dashboard
                                </div>
                            </div>
                            
                            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
                                ${displayTypes.map(rt => `
                                    <div class="flex flex-col sm:flex-row sm:items-center justify-between p-4 hover:bg-gray-50 transition-colors gap-4 group">
                                        <div class="flex-grow">
                                            <div class="flex items-center gap-2 mb-1">
                                                <h3 class="text-base sm:text-lg font-bold text-gray-900 truncate" title="${rt.name}">${rt.name}</h3>
                                                <span class="text-[11px] text-gray-500 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-md shrink-0">${rt.category || rt.name}</span>
                                            </div>
                                            <div class="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs text-gray-600 mb-1">
                                                <div class="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">฿${rt.price ? rt.price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") : '-'}</div>
                                            </div>
                                            <div class="text-[12px] text-gray-500 line-clamp-2 mt-1">
                                                ${rt.detail || '<span class="italic text-gray-500">ไม่มีรายละเอียด</span>'}
                                            </div>
                                        </div>
                                        <div class="flex sm:flex-col gap-2 shrink-0 self-end sm:self-center w-full sm:w-auto">
                                            <button onclick='openRoomTypeModal(${JSON.stringify(rt).replace(/'/g, "&#39;")}, "${editProject}")' class="flex-1 sm:flex-none px-4 py-2 sm:px-3 sm:py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium transition-colors shadow-sm flex items-center justify-center"><i class="fa-solid fa-pen sm:mr-0 mr-1"></i><span class="sm:hidden">แก้ไข</span></button>
                                            <button onclick='deleteRoomType("${rt.name.replace(/'/g, "\\'")}", "${editProject}")' class="px-4 py-2 sm:px-3 sm:py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 text-sm font-medium transition-colors shadow-sm flex items-center justify-center"><i class="fa-solid fa-trash"></i></button>
                                        </div>
                                    </div>
                                `).join('')}
                                
                                ${displayTypes.length === 0 ? `
                                    <div class="col-span-full py-16 text-center flex flex-col items-center bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                                        <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-gray-100">
                                            <i class="fa-solid fa-tags text-2xl text-gray-500"></i>
                                        </div>
                                        <h3 class="text-lg font-bold text-gray-700 mb-1">ยังไม่มีประเภทห้องพัก</h3>
                                        <p class="text-sm text-gray-500 mb-4 max-w-sm">เริ่มจัดการห้องพักของคุณโดยการกดปุ่ม "เพิ่มประเภทห้องใหม่" ด้านบนได้เลย</p>
                                        <button onclick="openRoomTypeModal(null, '${editProject}')" class="text-sm bg-white border border-gray-200 text-gray-700 px-5 py-2 rounded-xl hover:bg-gray-50 font-semibold shadow-sm transition-all"><i class="fa-solid fa-plus mr-2 text-emerald-500"></i> สร้างประเภทแรก</button>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                </div>
            `;
            document.getElementById('mainContent').innerHTML = html;
        }

        // --- Floor Layout Editor (Per-Floor) ---
        let _layoutCurrentBuilding = null;

        function renderLayoutEditor() {
            STATE.currentView = 'layout_editor';
            _layoutCurrentBuilding = null;
            const buildings = [...new Set(STATE.data.map(r => parseRoomInfo(r.roomNo).building))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

            let html = `
                <div class="max-w-2xl mx-auto p-4 sm:p-6 fade-in-up pb-24">
                    <button onclick="renderSettings()" class="mb-4 text-gray-500 hover:text-emerald-600 flex items-center text-sm font-bold"><i class="fa-solid fa-arrow-left mr-2"></i> กลับไปหน้าตั้งค่ารวม</button>
                    <h2 class="text-2xl font-bold text-gray-800 mb-2 flex items-center"><i class="fa-solid fa-grip mr-2 text-purple-600"></i> จัดเรียงห้อง (Floor Layout)</h2>
                    <p class="text-sm text-gray-500 mb-6">กำหนดรูปแบบการจัดเรียงห้องแต่ละชั้นของแต่ละตึก</p>
                    
                    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        ${buildings.map(b => {
                const bLayouts = STATE.layouts[b];
                const configuredCount = bLayouts ? Object.keys(bLayouts).length : 0;
                return `
                                <div onclick="renderBuildingFloors('${b}')" class="bg-white p-4 rounded-xl shadow-sm border ${configuredCount > 0 ? 'border-purple-300 bg-purple-50' : 'border-gray-200'} hover:shadow-md hover:border-purple-400 cursor-pointer transition group text-center">
                                    <div class="text-3xl font-bold ${configuredCount > 0 ? 'text-purple-600' : 'text-gray-700'} group-hover:text-purple-600 transition mb-2">${b}</div>
                                    <div class="text-xs ${configuredCount > 0 ? 'text-purple-500 font-bold' : 'text-gray-500'}">
                                        ${configuredCount > 0 ? `<i class="fa-solid fa-check-circle mr-1"></i>${configuredCount} ชั้นตั้งค่าแล้ว` : '<i class="fa-solid fa-plus-circle mr-1"></i>ยังไม่ได้ตั้งค่า'}
                                    </div>
                                </div>`;
            }).join('')}
                    </div>
                </div>`;
            document.getElementById('mainContent').innerHTML = html;
        }

        // Show floors of a building for per-floor config
        function renderBuildingFloors(building) {
            STATE.currentView = 'layout_building_floors';
            _layoutCurrentBuilding = building;
            const buildingRooms = STATE.data.filter(r => parseRoomInfo(r.roomNo).building === building);
            const floorMap = {};
            buildingRooms.forEach(r => {
                const f = parseRoomInfo(r.roomNo).floor;
                if (!floorMap[f]) floorMap[f] = 0;
                floorMap[f]++;
            });
            const sortedFloors = Object.keys(floorMap).sort((a, b) => Number(a) - Number(b));
            const bLayouts = STATE.layouts[building] || {};

            let html = `
                <div class="max-w-2xl mx-auto p-4 sm:p-6 fade-in-up pb-24">
                    <button onclick="renderLayoutEditor()" class="mb-4 text-gray-500 hover:text-purple-600 flex items-center text-sm font-bold"><i class="fa-solid fa-arrow-left mr-2"></i> กลับไปรายการตึก</button>
                    <h2 class="text-2xl font-bold text-gray-800 mb-2 flex items-center"><i class="fa-solid fa-building mr-2 text-purple-600"></i> ตึก ${building} — เลือกชั้นที่จะจัดเรียง</h2>
                    <p class="text-sm text-gray-500 mb-6">แต่ละชั้นตั้งค่าอิสระ ไม่เกี่ยวกัน</p>

                    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        ${sortedFloors.map(f => {
                const hasLayout = !!bLayouts[f];
                const roomCount = floorMap[f];
                return `
                            <div onclick="openLayoutDesigner('${building}', '${f}')" class="bg-white p-4 rounded-xl shadow-sm border ${hasLayout ? 'border-purple-300 bg-purple-50' : 'border-gray-200'} hover:shadow-md hover:border-purple-400 cursor-pointer transition group text-center">
                                <div class="text-2xl font-bold ${hasLayout ? 'text-purple-600' : 'text-gray-700'} group-hover:text-purple-600 transition mb-1">FL.${f}</div>
                                <div class="text-xs text-gray-500 mb-1">${roomCount} ห้อง</div>
                                <div class="text-[11px] ${hasLayout ? 'text-purple-500 font-bold' : 'text-gray-500'}">
                                    ${hasLayout ? '<i class="fa-solid fa-check-circle mr-1"></i>ตั้งค่าแล้ว' : '<i class="fa-solid fa-plus-circle mr-1"></i>ยังไม่ตั้ง'}
                                </div>
                            </div>`;
            }).join('')}
                    </div>

                    ${Object.keys(bLayouts).length > 0 ? `
                    <div class="mt-6 pt-4 border-t border-gray-100">
                        <button onclick="deleteAllBuildingLayouts('${building}')" class="text-red-500 hover:text-red-700 text-sm flex items-center"><i class="fa-solid fa-trash-can mr-2"></i>ลบ Layout ทั้งหมดของตึก ${building}</button>
                    </div>` : ''}
                </div>`;
            document.getElementById('mainContent').innerHTML = html;
        }

        // Layout Designer - temp state for editing
        let _layoutDesignerState = { topRow: [], bottomRow: [], suites: [], specials: [], topEmoji: '', bottomEmoji: '' };

        function openLayoutDesigner(building, floor) {
            STATE.currentView = 'layout_designer';
            _layoutCurrentBuilding = building;
            const floorRooms = STATE.data.filter(r => {
                const info = parseRoomInfo(r.roomNo);
                return info.building === building && info.floor == floor;
            });
            floorRooms.sort((a, b) => parseInt(parseRoomInfo(a.roomNo).roomIndex) - parseInt(parseRoomInfo(b.roomNo).roomIndex));

            // Extract room suffixes
            const roomSuffixes = floorRooms.map(r => {
                const info = parseRoomInfo(r.roomNo);
                return { suffix: String(info.roomIndex).padStart(2, '0'), roomNo: r.roomNo, status: r.status };
            });

            // Load existing layout for THIS FLOOR or create default (ensure string key)
            const floorKey = String(floor);
            const existing = STATE.layouts[building] && STATE.layouts[building][floorKey];
            if (existing) {
                _layoutDesignerState = JSON.parse(JSON.stringify(existing));
                // Remove suffixes that no longer exist in actual data
                const validSuffixes = new Set(roomSuffixes.map(r => r.suffix));
                _layoutDesignerState.topRow = _layoutDesignerState.topRow.filter(s => s.startsWith('_') || validSuffixes.has(s));
                _layoutDesignerState.bottomRow = _layoutDesignerState.bottomRow.filter(s => s.startsWith('_') || validSuffixes.has(s));
                if (_layoutDesignerState.topEmoji === undefined) _layoutDesignerState.topEmoji = '';
                if (_layoutDesignerState.bottomEmoji === undefined) _layoutDesignerState.bottomEmoji = '';
            } else {
                // Default: split in half
                const half = Math.ceil(roomSuffixes.length / 2);
                _layoutDesignerState = {
                    topRow: roomSuffixes.slice(0, half).map(r => r.suffix),
                    bottomRow: roomSuffixes.slice(half).reverse().map(r => r.suffix),
                    suites: [],
                    specials: []
                };
            }

            _renderLayoutDesignerUI(building, floor, roomSuffixes);
        }

        function _renderLayoutDesignerUI(building, sampleFloor, roomSuffixes) {
            const st = _layoutDesignerState;
            const allSuffixes = roomSuffixes.map(r => r.suffix);

            // Find unplaced rooms
            const placedSet = new Set([...st.topRow.filter(s => !s.startsWith('_')), ...st.bottomRow.filter(s => !s.startsWith('_'))]);
            const unplaced = allSuffixes.filter(s => !placedSet.has(s));

            const renderCell = (suffix, rowName, idx) => {
                const isSuite = st.suites.includes(suffix);
                const isSpecial = suffix.startsWith('_');
                let special = null;
                if (isSpecial) {
                    special = st.specials.find(s => s.id === suffix) || { id: suffix, type: 'stairs', label: 'บันได', icon: 'fa-stairs' };
                }
                const spanW = isSuite ? 'col-span-2' : '';

                if (isSpecial) {
                    const specialClasses = special.type === 'store' ? 'bg-orange-100 border-orange-400 text-orange-600' : special.type === 'lounge' ? 'bg-teal-100 border-teal-400 text-teal-600' : special.type === 'custom' ? 'bg-blue-100 border-blue-400 text-blue-600' : 'bg-gray-200 border-gray-400 text-gray-500';
                    return `<div class="${specialClasses} border-2 border-dashed rounded-lg p-2 flex flex-col items-center justify-center min-h-[60px] ${spanW} relative group cursor-move" data-suffix="${suffix}" data-row="${rowName}" data-idx="${idx}"
                        draggable="true" 
                        ondragstart="event.dataTransfer.setData('text/plain', JSON.stringify({suffix:'${suffix}',fromRow:'${rowName}',fromIdx:${idx}}))">
                        <i class="fa-solid ${special.icon} text-lg"></i>
                        <span class="text-[11px] mt-1 font-bold">${special.label}</span>
                        <div class="absolute -top-2 -right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                            <button onclick="_layoutMoveToOtherRow('${suffix}', '${rowName}', ${idx}, '${building}', '${sampleFloor}')" class="bg-blue-500 text-white rounded-full w-5 h-5 text-[11px] flex items-center justify-center" title="ย้ายแถว"><i class="fa-solid fa-arrows-up-down"></i></button>
                            <button onclick="_layoutRemoveItem('${rowName}', ${idx}, '${building}', '${sampleFloor}')" class="bg-red-500 text-white rounded-full w-5 h-5 text-[11px] flex items-center justify-center" title="นำออก"><i class="fa-solid fa-xmark"></i></button>
                        </div>
                    </div>`;
                }

                const roomLabel = `${sampleFloor}${suffix}`;
                return `<div class="bg-purple-100 border-2 border-purple-300 rounded-lg p-2 flex flex-col items-center justify-center min-h-[60px] ${spanW} relative group cursor-move ${isSuite ? 'bg-amber-100 border-amber-400' : ''}" 
                    draggable="true" 
                    ondragstart="event.dataTransfer.setData('text/plain', JSON.stringify({suffix:'${suffix}',fromRow:'${rowName}',fromIdx:${idx}}))"
                    data-suffix="${suffix}" data-row="${rowName}" data-idx="${idx}">
                    <span class="font-bold text-lg ${isSuite ? 'text-amber-700' : 'text-purple-700'}">${roomLabel}</span>
                    ${isSuite ? '<span class="text-[11px] text-amber-600 font-bold">สูท (2x)</span>' : ''}
                    <div class="absolute -top-2 -right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button onclick="_layoutToggleSuite('${suffix}', '${building}', '${sampleFloor}')" class="${isSuite ? 'bg-gray-600 hover:bg-gray-700' : 'bg-amber-500 hover:bg-amber-600'} text-white rounded-full w-5 h-5 text-[11px] flex items-center justify-center transition shadow-xs" style="background-color: ${isSuite ? '#4b5563' : '#f59e0b'}; color: #ffffff;" title="${isSuite ? 'ยกเลิกสูท' : 'กำหนดเป็นสูท'}"><i class="fa-solid ${isSuite ? 'fa-compress' : 'fa-expand'}" style="color: #ffffff;"></i></button>
                        <button onclick="_layoutMoveToOtherRow('${suffix}', '${rowName}', ${idx}, '${building}', '${sampleFloor}')" class="bg-blue-500 text-white rounded-full w-5 h-5 text-[11px] flex items-center justify-center" title="ย้ายแถว"><i class="fa-solid fa-arrows-up-down"></i></button>
                        <button onclick="_layoutRemoveItem('${rowName}', ${idx}, '${building}', '${sampleFloor}')" class="bg-red-500 text-white rounded-full w-5 h-5 text-[11px] flex items-center justify-center" title="นำออก"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                </div>`;
            };

            const renderRow = (items, rowName, label, icon) => {
                return `<div class="mb-4">
                    <div class="text-sm font-bold text-gray-600 mb-2 flex items-center"><i class="fa-solid ${icon} mr-2 text-purple-500"></i>${label}</div>
                    <div class="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 p-3 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 min-h-[80px]"
                        ondragover="event.preventDefault(); this.classList.add('border-purple-400','bg-purple-50')" 
                        ondragleave="this.classList.remove('border-purple-400','bg-purple-50')" 
                        ondrop="_layoutHandleDrop(event, '${rowName}', '${building}', '${sampleFloor}')">
                        ${items.map((s, i) => renderCell(s, rowName, i)).join('')}
                        ${items.length === 0 ? '<div class="col-span-full text-center text-gray-500 text-sm py-4">ลากห้องมาวางที่นี่</div>' : ''}
                    </div>
                </div>`;
            };

            let html = `
                <div class="max-w-6xl mx-auto p-6 fade-in-up">
                    <button onclick="renderBuildingFloors('${building}')" class="mb-4 text-gray-500 hover:text-purple-600 flex items-center text-sm font-bold"><i class="fa-solid fa-arrow-left mr-2"></i> กลับไปรายการชั้น ตึก ${building}</button>
                    
                    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div class="flex justify-between items-center mb-4 flex-wrap gap-4">
                            <div>
                                <h2 class="text-xl font-bold text-gray-800 flex items-center"><i class="fa-solid fa-grip mr-2 text-purple-600"></i> ตึก ${building} ชั้น ${sampleFloor} — จัดเรียงห้อง</h2>
                                <p class="text-xs text-gray-500 mt-1">${roomSuffixes.length} ห้องในชั้นนี้ — ตั้งค่าเฉพาะชั้นนี้</p>
                            </div>
                            <div class="flex gap-2">
                                <button onclick="_layoutAddSpecial('stairs', '${building}', '${sampleFloor}')" class="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 transition text-sm flex items-center"><i class="fa-solid fa-stairs mr-2"></i>บันได</button>
                                <button onclick="_layoutAddSpecial('elevator', '${building}', '${sampleFloor}')" class="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 transition text-sm flex items-center"><i class="fa-solid fa-elevator mr-2"></i>ลิฟท์</button>
                                <button onclick="_layoutAddSpecial('gap', '${building}', '${sampleFloor}')" class="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 transition text-sm flex items-center"><i class="fa-solid fa-grip-lines-vertical mr-2"></i>ช่องว่าง</button>
                                <button onclick="_layoutAddSpecial('store', '${building}', '${sampleFloor}')" class="bg-orange-100 text-orange-700 px-3 py-2 rounded-lg hover:bg-orange-200 transition text-sm flex items-center"><i class="fa-solid fa-store mr-2"></i>ร้านค้า</button>
                                <button onclick="_layoutAddSpecial('lounge', '${building}', '${sampleFloor}')" class="bg-teal-100 text-teal-700 px-3 py-2 rounded-lg hover:bg-teal-200 transition text-sm flex items-center"><i class="fa-solid fa-couch mr-2"></i>ห้องรับรอง</button>
                                <button onclick="_layoutAddSpecial('custom', '${building}', '${sampleFloor}')" class="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-200 transition text-sm flex items-center"><i class="fa-solid fa-pen mr-2"></i>กำหนดเอง</button>
                            </div>
                        </div>

                        <!-- Top Emoji Bar -->
                        <div class="mb-3 p-3.5 bg-gradient-to-r from-purple-50 via-indigo-50 to-pink-50 border border-purple-200/90 rounded-2xl shadow-2xs">
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                <label class="text-xs font-bold text-purple-900 flex items-center">
                                    <span class="w-6 h-6 rounded-lg bg-purple-200 text-purple-800 flex items-center justify-center mr-2 text-xs font-black shadow-2xs">⬆️</span>
                                    อีโมจิ / ข้อความกำกับด้านบนของชั้น (เช่น ข้างตึก, ทิศ, วิว)
                                </label>
                                <div class="flex items-center gap-1 flex-wrap">
                                    <span class="text-[11px] text-gray-500 font-medium mr-1">เลือกด่วน:</span>
                                    ${['🌅', '☀️', '🌳', '🏊', '🚗', '🏢', '🚪', '⬅️', '➡️', '⬆️', '⬇️'].map(e => `
                                        <button type="button" onclick="_addEmojiToField('layoutTopEmoji', '${e}')" class="w-7 h-7 bg-white hover:bg-purple-100 rounded-lg border border-purple-200 text-sm flex items-center justify-center transition shadow-2xs active:scale-95">${e}</button>
                                    `).join('')}
                                </div>
                            </div>
                            <div class="flex gap-2">
                                <input type="text" id="layoutTopEmoji" value="${escapeHtml(st.topEmoji || '')}" placeholder="พิมพ์อีโมจิหรือข้อความ เช่น 🌅 ทิศตะวันออก / วิวสระว่ายน้ำ" class="flex-1 px-3.5 py-2 bg-white border border-purple-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium text-gray-800 shadow-2xs">
                                <button type="button" onclick="_clearEmojiField('layoutTopEmoji')" class="px-3 py-2 text-xs text-gray-500 hover:text-red-500 bg-white border border-gray-200 rounded-xl transition font-medium flex items-center gap-1 shadow-2xs" title="ล้างค่า"><i class="fa-solid fa-eraser"></i> ล้าง</button>
                            </div>
                        </div>

                        <!-- Layout Grid -->
                        ${renderRow(st.topRow, 'topRow', 'แถวบน (ฝั่งซ้าย/บน)', 'fa-arrow-up')}
                        ${renderRow(st.bottomRow, 'bottomRow', 'แถวล่าง (ฝั่งขวา/ล่าง)', 'fa-arrow-down')}

                        <!-- Bottom Emoji Bar -->
                        <div class="mt-3 mb-3 p-3.5 bg-gradient-to-r from-purple-50 via-indigo-50 to-pink-50 border border-purple-200/90 rounded-2xl shadow-2xs">
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                <label class="text-xs font-bold text-purple-900 flex items-center">
                                    <span class="w-6 h-6 rounded-lg bg-purple-200 text-purple-800 flex items-center justify-center mr-2 text-xs font-black shadow-2xs">⬇️</span>
                                    อีโมจิ / ข้อความกำกับด้านล่างของชั้น (เช่น ข้างตึก, ทิศ, ทางออก)
                                </label>
                                <div class="flex items-center gap-1 flex-wrap">
                                    <span class="text-[11px] text-gray-500 font-medium mr-1">เลือกด่วน:</span>
                                    ${['🌅', '☀️', '🌳', '🏊', '🚗', '🏢', '🚪', '⬅️', '➡️', '⬆️', '⬇️'].map(e => `
                                        <button type="button" onclick="_addEmojiToField('layoutBottomEmoji', '${e}')" class="w-7 h-7 bg-white hover:bg-purple-100 rounded-lg border border-purple-200 text-sm flex items-center justify-center transition shadow-2xs active:scale-95">${e}</button>
                                    `).join('')}
                                </div>
                            </div>
                            <div class="flex gap-2">
                                <input type="text" id="layoutBottomEmoji" value="${escapeHtml(st.bottomEmoji || '')}" placeholder="พิมพ์อีโมจิหรือข้อความ เช่น 🚗 ทางออกลานจอดรถ / สวน" class="flex-1 px-3.5 py-2 bg-white border border-purple-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium text-gray-800 shadow-2xs">
                                <button type="button" onclick="_clearEmojiField('layoutBottomEmoji')" class="px-3 py-2 text-xs text-gray-500 hover:text-red-500 bg-white border border-gray-200 rounded-xl transition font-medium flex items-center gap-1 shadow-2xs" title="ล้างค่า"><i class="fa-solid fa-eraser"></i> ล้าง</button>
                            </div>
                        </div>

                        <!-- Apply To All Floors Button -->
                        <div class="flex justify-end mb-4">
                            <button type="button" onclick="copyEmojisToAllFloors('${building}', '${sampleFloor}')" class="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs active:scale-95">
                                <i class="fa-solid fa-copy text-indigo-500"></i> คัดลอกอีโมจิคู่นี้ไปใช้กับทุกชั้นของตึก ${building}
                            </button>
                        </div>

                        <!-- Unplaced Rooms -->
                        ${unplaced.length > 0 ? `
                        <div class="mb-4">
                            <div class="text-sm font-bold text-red-500 mb-2 flex items-center"><i class="fa-solid fa-exclamation-triangle mr-2"></i>ห้องที่ยังไม่ได้จัด (${unplaced.length})</div>
                            <div class="flex flex-wrap gap-2 p-3 bg-red-50 rounded-xl border border-red-200">
                                ${unplaced.map(s => `
                                    <div class="bg-white border border-red-300 rounded-lg px-3 py-2 cursor-pointer hover:bg-purple-100 transition text-sm font-bold text-red-600" 
                                        draggable="true" 
                                        ondragstart="event.dataTransfer.setData('text/plain', JSON.stringify({suffix:'${s}',fromRow:'unplaced',fromIdx:-1}))"
                                        onclick="_layoutAddToRow('${s}', 'topRow', '${building}', '${sampleFloor}')">
                                        ${sampleFloor}${s}
                                    </div>
                                `).join('')}
                            </div>
                        </div>` : ''}

                        <!-- Legend -->
                        <div class="flex flex-wrap gap-4 text-xs text-gray-500 mt-4 border-t border-gray-100 pt-4">
                            <span><span class="inline-block w-3 h-3 bg-purple-100 border border-purple-300 rounded mr-1"></span>ห้องปกติ</span>
                            <span><span class="inline-block w-3 h-3 bg-amber-100 border border-amber-400 rounded mr-1"></span>ห้องสูท (2x)</span>
                            <span><span class="inline-block w-3 h-3 bg-gray-200 border border-gray-400 rounded mr-1"></span>บันได/ลิฟท์/ช่องว่าง</span>
                            <span><span class="inline-block w-3 h-3 bg-orange-100 border border-orange-400 rounded mr-1"></span>ร้านค้า</span>
                            <span><span class="inline-block w-3 h-3 bg-teal-100 border border-teal-400 rounded mr-1"></span>ห้องรับรอง</span>
                            <span><span class="inline-block w-3 h-3 bg-blue-100 border border-blue-400 rounded mr-1"></span>กำหนดเอง</span>
                            <span>💡 ลากห้องเพื่อจัดลำดับ | กดปุ่มบนห้องเพื่อตั้งค่า</span>
                        </div>

                        <!-- Action Buttons -->
                        <div class="mt-6 flex justify-between items-center pt-4 border-t border-gray-100">
                            <div>
                                ${(STATE.layouts[building] && STATE.layouts[building][sampleFloor]) ? `<button onclick="deleteFloorLayout('${building}', '${sampleFloor}')" class="text-red-500 hover:text-red-700 text-sm flex items-center"><i class="fa-solid fa-trash-can mr-2"></i>ลบ Layout ชั้นนี้</button>` : ''}
                            </div>
                            <button onclick="saveLayoutConfig('${building}', '${sampleFloor}')" class="bg-purple-600 text-white px-6 py-2.5 rounded-xl hover:bg-purple-700 transition shadow-lg flex items-center font-bold"><i class="fa-solid fa-save mr-2"></i> บันทึก Layout ชั้น ${sampleFloor}</button>
                        </div>
                    </div>
                </div>`;
            document.getElementById('mainContent').innerHTML = html;
        }

        // Layout Editor Helper Functions
        function _layoutHandleDrop(event, targetRow, building, floor) {
            event.preventDefault();
            event.currentTarget.classList.remove('border-purple-400', 'bg-purple-50');
            try {
                const data = JSON.parse(event.dataTransfer.getData('text/plain'));
                const st = _layoutDesignerState;
                if (data.fromRow === 'topRow') st.topRow.splice(data.fromIdx, 1);
                else if (data.fromRow === 'bottomRow') st.bottomRow.splice(data.fromIdx, 1);
                st[targetRow].push(data.suffix);
                _refreshLayoutDesigner(building, floor);
            } catch (e) { console.error(e); }
        }

        function _layoutMoveToOtherRow(suffix, currentRow, idx, building, floor) {
            const st = _layoutDesignerState;
            st[currentRow].splice(idx, 1);
            const otherRow = currentRow === 'topRow' ? 'bottomRow' : 'topRow';
            st[otherRow].push(suffix);
            _refreshLayoutDesigner(building, floor);
        }

        function _layoutRemoveItem(rowName, idx, building, floor) {
            const st = _layoutDesignerState;
            const removed = st[rowName].splice(idx, 1)[0];
            if (removed && removed.startsWith('_')) {
                st.specials = st.specials.filter(s => s.id !== removed);
            }
            st.suites = st.suites.filter(s => s !== removed);
            _refreshLayoutDesigner(building, floor);
        }

        function _layoutToggleSuite(suffix, building, floor) {
            const st = _layoutDesignerState;
            if (st.suites.includes(suffix)) {
                st.suites = st.suites.filter(s => s !== suffix);
            } else {
                st.suites.push(suffix);
            }
            _refreshLayoutDesigner(building, floor);
        }

        function _layoutAddSpecial(type, building, floor) {
            const st = _layoutDesignerState;
            const icons = { stairs: 'fa-stairs', elevator: 'fa-elevator', gap: 'fa-grip-lines-vertical', store: 'fa-store', lounge: 'fa-couch', custom: 'fa-pen' };
            const labels = { stairs: 'บันได', elevator: 'ลิฟท์', gap: 'ช่องว่าง', store: 'ร้านค้า', lounge: 'ห้องรับรอง', custom: 'กำหนดเอง' };
            let label = labels[type] || type;
            let icon = icons[type] || 'fa-question';
            if (type === 'custom') {
                _showCustomLabelModal(building, floor);
                return;
            }
            const id = `_${type}_${Date.now()}`;
            st.specials.push({ id, type, label, icon });
            st.bottomRow.push(id);
            _refreshLayoutDesigner(building, floor);
        }

        function _showCustomLabelModal(building, floor) {
            const existing = document.getElementById('customLabelModal');
            if (existing) existing.remove();
            const html = `
                <div id="customLabelModal" class="fixed inset-0 bg-gray-900/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm" onclick="if(event.target===this) _closeCustomLabelModal()">
                    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden fade-in-up">
                        <div class="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white">
                            <div class="flex items-center justify-between">
                                <div class="flex items-center">
                                    <div class="bg-white/20 p-2.5 rounded-xl mr-3">
                                        <i class="fa-solid fa-pen text-lg"></i>
                                    </div>
                                    <div>
                                        <h3 class="font-bold text-lg">ช่องกำหนดเอง</h3>
                                        <p class="text-blue-100 text-xs">ระบุชื่อที่ต้องการแสดงบนผัง</p>
                                    </div>
                                </div>
                                <button onclick="_closeCustomLabelModal()" class="text-white/70 hover:text-white transition rounded-full w-8 h-8 flex items-center justify-center hover:bg-white/10"><i class="fa-solid fa-times"></i></button>
                            </div>
                        </div>
                        <div class="p-6">
                            <label class="block text-sm font-bold text-gray-700 mb-2">ชื่อช่อง</label>
                            <input type="text" id="customLabelInput" class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-base focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition placeholder-gray-400 font-medium" placeholder="เช่น ห้องพักผ่อน, ห้องน้ำ, ห้องเก็บของ" autofocus>
                            <div class="flex gap-3 mt-5">
                                <button onclick="_closeCustomLabelModal()" class="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition font-medium text-sm">ยกเลิก</button>
                                <button onclick="_confirmCustomLabel('${building}', '${floor}')" class="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition font-bold text-sm shadow-lg shadow-blue-200 flex items-center justify-center"><i class="fa-solid fa-check mr-2"></i>เพิ่มช่อง</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', html);
            setTimeout(() => document.getElementById('customLabelInput').focus(), 100);
            document.getElementById('customLabelInput').addEventListener('keydown', (e) => {
                if (e.key === 'Enter') _confirmCustomLabel(building, floor);
                if (e.key === 'Escape') _closeCustomLabelModal();
            });
        }

        function _closeCustomLabelModal() {
            const el = document.getElementById('customLabelModal');
            if (el) el.remove();
        }

        function _confirmCustomLabel(building, floor) {
            const input = document.getElementById('customLabelInput');
            const label = input ? input.value.trim() : '';
            if (!label) {
                input.classList.add('border-red-400', 'ring-4', 'ring-red-100');
                input.focus();
                setTimeout(() => input.classList.remove('border-red-400', 'ring-4', 'ring-red-100'), 1500);
                return;
            }
            _closeCustomLabelModal();
            const st = _layoutDesignerState;
            const id = `_custom_${Date.now()}`;
            st.specials.push({ id, type: 'custom', label, icon: 'fa-pen' });
            st.bottomRow.push(id);
            _refreshLayoutDesigner(building, floor);
        }

        function _layoutAddToRow(suffix, rowName, building, floor) {
            _layoutDesignerState[rowName].push(suffix);
            _refreshLayoutDesigner(building, floor);
        }

        function _refreshLayoutDesigner(building, floor) {
            const floorRooms = STATE.data.filter(r => {
                const info = parseRoomInfo(r.roomNo);
                return info.building === building && info.floor == floor;
            });
            floorRooms.sort((a, b) => parseInt(parseRoomInfo(a.roomNo).roomIndex) - parseInt(parseRoomInfo(b.roomNo).roomIndex));
            const roomSuffixes = floorRooms.map(r => {
                const info = parseRoomInfo(r.roomNo);
                return { suffix: String(info.roomIndex).padStart(2, '0'), roomNo: r.roomNo, status: r.status };
            });
            _renderLayoutDesignerUI(building, floor, roomSuffixes);
        }

        function saveLayoutConfig(building, floor) {
            const floorKey = String(floor);
            const topInput = document.getElementById('layoutTopEmoji');
            const bottomInput = document.getElementById('layoutBottomEmoji');
            if (topInput) _layoutDesignerState.topEmoji = topInput.value.trim();
            if (bottomInput) _layoutDesignerState.bottomEmoji = bottomInput.value.trim();
            const floorLayout = JSON.parse(JSON.stringify(_layoutDesignerState));
            if (!STATE.layouts[building]) STATE.layouts[building] = {};
            STATE.layouts[building][floorKey] = floorLayout;
            const fullBuildingLayout = JSON.parse(JSON.stringify(STATE.layouts[building]));
            showLoading(true);
            callApi('saveLayout', { project: STATE.currentProject, building, layout: fullBuildingLayout }).then(res => {
                showLoading(false);
                if (res.success) {
                    showToast('Success', `บันทึก Layout ตึก ${building} ชั้น ${floor} เรียบร้อย`, 'success');
                    renderBuildingFloors(building);
                } else {
                    showToast('Error', res.message, 'error');
                }
            });
        }

        function deleteFloorLayout(building, floor) {
            const floorKey = String(floor);
            if (!confirm(`ยืนยันการลบ Layout ตึก ${building} ชั้น ${floor}?`)) return;
            if (STATE.layouts[building]) {
                delete STATE.layouts[building][floorKey];
                if (Object.keys(STATE.layouts[building]).length === 0) {
                    delete STATE.layouts[building];
                    showLoading(true);
                    callApi('deleteLayout', { project: STATE.currentProject, building }).then(res => {
                        showLoading(false);
                        if (res.success) showToast('Success', 'ลบ Layout เรียบร้อย', 'success');
                        renderBuildingFloors(building);
                    });
                } else {
                    showLoading(true);
                    callApi('saveLayout', { project: STATE.currentProject, building, layout: JSON.parse(JSON.stringify(STATE.layouts[building])) }).then(res => {
                        showLoading(false);
                        if (res.success) showToast('Success', `ลบ Layout ชั้น ${floor} เรียบร้อย`, 'success');
                        renderBuildingFloors(building);
                    });
                }
            }
        }

        function deleteAllBuildingLayouts(building) {
            if (!confirm(`ยืนยันการลบ Layout ทั้งหมดของตึก ${building}?`)) return;
            showLoading(true);
            callApi('deleteLayout', { project: STATE.currentProject, building }).then(res => {
                showLoading(false);
                if (res.success) {
                    delete STATE.layouts[building];
                    showToast('Success', `ลบ Layout ตึก ${building} ทั้งหมดเรียบร้อย`, 'success');
                    renderBuildingFloors(building);
                }
            });
        }

        // Apply Layout Template when rendering room list floors
        
        function _addEmojiToField(fieldId, emoji) {
            const input = document.getElementById(fieldId);
            if (!input) return;
            input.value = (input.value ? input.value + ' ' : '') + emoji;
            input.focus();
        }

        function _clearEmojiField(fieldId) {
            const input = document.getElementById(fieldId);
            if (!input) return;
            input.value = '';
            input.focus();
        }

        function copyEmojisToAllFloors(building, currentFloor) {
            const topInput = document.getElementById('layoutTopEmoji');
            const bottomInput = document.getElementById('layoutBottomEmoji');
            const topEmoji = topInput ? topInput.value.trim() : (_layoutDesignerState.topEmoji || '');
            const bottomEmoji = bottomInput ? bottomInput.value.trim() : (_layoutDesignerState.bottomEmoji || '');

            if (!topEmoji && !bottomEmoji) {
                showToast('แจ้งเตือน', 'กรุณาระบุอีโมจิด้านบนหรือด้านล่างก่อนคัดลอก', 'error');
                return;
            }

            const buildingRooms = STATE.data.filter(r => parseRoomInfo(r.roomNo).building === building);
            const floors = [...new Set(buildingRooms.map(r => parseRoomInfo(r.roomNo).floor))].sort((a, b) => Number(a) - Number(b));

            showConfirmModal(
                'คัดลอกอีโมจิไปทุกชั้น',
                `ต้องการใช้อีโมจิด้านบน "${topEmoji || '-'}" และด้านล่าง "${bottomEmoji || '-'}" กับทั้ง ${floors.length} ชั้นของตึก ${building} ใช่หรือไม่?`,
                async () => {
                    if (!STATE.layouts[building]) STATE.layouts[building] = {};

                    floors.forEach(f => {
                        const floorKey = String(f);
                        if (!STATE.layouts[building][floorKey]) {
                            const fRooms = buildingRooms.filter(r => parseRoomInfo(r.roomNo).floor === f);
                            fRooms.sort((a, b) => parseInt(parseRoomInfo(a.roomNo).roomIndex) - parseInt(parseRoomInfo(b.roomNo).roomIndex));
                            const rSuffixes = fRooms.map(r => String(parseRoomInfo(r.roomNo).roomIndex).padStart(2, '0'));
                            const half = Math.ceil(rSuffixes.length / 2);
                            STATE.layouts[building][floorKey] = {
                                topRow: rSuffixes.slice(0, half),
                                bottomRow: rSuffixes.slice(half).reverse(),
                                suites: [],
                                specials: [],
                                topEmoji: topEmoji,
                                bottomEmoji: bottomEmoji
                            };
                        } else {
                            STATE.layouts[building][floorKey].topEmoji = topEmoji;
                            STATE.layouts[building][floorKey].bottomEmoji = bottomEmoji;
                        }
                    });

                    _layoutDesignerState.topEmoji = topEmoji;
                    _layoutDesignerState.bottomEmoji = bottomEmoji;

                    showLoading(true);
                    callApi('saveLayout', { project: STATE.currentProject, building, layout: STATE.layouts[building] }).then(res => {
                        showLoading(false);
                        if (res.success) {
                            showToast('Success', `คัดลอกอีโมจิไปยังทุกชั้นของตึก ${building} เรียบร้อย`, 'success');
                            renderBuildingFloors(building);
                        } else {
                            showToast('Error', res.message, 'error');
                        }
                    });
                }
            );
        }

        function applyLayoutTemplate(template, floorRooms, floorNum) {
            const roomMap = {};
            floorRooms.forEach(r => {
                const suffix = String(parseRoomInfo(r.roomNo).roomIndex).padStart(2, '0');
                roomMap[suffix] = r;
            });

            const processRow = (rowItems) => {
                const result = [];
                rowItems.forEach(suffix => {
                    if (suffix.startsWith('_')) {
                        // Special item
                        const special = template.specials.find(s => s.id === suffix);
                        result.push({
                            _isSpecial: true,
                            _specialType: special ? special.type : '',
                            _specialLabel: special ? special.label : '?',
                            _specialIcon: special ? special.icon : 'fa-question',
                            _isSuite: false
                        });
                    } else if (roomMap[suffix]) {
                        const room = { ...roomMap[suffix] };
                        room._isSuite = template.suites.includes(suffix);
                        room._isSpecial = false;
                        result.push(room);
                    }
                });
                return result;
            };

            return {
                topRow: processRow(template.topRow),
                bottomRow: processRow(template.bottomRow),
                topEmoji: template.topEmoji || '',
                bottomEmoji: template.bottomEmoji || ''
            };
        }

        // --- Room Statuses Settings ---
        function renderSettingsRoomStatuses() {
            STATE.currentView = 'settings_room_statuses';
            let statuses = STATE.projectRoomStatuses || [];
            
            // If empty, we can show some defaults that can be overridden
            const hasCustoms = statuses.length > 0;
            
            let html = `
                <div class="max-w-2xl mx-auto p-4 sm:p-6 fade-in-up pb-24">
                    <button onclick="renderSettings()" class="mb-6 text-gray-500 hover:text-emerald-600 flex items-center text-sm font-semibold transition-colors"><i class="fa-solid fa-arrow-left mr-2"></i> กลับไปหน้าตั้งค่ารวม</button>
                    
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <h2 class="text-3xl font-bold text-[#1D1D1F] tracking-tight flex items-center">
                            <div class="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mr-3 shadow-sm border border-emerald-100/50">
                                <i class="fa-solid fa-palette text-emerald-500 text-lg"></i>
                            </div>
                            จัดการสถานะห้องพัก
                        </h2>
                        <button onclick="openRoomStatusModal()" class="px-5 py-2.5 bg-emerald-600 text-white font-semibold rounded-xl shadow-[0_4px_12px_rgba(16,185,129,0.3)] hover:bg-emerald-700 hover:shadow-[0_6px_16px_rgba(16,185,129,0.4)] transition-all active:scale-[0.98] text-sm flex items-center">
                            <i class="fa-solid fa-plus mr-2"></i> เพิ่มสถานะใหม่
                        </button>
                    </div>

                    ${!hasCustoms ? `
                    <div class="bg-blue-50 text-blue-700 p-4 rounded-xl mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm">
                        <div class="flex items-start gap-3">
                            <i class="fa-solid fa-info-circle mt-0.5 text-blue-500 text-base"></i>
                            <div>
                                <strong>ยังไม่มีการตั้งค่าสถานะที่กำหนดเองสำหรับโครงการนี้</strong><br>
                                ระบบจะใช้สถานะพื้นฐานชั่วคราว หากต้องการเริ่มปรับแต่งสถานะ คุณสามารถกดโหลดสถานะเริ่มต้นเพื่อแก้ไขหรือลบสถานะที่ไม่ต้องการได้
                            </div>
                        </div>
                        <button onclick="loadDefaultRoomStatuses()" class="px-3.5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition text-xs whitespace-nowrap shadow-sm flex items-center">
                            <i class="fa-solid fa-download mr-1.5"></i> โหลดสถานะเริ่มต้น
                        </button>
                    </div>` : ''}

                    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                        ${statuses.map(s => {
                            let colorStyle = '';
                            let tailwindClass = 'bg-gray-100 text-gray-700';
                            
                            if (s.colorType === 'hex') {
                                colorStyle = `background-color: ${s.color}; color: white;`;
                                tailwindClass = '';
                            } else {
                                tailwindClass = `bg-${s.color}-500 text-white`;
                            }

                            return `
                                <div class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition">
                                    <div class="flex items-center justify-between mb-4">
                                        <div class="flex items-center gap-3">
                                            <div class="w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${tailwindClass}" style="${colorStyle}">
                                                <i class="fa-solid fa-tag"></i>
                                            </div>
                                            <h3 class="font-bold text-gray-800 text-lg">${s.name}</h3>
                                        </div>
                                    </div>
                                    <div class="text-xs text-gray-500 mb-4 bg-gray-50 px-2 py-1 rounded inline-block w-max">
                                        ${s.colorType === 'hex' ? `Custom HEX: ${s.color}` : `Tailwind: ${s.color}`}
                                    </div>
                                    <div class="flex justify-end gap-2 border-t border-gray-50 pt-3">
                                        <button onclick="openRoomStatusModal('${s.name}')" class="px-3 py-1.5 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition text-xs font-semibold">แก้ไข</button>
                                        <button onclick="deleteRoomStatus('${s.name}')" class="px-3 py-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100 transition text-xs font-semibold">ลบ</button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
            document.getElementById('mainContent').innerHTML = html;
        }

        function openRoomStatusModal(statusName = null) {
            let isEdit = !!statusName;
            let name = '', colorType = 'predefined', color = 'emerald';
            
            if (isEdit) {
                const s = STATE.projectRoomStatuses.find(x => x.name === statusName);
                if (s) {
                    name = s.name;
                    colorType = s.colorType || 'predefined';
                    color = s.color;
                }
            }

            const colorOptions = ['red', 'orange', 'yellow', 'emerald', 'cyan', 'blue', 'indigo', 'purple', 'pink', 'gray'];

            const modalHtml = `
                <div id="roomStatusModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
                    <div class="bg-white rounded-2xl shadow-2xl w-[450px] max-w-[90vw] overflow-hidden transform transition-all animate-slide-up">
                        <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 class="text-xl font-bold text-gray-800 flex items-center">
                                ${isEdit ? '<i class="fa-solid fa-pen-to-square text-emerald-500 mr-3"></i> แก้ไขสถานะ' : '<i class="fa-solid fa-plus text-emerald-500 mr-3"></i> เพิ่มสถานะใหม่'}
                            </h3>
                            <button onclick="closeRoomStatusModal()" class="text-gray-500 hover:text-gray-600 hover:bg-gray-100 w-8 h-8 rounded-full flex items-center justify-center transition-colors">
                                <i class="fa-solid fa-xmark text-lg"></i>
                            </button>
                        </div>
                        
                        <div class="p-6 space-y-4">
                            <input type="hidden" id="rsOriginalName" value="${name}">
                            
                            <div>
                                <label class="block text-sm font-bold text-gray-700 mb-1.5">ชื่อสถานะ <span class="text-red-500">*</span></label>
                                <input type="text" id="rsName" value="${name}" class="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-medium text-gray-800" placeholder="เช่น VIP, ซ่อมด่วน">
                            </div>

                            <div>
                                <label class="block text-sm font-bold text-gray-700 mb-1.5">รูปแบบสี</label>
                                <div class="flex gap-4">
                                    <label class="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" name="rsColorType" value="predefined" ${colorType === 'predefined' ? 'checked' : ''} onchange="toggleColorType('predefined')" class="text-emerald-600 focus:ring-emerald-500">
                                        <span class="text-sm">สีมาตรฐาน</span>
                                    </label>
                                    <label class="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" name="rsColorType" value="hex" ${colorType === 'hex' ? 'checked' : ''} onchange="toggleColorType('hex')" class="text-emerald-600 focus:ring-emerald-500">
                                        <span class="text-sm">ระบุ Hex Code เอง</span>
                                    </label>
                                </div>
                            </div>

                            <div id="rsPredefinedWrapper" class="${colorType === 'predefined' ? '' : 'hidden'}">
                                <label class="block text-sm font-bold text-gray-700 mb-2">เลือกสี</label>
                                <div class="flex flex-wrap gap-2">
                                    ${colorOptions.map(c => `
                                        <label class="cursor-pointer relative">
                                            <input type="radio" name="rsColorPredefined" value="${c}" class="peer sr-only" ${(colorType==='predefined' && color===c) ? 'checked' : ''}>
                                            <div class="w-8 h-8 rounded-full bg-${c}-500 peer-checked:ring-4 peer-checked:ring-gray-300 peer-checked:ring-offset-2 transition-all shadow-sm"></div>
                                        </label>
                                `).join('')}
                                </div>
                            </div>

                            <div id="rsHexWrapper" class="${colorType === 'hex' ? '' : 'hidden'}">
                                <label class="block text-sm font-bold text-gray-700 mb-1.5">HTML Hex Code</label>
                                <div class="flex items-center gap-3">
                                    <input type="color" id="rsColorPicker" value="${colorType === 'hex' ? color : '#10b981'}" class="w-12 h-12 rounded cursor-pointer border-0 p-0" oninput="document.getElementById('rsColorHex').value = this.value">
                                    <input type="text" id="rsColorHex" value="${colorType === 'hex' ? color : '#10b981'}" class="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none" oninput="if(this.value.match(/^#[0-9a-fA-F]{6}$/)) document.getElementById('rsColorPicker').value = this.value" placeholder="#RRGGBB">
                                </div>
                            </div>
                        </div>
                        
                        <div class="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                            <button onclick="closeRoomStatusModal()" class="px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-200 rounded-xl transition-colors">ยกเลิก</button>
                            <button onclick="saveRoomStatusSettings()" class="px-6 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-[0_4px_12px_rgba(16,185,129,0.2)] transition-all flex items-center active:scale-[0.98]">
                                <i class="fa-solid fa-save mr-2"></i> บันทึก
                            </button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            // Default check for predefined if adding new
            if (!isEdit) {
                const firstColorRadio = document.querySelector('input[name="rsColorPredefined"]');
                if (firstColorRadio) firstColorRadio.checked = true;
            }
        }

        function toggleColorType(type) {
            document.getElementById('rsPredefinedWrapper').classList[type === 'predefined' ? 'remove' : 'add']('hidden');
            document.getElementById('rsHexWrapper').classList[type === 'hex' ? 'remove' : 'add']('hidden');
        }

        function closeRoomStatusModal() {
            const modal = document.getElementById('roomStatusModal');
            if (modal) modal.remove();
        }

        function saveRoomStatusSettings() {
            const originalName = document.getElementById('rsOriginalName').value;
            const name = document.getElementById('rsName').value.trim();
            const colorType = document.querySelector('input[name="rsColorType"]:checked').value;
            let color = '';

            if (colorType === 'predefined') {
                const checkedColor = document.querySelector('input[name="rsColorPredefined"]:checked');
                if (checkedColor) color = checkedColor.value;
                else color = 'gray';
            } else {
                color = document.getElementById('rsColorHex').value.trim();
                // Validate Hex
                if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
                    showToast('Invalid Hex', 'กรุณาระบุ Hex code ให้ถูกต้อง (เช่น #FF0000)', 'error');
                    return;
                }
            }

            if (!name) {
                showToast('ข้อมูลไม่ครบ', 'กรุณาระบุชื่อสถานะ', 'error');
                return;
            }

            // Check duplicates in THIS project
            const project = STATE.currentProject;
            if (name !== originalName && STATE.projectRoomStatuses.some(s => s.name === name)) {
                showToast('ข้อมูลซ้ำ', 'สถานะนี้มีอยู่แล้ว', 'error');
                return;
            }

            const newStatus = { project, name, colorType, color };
            let updated = [...STATE.allRoomStatuses];

            if (originalName) {
                const index = updated.findIndex(s => s.project === project && s.name === originalName);
                if (index !== -1) updated[index] = newStatus;
            } else {
                updated.push(newStatus);
            }

            showLoading(true);
            callApi('saveRoomStatuses', { statuses: updated }).then(res => {
                showLoading(false);
                if (res.success) {
                    STATE.allRoomStatuses = updated;
                    STATE.projectRoomStatuses = updated.filter(s => s.project === project);
                    closeRoomStatusModal();
                    renderSettingsRoomStatuses();
                    showToast('สำเร็จ', 'บันทึกสถานะเรียบร้อย', 'success');
                } else {
                    showToast('Error', res.message || 'ไม่สามารถบันทึกสถานะได้', 'error');
                }
            });
        }

        function deleteRoomStatus(name) {
            if (!confirm(`ยืนยันการลบสถานะ "${name}" ใช่หรือไม่?`)) return;
            
            const project = STATE.currentProject;
            const updated = STATE.allRoomStatuses.filter(s => !(s.project === project && s.name === name));
            
            showLoading(true);
            callApi('saveRoomStatuses', { statuses: updated }).then(res => {
                showLoading(false);
                if (res.success) {
                    STATE.allRoomStatuses = updated;
                    STATE.projectRoomStatuses = updated.filter(s => s.project === project);

                    // Clean up cardOrder if the deleted status was in cardOrder
                    if (STATE.cardOrder && Array.isArray(STATE.cardOrder[project])) {
                        const cleanedOrder = STATE.cardOrder[project].filter(id => id !== name && (name !== 'ห้องจอง' || id !== 'reserved'));
                        if (cleanedOrder.length !== STATE.cardOrder[project].length) {
                            STATE.cardOrder[project] = cleanedOrder;
                            callApi('saveCardOrder', { project, order: cleanedOrder }, { silent: true });
                        }
                    }

                    renderSettingsRoomStatuses();
                    showToast('ลบสำเร็จ', 'ลบสถานะเรียบร้อย', 'success');
                } else {
                    showToast('Error', res.message || 'ไม่สามารถลบสถานะได้', 'error');
                }
            }).catch(err => {
                showLoading(false);
                showToast('Error', err.message, 'error');
            });
        }

        function loadDefaultRoomStatuses() {
            const project = STATE.currentProject;
            if (!project) return;
            if (!confirm('ต้องการโหลดชุดสถานะเริ่มต้น (ว่าง, ไม่ว่าง, จอง, คืนประกัน, ตัดหนี, ปรับปรุง) สำหรับโครงการนี้ใช่หรือไม่?')) return;

            const defaults = [
                { name: 'ห้องว่าง', colorType: 'predefined', color: 'emerald' },
                { name: 'ไม่ว่าง', colorType: 'predefined', color: 'red' },
                { name: 'ห้องจอง', colorType: 'predefined', color: 'yellow' },
                { name: 'ห้องออกคืนประกัน', colorType: 'predefined', color: 'cyan' },
                { name: 'ห้องตัดหนี', colorType: 'predefined', color: 'purple' },
                { name: 'ปรับปรุง', colorType: 'predefined', color: 'gray' }
            ].map(d => ({ project, ...d }));

            const otherProjects = (STATE.allRoomStatuses || []).filter(s => s.project !== project);
            const updated = [...otherProjects, ...defaults];

            showLoading(true);
            callApi('saveRoomStatuses', { statuses: updated }).then(res => {
                showLoading(false);
                if (res.success) {
                    STATE.allRoomStatuses = updated;
                    STATE.projectRoomStatuses = defaults;
                    renderSettingsRoomStatuses();
                    showToast('สำเร็จ', 'โหลดสถานะเริ่มต้นเรียบร้อย', 'success');
                } else {
                    showToast('Error', res.message || 'ไม่สามารถโหลดสถานะได้', 'error');
                }
            }).catch(err => {
                showLoading(false);
                showToast('Error', err.message, 'error');
            });
        }

        // =====================================================
        // --- Summary Cards Settings (การ์ดสรุปยอดรวม) ---
        // =====================================================

        function renderSettingsSummaryCards(targetProject = null) {
            STATE.currentView = 'settings_summary_cards';
            const project = targetProject || (document.getElementById('sc_project_select') && document.getElementById('sc_project_select').value) || STATE.currentProject;

            if (!project) return showToast('Error', 'กรุณาเลือกโครงการก่อน');

            // Available projects for dropdown
            const projects = (STATE.user && STATE.user.projects && STATE.user.projects.length > 0) ? STATE.user.projects : (typeof PROJECTS !== 'undefined' ? PROJECTS : [project]);

            // Filter summary cards for this project
            const cards = (STATE.summaryCards || []).filter(c => c.project === project);

            let html = `
                <div class="max-w-2xl mx-auto p-4 sm:p-6 fade-in-up pb-24">
                    <button onclick="renderSettings()" class="mb-6 text-gray-500 hover:text-teal-600 flex items-center text-sm font-semibold transition-colors"><i class="fa-solid fa-arrow-left mr-2"></i> กลับไปหน้าตั้งค่ารวม</button>
                    
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <div>
                            <h2 class="text-3xl font-bold text-[#1D1D1F] tracking-tight flex items-center">
                                <div class="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center mr-3 shadow-sm border border-teal-100/50">
                                    <i class="fa-solid fa-calculator text-teal-600 text-lg"></i>
                                </div>
                                การ์ดสรุปยอดรวม (Summary Cards)
                            </h2>
                            <p class="text-sm text-gray-500 mt-1 ml-13">รวมหลายสถานะห้องเข้าด้วยกัน เช่น การ์ด "ห้องว่างรวม" (ว่าง + ตัดหนี + ออกคืน + ปรับปรุง + ส่งซ่อม)</p>
                        </div>

                        <div class="flex items-center gap-3 w-full md:w-auto">
                            <!-- Project Select -->
                            <div class="flex items-center bg-white border border-gray-200 rounded-xl px-3 py-1.5 shadow-sm">
                                <span class="text-xs font-bold text-gray-500 mr-2 uppercase">โครงการ:</span>
                                <select id="sc_project_select" onchange="renderSettingsSummaryCards(this.value)" class="text-sm font-bold text-gray-700 bg-transparent border-0 outline-none cursor-pointer">
                                    ${projects.map(p => `<option value="${p}" ${p === project ? 'selected' : ''}>${p}</option>`).join('')}
                                </select>
                            </div>

                            <button onclick="openSummaryCardModal()" class="px-5 py-2.5 bg-teal-600 text-white font-semibold rounded-xl shadow-[0_4px_12px_rgba(13,148,136,0.3)] hover:bg-teal-700 hover:shadow-[0_6px_16px_rgba(13,148,136,0.4)] transition-all active:scale-[0.98] text-sm flex items-center shrink-0">
                                <i class="fa-solid fa-plus mr-2"></i> เพิ่มการ์ดสรุปยอด
                            </button>
                        </div>
                    </div>

                    ${cards.length === 0 ? `
                        <div class="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
                            <div class="w-16 h-16 rounded-2xl bg-teal-50 text-teal-500 mx-auto flex items-center justify-center text-2xl mb-4">
                                <i class="fa-solid fa-calculator"></i>
                            </div>
                            <h3 class="text-lg font-bold text-gray-800 mb-2">ยังไม่มีการ์ดสรุปยอดในโครงการ ${project}</h3>
                            <p class="text-sm text-gray-500 max-w-md mx-auto mb-6">สร้างการ์ดที่รวมหลายสถานะเข้าด้วยกัน เช่น "ห้องว่างรวม" เพื่อดูยอดรวมของห้องว่าง ตัดหนี ออกคืน ปรับปรุง และส่งซ่อม ในจุดเดียว</p>
                            <button onclick="openSummaryCardModal()" class="px-5 py-2.5 bg-teal-600 text-white font-semibold rounded-xl shadow hover:bg-teal-700 transition text-sm inline-flex items-center">
                                <i class="fa-solid fa-plus mr-2"></i> สร้างการ์ดใบแรก
                            </button>
                        </div>
                    ` : `
                        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
                            ${cards.map(c => {
                                const isHex = c.colorType === 'hex';
                                const colorStyle = isHex ? `background-color: ${c.color}; color: white;` : '';
                                const bgClass = isHex ? '' : `bg-${c.color}-500 text-white`;
                                const isEnabled = c.enabled !== false;

                                return `
                                    <div class="bg-white rounded-2xl p-6 shadow-sm border ${isEnabled ? 'border-gray-100' : 'border-dashed border-gray-300 opacity-75'} hover:shadow-md transition-all flex flex-col justify-between">
                                        <div>
                                            <div class="flex items-start justify-between mb-4">
                                                <div class="flex items-center gap-3">
                                                    <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${bgClass}" style="${colorStyle}">
                                                        <i class="fa-solid ${c.icon || 'fa-layer-group'} text-xl"></i>
                                                    </div>
                                                    <div>
                                                        <div class="flex items-center gap-2">
                                                            <h3 class="font-bold text-gray-800 text-lg">${c.title}</h3>
                                                            <span class="text-[11px] font-bold px-2 py-0.5 rounded-full ${isEnabled ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-gray-100 text-gray-500'}">${isEnabled ? 'แสดงบน Dashboard' : 'ซ่อนอยู่'}</span>
                                                        </div>
                                                        <span class="text-xs text-gray-500">รวมทั้งหมด ${c.statuses.length} สถานะ</span>
                                                    </div>
                                                </div>

                                                <!-- Enable/Disable Switch -->
                                                <label class="relative inline-flex items-center cursor-pointer select-none">
                                                    <input type="checkbox" ${isEnabled ? 'checked' : ''} onchange="toggleSummaryCardEnabled('${c.id}')" class="sr-only peer">
                                                    <div class="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-600"></div>
                                                </label>
                                            </div>

                                            <!-- Status Badges -->
                                            <div class="mb-4">
                                                <div class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">สถานะที่นำมารวม:</div>
                                                <div class="flex flex-wrap gap-1.5">
                                                    ${c.statuses.map(st => `
                                                        <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200/60">
                                                            <i class="fa-solid fa-check text-[11px] text-teal-600 mr-1.5"></i> ${st}
                                                        </span>
                                                    `).join('')}
                                                </div>
                                            </div>
                                        </div>

                                        <div class="flex justify-end gap-2 border-t border-gray-50 pt-4 mt-2">
                                            <button onclick="openSummaryCardModal('${c.id}')" class="px-3.5 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-xs font-semibold flex items-center">
                                                <i class="fa-solid fa-pen mr-1.5"></i> แก้ไข
                                            </button>
                                            <button onclick="deleteSummaryCardConfig('${c.id}')" class="px-3.5 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-xs font-semibold flex items-center">
                                                <i class="fa-solid fa-trash mr-1.5"></i> ลบ
                                            </button>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    `}
                </div>
            `;
            document.getElementById('mainContent').innerHTML = html;
        }

        function openSummaryCardModal(cardId = null) {
            const project = (document.getElementById('sc_project_select') && document.getElementById('sc_project_select').value) || STATE.currentProject;
            const existing = cardId ? (STATE.summaryCards || []).find(c => c.id === cardId) : null;
            const isEdit = !!existing;

            const title = existing ? existing.title : '';
            const colorType = existing ? (existing.colorType || 'predefined') : 'predefined';
            const color = existing ? existing.color : 'teal';
            const icon = existing ? (existing.icon || 'fa-layer-group') : 'fa-layer-group';
            const selectedStatuses = existing ? (existing.statuses || []) : ['ห้องว่าง', 'ห้องตัดหนี', 'ห้องออกคืนประกัน', 'ปรับปรุง', 'ส่งห้องซ่อม'];
            const enabled = existing ? (existing.enabled !== false) : true;

            // Get all unique room statuses available for this project
            const statusNamesSet = new Set();
            if (STATE.projectRoomStatuses && STATE.projectRoomStatuses.length > 0) {
                STATE.projectRoomStatuses.forEach(s => statusNamesSet.add(s.name));
            } else {
                ['ห้องว่าง', 'ไม่ว่าง', 'ห้องจอง', 'ห้องตัดหนี', 'ห้องออกคืนประกัน', 'ปรับปรุง'].forEach(s => statusNamesSet.add(s));
            }
            if (STATE.data && STATE.data.length > 0) {
                STATE.data.forEach(r => { if (r.status) statusNamesSet.add(r.status); });
            }
            const allAvailableStatuses = Array.from(statusNamesSet).filter(Boolean);

            const colorOptions = ['teal', 'emerald', 'blue', 'indigo', 'purple', 'rose', 'amber', 'orange', 'cyan', 'gray'];
            const iconOptions = ['fa-layer-group', 'fa-door-open', 'fa-calculator', 'fa-boxes-stacked', 'fa-warehouse', 'fa-chart-pie', 'fa-wrench', 'fa-bell', 'fa-bolt', 'fa-circle-check'];

            const modalHtml = `
                <div id="summaryCardModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
                    <div class="bg-white rounded-2xl shadow-2xl w-[520px] max-w-full max-h-[92vh] flex flex-col overflow-hidden transform transition-all animate-slide-up">
                        <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 shrink-0">
                            <h3 class="text-xl font-bold text-gray-800 flex items-center">
                                ${isEdit ? '<i class="fa-solid fa-pen-to-square text-teal-600 mr-2.5"></i> แก้ไขการ์ดสรุปยอด' : '<i class="fa-solid fa-plus text-teal-600 mr-2.5"></i> เพิ่มการ์ดสรุปยอด'}
                            </h3>
                            <button onclick="closeSummaryCardModal()" class="text-gray-500 hover:text-gray-600 hover:bg-gray-100 w-8 h-8 rounded-full flex items-center justify-center transition-colors">
                                <i class="fa-solid fa-xmark text-lg"></i>
                            </button>
                        </div>

                        <div class="p-6 space-y-5 overflow-y-auto custom-scrollbar flex-1">
                            <input type="hidden" id="scCardId" value="${existing ? existing.id : ''}">
                            <input type="hidden" id="scProject" value="${project}">

                            <!-- Title -->
                            <div>
                                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">ชื่อการ์ดสรุปยอด <span class="text-red-500">*</span></label>
                                <input type="text" id="scTitle" value="${title}" placeholder="เช่น ห้องว่างรวม, ห้องรอซ่อมแซม" 
                                       class="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none text-sm font-semibold transition" />
                            </div>

                            <!-- Color Picker -->
                            <div>
                                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">สีของการ์ด</label>
                                <div class="grid grid-cols-5 gap-2 mb-3">
                                    ${colorOptions.map(c => `
                                        <button type="button" onclick="_scSelectColor('predefined', '${c}')" 
                                                class="sc-color-btn h-9 rounded-xl flex items-center justify-center border-2 transition ${colorType === 'predefined' && color === c ? 'border-gray-800 scale-105 shadow-sm' : 'border-transparent hover:scale-102'} bg-${c}-500 text-white" 
                                                data-type="predefined" data-color="${c}">
                                            ${colorType === 'predefined' && color === c ? '<i class="fa-solid fa-check text-xs"></i>' : ''}
                                        </button>
                                    `).join('')}
                                </div>
                                <div class="flex items-center gap-2">
                                    <span class="text-xs text-gray-500 font-medium">หรือกำหนดสี HEX:</span>
                                    <input type="color" id="scHexColorInput" value="${colorType === 'hex' ? color : '#0d9488'}" 
                                           onchange="_scSelectColor('hex', this.value)"
                                           class="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent" />
                                    <input type="text" id="scHexColorText" value="${colorType === 'hex' ? color : ''}" 
                                           placeholder="#0d9488" 
                                           oninput="_scSelectColor('hex', this.value)"
                                           class="w-28 px-3 py-1 text-xs border border-gray-200 rounded-lg outline-none font-mono" />
                                </div>
                                <input type="hidden" id="scColorType" value="${colorType}">
                                <input type="hidden" id="scColor" value="${color}">
                            </div>

                            <!-- Icon Picker -->
                            <div>
                                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">ไอคอน (Font Awesome)</label>
                                <div class="flex flex-wrap gap-2 mb-2">
                                    ${iconOptions.map(ic => `
                                        <button type="button" onclick="_scSelectIcon('${ic}')" 
                                                class="sc-icon-btn w-9 h-9 rounded-xl flex items-center justify-center border transition ${icon === ic ? 'bg-teal-600 text-white border-teal-600 shadow-sm' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'}" 
                                                data-icon="${ic}">
                                            <i class="fa-solid ${ic}"></i>
                                        </button>
                                    `).join('')}
                                </div>
                                <input type="text" id="scIconInput" value="${icon}" placeholder="fa-layer-group" 
                                       oninput="_scSelectIcon(this.value)"
                                       class="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-mono outline-none" />
                            </div>

                            <!-- Statuses Checkboxes -->
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider">เลือกสถานะห้องที่ต้องการรวม <span class="text-red-500">*</span></label>
                                    <div class="space-x-2">
                                        <button type="button" onclick="_scToggleAllStatuses(true)" class="text-[11px] text-teal-600 hover:underline font-semibold">เลือกทั้งหมด</button>
                                        <span class="text-gray-300">|</span>
                                        <button type="button" onclick="_scToggleAllStatuses(false)" class="text-[11px] text-gray-500 hover:underline font-semibold">ล้าง</button>
                                    </div>
                                </div>
                                <div class="border border-gray-200 rounded-xl p-3 bg-gray-50/50 space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                                    ${allAvailableStatuses.map(st => {
                                        const isChecked = selectedStatuses.includes(st);
                                        return `
                                            <label class="flex items-center justify-between p-2 rounded-lg bg-white border border-gray-100 hover:bg-teal-50/40 hover:border-teal-200 cursor-pointer transition select-none">
                                                <span class="text-sm font-semibold text-gray-700">${st}</span>
                                                <input type="checkbox" value="${st}" class="sc-status-cb w-4 h-4 text-teal-600 rounded border-gray-300 focus:ring-teal-500" ${isChecked ? 'checked' : ''} />
                                            </label>
                                        `;
                                    }).join('')}
                                </div>
                            </div>

                            <!-- Enabled Option -->
                            <div class="pt-2">
                                <label class="flex items-center gap-3 cursor-pointer select-none">
                                    <input type="checkbox" id="scEnabled" ${enabled ? 'checked' : ''} class="w-4 h-4 text-teal-600 rounded border-gray-300 focus:ring-teal-500" />
                                    <span class="text-sm font-semibold text-gray-700">เปิดแสดงผลการ์ดนี้บน Dashboard</span>
                                </label>
                            </div>
                        </div>

                        <div class="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 shrink-0">
                            <button type="button" onclick="closeSummaryCardModal()" class="px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-semibold transition">ยกเลิก</button>
                            <button type="button" onclick="saveSummaryCardConfig()" class="px-5 py-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 text-sm font-semibold shadow-md transition">บันทึกการ์ด</button>
                        </div>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }

        function closeSummaryCardModal() {
            const el = document.getElementById('summaryCardModal');
            if (el) el.remove();
        }

        function _scSelectColor(type, val) {
            document.getElementById('scColorType').value = type;
            document.getElementById('scColor').value = val;
            if (type === 'hex') {
                document.getElementById('scHexColorText').value = val;
                document.getElementById('scHexColorInput').value = val.startsWith('#') ? val : ('#' + val);
                document.querySelectorAll('.sc-color-btn').forEach(btn => {
                    btn.classList.remove('border-gray-800', 'scale-105');
                    btn.innerHTML = '';
                });
            } else {
                document.querySelectorAll('.sc-color-btn').forEach(btn => {
                    if (btn.dataset.color === val) {
                        btn.classList.add('border-gray-800', 'scale-105');
                        btn.innerHTML = '<i class="fa-solid fa-check text-xs"></i>';
                    } else {
                        btn.classList.remove('border-gray-800', 'scale-105');
                        btn.innerHTML = '';
                    }
                });
            }
        }

        function _scSelectIcon(iconClass) {
            document.getElementById('scIconInput').value = iconClass;
            document.querySelectorAll('.sc-icon-btn').forEach(btn => {
                if (btn.dataset.icon === iconClass) {
                    btn.className = 'sc-icon-btn w-9 h-9 rounded-xl flex items-center justify-center border transition bg-teal-600 text-white border-teal-600 shadow-sm';
                } else {
                    btn.className = 'sc-icon-btn w-9 h-9 rounded-xl flex items-center justify-center border transition bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100';
                }
            });
        }

        function _scToggleAllStatuses(selectAll) {
            document.querySelectorAll('.sc-status-cb').forEach(cb => { cb.checked = selectAll; });
        }

        function saveSummaryCardConfig() {
            const project = document.getElementById('scProject').value;
            const id = document.getElementById('scCardId').value;
            const title = (document.getElementById('scTitle').value || '').trim();
            const colorType = document.getElementById('scColorType').value;
            const color = document.getElementById('scColor').value;
            const icon = (document.getElementById('scIconInput').value || '').trim() || 'fa-layer-group';
            const enabled = document.getElementById('scEnabled').checked;

            if (!title) {
                return showToast('แจ้งเตือน', 'กรุณากรอกชื่อการ์ดสรุปยอด', 'error');
            }

            const checkedStatuses = Array.from(document.querySelectorAll('.sc-status-cb:checked')).map(cb => cb.value);
            if (checkedStatuses.length === 0) {
                return showToast('แจ้งเตือน', 'กรุณาเลือกสถานะห้องอย่างน้อย 1 สถานะ', 'error');
            }

            const cardData = {
                id: id || undefined,
                title: title,
                colorType: colorType,
                color: color,
                icon: icon,
                statuses: checkedStatuses,
                enabled: enabled
            };

            showLoading(true);
            callApi('saveSummaryCard', { project, card: cardData }).then(res => {
                showLoading(false);
                if (res && res.success) {
                    showToast('สำเร็จ', 'บันทึกการ์ดสรุปยอดเรียบร้อย', 'success');
                    closeSummaryCardModal();
                    // Refresh summary cards
                    fetchSummaryCards(project).then(() => {
                        renderSettingsSummaryCards(project);
                    });
                } else {
                    showToast('Error', (res && res.message) || 'ไม่สามารถบันทึกได้', 'error');
                }
            }).catch(err => {
                showLoading(false);
                showToast('Error', err.message, 'error');
            });
        }

        function deleteSummaryCardConfig(cardId) {
            const project = (document.getElementById('sc_project_select') && document.getElementById('sc_project_select').value) || STATE.currentProject;
            showConfirmModal(
                'ลบการ์ดสรุปยอด',
                'คุณแน่ใจหรือไม่ว่าต้องการลบการ์ดสรุปยอดนี้? การดำเนินการนี้ไม่สามารถยกเลิกได้',
                () => {
                    showLoading(true);
                    callApi('deleteSummaryCard', { cardId }).then(res => {
                        showLoading(false);
                        if (res && res.success) {
                            showToast('ลบสำเร็จ', 'ลบการ์ดสรุปยอดเรียบร้อย', 'success');
                            fetchSummaryCards(project).then(() => {
                                renderSettingsSummaryCards(project);
                            });
                        } else {
                            showToast('Error', (res && res.message) || 'ไม่สามารถลบได้', 'error');
                        }
                    }).catch(err => {
                        showLoading(false);
                        showToast('Error', err.message, 'error');
                    });
                },
                'fa-trash',
                'bg-red-50 text-red-600'
            );
        }

        function toggleSummaryCardEnabled(cardId) {
            const project = (document.getElementById('sc_project_select') && document.getElementById('sc_project_select').value) || STATE.currentProject;
            const card = (STATE.summaryCards || []).find(c => c.id === cardId);
            if (!card) return;

            const updatedCard = { ...card, enabled: !card.enabled };
            callApi('saveSummaryCard', { project, card: updatedCard }, { silent: true }).then(res => {
                if (res && res.success) {
                    card.enabled = updatedCard.enabled;
                    renderSettingsSummaryCards(project);
                    showToast('สำเร็จ', updatedCard.enabled ? 'เปิดแสดงการ์ดแล้ว' : 'ซ่อนการ์ดแล้ว', 'success');
                }
            });
        }

        // =====================================================
        // --- Card Ordering Settings (จัดเรียงลำดับการ์ด) ---
        // =====================================================

        function renderSettingsCardOrder(targetProject = null) {
            STATE.currentView = 'settings_card_order';
            const project = targetProject || (document.getElementById('co_project_select') && document.getElementById('co_project_select').value) || STATE.currentProject;

            if (!project) return showToast('Error', 'กรุณาเลือกโครงการก่อน');

            const projects = (STATE.user && STATE.user.projects && STATE.user.projects.length > 0) ? STATE.user.projects : (typeof PROJECTS !== 'undefined' ? PROJECTS : [project]);

            // 1. Collect all available cards for this project
            const cards = [];

            // A. Standard / Custom Room Statuses
            const statuses = (STATE.allRoomStatuses || []).filter(s => s.project === project);
            if (statuses.length > 0) {
                statuses.forEach(s => {
                    cards.push({
                        id: s.name,
                        label: s.name,
                        color: s.color,
                        isHex: s.colorType === 'hex',
                        icon: getIconForStatus(s.name),
                        type: 'status'
                    });
                });
            } else {
                [
                    { id: 'occupied', label: 'ไม่ว่าง', color: 'red', icon: 'fa-user-check', type: 'status' },
                    { id: 'vacant', label: 'ห้องว่าง', color: 'emerald', icon: 'fa-door-open', type: 'status' },
                    { id: 'reserved', label: 'ห้องจอง', color: 'yellow', icon: 'fa-calendar-check', type: 'status' },
                    { id: 'refund', label: 'ห้องออกคืนประกัน', color: 'cyan', icon: 'fa-money-bill-transfer', type: 'status' },
                    { id: 'writeoff', label: 'ห้องตัดหนี', color: 'purple', icon: 'fa-user-slash', type: 'status' },
                    { id: 'repair', label: 'ปรับปรุง', color: 'gray', icon: 'fa-screwdriver-wrench', type: 'status' }
                ].forEach(c => cards.push(c));
            }

            // B. Active Summary Cards
            const activeSummaryCards = (STATE.summaryCards || []).filter(c => c.project === project && c.enabled !== false);
            activeSummaryCards.forEach(sc => {
                cards.push({
                    id: 'summary_' + sc.id,
                    label: sc.title,
                    color: sc.color || 'teal',
                    isHex: sc.colorType === 'hex',
                    icon: sc.icon || 'fa-layer-group',
                    type: 'summary',
                    badge: 'สรุปยอด'
                });
            });

            // C. Total Rent Revenue Card
            cards.push({
                id: 'total_rent',
                label: 'ยอดรวมค่าห้อง',
                color: 'emerald',
                isHex: false,
                icon: 'fa-coins',
                type: 'revenue',
                badge: 'ยอดเงิน'
            });

            // C2. Tenant Type Card
            cards.push({
                id: 'tenant_type',
                label: 'ประเภทผู้พัก',
                color: 'indigo',
                isHex: false,
                icon: 'fa-user-graduate',
                type: 'tenant',
                badge: 'นักศึกษา/ทั่วไป'
            });

            // D. 'all' card
            cards.push({
                id: 'all',
                label: 'ทั้งหมด',
                color: 'blue',
                isHex: false,
                icon: 'fa-border-all',
                type: 'all'
            });

            // Mark hidden state from STATE.hiddenCards
            const savedHidden = (STATE.hiddenCards && STATE.hiddenCards[project]) || [];
            cards.forEach(c => {
                c.hidden = savedHidden.includes(c.id) || savedHidden.includes(c.label);
            });

            // 2. Sort cards according to saved order or default
            const savedOrder = (STATE.cardOrder && STATE.cardOrder[project]) || [];
            if (Array.isArray(savedOrder) && savedOrder.length > 0) {
                cards.sort((a, b) => {
                    const idxA = savedOrder.indexOf(a.id) !== -1 ? savedOrder.indexOf(a.id) : (savedOrder.indexOf(a.label) !== -1 ? savedOrder.indexOf(a.label) : 999);
                    const idxB = savedOrder.indexOf(b.id) !== -1 ? savedOrder.indexOf(b.id) : (savedOrder.indexOf(b.label) !== -1 ? savedOrder.indexOf(b.label) : 999);
                    if (idxA !== idxB) return idxA - idxB;
                    return 0;
                });
            } else {
                const defaultOrder = ['ไม่ว่าง', 'occupied', 'total_rent', 'ห้องว่าง', 'vacant', 'ห้องจอง', 'reserved', 'ห้องตัดหนี', 'writeoff', 'ห้องออกคืนประกัน', 'refund', 'ปรับปรุง', 'repair'];
                cards.sort((a, b) => {
                    if (a.id === 'all') return 1;
                    if (b.id === 'all') return -1;
                    const idxA = defaultOrder.indexOf(a.id) !== -1 ? defaultOrder.indexOf(a.id) : 99;
                    const idxB = defaultOrder.indexOf(b.id) !== -1 ? defaultOrder.indexOf(b.id) : 99;
                    return idxA - idxB;
                });
            }

            window._cardOrderState = cards;
            window._cardOrderProject = project;

            _renderCardOrderPageHtml(project, projects);
        }

        function _renderCardOrderPageHtml(project, projects) {
            let html = `
                <div class="max-w-4xl mx-auto p-6 fade-in-up">
                    <button onclick="renderSettings()" class="mb-6 text-gray-500 hover:text-amber-600 flex items-center text-sm font-semibold transition-colors"><i class="fa-solid fa-arrow-left mr-2"></i> กลับไปหน้าตั้งค่ารวม</button>
                    
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <div>
                            <h2 class="text-3xl font-bold text-[#1D1D1F] tracking-tight flex items-center">
                                <div class="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mr-3 shadow-sm border border-amber-100/50">
                                    <i class="fa-solid fa-arrow-down-up-across-line text-amber-600 text-lg"></i>
                                </div>
                                จัดเรียงลำดับการ์ด (Card Ordering)
                            </h2>
                            <p class="text-sm text-gray-500 mt-1 ml-13">ลากสลับตำแหน่ง หรือกดปุ่ม ▲ / ▼ เพื่อจัดเรียงลำดับการ์ดบน Dashboard</p>
                        </div>

                        <div class="flex items-center gap-3 w-full md:w-auto">
                            <!-- Project Select -->
                            <div class="flex items-center bg-white border border-gray-200 rounded-xl px-3 py-1.5 shadow-sm">
                                <span class="text-xs font-bold text-gray-500 mr-2 uppercase">โครงการ:</span>
                                <select id="co_project_select" onchange="renderSettingsCardOrder(this.value)" class="text-sm font-bold text-gray-700 bg-transparent border-0 outline-none cursor-pointer">
                                    ${projects.map(p => `<option value="${p}" ${p === project ? 'selected' : ''}>${p}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
                        <div class="flex justify-between items-center mb-4 pb-3 border-b border-gray-100">
                            <span class="text-xs font-bold uppercase tracking-wider text-gray-500">ลำดับการ์ดที่แสดงผลบน Dashboard (จากซ้ายไปขวา / บนลงล่าง)</span>
                            <span class="text-xs text-gray-500 font-medium"><i class="fa-solid fa-hand-pointer mr-1"></i> ลากเพื่อสลับ หรือกดปุ่มลูกศร</span>
                        </div>

                        <div id="co_list_container" class="space-y-2.5">
                            <!-- Rows rendered dynamically -->
                        </div>

                        <div class="pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-gray-100 mt-6">
                            <button onclick="_resetCardOrderDefault()" class="px-4 py-2.5 bg-gray-100 text-gray-600 hover:bg-gray-200 font-semibold rounded-xl transition-colors text-sm flex items-center">
                                <i class="fa-solid fa-rotate-left mr-2"></i> คืนค่าลำดับเริ่มต้น
                            </button>
                            <div class="flex items-center gap-3 w-full sm:w-auto">
                                <button onclick="renderDashboard()" class="flex-1 sm:flex-none px-5 py-2.5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold rounded-xl transition text-sm">
                                    ยกเลิก
                                </button>
                                <button onclick="_saveCardOrder()" class="flex-1 sm:flex-none px-6 py-2.5 bg-amber-500 text-white hover:bg-amber-600 font-semibold rounded-xl shadow-[0_4px_12px_rgba(245,158,11,0.3)] transition-all active:scale-[0.98] text-sm flex items-center justify-center">
                                    <i class="fa-solid fa-check mr-2"></i> บันทึกลำดับการ์ด
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('mainContent').innerHTML = html;
            _renderCardOrderRows();
        }

        function _renderCardOrderRows() {
            const container = document.getElementById('co_list_container');
            if (!container) return;

            const cards = window._cardOrderState || [];
            container.innerHTML = cards.map((c, idx) => {
                const isHex = c.isHex;
                const colorStyle = isHex ? `background-color: ${c.color}; color: white;` : '';
                const bgClass = isHex ? '' : `bg-${c.color}-500 text-white`;

                return `
                    <div class="co-row flex items-center justify-between p-3.5 bg-[#FBFBFD] border border-gray-200/70 rounded-xl hover:border-amber-300 hover:bg-amber-50/20 transition-all select-none group"
                         draggable="true" 
                         data-idx="${idx}"
                         ondragstart="_coDragStart(event, ${idx})"
                         ondragover="_coDragOver(event)"
                         ondragenter="_coDragEnter(event)"
                         ondragleave="_coDragLeave(event)"
                         ondrop="_coDrop(event, ${idx})">
                        
                        <div class="flex items-center gap-3.5">
                            <!-- Drag Handle -->
                            <div class="cursor-grab active:cursor-grabbing text-gray-300 group-hover:text-amber-500 transition-colors p-1">
                                <i class="fa-solid fa-grip-vertical text-base"></i>
                            </div>

                            <!-- Position Index -->
                            <span class="w-6 h-6 rounded-lg bg-gray-200/70 group-hover:bg-amber-100 group-hover:text-amber-700 text-gray-600 font-bold text-xs flex items-center justify-center transition-colors">
                                ${idx + 1}
                            </span>

                            <!-- Card Icon -->
                            <div class="w-9 h-9 rounded-lg flex items-center justify-center shadow-xs ${bgClass}" style="${colorStyle}">
                                <i class="fa-solid ${c.icon || 'fa-tag'} text-sm"></i>
                            </div>

                            <!-- Card Label & Type Badge -->
                            <div class="flex items-center gap-2">
                                <span class="font-bold text-gray-800 text-base">${c.label}</span>
                                ${c.badge ? `<span class="text-[11px] font-extrabold ${c.type === 'revenue' ? 'text-emerald-700 bg-emerald-50 border border-emerald-200' : 'text-teal-700 bg-teal-50 border border-teal-200'} px-1.5 py-0.5 rounded-full">${c.badge}</span>` : ''}
                                ${c.type === 'all' ? `<span class="text-[11px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-1.5 py-0.2 rounded-full">การ์ดรวมทั้งหมด</span>` : ''}
                            </div>
                        </div>

                        <!-- Visibility Toggle & Arrow Buttons -->
                        <div class="flex items-center gap-1.5">
                            <button type="button" onclick="_toggleCardVisibility(${idx})" 
                                    class="px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 border transition ${c.hidden ? 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'}"
                                    title="${c.hidden ? 'ซ่อนอยู่ (คลิกเพื่อแสดงบนหน้าภาพรวม)' : 'แสดงอยู่ (คลิกเพื่อซ่อนจากหน้าภาพรวม)'}">
                                <i class="fa-solid ${c.hidden ? 'fa-eye-slash' : 'fa-eye'}"></i>
                                <span class="hidden sm:inline">${c.hidden ? 'ซ่อน' : 'แสดง'}</span>
                            </button>
                            <button type="button" onclick="_moveCardOrder(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} 
                                    class="w-8 h-8 rounded-lg flex items-center justify-center ${idx === 0 ? 'text-gray-200 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200/80 hover:text-gray-800 active:scale-95'} transition">
                                <i class="fa-solid fa-arrow-up text-xs"></i>
                            </button>
                            <button type="button" onclick="_moveCardOrder(${idx}, 1)" ${idx === cards.length - 1 ? 'disabled' : ''} 
                                    class="w-8 h-8 rounded-lg flex items-center justify-center ${idx === cards.length - 1 ? 'text-gray-200 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200/80 hover:text-gray-800 active:scale-95'} transition">
                                <i class="fa-solid fa-arrow-down text-xs"></i>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function _moveCardOrder(idx, delta) {
            const targetIdx = idx + delta;
            const cards = window._cardOrderState || [];
            if (targetIdx < 0 || targetIdx >= cards.length) return;

            const item = cards.splice(idx, 1)[0];
            cards.splice(targetIdx, 0, item);
            _renderCardOrderRows();
        }

        let _coDragSrcIdx = null;

        function _coDragStart(e, idx) {
            _coDragSrcIdx = idx;
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', idx);
            e.currentTarget.classList.add('opacity-40');
        }

        function _coDragOver(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        }

        function _coDragEnter(e) {
            e.currentTarget.classList.add('border-amber-400', 'bg-amber-50/40');
        }

        function _coDragLeave(e) {
            e.currentTarget.classList.remove('border-amber-400', 'bg-amber-50/40');
        }

        function _coDrop(e, targetIdx) {
            e.preventDefault();
            e.currentTarget.classList.remove('border-amber-400', 'bg-amber-50/40');
            document.querySelectorAll('.co-row').forEach(r => r.classList.remove('opacity-40'));

            if (_coDragSrcIdx === null || _coDragSrcIdx === targetIdx) return;
            const cards = window._cardOrderState || [];
            const item = cards.splice(_coDragSrcIdx, 1)[0];
            cards.splice(targetIdx, 0, item);
            _coDragSrcIdx = null;
            _renderCardOrderRows();
        }

        function _toggleCardVisibility(idx) {
            const cards = window._cardOrderState || [];
            if (!cards[idx]) return;
            cards[idx].hidden = !cards[idx].hidden;
            _renderCardOrderRows();
        }

        function _saveCardOrder() {
            const project = window._cardOrderProject || STATE.currentProject;
            const cards = window._cardOrderState || [];
            const order = cards.map(c => c.id);
            const hiddenCards = cards.filter(c => c.hidden).map(c => c.id);

            showLoading(true);
            callApi('saveCardOrder', { project, order, hiddenCards }).then(res => {
                showLoading(false);
                if (res && res.success) {
                    if (!STATE.cardOrder) STATE.cardOrder = {};
                    if (!STATE.hiddenCards) STATE.hiddenCards = {};
                    STATE.cardOrder[project] = order;
                    STATE.hiddenCards[project] = hiddenCards;
                    showToast('สำเร็จ', 'บันทึกลำดับและการแสดงการ์ดเรียบร้อย', 'success');
                } else {
                    showToast('Error', (res && res.message) || 'ไม่สามารถบันทึกได้', 'error');
                }
            }).catch(err => {
                showLoading(false);
                showToast('Error', err.message, 'error');
            });
        }

        function _resetCardOrderDefault() {
            const defaultOrder = ['ไม่ว่าง', 'occupied', 'total_rent', 'ห้องว่าง', 'vacant', 'ห้องจอง', 'reserved', 'ห้องตัดหนี', 'writeoff', 'ห้องออกคืนประกัน', 'refund', 'ปรับปรุง', 'repair'];
            const cards = window._cardOrderState || [];
            cards.sort((a, b) => {
                if (a.id === 'all') return 1;
                if (b.id === 'all') return -1;
                const idxA = defaultOrder.indexOf(a.id) !== -1 ? defaultOrder.indexOf(a.id) : 99;
                const idxB = defaultOrder.indexOf(b.id) !== -1 ? defaultOrder.indexOf(b.id) : 99;
                return idxA - idxB;
            });
            _renderCardOrderRows();
            showToast('รีเซ็ต', 'คืนค่าลำดับเริ่มต้นแล้ว (อย่าลืมกดบันทึก)', 'info');
        }

        // =====================================================
        // FURNITURE SETTINGS
        // =====================================================

        /**
         * แสดงหน้าจัดการเฟอร์นิเจอร์
         */
        async function renderSettingsFurniture() {
            STATE.currentView = 'settings';
            showLoading(true);

            // Fetch latest furniture items
            const res = await callApi('getFurnitureItems', { project: STATE.currentProject }, { silent: true });
            if (res && res.success) {
                STATE.furnitureItems = res.data || [];
            }

            showLoading(false);

            // Get building list
            const buildings = [...new Set(STATE.data.map(r => parseRoomInfo(r.roomNo).building))]
                .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

            // Icon options
            const ICON_OPTIONS = [
                { icon: 'fa-couch', label: 'โซฟา' },
                { icon: 'fa-tv', label: 'ทีวี' },
                { icon: 'fa-fan', label: 'พัดลม' },
                { icon: 'fa-snowflake', label: 'แอร์' },
                { icon: 'fa-bed', label: 'เตียง' },
                { icon: 'fa-chair', label: 'เก้าอี้' },
                { icon: 'fa-table', label: 'โต๊ะ' },
                { icon: 'fa-door-closed', label: 'ตู้' },
                { icon: 'fa-shirt', label: 'ตู้เสื้อผ้า' },
                { icon: 'fa-sink', label: 'อ่างล้างจาน' },
                { icon: 'fa-shower', label: 'ฝักบัว' },
                { icon: 'fa-lightbulb', label: 'โคมไฟ' },
                { icon: 'fa-plug', label: 'เครื่องใช้ไฟฟ้า' },
                { icon: 'fa-blender', label: 'เครื่องปั่น' },
                { icon: 'fa-kitchen-set', label: 'ชุดครัว' },
                { icon: 'fa-box', label: 'อื่นๆ' },
            ];

            const items = STATE.furnitureItems;

            let html = `
                <div class="max-w-2xl mx-auto p-4 sm:p-6 fade-in-up pb-24">
                    <div class="flex items-center justify-between mb-6">
                        <div class="flex items-center">
                            <button onclick="renderSettings()" class="mr-3 text-gray-500 hover:text-amber-600 bg-gray-100 p-2 rounded-full transition hover:bg-gray-200">
                                <i class="fa-solid fa-arrow-left"></i>
                            </button>
                            <h2 class="text-2xl font-bold text-[#1D1D1F] tracking-tight flex items-center">
                                <div class="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center mr-3 shadow-sm">
                                    <i class="fa-solid fa-couch text-amber-600 text-lg"></i>
                                </div>
                                จัดการเฟอร์นิเจอร์
                            </h2>
                        </div>
                        <button onclick="openFurnitureItemEditor()" class="bg-amber-500 text-white px-4 py-2 rounded-xl font-medium hover:bg-amber-600 transition text-sm shadow-sm">
                            <i class="fa-solid fa-plus mr-1"></i> เพิ่มเฟอร์ใหม่
                        </button>
                    </div>

                    <div class="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm text-amber-800">
                        <i class="fa-solid fa-info-circle mr-1"></i>
                        กำหนดรายการเฟอร์นิเจอร์ แล้วเลือกว่าจะผูกเข้าตึกไหนบ้าง เมื่อกด "ผูกเข้าห้อง" ทุกห้องที่อยู่ในขอบเขตจะได้เฟอร์อัตโนมัติ
                    </div>
            `;

            if (items.length === 0) {
                html += `
                    <div class="bg-white rounded-2xl p-10 text-center border border-gray-100 shadow-sm">
                        <i class="fa-solid fa-couch text-5xl text-gray-200 mb-4"></i>
                        <p class="text-gray-500 text-lg">ยังไม่มีรายการเฟอร์นิเจอร์</p>
                        <p class="text-gray-300 text-sm mt-1">กดปุ่ม "เพิ่มเฟอร์ใหม่" เพื่อเริ่มต้น</p>
                    </div>
                `;
            } else {
                html += `<div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">`;
                items.forEach(item => {
                    const assignLabel = item.assignTo?.type === 'all' ? 'ทุกตึก'
                        : item.assignTo?.type === 'buildings' ? `ตึก: ${(item.assignTo.targets || []).join(', ')}`
                        : item.assignTo?.type === 'rooms' ? `ห้อง: ${(item.assignTo.targets || []).slice(0, 5).join(', ')}${(item.assignTo.targets || []).length > 5 ? '...' : ''}`
                        : 'ยังไม่กำหนด';

                    html += `
                        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 hover:bg-gray-50 transition-colors gap-3 group">
                            <div class="flex items-center justify-between">
                                <div class="flex items-center space-x-4">
                                    <div class="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500">
                                        <i class="fa-solid ${item.icon || 'fa-couch'} text-xl"></i>
                                    </div>
                                    <div>
                                        <h3 class="font-bold text-gray-800 text-lg">${item.name}</h3>
                                        <div class="flex items-center space-x-3 mt-1">
                                            <span class="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">${item.category || 'ไม่มีหมวดหมู่'}</span>
                                            <span class="text-xs text-gray-500">จำนวนเริ่มต้น: ${item.defaultQty || 1}</span>
                                            <span class="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full"><i class="fa-solid fa-building mr-1"></i>${assignLabel}</span>
                                        </div>
                                    </div>
                                </div>
                                <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition">
                                    <button onclick="applyFurnitureToRooms('${item.id}')" class="bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-600 transition" title="ผูกเฟอร์เข้าห้อง">
                                        <i class="fa-solid fa-link mr-1"></i>ผูกเข้าห้อง
                                    </button>
                                    <button onclick="openFurnitureItemEditor('${item.id}')" class="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-xs hover:bg-gray-200 transition">
                                        <i class="fa-solid fa-pen"></i>
                                    </button>
                                    <button onclick="deleteFurnitureItemConfirm('${item.id}', '${item.name}')" class="bg-red-50 text-red-500 px-3 py-1.5 rounded-lg text-xs hover:bg-red-100 transition">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                });
                html += `</div>`;
            }

            html += `</div>`;
            document.getElementById('mainContent').innerHTML = html;
            updateActiveNav('settings');
        }

        /**
         * Modal เพิ่ม/แก้ไขรายการเฟอร์นิเจอร์
         */
        function openFurnitureItemEditor(itemId) {
            const existingItem = itemId ? STATE.furnitureItems.find(fi => fi.id === itemId) : null;
            const isEdit = !!existingItem;

            const buildings = [...new Set(STATE.data.map(r => parseRoomInfo(r.roomNo).building))]
                .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

            const ICON_OPTIONS = [
                { icon: 'fa-couch', label: 'โซฟา' },
                { icon: 'fa-tv', label: 'ทีวี' },
                { icon: 'fa-fan', label: 'พัดลม' },
                { icon: 'fa-snowflake', label: 'แอร์' },
                { icon: 'fa-bed', label: 'เตียง' },
                { icon: 'fa-chair', label: 'เก้าอี้' },
                { icon: 'fa-table', label: 'โต๊ะ' },
                { icon: 'fa-door-closed', label: 'ตู้' },
                { icon: 'fa-shirt', label: 'ตู้เสื้อผ้า' },
                { icon: 'fa-sink', label: 'อ่างล้างจาน' },
                { icon: 'fa-shower', label: 'ฝักบัว' },
                { icon: 'fa-lightbulb', label: 'โคมไฟ' },
                { icon: 'fa-plug', label: 'เครื่องใช้ไฟฟ้า' },
                { icon: 'fa-kitchen-set', label: 'ชุดครัว' },
                { icon: 'fa-box', label: 'อื่นๆ' },
            ];

            const assignType = existingItem?.assignTo?.type || 'all';
            const assignTargets = existingItem?.assignTo?.targets || [];

            const modalHtml = `
                <div id="furnitureEditorModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-[90] flex items-center justify-center p-4" onclick="if(event.target===this)this.remove()">
                    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden" onclick="event.stopPropagation()">
                        <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-amber-50">
                            <h3 class="font-bold text-lg text-amber-700">
                                <i class="fa-solid ${isEdit ? 'fa-pen' : 'fa-plus'} mr-2"></i>${isEdit ? 'แก้ไข' : 'เพิ่ม'}เฟอร์นิเจอร์
                            </h3>
                            <button onclick="document.getElementById('furnitureEditorModal').remove()" class="text-gray-500 hover:text-gray-600">
                                <i class="fa-solid fa-xmark text-xl"></i>
                            </button>
                        </div>
                        <div class="p-6 space-y-4 overflow-y-auto max-h-[60vh]">
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-1">ชื่อเฟอร์นิเจอร์ *</label>
                                <input type="text" id="fur_ed_name" value="${existingItem?.name || ''}" placeholder="เช่น ทีวี, แอร์, พัดลม" 
                                       class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500">
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-1">หมวดหมู่</label>
                                <input type="text" id="fur_ed_category" value="${existingItem?.category || ''}" placeholder="เช่น เครื่องใช้ไฟฟ้า, เฟอร์นิเจอร์" 
                                       class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500">
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-1">จำนวนเริ่มต้นต่อห้อง</label>
                                <input type="number" id="fur_ed_qty" value="${existingItem?.defaultQty || 1}" min="1" 
                                       class="w-24 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500">
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">ไอคอน</label>
                                <div class="grid grid-cols-8 gap-2" id="fur_icon_grid">
                                    ${ICON_OPTIONS.map(o => `
                                        <button type="button" onclick="document.querySelectorAll('#fur_icon_grid button').forEach(b=>b.classList.remove('ring-2','ring-amber-500','bg-amber-50'));this.classList.add('ring-2','ring-amber-500','bg-amber-50');document.getElementById('fur_ed_icon').value='${o.icon}'"
                                                class="p-2 rounded-lg border border-gray-200 hover:bg-amber-50 transition text-center ${(existingItem?.icon || 'fa-couch') === o.icon ? 'ring-2 ring-amber-500 bg-amber-50' : ''}" title="${o.label}">
                                            <i class="fa-solid ${o.icon} text-lg text-gray-600"></i>
                                        </button>
                                    `).join('')}
                                </div>
                                <input type="hidden" id="fur_ed_icon" value="${existingItem?.icon || 'fa-couch'}">
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">ขอบเขตการผูก</label>
                                <select id="fur_ed_assignType" onchange="toggleFurAssignTargets()" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 mb-2">
                                    <option value="all" ${assignType === 'all' ? 'selected' : ''}>ทุกตึก</option>
                                    <option value="buildings" ${assignType === 'buildings' ? 'selected' : ''}>เลือกตึก</option>
                                    <option value="rooms" ${assignType === 'rooms' ? 'selected' : ''}>เลือกห้อง</option>
                                </select>
                                <div id="fur_assign_targets" class="${assignType === 'all' ? 'hidden' : ''}">
                                    ${assignType === 'buildings' || assignType === 'all' ? `
                                        <div id="fur_building_targets" class="flex flex-wrap gap-2">
                                            ${buildings.map(b => `
                                                <label class="inline-flex items-center space-x-1 bg-gray-50 px-2 py-1 rounded-lg border border-gray-200 cursor-pointer hover:bg-amber-50 transition text-sm">
                                                    <input type="checkbox" name="fur_assign_bldg" value="${b}" ${assignTargets.includes(b) ? 'checked' : ''} class="rounded text-amber-500">
                                                    <span>${b}</span>
                                                </label>
                                            `).join('')}
                                        </div>
                                    ` : ''}
                                    ${assignType === 'rooms' ? `
                                        <textarea id="fur_room_targets" placeholder="ใส่เลขห้อง คั่นด้วยจุลภาค เช่น A1101, A1102, B2301" rows="3" 
                                                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">${assignTargets.join(', ')}</textarea>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                        <div class="p-4 border-t border-gray-100">
                            <button onclick="saveFurnitureItemFromEditor('${itemId || ''}')" class="w-full bg-amber-500 text-white py-3 rounded-xl font-bold hover:bg-amber-600 transition">
                                <i class="fa-solid fa-check mr-2"></i>${isEdit ? 'บันทึกการแก้ไข' : 'เพิ่มรายการ'}
                            </button>
                        </div>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }

        function toggleFurAssignTargets() {
            const type = document.getElementById('fur_ed_assignType').value;
            const container = document.getElementById('fur_assign_targets');

            if (type === 'all') {
                container.classList.add('hidden');
            } else {
                container.classList.remove('hidden');

                const buildings = [...new Set(STATE.data.map(r => parseRoomInfo(r.roomNo).building))]
                    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

                if (type === 'buildings') {
                    container.innerHTML = `
                        <div class="flex flex-wrap gap-2">
                            ${buildings.map(b => `
                                <label class="inline-flex items-center space-x-1 bg-gray-50 px-2 py-1 rounded-lg border border-gray-200 cursor-pointer hover:bg-amber-50 transition text-sm">
                                    <input type="checkbox" name="fur_assign_bldg" value="${b}" class="rounded text-amber-500">
                                    <span>${b}</span>
                                </label>
                            `).join('')}
                        </div>
                    `;
                } else if (type === 'rooms') {
                    container.innerHTML = `
                        <textarea id="fur_room_targets" placeholder="ใส่เลขห้อง คั่นด้วยจุลภาค เช่น A1101, A1102, B2301" rows="3" 
                                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"></textarea>
                    `;
                }
            }
        }

        async function saveFurnitureItemFromEditor(existingId) {
            const name = document.getElementById('fur_ed_name')?.value?.trim();
            if (!name) {
                showToast('ข้อมูลไม่ครบ', 'กรุณาใส่ชื่อเฟอร์นิเจอร์', 'error');
                return;
            }

            const category = document.getElementById('fur_ed_category')?.value?.trim() || '';
            const icon = document.getElementById('fur_ed_icon')?.value || 'fa-couch';
            const defaultQty = parseInt(document.getElementById('fur_ed_qty')?.value || '1');
            const assignType = document.getElementById('fur_ed_assignType')?.value || 'all';

            let targets = [];
            if (assignType === 'buildings') {
                targets = Array.from(document.querySelectorAll('input[name="fur_assign_bldg"]:checked')).map(cb => cb.value);
            } else if (assignType === 'rooms') {
                const raw = document.getElementById('fur_room_targets')?.value || '';
                targets = raw.split(',').map(s => s.trim()).filter(s => s);
            }

            const item = {
                id: existingId || undefined,
                name, category, icon, defaultQty,
                assignTo: { type: assignType, targets }
            };

            showLoading(true);
            const res = await callApi('saveFurnitureItem', {
                project: STATE.currentProject,
                item
            }, { silent: true });
            showLoading(false);

            if (res.success) {
                document.getElementById('furnitureEditorModal')?.remove();
                showToast('สำเร็จ', `${existingId ? 'แก้ไข' : 'เพิ่ม'}เฟอร์นิเจอร์เรียบร้อย`, 'success');
                renderSettingsFurniture();
            } else {
                showToast('ผิดพลาด', res.message, 'error');
            }
        }

        function deleteFurnitureItemConfirm(id, name) {
            showConfirmModal(
                'ลบเฟอร์นิเจอร์',
                `ต้องการลบ "${name}" ออกจากรายการหรือไม่?`,
                async () => {
                    showLoading(true);
                    const res = await callApi('deleteFurnitureItem', { itemId: id }, { silent: true });
                    showLoading(false);

                    if (res.success) {
                        showToast('สำเร็จ', 'ลบเรียบร้อย', 'success');
                        renderSettingsFurniture();
                    } else {
                        showToast('ผิดพลาด', res.message, 'error');
                    }
                },
                'fa-trash',
                'bg-red-500'
            );
        }

        async function applyFurnitureToRooms(itemId) {
            const item = STATE.furnitureItems.find(fi => fi.id === itemId);
            if (!item) return;

            showConfirmModal(
                'ผูกเฟอร์เข้าห้อง',
                `ผูก "${item.name}" (จำนวน ${item.defaultQty || 1} ชิ้น/ห้อง) เข้าห้องตามขอบเขตที่กำหนด?\n\nห้องที่มีเฟอร์อยู่แล้วจะไม่ถูกเขียนทับ`,
                async () => {
                    showLoading(true);
                    const res = await handleApplyFurnitureAssignmentFirebase(
                        STATE.currentProject,
                        item.name,
                        item.defaultQty || 1,
                        item.assignTo
                    );
                    showLoading(false);

                    if (res.success) {
                        showToast('สำเร็จ', res.message, 'success');
                        fetchFurnitureData(STATE.currentProject);
                    } else {
                        showToast('ผิดพลาด', res.message, 'error');
                    }
                },
                'fa-link',
                'bg-emerald-500'
            );
        }

        // =====================================================
        // SETTINGS: BATCH ROOM & BUILDING GENERATOR (ADMIN ONLY)
        // =====================================================

        function renderSettingsBatchBuilding(initialBuilding = '') {
            if (!STATE.user || STATE.user.role !== 'Admin') {
                showToast('Access Denied', 'เฉพาะสิทธิ์ Admin เท่านั้นที่สามารถสร้างตึกใหม่ได้', 'error');
                if (typeof renderSettings === 'function') renderSettings();
                return;
            }

            STATE.currentView = 'settings_batch_building';

            const defaultFloors = 8;
            const defaultUniformRooms = 14;
            const initialFloorConfigs = {};
            for (let f = 1; f <= defaultFloors; f++) {
                initialFloorConfigs[f] = { active: true, rooms: defaultUniformRooms };
            }

            window.batchBuildingState = {
                project: STATE.currentProject || (PROJECTS && PROJECTS[0]) || 'กอล์ฟวิว',
                building: (initialBuilding || '').trim().toUpperCase(),
                floors: defaultFloors,
                mode: 'uniform', // 'uniform' | 'custom'
                uniformRooms: defaultUniformRooms,
                floorConfigs: initialFloorConfigs,
                roomType: (STATE.projectRoomTypes && STATE.projectRoomTypes[0]?.name) || 'Standard',
                status: 'ห้องว่าง'
            };

            const html = `
                <div class="max-w-4xl mx-auto p-4 sm:p-6 fade-in-up pb-24">
                    <!-- Top Navigation -->
                    <div class="flex items-center justify-between mb-4">
                        <button onclick="renderSettings()" class="text-gray-500 hover:text-indigo-600 flex items-center text-sm font-semibold transition group">
                            <i class="fa-solid fa-arrow-left mr-2 group-hover:-translate-x-1 transition-transform"></i> กลับไปหน้าตั้งค่า
                        </button>
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full border border-indigo-200">
                            <i class="fa-solid fa-shield-halved text-[11px]"></i> Admin Feature
                        </span>
                    </div>

                    <!-- Main Container -->
                    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <!-- Banner Header -->
                        <div class="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 px-6 py-6 text-white relative overflow-hidden">
                            <div class="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <div class="flex items-center gap-3 mb-1">
                                        <div class="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-xl shadow-md shrink-0" style="background-color: #ffffff; color: #4f46e5;">
                                            <i class="fa-solid fa-city" style="color: #4f46e5;"></i>
                                        </div>
                                        <h2 class="text-2xl font-bold tracking-tight">สร้างตึกใหม่ & ห้องพักเป็นชุด</h2>
                                    </div>
                                    <p class="text-indigo-100 text-xs sm:text-sm">สร้างข้อมูลตึกใหม่ในระบบ กำหนดจำนวนชั้น และจำแนกจำนวนห้องในแต่ละชั้นได้ยืดหยุ่น</p>
                                </div>
                            </div>
                            <div class="absolute -right-10 -bottom-10 opacity-10 text-white text-9xl pointer-events-none select-none">
                                <i class="fa-solid fa-building"></i>
                            </div>
                        </div>

                        <!-- Form Content -->
                        <div class="p-6 space-y-6">
                            <!-- Section 1: Basic Info -->
                            <div>
                                <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                                    <span class="w-2 h-2 rounded-full bg-indigo-600"></span>
                                    1. ข้อมูลโครงการและตึก
                                </h3>
                                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <!-- Project Select -->
                                    <div>
                                        <label class="block text-xs font-semibold text-gray-700 mb-1">โครงการ</label>
                                        <select id="batch_inp_project" onchange="onBatchProjectChange(this.value)" class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                                            ${(STATE.user.role === 'Admin' ? PROJECTS : (STATE.user.projects || [STATE.currentProject])).map(p => `
                                                <option value="${p}" ${p === window.batchBuildingState.project ? 'selected' : ''}>${p}</option>
                                            `).join('')}
                                        </select>
                                    </div>

                                    <!-- Building Code -->
                                    <div>
                                        <label class="block text-xs font-semibold text-gray-700 mb-1">ชื่อ / รหัสตึก <span class="text-red-500">*</span></label>
                                        <input type="text" id="batch_inp_building" value="${window.batchBuildingState.building}" oninput="onBatchBuildingInput(this.value)" placeholder="เช่น G5, B4, C2" maxlength="10" class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm font-bold text-gray-800 tracking-wide uppercase focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                                        <p class="text-[11px] text-gray-500 mt-1">ฟอร์แมตเลขห้อง: [ตึก][ชั้น][ห้อง] เช่น G5101</p>
                                    </div>

                                    <!-- Number of Floors -->
                                    <div>
                                        <label class="block text-xs font-semibold text-gray-700 mb-1">จำนวนชั้น (ชั้น 1 ถึง 9) <span class="text-red-500">*</span></label>
                                        <div class="flex items-center gap-2">
                                            <input type="number" id="batch_inp_floors" value="${window.batchBuildingState.floors}" min="1" max="9" oninput="onBatchFloorsInput(this.value)" class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm font-bold text-center focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                                            <span class="text-xs text-gray-500 shrink-0">ชั้น</span>
                                        </div>
                                        <p class="text-[11px] text-gray-500 mt-1">ระบบคำนวณชั้นจากเลขตัวที่ 3 จากท้าย</p>
                                    </div>
                                </div>
                            </div>

                            <!-- Section 2: Room Numbering & Floor Config -->
                            <div class="pt-4 border-t border-gray-100">
                                <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                                    <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                                        <span class="w-2 h-2 rounded-full bg-indigo-600"></span>
                                        2. กำหนดจำนวนห้องพักในแต่ละชั้น
                                    </h3>
                                    <!-- Mode Switcher -->
                                    <div class="inline-flex p-1 bg-gray-100 rounded-xl text-xs font-semibold">
                                        <button type="button" id="btn_mode_uniform" onclick="setBatchRoomMode('uniform')" class="px-3 py-1.5 rounded-lg transition ${window.batchBuildingState.mode === 'uniform' ? 'bg-white text-indigo-700 shadow-xs font-bold' : 'text-gray-600 hover:text-gray-900'}">
                                            <i class="fa-solid fa-equals mr-1"></i> ทุกชั้นเท่ากัน
                                        </button>
                                        <button type="button" id="btn_mode_custom" onclick="setBatchRoomMode('custom')" class="px-3 py-1.5 rounded-lg transition ${window.batchBuildingState.mode === 'custom' ? 'bg-white text-indigo-700 shadow-xs font-bold' : 'text-gray-600 hover:text-gray-900'}">
                                            <i class="fa-solid fa-sliders mr-1"></i> กำหนดแยกรายชั้น
                                        </button>
                                    </div>
                                </div>

                                <!-- Uniform Input Panel -->
                                <div id="panel_mode_uniform" class="${window.batchBuildingState.mode === 'uniform' ? '' : 'hidden'} bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 mb-4">
                                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div>
                                            <label class="block text-xs font-bold text-indigo-950 mb-0.5">จำนวนห้องต่อชั้น</label>
                                            <p class="text-xs text-indigo-600">ทุกชั้น (ชั้น 1 ถึง <span id="lbl_uniform_floors">${window.batchBuildingState.floors}</span>) จะมีจำนวนห้องเท่ากัน</p>
                                        </div>
                                        <div class="flex items-center gap-2">
                                            <div class="flex items-center gap-1.5">
                                                <button type="button" onclick="adjustUniformRooms(-1)" class="w-8 h-8 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-bold hover:bg-indigo-50 flex items-center justify-center transition shadow-2xs">-</button>
                                                <input type="number" id="batch_inp_uniform_rooms" value="${window.batchBuildingState.uniformRooms}" min="1" max="99" oninput="onBatchUniformRoomsInput(this.value)" class="w-20 bg-white border border-indigo-200 rounded-lg px-2 py-1.5 text-center font-bold text-indigo-900 focus:ring-2 focus:ring-indigo-500">
                                                <button type="button" onclick="adjustUniformRooms(1)" class="w-8 h-8 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-bold hover:bg-indigo-50 flex items-center justify-center transition shadow-2xs">+</button>
                                            </div>
                                            <span class="text-xs font-medium text-gray-500">ห้อง/ชั้น</span>
                                        </div>
                                    </div>
                                    <!-- Quick Presets -->
                                    <div class="flex items-center gap-1.5 mt-3 pt-3 border-t border-indigo-100/60">
                                        <span class="text-[11px] font-bold text-indigo-500 mr-1">ปุ่มลัด:</span>
                                        ${[10, 12, 14, 16, 20].map(n => `
                                            <button type="button" onclick="onBatchUniformRoomsInput(${n})" class="px-2.5 py-1 bg-white hover:bg-indigo-100 border border-indigo-200 rounded-md text-xs font-semibold text-indigo-700 transition">
                                                ${n} ห้อง
                                            </button>
                                        `).join('')}
                                    </div>
                                </div>

                                <!-- Custom Floors Container -->
                                <div id="panel_mode_custom" class="${window.batchBuildingState.mode === 'custom' ? '' : 'hidden'} space-y-2 mb-4">
                                    <div class="flex items-center justify-between text-xs text-gray-500 px-2 mb-1">
                                        <span>ระบุจำนวนห้องของแต่ละชั้น (ติ๊กออกเพื่อข้ามชั้นที่ไม่ต้องการสร้าง เช่น ชั้น 1 เป็นที่จอดรถ)</span>
                                    </div>
                                    <div id="batch_custom_floors_list" class="space-y-2 max-h-72 overflow-y-auto pr-1">
                                        <!-- Dynamic floor rows rendered by renderBatchCustomFloorRows() -->
                                    </div>
                                </div>
                            </div>

                            <!-- Section 3: Room Type & Status -->
                            <div class="pt-4 border-t border-gray-100">
                                <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                                    <span class="w-2 h-2 rounded-full bg-indigo-600"></span>
                                    3. ประเภทห้องและสถานะเริ่มต้น
                                </h3>
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label class="block text-xs font-semibold text-gray-700 mb-1">ประเภทห้องพักเริ่มต้น</label>
                                        <select id="batch_inp_room_type" onchange="window.batchBuildingState.roomType = this.value; updateBatchBuildingPreview();" class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-indigo-500">
                                            ${(STATE.projectRoomTypes || [{ name: 'Standard' }]).map(t => `
                                                <option value="${t.name}" ${t.name === window.batchBuildingState.roomType ? 'selected' : ''}>${t.name}</option>
                                            `).join('')}
                                        </select>
                                    </div>
                                    <div>
                                        <label class="block text-xs font-semibold text-gray-700 mb-1">สถานะเริ่มต้น</label>
                                        <select id="batch_inp_status" onchange="window.batchBuildingState.status = this.value; updateBatchBuildingPreview();" class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-indigo-500">
                                            <option value="ห้องว่าง" selected>ห้องว่าง (ว่างพร้อมอยู่)</option>
                                            <option value="ปรับปรุง">ปรับปรุง (ปิดปรับปรุง / ซ่อมแซม)</option>
                                            <option value="ไม่ว่าง">ไม่ว่าง</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <!-- Section 4: Live Preview & Summary -->
                            <div class="pt-4 border-t border-gray-100">
                                <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                                    4. ภาพรวมและตัวอย่างเลขห้อง (Live Preview)
                                </h3>

                                <div class="bg-gray-50 border border-gray-200 rounded-2xl p-4 sm:p-5">
                                    <!-- Stats Cards -->
                                    <div class="grid grid-cols-3 gap-3 mb-4">
                                        <div class="bg-white p-3 rounded-xl border border-gray-100 shadow-2xs text-center">
                                            <span class="text-[11px] font-bold text-gray-500 uppercase">ตึกเป้าหมาย</span>
                                            <p id="lbl_preview_building" class="text-lg sm:text-xl font-bold text-indigo-600 truncate">${window.batchBuildingState.building || '-'}</p>
                                        </div>
                                        <div class="bg-white p-3 rounded-xl border border-gray-100 shadow-2xs text-center">
                                            <span class="text-[11px] font-bold text-gray-500 uppercase">จำนวนชั้น</span>
                                            <p id="lbl_preview_floors" class="text-lg sm:text-xl font-bold text-gray-800">${window.batchBuildingState.floors} ชั้น</p>
                                        </div>
                                        <div class="bg-white p-3 rounded-xl border border-gray-100 shadow-2xs text-center">
                                            <span class="text-[11px] font-bold text-gray-500 uppercase">รวมห้องทั้งหมด</span>
                                            <p id="lbl_preview_total_rooms" class="text-lg sm:text-xl font-bold text-emerald-600">0 ห้อง</p>
                                        </div>
                                    </div>

                                    <!-- Duplicate Alert Box -->
                                    <div id="batch_duplicate_alert" class="mb-4"></div>

                                    <!-- Per Floor Room Ranges Preview -->
                                    <div>
                                        <label class="block text-xs font-bold text-gray-600 mb-2">สรุปเลขห้องแต่ละชั้น:</label>
                                        <div id="batch_floor_summary_container" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                                            <!-- Floor summary chips -->
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Action Buttons -->
                            <div class="pt-6 border-t border-gray-200 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
                                <button type="button" onclick="renderSettings()" class="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-100 transition">
                                    ยกเลิก
                                </button>
                                <button type="button" id="btn_submit_batch" onclick="submitBatchBuilding()" 
                                        class="w-full sm:w-auto px-7 py-2.5 rounded-xl text-white text-sm font-bold shadow-md hover:shadow-lg transition transform hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-2"
                                        style="background-color: #4f46e5; background-image: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: #ffffff;">
                                    <i class="fa-solid fa-plus-circle" style="color: #ffffff;"></i>
                                    <span id="lbl_submit_btn_text" style="color: #ffffff;">สร้างตึกและห้องชุด</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('mainContent').innerHTML = html;
            renderBatchCustomFloorRows();
            updateBatchBuildingPreview();
        }

        function generateBatchRoomList() {
            const state = window.batchBuildingState;
            if (!state) return [];
            const bldg = (state.building || '').trim().toUpperCase();
            if (!bldg) return [];

            const rooms = [];
            const maxFloors = Math.min(Math.max(parseInt(state.floors) || 1, 1), 9);

            for (let f = 1; f <= maxFloors; f++) {
                let config = state.floorConfigs ? state.floorConfigs[f] : null;
                if (!config) {
                    config = { active: true, rooms: state.uniformRooms || 14 };
                }
                if (!config.active) continue;

                const count = Math.min(Math.max(parseInt(config.rooms) || 0, 0), 99);
                for (let r = 1; r <= count; r++) {
                    const paddedIdx = String(r).padStart(2, '0');
                    const roomNo = `${bldg}${f}${paddedIdx}`;
                    rooms.push({
                        roomNo: roomNo,
                        floor: f,
                        index: paddedIdx,
                        roomType: state.roomType || 'Standard',
                        status: state.status || 'ห้องว่าง'
                    });
                }
            }
            return rooms;
        }

        function checkBatchDuplicates(rooms) {
            const state = window.batchBuildingState;
            const project = (state && state.project) || STATE.currentProject;

            let currentProjectRooms = STATE.data || [];
            if (project !== STATE.currentProject && window.projectDataCache && window.projectDataCache[project]) {
                currentProjectRooms = window.projectDataCache[project];
            }

            const existingRoomNos = new Set(currentProjectRooms.map(r => r.roomNo));
            const duplicates = [];
            const newRooms = [];

            rooms.forEach(r => {
                if (existingRoomNos.has(r.roomNo)) {
                    duplicates.push(r.roomNo);
                } else {
                    newRooms.push(r);
                }
            });

            return { duplicates, newRooms };
        }

        function onBatchProjectChange(val) {
            if (!window.batchBuildingState) return;
            window.batchBuildingState.project = val;
            const pTypes = (STATE.allSettings || []).filter(s => s.project === val);
            const sel = document.getElementById('batch_inp_room_type');
            if (sel) {
                sel.innerHTML = (pTypes.length > 0 ? pTypes : [{ name: 'Standard' }]).map(t => `
                    <option value="${t.name}">${t.name}</option>
                `).join('');
                window.batchBuildingState.roomType = sel.value;
            }
            updateBatchBuildingPreview();
        }

        function onBatchBuildingInput(val) {
            if (!window.batchBuildingState) return;
            const cleanVal = (val || '').trim().toUpperCase();
            window.batchBuildingState.building = cleanVal;
            const inp = document.getElementById('batch_inp_building');
            if (inp && inp.value !== cleanVal) {
                inp.value = cleanVal;
            }
            updateBatchBuildingPreview();
        }

        function onBatchFloorsInput(val) {
            if (!window.batchBuildingState) return;
            let num = parseInt(val);
            if (isNaN(num) || num < 1) num = 1;
            if (num > 9) num = 9;
            window.batchBuildingState.floors = num;

            if (!window.batchBuildingState.floorConfigs) window.batchBuildingState.floorConfigs = {};
            for (let f = 1; f <= num; f++) {
                if (!window.batchBuildingState.floorConfigs[f]) {
                    window.batchBuildingState.floorConfigs[f] = { active: true, rooms: window.batchBuildingState.uniformRooms || 14 };
                }
            }

            const lbl = document.getElementById('lbl_uniform_floors');
            if (lbl) lbl.innerText = num;

            renderBatchCustomFloorRows();
            updateBatchBuildingPreview();
        }

        function setBatchRoomMode(mode) {
            if (!window.batchBuildingState) return;
            window.batchBuildingState.mode = mode;

            const btnU = document.getElementById('btn_mode_uniform');
            const btnC = document.getElementById('btn_mode_custom');
            const panelU = document.getElementById('panel_mode_uniform');
            const panelC = document.getElementById('panel_mode_custom');

            if (mode === 'uniform') {
                if (btnU) {
                    btnU.className = 'px-3 py-1.5 rounded-lg transition bg-white text-indigo-700 shadow-xs font-bold';
                }
                if (btnC) {
                    btnC.className = 'px-3 py-1.5 rounded-lg transition text-gray-600 hover:text-gray-900';
                }
                if (panelU) panelU.classList.remove('hidden');
                if (panelC) panelC.classList.add('hidden');

                const uRooms = window.batchBuildingState.uniformRooms || 14;
                for (let f = 1; f <= window.batchBuildingState.floors; f++) {
                    if (window.batchBuildingState.floorConfigs[f]) {
                        window.batchBuildingState.floorConfigs[f].rooms = uRooms;
                    }
                }
            } else {
                if (btnC) {
                    btnC.className = 'px-3 py-1.5 rounded-lg transition bg-white text-indigo-700 shadow-xs font-bold';
                }
                if (btnU) {
                    btnU.className = 'px-3 py-1.5 rounded-lg transition text-gray-600 hover:text-gray-900';
                }
                if (panelC) panelC.classList.remove('hidden');
                if (panelU) panelU.classList.add('hidden');
                renderBatchCustomFloorRows();
            }

            updateBatchBuildingPreview();
        }

        function onBatchUniformRoomsInput(val) {
            if (!window.batchBuildingState) return;
            let num = parseInt(val);
            if (isNaN(num) || num < 1) num = 1;
            if (num > 99) num = 99;
            window.batchBuildingState.uniformRooms = num;

            const inp = document.getElementById('batch_inp_uniform_rooms');
            if (inp && parseInt(inp.value) !== num) inp.value = num;

            for (let f = 1; f <= window.batchBuildingState.floors; f++) {
                if (!window.batchBuildingState.floorConfigs[f]) {
                    window.batchBuildingState.floorConfigs[f] = { active: true, rooms: num };
                } else {
                    window.batchBuildingState.floorConfigs[f].rooms = num;
                }
            }

            updateBatchBuildingPreview();
        }

        function adjustUniformRooms(delta) {
            if (!window.batchBuildingState) return;
            let current = window.batchBuildingState.uniformRooms || 14;
            onBatchUniformRoomsInput(current + delta);
        }

        function renderBatchCustomFloorRows() {
            const state = window.batchBuildingState;
            if (!state) return;
            const container = document.getElementById('batch_custom_floors_list');
            if (!container) return;

            let html = '';
            const bldg = (state.building || 'ตึก').trim().toUpperCase();

            for (let f = 1; f <= state.floors; f++) {
                if (!state.floorConfigs[f]) {
                    state.floorConfigs[f] = { active: true, rooms: state.uniformRooms || 14 };
                }
                const cfg = state.floorConfigs[f];
                const count = cfg.rooms || 0;
                const rangeText = count > 0 
                    ? `${bldg}${f}01 - ${bldg}${f}${String(count).padStart(2, '0')}`
                    : 'ไม่มีห้อง';

                html += `
                    <div class="flex items-center justify-between p-3 rounded-xl border transition ${cfg.active ? 'bg-white border-gray-200 shadow-2xs' : 'bg-gray-100/60 border-dashed border-gray-300 opacity-60'}">
                        <div class="flex items-center gap-3">
                            <input type="checkbox" id="chk_floor_${f}" ${cfg.active ? 'checked' : ''} onchange="toggleBatchFloorActive(${f}, this.checked)" class="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer">
                            <label for="chk_floor_${f}" class="text-sm font-bold text-gray-800 cursor-pointer">
                                ชั้น ${f}
                            </label>
                            <span class="text-xs text-gray-500 font-mono hidden sm:inline" id="lbl_floor_range_${f}">
                                (${rangeText})
                            </span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="flex items-center gap-1.5">
                                <input type="number" min="0" max="99" value="${count}" ${cfg.active ? '' : 'disabled'} oninput="onBatchFloorRoomsChange(${f}, this.value)" class="w-16 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-sm font-bold text-center focus:ring-2 focus:ring-indigo-500">
                                <span class="text-xs text-gray-500">ห้อง</span>
                            </div>
                            <button type="button" onclick="copyFloorRoomsToAll(${f})" title="นำจำนวนห้องของชั้น ${f} ไปใช้กับทุกชั้น" class="px-2 py-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-md transition ml-1">
                                ใช้ทุกชั้น
                            </button>
                        </div>
                    </div>
                `;
            }

            container.innerHTML = html;
        }

        function toggleBatchFloorActive(floor, checked) {
            if (!window.batchBuildingState || !window.batchBuildingState.floorConfigs[floor]) return;
            window.batchBuildingState.floorConfigs[floor].active = checked;
            renderBatchCustomFloorRows();
            updateBatchBuildingPreview();
        }

        function onBatchFloorRoomsChange(floor, count) {
            if (!window.batchBuildingState || !window.batchBuildingState.floorConfigs[floor]) return;
            let num = parseInt(count);
            if (isNaN(num) || num < 0) num = 0;
            if (num > 99) num = 99;
            window.batchBuildingState.floorConfigs[floor].rooms = num;

            const bldg = (window.batchBuildingState.building || 'ตึก').trim().toUpperCase();
            const lbl = document.getElementById(`lbl_floor_range_${floor}`);
            if (lbl) {
                lbl.innerText = num > 0 ? `(${bldg}${floor}01 - ${bldg}${floor}${String(num).padStart(2, '0')})` : '(ไม่มีห้อง)';
            }
            updateBatchBuildingPreview();
        }

        function copyFloorRoomsToAll(sourceFloor) {
            if (!window.batchBuildingState || !window.batchBuildingState.floorConfigs[sourceFloor]) return;
            const targetCount = window.batchBuildingState.floorConfigs[sourceFloor].rooms || 14;
            for (let f = 1; f <= window.batchBuildingState.floors; f++) {
                if (window.batchBuildingState.floorConfigs[f]) {
                    window.batchBuildingState.floorConfigs[f].rooms = targetCount;
                }
            }
            window.batchBuildingState.uniformRooms = targetCount;
            const inpU = document.getElementById('batch_inp_uniform_rooms');
            if (inpU) inpU.value = targetCount;
            renderBatchCustomFloorRows();
            updateBatchBuildingPreview();
            showToast('สำเร็จ', `กำหนดทุกชั้นเป็น ${targetCount} ห้องแล้ว`, 'success');
        }

        function updateBatchBuildingPreview() {
            const state = window.batchBuildingState;
            if (!state) return;

            const bldg = (state.building || '').trim().toUpperCase();
            const rooms = generateBatchRoomList();
            const { duplicates, newRooms } = checkBatchDuplicates(rooms);

            // Update labels
            const lblBldg = document.getElementById('lbl_preview_building');
            if (lblBldg) lblBldg.innerText = bldg || '-';

            const lblFloors = document.getElementById('lbl_preview_floors');
            if (lblFloors) lblFloors.innerText = `${state.floors} ชั้น`;

            const lblTotal = document.getElementById('lbl_preview_total_rooms');
            if (lblTotal) {
                lblTotal.innerHTML = `${rooms.length} ห้อง`;
            }

            // Floor summary chips
            const chipContainer = document.getElementById('batch_floor_summary_container');
            if (chipContainer) {
                let chipHtml = '';
                for (let f = 1; f <= state.floors; f++) {
                    const cfg = state.floorConfigs ? state.floorConfigs[f] : null;
                    if (!cfg || !cfg.active || cfg.rooms <= 0) continue;
                    const startRoom = `${bldg || '??'}${f}01`;
                    const endRoom = `${bldg || '??'}${f}${String(cfg.rooms).padStart(2, '0')}`;
                    chipHtml += `
                        <div class="bg-white p-2.5 rounded-xl border border-gray-200/80 shadow-2xs flex flex-col">
                            <div class="flex items-center justify-between text-gray-500 mb-0.5">
                                <span class="font-bold text-gray-800">ชั้น ${f}</span>
                                <span class="bg-indigo-50 text-indigo-700 font-bold px-1.5 py-0.5 rounded text-[11px]">${cfg.rooms} ห้อง</span>
                            </div>
                            <span class="font-mono text-gray-600 truncate">${startRoom} - ${endRoom}</span>
                        </div>
                    `;
                }
                if (!chipHtml) {
                    chipHtml = `<p class="col-span-full text-center text-gray-500 py-3">ยังไม่มีห้องที่จะถูกสร้าง (กรุณาระบุชื่อตึกและจำนวนห้อง)</p>`;
                }
                chipContainer.innerHTML = chipHtml;
            }

            // Duplicate Alert Banner
            const alertBox = document.getElementById('batch_duplicate_alert');
            const submitBtn = document.getElementById('btn_submit_batch');
            const btnText = document.getElementById('lbl_submit_btn_text');

            if (alertBox) {
                if (!bldg) {
                    alertBox.innerHTML = `
                        <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-2.5 text-xs text-amber-800">
                            <i class="fa-solid fa-circle-exclamation text-amber-500 text-sm shrink-0"></i>
                            <span>กรุณาระบุ <b>ชื่อ/รหัสตึก</b> เพื่อให้ระบบสร้างเลขห้องอัตโนมัติ</span>
                        </div>
                    `;
                    if (submitBtn) {
                        submitBtn.disabled = true;
                        submitBtn.style.opacity = '0.5';
                        submitBtn.style.cursor = 'not-allowed';
                    }
                    if (btnText) btnText.innerText = 'กรุณาระบุชื่อตึก';
                } else if (rooms.length === 0) {
                    alertBox.innerHTML = `
                        <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-2.5 text-xs text-amber-800">
                            <i class="fa-solid fa-circle-exclamation text-amber-500 text-sm shrink-0"></i>
                            <span>ยังไม่มีห้องที่จะถูกสร้าง กรุณาเปิดใช้งานอย่างน้อย 1 ชั้นที่มีจำนวนห้องมากกว่า 0</span>
                        </div>
                    `;
                    if (submitBtn) {
                        submitBtn.disabled = true;
                        submitBtn.style.opacity = '0.5';
                        submitBtn.style.cursor = 'not-allowed';
                    }
                    if (btnText) btnText.innerText = 'ไม่มีห้องให้สร้าง';
                } else if (duplicates.length > 0) {
                    const isAllDup = newRooms.length === 0;
                    const dupSample = duplicates.slice(0, 5).join(', ') + (duplicates.length > 5 ? ` และอีก ${duplicates.length - 5} ห้อง` : '');
                    alertBox.innerHTML = `
                        <div class="${isAllDup ? 'bg-red-50 border-red-200 text-red-800' : 'bg-amber-50 border-amber-200 text-amber-800'} border rounded-xl p-3 text-xs space-y-1">
                            <div class="flex items-center gap-2 font-bold">
                                <i class="fa-solid ${isAllDup ? 'fa-triangle-exclamation text-red-500' : 'fa-circle-exclamation text-amber-500'} text-sm shrink-0"></i>
                                <span>${isAllDup ? 'ห้องทั้งหมดในชุดนี้มีอยู่ในระบบแล้ว' : `พบเลขห้องที่ซ้ำกับในระบบ ${duplicates.length} ห้อง`}</span>
                            </div>
                            <p class="text-[11px] opacity-90 pl-6">
                                ${isAllDup 
                                    ? `ห้องเหล่านี้ (${dupSample}) มีอยู่แล้วในโครงการ ${state.project} ไม่สามารถสร้างซ้ำได้` 
                                    : `ระบบจะ<b>ข้ามห้องที่ซ้ำ</b>อัตโนมัติ (${dupSample}) และจะสร้างเฉพาะห้องใหม่จำนวน <b>${newRooms.length} ห้อง</b>`}
                            </p>
                        </div>
                    `;
                    if (submitBtn) {
                        submitBtn.disabled = isAllDup;
                        submitBtn.style.opacity = isAllDup ? '0.5' : '1';
                        submitBtn.style.cursor = isAllDup ? 'not-allowed' : 'pointer';
                    }
                    if (btnText) btnText.innerText = isAllDup ? 'ห้องทั้งหมดซ้ำในระบบ' : `สร้างเฉพาะห้องใหม่ (${newRooms.length} ห้อง)`;
                } else {
                    alertBox.innerHTML = `
                        <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2.5 text-xs text-emerald-800">
                            <i class="fa-solid fa-circle-check text-emerald-500 text-sm shrink-0"></i>
                            <span>พร้อมสร้าง: ตรวจสอบแล้วไม่มีเลขห้องซ้ำในโครงการ <b>${state.project}</b> (จะสร้างใหม่ทั้งหมด <b>${rooms.length} ห้อง</b>)</span>
                        </div>
                    `;
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.style.opacity = '1';
                        submitBtn.style.cursor = 'pointer';
                    }
                    if (btnText) btnText.innerText = `สร้างตึก ${bldg} (ทั้งหมด ${rooms.length} ห้อง)`;
                }
            }
        }

        function submitBatchBuilding() {
            const state = window.batchBuildingState;
            if (!state) return;

            const bldg = (state.building || '').trim().toUpperCase();
            if (!bldg) {
                showToast('แจ้งเตือน', 'กรุณาระบุชื่อ/รหัสตึก', 'error');
                return;
            }

            const rooms = generateBatchRoomList();
            if (rooms.length === 0) {
                showToast('แจ้งเตือน', 'กรุณากำหนดจำนวนห้องอย่างน้อย 1 ห้อง', 'error');
                return;
            }

            const { duplicates, newRooms } = checkBatchDuplicates(rooms);
            if (newRooms.length === 0) {
                showToast('ผิดพลาด', 'ห้องทั้งหมดมีอยู่ในระบบแล้ว ไม่สามารถสร้างซ้ำได้', 'error');
                return;
            }

            let confirmMsg = `
                <div class="text-left space-y-2 text-sm text-gray-700">
                    <p>ยืนยันการสร้างตึก <b>${bldg}</b> ในโครงการ <b>${state.project}</b> หรือไม่?</p>
                    <div class="bg-gray-50 p-3 rounded-lg border border-gray-200 text-xs space-y-1">
                        <div>• ตึก: <b class="text-indigo-600">${bldg}</b></div>
                        <div>• จำนวนชั้น: <b>${state.floors} ชั้น</b></div>
                        <div>• ห้องที่จะสร้างใหม่: <b class="text-emerald-600">${newRooms.length} ห้อง</b></div>
                        <div>• ประเภทห้องเริ่มต้น: <b>${state.roomType || 'Standard'}</b></div>
                        <div>• สถานะเริ่มต้น: <b>${state.status || 'ห้องว่าง'}</b></div>
                        ${duplicates.length > 0 ? `<div class="text-amber-600">• ข้ามห้องเดิมที่ซ้ำ: <b>${duplicates.length} ห้อง</b></div>` : ''}
                    </div>
                    <p class="text-xs text-gray-500">ระบบจะทำการบันทึกข้อมูลและอัปเดตผังห้องให้แบบ Real-time ทันที</p>
                </div>
            `;

            showConfirmModal(
                'ยืนยันการสร้างตึกและห้องชุด',
                confirmMsg,
                async () => {
                    showLoading(true);
                    try {
                        const res = await callApi('batchCreateRooms', {
                            project: state.project,
                            building: bldg,
                            rooms: newRooms,
                            user: STATE.user
                        });
                        showLoading(false);

                        if (res.success) {
                            showToast('สำเร็จ', res.message, 'success');
                            // Reload data
                            await fetchProjectData(state.project, true, true);

                            // Navigate to room list of the newly created building
                            if (typeof renderRoomList === 'function') {
                                renderRoomList(bldg);
                            } else if (typeof renderVisualMap === 'function') {
                                renderVisualMap();
                            } else {
                                renderSettings();
                            }
                        } else {
                            showToast('ผิดพลาด', res.message, 'error');
                        }
                    } catch (err) {
                        showLoading(false);
                        showToast('Error', err.message, 'error');
                    }
                },
                'fa-city',
                'bg-indigo-600'
            );
        }

        // =====================================================
        // SETTINGS: ROOM RECYCLE BIN & 30-DAY RETENTION (ADMIN)
        // =====================================================

        let currentRecycleBinRooms = [];
        let recycleBinSearchTerm = '';

        async function renderSettingsRoomRecycleBin(targetProject = null) {
            if (!STATE.user || STATE.user.role !== 'Admin') {
                showToast('Access Denied', 'เฉพาะสิทธิ์ Admin เท่านั้นที่สามารถจัดการถังขยะได้', 'error');
                if (typeof renderSettings === 'function') renderSettings();
                return;
            }

            STATE.currentView = 'settings_recycle_bin';
            const project = targetProject || STATE.currentProject || (PROJECTS && PROJECTS[0]) || 'กอล์ฟวิว';
            recycleBinSearchTerm = '';

            const html = `
                <div class="max-w-5xl mx-auto p-4 sm:p-6 fade-in-up pb-24">
                    <!-- Top Navigation -->
                    <div class="flex items-center justify-between mb-4">
                        <button onclick="renderSettings()" class="text-gray-500 hover:text-rose-600 flex items-center text-sm font-semibold transition group">
                            <i class="fa-solid fa-arrow-left mr-2 group-hover:-translate-x-1 transition-transform"></i> กลับไปหน้าตั้งค่า
                        </button>
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-700 text-xs font-bold rounded-full border border-rose-200">
                            <i class="fa-solid fa-shield-halved text-[11px]"></i> Admin Feature
                        </span>
                    </div>

                    <!-- Main Container -->
                    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <!-- Banner Header -->
                        <div class="bg-gradient-to-r from-rose-600 via-rose-700 to-red-700 px-6 py-6 text-white relative overflow-hidden">
                            <div class="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <div class="flex items-center gap-3 mb-1">
                                        <div class="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-xl shadow-md shrink-0" style="background-color: #ffffff; color: #e11d48;">
                                            <i class="fa-solid fa-trash-can" style="color: #e11d48;"></i>
                                        </div>
                                        <h2 class="text-2xl font-bold tracking-tight">ถังขยะห้องพัก & กู้คืนข้อมูล</h2>
                                    </div>
                                    <p class="text-rose-100 text-xs sm:text-sm">ตรวจสอบประวัติห้องที่ถูกลบ กู้คืนกลับสู่ตึกเดิมได้ภายใน 30 วัน หลังจาก 30 วันระบบจะล้างข้อมูลถาวร</p>
                                </div>
                                <div class="shrink-0 flex items-center gap-2">
                                    <button type="button" onclick="loadRecycleBinData('${project}')" class="px-3.5 py-2 bg-white hover:bg-rose-50 text-rose-600 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md active:scale-95" style="background-color: #ffffff; color: #e11d48;">
                                        <i class="fa-solid fa-arrows-rotate text-xs" style="color: #e11d48;"></i>
                                        <span style="color: #e11d48; font-weight: 700;">รีเฟรช</span>
                                    </button>
                                </div>
                            </div>
                            <div class="absolute -right-10 -bottom-10 opacity-10 text-white text-9xl pointer-events-none select-none">
                                <i class="fa-solid fa-trash"></i>
                            </div>
                        </div>

                        <!-- Filter & Search Controls -->
                        <div class="p-4 sm:p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div class="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                                <div class="w-full sm:w-auto">
                                    <select id="recycle_project_select" onchange="renderSettingsRoomRecycleBin(this.value)" class="w-full sm:w-56 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-rose-500 shadow-2xs">
                                        ${(STATE.user.role === 'Admin' ? PROJECTS : (STATE.user.projects || [STATE.currentProject])).map(p => `
                                            <option value="${p}" ${p === project ? 'selected' : ''}>${p}</option>
                                        `).join('')}
                                    </select>
                                </div>
                                <div class="relative w-full sm:w-64">
                                    <i class="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs"></i>
                                    <input type="text" id="recycle_search_inp" oninput="onRecycleBinSearch(this.value)" placeholder="ค้นหาเลขห้องหรือตึก..." class="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-rose-500 shadow-2xs">
                                </div>
                            </div>
                            <div class="text-xs text-gray-500 flex items-center gap-2">
                                <span>พบทั้งหมด: <b id="lbl_recycle_count" class="text-rose-600 font-bold">0</b> ห้อง</span>
                            </div>
                        </div>

                        <!-- Deleted Rooms Container -->
                        <div class="p-4 sm:p-6" id="recycle_rooms_container">
                            <div class="text-center py-12 text-gray-500">
                                <i class="fa-solid fa-spinner fa-spin text-2xl mb-2 text-rose-500"></i>
                                <p class="text-xs">กำลังโหลดข้อมูลห้องในถังขยะ...</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('mainContent').innerHTML = html;
            await loadRecycleBinData(project);
        }

        async function loadRecycleBinData(project) {
            const container = document.getElementById('recycle_rooms_container');
            if (!container) return;

            container.innerHTML = `
                <div class="text-center py-12 text-gray-500">
                    <i class="fa-solid fa-spinner fa-spin text-2xl mb-2 text-rose-500"></i>
                    <p class="text-xs">กำลังโหลดข้อมูลห้องในถังขยะ...</p>
                </div>
            `;

            try {
                const res = await callApi('getDeletedRooms', { project: project }, { silent: true });
                if (res.success) {
                    currentRecycleBinRooms = res.rooms || [];
                    if (res.purgedCount && res.purgedCount > 0) {
                        showToast('ล้างข้อมูลอัตโนมัติ', `ระบบได้ล้างห้องที่หมดอายุเกิน 30 วันออกจากระบบถาวรแล้ว ${res.purgedCount} ห้อง`, 'info');
                    }
                    renderRecycleBinRoomsList();
                } else {
                    container.innerHTML = `
                        <div class="p-6 text-center text-red-500">
                            <i class="fa-solid fa-circle-exclamation text-3xl mb-2"></i>
                            <p class="font-bold">เกิดข้อผิดพลาดในการโหลดข้อมูล</p>
                            <p class="text-xs text-gray-500 mt-1">${res.message}</p>
                        </div>
                    `;
                }
            } catch (err) {
                container.innerHTML = `
                    <div class="p-6 text-center text-red-500">
                        <i class="fa-solid fa-circle-exclamation text-3xl mb-2"></i>
                        <p class="font-bold">เกิดข้อผิดพลาดในการโหลดข้อมูล</p>
                        <p class="text-xs text-gray-500 mt-1">${err.message}</p>
                    </div>
                `;
            }
        }

        function onRecycleBinSearch(val) {
            recycleBinSearchTerm = (val || '').trim().toLowerCase();
            renderRecycleBinRoomsList();
        }

        function formatRecycleDateTimeThai(timestampOrMillis) {
            if (!timestampOrMillis) return '-';
            let date;
            if (typeof timestampOrMillis === 'number') {
                date = new Date(timestampOrMillis);
            } else if (timestampOrMillis.toDate) {
                date = timestampOrMillis.toDate();
            } else if (timestampOrMillis.seconds) {
                date = new Date(timestampOrMillis.seconds * 1000);
            } else {
                date = new Date(timestampOrMillis);
            }
            if (isNaN(date.getTime())) return '-';
            const day = date.getDate();
            const monthNames = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
            const month = monthNames[date.getMonth()];
            const year = date.getFullYear() + 543;
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${day} ${month} ${year} เวลา ${hours}:${minutes} น.`;
        }

        function renderRecycleBinRoomsList() {
            const container = document.getElementById('recycle_rooms_container');
            const countLbl = document.getElementById('lbl_recycle_count');
            if (!container) return;

            let filtered = currentRecycleBinRooms;
            if (recycleBinSearchTerm) {
                filtered = filtered.filter(item => {
                    const rNo = (item.roomNo || '').toLowerCase();
                    const bldg = (item.building || '').toLowerCase();
                    return rNo.includes(recycleBinSearchTerm) || bldg.includes(recycleBinSearchTerm);
                });
            }

            if (countLbl) countLbl.innerText = filtered.length;

            if (filtered.length === 0) {
                container.innerHTML = `
                    <div class="text-center py-16">
                        <div class="w-16 h-16 bg-rose-50 text-rose-300 rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
                            <i class="fa-solid fa-trash-can"></i>
                        </div>
                        <h3 class="text-base font-bold text-gray-700">ไม่มีห้องในถังขยะ</h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                            ${recycleBinSearchTerm ? 'ไม่พบห้องที่ตรงกับคำค้นหา' : 'ยังไม่มีห้องที่ถูกลบในโครงการนี้ หรือห้องที่หมดอายุเกิน 30 วันถูกล้างถาวรเรียบร้อยแล้ว'}
                        </p>
                    </div>
                `;
                return;
            }

            const now = Date.now();
            let html = `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">`;

            filtered.forEach(item => {
                const expMillis = item.expiresAtMillis || (item.deletedAtMillis ? item.deletedAtMillis + (30 * 86400000) : 0);
                const remainingMillis = expMillis - now;
                const remainingDays = Math.max(Math.ceil(remainingMillis / (24 * 60 * 60 * 1000)), 0);
                const rData = item.roomData || {};

                let badgeHtml = '';
                if (remainingDays > 7) {
                    badgeHtml = `<span class="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[11px] font-bold flex items-center gap-1.5"><i class="fa-solid fa-clock-rotate-left text-[11px]"></i> เหลือกู้คืนอีก ${remainingDays} วัน</span>`;
                } else if (remainingDays > 0) {
                    badgeHtml = `<span class="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-[11px] font-bold flex items-center gap-1.5"><i class="fa-solid fa-hourglass-half text-[11px]"></i> เหลือกู้คืนอีก ${remainingDays} วัน</span>`;
                } else {
                    badgeHtml = `<span class="px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-full text-[11px] font-bold flex items-center gap-1.5"><i class="fa-solid fa-triangle-exclamation text-[11px]"></i> หมดอายุวันนี้ (พร้อมลบถาวร)</span>`;
                }

                html += `
                    <div class="bg-white border border-gray-200 hover:border-rose-200 hover:shadow-md transition rounded-2xl p-4 flex flex-col justify-between space-y-3">
                        <div class="flex items-start justify-between gap-3">
                            <div class="flex items-center gap-3">
                                <div class="w-12 h-12 rounded-xl bg-gray-100 border border-gray-200 flex flex-col items-center justify-center font-bold text-gray-800 shrink-0">
                                    <span class="text-xs text-gray-500 font-normal">ตึก</span>
                                    <span class="text-sm font-black text-rose-600 leading-none">${item.building || '-'}</span>
                                </div>
                                <div>
                                    <h4 class="text-lg font-black text-gray-900 tracking-wide">${item.roomNo}</h4>
                                    <div class="flex flex-wrap items-center gap-1.5 mt-0.5">
                                        <span class="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[11px] font-medium">${rData.roomType || 'Standard'}</span>
                                        <span class="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[11px] font-medium">สถานะเดิม: ${rData.status || 'ห้องว่าง'}</span>
                                    </div>
                                </div>
                            </div>
                            <div>${badgeHtml}</div>
                        </div>

                        <!-- Date & User Info -->
                        <div class="bg-gray-50/80 rounded-xl p-2.5 text-xs text-gray-500 space-y-1 border border-gray-100">
                            <div class="flex items-center justify-between">
                                <span class="text-gray-500">วันที่ลบ:</span>
                                <span class="font-medium text-gray-700">${formatRecycleDateTimeThai(item.deletedAt || item.deletedAtMillis)}</span>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-gray-500">ผู้ทำรายการ:</span>
                                <span class="font-medium text-gray-700">${item.deletedBy || 'Admin'}</span>
                            </div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="flex items-center justify-end gap-2 pt-1 border-t border-gray-100">
                            <button type="button" onclick="confirmPermanentDeleteRoom('${item.project}', '${item.roomNo}')" class="px-3 py-1.5 text-xs font-semibold text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition flex items-center gap-1" title="ลบถาวรทันที">
                                <i class="fa-solid fa-trash-can text-[11px]"></i>
                                <span>ลบถาวร</span>
                            </button>
                            <button type="button" onclick="confirmRestoreRoom('${item.project}', '${item.roomNo}', '${item.building}')" class="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-xs transition flex items-center gap-1.5">
                                <i class="fa-solid fa-rotate-left text-[11px]"></i>
                                <span>กู้คืนห้อง</span>
                            </button>
                        </div>
                    </div>
                `;
            });

            html += `</div>`;
            container.innerHTML = html;
        }

        function confirmRestoreRoom(project, roomNo, building) {
            showConfirmModal(
                'กู้คืนห้องพัก',
                `ยืนยันการกู้คืนห้อง <b>${roomNo}</b> กลับสู่ตึก <b>${building}</b> ในโครงการ <b>${project}</b> หรือไม่?<br><br><span class="text-xs text-gray-500">ข้อมูลห้องเดิมจะถูกนำกลับเข้าตึก และแสดงในผังห้องทันที</span>`,
                async () => {
                    showLoading(true);
                    try {
                        const res = await callApi('restoreRoom', {
                            project: project,
                            roomNo: roomNo,
                            user: STATE.user
                        });
                        showLoading(false);
                        if (res.success) {
                            showToast('สำเร็จ', res.message, 'success');
                            await fetchProjectData(project, true, true);
                            await loadRecycleBinData(project);
                        } else {
                            showToast('ผิดพลาด', res.message, 'error');
                        }
                    } catch (err) {
                        showLoading(false);
                        showToast('Error', err.message, 'error');
                    }
                },
                'fa-rotate-left',
                'bg-emerald-600'
            );
        }

        function confirmPermanentDeleteRoom(project, roomNo) {
            showConfirmModal(
                'ลบห้องถาวร',
                `คุณต้องการลบห้อง <b>${roomNo}</b> ออกจากระบบและถังขยะถาวรทันทีหรือไม่?<br><br><span class="text-xs text-red-600 font-bold">⚠️ คำเตือน: ข้อมูลจะถูกลบออกจาก Firebase ทันที และไม่สามารถกู้คืนได้อีก</span>`,
                async () => {
                    showLoading(true);
                    try {
                        const res = await callApi('permanentDeleteRoom', {
                            project: project,
                            roomNo: roomNo,
                            user: STATE.user
                        });
                        showLoading(false);
                        if (res.success) {
                            showToast('สำเร็จ', res.message, 'success');
                            await loadRecycleBinData(project);
                        } else {
                            showToast('ผิดพลาด', res.message, 'error');
                        }
                    } catch (err) {
                        showLoading(false);
                        showToast('Error', err.message, 'error');
                    }
                },
                'fa-trash-can',
                'bg-red-600'
            );
        }

        // =====================================================
        // ROOM CSV / EXCEL IMPORT & EXPORT (ADMIN ONLY)
        // =====================================================

        let currentCsvImportState = {
            fileName: '',
            parsedRows: [],
            diffSummary: { total: 0, changed: 0, unchanged: 0, errors: 0 },
            validatedRows: [],
            filterMode: 'all', // 'all', 'changed', 'error'
            selectedFields: ['roomType', 'status', 'moveInDate', 'roomPrice', 'tenantType', 'bookingDuration', 'noBookingExpiry', 'remark', 'isSampleRoom'],
            snapshotsCache: []
        };

        const CSV_FIELD_DEFS = [
            { key: 'roomNo', label: 'เลขห้อง', required: true, editable: false },
            { key: 'building', label: 'ตึก (อ้างอิง)', required: false, editable: false },
            { key: 'roomType', label: 'ประเภทห้อง', required: false, editable: true },
            { key: 'status', label: 'สถานะ', required: false, editable: true },
            { key: 'roomPrice', label: 'ราคาห้อง', required: false, editable: true },
            { key: 'tenantType', label: 'ประเภทผู้พัก', required: false, editable: true },
            { key: 'moveInDate', label: 'วันที่เข้าอยู่/ตัดหนี', required: false, editable: true },
            { key: 'bookingDuration', label: 'ระยะการจอง(วัน)', required: false, editable: true },
            { key: 'noBookingExpiry', label: 'ไม่กำหนดวันหมดจอง', required: false, editable: true },
            { key: 'remark', label: 'หมายเหตุ', required: false, editable: true },
            { key: 'isSampleRoom', label: 'ห้องตัวอย่าง', required: false, editable: true }
        ];

        function renderSettingsRoomCsv(activeTab = 'export') {
            if (!STATE.user || STATE.user.role !== 'Admin') {
                return showToast('Access Denied', 'ฟังก์ชันนี้สำหรับ Admin เท่านั้น', 'error');
            }
            STATE.currentView = 'settings_room_csv';

            const project = STATE.currentProject;
            const projectRooms = STATE.data || [];
            const buildings = [...new Set(projectRooms.map(r => parseRoomInfo(r.roomNo).building))]
                .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

            const statuses = STATE.projectRoomStatuses && STATE.projectRoomStatuses.length > 0
                ? STATE.projectRoomStatuses.map(s => s.name)
                : ['ห้องว่าง', 'ห้องจอง', 'ไม่ว่าง', 'ปรับปรุง', 'ห้องออกคืนประกัน', 'ห้องตัดหนี'];

            const roomTypes = STATE.projectRoomTypes && STATE.projectRoomTypes.length > 0
                ? STATE.projectRoomTypes.map(t => t.name)
                : ['Standard'];

            let html = `
                <div class="p-4 md:p-8 max-w-5xl mx-auto fade-in-up pb-24">
                    <!-- Header -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <div class="flex items-center gap-3">
                            <button onclick="renderSettings()" class="w-10 h-10 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50 flex items-center justify-center transition shadow-xs" title="กลับไปหน้าตั้งค่า">
                                <i class="fa-solid fa-arrow-left"></i>
                            </button>
                            <div>
                                <h1 class="text-xl md:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                                    <i class="fa-solid fa-file-csv text-emerald-600"></i> นำเข้า / ส่งออกข้อมูลห้อง (CSV/Excel)
                                </h1>
                                <p class="text-xs md:text-sm text-gray-500 mt-0.5">โครงการ: <span class="font-bold text-emerald-700">${escapeHtml(project || '-')}</span> (${projectRooms.length} ห้อง)</p>
                            </div>
                        </div>

                        <!-- Mode Tabs -->
                        <div class="flex flex-wrap bg-gray-200/80 p-1 rounded-xl self-start sm:self-auto gap-1">
                            <button type="button" onclick="switchCsvTab('export')" id="csvTabBtn_export"
                                class="px-3.5 py-2 rounded-lg text-xs md:text-sm font-bold transition flex items-center gap-1.5 ${activeTab === 'export' ? 'bg-white text-emerald-700 shadow-xs' : 'text-gray-600 hover:text-gray-900'}">
                                <i class="fa-solid fa-cloud-arrow-down"></i> ส่งออก
                            </button>
                            <button type="button" onclick="switchCsvTab('import')" id="csvTabBtn_import"
                                class="px-3.5 py-2 rounded-lg text-xs md:text-sm font-bold transition flex items-center gap-1.5 ${activeTab === 'import' ? 'bg-white text-emerald-700 shadow-xs' : 'text-gray-600 hover:text-gray-900'}">
                                <i class="fa-solid fa-cloud-arrow-up"></i> นำเข้า
                            </button>
                            <button type="button" onclick="switchCsvTab('rollback')" id="csvTabBtn_rollback"
                                class="px-3.5 py-2 rounded-lg text-xs md:text-sm font-bold transition flex items-center gap-1.5 ${activeTab === 'rollback' ? 'bg-white text-amber-700 shadow-xs' : 'text-gray-600 hover:text-gray-900'}">
                                <i class="fa-solid fa-clock-rotate-left"></i> ประวัติ & คืนค่า
                            </button>
                        </div>
                    </div>

                    <!-- TAB 1: EXPORT -->
                    <div id="csvPanel_export" class="${activeTab === 'export' ? '' : 'hidden'} space-y-6">
                        <div class="bg-white rounded-2xl shadow-xs border border-gray-200/90 p-5 md:p-6">
                            <h2 class="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <span class="w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">1</span>
                                ตัวกรองข้อมูลที่ต้องการส่งออก
                            </h2>
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label class="label">เลือกตึก</label>
                                    <select id="csv_exp_building" class="input-field font-medium">
                                        <option value="All">ทุกตึก (${buildings.length} ตึก)</option>
                                        ${buildings.map(b => `<option value="${escapeHtml(b)}">${escapeHtml(window.formatBuildingOptionLabel ? window.formatBuildingOptionLabel(b) : 'ตึก ' + b)}</option>`).join('')}
                                    </select>
                                </div>
                                <div>
                                    <label class="label">เลือกสถานะ</label>
                                    <select id="csv_exp_status" class="input-field font-medium">
                                        <option value="All">ทุกสถานะ (${statuses.length} สถานะ)</option>
                                        ${statuses.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div class="bg-white rounded-2xl shadow-xs border border-gray-200/90 p-5 md:p-6">
                            <div class="flex items-center justify-between mb-3">
                                <h2 class="text-base font-bold text-gray-900 flex items-center gap-2">
                                    <span class="w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">2</span>
                                    เลือกคอลัมน์ที่จะนำไปแก้ไข
                                </h2>
                                <button type="button" onclick="toggleAllCsvExportCheckboxes()" class="text-xs text-emerald-700 font-semibold hover:underline">เลือก / ยกเลิกทั้งหมด</button>
                            </div>
                            <p class="text-xs text-gray-500 mb-4">* คอลัมน์ <b>เลขห้อง</b> จะถูกส่งออกเสมอเพื่อใช้เป็นรหัสอ้างอิง</p>
                            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                ${CSV_FIELD_DEFS.map(f => `
                                    <label class="flex items-center gap-2 p-2.5 rounded-xl border border-gray-200 bg-gray-50/50 hover:bg-emerald-50/40 cursor-pointer transition text-xs font-medium text-gray-800">
                                        <input type="checkbox" name="csv_exp_field" value="${f.key}" ${f.required ? 'checked disabled' : 'checked'} class="rounded text-emerald-600 focus:ring-emerald-500 border-gray-300">
                                        <span>${f.label}</span>
                                        ${f.required ? '<span class="text-[10px] text-red-500 font-bold">*</span>' : ''}
                                    </label>
                                `).join('')}
                            </div>
                        </div>

                        <!-- Reference Box -->
                        <div class="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 md:p-5">
                            <h3 class="text-xs md:text-sm font-bold text-emerald-950 flex items-center gap-1.5 mb-2">
                                <i class="fa-solid fa-circle-info text-emerald-600"></i> ค่าอ้างอิงที่ระบบของโครงการนี้รองรับ (กรุณาพิมพ์ให้ตรงตอนแก้ไขไฟล์)
                            </h3>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-emerald-900 mt-2">
                                <div class="bg-white/80 p-2.5 rounded-xl border border-emerald-100">
                                    <span class="font-bold text-emerald-950 block mb-1">รายชื่อสถานะที่ถูกต้อง:</span>
                                    <div class="flex flex-wrap gap-1">
                                        ${statuses.map(s => `<span class="bg-emerald-100/90 text-emerald-800 px-2 py-0.5 rounded-full text-[11px] font-semibold">${escapeHtml(s)}</span>`).join('')}
                                    </div>
                                </div>
                                <div class="bg-white/80 p-2.5 rounded-xl border border-emerald-100">
                                    <span class="font-bold text-emerald-950 block mb-1">รายชื่อประเภทห้อง:</span>
                                    <div class="flex flex-wrap gap-1">
                                        ${roomTypes.map(t => `<span class="bg-emerald-100/90 text-emerald-800 px-2 py-0.5 rounded-full text-[11px] font-semibold">${escapeHtml(t)}</span>`).join('')}
                                    </div>
                                    <div class="mt-2 text-[11px] text-emerald-800">
                                        <b>ประเภทผู้พัก:</b> <code>นักศึกษา</code> หรือ <code>บุคคลทั่วไป</code> (หรือปล่อยว่างได้)
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="flex flex-col sm:flex-row gap-3 pt-2">
                            <button type="button" onclick="exportRoomsData('csv')"
                                class="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 min-h-[46px]">
                                <i class="fa-solid fa-file-csv text-lg"></i> ดาวน์โหลด CSV (UTF-8 BOM สำหรับ Excel)
                            </button>
                            <button type="button" onclick="exportRoomsData('xlsx')"
                                class="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 min-h-[46px]">
                                <i class="fa-solid fa-file-excel text-lg"></i> ดาวน์โหลด Excel (.xlsx)
                            </button>
                        </div>
                    </div>

                    <!-- TAB 2: IMPORT -->
                    <div id="csvPanel_import" class="${activeTab === 'import' ? '' : 'hidden'} space-y-6">
                        <!-- Step 1: Upload File -->
                        <div class="bg-white rounded-2xl shadow-xs border border-gray-200/90 p-5 md:p-6">
                            <h2 class="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <span class="w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">1</span>
                                เลือกไฟล์ที่ต้องการนำเข้า (.csv หรือ .xlsx)
                            </h2>
                            <div class="border-2 border-dashed border-gray-300 hover:border-emerald-500 rounded-2xl p-6 md:p-8 text-center transition bg-gray-50/50 cursor-pointer" onclick="document.getElementById('csvFileInput').click()">
                                <input type="file" id="csvFileInput" accept=".csv, .xlsx, .xls" class="hidden" onchange="handleCsvFileSelected(event)">
                                <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3 text-2xl">
                                    <i class="fa-solid fa-cloud-arrow-up"></i>
                                </div>
                                <p class="text-sm md:text-base font-bold text-gray-800" id="csvUploadLabel">คลิกเพื่อเลือกไฟล์ หรือลากไฟล์มาวางที่นี่</p>
                                <p class="text-xs text-gray-500 mt-1">รองรับไฟล์ CSV (UTF-8) และ Excel (.xlsx) จากการส่งออก</p>
                            </div>
                        </div>

                        <!-- Step 2: Field Mapping & Options (Shown after file loaded) -->
                        <div id="csvFieldMappingCard" class="hidden bg-white rounded-2xl shadow-xs border border-gray-200/90 p-5 md:p-6 space-y-4">
                            <div class="flex items-center justify-between">
                                <h2 class="text-base font-bold text-gray-900 flex items-center gap-2">
                                    <span class="w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">2</span>
                                    เลือกคอลัมน์ที่ต้องการอัปเดตเข้าระบบ
                                </h2>
                                <span class="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full" id="csvFileRowsBadge">พบ 0 แถว</span>
                            </div>
                            <p class="text-xs text-gray-500">เลือกเฉพาะคอลัมน์ที่คุณต้องการอัปเดต (ฟิลด์ที่ไม่เลือกจะคงค่าเดิมของห้องนั้นไว้ 100% ไม่ถูกเขียนทับ)</p>
                            <div id="csvFieldCheckboxesContainer" class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                <!-- Dynamic checkboxes -->
                            </div>
                        </div>

                        <!-- Step 3: Preview & Validation Results -->
                        <div id="csvPreviewCard" class="hidden bg-white rounded-2xl shadow-xs border border-gray-200/90 p-5 md:p-6 space-y-5">
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
                                <div>
                                    <h2 class="text-base font-bold text-gray-900 flex items-center gap-2">
                                        <span class="w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">3</span>
                                        ผลการตรวจสอบความถูกต้อง (Validation & Preview)
                                    </h2>
                                    <p class="text-xs text-gray-500 mt-0.5">ระบบจะบล็อกการนำเข้าทั้งหมดหากมีข้อผิดพลาด เพื่อป้องกันข้อมูลห้องเสียหาย</p>
                                </div>

                                <!-- Filter Buttons -->
                                <div class="flex bg-gray-100 p-1 rounded-xl text-xs font-bold self-start">
                                    <button type="button" onclick="setCsvPreviewFilter('all')" id="btnFilter_all" class="px-3 py-1.5 rounded-lg bg-white shadow-xs text-gray-800">ทั้งหมด</button>
                                    <button type="button" onclick="setCsvPreviewFilter('changed')" id="btnFilter_changed" class="px-3 py-1.5 rounded-lg text-emerald-700">เปลี่ยนแปลง</button>
                                    <button type="button" onclick="setCsvPreviewFilter('error')" id="btnFilter_error" class="px-3 py-1.5 rounded-lg text-red-600">ข้อผิดพลาด</button>
                                </div>
                            </div>

                            <!-- Stat Cards -->
                            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                                <div class="bg-gray-50 p-3 rounded-xl border border-gray-200">
                                    <span class="text-xs text-gray-500 font-semibold block">ทั้งหมดในไฟล์</span>
                                    <span class="text-lg md:text-xl font-black text-gray-900" id="stat_total">0</span>
                                </div>
                                <div class="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                                    <span class="text-xs text-emerald-700 font-semibold block">จะอัปเดตจริง</span>
                                    <span class="text-lg md:text-xl font-black text-emerald-700" id="stat_changed">0</span>
                                </div>
                                <div class="bg-gray-50 p-3 rounded-xl border border-gray-200">
                                    <span class="text-xs text-gray-500 font-semibold block">ข้อมูลเหมือนเดิม</span>
                                    <span class="text-lg md:text-xl font-black text-gray-600" id="stat_unchanged">0</span>
                                </div>
                                <div class="bg-red-50 p-3 rounded-xl border border-red-200" id="statBox_errors">
                                    <span class="text-xs text-red-700 font-semibold block">พบข้อผิดพลาด</span>
                                    <span class="text-lg md:text-xl font-black text-red-600" id="stat_errors">0</span>
                                </div>
                            </div>

                            <!-- Error Alert Box -->
                            <div id="csvErrorAlertBox" class="hidden bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-800">
                                <div class="flex items-center gap-2 font-bold text-sm mb-1 text-red-900">
                                    <i class="fa-solid fa-triangle-exclamation text-red-600 text-base"></i> ไม่สามารถนำเข้าได้: พบข้อมูลที่ไม่ตรงกับระบบ
                                </div>
                                <p>กรุณาแก้ไขแถวที่ระบุในตารางด้านล่างให้ถูกต้องตามค่าอ้างอิง แล้วอัปโหลดไฟล์ใหม่อีกครั้ง</p>
                            </div>

                            <!-- Preview Table -->
                            <div class="border border-gray-200 rounded-xl overflow-hidden max-h-96 overflow-y-auto">
                                <table class="w-full text-left text-xs text-gray-700 divide-y divide-gray-200">
                                    <thead class="bg-gray-100 text-gray-600 font-bold sticky top-0 z-10">
                                        <tr>
                                            <th class="py-2.5 px-3">แถว</th>
                                            <th class="py-2.5 px-3">เลขห้อง</th>
                                            <th class="py-2.5 px-3">สถานะผลลัพธ์</th>
                                            <th class="py-2.5 px-3">รายละเอียดการเปลี่ยนแปลง (เดิม ➔ ใหม่)</th>
                                        </tr>
                                    </thead>
                                    <tbody id="csvPreviewTbody" class="divide-y divide-gray-100 bg-white">
                                        <!-- Rows -->
                                    </tbody>
                                </table>
                            </div>

                            <!-- Commit Button -->
                            <div class="pt-3 border-t flex flex-col sm:flex-row items-center justify-between gap-3">
                                <span class="text-xs text-gray-500" id="csvCommitNote">ตรวจสอบข้อมูลก่อนกดยืนยัน</span>
                                <button type="button" id="btnConfirmImportCsv" onclick="confirmExecuteImportCsv()" disabled
                                    class="w-full sm:w-auto px-6 py-3 bg-gray-400 text-white font-bold rounded-xl cursor-not-allowed shadow-sm transition flex items-center justify-center gap-2 min-h-[46px]">
                                    <i class="fa-solid fa-check"></i> ยืนยันนำเข้าข้อมูลห้อง
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 3: ROLLBACK / SNAPSHOT HISTORY -->
                    <div id="csvPanel_rollback" class="${activeTab === 'rollback' ? '' : 'hidden'} space-y-5">
                        <div class="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div class="flex items-start gap-3">
                                <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                                    <i class="fa-solid fa-shield-halved text-lg"></i>
                                </div>
                                <div>
                                    <h2 class="text-sm md:text-base font-bold text-amber-950">ระบบสำรองอัตโนมัติก่อนนำเข้า (Auto Snapshot)</h2>
                                    <p class="text-xs text-amber-900 mt-0.5 leading-relaxed">
                                        ระบบจะบันทึกสภาพห้องเดิมไว้ให้โดยอัตโนมัติ <b>30 วัน</b> (สูงสุด 10 ครั้งล่าสุดต่อโครงการ) สามารถเลือกคืนค่าได้ทั้งแบบ <b>เฉพาะคอลัมน์ที่แก้</b> หรือ <b>คืนค่าทั้งหมดของห้อง 100%</b> และสามารถกดคืนซ้ำได้
                                    </p>
                                </div>
                            </div>
                            <button type="button" onclick="loadCsvRollbackHistory()"
                                class="px-3.5 py-2 bg-white hover:bg-gray-50 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 self-start sm:self-center shadow-2xs">
                                <i class="fa-solid fa-rotate"></i> รีเฟรช
                            </button>
                        </div>

                        <div id="csvRollbackListContainer" class="space-y-3">
                            <div class="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
                                <i class="fa-solid fa-spinner fa-spin text-xl text-emerald-600 mb-2"></i>
                                <p>กำลังโหลดประวัติการสำรอง...</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('mainContent').innerHTML = html;
            updateActiveNav('settings');
            if (activeTab === 'rollback') {
                loadCsvRollbackHistory();
            }
        }

        function switchCsvTab(tab) {
            const tabs = ['export', 'import', 'rollback'];
            tabs.forEach(t => {
                const btn = document.getElementById(`csvTabBtn_${t}`);
                const panel = document.getElementById(`csvPanel_${t}`);
                if (!btn || !panel) return;
                if (t === tab) {
                    const activeColor = t === 'rollback' ? 'text-amber-700' : 'text-emerald-700';
                    btn.className = `px-3.5 py-2 rounded-lg text-xs md:text-sm font-bold transition flex items-center gap-1.5 bg-white ${activeColor} shadow-xs`;
                    panel.classList.remove('hidden');
                } else {
                    btn.className = 'px-3.5 py-2 rounded-lg text-xs md:text-sm font-bold transition flex items-center gap-1.5 text-gray-600 hover:text-gray-900';
                    panel.classList.add('hidden');
                }
            });
            if (tab === 'rollback') {
                loadCsvRollbackHistory();
            }
        }

        function toggleAllCsvExportCheckboxes() {
            const checkboxes = document.querySelectorAll('input[name="csv_exp_field"]:not([disabled])');
            const allChecked = Array.from(checkboxes).every(cb => cb.checked);
            checkboxes.forEach(cb => cb.checked = !allChecked);
        }

        // --- Export Engine ---
        function exportRoomsData(format = 'csv') {
            const project = STATE.currentProject;
            if (!project) return showToast('Error', 'กรุณาเลือกโครงการก่อน', 'error');

            const bldgFilter = document.getElementById('csv_exp_building').value;
            const statusFilter = document.getElementById('csv_exp_status').value;

            const selectedFieldKeys = Array.from(document.querySelectorAll('input[name="csv_exp_field"]:checked')).map(cb => cb.value);
            if (!selectedFieldKeys.includes('roomNo')) selectedFieldKeys.unshift('roomNo');

            // Filter rooms
            let rooms = (STATE.data || []).slice();
            if (bldgFilter !== 'All') {
                rooms = rooms.filter(r => parseRoomInfo(r.roomNo).building === bldgFilter);
            }
            if (statusFilter !== 'All') {
                rooms = rooms.filter(r => (r.status || 'ห้องว่าง') === statusFilter);
            }

            if (rooms.length === 0) {
                return showToast('Warning', 'ไม่พบข้อมูลห้องตามเงื่อนไขที่เลือก', 'warning');
            }

            // Sort rooms by building and room number
            rooms.sort((a, b) => (a.roomNo || '').localeCompare(b.roomNo || '', undefined, { numeric: true }));

            // Map rows based on selected field keys
            const exportRows = rooms.map(r => {
                const row = {};
                const info = parseRoomInfo(r.roomNo);
                const bldgName = info.building;
                const bldgAlias = window.getBuildingAlias ? window.getBuildingAlias(bldgName) : '';

                selectedFieldKeys.forEach(key => {
                    if (key === 'roomNo') row['เลขห้อง'] = r.roomNo || '';
                    else if (key === 'building') row['ตึก (อ้างอิง)'] = bldgAlias ? `${bldgName} (${bldgAlias})` : bldgName;
                    else if (key === 'roomType') row['ประเภทห้อง'] = r.roomType || 'Standard';
                    else if (key === 'status') row['สถานะ'] = r.status || 'ห้องว่าง';
                    else if (key === 'roomPrice') row['ราคาห้อง'] = r.roomPrice !== undefined && r.roomPrice !== null ? r.roomPrice : '';
                    else if (key === 'tenantType') row['ประเภทผู้พัก'] = r.tenantType || '';
                    else if (key === 'moveInDate') row['วันที่เข้าอยู่/ตัดหนี'] = r.moveInDate || '';
                    else if (key === 'bookingDuration') row['ระยะการจอง(วัน)'] = r.bookingDuration || '';
                    else if (key === 'noBookingExpiry') row['ไม่กำหนดวันหมดจอง'] = r.noBookingExpiry ? 'Y' : 'N';
                    else if (key === 'remark') row['หมายเหตุ'] = r.remark || '';
                    else if (key === 'isSampleRoom') row['ห้องตัวอย่าง'] = r.isSampleRoom ? 'Y' : 'N';
                });
                return row;
            });

            const dateStr = new Date().toISOString().split('T')[0];
            const safeProj = project.replace(/[^a-zA-Z0-9_\u0E00-\u0E7F-]/g, '_');
            const safeBldg = bldgFilter === 'All' ? 'All' : bldgFilter.replace(/[^a-zA-Z0-9_\u0E00-\u0E7F-]/g, '_');
            const filename = `Rooms_${safeProj}_${safeBldg}_${dateStr}`;

            if (format === 'xlsx') {
                if (typeof XLSX === 'undefined') return showToast('Error', 'ไลบรารี XLSX ไม่พร้อมใช้งาน', 'error');
                const wb = XLSX.utils.book_new();
                const ws = XLSX.utils.json_to_sheet(exportRows);
                XLSX.utils.book_append_sheet(wb, ws, 'Rooms');
                XLSX.writeFile(wb, `${filename}.xlsx`);
                showToast('สำเร็จ', `ส่งออก ${rooms.length} ห้องเป็นไฟล์ Excel เรียบร้อยแล้ว`, 'success');
            } else {
                // Export CSV with UTF-8 BOM (\uFEFF)
                const headers = Object.keys(exportRows[0]);
                const csvLines = [headers.map(escapeCsvValue).join(',')];
                exportRows.forEach(row => {
                    const line = headers.map(h => escapeCsvValue(row[h] !== undefined ? row[h] : '')).join(',');
                    csvLines.push(line);
                });

                const csvContent = '\uFEFF' + csvLines.join('\r\n');
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${filename}.csv`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                showToast('สำเร็จ', `ส่งออก ${rooms.length} ห้องเป็นไฟล์ CSV เรียบร้อยแล้ว`, 'success');
            }
        }

        function escapeCsvValue(val) {
            const str = String(val === null || val === undefined ? '' : val);
            if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        }

        // --- Import Engine (CSV RFC-4180 & XLSX) ---
        function handleCsvFileSelected(event) {
            const file = event.target.files && event.target.files[0];
            if (!file) return;

            currentCsvImportState.fileName = file.name;
            currentCsvImportState.previewLimit = 150;
            document.getElementById('csvUploadLabel').textContent = `ไฟล์: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
            showLoading(true, 'กำลังอ่านและตรวจสอบไฟล์...', file.name);

            const isXlsx = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');

            if (isXlsx) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    setTimeout(() => {
                        try {
                            const data = new Uint8Array(e.target.result);
                            const workbook = XLSX.read(data, { type: 'array' });
                            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                            const jsonRows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });
                            processRawImportedRows(jsonRows);
                            showLoading(false);
                        } catch (err) {
                            showLoading(false);
                            console.error(err);
                            showToast('Error', 'ไม่สามารถอ่านไฟล์ Excel ได้: ' + err.message, 'error');
                        }
                    }, 30);
                };
                reader.readAsArrayBuffer(file);
            } else {
                const reader = new FileReader();
                reader.onload = (e) => {
                    setTimeout(() => {
                        try {
                            const text = e.target.result;
                            const jsonRows = parseCsvText(text);
                            processRawImportedRows(jsonRows);
                            showLoading(false);
                        } catch (err) {
                            showLoading(false);
                            console.error(err);
                            showToast('Error', 'ไม่สามารถแยกวิเคราะห์ไฟล์ CSV ได้: ' + err.message, 'error');
                        }
                    }, 30);
                };
                reader.readAsText(file, 'utf-8');
            }
        }

        // Robust RFC-4180 CSV Parser (handles multi-line values & escaped quotes)
        function parseCsvText(text) {
            // Remove BOM if present
            if (text.charCodeAt(0) === 0xFEFF) {
                text = text.substring(1);
            }
            const rows = [];
            let currentRow = [];
            let currentField = '';
            let inQuotes = false;

            for (let i = 0; i < text.length; i++) {
                const c = text[i];
                const next = text[i + 1];

                if (inQuotes) {
                    if (c === '"') {
                        if (next === '"') {
                            currentField += '"';
                            i++; // skip escaped quote
                        } else {
                            inQuotes = false;
                        }
                    } else {
                        currentField += c;
                    }
                } else {
                    if (c === '"') {
                        inQuotes = true;
                    } else if (c === ',') {
                        currentRow.push(currentField);
                        currentField = '';
                    } else if (c === '\r') {
                        if (next === '\n') i++;
                        currentRow.push(currentField);
                        rows.push(currentRow);
                        currentRow = [];
                        currentField = '';
                    } else if (c === '\n') {
                        currentRow.push(currentField);
                        rows.push(currentRow);
                        currentRow = [];
                        currentField = '';
                    } else {
                        currentField += c;
                    }
                }
            }
            if (currentField || currentRow.length > 0) {
                currentRow.push(currentField);
                rows.push(currentRow);
            }

            if (rows.length < 2) return [];

            const headers = rows[0].map(h => h.trim());
            const jsonRows = [];
            for (let r = 1; r < rows.length; r++) {
                const row = rows[r];
                // Skip empty lines
                if (row.length === 1 && !row[0].trim()) continue;
                const obj = {};
                headers.forEach((h, idx) => {
                    obj[h] = row[idx] !== undefined ? row[idx].trim() : '';
                });
                jsonRows.push(obj);
            }
            return jsonRows;
        }

        // Column Name Normalizer (Maps various English/Thai header aliases to system keys)
        function normalizeColumnHeader(headerName) {
            const h = String(headerName || '').trim().toLowerCase();
            if (h === 'เลขห้อง' || h === 'roomno' || h === 'room' || h === 'ห้อง') return 'roomNo';
            if (h.includes('ตึก') || h === 'building') return 'building';
            if (h.includes('ประเภทห้อง') || h === 'roomtype' || h === 'type') return 'roomType';
            if (h === 'สถานะ' || h === 'status') return 'status';
            if (h.includes('ราคา') || h === 'price' || h === 'roomprice') return 'roomPrice';
            if (h.includes('ผู้พัก') || h === 'tenanttype' || h === 'tenant') return 'tenantType';
            if (h.includes('วัน') && (h.includes('เข้าอยู่') || h.includes('ตัดหนี') || h.includes('movein')) || h === 'moveindate') return 'moveInDate';
            if (h.includes('ระยะ') && h.includes('จอง') || h === 'bookingduration') return 'bookingDuration';
            if (h.includes('ไม่กำหนด') || h === 'nobookingexpiry') return 'noBookingExpiry';
            if (h.includes('หมายเหตุ') || h === 'remark' || h === 'note') return 'remark';
            if (h.includes('ตัวอย่าง') || h === 'issampleroom' || h === 'sample') return 'isSampleRoom';
            return null;
        }

        function processRawImportedRows(rawRows) {
            if (!rawRows || rawRows.length === 0) {
                return showToast('Warning', 'ไม่พบข้อมูลในไฟล์ที่เลือก', 'warning');
            }

            // Identify present fields from raw rows headers
            const sample = rawRows[0];
            const presentFieldMap = {}; // systemKey -> originalHeader
            Object.keys(sample).forEach(origHeader => {
                const key = normalizeColumnHeader(origHeader);
                if (key) presentFieldMap[key] = origHeader;
            });

            if (!presentFieldMap['roomNo']) {
                return showToast('Error', 'ไม่พบคอลัมน์ "เลขห้อง" ในไฟล์ กรุณาตรวจสอบหัวตาราง', 'error');
            }

            // Map rows into standardized objects
            const standardized = rawRows.map((raw, idx) => {
                const item = { _rowIndex: idx + 2 };
                Object.keys(presentFieldMap).forEach(key => {
                    const orig = presentFieldMap[key];
                    item[key] = raw[orig] !== undefined ? String(raw[orig]).trim() : '';
                });
                return item;
            });

            currentCsvImportState.parsedRows = standardized;

            // Render field checkboxes in Step 2
            const editableFields = CSV_FIELD_DEFS.filter(f => f.editable && presentFieldMap[f.key]);
            currentCsvImportState.selectedFields = editableFields.map(f => f.key);

            const container = document.getElementById('csvFieldCheckboxesContainer');
            container.innerHTML = editableFields.map(f => `
                <label class="flex items-center gap-2 p-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-emerald-50/40 cursor-pointer transition text-xs font-medium text-gray-800">
                    <input type="checkbox" onchange="onCsvFieldSelectionChanged()" name="csv_imp_field" value="${f.key}" checked class="rounded text-emerald-600 focus:ring-emerald-500 border-gray-300">
                    <span>${f.label}</span>
                </label>
            `).join('');

            document.getElementById('csvFileRowsBadge').textContent = `พบ ${standardized.length} แถว (${editableFields.length} คอลัมน์ที่ตรวจพบ)`;
            document.getElementById('csvFieldMappingCard').classList.remove('hidden');

            // Run validation and render preview
            runCsvValidationAndPreview();
        }

        function onCsvFieldSelectionChanged() {
            const checked = Array.from(document.querySelectorAll('input[name="csv_imp_field"]:checked')).map(cb => cb.value);
            currentCsvImportState.selectedFields = checked;
            runCsvValidationAndPreview();
        }

        // Strict Validation Engine
        function runCsvValidationAndPreview() {
            const projectRooms = STATE.data || [];
            const roomMap = new Map(projectRooms.map(r => [r.roomNo, r]));
            const validStatusSet = new Set(
                (STATE.projectRoomStatuses && STATE.projectRoomStatuses.length > 0)
                    ? STATE.projectRoomStatuses.map(s => s.name)
                    : ['ห้องว่าง', 'ห้องจอง', 'ไม่ว่าง', 'ปรับปรุง', 'ห้องออกคืนประกัน', 'ห้องตัดหนี']
            );
            const validRoomTypeSet = new Set(
                (STATE.projectRoomTypes && STATE.projectRoomTypes.length > 0)
                    ? STATE.projectRoomTypes.map(t => t.name)
                    : ['Standard']
            );

            const selectedFields = currentCsvImportState.selectedFields;
            const seenRoomNos = new Set();
            const validated = [];

            let changedCount = 0;
            let unchangedCount = 0;
            let errorCount = 0;

            currentCsvImportState.parsedRows.forEach(row => {
                const roomNo = row.roomNo;
                const errors = [];
                const changes = [];

                // 1. Validate roomNo
                if (!roomNo) {
                    errors.push('ไม่มีเลขห้อง');
                } else if (seenRoomNos.has(roomNo)) {
                    errors.push(`เลขห้องซ้ำในไฟล์ (${roomNo})`);
                } else {
                    seenRoomNos.add(roomNo);
                }

                const existing = roomMap.get(roomNo);
                if (roomNo && !existing) {
                    errors.push(`ไม่พบห้อง ${roomNo} ในโครงการ ${STATE.currentProject}`);
                }

                // Cleaned update payload
                const updatePayload = { roomNo: roomNo };

                if (existing) {
                    // 2. Validate roomType
                    if (selectedFields.includes('roomType') && row.roomType !== undefined) {
                        const val = row.roomType.trim();
                        if (val && !validRoomTypeSet.has(val)) {
                            errors.push(`ประเภทห้องไม่ถูกต้อง: "${val}" (ต้องเป็น: ${Array.from(validRoomTypeSet).join(', ')})`);
                        } else {
                            const finalType = val || 'Standard';
                            updatePayload.roomType = finalType;
                            if (finalType !== (existing.roomType || 'Standard')) {
                                changes.push({ field: 'ประเภทห้อง', old: existing.roomType || 'Standard', new: finalType });
                            }
                        }
                    }

                    // 3. Validate status
                    if (selectedFields.includes('status') && row.status !== undefined) {
                        let val = row.status.trim();
                        // Auto normalize typo
                        if (val === 'โอนกรมสิทธิ์' || val === 'ห้องโอนกรมสิทธิ์') val = 'โอนกรรมสิทธิ์';
                        if (val === 'ว่าง') val = 'ห้องว่าง';
                        if (val === 'จอง') val = 'ห้องจอง';

                        if (val && !validStatusSet.has(val)) {
                            errors.push(`สถานะไม่ถูกต้อง: "${val}" (ต้องเป็น: ${Array.from(validStatusSet).join(', ')})`);
                        } else {
                            const finalStatus = val || 'ห้องว่าง';
                            updatePayload.status = finalStatus;
                            if (finalStatus !== (existing.status || 'ห้องว่าง')) {
                                changes.push({ field: 'สถานะ', old: existing.status || 'ห้องว่าง', new: finalStatus });
                            }
                        }
                    }

                    // 4. Validate roomPrice
                    if (selectedFields.includes('roomPrice') && row.roomPrice !== undefined && row.roomPrice !== '') {
                        const cleanPrice = String(row.roomPrice).replace(/,/g, '').trim();
                        const num = parseFloat(cleanPrice);
                        if (isNaN(num) || num < 0) {
                            errors.push(`ราคาห้องต้องเป็นตัวเลข >= 0 (ระบุ: "${row.roomPrice}")`);
                        } else {
                            updatePayload.roomPrice = num;
                            const oldPrice = parseFloat(existing.roomPrice) || 0;
                            if (num !== oldPrice) {
                                changes.push({ field: 'ราคาห้อง', old: `฿${oldPrice.toLocaleString()}`, new: `฿${num.toLocaleString()}` });
                            }
                        }
                    }

                    // 5. Validate tenantType
                    if (selectedFields.includes('tenantType') && row.tenantType !== undefined) {
                        const val = row.tenantType.trim();
                        if (val && val !== 'นักศึกษา' && val !== 'บุคคลทั่วไป') {
                            errors.push(`ประเภทผู้พักไม่ถูกต้อง: "${val}" (ต้องเป็น "นักศึกษา" หรือ "บุคคลทั่วไป" หรือว่าง)`);
                        } else {
                            updatePayload.tenantType = val;
                            if (val !== (existing.tenantType || '')) {
                                changes.push({ field: 'ประเภทผู้พัก', old: existing.tenantType || '-', new: val || '-' });
                            }
                        }
                    }

                    // 6. Validate moveInDate
                    if (selectedFields.includes('moveInDate') && row.moveInDate !== undefined && row.moveInDate !== '') {
                        const normalizedDate = normalizeDateString(row.moveInDate);
                        if (!normalizedDate) {
                            errors.push(`รูปแบบวันที่ไม่ถูกต้อง: "${row.moveInDate}" (ต้องเป็น YYYY-MM-DD หรือ วว/ดด/ปปปป)`);
                        } else {
                            updatePayload.moveInDate = normalizedDate;
                            if (normalizedDate !== (existing.moveInDate || '')) {
                                changes.push({ field: 'วันที่', old: existing.moveInDate || '-', new: normalizedDate });
                            }
                        }
                    }

                    // 7. Validate bookingDuration
                    if (selectedFields.includes('bookingDuration') && row.bookingDuration !== undefined) {
                        const val = String(row.bookingDuration).trim();
                        updatePayload.bookingDuration = val;
                        if (val !== String(existing.bookingDuration || '')) {
                            changes.push({ field: 'ระยะการจอง', old: existing.bookingDuration ? `${existing.bookingDuration} วัน` : '-', new: val ? `${val} วัน` : '-' });
                        }
                    }

                    // 8. Validate noBookingExpiry
                    if (selectedFields.includes('noBookingExpiry') && row.noBookingExpiry !== undefined) {
                        const valUpper = String(row.noBookingExpiry).trim().toUpperCase();
                        const boolVal = valUpper === 'Y' || valUpper === 'YES' || valUpper === 'TRUE' || valUpper === '1';
                        updatePayload.noBookingExpiry = boolVal;
                        if (boolVal !== Boolean(existing.noBookingExpiry)) {
                            changes.push({ field: 'ไม่กำหนดวันหมดจอง', old: existing.noBookingExpiry ? 'ใช่' : 'ไม่ใช่', new: boolVal ? 'ใช่' : 'ไม่ใช่' });
                        }
                    }

                    // 9. Validate remark
                    if (selectedFields.includes('remark') && row.remark !== undefined) {
                        const val = String(row.remark).trim();
                        updatePayload.remark = val;
                        if (val !== String(existing.remark || '').trim()) {
                            changes.push({ field: 'หมายเหตุ', old: existing.remark || '(ว่าง)', new: val || '(ว่าง)' });
                        }
                    }

                    // 10. Validate isSampleRoom
                    if (selectedFields.includes('isSampleRoom') && row.isSampleRoom !== undefined) {
                        const valUpper = String(row.isSampleRoom).trim().toUpperCase();
                        const boolVal = valUpper === 'Y' || valUpper === 'YES' || valUpper === 'TRUE' || valUpper === '1';
                        updatePayload.isSampleRoom = boolVal;
                        if (boolVal !== Boolean(existing.isSampleRoom)) {
                            changes.push({ field: 'ห้องตัวอย่าง', old: existing.isSampleRoom ? 'ใช่' : 'ไม่ใช่', new: boolVal ? 'ใช่' : 'ไม่ใช่' });
                        }
                    }
                }

                const hasError = errors.length > 0;
                const isChanged = !hasError && changes.length > 0;

                if (hasError) errorCount++;
                else if (isChanged) changedCount++;
                else unchangedCount++;

                validated.push({
                    rowIndex: row._rowIndex,
                    roomNo: roomNo,
                    hasError: hasError,
                    errors: errors,
                    isChanged: isChanged,
                    changes: changes,
                    updatePayload: updatePayload
                });
            });

            currentCsvImportState.validatedRows = validated;
            currentCsvImportState.diffSummary = {
                total: validated.length,
                changed: changedCount,
                unchanged: unchangedCount,
                errors: errorCount
            };

            // Update Stats Display
            document.getElementById('stat_total').textContent = validated.length;
            document.getElementById('stat_changed').textContent = changedCount;
            document.getElementById('stat_unchanged').textContent = unchangedCount;
            document.getElementById('stat_errors').textContent = errorCount;

            const errAlert = document.getElementById('csvErrorAlertBox');
            const btnConfirm = document.getElementById('btnConfirmImportCsv');
            const note = document.getElementById('csvCommitNote');

            if (errorCount > 0) {
                errAlert.classList.remove('hidden');
                btnConfirm.disabled = true;
                btnConfirm.className = 'w-full sm:w-auto px-6 py-3 bg-gray-300 text-gray-500 font-bold rounded-xl cursor-not-allowed shadow-none transition flex items-center justify-center gap-2 min-h-[46px]';
                note.innerHTML = `<span class="text-red-600 font-bold">⚠️ บล็อกการนำเข้า: พบข้อผิดพลาด ${errorCount} แถว (ต้องแก้ไขให้ถูกต้องครบ 100%)</span>`;
            } else if (changedCount === 0) {
                errAlert.classList.add('hidden');
                btnConfirm.disabled = true;
                btnConfirm.className = 'w-full sm:w-auto px-6 py-3 bg-gray-300 text-gray-500 font-bold rounded-xl cursor-not-allowed shadow-none transition flex items-center justify-center gap-2 min-h-[46px]';
                note.textContent = 'ข้อมูลในไฟล์ตรงกับระบบอยู่แล้ว (ไม่มีการเปลี่ยนแปลง)';
            } else {
                errAlert.classList.add('hidden');
                btnConfirm.disabled = false;
                btnConfirm.className = 'w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 min-h-[46px]';
                note.innerHTML = `<span class="text-emerald-700 font-bold">✓ พร้อมนำเข้าข้อมูล ${changedCount} ห้อง (ปลอดภัย 100%)</span>`;
            }

            document.getElementById('csvPreviewCard').classList.remove('hidden');
            renderCsvPreviewTbody();
        }

        function setCsvPreviewFilter(mode) {
            currentCsvImportState.filterMode = mode;
            ['all', 'changed', 'error'].forEach(m => {
                const btn = document.getElementById(`btnFilter_${m}`);
                if (m === mode) {
                    btn.className = 'px-3 py-1.5 rounded-lg bg-white shadow-xs font-bold ' + (m === 'error' ? 'text-red-600' : m === 'changed' ? 'text-emerald-700' : 'text-gray-800');
                } else {
                    btn.className = 'px-3 py-1.5 rounded-lg font-medium text-gray-500 hover:text-gray-800';
                }
            });
            renderCsvPreviewTbody();
        }

        function loadMoreCsvPreviewRows() {
            currentCsvImportState.previewLimit = (currentCsvImportState.previewLimit || 150) + 200;
            renderCsvPreviewTbody();
        }

        function renderCsvPreviewTbody() {
            const tbody = document.getElementById('csvPreviewTbody');
            const mode = currentCsvImportState.filterMode;
            let rows = currentCsvImportState.validatedRows || [];

            if (mode === 'changed') rows = rows.filter(r => r.isChanged);
            else if (mode === 'error') rows = rows.filter(r => r.hasError);

            if (rows.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-gray-500">ไม่พบรายการในตัวกรองนี้</td></tr>`;
                return;
            }

            const limit = currentCsvImportState.previewLimit || 150;
            const visibleRows = rows.slice(0, limit);
            const remaining = rows.length - visibleRows.length;

            let html = visibleRows.map(r => {
                let statusBadge = '';
                let rowBg = '';
                if (r.hasError) {
                    statusBadge = '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700"><i class="fa-solid fa-circle-xmark"></i> ผิดพลาด</span>';
                    rowBg = 'bg-red-50/30';
                } else if (r.isChanged) {
                    statusBadge = '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800"><i class="fa-solid fa-pen"></i> แก้ไข</span>';
                    rowBg = 'bg-emerald-50/20';
                } else {
                    statusBadge = '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-600"><i class="fa-solid fa-check"></i> ไม่เปลี่ยน</span>';
                }

                let detailsHtml = '';
                if (r.hasError) {
                    detailsHtml = `<div class="text-red-600 font-semibold space-y-0.5">${r.errors.map(e => `<div>• ${escapeHtml(e)}</div>`).join('')}</div>`;
                } else if (r.isChanged) {
                    detailsHtml = `
                        <div class="space-y-1">
                            ${r.changes.map(c => `
                                <div class="flex items-center gap-1.5 text-xs">
                                    <span class="font-bold text-gray-700 w-24 shrink-0">${c.field}:</span>
                                    <span class="text-gray-500 line-through truncate max-w-[150px]">${escapeHtml(c.old)}</span>
                                    <i class="fa-solid fa-arrow-right text-[10px] text-gray-500"></i>
                                    <span class="font-bold text-emerald-700 truncate max-w-[200px]">${escapeHtml(c.new)}</span>
                                </div>
                            `).join('')}
                        </div>
                    `;
                } else {
                    detailsHtml = '<span class="text-gray-500 italic">ข้อมูลเหมือนในระบบ</span>';
                }

                return `
                    <tr class="${rowBg} hover:bg-gray-50/80 transition">
                        <td class="py-2.5 px-3 font-mono text-gray-500">${r.rowIndex}</td>
                        <td class="py-2.5 px-3 font-bold text-gray-900">${escapeHtml(r.roomNo || '-')}</td>
                        <td class="py-2.5 px-3 whitespace-nowrap">${statusBadge}</td>
                        <td class="py-2.5 px-3">${detailsHtml}</td>
                    </tr>
                `;
            }).join('');

            if (remaining > 0) {
                html += `
                    <tr class="bg-gray-50">
                        <td colspan="4" class="py-3 px-4 text-center">
                            <button type="button" onclick="loadMoreCsvPreviewRows()" class="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition">
                                แสดงเพิ่มอีก 200 แถว (เหลืออีก ${remaining.toLocaleString()} แถว จากทั้งหมด ${rows.length.toLocaleString()} แถว)
                            </button>
                        </td>
                    </tr>
                `;
            }

            tbody.innerHTML = html;
        }

        function normalizeDateString(val) {
            if (!val) return '';
            const s = String(val).trim();
            // YYYY-MM-DD
            if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
            // DD/MM/YYYY
            const m1 = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
            if (m1) {
                const day = m1[1].padStart(2, '0');
                const month = m1[2].padStart(2, '0');
                let year = parseInt(m1[3]);
                if (year > 2400) year -= 543; // Buddhist Era conversion
                return `${year}-${month}-${day}`;
            }
            // Excel serial date number
            const num = Number(s);
            if (!isNaN(num) && num > 20000 && num < 60000) {
                const utcDays = Math.floor(num - 25569);
                const utcValue = utcDays * 86400;
                const dateInfo = new Date(utcValue * 1000);
                return dateInfo.toISOString().split('T')[0];
            }
            return null;
        }

        // Execute Bulk Import
        async function confirmExecuteImportCsv() {
            const summary = currentCsvImportState.diffSummary;
            if (summary.errors > 0) {
                return showToast('Error', 'ไม่สามารถนำเข้าได้เนื่องจากยังมีข้อผิดพลาดในไฟล์', 'error');
            }
            if (summary.changed === 0) {
                return showToast('Info', 'ไม่มีข้อมูลที่ต้องอัปเดต', 'info');
            }

            const changedRows = currentCsvImportState.validatedRows.filter(r => r.isChanged);
            const updates = changedRows.map(r => r.updatePayload);
            const selectedFields = currentCsvImportState.selectedFields;
            const project = STATE.currentProject;

            showConfirmModal(
                'ยืนยันนำเข้าข้อมูลห้อง',
                `คุณต้องการอัปเดตข้อมูลห้องจำนวน <b>${updates.length} ห้อง</b> ในโครงการ <b>${escapeHtml(project)}</b> ใช่หรือไม่?<br><br>
                <div class="text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border mb-2.5">
                    <b>คอลัมน์ที่จะอัปเดต:</b> ${selectedFields.map(f => {
                        const def = CSV_FIELD_DEFS.find(d => d.key === f);
                        return def ? def.label : f;
                    }).join(', ')}
                </div>
                <div class="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                    <i class="fa-solid fa-shield-halved mr-1"></i> ระบบจะสร้างจุดสำรอง (Auto Snapshot) ไว้ให้อัตโนมัติ 30 วัน หากมีปัญหาสามารถกดคืนค่าได้ในแท็บ <b>ประวัติ & คืนค่า</b>
                </div>`,
                async () => {
                    showLoading(true, 'กำลังเตรียมนำเข้าข้อมูล...', `ทั้งหมด ${updates.length.toLocaleString()} ห้อง`);
                    updateLoadingProgress(2, 'กำลังเตรียมนำเข้าข้อมูล...', `ทั้งหมด ${updates.length.toLocaleString()} ห้อง`);
                    try {
                        const res = await handleBulkImportRoomsFirebase(
                            project,
                            updates,
                            selectedFields,
                            STATE.user,
                            { fileName: currentCsvImportState.fileName || 'CSV/Excel Import' },
                            (pct, text, sub) => updateLoadingProgress(pct, text, sub)
                        );
                        showLoading(false);
                        if (res.success) {
                            showToast('สำเร็จ', `อัปเดตข้อมูล ${res.updatedCount} ห้อง และบันทึกจุดสำรอง (30 วัน) เรียบร้อยแล้ว`, 'success');
                            // Reset state & refresh view
                            currentCsvImportState.fileName = '';
                            currentCsvImportState.parsedRows = [];
                            currentCsvImportState.validatedRows = [];
                            const fileEl = document.getElementById('csvFileInput');
                            if (fileEl) fileEl.value = '';
                            renderSettingsRoomCsv('rollback');
                        } else {
                            showToast('ผิดพลาด', res.message || 'เกิดข้อผิดพลาดในการนำเข้า', 'error');
                        }
                    } catch (err) {
                        showLoading(false);
                        console.error(err);
                        showToast('Error', err.message || 'เกิดข้อผิดพลาด', 'error');
                    }
                },
                'fa-file-import',
                'bg-emerald-600'
            );
        }

        // =====================================================
        // ROLLBACK / SNAPSHOT HISTORY UI (ADMIN ONLY)
        // =====================================================

        async function loadCsvRollbackHistory() {
            const container = document.getElementById('csvRollbackListContainer');
            if (!container) return;

            const project = STATE.currentProject;
            container.innerHTML = `
                <div class="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
                    <i class="fa-solid fa-spinner fa-spin text-xl text-emerald-600 mb-2"></i>
                    <p>กำลังโหลดประวัติจุดสำรอง...</p>
                </div>
            `;

            const res = await handleGetImportSnapshotsFirebase(project, STATE.user);
            if (!res.success) {
                container.innerHTML = `
                    <div class="bg-red-50 rounded-2xl border border-red-200 p-6 text-center text-red-700 text-sm">
                        <i class="fa-solid fa-triangle-exclamation text-xl mb-2"></i>
                        <p>ไม่สามารถโหลดประวัติได้: ${escapeHtml(res.message || 'Unknown error')}</p>
                    </div>
                `;
                return;
            }

            currentCsvImportState.snapshotsCache = res.snapshots || [];
            renderRollbackSnapshotsList();
        }

        function formatFieldLabels(fieldKeys) {
            if (!Array.isArray(fieldKeys) || fieldKeys.length === 0) return '-';
            return fieldKeys.map(k => {
                const def = CSV_FIELD_DEFS.find(d => d.key === k);
                return def ? def.label : k;
            }).join(', ');
        }

        function renderRollbackSnapshotsList() {
            const container = document.getElementById('csvRollbackListContainer');
            if (!container) return;

            const snapshots = currentCsvImportState.snapshotsCache || [];
            if (snapshots.length === 0) {
                container.innerHTML = `
                    <div class="bg-white rounded-2xl border border-gray-200 p-10 text-center text-gray-500">
                        <div class="w-14 h-14 rounded-2xl bg-gray-100 text-gray-500 flex items-center justify-center mx-auto mb-3 text-2xl">
                            <i class="fa-solid fa-clock-rotate-left"></i>
                        </div>
                        <p class="font-bold text-gray-800 text-sm">ยังไม่มีประวัติการนำเข้าในโครงการนี้</p>
                        <p class="text-xs text-gray-500 mt-1">เมื่อมีการนำเข้าไฟล์ CSV/Excel ระบบจะสร้างจุดสำรองอัตโนมัติที่นี่ (เก็บไว้ 30 วัน)</p>
                    </div>
                `;
                return;
            }

            const nowMs = Date.now();
            container.innerHTML = snapshots.map(snap => {
                const createdDate = snap.createdAtMs ? new Date(snap.createdAtMs).toLocaleString('th-TH', {
                    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                }) : '-';
                const daysLeft = snap.expiresAtMs ? Math.max(0, Math.ceil((snap.expiresAtMs - nowMs) / (24 * 60 * 60 * 1000))) : 30;
                const isPreRollback = snap.type === 'pre_rollback';
                const isRestored = snap.status === 'restored';
                const restoredDate = snap.restoredAtMs ? new Date(snap.restoredAtMs).toLocaleString('th-TH', {
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                }) : '';
                const lastModeText = snap.lastRestoreMode === 'full_room' ? 'คืนทั้งหมด' : snap.lastRestoreMode === 'fields_only' ? 'คืนเฉพาะคอลัมน์' : '';
                const bldgList = Array.isArray(snap.affectedBuildings) ? snap.affectedBuildings.join(', ') : '-';

                return `
                    <div class="bg-white rounded-2xl border border-gray-200/90 shadow-xs p-4 md:p-5 hover:shadow-sm transition">
                        <div class="flex flex-col md:flex-row md:items-start justify-between gap-3">
                            <div class="space-y-1.5 min-w-0 flex-1">
                                <div class="flex flex-wrap items-center gap-2">
                                    ${isPreRollback
                                        ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"><i class="fa-solid fa-shield mr-1"></i>สำรองก่อนคืนค่า</span>'
                                        : '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"><i class="fa-solid fa-file-import mr-1"></i>นำเข้า CSV/Excel</span>'
                                    }
                                    ${isRestored
                                        ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200"><i class="fa-solid fa-rotate-left mr-1"></i>เคยคืนค่าแล้ว (${lastModeText} • ${restoredDate})</span>`
                                        : '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700 border border-gray-200">พร้อมคืนค่า</span>'
                                    }
                                    <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600">เหลือ ${daysLeft} วัน</span>
                                </div>

                                <h3 class="text-sm md:text-base font-bold text-gray-900 break-words">${escapeHtml(snap.fileName || 'CSV/Excel Import')}</h3>

                                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                                    <span><i class="fa-regular fa-clock mr-1 text-gray-500"></i>${createdDate}</span>
                                    <span><i class="fa-regular fa-user mr-1 text-gray-500"></i>โดย <b>${escapeHtml(snap.createdBy || 'Admin')}</b></span>
                                    <span><i class="fa-solid fa-door-closed mr-1 text-emerald-600"></i><b>${snap.affectedRoomsCount || 0} ห้อง</b> (${Array.isArray(snap.affectedBuildings) ? snap.affectedBuildings.length : 0} ตึก: ${escapeHtml(bldgList)})</span>
                                </div>

                                <div class="text-xs text-gray-500 pt-0.5">
                                    <span class="font-semibold text-gray-700">คอลัมน์ที่แก้ในรอบนี้:</span> ${escapeHtml(formatFieldLabels(snap.selectedFields))}
                                </div>
                            </div>

                            <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-gray-100">
                                <button type="button" onclick="openSnapshotDetailModal('${snap.id}')"
                                    class="px-3 py-2 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 transition flex items-center gap-1.5 min-h-[40px]">
                                    <i class="fa-solid fa-eye"></i> ดูห้อง
                                </button>
                                <button type="button" onclick="downloadSnapshotCsv('${snap.id}')"
                                    class="px-3 py-2 rounded-xl text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition flex items-center gap-1.5 min-h-[40px]">
                                    <i class="fa-solid fa-download"></i> โหลด CSV
                                </button>
                                <button type="button" onclick="openRollbackConfirmModal('${snap.id}')"
                                    class="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition flex items-center gap-1.5 min-h-[40px]">
                                    <i class="fa-solid fa-rotate-left"></i> คืนค่า (Rollback)
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function openSnapshotDetailModal(snapshotId) {
            const snap = (currentCsvImportState.snapshotsCache || []).find(s => s.id === snapshotId);
            if (!snap) return;

            const existingModal = document.getElementById('snapshotDetailModal');
            if (existingModal) existingModal.remove();

            const rooms = Array.isArray(snap.previousRooms) ? snap.previousRooms : [];
            const modalHtml = `
                <div id="snapshotDetailModal" role="dialog" aria-modal="true" class="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[95] flex items-center justify-center p-4" onclick="if(event.target===this)this.remove()">
                    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden fade-in-up">
                        <div class="px-5 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                            <div>
                                <h3 class="text-base font-bold text-gray-900">ข้อมูลห้องเดิมก่อนนำเข้า (${rooms.length} ห้อง)</h3>
                                <p class="text-xs text-gray-500 mt-0.5">${escapeHtml(snap.fileName || '-')}</p>
                            </div>
                            <button type="button" onclick="document.getElementById('snapshotDetailModal').remove()" aria-label="ปิดหน้าต่าง"
                                class="modal-close-btn w-9 h-9 rounded-full bg-white hover:bg-gray-100 text-gray-500 flex items-center justify-center shadow-2xs">
                                <i class="fa-solid fa-times"></i>
                            </button>
                        </div>
                        <div class="flex-1 overflow-auto p-4">
                            <table class="w-full text-left text-xs divide-y divide-gray-200 border border-gray-200 rounded-xl overflow-hidden">
                                <thead class="bg-gray-100 text-gray-700 font-bold sticky top-0">
                                    <tr>
                                        <th class="py-2 px-3">เลขห้อง</th>
                                        <th class="py-2 px-3">สถานะเดิม</th>
                                        <th class="py-2 px-3">ประเภทห้อง</th>
                                        <th class="py-2 px-3">ราคาเดิม</th>
                                        <th class="py-2 px-3">ผู้พักเดิม</th>
                                        <th class="py-2 px-3">หมายเหตุเดิม</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-gray-100 bg-white">
                                    ${rooms.map(r => `
                                        <tr class="hover:bg-gray-50">
                                            <td class="py-2 px-3 font-bold text-gray-900">${escapeHtml(r.roomNo || '-')}</td>
                                            <td class="py-2 px-3 text-gray-700">${escapeHtml(r.status || 'ห้องว่าง')}</td>
                                            <td class="py-2 px-3 text-gray-600">${escapeHtml(r.roomType || 'Standard')}</td>
                                            <td class="py-2 px-3 font-semibold text-emerald-700">฿${(parseFloat(r.roomPrice) || 0).toLocaleString()}</td>
                                            <td class="py-2 px-3 text-gray-600">${escapeHtml(r.tenantType || '-')}</td>
                                            <td class="py-2 px-3 text-gray-500 max-w-[200px] truncate" title="${escapeHtml(r.remark || '')}">${escapeHtml(r.remark || '-')}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                        <div class="px-5 py-3 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
                            <button type="button" onclick="downloadSnapshotCsv('${snap.id}')" class="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition">
                                <i class="fa-solid fa-download mr-1"></i> ดาวน์โหลด CSV สำรอง
                            </button>
                            <button type="button" onclick="document.getElementById('snapshotDetailModal').remove()" class="px-4 py-2 rounded-xl text-xs font-bold bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 transition">
                                ปิด
                            </button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }

        function downloadSnapshotCsv(snapshotId) {
            const snap = (currentCsvImportState.snapshotsCache || []).find(s => s.id === snapshotId);
            if (!snap || !Array.isArray(snap.previousRooms) || snap.previousRooms.length === 0) {
                return showToast('Warning', 'ไม่พบข้อมูลห้องในจุดสำรองนี้', 'warning');
            }

            const headers = ['เลขห้อง', 'ประเภทห้อง', 'สถานะ', 'ราคาห้อง', 'ประเภทผู้พัก', 'วันที่เข้าอยู่/ตัดหนี', 'ระยะการจอง(วัน)', 'ไม่กำหนดวันหมดจอง', 'หมายเหตุ', 'ห้องตัวอย่าง'];
            const lines = [headers.map(escapeCsvValue).join(',')];
            snap.previousRooms.forEach(r => {
                const row = [
                    r.roomNo || '',
                    r.roomType || 'Standard',
                    r.status || 'ห้องว่าง',
                    r.roomPrice !== undefined && r.roomPrice !== null ? r.roomPrice : 0,
                    r.tenantType || '',
                    r.moveInDate || '',
                    r.bookingDuration || '',
                    r.noBookingExpiry ? 'Y' : 'N',
                    r.remark || '',
                    r.isSampleRoom ? 'Y' : 'N'
                ];
                lines.push(row.map(escapeCsvValue).join(','));
            });

            const csvContent = '\uFEFF' + lines.join('\r\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const dateStr = snap.createdAtMs ? new Date(snap.createdAtMs).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
            a.href = url;
            a.download = `Snapshot_Backup_${(snap.project || 'Project').replace(/[^a-zA-Z0-9_\u0E00-\u0E7F-]/g, '_')}_${dateStr}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('สำเร็จ', `ดาวน์โหลดไฟล์สำรอง ${snap.previousRooms.length} ห้องเรียบร้อยแล้ว`, 'success');
        }

        function openRollbackConfirmModal(snapshotId) {
            const snap = (currentCsvImportState.snapshotsCache || []).find(s => s.id === snapshotId);
            if (!snap) return;

            const existingModal = document.getElementById('rollbackConfirmModal');
            if (existingModal) existingModal.remove();

            const createdDate = snap.createdAtMs ? new Date(snap.createdAtMs).toLocaleString('th-TH', {
                year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            }) : '-';
            const fieldLabels = formatFieldLabels(snap.selectedFields);

            const modalHtml = `
                <div id="rollbackConfirmModal" role="dialog" aria-modal="true" class="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[95] flex items-center justify-center p-4" onclick="if(event.target===this)this.remove()">
                    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden fade-in-up">
                        <div class="px-5 py-4 border-b border-gray-200 bg-amber-50 flex items-center justify-between">
                            <div class="flex items-center gap-2.5">
                                <div class="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center">
                                    <i class="fa-solid fa-rotate-left"></i>
                                </div>
                                <div>
                                    <h3 class="text-base font-bold text-gray-900">เลือกโหมดการคืนค่า (Rollback)</h3>
                                    <p class="text-xs text-gray-600">${snap.affectedRoomsCount || 0} ห้อง • เมื่อ ${createdDate}</p>
                                </div>
                            </div>
                            <button type="button" onclick="document.getElementById('rollbackConfirmModal').remove()" aria-label="ปิดหน้าต่าง"
                                class="modal-close-btn w-9 h-9 rounded-full bg-white hover:bg-gray-100 text-gray-500 flex items-center justify-center">
                                <i class="fa-solid fa-times"></i>
                            </button>
                        </div>

                        <div class="p-5 space-y-4">
                            <div class="text-xs text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-200">
                                <div><b>ไฟล์อ้างอิง:</b> ${escapeHtml(snap.fileName || '-')}</div>
                                <div class="mt-1"><b>คอลัมน์ที่ถูกแก้ในรอบนั้น:</b> ${escapeHtml(fieldLabels)}</div>
                            </div>

                            <div class="space-y-2.5">
                                <label class="flex items-start gap-3 p-3.5 rounded-xl border-2 border-emerald-200 bg-emerald-50/50 cursor-pointer hover:border-emerald-400 transition">
                                    <input type="radio" name="rollbackMode" value="fields_only" checked class="mt-1 text-emerald-600 focus:ring-emerald-500">
                                    <div class="text-xs">
                                        <div class="font-bold text-gray-900 text-sm">1. คืนเฉพาะคอลัมน์ที่ถูกแก้ไขในรอบนั้น (แนะนำก่อน)</div>
                                        <p class="text-gray-600 mt-0.5 leading-relaxed">คืนค่าเฉพาะคอลัมน์ (${escapeHtml(fieldLabels)}) กลับเป็นค่าเดิม ไม่กระทบฟิลด์อื่นที่อาจมีคนแก้เพิ่มทีหลัง</p>
                                    </div>
                                </label>

                                <label class="flex items-start gap-3 p-3.5 rounded-xl border-2 border-amber-200 bg-amber-50/50 cursor-pointer hover:border-amber-400 transition">
                                    <input type="radio" name="rollbackMode" value="full_room" class="mt-1 text-amber-600 focus:ring-amber-500">
                                    <div class="text-xs">
                                        <div class="font-bold text-gray-900 text-sm">2. คืนค่าข้อมูลทั้งหมดของห้องในชุดนี้ (100%)</div>
                                        <p class="text-gray-600 mt-0.5 leading-relaxed">เขียนทับทุกฟิลด์ของทั้ง ${snap.affectedRoomsCount || 0} ห้อง กลับไปเหมือนก่อนนำเข้าทุกประการ (ใช้เมื่อคืนเฉพาะคอลัมน์แล้วยังไม่ครบ)</p>
                                    </div>
                                </label>
                            </div>

                            <div class="text-xs text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-xl p-3 flex items-start gap-2">
                                <i class="fa-solid fa-shield-halved mt-0.5 text-indigo-600"></i>
                                <span>ระบบจะสร้าง <b>จุดสำรองก่อนคืนค่า</b> ไว้ให้อัตโนมัติ และห้องอื่นที่ไม่ได้อยู่ในชุด ${snap.affectedRoomsCount || 0} ห้องนี้จะไม่ได้รับผลกระทบครับ</span>
                            </div>
                        </div>

                        <div class="px-5 py-3.5 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
                            <button type="button" onclick="document.getElementById('rollbackConfirmModal').remove()"
                                class="px-4 py-2.5 rounded-xl text-xs font-bold bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 transition min-h-[44px]">
                                ยกเลิก
                            </button>
                            <button type="button" onclick="executeRollbackSnapshot('${snap.id}')"
                                class="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition flex items-center gap-1.5 min-h-[44px]">
                                <i class="fa-solid fa-rotate-left"></i> ยืนยันคืนค่าข้อมูล
                            </button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }

        async function executeRollbackSnapshot(snapshotId) {
            const selectedRadio = document.querySelector('input[name="rollbackMode"]:checked');
            const mode = selectedRadio ? selectedRadio.value : 'fields_only';

            const modal = document.getElementById('rollbackConfirmModal');
            if (modal) modal.remove();

            showLoading(true);
            try {
                const res = await handleRollbackImportSnapshotFirebase(snapshotId, STATE.user, mode);
                showLoading(false);
                if (res.success) {
                    const modeText = mode === 'full_room' ? 'คืนค่าข้อมูลห้องทั้งหมด 100%' : 'คืนเฉพาะคอลัมน์ที่แก้';
                    showToast('คืนค่าสำเร็จ', `${modeText} จำนวน ${res.restoredCount} ห้องเรียบร้อยแล้ว`, 'success');
                    loadCsvRollbackHistory();
                } else {
                    showToast('ผิดพลาด', res.message || 'ไม่สามารถคืนค่าได้', 'error');
                }
            } catch (err) {
                showLoading(false);
                console.error(err);
                showToast('Error', err.message || 'เกิดข้อผิดพลาด', 'error');
            }
        }


