        // --- Room List (Redesigned for Mobile & Desktop) ---
        STATE.mobileRoomFloorFilter = STATE.mobileRoomFloorFilter || 'ALL';
        STATE.mobileRoomStatusFilter = STATE.mobileRoomStatusFilter || 'ALL';
        STATE.mobileRoomViewMode = STATE.mobileRoomViewMode || 'grid'; // 'grid' (4-col) or 'corridor' (2-row scroll)

        window.setMobileRoomFloorFilter = function(floorVal) {
            STATE.mobileRoomFloorFilter = floorVal;
            renderRoomList(STATE.currentBuildingFilter, floorVal === 'ALL' ? null : floorVal);
        };

        window.setMobileRoomStatusFilter = function(statusVal) {
            STATE.mobileRoomStatusFilter = statusVal;
            renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
        };

        window.toggleMobileRoomViewMode = function(mode) {
            STATE.mobileRoomViewMode = mode;
            renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
        };

        // --- Linked Room Helpers (fallbacks if utils.js helpers unavailable) ---
        function _roomsIsLinked(room) {
            if (typeof isLinkedRoom === 'function') return isLinkedRoom(room);
            return !!(room && room.linkGroupId && Array.isArray(room.linkMembers) && room.linkMembers.length >= 2);
        }

        function _roomsGetCountable(rooms) {
            if (typeof getCountableRooms === 'function') return getCountableRooms(rooms);
            return (rooms || []).filter(r => !(r && r.linkGroupId && r.linkRole === 'secondary'));
        }

        function _roomsGetDisplayLabel(room, sep = ' + ') {
            if (typeof getRoomDisplayLabel === 'function') return getRoomDisplayLabel(room, sep);
            if (_roomsIsLinked(room)) return room.linkMembers.join(sep);
            return (room && room.roomNo) ? room.roomNo : '';
        }

        function _roomsGetCanonicalNo(roomNo) {
            if (typeof getCanonicalRoomNo === 'function') return getCanonicalRoomNo(roomNo, STATE.data);
            return roomNo;
        }

        function getNormalizedRoomStatusLabel(item) {
            if (!item) return 'ว่าง';
            if ((item.status === 'ห้องจอง' || item.status === 'จอง') && typeof isBookingExpired === 'function' && isBookingExpired(item)) {
                return 'หลุดจอง';
            }
            const st = item.status || 'ห้องว่าง';
            if (st === 'ห้องว่าง' || st === 'ว่าง') return 'ว่าง';
            if (st === 'ห้องจอง' || st === 'จอง') return 'จอง';
            if (st === 'ห้องออกคืนประกัน' || st === 'คืนประกัน') return 'คืนประกัน';
            if (st === 'ห้องตัดหนี' || st === 'ตัดหนี') return 'ตัดหนี';
            if (st === 'ปรับปรุง' || st === 'รอซ่อม' || st === 'ชำรุด') return 'ซ่อม';
            return st;
        }

        function renderRoomList(filterBuilding = null, preferredFloor = null) {
            STATE.currentView = 'room_list';
            if (STATE.currentBuildingFilter !== filterBuilding) {
                STATE.mobileRoomFloorFilter = 'ALL';
                STATE.mobileRoomStatusFilter = 'ALL';
            }
            STATE.currentBuildingFilter = filterBuilding;
            let displayData = STATE.data;
            let backBtn = '';
            let title = "รายการห้องพัก";

            if (filterBuilding) {
                displayData = STATE.data.filter(r => parseRoomInfo(r.roomNo).building === filterBuilding);
                title = `ตึก ${filterBuilding}`;
                backBtn = `<button onclick="renderVisualMap()" class="mr-2.5 text-gray-600 hover:text-emerald-600 bg-gray-100 hover:bg-emerald-50 rounded-xl w-8 h-8 flex items-center justify-center transition shrink-0"><i class="fa-solid fa-arrow-left text-sm"></i></button>`;
            }

            const floorSet = new Set();
            displayData.forEach(item => {
                const info = parseRoomInfo(item.roomNo);
                floorSet.add(info.floor);
            });

            const sortedFloors = Array.from(floorSet).sort((a, b) => a - b);
            let activeFloor = preferredFloor;
            if (!activeFloor || !floorSet.has(parseInt(activeFloor))) activeFloor = sortedFloors[0] || 1;
            STATE.currentFloor = activeFloor;

            // Count statuses across the building for mobile filter pills (linked groups count as 1 room)
            const countableDisplayData = _roomsGetCountable(displayData);
            const statusCounts = { ALL: countableDisplayData.length };
            countableDisplayData.forEach(r => {
                const lbl = getNormalizedRoomStatusLabel(r);
                statusCounts[lbl] = (statusCounts[lbl] || 0) + 1;
            });

            const statusOrder = ['ว่าง', 'ไม่ว่าง', 'จอง', 'หลุดจอง', 'ซ่อม', 'คืนประกัน', 'ตัดหนี'];
            const availableStatusFilters = statusOrder.filter(s => statusCounts[s] > 0);
            Object.keys(statusCounts).forEach(s => {
                if (s !== 'ALL' && !availableStatusFilters.includes(s)) availableStatusFilters.push(s);
            });

            if (STATE.mobileRoomStatusFilter !== 'ALL' && !statusCounts[STATE.mobileRoomStatusFilter]) {
                STATE.mobileRoomStatusFilter = 'ALL';
            }

            // Build Floor helper map (unique rooms per floor)
            const floorRoomsMap = new Map();
            sortedFloors.forEach(f => {
                let fRooms = displayData.filter(r => parseRoomInfo(r.roomNo).floor === f);
                const uniqueMap = new Map();
                fRooms.forEach(r => {
                    if (!uniqueMap.has(r.roomNo)) {
                        uniqueMap.set(r.roomNo, r);
                    } else {
                        const existing = uniqueMap.get(r.roomNo);
                        const isRUpdated = r.status && r.status !== 'ห้องว่าง';
                        const isExistingUpdated = existing.status && existing.status !== 'ห้องว่าง';
                        if (isRUpdated && !isExistingUpdated) {
                            uniqueMap.set(r.roomNo, r);
                        }
                    }
                });
                fRooms = Array.from(uniqueMap.values());
                fRooms.sort((a, b) => {
                    const idxA = parseInt(parseRoomInfo(a.roomNo).roomIndex);
                    const idxB = parseInt(parseRoomInfo(b.roomNo).roomIndex);
                    return idxA - idxB;
                });
                floorRoomsMap.set(f, fRooms);
            });

            // Helper to get floor layout template
            const getFloorLayout = (bldg, floorNum) => {
                if (!bldg || !STATE.layouts) return null;
                const fStr = String(floorNum);
                if (STATE.layouts[bldg] && STATE.layouts[bldg][fStr]) return STATE.layouts[bldg][fStr];
                const prefix = bldg.includes('/') ? bldg.split('/')[0] : null;
                const suffix = bldg.includes('/') ? bldg.split('/')[1] : null;
                if (prefix && STATE.layouts[prefix] && STATE.layouts[prefix][fStr]) return STATE.layouts[prefix][fStr];
                if (suffix && STATE.layouts[suffix] && STATE.layouts[suffix][fStr]) return STATE.layouts[suffix][fStr];
                for (const key of Object.keys(STATE.layouts)) {
                    if (key.includes('/') && (key.startsWith(bldg + '/') || key.endsWith('/' + bldg))) {
                        if (STATE.layouts[key] && STATE.layouts[key][fStr]) return STATE.layouts[key][fStr];
                    }
                }
                return null;
            };

            const bldgAlias = (filterBuilding && typeof getBuildingAlias === 'function') ? getBuildingAlias(filterBuilding) : '';
            const safeFilterBldgJs = filterBuilding ? String(filterBuilding).replace(/\\/g, '\\\\').replace(/'/g, "\\'") : '';

            let html = `
                <div class="flex flex-col h-full bg-gray-50 md:bg-white relative overflow-hidden">
                    <!-- Top Header -->
                    <div class="px-3 py-2.5 border-b border-gray-200 flex justify-between items-center bg-white shrink-0 z-20 shadow-2xs gap-2">
                        <div class="flex items-center min-w-0">
                            ${backBtn}
                            <div class="min-w-0">
                                <div class="font-extrabold text-base md:text-lg text-gray-900 flex items-center gap-1.5 flex-wrap">
                                    <span>${title}</span>
                                    ${filterBuilding ? (bldgAlias ? `
                                        <button type="button" onclick="openEditBuildingAliasModal('${safeFilterBldgJs}')" class="inline-flex items-center gap-1.5 text-sm md:text-base font-extrabold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-0.5 rounded-xl transition max-w-[220px] sm:max-w-[360px]" title="คลิกเพื่อแก้ไขชื่อกำกับตึก">
                                            <i class="fa-solid fa-tag text-xs shrink-0"></i>
                                            <span class="truncate">${escapeHtml(bldgAlias)}</span>
                                            <i class="fa-solid fa-pen text-[10px] text-indigo-400 shrink-0"></i>
                                        </button>
                                    ` : `
                                        <button type="button" onclick="openEditBuildingAliasModal('${safeFilterBldgJs}')" class="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-indigo-700 bg-gray-100 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-200 px-2 py-0.5 rounded-full transition" title="ตั้งชื่อกำกับตึก">
                                            <i class="fa-solid fa-pen text-[9px]"></i>
                                            <span>ตั้งชื่อกำกับ</span>
                                        </button>
                                    `) : ''}
                                    <span class="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">ว่าง ${statusCounts['ว่าง'] || 0}/${countableDisplayData.length}</span>
                                </div>
                            </div>
                        </div>
                        <div class="flex space-x-1.5 items-center shrink-0">
                             ${filterBuilding ? `<button onclick="renderFurnitureRoomDetail('${filterBuilding}')" class="bg-amber-500 text-white px-2.5 py-1.5 rounded-xl hover:bg-amber-600 transition text-xs flex items-center gap-1 shadow-2xs font-bold" title="ดูผังเฟอร์นิเจอร์ตึกนี้"><i class="fa-solid fa-couch"></i><span class="hidden sm:inline">เฟอร์ฯ</span></button>` : ''}
                             ${filterBuilding ? `<button onclick="renderBuildingFloors('${filterBuilding}')" class="bg-purple-600 text-white px-2.5 py-1.5 rounded-xl hover:bg-purple-700 transition text-xs flex items-center gap-1 shadow-2xs font-bold" title="จัดผังห้อง & ใส่อีโมจิ"><i class="fa-solid fa-grip"></i><span class="hidden sm:inline">จัดผัง</span></button>` : ''}
                             ${STATE.user && STATE.user.role === 'Admin' ? `<button onclick="renderSettingsBatchBuilding('${filterBuilding || ''}')" class="bg-indigo-600 text-white px-2.5 py-1.5 rounded-xl hover:bg-indigo-700 transition text-xs flex items-center gap-1 shadow-2xs font-bold" style="background-color: #4f46e5; color: #ffffff;" title="สร้างตึกใหม่ / เพิ่มห้องชุด (Admin)"><i class="fa-solid fa-city" style="color: #ffffff;"></i><span class="hidden sm:inline">สร้างตึก</span></button>` : ''}
                             <button onclick="openReportModal()" class="bg-gray-700 text-white w-8 h-8 rounded-xl hover:bg-gray-800 transition text-xs flex items-center justify-center" title="พิมพ์รายงาน"><i class="fa-solid fa-print"></i></button>
                             <button onclick="openModal()" class="bg-blue-600 text-white w-8 h-8 rounded-xl hover:bg-blue-700 transition text-xs flex items-center justify-center" title="เพิ่มห้องพัก"><i class="fa-solid fa-plus"></i></button>
                        </div>
                    </div>

                    <!-- Mobile Controls Bar (< 768px) -->
                    <div class="md:hidden bg-white border-b border-gray-200 px-3 py-2 space-y-2 shrink-0 z-10">
                        <!-- Row 1: Status Filter Pills + View Mode Toggle -->
                        <div class="flex items-center justify-between gap-2">
                            <div class="mobile-pill-scroll gap-1.5 flex-1 pr-1">
                                <button type="button" onclick="setMobileRoomStatusFilter('ALL')" class="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold transition ${STATE.mobileRoomStatusFilter === 'ALL' ? 'bg-gray-900 text-white shadow-2xs' : 'bg-gray-100 text-gray-600'}">ทั้งหมด (${countableDisplayData.length})</button>
                                ${availableStatusFilters.map(st => {
                                    const active = STATE.mobileRoomStatusFilter === st;
                                    const colorMap = { 'ว่าง': 'emerald', 'ไม่ว่าง': 'red', 'จอง': 'amber', 'หลุดจอง': 'orange', 'ซ่อม': 'gray', 'คืนประกัน': 'cyan', 'ตัดหนี': 'purple' };
                                    const c = colorMap[st] || 'blue';
                                    return `<button type="button" onclick="setMobileRoomStatusFilter('${st}')" class="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold transition ${active ? `bg-${c}-600 text-white shadow-2xs` : `bg-${c}-50 text-${c}-700 border border-${c}-200`}">${st} (${statusCounts[st]})</button>`;
                                }).join('')}
                            </div>
                            <div class="flex bg-gray-100 p-0.5 rounded-xl border border-gray-200 shrink-0">
                                <button type="button" onclick="toggleMobileRoomViewMode('grid')" class="px-2 py-1 rounded-lg text-[10px] font-extrabold transition flex items-center gap-1 ${STATE.mobileRoomViewMode !== 'corridor' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-gray-500'}" title="มุมมองการ์ด 4 ช่อง">
                                    <i class="fa-solid fa-table-cells-large"></i><span>การ์ด</span>
                                </button>
                                <button type="button" onclick="toggleMobileRoomViewMode('corridor')" class="px-2 py-1 rounded-lg text-[10px] font-extrabold transition flex items-center gap-1 ${STATE.mobileRoomViewMode === 'corridor' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-gray-500'}" title="มุมมองผังทางเดิน">
                                    <i class="fa-solid fa-arrows-left-right"></i><span>ผังตึก</span>
                                </button>
                            </div>
                        </div>

                        <!-- Row 2: Floor Selector Tabs -->
                        <div class="mobile-pill-scroll gap-1.5">
                            <button type="button" onclick="setMobileRoomFloorFilter('ALL')" class="shrink-0 px-3 py-1 rounded-xl text-xs font-extrabold transition ${STATE.mobileRoomFloorFilter === 'ALL' ? 'bg-emerald-600 text-white shadow-2xs' : 'bg-gray-100 text-gray-600'}">ทุกชั้น</button>
                            ${sortedFloors.map(f => {
                                const fRooms = floorRoomsMap.get(f) || [];
                                const vacantOnFloor = _roomsGetCountable(fRooms).filter(r => getNormalizedRoomStatusLabel(r) === 'ว่าง').length;
                                const isSel = String(STATE.mobileRoomFloorFilter) === String(f);
                                return `
                                    <button type="button" onclick="setMobileRoomFloorFilter(${f})" class="shrink-0 px-2.5 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 ${isSel ? 'bg-emerald-600 text-white shadow-2xs' : 'bg-gray-100 text-gray-700'}">
                                        <span>ชั้น ${f}</span>
                                        ${vacantOnFloor > 0 ? `<span class="text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${isSel ? 'bg-white text-emerald-700' : 'bg-emerald-100 text-emerald-700'}">${vacantOnFloor}</span>` : ''}
                                    </button>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- MOBILE ROOM LIST CONTAINER (< 768px) -->
                    <div class="md:hidden p-3 flex-1 overflow-y-auto space-y-3 pb-24" id="mobileCardContainer">
            `;

            // Render Mobile Floors
            let mobileRenderedAny = false;
            sortedFloors.forEach(f => {
                if (STATE.mobileRoomFloorFilter !== 'ALL' && String(STATE.mobileRoomFloorFilter) !== String(f)) return;
                const rawFloorRooms = floorRoomsMap.get(f) || [];
                const filteredFloorRooms = STATE.mobileRoomStatusFilter === 'ALL'
                    ? rawFloorRooms
                    : rawFloorRooms.filter(r => getNormalizedRoomStatusLabel(r) === STATE.mobileRoomStatusFilter);

                if (filteredFloorRooms.length === 0) return;
                mobileRenderedAny = true;

                const countableRawFloorRooms = _roomsGetCountable(rawFloorRooms);
                const vacantOnFloor = countableRawFloorRooms.filter(r => getNormalizedRoomStatusLabel(r) === 'ว่าง').length;
                const layoutTemplate = filterBuilding ? getFloorLayout(filterBuilding, f) : null;
                let topEmoji = layoutTemplate ? (layoutTemplate.topEmoji || '') : '';
                let bottomEmoji = layoutTemplate ? (layoutTemplate.bottomEmoji || '') : '';

                if (STATE.mobileRoomViewMode === 'corridor' && STATE.mobileRoomStatusFilter === 'ALL') {
                    // Corridor 2-row horizontal scrollable mode on mobile
                    let row1, row2, half;
                    if (layoutTemplate && typeof applyLayoutTemplate === 'function') {
                        const arranged = applyLayoutTemplate(layoutTemplate, rawFloorRooms, f);
                        row1 = arranged.topRow;
                        row2 = arranged.bottomRow;
                        if (arranged.topEmoji) topEmoji = arranged.topEmoji;
                        if (arranged.bottomEmoji) bottomEmoji = arranged.bottomEmoji;
                        const effectiveCols = (items) => items.reduce((sum, r) => sum + (r._isSuite ? 2 : 1), 0);
                        half = Math.max(effectiveCols(row1), effectiveCols(row2));
                    } else {
                        half = Math.ceil(rawFloorRooms.length / 2);
                        row1 = rawFloorRooms.slice(0, half);
                        row2 = rawFloorRooms.slice(half).reverse();
                    }

                    const mobileCorridorGridStyle = `grid-template-columns: repeat(${half}, minmax(60px, 1fr)); min-width: ${Math.max(half * 64, 320)}px;`;
                    const renderMobileCorridorRow = (items) => items.map(r => {
                        const spanClass = r._isSuite ? `grid-column: span 2;` : '';
                        if (r._isSpecial) {
                            const spClr = r._specialType === 'store' ? 'bg-orange-100 text-orange-600' : r._specialType === 'lounge' ? 'bg-teal-100 text-teal-600' : r._specialType === 'custom' ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-500';
                            return `<div class="${spClr} rounded-xl shadow-2xs flex flex-col items-center justify-center h-14" style="${spanClass}">
                                <i class="fa-solid ${r._specialIcon} text-sm"></i>
                                <span class="text-[9px] font-bold mt-0.5">${r._specialLabel}</span>
                            </div>`;
                        }
                        return `<div style="${spanClass}">${generateMobileRoomCardHtml(r)}</div>`;
                    }).join('');

                    html += `
                        <div class="bg-white rounded-2xl p-3 border border-gray-200/80 shadow-xs">
                            <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-gray-100">
                                <div class="flex items-center gap-2">
                                    <span class="bg-gray-900 text-white text-xs font-extrabold px-2.5 py-1 rounded-lg">ชั้น ${f}</span>
                                    <span class="text-xs text-gray-500 font-semibold">${countableRawFloorRooms.length} ห้อง</span>
                                </div>
                                <span class="text-[11px] font-bold text-gray-500"><i class="fa-solid fa-arrows-left-right mr-1"></i>เลื่อนซ้าย-ขวาเพื่อดูผัง</span>
                            </div>
                            ${topEmoji ? `<div class="text-center text-xs font-bold text-gray-600 bg-gray-50 py-1 rounded-lg mb-1.5 border border-gray-100">${escapeHtml(topEmoji)}</div>` : ''}
                            <div class="overflow-x-auto pb-1">
                                <div class="grid gap-1.5 mb-1.5" style="${mobileCorridorGridStyle}">
                                    ${renderMobileCorridorRow(row1)}
                                </div>
                                <div class="grid gap-1.5" style="${mobileCorridorGridStyle}">
                                    ${renderMobileCorridorRow(row2)}
                                </div>
                            </div>
                            ${bottomEmoji ? `<div class="text-center text-xs font-bold text-gray-600 bg-gray-50 py-1 rounded-lg mt-1.5 border border-gray-100">${escapeHtml(bottomEmoji)}</div>` : ''}
                        </div>
                    `;
                } else {
                    // Default Mobile 4-column Clean Card Grid Mode
                    html += `
                        <div class="bg-white rounded-2xl p-3 border border-gray-200/80 shadow-xs">
                            <div class="flex items-center justify-between mb-2.5 pb-1.5 border-b border-gray-100">
                                <div class="flex items-center gap-2">
                                    <span class="bg-gray-900 text-white text-xs font-extrabold px-2.5 py-1 rounded-lg">ชั้น ${f}</span>
                                    <span class="text-xs text-gray-500 font-medium">แสดง ${_roomsGetCountable(filteredFloorRooms).length} ห้อง</span>
                                </div>
                                <span class="text-xs font-bold ${vacantOnFloor > 0 ? 'text-emerald-600 bg-emerald-50 border border-emerald-200' : 'text-gray-500 bg-gray-50'} px-2 py-0.5 rounded-full">ว่าง ${vacantOnFloor} ห้อง</span>
                            </div>
                            <div class="grid grid-cols-4 gap-2">
                                ${filteredFloorRooms.map(r => generateMobileRoomCardHtml(r)).join('')}
                            </div>
                        </div>
                    `;
                }
            });

            if (!mobileRenderedAny) {
                html += `
                    <div class="bg-white rounded-2xl p-8 text-center text-gray-500 border border-gray-100">
                        <i class="fa-regular fa-folder-open text-3xl mb-2 opacity-40"></i>
                        <p class="text-sm font-medium">ไม่พบห้องพักตามตัวกรองที่เลือก</p>
                    </div>
                `;
            }

            html += `
                    </div>

                    <!-- DESKTOP / IPAD MATRIX CONTAINER (>= 768px) -->
                    <div class="hidden md:block p-2 flex-1 overflow-y-auto" id="cardContainer">
                        <div class="flex flex-col space-y-1">
            `;

            sortedFloors.forEach(f => {
                const floorRooms = floorRoomsMap.get(f) || [];

                if (floorRooms.length > 0) {
                    const layoutTemplate = filterBuilding ? getFloorLayout(filterBuilding, f) : null;
                    let row1, row2, half;

                    let topEmoji = layoutTemplate ? (layoutTemplate.topEmoji || '') : '';
                    let bottomEmoji = layoutTemplate ? (layoutTemplate.bottomEmoji || '') : '';

                    if (layoutTemplate && typeof applyLayoutTemplate === 'function') {
                        const arranged = applyLayoutTemplate(layoutTemplate, floorRooms, f);
                        row1 = arranged.topRow;
                        row2 = arranged.bottomRow;
                        if (arranged.topEmoji) topEmoji = arranged.topEmoji;
                        if (arranged.bottomEmoji) bottomEmoji = arranged.bottomEmoji;
                        const effectiveCols = (items) => items.reduce((sum, r) => sum + (r._isSuite ? 2 : 1), 0);
                        half = Math.max(effectiveCols(row1), effectiveCols(row2));
                    } else {
                        half = Math.ceil(floorRooms.length / 2);
                        row1 = floorRooms.slice(0, half);
                        row2 = floorRooms.slice(half).reverse();
                    }

                    let cardHeightClass = 'h-10';
                    let fontSizeClass = 'text-sm';
                    const isHighRise = sortedFloors.length >= 7;

                    if (half <= 6) {
                        cardHeightClass = isHighRise ? 'h-11' : 'h-16';
                        fontSizeClass = isHighRise ? 'text-2xl' : 'text-3xl';
                    } else if (half <= 10) {
                        cardHeightClass = isHighRise ? 'h-10' : 'h-14';
                        fontSizeClass = isHighRise ? 'text-lg' : 'text-xl';
                    } else if (half <= 15) {
                        cardHeightClass = isHighRise ? 'h-9' : 'h-12';
                        fontSizeClass = 'text-base';
                    } else {
                        cardHeightClass = 'h-8';
                        fontSizeClass = 'text-[10px]';
                    }

                    const gridStyle = `grid-template-columns: repeat(${half}, minmax(0, 1fr)) !important; width: 100%;`;

                    const buildRowColMap = (items) => {
                        const byCol = [];
                        const itemCols = [];
                        let col = 0;
                        items.forEach((r, idx) => {
                            const span = r && r._isSuite ? 2 : 1;
                            itemCols[idx] = { colStart: col, colEnd: col + span - 1 };
                            for (let c = col; c < col + span; c++) byCol[c] = r;
                            col += span;
                        });
                        return { byCol, itemCols };
                    };
                    const row1Map = buildRowColMap(row1);
                    const row2Map = buildRowColMap(row2);

                    const renderRowHtml = (items, rowIdx) => {
                        const myMap = rowIdx === 0 ? row1Map : row2Map;
                        const oppMap = rowIdx === 0 ? row2Map : row1Map;
                        return items.map((r, idx) => {
                            const spanClass = r._isSuite ? `grid-column: span 2;` : '';
                            if (r._isSpecial) {
                                const spClr = r._specialType === 'store' ? 'bg-orange-100 text-orange-600' : r._specialType === 'lounge' ? 'bg-teal-100 text-teal-600' : r._specialType === 'custom' ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-500';
                                return `<div class="${spClr} rounded shadow-sm flex flex-col items-center justify-center ${cardHeightClass}" style="${spanClass}" title="${r._specialLabel}">
                                    <i class="fa-solid ${r._specialIcon} text-sm"></i>
                                    <span class="text-[8px] mt-0.5">${r._specialLabel}</span>
                                </div>`;
                            }
                            let linkConn = null;
                            if (!r.isDummy && _roomsIsLinked(r)) {
                                const gid = r.linkGroupId;
                                const leftItem = idx > 0 ? items[idx - 1] : null;
                                const rightItem = idx < items.length - 1 ? items[idx + 1] : null;
                                const connectLeft = !!(leftItem && !leftItem._isSpecial && !leftItem.isDummy && _roomsIsLinked(leftItem) && leftItem.linkGroupId === gid);
                                const connectRight = !!(rightItem && !rightItem._isSpecial && !rightItem.isDummy && _roomsIsLinked(rightItem) && rightItem.linkGroupId === gid);
                                let connectOpp = false;
                                const range = myMap.itemCols[idx];
                                if (range) {
                                    for (let c = range.colStart; c <= range.colEnd; c++) {
                                        const opp = oppMap.byCol[c];
                                        if (opp && !opp._isSpecial && !opp.isDummy && _roomsIsLinked(opp) && opp.linkGroupId === gid) {
                                            connectOpp = true;
                                            break;
                                        }
                                    }
                                }
                                linkConn = {
                                    top: rowIdx === 1 && connectOpp,
                                    bottom: rowIdx === 0 && connectOpp,
                                    left: connectLeft,
                                    right: connectRight
                                };
                            }
                            return `<div style="${spanClass}">${generateCompactCardHtml(r, cardHeightClass, fontSizeClass, linkConn)}</div>`;
                        }).join('');
                    };

                    html += `
                        <div class="flex items-center space-x-2 border-b border-gray-100 pb-1 last:border-0 relative">
                            <div class="w-8 shrink-0 text-center bg-gray-800 text-white text-[10px] font-bold rounded flex items-center justify-center self-stretch py-1">FL.${f}</div>
                            <div class="flex-1 overflow-visible pb-1">
                                ${topEmoji ? `
                                <div class="flex items-center justify-center py-0.5 mb-1 text-xs select-none">
                                    <span class="inline-flex items-center gap-1.5 px-3 py-0.5 bg-gray-100/90 text-gray-700 rounded-full text-xs font-bold border border-gray-200/80 shadow-2xs">
                                        ${escapeHtml(topEmoji)}
                                    </span>
                                </div>
                                ` : ''}
                                <div class="grid gap-1 mb-0.5" style="${gridStyle}">
                                    ${renderRowHtml(row1, 0)}
                                </div>
                                <div class="grid gap-1" style="${gridStyle}">
                                    ${renderRowHtml(row2, 1)}
                                </div>
                                ${bottomEmoji ? `
                                <div class="flex items-center justify-center py-0.5 mt-1 text-xs select-none">
                                    <span class="inline-flex items-center gap-1.5 px-3 py-0.5 bg-gray-100/90 text-gray-700 rounded-full text-xs font-bold border border-gray-200/80 shadow-2xs">
                                        ${escapeHtml(bottomEmoji)}
                                    </span>
                                </div>
                                ` : ''}
                            </div>
                        </div>
                    `;
                }
            });

            // Generate Dynamic Legend
            let legendHtml = '';
            if (STATE.projectRoomStatuses && STATE.projectRoomStatuses.length > 0) {
                STATE.projectRoomStatuses.forEach(s => {
                    let bgClass = '', styleAttr = '';
                    if (s.colorType === 'hex') {
                        styleAttr = `style="background-color: ${s.color}; border-color: ${s.color};"`;
                    } else {
                        bgClass = `bg-${s.color}-500 border border-${s.color}-600`;
                    }
                    legendHtml += `<div class="flex items-center"><span class="w-5 h-5 rounded mr-1.5 ${bgClass}" ${styleAttr}></span>${s.name.replace('ห้อง', '')}</div>`;
                });
                if (STATE.projectRoomStatuses.find(s => s.name.includes('จอง'))) {
                    legendHtml += `<div class="flex items-center"><span class="w-5 h-5 bg-orange-500 rounded mr-1.5 border border-orange-600"></span>หลุดจอง</div>`;
                }
            } else {
                legendHtml = `
                    <div class="flex items-center"><span class="w-5 h-5 bg-emerald-500 rounded mr-1.5 border border-emerald-600"></span>ว่าง</div>
                    <div class="flex items-center"><span class="w-5 h-5 bg-red-500 rounded mr-1.5 border border-red-600"></span>ไม่ว่าง</div>
                    <div class="flex items-center"><span class="w-5 h-5 bg-yellow-500 rounded mr-1.5 border border-yellow-600"></span>จอง</div>
                    <div class="flex items-center"><span class="w-5 h-5 bg-orange-500 rounded mr-1.5 border border-orange-600"></span>หลุดจอง</div>
                    <div class="flex items-center"><span class="w-5 h-5 bg-gray-700 rounded mr-1.5 border border-gray-800"></span>ซ่อม</div>
                    <div class="flex items-center"><span class="w-5 h-5 bg-cyan-500 rounded mr-1.5 border border-cyan-600"></span>คืนประกัน</div>
                    <div class="flex items-center"><span class="w-5 h-5 bg-purple-500 rounded mr-1.5 border border-purple-600"></span>ตัดหนี</div>
                `;
            }

            html += `
                <div class="mt-4 pt-4 border-t border-gray-100 flex flex-wrap justify-center gap-5 text-xs text-gray-700 pb-2">
                    ${legendHtml}
                </div>
            `;

            html += `</div></div></div>`;
            document.getElementById('mainContent').innerHTML = html;
        }

        function generateMobileRoomCardHtml(item) {
            if (!item || item.isDummy) return `<div class="h-14 rounded-xl bg-gray-100/50 border border-dashed border-gray-200"></div>`;

            let statusConfig = getStatusConfig(item.status);
            let isHex = statusConfig.colorType === 'hex';
            let colorVal = statusConfig.color;
            let bgClass = '';
            let styleAttr = '';
            let statusText = getNormalizedRoomStatusLabel(item);

            if ((item.status === 'ห้องจอง' || item.status === 'จอง') && isBookingExpired(item)) {
                isHex = false;
                colorVal = 'orange';
            }

            if (isHex) {
                styleAttr = `style="background-color: ${colorVal};"`;
            } else {
                bgClass = `bg-${colorVal}-500`;
            }

            let sampleHtml = item.isSampleRoom
                ? `<div class="absolute top-1 left-1 bg-yellow-300 text-yellow-950 text-[8px] font-black px-1 rounded shadow-2xs z-20" title="ห้องตัวอย่าง">★</div>`
                : '';

            const isLinked = _roomsIsLinked(item);
            const partners = isLinked ? item.linkMembers.filter(m => m !== item.roomNo) : [];
            let linkHtml = '';
            if (isLinked) {
                const partnerLabel = partners.length === 1 ? partners[0] : `+${partners.length}`;
                const leftPos = item.isSampleRoom ? 'left-5' : 'left-1';
                linkHtml = `<div class="absolute top-1 ${leftPos} bg-black/25 backdrop-blur-2xs text-white text-[8px] font-bold px-1 rounded flex items-center gap-0.5 z-20 max-w-[55%] truncate" title="พ่วงกับ: ${escapeHtml(partners.join(', '))}"><i class="fa-solid fa-link text-[7px] shrink-0" aria-hidden="true"></i><span class="truncate">${escapeHtml(partnerLabel)}</span></div>`;
            }

            let furHtml = '';
            if (typeof parseRoomInfo === 'function' && STATE.roomFurniture) {
                const canonicalRoomNo = _roomsGetCanonicalNo(item.roomNo);
                const bldgInfo = parseRoomInfo(canonicalRoomNo);
                const buildingFurniture = STATE.roomFurniture[bldgInfo.building] || {};
                const roomFur = buildingFurniture[canonicalRoomNo] || {};
                let totalFur = 0;
                for (const qty of Object.values(roomFur)) {
                    if (qty > 0) totalFur += qty;
                }
                if (totalFur > 0) {
                    furHtml = `
                    <div class="absolute top-1 right-1 bg-black/25 backdrop-blur-2xs text-white text-[9px] font-bold px-1 rounded flex items-center z-20">
                        <i class="fa-solid fa-couch mr-0.5 text-[7px]"></i>${totalFur}
                    </div>`;
                }
            }

            const mobileTitle = isLinked
                ? `ห้อง ${item.roomNo} (พ่วงกับ: ${partners.join(', ')})`
                : `ห้อง ${item.roomNo}`;

            return `
                <div class="${bgClass} relative overflow-hidden rounded-xl shadow-xs cursor-pointer active:scale-95 transition flex flex-col items-center justify-center text-white h-14 px-1 select-none" ${styleAttr} onclick="openModal('${item.rowIndex}')" title="${escapeHtml(mobileTitle)}">
                    ${sampleHtml}
                    ${linkHtml}
                    ${furHtml}
                    <span class="font-black text-sm leading-tight tracking-tight z-10 mt-1">${item.roomNo}</span>
                    <span class="text-[10px] font-bold opacity-90 leading-none mt-0.5 z-10">${statusText}</span>
                </div>
            `;
        }

        function generateCompactCardHtml(item, heightClass = 'h-8', fontSizeClass = 'text-[12px]', linkConn = null) {
            if (item.isDummy) return ``;

            let statusConfig = getStatusConfig(item.status);
            let isHex = statusConfig.colorType === 'hex';
            let colorVal = statusConfig.color;
            
            let bgClass = '';
            let styleAttr = '';
            let statusText = item.status || "ว่าง";
            
            // Handle Expired Booking (special override)
            if ((item.status === 'ห้องจอง' || item.status === 'จอง') && isBookingExpired(item)) {
                isHex = false;
                colorVal = 'orange';
                statusText = "หลุดจอง";
            }
            
            if (isHex) {
                styleAttr = `style="background-color: ${colorVal};"`;
            } else {
                bgClass = `bg-${colorVal}-500`;
            }

            // Fallback shortening for default labels
            if (statusText === 'ห้องออกคืนประกัน') statusText = 'คืน';
            if (statusText === 'ห้องตัดหนี') statusText = 'ตัดหนี';
            if (statusText === 'ห้องว่าง') statusText = 'ว่าง';
            if (statusText === 'ไม่ว่าง') statusText = 'ไม่ว่าง';
            if (statusText === 'ปรับปรุง' || statusText === 'รอซ่อม') statusText = 'ซ่อม';

            let sampleHtml = item.isSampleRoom ? `<div class="absolute top-0 right-0 w-3 h-3 bg-gradient-to-tr from-yellow-300 to-yellow-500 shadow-sm rounded-bl-full z-20" title="ห้องตัวอย่าง"></div>` : '';

            // Linked room visual merge & badge
            const isLinked = _roomsIsLinked(item);
            const partners = isLinked ? item.linkMembers.filter(m => m !== item.roomNo) : [];
            const connTop = !!(linkConn && linkConn.top);
            const connBottom = !!(linkConn && linkConn.bottom);
            const connLeft = !!(linkConn && linkConn.left);
            const connRight = !!(linkConn && linkConn.right);
            const hasConn = connTop || connBottom || connLeft || connRight;

            let roundedClass = 'rounded';
            if (hasConn) {
                const corners = [];
                if (!connTop && !connLeft) corners.push('rounded-tl');
                if (!connTop && !connRight) corners.push('rounded-tr');
                if (!connBottom && !connLeft) corners.push('rounded-bl');
                if (!connBottom && !connRight) corners.push('rounded-br');
                roundedClass = corners.length > 0 ? corners.join(' ') : 'rounded-none';
            }

            let bridgeHtml = '';
            if (connBottom) {
                const rightExt = connRight ? '-right-1' : 'right-0';
                bridgeHtml += `<span class="pointer-events-none absolute left-0 ${rightExt} -bottom-1 h-1.5 ${bgClass} z-10" ${styleAttr} aria-hidden="true"></span>`;
            }
            if (connRight) {
                bridgeHtml += `<span class="pointer-events-none absolute top-0 bottom-0 -right-1 w-1.5 ${bgClass} z-10" ${styleAttr} aria-hidden="true"></span>`;
            }

            let linkHtml = '';
            if (isLinked) {
                if (hasConn) {
                    linkHtml = `<span class="absolute top-0.5 left-0.5 text-white/90 text-[8px] leading-none z-20 pointer-events-none" aria-hidden="true"><i class="fa-solid fa-link"></i></span>`;
                } else {
                    linkHtml = `<span class="absolute top-0.5 left-0.5 bg-black/25 text-white text-[7px] font-bold px-1 py-[1px] rounded flex items-center z-20 pointer-events-none" aria-hidden="true"><i class="fa-solid fa-link"></i></span>`;
                }
            }

            // Calculate Furniture Count (using canonical primary room for linked groups)
            let furHtml = '';
            if (typeof parseRoomInfo === 'function' && STATE.roomFurniture) {
                const canonicalRoomNo = _roomsGetCanonicalNo(item.roomNo);
                const bldgInfo = parseRoomInfo(canonicalRoomNo);
                const buildingFurniture = STATE.roomFurniture[bldgInfo.building] || {};
                const roomFur = buildingFurniture[canonicalRoomNo] || {};
                let totalFur = 0;
                for (const qty of Object.values(roomFur)) {
                    if (qty > 0) totalFur += qty;
                }
                if (totalFur > 0) {
                    // Show a small couch icon and the number in the bottom right corner
                    furHtml = `
                    <div class="absolute bottom-0 right-0 bg-white/95 text-amber-600 text-[8px] font-bold px-1 rounded-tl shadow-sm flex items-center z-20" title="มีเฟอร์นิเจอร์ ${totalFur} ชิ้น">
                        <i class="fa-solid fa-couch mr-[2px] text-[7px] opacity-80"></i>${totalFur}
                    </div>`;
                }
            }

            const overflowClass = hasConn ? 'overflow-visible z-10 hover:z-20' : 'overflow-hidden';
            const cardTitle = isLinked
                ? `ห้อง ${item.roomNo} (พ่วงกับ: ${partners.join(', ')}) — ${item.status || 'ห้องว่าง'}`
                : `ห้อง ${item.roomNo} (${item.status || 'ห้องว่าง'})`;

            // Ultra Compact Card
            return `
                <div class="${bgClass} relative ${overflowClass} ${roundedClass} shadow-sm cursor-pointer hover:brightness-110 transition flex flex-col items-center justify-center text-white ${heightClass}" ${styleAttr} onclick="openModal('${item.rowIndex}')" title="${escapeHtml(cardTitle)}">
                    ${bridgeHtml}
                    ${sampleHtml}
                    ${linkHtml}
                    ${furHtml}
                    <span class="font-extrabold ${fontSizeClass} leading-none text-center px-0.5 tracking-tight z-20">${item.roomNo}</span>
                </div>
            `;
        }

        function toggleSampleRoomStatus(isChecked) {
            const statusNode = document.getElementById('inp_status');
            if (isChecked) {
                statusNode.value = 'ห้องว่าง';
                statusNode.disabled = true;
            } else {
                statusNode.disabled = false;
            }
            if (typeof window.toggleRoomPriceField === 'function') window.toggleRoomPriceField();
        }

        // --- Modal & Save ---
        window.toggleRoomPriceField = function() {
            const status = document.getElementById('inp_status') ? document.getElementById('inp_status').value : '';
            const container = document.getElementById('roomPriceContainer');
            if (!container) return;
            if (status === 'ไม่ว่าง') {
                container.classList.remove('hidden');
            } else {
                container.classList.add('hidden');
            }
        };

        window.toggleBookingDuration = function() {
            const status = document.getElementById('inp_status').value;
            const container = document.getElementById('bookingDurationContainer');
            const noExpiry = document.getElementById('inp_noBookingExpiry');
            const durationSelect = document.getElementById('inp_bookingDuration');
            if (container) {
                if (status === 'ห้องจอง' || status === 'จอง') {
                    container.classList.remove('hidden');
                    if (noExpiry && durationSelect) {
                        durationSelect.disabled = noExpiry.checked;
                    }
                } else {
                    container.classList.add('hidden');
                }
            }
        };

        function openModal(rowIndex = null) {
            document.getElementById('inp_roomNo').value = '';
            document.getElementById('inp_moveInDate').value = '';
            document.getElementById('inp_remark').value = '';
            document.getElementById('inp_isSampleRoom').checked = false;
            document.getElementById('inp_status').disabled = false;

            const typeSelect = document.getElementById('inp_roomType');
            // Populate Dynamic Types from Project Settings (deduplicated by trimmed name)
            const uniqueTypeNames = [];
            const seenTypeNames = new Set();
            (STATE.projectRoomTypes || []).forEach(rt => {
                const n = String(rt && rt.name || '').trim();
                if (n && !seenTypeNames.has(n)) {
                    seenTypeNames.add(n);
                    uniqueTypeNames.push(n);
                }
            });
            typeSelect.innerHTML = uniqueTypeNames.map(n => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
            // Fallback if empty
            if (uniqueTypeNames.length === 0) {
                typeSelect.innerHTML = `<option value="Standard">Standard</option>`;
            }

            const statusSelect = document.getElementById('inp_status');
            if (STATE.projectRoomStatuses && STATE.projectRoomStatuses.length > 0) {
                statusSelect.innerHTML = STATE.projectRoomStatuses.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
            } else {
                // Fallback to defaults if no custom statuses defined
                statusSelect.innerHTML = `
                    <option value="ห้องว่าง">ห้องว่าง</option>
                    <option value="ห้องจอง">ห้องจอง</option>
                    <option value="ไม่ว่าง">ไม่ว่าง</option>
                    <option value="ปรับปรุง">ปรับปรุง</option>
                    <option value="ห้องออกคืนประกัน">ห้องออกคืนประกัน</option>
                    <option value="ห้องตัดหนี">ห้องตัดหนี</option>
                `;
            }

            const modal = document.getElementById('roomModal');
            let currentModalItem = null;
            if (rowIndex) {
                const item = STATE.data.find(r => r.rowIndex === rowIndex);
                currentModalItem = item || null;
                const linked = _roomsIsLinked(item);
                document.getElementById('modalTitle').innerText = linked
                    ? `ห้อง ${_roomsGetDisplayLabel(item)}`
                    : `ห้อง ${item.roomNo} `;
                document.getElementById('editRowIndex').value = rowIndex;
                document.getElementById('inp_roomNo').value = item.roomNo;

                let rType = item.roomType ? item.roomType.trim() : 'Standard';

                // Add option if not exists (legacy data)
                let exists = Array.from(typeSelect.options).some(o => o.value == rType);
                if (!exists) {
                    let opt = document.createElement('option');
                    opt.value = rType; opt.innerHTML = rType;
                    typeSelect.appendChild(opt);
                }
                typeSelect.value = rType;

                let st = item.status;
                if (!st || st === '') st = 'ห้องว่าง';

                // Add option if not exists
                let statusExists = Array.from(statusSelect.options).some(o => o.value == st);
                if (!statusExists) {
                    let opt = document.createElement('option');
                    opt.value = st; opt.innerHTML = st;
                    statusSelect.appendChild(opt);
                }

                document.getElementById('inp_status').value = st;
                document.getElementById('inp_moveInDate').value = item.moveInDate || '';
                document.getElementById('inp_remark').value = item.remark || '';
                if(document.getElementById('inp_bookingDuration')) {
                    document.getElementById('inp_bookingDuration').value = item.bookingDuration || '30';
                }
                if(document.getElementById('inp_noBookingExpiry')) {
                    document.getElementById('inp_noBookingExpiry').checked = !!item.noBookingExpiry;
                }

                const isSample = !!item.isSampleRoom;
                document.getElementById('inp_isSampleRoom').checked = isSample;

                if (isSample) {
                    document.getElementById('inp_status').value = 'ห้องว่าง';
                    document.getElementById('inp_status').disabled = true;
                } else {
                    document.getElementById('inp_status').disabled = false;
                }

                document.getElementById('inp_roomNo').disabled = true;
                // document.getElementById('inp_roomType').disabled = true; // Unlock Room Type Editing
                
                // Populate Furniture Section
                if (typeof renderRoomModalFurniture === 'function') {
                    renderRoomModalFurniture(item.roomNo);
                }

                // Populate roomPrice (Format 1: Keep and pre-fill previous price)
                const priceInp = document.getElementById('inp_roomPrice');
                if (priceInp) {
                    priceInp.value = (item.roomPrice !== undefined && item.roomPrice !== null && item.roomPrice !== '') ? item.roomPrice : '';
                }
                const tenantInp = document.getElementById('inp_tenantType');
                if (tenantInp) {
                    tenantInp.value = item.tenantType || '';
                }
            } else {
                document.getElementById('modalTitle').innerText = "เพิ่มห้องใหม่";
                document.getElementById('editRowIndex').value = "";
                document.getElementById('inp_status').value = "ห้องว่าง";
                if(document.getElementById('inp_bookingDuration')) {
                    document.getElementById('inp_bookingDuration').value = '30';
                }
                if(document.getElementById('inp_noBookingExpiry')) {
                    document.getElementById('inp_noBookingExpiry').checked = false;
                }
                const priceInp = document.getElementById('inp_roomPrice');
                if (priceInp) priceInp.value = '';
                const tenantInp = document.getElementById('inp_tenantType');
                if (tenantInp) tenantInp.value = '';
                
                // Furniture
                const furList = document.getElementById('roomModalFurnitureList');
                if (furList) furList.innerHTML = '<p class="text-xs text-gray-500 text-center py-2">โปรดบันทึกห้องก่อนเพื่อจัดการเฟอร์นิเจอร์</p>';

                if (typeSelect.options.length > 0) typeSelect.selectedIndex = 0;
                document.getElementById('inp_roomNo').disabled = false;
                // document.getElementById('inp_roomType').disabled = false;
            }

            const batchBanner = document.getElementById('roomModalBatchBanner');
            if (batchBanner) {
                if (!rowIndex && STATE.user && STATE.user.role === 'Admin') {
                    batchBanner.classList.remove('hidden');
                } else {
                    batchBanner.classList.add('hidden');
                }
            }

            const linkBanner = document.getElementById('roomLinkBanner');
            const isLinkedItem = !!(currentModalItem && _roomsIsLinked(currentModalItem));
            if (linkBanner) {
                if (isLinkedItem) {
                    linkBanner.classList.remove('hidden');
                    const titleEl = document.getElementById('roomLinkBannerTitle');
                    if (titleEl) {
                        titleEl.textContent = `ห้องพ่วง ${currentModalItem.linkMembers.length} ห้อง: ${_roomsGetDisplayLabel(currentModalItem)} (นับเป็น 1 ห้อง / 1 ราคา)`;
                    }
                } else {
                    linkBanner.classList.add('hidden');
                }
            }

            const adminLinkSection = document.getElementById('adminLinkRoomSection');
            if (adminLinkSection) {
                if (rowIndex && currentModalItem && STATE.user && STATE.user.role === 'Admin') {
                    adminLinkSection.classList.remove('hidden');
                    renderAdminLinkRoomSection(currentModalItem);
                } else {
                    adminLinkSection.classList.add('hidden');
                }
            }

            const delBtn = document.getElementById('btn_delete_room_modal');
            if (delBtn) {
                if (rowIndex && STATE.user && STATE.user.role === 'Admin') {
                    delBtn.classList.remove('hidden');
                    if (isLinkedItem) {
                        delBtn.disabled = true;
                        delBtn.classList.add('opacity-50', 'cursor-not-allowed');
                        delBtn.title = 'ห้องนี้ถูกพ่วงอยู่ กรุณายกเลิกการพ่วงก่อนลบ';
                    } else {
                        delBtn.disabled = false;
                        delBtn.classList.remove('opacity-50', 'cursor-not-allowed');
                        delBtn.title = 'ย้ายห้องนี้ไปถังขยะ';
                    }
                } else {
                    delBtn.classList.add('hidden');
                }
            }

            window.toggleBookingDuration();
            window.toggleRoomPriceField();
            document.getElementById('roomModal').classList.remove('hidden');
        }

        function closeModal() { document.getElementById('roomModal').classList.add('hidden'); }

        function deleteCurrentRoomFromModal() {
            const roomNo = document.getElementById('inp_roomNo').value.trim();
            if (!roomNo) return;
            if (!STATE.user || STATE.user.role !== 'Admin') {
                showToast('Access Denied', 'สำหรับ Admin เท่านั้น', 'error');
                return;
            }

            const item = STATE.data.find(r => r.roomNo === roomNo);
            if (item && _roomsIsLinked(item)) {
                showToast('ไม่สามารถลบได้', 'ห้องนี้ถูกพ่วงอยู่ กรุณายกเลิกการพ่วงก่อนลบ', 'error');
                return;
            }
            const bldgInfo = parseRoomInfo(roomNo);
            const statusText = item ? (item.status || 'ห้องว่าง') : '';

            showConfirmModal(
                'ย้ายห้องไปถังขยะ',
                `คุณต้องการย้ายห้อง <b>${roomNo}</b> (ตึก ${bldgInfo.building}, สถานะ: ${statusText}) ไปยังถังขยะหรือไม่?<br><br><span class="text-xs text-gray-500">• ห้องจะหายไปจากตึกทันที<br>• สามารถตรวจสอบประวัติและกู้คืนได้ภายใน <b>30 วัน</b> ที่หน้าตั้งค่าระบบ</span>`,
                async () => {
                    showLoading(true);
                    try {
                        const res = await callApi('softDeleteRoom', {
                            project: STATE.currentProject,
                            roomNo: roomNo,
                            user: STATE.user
                        });
                        showLoading(false);
                        closeModal();
                        if (res.success) {
                            showToast('สำเร็จ', res.message, 'success');
                            await fetchProjectData(STATE.currentProject, true, true);
                        } else {
                            showToast('ผิดพลาด', res.message, 'error');
                        }
                    } catch (err) {
                        showLoading(false);
                        showToast('Error', err.message, 'error');
                    }
                },
                'fa-trash-can',
                'bg-red-500'
            );
        }

        function saveRoomData() {
            const roomNo = document.getElementById('inp_roomNo').value.trim();
            if (!roomNo) { showToast('Warning', 'กรุณาระบุเลขห้อง', 'error'); return; }

            const rowIndex = document.getElementById('editRowIndex').value;
            const isSampleRoom = document.getElementById('inp_isSampleRoom').checked;
            let status = document.getElementById('inp_status').value;
            if (!status || isSampleRoom) status = 'ห้องว่าง';

            let bookingDuration = '';
            let noBookingExpiry = false;
            if (document.getElementById('inp_bookingDuration') && (status === 'ห้องจอง' || status === 'จอง')) {
                bookingDuration = document.getElementById('inp_bookingDuration').value;
                if (document.getElementById('inp_noBookingExpiry')) {
                    noBookingExpiry = document.getElementById('inp_noBookingExpiry').checked;
                }
            }

            // Handle roomPrice (Format 1: Keep previous price if changing to other status, update if 'ไม่ว่าง')
            const existingItem = rowIndex ? STATE.data.find(r => r.rowIndex == rowIndex) : null;
            const rawRoomPrice = document.getElementById('inp_roomPrice') ? document.getElementById('inp_roomPrice').value.trim() : '';
            let roomPrice = 0;
            if (status === 'ไม่ว่าง') {
                roomPrice = (rawRoomPrice !== '' && !isNaN(rawRoomPrice)) ? parseFloat(rawRoomPrice) : ((existingItem && existingItem.roomPrice) || 0);
            } else {
                roomPrice = (existingItem && existingItem.roomPrice !== undefined) ? existingItem.roomPrice : ((rawRoomPrice !== '' && !isNaN(rawRoomPrice)) ? parseFloat(rawRoomPrice) : 0);
            }

            const rawTenantType = document.getElementById('inp_tenantType') ? document.getElementById('inp_tenantType').value.trim() : '';
            const tenantType = status === 'ไม่ว่าง' ? rawTenantType : '';

            const formPayload = {
                roomNo: roomNo,
                roomType: document.getElementById('inp_roomType').value.trim(),
                status: status,
                moveInDate: document.getElementById('inp_moveInDate').value,
                remark: document.getElementById('inp_remark').value.trim(),
                isSampleRoom: isSampleRoom,
                bookingDuration: bookingDuration,
                noBookingExpiry: noBookingExpiry,
                roomPrice: roomPrice,
                tenantType: tenantType
            };

            const serverPayload = {
                project: STATE.currentProject,
                rowIndex: rowIndex,
                user: STATE.user.name,
                data: formPayload
            };

            // Optimistic Update
            if (rowIndex) {
                const idx = STATE.data.findIndex(r => r.rowIndex == rowIndex);
                if (idx !== -1) {
                    const targetRoom = STATE.data[idx];
                    if (_roomsIsLinked(targetRoom)) {
                        const sharedFields = {
                            roomType: formPayload.roomType,
                            status: formPayload.status,
                            moveInDate: formPayload.moveInDate,
                            remark: formPayload.remark,
                            isSampleRoom: formPayload.isSampleRoom,
                            bookingDuration: formPayload.bookingDuration,
                            noBookingExpiry: formPayload.noBookingExpiry,
                            roomPrice: formPayload.roomPrice,
                            tenantType: formPayload.tenantType
                        };
                        const memberSet = new Set(targetRoom.linkMembers);
                        STATE.data.forEach((r, i) => {
                            if (memberSet.has(r.roomNo)) {
                                STATE.data[i] = { ...r, ...sharedFields };
                            }
                        });
                    } else {
                        STATE.data[idx] = { ...STATE.data[idx], ...formPayload };
                    }
                    if (STATE.currentView === 'dashboard') renderDashboard();
                    else if (STATE.currentView === 'visual_map') renderVisualMap();
                    else if (STATE.currentView === 'room_list') renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
                    else if (STATE.currentView === 'available_view') {
                        // Check if we need to remove it from view (if status changed to not vacant)
                        const currentType = document.getElementById('current_view_type') ? document.getElementById('current_view_type').value : null;
                        if (currentType) renderAvailableRoomsByType(currentType);
                    }
                    else if (STATE.currentView === 'status_view' && typeof renderRoomListByStatus === 'function') {
                        renderRoomListByStatus(STATE.currentStatusKey || document.getElementById('current_status_view_title')?.dataset?.status || 'reserved');
                    }
                }
            }
            closeModal();

            callApi('saveRoomData', serverPayload, { silent: true }).then(() => {
                showToast('Success', 'บันทึกเรียบร้อย', 'success');
                if (!rowIndex) fetchProjectData(STATE.currentProject, true, true);
            });
        }

        // --- Add Room Feature ---
        function renderAddRoom() {
            STATE.currentView = 'add_room';
            // Unique Buildings
            const buildings = Array.from(new Set(STATE.data.map(r => parseRoomInfo(r.roomNo).building))).sort();

            let html = `
                <div class="max-w-2xl mx-auto p-6 fade-in-up">
                    <button onclick="renderSettings()" class="mb-4 text-gray-500 hover:text-blue-600 flex items-center"><i class="fa-solid fa-arrow-left mr-2"></i> กลับไปตั้งค่า</button>
                    ${STATE.user && STATE.user.role === 'Admin' ? `
                    <div class="bg-indigo-50 border border-indigo-200 rounded-xl p-3.5 mb-4 flex items-center justify-between gap-3 text-xs text-indigo-900 shadow-2xs">
                        <div class="flex items-center gap-2.5">
                            <div class="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0" style="background-color: #4f46e5; color: #ffffff;">
                                <i class="fa-solid fa-city text-sm" style="color: #ffffff;"></i>
                            </div>
                            <div>
                                <p class="font-bold text-indigo-950 text-sm">ต้องการสร้างทั้งตึก หรือสร้างห้องพักเป็นชุด?</p>
                                <p class="text-indigo-600">กำหนดจำนวนชั้นและจำนวนห้องในแต่ละชั้นได้ยืดหยุ่นในคราวเดียว</p>
                            </div>
                        </div>
                        <button type="button" onclick="renderSettingsBatchBuilding()" class="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-xs transition shrink-0 flex items-center gap-1.5" style="background-color: #4f46e5; color: #ffffff;">
                            <span>สร้างตึกใหม่</span>
                            <i class="fa-solid fa-arrow-right text-xs" style="color: #ffffff;"></i>
                        </button>
                    </div>
                    ` : ''}
                    <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                        <div class="bg-purple-600 px-6 py-4 border-b border-purple-700">
                             <h2 class="text-xl font-bold text-white flex items-center"><i class="fa-solid fa-plus-circle mr-2"></i> เพิ่มห้องพักใหม่</h2>
                        </div>
                        <div class="p-6 space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">เลขห้อง (Room No)</label>
                                <input type="text" id="add_roomNo" class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-purple-500 focus:border-purple-500" placeholder="เช่น A101, B205">
                                <p class="text-xs text-gray-500 mt-1">ระบบจะแยกตึกและชั้นจากเลขห้องโดยอัตโนมัติ</p>
                            </div>

                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">ประเภทห้อง</label>
                                     <select id="add_roomType" class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-purple-500 focus:border-purple-500">
                                        ${STATE.projectRoomTypes.map(t => `<option value="${t.name}">${t.name}</option>`).join('')}
                                    </select>
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">สถานะเริ่มต้น</label>
                                    <select id="add_status" class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-purple-500 focus:border-purple-500">
                                        <option value="ห้องว่าง">ห้องว่าง</option>
                                        <option value="ปรับปรุง">ปรับปรุง</option>
                                        <option value="ไม่ว่าง">ไม่ว่าง</option>
                                    </select>
                                </div>
                            </div>

                            <div class="bg-blue-50 p-4 rounded-lg flex items-start">
                                <i class="fa-solid fa-info-circle text-blue-500 mt-1 mr-3"></i>
                                <div class="text-sm text-blue-700">
                                    <p class="font-bold">คำแนะนำ:</p>
                                    <ul class="list-disc pl-4 mt-1 space-y-1">
                                        <li>กรุณาตรวจสอบเลขห้องให้ถูกต้อง ห้ามซ้ำกับที่มีอยู่</li>
                                        <li>ข้อมูลอื่นๆ สามารถแก้ไขได้ภายหลังในหน้ารายการห้อง</li>
                                    </ul>
                                </div>
                            </div>
                            
                            <div class="pt-4 flex justify-end space-x-3 border-t border-gray-100 mt-4">
                                <button onclick="renderSettings()" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition">ยกเลิก</button>
                                <button onclick="handleAddRoomSubmit()" class="px-6 py-2 bg-purple-600 text-white font-bold rounded-lg shadow hover:bg-purple-700 transition transform hover:-translate-y-0.5">บันทึกห้องใหม่</button>
                            </div>
                        </div>
                    </div>
                </div>`;
            document.getElementById('mainContent').innerHTML = html;
        }

        function handleAddRoomSubmit() {
            const roomNo = document.getElementById('add_roomNo').value.trim();
            const roomType = document.getElementById('add_roomType').value;
            const status = document.getElementById('add_status').value;

            if (!roomNo) { showToast('Error', 'กรุณาระบุเลขห้อง', 'error'); return; }

            showLoading(true);
            callApi('addRoom', {
                project: STATE.currentProject,
                roomNo, roomType, status
            }).then(res => {
                showLoading(false);
                if (res.success) {
                    showToast('Success', 'เพิ่มห้องสำเร็จ', 'success');
                    fetchProjectData(STATE.currentProject, true); // Reload data
                    renderSettings();
                } else {
                    showToast('Error', res.message, 'error');
                }
            });
        }

        function openRoomTypeModal(roomType, project) {
            let category = '', name = '', price = '', detail = '';
            let isEdit = false;
            let originalName = '';

            if (roomType) {
                isEdit = true;
                category = roomType.category || roomType.name;
                name = roomType.name;
                price = roomType.price;
                detail = roomType.detail;
                originalName = roomType.name;
            }

            const modalHtml = `
                <div id="roomTypeModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
                    <div class="bg-white rounded-2xl shadow-2xl w-[500px] max-w-[90vw] overflow-hidden transform transition-all animate-slide-up">
                        <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 class="text-xl font-bold text-gray-800 flex items-center">
                                <div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mr-3">
                                    <i class="fa-solid ${isEdit ? 'fa-pen-to-square' : 'fa-plus'}"></i>
                                </div>
                                ${isEdit ? 'แก้ไขประเภทห้องพัก' : 'เพิ่มประเภทห้องใหม่'}
                            </h3>
                            <button onclick="closeRoomTypeModal()" class="text-gray-500 hover:text-gray-600 hover:bg-gray-100 w-8 h-8 rounded-full flex items-center justify-center transition-colors">
                                <i class="fa-solid fa-xmark text-lg"></i>
                            </button>
                        </div>
                        
                        <div class="p-6">
                            <input type="hidden" id="rtProject" value="${project}">
                            <input type="hidden" id="rtOriginalName" value="${originalName}">
                            <input type="hidden" id="rtIsEdit" value="${isEdit}">
                            
                            <div class="space-y-4">
                                <div>
                                    <label class="block text-sm font-bold text-gray-700 mb-1.5">ชื่อประเภทห้องพัก <span class="text-red-500">*</span></label>
                                    <input type="text" id="rtName" value="${name}" class="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-medium text-gray-800" placeholder="เช่น VIP, Standard">
                                </div>
                                
                                <div class="grid grid-cols-2 gap-4">
                                    <div>
                                        <label class="block text-sm font-bold text-gray-700 mb-1.5 flex items-center">หมวดหมู่ <i class="fa-solid fa-circle-info text-indigo-400 ml-1.5" title="ใช้จัดกลุ่มประเภทที่ชื่อคล้ายกันแต่ราคาต่างกัน เพื่อรวมเป็นกลุ่มเดียวใน Dashboard"></i></label>
                                        <input type="text" id="rtCategory" value="${category}" class="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-gray-700" placeholder="(เว้นว่างไว้จะใช้ชื่อประเภท)">
                                    </div>
                                    <div>
                                        <label class="block text-sm font-bold text-gray-700 mb-1.5">ราคาเริ่มต้น <span class="text-red-500">*</span></label>
                                        <div class="relative">
                                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">฿</span>
                                            <input type="number" id="rtPrice" value="${price}" class="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-bold text-gray-800" placeholder="0">
                                        </div>
                                    </div>
                                </div>
                                
                                <div>
                                    <label class="block text-sm font-bold text-gray-700 mb-1.5">รายละเอียด / ขนาด</label>
                                    <textarea id="rtDetail" rows="3" class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-gray-700 resize-none" placeholder="รายละเอียดเพิ่มเติมของห้องพัก...">${detail}</textarea>
                                </div>
                            </div>
                        </div>
                        
                        <div class="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                            <button onclick="closeRoomTypeModal()" class="px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-200 rounded-xl transition-colors">ยกเลิก</button>
                            <button onclick="saveRoomTypeSettings()" class="px-6 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-[0_4px_12px_rgba(16,185,129,0.2)] hover:shadow-[0_6px_16px_rgba(16,185,129,0.3)] transition-all flex items-center active:scale-[0.98]">
                                <i class="fa-solid fa-save mr-2"></i> บันทึก
                            </button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            document.getElementById('rtName').focus();
        }

        function closeRoomTypeModal() {
            const modal = document.getElementById('roomTypeModal');
            if (modal) modal.remove();
        }

        function saveRoomTypeSettings() {
            const project = document.getElementById('rtProject').value;
            const originalName = document.getElementById('rtOriginalName').value;
            const isEdit = document.getElementById('rtIsEdit').value === 'true';
            
            const name = document.getElementById('rtName').value.trim();
            const category = document.getElementById('rtCategory').value.trim();
            const price = document.getElementById('rtPrice').value.trim();
            const detail = document.getElementById('rtDetail').value.trim();

            if (!name || !price) {
                showToast('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อประเภทและราคา', 'error');
                return;
            }

            // Check duplicate name
            if ((!isEdit || name !== originalName) && STATE.allSettings.some(s => s.project === project && s.name === name)) {
                showToast('ข้อมูลซ้ำ', 'ชื่อประเภทห้องนี้มีอยู่แล้วในโครงการ', 'error');
                return;
            }

            const newRoomType = { 
                project, 
                name, 
                price, 
                detail, 
                color: 'gray', 
                category: category || name 
            };

            let updatedSettings = [...STATE.allSettings];

            if (isEdit) {
                const index = updatedSettings.findIndex(s => s.project === project && s.name === originalName);
                if (index !== -1) updatedSettings[index] = newRoomType;
            } else {
                updatedSettings.push(newRoomType);
            }

            callApi('saveSettings', { roomTypes: updatedSettings }).then(res => {
                if (res && res.success) {
                    STATE.allSettings = res.roomTypes || updatedSettings;
                    if (STATE.currentProject === project) {
                        STATE.projectRoomTypes = STATE.allSettings.filter(s => s.project === project);
                    }
                    closeRoomTypeModal();
                    renderSettingsRoomTypes(project, true);
                    showToast('สำเร็จ', isEdit ? 'อัปเดตข้อมูลประเภทห้องพักเรียบร้อย' : 'เพิ่มประเภทห้องใหม่เรียบร้อย', 'success');
                } else {
                    showToast('ผิดพลาด', (res && res.message) || 'ไม่สามารถบันทึกประเภทห้องพักได้', 'error');
                }
            }).catch(err => {
                showToast('ผิดพลาด', err.message || 'ไม่สามารถบันทึกประเภทห้องพักได้', 'error');
            });
        }

        function deleteRoomType(name, project) {
            const modalHtml = `
                <div id="deleteConfirmModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
                    <div class="bg-white rounded-2xl shadow-2xl w-[400px] max-w-[90vw] overflow-hidden transform transition-all animate-slide-up">
                        <div class="p-6 text-center">
                            <div class="w-16 h-16 rounded-full bg-red-100 text-red-500 flex items-center justify-center mx-auto mb-4">
                                <i class="fa-solid fa-triangle-exclamation text-3xl"></i>
                            </div>
                            <h3 class="text-xl font-bold text-gray-800 mb-2">ยืนยันการลบ?</h3>
                            <p class="text-gray-500 mb-6">คุณต้องการลบประเภทห้อง <span class="font-bold text-gray-800">"${name}"</span> ใช่หรือไม่?</p>
                            
                            <div class="flex justify-center gap-3">
                                <button onclick="document.getElementById('deleteConfirmModal').remove()" class="px-5 py-2.5 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors w-full">ยกเลิก</button>
                                <button onclick="executeDeleteRoomType('${name.replace(/'/g, "\\'")}', '${project.replace(/'/g, "\\'")}')" class="px-5 py-2.5 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl shadow-sm transition-colors w-full">ใช่, ลบเลย</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }

        function executeDeleteRoomType(name, project) {
            const modal = document.getElementById('deleteConfirmModal');
            if (modal) modal.remove();

            const targetProj = String(project || '').trim();
            const targetName = String(name || '').trim();
            const updatedSettings = (STATE.allSettings || []).filter(
                s => !(String(s.project || '').trim() === targetProj && String(s.name || '').trim() === targetName)
            );
            
            callApi('saveSettings', { roomTypes: updatedSettings }).then(res => {
                if (res && res.success) {
                    STATE.allSettings = res.roomTypes || updatedSettings;
                    if (STATE.currentProject === targetProj) {
                        STATE.projectRoomTypes = STATE.allSettings.filter(s => s.project === targetProj);
                    }
                    renderSettingsRoomTypes(targetProj, true);
                    showToast('ลบสำเร็จ', 'ลบประเภทห้องพักและล้างรายการซ้ำเรียบร้อย', 'success');
                } else {
                    showToast('ลบไม่สำเร็จ', (res && res.message) || 'ไม่สามารถลบประเภทห้องพักได้', 'error');
                }
            }).catch(err => {
                showToast('ลบไม่สำเร็จ', err.message || 'ไม่สามารถลบประเภทห้องพักได้', 'error');
            });
        }

        // ==========================================
        // Room Modal Furniture Integration
        // ==========================================
        function renderRoomModalFurniture(roomNo) {
            const container = document.getElementById('roomModalFurnitureList');
            if (!container) return;

            const canonicalRoomNo = _roomsGetCanonicalNo(roomNo);
            const bldgInfo = parseRoomInfo(canonicalRoomNo);
            const building = bldgInfo.building;
            
            const buildingFurniture = (STATE.roomFurniture && STATE.roomFurniture[building]) || {};
            const roomFur = buildingFurniture[canonicalRoomNo] || {};

            if (Object.keys(roomFur).length === 0) {
                container.innerHTML = '<p class="text-xs text-gray-500 text-center py-2">ไม่มีเฟอร์นิเจอร์ในห้องนี้</p>';
                return;
            }

            let html = '<div class="grid grid-cols-2 gap-2">';
            for (const [furName, qty] of Object.entries(roomFur)) {
                if (qty <= 0) continue;
                
                // Try to find icon from global items
                const itemDef = STATE.furnitureItems.find(fi => fi.name === furName);
                const icon = itemDef ? itemDef.icon : 'fa-couch';
                
                html += `
                    <div class="flex items-center justify-between bg-white border border-gray-100 rounded p-2 shadow-sm text-xs">
                        <div class="flex items-center">
                            <i class="fa-solid ${icon} text-amber-500 mr-2 opacity-70"></i>
                            <span class="text-gray-700 font-medium truncate max-w-[80px]" title="${furName}">${furName}</span>
                        </div>
                        <span class="font-bold text-gray-800 bg-gray-100 px-1.5 rounded">${qty}</span>
                    </div>
                `;
            }
            html += '</div>';

            container.innerHTML = html;
        }

        // Listen for furniture updates to refresh the modal if it's open
        window.addEventListener('roomFurnitureUpdated', () => {
            const modal = document.getElementById('roomModal');
            if (modal && !modal.classList.contains('hidden')) {
                const roomNo = document.getElementById('inp_roomNo').value;
                if (roomNo && !document.getElementById('inp_roomNo').disabled === false) {
                    renderRoomModalFurniture(roomNo);
                }
            }
            
            // Also refresh the background grid if we are on the visual map or room list
            if (STATE.currentView === 'room_list' && typeof renderRoomList === 'function') {
                renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
            } else if (STATE.currentView === 'visual_map' && typeof renderVisualMap === 'function') {
                renderVisualMap();
            }
        });

        async function openRoomFurnitureHistoryModal(roomNo) {
            if (!roomNo) return;

            const canonicalRoomNo = _roomsGetCanonicalNo(roomNo);
            const roomObj = (STATE.data || []).find(r => r.roomNo === roomNo) || (STATE.data || []).find(r => r.roomNo === canonicalRoomNo);
            const displayRoomLabel = roomObj ? _roomsGetDisplayLabel(roomObj) : canonicalRoomNo;
            
            showLoading(true);
            try {
                const res = await callApi('getRoomFurnitureHistory', { project: STATE.currentProject, roomNo: canonicalRoomNo });
                if (!res.success) throw new Error(res.message);
                
                const history = res.data || [];
                
                let contentHtml = '';
                if (history.length === 0) {
                    contentHtml = `<div class="text-center py-10 text-gray-500"><i class="fa-solid fa-clock-rotate-left text-3xl mb-2 text-gray-300"></i><br>ไม่มีประวัติการเพิ่ม/คืนเฟอร์นิเจอร์</div>`;
                } else {
                    contentHtml = `<div class="space-y-3 p-4">`;
                    history.forEach(item => {
                        const dateStr = item.timestamp ? formatThaiShortDateTime(item.timestamp) : '-';
                        const isAdd = item.action === 'add';
                        const iconClass = isAdd ? 'fa-plus' : 'fa-arrow-right-from-bracket';
                        const colorClass = isAdd ? 'emerald' : 'red';
                        
                        const remarkHistoryCount = (item.remarkHistory && Array.isArray(item.remarkHistory)) ? item.remarkHistory.length : 0;
                        contentHtml += `
                            <div class="bg-white border border-${colorClass}-100 rounded-xl p-3 shadow-sm flex items-start space-x-3">
                                <div class="bg-${colorClass}-100 text-${colorClass}-600 w-10 h-10 rounded-full flex items-center justify-center shrink-0">
                                    <i class="fa-solid ${iconClass}"></i>
                                </div>
                                <div class="flex-1 min-w-0">
                                    <div class="flex justify-between items-start mb-1">
                                        <h4 class="font-bold text-gray-800 text-sm truncate">${escapeHtml(item.furnitureName)} <span class="text-xs text-gray-500 font-normal ml-1">x${item.quantity}</span></h4>
                                        <span class="text-[10px] text-gray-500 whitespace-nowrap ml-2">${dateStr}</span>
                                    </div>
                                    <div class="text-xs text-gray-600 flex items-center justify-between mb-1.5">
                                        <span><i class="fa-regular fa-user mr-1 text-gray-500"></i> ${escapeHtml(item.userName || '-')}</span>
                                        <button type="button" onclick="openEditFurnitureRemarkModal('${item.id}', '${escapeHtml(item.furnitureName)}', 'ห้อง ${escapeHtml(displayRoomLabel)}', '${escapeHtml(item.userName || '')}', '${escapeHtml(item.remark || '')}', 'room', '${escapeHtml(canonicalRoomNo)}')" class="text-[11px] text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded transition font-medium cursor-pointer">
                                            <i class="fa-solid fa-pen-to-square mr-1"></i>แก้ไขหมายเหตุ
                                        </button>
                                    </div>
                                    ${item.remark ? `
                                        <div class="text-xs text-gray-700 bg-gray-50 p-2 rounded-lg border border-gray-100 break-words font-medium">
                                            ${escapeHtml(item.remark)}
                                        </div>
                                    ` : '<div class="text-xs text-gray-500 italic">ไม่มีหมายเหตุ</div>'}
                                    ${remarkHistoryCount > 0 ? `
                                        <div class="mt-1.5 flex items-center gap-1.5">
                                            <button type="button" onclick="openRemarkHistoryDetailsModal('${item.id}')" class="inline-flex items-center text-[10px] text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-1.5 py-0.5 rounded transition font-medium cursor-pointer">
                                                <i class="fa-solid fa-clock-rotate-left mr-1"></i>ประวัติการแก้ไข (${remarkHistoryCount} ครั้ง)
                                            </button>
                                            ${item.lastEditedBy ? `<span class="text-[10px] text-gray-500">ล่าสุดโดย ${escapeHtml(item.lastEditedBy)}</span>` : ''}
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        `;
                    });
                    contentHtml += `</div>`;
                }
                
                const modalHtml = `
                    <div id="roomFurnitureHistoryModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onclick="if(event.target===this)this.remove()">
                        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col" onclick="event.stopPropagation()">
                            <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-indigo-50 rounded-t-2xl shrink-0">
                                <div>
                                    <h3 class="font-bold text-lg text-indigo-800"><i class="fa-solid fa-clock-rotate-left mr-2 text-indigo-600"></i>ประวัติเฟอร์นิเจอร์ ห้อง ${escapeHtml(displayRoomLabel)}</h3>
                                </div>
                                <button onclick="document.getElementById('roomFurnitureHistoryModal').remove()" class="text-gray-500 hover:text-gray-600 transition w-8 h-8 flex justify-center items-center rounded-full hover:bg-white/50"><i class="fa-solid fa-xmark text-xl"></i></button>
                            </div>
                            <div class="p-0 overflow-y-auto flex-1 bg-gray-50/50">
                                ${contentHtml}
                            </div>
                            <div class="p-4 border-t border-gray-100 shrink-0 bg-white rounded-b-2xl flex justify-end">
                                <button onclick="document.getElementById('roomFurnitureHistoryModal').remove()" class="px-5 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition">ปิดหน้าต่าง</button>
                            </div>
                        </div>
                    </div>
                `;
                
                cleanupModals();
                document.body.insertAdjacentHTML('beforeend', modalHtml);
            } catch (error) {
                showToast('เกิดข้อผิดพลาด', error.message, 'error');
            } finally {
                showLoading(false);
            }
        }

        // ==========================================
        // Admin Linked Room Group Management (Modal)
        // ==========================================
        let _adminLinkModalTargetRoomNo = null;
        let _adminLinkSelectedMembers = new Set();

        function renderAdminLinkRoomSection(item) {
            if (!item) return;
            _adminLinkModalTargetRoomNo = item.roomNo;
            const linked = _roomsIsLinked(item);
            const primaryRoomNo = linked ? _roomsGetCanonicalNo(item.roomNo) : item.roomNo;
            _adminLinkSelectedMembers = new Set(linked ? item.linkMembers : [item.roomNo]);

            const chipsEl = document.getElementById('adminLinkRoomChips');
            const unlinkBtn = document.getElementById('btnUnlinkRoomGroup');
            const toggleLabel = document.getElementById('btnToggleLinkRoomPickerLabel');
            const pickerEl = document.getElementById('adminLinkRoomPicker');
            const searchEl = document.getElementById('adminLinkRoomSearch');

            if (chipsEl) {
                if (linked) {
                    chipsEl.innerHTML = item.linkMembers.map(m => {
                        const isPrimary = m === primaryRoomNo;
                        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${isPrimary ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-white text-indigo-700 border border-indigo-200'}">
                            <i class="fa-solid ${isPrimary ? 'fa-star text-[10px] text-amber-300' : 'fa-door-open text-[10px] opacity-70'}" aria-hidden="true"></i>
                            <span>${escapeHtml(m)}</span>
                            ${isPrimary ? '<span class="text-[9px] bg-white/20 px-1 rounded">หลัก</span>' : ''}
                        </span>`;
                    }).join('');
                } else {
                    chipsEl.innerHTML = `<span class="text-xs text-gray-500">ยังไม่ได้พ่วงกับห้องอื่น</span>`;
                }
            }

            if (unlinkBtn) {
                if (linked) unlinkBtn.classList.remove('hidden');
                else unlinkBtn.classList.add('hidden');
            }

            if (toggleLabel) {
                toggleLabel.textContent = linked ? 'แก้ไขห้องที่พ่วง' : 'พ่วงห้อง';
            }

            if (pickerEl) pickerEl.classList.add('hidden');
            if (searchEl) searchEl.value = '';
        }

        window.toggleAdminLinkRoomPicker = function(forceState) {
            const pickerEl = document.getElementById('adminLinkRoomPicker');
            if (!pickerEl) return;
            const shouldOpen = typeof forceState === 'boolean' ? forceState : pickerEl.classList.contains('hidden');
            if (shouldOpen) {
                pickerEl.classList.remove('hidden');
                const searchEl = document.getElementById('adminLinkRoomSearch');
                if (searchEl) searchEl.value = '';
                renderAdminLinkRoomPickerList();
            } else {
                pickerEl.classList.add('hidden');
            }
        };

        window.filterAdminLinkRoomPicker = function() {
            renderAdminLinkRoomPickerList();
        };

        function updateAdminLinkPickerSummary() {
            const summaryEl = document.getElementById('adminLinkRoomSelectedSummary');
            const saveBtn = document.getElementById('btnSaveLinkRoomGroup');
            const count = _adminLinkSelectedMembers.size;
            if (summaryEl) {
                summaryEl.textContent = `เลือก ${count} ห้อง`;
            }
            if (saveBtn) {
                saveBtn.disabled = count < 2;
            }
        }

        function renderAdminLinkRoomPickerList() {
            const listEl = document.getElementById('adminLinkRoomCheckboxList');
            if (!listEl || !_adminLinkModalTargetRoomNo) return;

            const item = (STATE.data || []).find(r => r.roomNo === _adminLinkModalTargetRoomNo);
            if (!item) return;

            const linked = _roomsIsLinked(item);
            const primaryRoomNo = linked ? _roomsGetCanonicalNo(item.roomNo) : item.roomNo;
            const targetBldg = parseRoomInfo(item.roomNo).building;
            const query = (document.getElementById('adminLinkRoomSearch')?.value || '').trim().toLowerCase();

            // Gather unique rooms in same building, excluding rooms belonging to ANOTHER link group
            const roomMap = new Map();
            (STATE.data || []).forEach(r => {
                if (!r || !r.roomNo) return;
                if (parseRoomInfo(r.roomNo).building !== targetBldg) return;
                if (r.linkGroupId && r.linkGroupId !== item.linkGroupId) return;
                if (!roomMap.has(r.roomNo)) roomMap.set(r.roomNo, r);
            });

            let candidates = Array.from(roomMap.values()).sort((a, b) => {
                const ia = parseRoomInfo(a.roomNo);
                const ib = parseRoomInfo(b.roomNo);
                if (ia.floor !== ib.floor) return ia.floor - ib.floor;
                return (parseInt(ia.roomIndex, 10) || 0) - (parseInt(ib.roomIndex, 10) || 0);
            });

            if (query) {
                candidates = candidates.filter(r => r.roomNo.toLowerCase().includes(query));
            }

            if (candidates.length === 0) {
                listEl.innerHTML = `<div class="col-span-full text-center text-xs text-gray-500 py-4">ไม่พบห้องว่างสำหรับพ่วงในตึก ${escapeHtml(targetBldg)}</div>`;
                updateAdminLinkPickerSummary();
                return;
            }

            listEl.innerHTML = candidates.map(r => {
                const isPrimary = r.roomNo === primaryRoomNo;
                const isChecked = isPrimary || _adminLinkSelectedMembers.has(r.roomNo);
                const safeRoomJs = String(r.roomNo).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                const stLabel = getNormalizedRoomStatusLabel(r);
                return `
                    <label class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition ${isChecked ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-bold' : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'} ${isPrimary ? 'opacity-90 cursor-default' : ''}">
                        <input type="checkbox" ${isChecked ? 'checked' : ''} ${isPrimary ? 'disabled' : ''}
                            onchange="toggleAdminLinkMemberCheckbox('${safeRoomJs}', this.checked)"
                            class="w-3.5 h-3.5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 shrink-0">
                        <span class="truncate flex-1">${escapeHtml(r.roomNo)}${isPrimary ? ' (หลัก)' : ''}</span>
                        <span class="text-[10px] font-medium text-gray-500 shrink-0">${escapeHtml(stLabel)}</span>
                    </label>
                `;
            }).join('');

            updateAdminLinkPickerSummary();
        }

        window.toggleAdminLinkMemberCheckbox = function(roomNo, isChecked) {
            if (!roomNo) return;
            if (isChecked) _adminLinkSelectedMembers.add(roomNo);
            else _adminLinkSelectedMembers.delete(roomNo);
            renderAdminLinkRoomPickerList();
        };

        window.handleSaveRoomLinkGroupFromModal = async function() {
            if (!STATE.user || STATE.user.role !== 'Admin') {
                showToast('Access Denied', 'สำหรับ Admin เท่านั้น', 'error');
                return;
            }
            const item = (STATE.data || []).find(r => r.roomNo === _adminLinkModalTargetRoomNo);
            if (!item) return;

            const primaryRoomNo = _roomsIsLinked(item) ? _roomsGetCanonicalNo(item.roomNo) : item.roomNo;
            _adminLinkSelectedMembers.add(primaryRoomNo);
            const memberRoomNos = Array.from(_adminLinkSelectedMembers);

            if (memberRoomNos.length < 2) {
                showToast('เลือกไม่ครบ', 'กรุณาเลือกอย่างน้อย 2 ห้องเพื่อพ่วงห้อง', 'error');
                return;
            }

            showLoading(true);
            try {
                const res = await callApi('setRoomLinkGroup', {
                    project: STATE.currentProject,
                    primaryRoomNo,
                    memberRoomNos,
                    user: STATE.user
                });
                if (!res || !res.success) {
                    showToast('ผิดพลาด', (res && res.message) || 'ไม่สามารถบันทึกการพ่วงห้องได้', 'error');
                    return;
                }
                showToast('สำเร็จ', res.message || 'บันทึกการพ่วงห้องเรียบร้อย', 'success');
                closeModal();
                await fetchProjectData(STATE.currentProject, true, true);
                if (typeof fetchFurnitureData === 'function') {
                    await fetchFurnitureData(STATE.currentProject);
                }
                if (STATE.currentView === 'room_list') {
                    renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
                }
            } catch (err) {
                showToast('Error', err.message || 'ไม่สามารถบันทึกการพ่วงห้องได้', 'error');
            } finally {
                showLoading(false);
            }
        };

        window.handleUnlinkRoomGroupFromModal = function() {
            if (!STATE.user || STATE.user.role !== 'Admin') {
                showToast('Access Denied', 'สำหรับ Admin เท่านั้น', 'error');
                return;
            }
            const item = (STATE.data || []).find(r => r.roomNo === _adminLinkModalTargetRoomNo);
            if (!item || !item.linkGroupId) return;

            const groupLabel = _roomsGetDisplayLabel(item);
            showConfirmModal(
                'ยกเลิกการพ่วงห้องทั้งหมด',
                `คุณต้องการยกเลิกการพ่วงกลุ่มห้อง <b>${escapeHtml(groupLabel)}</b> ใช่หรือไม่?<br><br><span class="text-xs text-gray-500">• ทุกห้องในกลุ่มจะกลับมานับเป็นห้องเดี่ยวแยกกัน<br>• เฟอร์นิเจอร์ที่รวมไว้จะยังคงอยู่ที่ห้องหลัก (${escapeHtml(_roomsGetCanonicalNo(item.roomNo))})</span>`,
                async () => {
                    showLoading(true);
                    try {
                        const res = await callApi('unlinkRoomGroup', {
                            project: STATE.currentProject,
                            linkGroupId: item.linkGroupId,
                            user: STATE.user
                        });
                        if (!res || !res.success) {
                            showToast('ผิดพลาด', (res && res.message) || 'ไม่สามารถยกเลิกการพ่วงห้องได้', 'error');
                            return;
                        }
                        showToast('สำเร็จ', res.message || 'ยกเลิกการพ่วงห้องเรียบร้อย', 'success');
                        closeModal();
                        await fetchProjectData(STATE.currentProject, true, true);
                        if (typeof fetchFurnitureData === 'function') {
                            await fetchFurnitureData(STATE.currentProject);
                        }
                        if (STATE.currentView === 'room_list') {
                            renderRoomList(STATE.currentBuildingFilter, STATE.currentFloor);
                        }
                    } catch (err) {
                        showToast('Error', err.message || 'ไม่สามารถยกเลิกการพ่วงห้องได้', 'error');
                    } finally {
                        showLoading(false);
                    }
                },
                'fa-link-slash',
                'bg-red-500'
            );
        };

