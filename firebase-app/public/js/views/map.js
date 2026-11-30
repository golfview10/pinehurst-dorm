        // --- Visual Map ---
        function renderVisualMap() {
            STATE.currentView = 'visual_map';

            // Identify Buildings
            const buildings = new Set();
            STATE.data.forEach(r => {
                const info = parseRoomInfo(r.roomNo);
                buildings.add(info.building);
            });
            const allBuildings = Array.from(buildings);

            // Define Zones
            const genSeries = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix}${i + 1}`);
            const ZONES_CONFIG = [
                { id: 'U', title: 'Zone U', match: ['U3', ...genSeries('U', 8)] },
                { id: 'A', title: 'Zone A', match: genSeries('A', 8) },
                { id: 'B', title: 'Zone B', match: genSeries('B', 8) },
                { id: 'C', title: 'Zone C', match: genSeries('C', 8) },
                { id: 'D', title: 'Zone D', match: genSeries('D', 8) },
                { id: 'F', title: 'Zone F', match: genSeries('F', 2) },
                { id: 'M', title: 'Zone M', match: ['M', ...genSeries('M', 8)] },
                { id: 'N', title: 'Zone N', match: ['N', ...genSeries('N', 8)] }
            ];

            // Collect active zones for quick filter pills
            const activeZones = [];
            const usedBuildingsForZones = new Set();
            ZONES_CONFIG.forEach(zone => {
                const zb = allBuildings.filter(b => zone.match.includes(b));
                if (zb.length > 0) {
                    zb.forEach(b => usedBuildingsForZones.add(b));
                    activeZones.push({ id: zone.id, title: zone.title, count: zb.length });
                }
            });
            const remainingBldgs = allBuildings.filter(b => !usedBuildingsForZones.has(b));
            if (remainingBldgs.length > 0) {
                activeZones.push({ id: 'OTHER', title: 'อื่นๆ', count: remainingBldgs.length });
            }

            let html = `
                <div class="flex flex-col h-full fade-in-up relative">
                    <div class="px-3.5 md:px-6 pt-3.5 md:pt-5 pb-3 bg-white shadow-xs flex flex-col sticky top-0 z-30 gap-2.5 border-b border-gray-100">
                        <div class="flex items-center justify-between gap-2">
                            <h2 class="font-extrabold text-lg md:text-xl text-gray-900 flex items-center shrink-0">
                                <i class="fa-solid fa-map-location-dot mr-2 text-emerald-500"></i>ผังตึก / โซน
                            </h2>
                            <div class="relative flex-1 max-w-[220px] md:max-w-xs">
                                <i class="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-xs"></i>
                                <input type="text" id="mapRoomSearch" onkeyup="handleMapSearch(this.value)" placeholder="ค้นหาเลขห้อง / หมายเหตุ..." class="w-full pl-8 pr-3 py-1.5 md:py-2 text-xs md:text-sm bg-gray-50/80 border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition">
                            </div>
                        </div>
                        ${activeZones.length > 1 ? `
                        <div class="mobile-pill-scroll gap-1.5 pb-0.5">
                            <button type="button" onclick="filterVisualMapZone('ALL')" data-zone-btn="ALL" class="map-zone-pill shrink-0 px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-2xs transition">ทุกโซน (${allBuildings.length})</button>
                            ${activeZones.map(z => `
                                <button type="button" onclick="filterVisualMapZone('${z.id}')" data-zone-btn="${z.id}" class="map-zone-pill shrink-0 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition">${z.title} (${z.count})</button>
                            `).join('')}
                        </div>
                        ` : ''}
                    </div>
                    <div class="p-3.5 md:p-6 space-y-4 md:space-y-6 pb-24 overflow-y-auto">
                        <div id="mapSearchResults" class="hidden"></div>
                        <div id="mapDefaultContent" class="space-y-4 md:space-y-6">
                            <div class="bg-white rounded-2xl p-3 border border-gray-100 shadow-2xs flex flex-wrap items-center gap-2.5">
                                <span class="text-xs font-bold text-gray-500 mr-1"><i class="fa-solid fa-palette mr-1 text-pink-500"></i>แถบสีตึก:</span>
                                ${getBuildingStripeConfig().map(c => `<span class="inline-flex items-center text-[11px] font-bold bg-gray-50 px-2 py-0.5 rounded-lg border border-gray-100"><span class="w-3 h-3 rounded-full mr-1.5" style="background:${c.color};"></span><span class="text-gray-700">${c.label}</span></span>`).join('') || '<span class="text-xs text-gray-500">ยังไม่ได้กำหนด</span>'}
                                <button onclick="openBuildingStripeEditor()" class="ml-auto text-gray-500 hover:text-pink-600 bg-gray-50 hover:bg-pink-50 px-2.5 py-1 rounded-lg transition text-xs font-semibold flex items-center gap-1" title="แก้ไขแถบสีตึก"><i class="fa-solid fa-pen-to-square"></i><span class="hidden sm:inline">ตั้งค่าสี</span></button>
                            </div>
            `;

            const usedBuildings = new Set();

            // Render Defined Zones
            ZONES_CONFIG.forEach(zone => {
                // Find buildings that match this zone
                const zoneBuildings = allBuildings.filter(b => zone.match.includes(b));

                if (zoneBuildings.length > 0) {
                    zoneBuildings.forEach(b => usedBuildings.add(b));
                    zoneBuildings.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

                    html += `
                        <div class="map-zone-section bg-white rounded-2xl p-3.5 md:p-4 border border-gray-100 shadow-xs" data-zone-section="${zone.id}">
                            <h3 class="text-sm md:text-base font-extrabold text-gray-800 mb-3 border-l-4 border-emerald-500 pl-3 flex items-center justify-between bg-emerald-50/60 py-2 pr-3 rounded-r-xl">
                                <span class="flex items-center"><i class="fa-solid fa-building-user mr-2 text-emerald-600"></i>${zone.title}</span>
                                <span class="text-xs text-emerald-700 font-bold bg-white px-2.5 py-0.5 rounded-full border border-emerald-100">${zoneBuildings.length} ตึก</span>
                            </h3>
                            <div class="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap gap-2.5 md:gap-3">
                                ${zoneBuildings.map(bldg => generateCompactBuildingCard(bldg)).join('')}
                            </div>
                        </div>
                    `;
                }
            });

            // Handle Others
            const otherBuildings = allBuildings.filter(b => !usedBuildings.has(b));
            if (otherBuildings.length > 0) {
                otherBuildings.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
                html += `
                    <div class="map-zone-section bg-white rounded-2xl p-3.5 md:p-4 border border-gray-100 shadow-xs" data-zone-section="OTHER">
                        <h3 class="text-sm md:text-base font-extrabold text-gray-800 mb-3 border-l-4 border-emerald-500 pl-3 flex items-center justify-between bg-emerald-50/60 py-2 pr-3 rounded-r-xl">
                            <span class="flex items-center"><i class="fa-solid fa-building-user mr-2 text-emerald-600"></i>อื่นๆ</span>
                            <span class="text-xs text-emerald-700 font-bold bg-white px-2.5 py-0.5 rounded-full border border-emerald-100">${otherBuildings.length} ตึก</span>
                        </h3>
                        <div class="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap gap-2.5 md:gap-3">
                            ${otherBuildings.map(bldg => generateCompactBuildingCard(bldg)).join('')}
                        </div>
                    </div>
                `;
            }

            html += `</div></div></div>`;
            document.getElementById('mainContent').innerHTML = html;
            updateActiveNav(1);
        }

        window.filterVisualMapZone = function(zoneId) {
            document.querySelectorAll('.map-zone-pill').forEach(btn => {
                const isMatch = btn.getAttribute('data-zone-btn') === zoneId;
                btn.className = isMatch
                    ? 'map-zone-pill shrink-0 px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-2xs transition'
                    : 'map-zone-pill shrink-0 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition';
            });
            document.querySelectorAll('.map-zone-section').forEach(sec => {
                if (zoneId === 'ALL' || sec.getAttribute('data-zone-section') === zoneId) {
                    sec.classList.remove('hidden');
                } else {
                    sec.classList.add('hidden');
                }
            });
        };

        function generateCompactBuildingCard(bldg) {
            const rooms = STATE.data.filter(r => parseRoomInfo(r.roomNo).building === bldg);
            const totalRooms = rooms.length;

            // Calculate total roomPrice for occupied rooms in this building
            const bldgTotalRent = rooms
                .filter(r => r.status === 'ไม่ว่าง')
                .reduce((sum, r) => sum + (parseFloat(r.roomPrice) || 0), 0);
            
            // Build dynamic statuses
            const statusesToRender = [];
            if (STATE.projectRoomStatuses && STATE.projectRoomStatuses.length > 0) {
                STATE.projectRoomStatuses.forEach(s => {
                    let cnt = rooms.filter(r => r.status === s.name || (s.name === 'ห้องว่าง' && (r.status === 'ว่าง' || !r.status))).length;
                    if (s.name.includes('จอง')) {
                        const expired = rooms.filter(r => (r.status === s.name) && isBookingExpired(r)).length;
                        cnt -= expired;
                        statusesToRender.push({ name: s.name, count: cnt, color: s.color, isHex: s.colorType === 'hex' });
                        if (expired > 0) statusesToRender.push({ name: 'หลุดจอง', count: expired, color: 'orange', isHex: false });
                    } else {
                        statusesToRender.push({ name: s.name, count: cnt, color: s.color, isHex: s.colorType === 'hex' });
                    }
                });
            } else {
                const vacant = rooms.filter(r => r.status === 'ห้องว่าง' || r.status === 'ว่าง' || !r.status).length;
                const reserved = rooms.filter(r => (r.status === 'ห้องจอง' || r.status === 'จอง') && !isBookingExpired(r)).length;
                const expired = rooms.filter(r => (r.status === 'ห้องจอง' || r.status === 'จอง') && isBookingExpired(r)).length;
                const occupied = rooms.filter(r => r.status === 'ไม่ว่าง').length;
                const refund = rooms.filter(r => r.status === 'ห้องออกคืนประกัน').length;
                const writeoff = rooms.filter(r => r.status === 'ห้องตัดหนี').length;
                const repair = rooms.filter(r => r.status === 'ปรับปรุง' || r.status === 'รอซ่อม').length;

                statusesToRender.push({ name: 'ว่าง', count: vacant, color: 'emerald', isHex: false });
                statusesToRender.push({ name: 'จอง', count: reserved, color: 'yellow', isHex: false });
                statusesToRender.push({ name: 'หลุดจอง', count: expired, color: 'orange', isHex: false });
                statusesToRender.push({ name: 'ไม่ว่าง', count: occupied, color: 'red', isHex: false });
                statusesToRender.push({ name: 'คืนประกัน', count: refund, color: 'cyan', isHex: false });
                statusesToRender.push({ name: 'ตัดหนี', count: writeoff, color: 'purple', isHex: false });
                statusesToRender.push({ name: 'ปรับปรุง', count: repair, color: 'gray', isHex: false });
            }

            // Get stripe config for this building
            const stripeMap = getBuildingStripeMap();
            const stripe = stripeMap[bldg];
            const headerStyle = stripe ? `style="background:${stripe.color}"` : '';
            const headerClass = stripe
                ? 'text-white py-2 px-3 font-extrabold text-base md:text-xl transition flex items-center justify-between md:justify-center min-h-[40px] md:min-h-[44px]'
                : 'bg-gray-800 text-white py-2 px-3 font-extrabold text-base md:text-xl group-hover:bg-emerald-600 transition flex items-center justify-between md:justify-center min-h-[40px] md:min-h-[44px]';

            // Separate primary vs secondary statuses for ultra-clean mobile card
            const primaryNames = ['ว่าง', 'ห้องว่าง', 'ไม่ว่าง', 'จอง', 'ห้องจอง'];
            const primaryStatuses = statusesToRender.filter(st => primaryNames.includes(st.name));
            const secondaryActiveStatuses = statusesToRender.filter(st => !primaryNames.includes(st.name) && st.count > 0);

            const renderStatusCell = (st, isMobileCompact = false) => {
                let bgStyle = '', textStyle = '', bgClass = '', textClass = '';
                if (st.isHex) {
                    bgStyle = `style="background-color: ${st.color}26;"`;
                    textStyle = `style="color: ${st.color};"`;
                    bgClass = `bg-gray-50`;
                    textClass = st.count > 0 ? '' : 'text-gray-500';
                } else {
                    bgClass = st.count > 0 ? `bg-${st.color}-100/90 border border-${st.color}-200/70` : `bg-gray-100/70 border border-gray-200/50`;
                    textClass = st.count > 0 ? `text-${st.color}-700` : `text-gray-500`;
                }
                let label = st.name === 'ห้องออกคืนประกัน' ? 'คืน' : st.name === 'ห้องตัดหนี' ? 'ตัดหนี' : st.name.replace('ห้อง', '');

                if (isMobileCompact) {
                    return `
                        <div class="flex flex-col items-center justify-center ${bgClass} rounded-xl py-1.5 px-1" ${bgStyle}>
                            <span class="text-base font-black leading-none ${textClass}" ${st.isHex && st.count > 0 ? textStyle : ''}>${st.count}</span>
                            <span class="text-[10px] font-bold mt-0.5 ${textClass} truncate max-w-full" ${st.isHex ? textStyle : ''}>${label}</span>
                        </div>
                    `;
                }
                return `
                    <div class="flex flex-col items-center ${bgClass} rounded-lg py-1 flex-1 min-w-[28%] max-w-[32%]" ${bgStyle}>
                        <span class="text-lg font-extrabold ${textClass}" ${st.isHex && st.count > 0 ? textStyle : ''}>${st.count}</span>
                        <span class="text-[9px] font-bold ${textClass}" ${st.isHex ? textStyle : ''}>${label}</span>
                    </div>
                `;
            };

            const mobilePrimaryHtml = `
                <div class="md:hidden w-full space-y-1.5 mt-1">
                    <div class="grid grid-cols-3 gap-1.5 w-full">
                        ${primaryStatuses.map(st => renderStatusCell(st, true)).join('')}
                    </div>
                    ${secondaryActiveStatuses.length > 0 ? `
                        <div class="flex flex-wrap gap-1 pt-0.5 justify-center">
                            ${secondaryActiveStatuses.map(st => {
                                let label = st.name === 'ห้องออกคืนประกัน' ? 'คืนประกัน' : st.name === 'ห้องตัดหนี' ? 'ตัดหนี' : st.name.replace('ห้อง', '');
                                const pillColor = st.isHex ? '' : `bg-${st.color}-50 text-${st.color}-700 border-${st.color}-200`;
                                const pillStyle = st.isHex ? `style="background:${st.color}18;color:${st.color};border-color:${st.color}40;"` : '';
                                return `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full border ${pillColor}" ${pillStyle}>${label} ${st.count}</span>`;
                            }).join('')}
                        </div>
                    ` : ''}
                </div>
            `;

            const desktopStatusesHtml = `
                <div class="hidden md:flex flex-wrap gap-1 w-full mt-1 justify-center">
                    ${statusesToRender.map(st => renderStatusCell(st, false)).join('')}
                </div>
            `;

            const bldgAlias = typeof getBuildingAlias === 'function' ? getBuildingAlias(bldg) : '';

            return `
                <div onclick="filterTableByBuilding('${bldg}')" class="w-full md:w-44 bg-white rounded-2xl shadow-xs cursor-pointer hover:shadow-md transition border border-gray-200/90 overflow-hidden text-center group transform hover:-translate-y-0.5 flex flex-col">
                    <div class="${headerClass} flex-col !py-2 px-2.5" ${headerStyle}>
                        <div class="w-full flex items-center justify-between md:justify-center gap-1">
                            <span class="truncate">${bldg}</span>
                            <span class="md:hidden text-[10px] font-semibold bg-black/20 px-2 py-0.5 rounded-full shrink-0">${totalRooms} ห้อง</span>
                        </div>
                        ${bldgAlias ? `<div class="text-sm md:text-base font-extrabold text-white bg-black/20 px-2.5 py-0.5 rounded-lg mt-1 max-w-full leading-snug break-words" title="${escapeHtml(bldgAlias)}">${escapeHtml(bldgAlias)}</div>` : ''}
                    </div>
                    
                    <div class="flex-1 flex flex-col justify-between items-center bg-white md:bg-gray-50 p-2.5 md:p-2">
                        <div class="w-full">
                            <div class="hidden md:block text-[11px] text-gray-500 mb-0.5">ทั้งหมด ${totalRooms} ห้อง</div>
                            <div class="text-[11px] font-extrabold text-emerald-700 bg-emerald-50/80 border border-emerald-100 rounded-lg py-0.5 px-2 mb-1.5 flex items-center justify-center gap-1" title="ยอดรวมค่าห้อง (สถานะไม่ว่าง)">
                                <span>฿${bldgTotalRent.toLocaleString()}</span>
                            </div>
                        </div>
                        ${mobilePrimaryHtml}
                        ${desktopStatusesHtml}
                    </div>
                </div>`;
        }

        function filterTableByBuilding(bldg) { renderRoomList(bldg, null); }

        // --- Building Alias Helpers ---
        window.getBuildingAlias = function(bldg) {
            if (!bldg || !STATE.buildingAliases) return '';
            return STATE.buildingAliases[bldg] || '';
        };

        window.formatBuildingOptionLabel = function(bldg) {
            const alias = window.getBuildingAlias(bldg);
            return alias ? `ตึก ${bldg} (${alias})` : `ตึก ${bldg}`;
        };

        window.openEditBuildingAliasModal = function(bldg) {
            if (!bldg) return;
            const currentAlias = window.getBuildingAlias(bldg);
            const existing = document.getElementById('buildingAliasModal');
            if (existing) existing.remove();

            const safeBldg = escapeHtml(bldg);
            const safeBldgJs = String(bldg).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

            const modalHtml = `
                <div id="buildingAliasModal" class="fixed inset-0 bg-gray-900/50 backdrop-blur-xs z-[90] flex items-center justify-center p-4" onclick="if(event.target===this)this.remove()">
                    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden fade-in-up" onclick="event.stopPropagation()">
                        <div class="px-5 py-4 bg-gray-900 text-white flex items-center justify-between">
                            <div class="flex items-center gap-2.5">
                                <div class="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                                    <i class="fa-solid fa-tag text-sm"></i>
                                </div>
                                <div>
                                    <h3 class="font-bold text-base leading-tight">ตั้งชื่อกำกับตึก</h3>
                                    <p class="text-[11px] text-gray-300">รหัสตึกจริง: <span class="font-bold text-white">${safeBldg}</span></p>
                                </div>
                            </div>
                            <button type="button" onclick="document.getElementById('buildingAliasModal').remove()" class="text-gray-500 hover:text-white transition w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10">
                                <i class="fa-solid fa-xmark text-lg"></i>
                            </button>
                        </div>
                        <form onsubmit="event.preventDefault(); saveBuildingAliasFromModal('${safeBldgJs}');" class="p-5 space-y-4">
                            <div>
                                <label class="label text-sm font-bold text-gray-700" for="inp_building_alias">ชื่อกำกับ / ชื่อแสดงเสริม</label>
                                <input type="text" id="inp_building_alias" value="${escapeHtml(currentAlias)}" maxlength="60"
                                    class="input-field font-semibold text-gray-800"
                                    placeholder="เช่น ตึกหน้า, อาคาร A, เฟส 1 (เว้นว่างเพื่อลบชื่อกำกับ)">
                                <p class="text-[11px] text-gray-500 mt-1.5 flex items-start gap-1.5">
                                    <i class="fa-solid fa-circle-info text-emerald-500 mt-0.5 shrink-0"></i>
                                    <span>ชื่อกำกับใช้สำหรับแสดงเสริมเพื่อให้อ่านง่ายขึ้นเท่านั้น ไม่มีผลต่อเลขห้อง ผังห้อง หรือข้อมูลเฟอร์นิเจอร์เดิม</span>
                                </p>
                            </div>
                            <div class="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                                ${currentAlias ? `
                                <button type="button" onclick="document.getElementById('inp_building_alias').value=''; saveBuildingAliasFromModal('${safeBldgJs}');" class="px-3 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl border border-red-200 transition">
                                    <i class="fa-solid fa-trash-can mr-1"></i>ล้างชื่อกำกับ
                                </button>
                                ` : '<span></span>'}
                                <div class="flex items-center gap-2">
                                    <button type="button" onclick="document.getElementById('buildingAliasModal').remove()" class="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition">ยกเลิก</button>
                                    <button type="submit" class="px-5 py-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition flex items-center gap-1.5">
                                        <i class="fa-solid fa-check"></i><span>บันทึก</span>
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const inp = document.getElementById('inp_building_alias');
            if (inp) {
                inp.focus();
                inp.select();
            }
        };

        window.saveBuildingAliasFromModal = async function(bldg) {
            const inp = document.getElementById('inp_building_alias');
            if (!inp) return;
            const newAlias = inp.value.trim();

            showLoading(true);
            try {
                const res = await callApi('saveBuildingAlias', {
                    project: STATE.currentProject,
                    building: bldg,
                    alias: newAlias
                }, { silent: true });
                showLoading(false);

                if (res && res.success) {
                    STATE.buildingAliases = res.aliases || {};
                    document.getElementById('buildingAliasModal')?.remove();
                    showToast('สำเร็จ', res.message || 'บันทึกชื่อกำกับตึกเรียบร้อย', 'success');

                    // Re-render active view immediately
                    if (STATE.currentView === 'room_list' && STATE.currentBuildingFilter) {
                        renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
                    } else if (STATE.currentView === 'visual_map') {
                        renderVisualMap();
                    } else if (STATE.currentView === 'furniture_map') {
                        renderFurnitureMap();
                    }
                } else {
                    showToast('ผิดพลาด', (res && res.message) || 'ไม่สามารถบันทึกชื่อกำกับได้', 'error');
                }
            } catch (err) {
                showLoading(false);
                showToast('ผิดพลาด', err.message, 'error');
            }
        };

        // --- Building Stripe Config ---
        function fetchBuildingStripes(project) {
            callApi('getBuildingStripes', { project: project || STATE.currentProject }, { silent: true }).then(res => {
                if (res && res.success) {
                    STATE.buildingStripes = res.stripes || {};
                    STATE.buildingAliases = res.aliases || {};
                    if (STATE.currentView === 'visual_map') renderVisualMap();
                    else if (STATE.currentView === 'room_list' && STATE.currentBuildingFilter) renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
                    else if (STATE.currentView === 'furniture_map') renderFurnitureMap();
                }
            }).catch(err => console.error('[fetchBuildingStripes] Error:', err));
        }

        // --- Card Groups ---
        function fetchCardGroups(project) {
            callApi('getCardGroups', { project: project || STATE.currentProject }, { silent: true }).then(res => {
                if (res && res.success) {
                    STATE.cardGroups = res.cardGroups || {};
                    if (STATE.currentView === 'dashboard') renderDashboard();
                }
            }).catch(err => console.error('[fetchCardGroups] Error:', err));
        }

        function getCardCountGroups(cardKey, filterFn) {
            const total = STATE.data.filter(filterFn).length;
            const keyMap = {
                'ห้องว่าง': 'vacant', 'ว่าง': 'vacant',
                'ห้องจอง': 'reserved', 'จอง': 'reserved',
                'ปรับปรุง': 'repair', 'รอซ่อม': 'repair', 'ชำรุด': 'repair',
                'ห้องออกคืนประกัน': 'refund', 'คืนประกัน': 'refund',
                'ห้องตัดหนี': 'writeoff', 'ตัดหนี': 'writeoff',
                'ไม่ว่าง': 'occupied', 'all': 'all'
            };
            const mappedKey = keyMap[cardKey] || cardKey;
            let config = STATE.cardGroups && (STATE.cardGroups[mappedKey] || STATE.cardGroups[cardKey]);

            // For summary cards, fallback to vacant building groups or first enabled cardGroup
            if ((!config || !config.enabled) && cardKey && String(cardKey).startsWith('summary_')) {
                config = (STATE.cardGroups && (STATE.cardGroups['vacant'] || STATE.cardGroups['ห้องว่าง'])) ||
                         Object.values(STATE.cardGroups || {}).find(cg => cg && cg.enabled && Array.isArray(cg.groups) && cg.groups.length > 0);
            }

            if (!config || !config.enabled || !Array.isArray(config.groups) || config.groups.length === 0) {
                return { mode: 'single', total };
            }

            const groups = config.groups.map(g => {
                const name = g.name || '';
                const buildings = Array.isArray(g.buildings) ? g.buildings.map(x => String(x).trim().toLowerCase()) : [];
                const count = STATE.data.filter(r => {
                    try {
                        const b = String(parseRoomInfo(r.roomNo).building || '').trim().toLowerCase();
                        return filterFn(r) && buildings.includes(b);
                    } catch (e) {
                        return false;
                    }
                }).length;
                return { name, buildings: g.buildings || [], count };
            });

            return { mode: 'grouped', groups, total };
        }

        function getBuildingStripeMap() {
            return STATE.buildingStripes || {};
        }

        function getBuildingStripeConfig() {
            const map = getBuildingStripeMap();
            const seen = new Map();
            Object.values(map).forEach(v => {
                const key = `${v.color}_${v.label}`;
                if (!seen.has(key)) seen.set(key, v);
            });
            return [...seen.values()];
        }

        function saveBuildingStripeMap(map) {
            STATE.buildingStripes = map;
            callApi('saveBuildingStripes', { project: STATE.currentProject, stripes: map }).then(res => {
                if (!res || !res.success) {
                    showToast('Error', 'ไม่สามารถบันทึกแถบสีตึกได้', 'error');
                }
            }).catch(err => {
                showToast('Error', 'เกิดข้อผิดพลาดในการบันทึก', 'error');
            });
        }

        function openBuildingStripeEditor() {
            const allBuildings = [...new Set(STATE.data.map(r => parseRoomInfo(r.roomNo).building))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
            const stripeMap = getBuildingStripeMap();

            // Pre-defined color options
            const colorOptions = [
                { value: '', label: 'ไม่มีสี', css: '' },
                { value: '#ec4899', label: 'ชมพู (Pink)', css: 'bg-pink-100' },
                { value: '#f97316', label: 'ส้ม (Orange)', css: 'bg-orange-100' },
                { value: '#3b82f6', label: 'น้ำเงิน (Blue)', css: 'bg-blue-100' },
                { value: '#8b5cf6', label: 'ม่วง (Purple)', css: 'bg-purple-100' },
                { value: '#ef4444', label: 'แดง (Red)', css: 'bg-red-100' },
                { value: '#06b6d4', label: 'ฟ้า (Cyan)', css: 'bg-cyan-100' }
            ];

            let html = `
                <div id="stripeEditorModal" class="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div class="bg-gray-800 p-4 flex justify-between items-center text-white border-b-4 border-pink-400">
                            <h3 class="font-bold text-lg flex items-center"><i class="fa-solid fa-palette mr-2 text-pink-400"></i>ตั้งค่าแถบสีตึก</h3>
                            <button onclick="closeStripeEditor()" class="hover:text-gray-300 transition"><i class="fa-solid fa-times"></i></button>
                        </div>
                        <div class="p-4 space-y-2">
                            <p class="text-xs text-gray-500 mb-3">เลือกสีและระบุคำอธิบาย (เช่น ราคาห้อง) สำหรับแต่ละตึก</p>
                            <div class="max-h-[400px] overflow-y-auto space-y-2 pr-1">
                                ${allBuildings.map(b => {
                const current = stripeMap[b] || { color: '', label: '' };
                return `
                                        <div class="flex items-center gap-2 p-2 rounded-lg border border-gray-100 hover:bg-gray-50">
                                            <span class="font-bold text-gray-800 w-12 text-center">${b}</span>
                                            <select id="stripe_color_${b}" class="flex-1 border rounded-lg px-2 py-1.5 text-sm focus:ring-2 focus:ring-pink-500 outline-none">
                                                ${colorOptions.map(c => `<option value="${c.value}" ${current.color === c.value ? 'selected' : ''}>${c.label}</option>`).join('')}
                                            </select>
                                            <input type="text" id="stripe_label_${b}" value="${current.label || ''}" placeholder="คำอธิบาย (เช่น 2,900)" class="flex-1 border rounded-lg px-2 py-1.5 text-sm focus:ring-2 focus:ring-pink-500 outline-none">
                                        </div>
                                    `;
            }).join('')}
                            </div>
                            <div class="pt-3 flex justify-end space-x-3 border-t mt-3">
                                <button onclick="closeStripeEditor()" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm">ยกเลิก</button>
                                <button onclick="saveStripeEditor()" class="px-5 py-2 bg-pink-500 text-white font-bold rounded-lg hover:bg-pink-600 transition shadow-md text-sm"><i class="fa-solid fa-save mr-1"></i>บันทึก</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            const existing = document.getElementById('stripeEditorModal');
            if (existing) existing.remove();
            document.body.insertAdjacentHTML('beforeend', html);
        }

        function closeStripeEditor() {
            const el = document.getElementById('stripeEditorModal');
            if (el) el.remove();
        }

        function saveStripeEditor() {
            const allBuildings = [...new Set(STATE.data.map(r => parseRoomInfo(r.roomNo).building))];
            const map = {};
            allBuildings.forEach(b => {
                const colorEl = document.getElementById(`stripe_color_${b}`);
                const labelEl = document.getElementById(`stripe_label_${b}`);
                if (colorEl && colorEl.value) {
                    map[b] = { color: colorEl.value, label: labelEl ? labelEl.value.trim() : '' };
                }
            });
            saveBuildingStripeMap(map);
            closeStripeEditor();
            showToast('Success', 'บันทึกแถบสีตึกเรียบร้อย', 'success');
            renderVisualMap();
        }

        function handleMapSearch(query) {
            query = query.trim().toLowerCase();
            const defaultContent = document.getElementById('mapDefaultContent');
            const searchResults = document.getElementById('mapSearchResults');

            if (!query) {
                defaultContent.classList.remove('hidden');
                searchResults.classList.add('hidden');
                searchResults.innerHTML = '';
                return;
            }

            defaultContent.classList.add('hidden');
            searchResults.classList.remove('hidden');

            const matchedRooms = STATE.data.filter(r =>
                String(r.roomNo || '').toLowerCase().includes(query) ||
                String(r.remark || '').toLowerCase().includes(query)
            );
            matchedRooms.sort((a, b) => a.roomNo.localeCompare(b.roomNo, undefined, { numeric: true }));

            if (matchedRooms.length === 0) {
                searchResults.innerHTML = `
                    <div class="flex flex-col items-center justify-center py-12 text-gray-500 bg-white rounded-xl border border-gray-100 shadow-sm">
                        <i class="fa-solid fa-search text-4xl mb-3 opacity-30"></i>
                        <p class="text-sm">ไม่พบห้องค้นหา "${query}" ในโครงการนี้</p>
                    </div>`;
                return;
            }

            let resultHtml = `
                <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm mb-6">
                    <h3 class="text-base font-bold text-gray-700 mb-4 border-l-4 border-emerald-500 pl-3 flex items-center">
                        ผลการค้นหา: "${query}" <span class="text-xs text-emerald-600 font-bold ml-2 bg-emerald-50 px-2 py-0.5 rounded-full">${matchedRooms.length} ห้อง</span>
                    </h3>
                    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            `;

            matchedRooms.forEach(item => {
                const info = parseRoomInfo(item.roomNo);
                let st = item.status || 'ว่าง';
                
                const statusConfig = getStatusConfig(st);
                let isHex = statusConfig.colorType === 'hex';
                let colorVal = statusConfig.color;

                let bgClass = '', textClass = '', borderClass = '', styleAttr = '', statusIcon = 'fa-tag';
                
                // Check expired booking
                if ((st === 'ห้องจอง' || st === 'จอง') && isBookingExpired(item)) {
                    isHex = false; colorVal = 'orange'; st = 'หลุดจอง'; statusIcon = 'fa-clock';
                } else if (st.includes('ไม่ว่าง')) statusIcon = 'fa-times-circle';
                else if (st.includes('จอง')) statusIcon = 'fa-clock';
                else if (st.includes('ซ่อม') || st.includes('ปรับปรุง')) statusIcon = 'fa-wrench';
                else if (st.includes('คืนประกัน')) statusIcon = 'fa-door-open';
                else if (st.includes('ตัดหนี')) statusIcon = 'fa-file-invoice-dollar';
                else if (st.includes('ว่าง')) statusIcon = 'fa-check-circle';

                if (isHex) {
                    styleAttr = `style="background-color: ${colorVal}1a; color: ${colorVal}; border-color: ${colorVal}40;"`;
                    bgClass = 'bg-white';
                } else {
                    bgClass = `bg-${colorVal}-50`;
                    textClass = `text-${colorVal}-700`;
                    borderClass = `border-${colorVal}-200`;
                }

                resultHtml += `
                    <div onclick="openModal('${item.rowIndex}')" class="bg-white border rounded-xl p-3 cursor-pointer hover:shadow-md transition group hover:border-gray-300 relative overflow-hidden flex flex-col justify-between min-h-[6rem]">
                        <div class="flex justify-between items-start mb-1">
                            <span class="font-bold text-lg text-gray-800 transition tracking-tight leading-none">${item.roomNo}</span>
                            <span class="${bgClass} ${textClass} border ${borderClass} text-[9px] px-1.5 py-0.5 rounded-full font-bold shadow-sm whitespace-nowrap flex items-center" ${styleAttr}>
                                <i class="fa-solid ${statusIcon} mr-1"></i> ${st}
                            </span>
                        </div>
                        ${item.remark ? `<div class="text-[11px] text-gray-500 truncate bg-amber-50/70 px-1.5 py-0.5 rounded border border-amber-100/80 my-1" title="${escapeHtml(item.remark)}"><i class="fa-regular fa-note-sticky mr-1 text-amber-500"></i>${escapeHtml(item.remark)}</div>` : ''}
                        <div class="text-[11px] text-gray-500 mt-auto flex items-center justify-between">
                            <span><i class="fa-solid fa-building mr-1"></i> ${info.building} <span class="mx-0.5">•</span> FL.${info.floor}</span>
                            <span class="truncate max-w-[60px] text-right" title="${item.roomType || '-'}">${item.roomType || '-'}</span>
                        </div>
                    </div>
                `;
            });

            resultHtml += `</div></div>`;
            searchResults.innerHTML = resultHtml;
        }
