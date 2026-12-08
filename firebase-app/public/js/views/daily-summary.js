/**
 * views/daily-summary.js
 * หน้าสรุปยอดห้องประจำเดือน (Daily Room Summary Sheet)
 * ใช้ Mega-Document per project/month ใน collection `dailyRoomSummaries`
 */

const DAILY_SUMMARY_COLS = [
    { key: 'book', label: 'จอง' },
    { key: 'moveInBooked', label: 'เข้าจากจอง' },
    { key: 'moveInDirect', label: 'เข้าทันที' },
    { key: 'moveOutRefund', label: 'ออกคืน' },
    { key: 'moveOutNoRefund', label: 'ออกไม่คืน' },
    { key: 'writeOff', label: 'ตัดหนี' }
];

const THAI_MONTHS_FULL = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const THAI_MONTHS_ABBR = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

const _dailySummaryState = {
    project: null,
    yearMonth: null, // "YYYY-MM"
    days: {},        // { "1": { book, moveInBooked, moveInDirect, moveOutRefund, moveOutNoRefund, writeOff }, ... }
    deduction: {},   // { book, moveInBooked, moveInDirect, moveOutRefund, moveOutNoRefund, writeOff }
    forfeitBooking: 0,
    updatedBy: '',
    updatedAt: null,
    isDirty: false,
    isSaving: false,
    isLoading: false
};

const _dailyImportState = {
    fileName: '',
    sheets: [],      // [{ sheetName, detectedYearMonth, targetYearMonth, days, deduction, forfeitBooking, populatedDays }]
    selectedIdx: 0,
    isImporting: false
};

function getCurrentLocalYearMonth() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
}

function parseYearMonthParts(yearMonth) {
    const fallback = getCurrentLocalYearMonth();
    const str = /^\d{4}-\d{2}$/.test(String(yearMonth || '')) ? String(yearMonth) : fallback;
    const [yStr, mStr] = str.split('-');
    const yearAD = parseInt(yStr, 10);
    const monthIndex = Math.max(0, Math.min(11, parseInt(mStr, 10) - 1)); // 0..11
    return { yearAD, monthIndex, monthNum: monthIndex + 1, yearBE: yearAD + 543 };
}

function shiftYearMonth(yearMonth, deltaMonths) {
    const { yearAD, monthIndex } = parseYearMonthParts(yearMonth);
    const d = new Date(yearAD, monthIndex + deltaMonths, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getDaysInMonthAD(yearAD, monthIndex) {
    return new Date(yearAD, monthIndex + 1, 0).getDate();
}

function parseNonNegInt(val) {
    if (val === '' || val === null || val === undefined) return 0;
    const cleaned = String(val).replace(/[^0-9]/g, '');
    if (!cleaned) return 0;
    const num = parseInt(cleaned, 10);
    return Number.isFinite(num) && num >= 0 ? num : 0;
}

function createEmptyColRecord() {
    return {
        book: 0,
        moveInBooked: 0,
        moveInDirect: 0,
        moveOutRefund: 0,
        moveOutNoRefund: 0,
        writeOff: 0
    };
}

function normalizeColRecord(raw) {
    const rec = createEmptyColRecord();
    if (!raw || typeof raw !== 'object') return rec;
    DAILY_SUMMARY_COLS.forEach(col => {
        rec[col.key] = parseNonNegInt(raw[col.key]);
    });
    return rec;
}

function computeSummaryTotalsFromData(yearMonth, daysMap, rawDeduction, rawForfeit) {
    const { yearAD, monthIndex } = parseYearMonthParts(yearMonth);
    const daysCount = getDaysInMonthAD(yearAD, monthIndex);

    const rowTotals = {};
    const colTotals = createEmptyColRecord();
    let grandTotal = 0;

    for (let day = 1; day <= daysCount; day++) {
        const dayKey = String(day);
        const rec = normalizeColRecord((daysMap || {})[dayKey]);
        let rSum = 0;
        DAILY_SUMMARY_COLS.forEach(col => {
            const v = rec[col.key];
            colTotals[col.key] += v;
            rSum += v;
        });
        rowTotals[dayKey] = rSum;
        grandTotal += rSum;
    }

    const deduction = normalizeColRecord(rawDeduction);
    let deductionSum = 0;
    DAILY_SUMMARY_COLS.forEach(col => {
        deductionSum += deduction[col.key];
    });

    const remaining = createEmptyColRecord();
    let remainingSum = 0;
    DAILY_SUMMARY_COLS.forEach(col => {
        const rem = colTotals[col.key] - deduction[col.key];
        remaining[col.key] = rem;
        remainingSum += rem;
    });

    // สูตรแถวล่างตามแบบฟอร์ม:
    // ช่องซ้าย (เข้า) = เหลือ(จอง) + เหลือ(เข้าทันที) [ไม่รวม เข้าจากจอง]
    // ช่องขวา (ออก) = เหลือ(ออกคืน) + เหลือ(ออกไม่คืน) + เหลือ(ตัดหนี)
    const moveInTotal = remaining.book + remaining.moveInDirect;
    const moveOutTotal = remaining.moveOutRefund + remaining.moveOutNoRefund + remaining.writeOff;
    const inOutDiff = moveInTotal - moveOutTotal;
    const forfeitBooking = parseNonNegInt(rawForfeit);
    const netTotal = inOutDiff - forfeitBooking;

    return {
        daysCount,
        rowTotals,
        colTotals,
        grandTotal,
        deduction,
        deductionSum,
        remaining,
        remainingSum,
        moveInTotal,
        moveOutTotal,
        inOutDiff,
        forfeitBooking,
        netTotal
    };
}

function computeDailySummaryTotals() {
    return computeSummaryTotalsFromData(
        _dailySummaryState.yearMonth,
        _dailySummaryState.days,
        _dailySummaryState.deduction,
        _dailySummaryState.forfeitBooking
    );
}

function setDailySummaryDirty(dirty) {
    _dailySummaryState.isDirty = !!dirty;
    const badge = document.getElementById('ds_dirtyBadge');
    const saveBtn = document.getElementById('ds_saveBtn');
    if (badge) {
        badge.classList.toggle('hidden', !_dailySummaryState.isDirty);
    }
    if (saveBtn) {
        saveBtn.classList.toggle('ring-2', _dailySummaryState.isDirty);
        saveBtn.classList.toggle('ring-amber-400', _dailySummaryState.isDirty);
    }
}

function formatThaiTimestamp(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString('th-TH', {
        day: 'numeric',
        month: 'short',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

async function renderDailySummary(yearMonth = null) {
    if (!STATE.currentProject) {
        showToast('แจ้งเตือน', 'กรุณาเลือกโครงการก่อน', 'error');
        return;
    }

    const targetMonth = yearMonth
        || (_dailySummaryState.project === STATE.currentProject && _dailySummaryState.yearMonth)
        || getCurrentLocalYearMonth();

    STATE.currentView = 'daily_summary';
    updateActiveNav('daily_summary');

    _dailySummaryState.project = STATE.currentProject;
    _dailySummaryState.yearMonth = targetMonth;
    _dailySummaryState.days = {};
    _dailySummaryState.deduction = createEmptyColRecord();
    _dailySummaryState.forfeitBooking = 0;
    _dailySummaryState.updatedBy = '';
    _dailySummaryState.updatedAt = null;
    _dailySummaryState.isDirty = false;
    _dailySummaryState.isLoading = true;

    paintDailySummaryView();

    try {
        const res = await callApi('getDailySummary', {
            project: STATE.currentProject,
            yearMonth: targetMonth
        }, { silent: true });

        // ป้องกันกรณีผู้ใช้สลับโครงการ/เดือน/หน้าอื่นระหว่างรอโหลด
        if (STATE.currentView !== 'daily_summary' || STATE.currentProject !== _dailySummaryState.project || _dailySummaryState.yearMonth !== targetMonth) {
            return;
        }

        if (res && res.success && res.data) {
            const rawDays = res.data.days || {};
            const normalizedDays = {};
            Object.keys(rawDays).forEach(k => {
                normalizedDays[String(k)] = normalizeColRecord(rawDays[k]);
            });
            _dailySummaryState.days = normalizedDays;
            _dailySummaryState.deduction = normalizeColRecord(res.data.deduction);
            _dailySummaryState.forfeitBooking = parseNonNegInt(res.data.forfeitBooking);
            _dailySummaryState.updatedBy = res.data.updatedBy || '';
            _dailySummaryState.updatedAt = res.data.updatedAt || null;
        } else if (res && !res.success) {
            showToast('ข้อผิดพลาด', res.message || 'ไม่สามารถโหลดข้อมูลได้', 'error');
        }
    } catch (e) {
        console.error('[renderDailySummary]', e);
    } finally {
        _dailySummaryState.isLoading = false;
        if (STATE.currentView === 'daily_summary' && _dailySummaryState.yearMonth === targetMonth) {
            paintDailySummaryView();
        }
    }
}

function handleChangeDailySummaryMonth(newYearMonth) {
    if (!newYearMonth || newYearMonth === _dailySummaryState.yearMonth) return;
    if (_dailySummaryState.isDirty) {
        const ok = confirm('มีการแก้ไขที่ยังไม่ได้บันทึก ต้องการเปลี่ยนเดือนหรือไม่?');
        if (!ok) {
            paintDailySummaryView();
            return;
        }
    }
    renderDailySummary(newYearMonth);
}

function handleDailySummaryDropdownChange() {
    const mEl = document.getElementById('ds_monthSelect');
    const yEl = document.getElementById('ds_yearSelect');
    if (!mEl || !yEl) return;
    const yearAD = parseInt(yEl.value, 10) - 543;
    const monthStr = String(parseInt(mEl.value, 10)).padStart(2, '0');
    handleChangeDailySummaryMonth(`${yearAD}-${monthStr}`);
}

function paintDailySummaryView() {
    const container = document.getElementById('mainContent');
    if (!container) return;

    const project = STATE.currentProject || '';
    const { yearAD, monthIndex, monthNum, yearBE } = parseYearMonthParts(_dailySummaryState.yearMonth);
    const shortYearBE = String(yearBE).slice(-2);
    const thaiMonthName = THAI_MONTHS_FULL[monthIndex];
    const totals = computeDailySummaryTotals();

    const now = new Date();
    const isCurrentMonth = now.getFullYear() === yearAD && now.getMonth() === monthIndex;
    const todayDate = now.getDate();

    const currentYearBE = now.getFullYear() + 543;
    const minYearBE = Math.min(currentYearBE - 5, yearBE - 1);
    const maxYearBE = Math.max(currentYearBE + 3, yearBE + 1);
    let yearOptionsHtml = '';
    for (let y = minYearBE; y <= maxYearBE; y++) {
        yearOptionsHtml += `<option value="${y}" ${y === yearBE ? 'selected' : ''}>พ.ศ. ${y}</option>`;
    }

    const monthOptionsHtml = THAI_MONTHS_FULL.map((mName, idx) =>
        `<option value="${idx + 1}" ${idx === monthIndex ? 'selected' : ''}>${mName}</option>`
    ).join('');

    let dailyRowsHtml = '';
    for (let day = 1; day <= totals.daysCount; day++) {
        const dayKey = String(day);
        const rec = normalizeColRecord(_dailySummaryState.days[dayKey]);
        const rowSum = totals.rowTotals[dayKey] || 0;
        const isToday = isCurrentMonth && day === todayDate;
        const rowBgClass = isToday
            ? 'bg-emerald-50/70'
            : (day % 2 === 0 ? 'bg-gray-50/60' : 'bg-white');

        const inputsHtml = DAILY_SUMMARY_COLS.map((col, colIdx) => {
            const val = rec[col.key];
            const displayVal = val > 0 ? String(val) : '';
            return `
                <td class="p-0 border-r border-b border-gray-200 min-w-[68px] sm:min-w-[82px]">
                    <input
                        type="text"
                        inputmode="numeric"
                        pattern="[0-9]*"
                        value="${displayVal}"
                        data-ds-day="${day}"
                        data-ds-col="${col.key}"
                        data-ds-col-idx="${colIdx}"
                        aria-label="วันที่ ${day} ${col.label}"
                        oninput="onDailySummaryCellInput(this)"
                        onblur="onDailySummaryCellBlur(this)"
                        onkeydown="onDailySummaryKeyDown(event, this)"
                        class="w-full h-9 px-1.5 text-center text-sm font-medium bg-transparent text-gray-800 focus:outline-none focus:bg-emerald-50 focus:ring-2 focus:ring-inset focus:ring-emerald-500 transition-colors"
                    >
                </td>
            `;
        }).join('');

        dailyRowsHtml += `
            <tr class="${rowBgClass} hover:bg-emerald-50/40 transition-colors">
                <td class="sticky left-0 z-10 px-2.5 py-1.5 text-center text-xs sm:text-sm font-medium border-r border-b border-gray-200 whitespace-nowrap ${isToday ? 'bg-emerald-50 text-emerald-700 font-bold' : (day % 2 === 0 ? 'bg-gray-50 text-gray-700' : 'bg-white text-gray-700')}">
                    ${day}/${monthNum}/${shortYearBE}${isToday ? ' <span class="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 align-middle ml-0.5" title="วันนี้"></span>' : ''}
                </td>
                ${inputsHtml}
                <td id="ds_rowTotal_${day}" class="px-2.5 py-1.5 text-center text-sm font-semibold text-gray-800 border-b border-gray-200 bg-gray-50/80 min-w-[74px]">
                    ${rowSum}
                </td>
            </tr>
        `;
    }

    const totalFooterColsHtml = DAILY_SUMMARY_COLS.map(col => `
        <td id="ds_colTotal_${col.key}" class="px-2 py-2 text-center text-sm font-bold text-gray-900 border-r border-b border-gray-300 bg-blue-100">
            ${totals.colTotals[col.key]}
        </td>
    `).join('');

    const deductionFooterColsHtml = DAILY_SUMMARY_COLS.map(col => {
        const val = totals.deduction[col.key];
        const displayVal = val > 0 ? String(val) : '';
        return `
            <td class="p-0 border-r border-b border-gray-300 bg-white">
                <input
                    type="text"
                    inputmode="numeric"
                    pattern="[0-9]*"
                    placeholder="-"
                    value="${displayVal}"
                    data-ds-deduction="${col.key}"
                    aria-label="ร้านค้าและเปลี่ยนสัญญา ${col.label}"
                    oninput="onDailySummaryDeductionInput(this)"
                    onblur="onDailySummaryCellBlur(this)"
                    class="w-full h-9 px-1.5 text-center text-sm font-medium bg-transparent text-gray-800 placeholder-gray-400 focus:outline-none focus:bg-amber-50 focus:ring-2 focus:ring-inset focus:ring-amber-500 transition-colors"
                >
            </td>
        `;
    }).join('');

    const remainingFooterColsHtml = DAILY_SUMMARY_COLS.map(col => {
        const rem = totals.remaining[col.key];
        return `
            <td id="ds_rem_${col.key}" class="px-2 py-2 text-center text-sm font-bold ${rem < 0 ? 'text-red-600' : 'text-gray-900'} border-r border-b border-gray-300 bg-gray-100">
                ${rem}
            </td>
        `;
    }).join('');

    const inOutClass = totals.inOutDiff >= 0 ? 'text-emerald-700' : 'text-red-600';
    const netClass = totals.netTotal >= 0 ? 'text-emerald-700' : 'text-red-600';
    const forfeitDisplay = totals.forfeitBooking > 0 ? String(totals.forfeitBooking) : '';
    const updatedInfo = _dailySummaryState.updatedAt
        ? `อัปเดตล่าสุด: ${escapeHtml(formatThaiTimestamp(_dailySummaryState.updatedAt))}${_dailySummaryState.updatedBy ? ` โดย ${escapeHtml(_dailySummaryState.updatedBy)}` : ''}`
        : 'ยังไม่มีข้อมูลที่บันทึกในเดือนนี้';

    container.innerHTML = `
        <div class="p-3 sm:p-6 max-w-6xl mx-auto space-y-4 sm:space-y-5 fade-in-up">
            <!-- Top Toolbar Card (2-tier balanced layout) -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-5">
                <!-- Row 1: Title & Primary Save Action -->
                <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div class="flex items-start sm:items-center gap-3 min-w-0">
                        <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 border border-emerald-100">
                            <i class="fa-solid fa-table-list text-lg" aria-hidden="true"></i>
                        </div>
                        <div class="min-w-0 flex-1">
                            <div class="flex flex-wrap items-center gap-2">
                                <h2 class="text-base sm:text-xl font-bold text-gray-900 leading-snug">
                                    สรุปยอดห้องประจำเดือน${escapeHtml(thaiMonthName)} ${yearBE}
                                    <span class="text-emerald-600">(${escapeHtml(project)})</span>
                                </h2>
                                <span id="ds_dirtyBadge" class="${_dailySummaryState.isDirty ? '' : 'hidden'} px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                                    ยังไม่บันทึก
                                </span>
                            </div>
                            <p class="text-xs text-gray-500 mt-1 flex items-center gap-1.5 flex-wrap">
                                <i class="fa-regular fa-clock" aria-hidden="true"></i>
                                <span>${updatedInfo}</span>
                                ${_dailySummaryState.isLoading ? '<span class="text-emerald-600 font-medium"><i class="fa-solid fa-spinner fa-spin mr-1"></i>กำลังโหลด...</span>' : ''}
                            </p>
                        </div>
                    </div>

                    <div class="flex items-center justify-end gap-2 flex-shrink-0">
                        <button type="button" id="ds_saveBtn" onclick="saveDailySummary()"
                            class="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 transition ${_dailySummaryState.isDirty ? 'ring-2 ring-amber-400' : ''}">
                            <i class="fa-solid fa-floppy-disk" aria-hidden="true"></i>
                            <span>บันทึกข้อมูล</span>
                        </button>
                    </div>
                </div>

                <!-- Row 2: Period Stepper & Import / Export Group -->
                <div class="border-t border-gray-100 pt-3 mt-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
                    <div class="flex flex-wrap items-center gap-2">
                        <div class="inline-flex items-center bg-gray-50 border border-gray-200 rounded-xl p-1 gap-0.5">
                            <button type="button" onclick="handleChangeDailySummaryMonth('${shiftYearMonth(_dailySummaryState.yearMonth, -1)}')"
                                class="w-8 h-8 rounded-lg hover:bg-white text-gray-600 flex items-center justify-center transition"
                                title="เดือนก่อนหน้า" aria-label="เดือนก่อนหน้า">
                                <i class="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i>
                            </button>
                            <select id="ds_monthSelect" onchange="handleDailySummaryDropdownChange()"
                                class="bg-transparent text-sm font-medium text-gray-800 px-1.5 py-1 rounded-lg focus:outline-none cursor-pointer"
                                aria-label="เลือกเดือน">
                                ${monthOptionsHtml}
                            </select>
                            <select id="ds_yearSelect" onchange="handleDailySummaryDropdownChange()"
                                class="bg-transparent text-sm font-medium text-gray-800 px-1.5 py-1 rounded-lg focus:outline-none cursor-pointer"
                                aria-label="เลือกปี พ.ศ.">
                                ${yearOptionsHtml}
                            </select>
                            <button type="button" onclick="handleChangeDailySummaryMonth('${shiftYearMonth(_dailySummaryState.yearMonth, 1)}')"
                                class="w-8 h-8 rounded-lg hover:bg-white text-gray-600 flex items-center justify-center transition"
                                title="เดือนถัดไป" aria-label="เดือนถัดไป">
                                <i class="fa-solid fa-chevron-right text-xs" aria-hidden="true"></i>
                            </button>
                        </div>

                        <button type="button" onclick="handleChangeDailySummaryMonth('${getCurrentLocalYearMonth()}')"
                            class="px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm font-medium text-gray-700 transition">
                            เดือนนี้
                        </button>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                        <input type="file" id="ds_importFileInput" accept=".xlsx,.xls,.csv" class="hidden" onchange="handleDailySummaryFileSelect(event)">
                        <button type="button" onclick="triggerDailySummaryImport()"
                            class="flex-1 sm:flex-none px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition"
                            title="นำเข้าไฟล์ Excel/CSV ของเดือนก่อนๆ ย้อนหลัง">
                            <i class="fa-solid fa-file-import" aria-hidden="true"></i>
                            <span>นำเข้า Excel</span>
                        </button>
                        <button type="button" onclick="exportDailySummaryExcel()"
                            class="flex-1 sm:flex-none px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition">
                            <i class="fa-solid fa-file-excel" aria-hidden="true"></i>
                            <span>Export Excel</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- 4 KPI Summary Cards -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div class="bg-white rounded-2xl border border-gray-200 p-3.5 sm:p-4 shadow-sm">
                    <div class="text-xs font-medium text-gray-500">ยอดเข้า (จอง + เข้าทันที)</div>
                    <div id="ds_kpi_in" class="text-2xl font-bold text-gray-900 mt-1">${totals.moveInTotal}</div>
                    <div class="text-[11px] text-gray-400 mt-0.5">หลังหักร้านค้าและเปลี่ยนสัญญา</div>
                </div>
                <div class="bg-white rounded-2xl border border-gray-200 p-3.5 sm:p-4 shadow-sm">
                    <div class="text-xs font-medium text-gray-500">ยอดออก (คืน + ไม่คืน + ตัดหนี)</div>
                    <div id="ds_kpi_out" class="text-2xl font-bold text-red-600 mt-1">${totals.moveOutTotal}</div>
                    <div class="text-[11px] text-gray-400 mt-0.5">หลังหักร้านค้าและเปลี่ยนสัญญา</div>
                </div>
                <div class="bg-white rounded-2xl border border-gray-200 p-3.5 sm:p-4 shadow-sm">
                    <div class="text-xs font-medium text-gray-500">เข้า - ออก</div>
                    <div id="ds_kpi_diff" class="text-2xl font-bold mt-1 ${inOutClass}">${totals.inOutDiff}</div>
                    <div class="text-[11px] text-gray-400 mt-0.5">ยอดเข้า ลบ ยอดออก</div>
                </div>
                <div class="bg-white rounded-2xl border border-gray-200 p-3.5 sm:p-4 shadow-sm">
                    <div class="text-xs font-medium text-gray-500">รวมสุทธิ (หลังหักยึดจอง)</div>
                    <div id="ds_kpi_net" class="text-2xl font-bold mt-1 ${netClass}">${totals.netTotal}</div>
                    <div class="text-[11px] text-gray-400 mt-0.5">(เข้า - ออก) ลบ หักยึดจอง</div>
                </div>
            </div>

            <!-- Spreadsheet Table Card -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full border-collapse text-sm select-none">
                        <thead>
                            <tr class="bg-gray-100 text-gray-800 border-b border-gray-300">
                                <th colspan="8" class="px-4 py-2.5 text-center text-sm sm:text-base font-bold text-gray-900">
                                    สรุปยอดห้องประจำเดือน${escapeHtml(thaiMonthName)} ${yearBE} (${escapeHtml(project)})
                                </th>
                            </tr>
                            <tr class="bg-gray-50 text-gray-800 border-b-2 border-gray-300">
                                <th class="sticky left-0 z-20 bg-gray-50 px-3 py-2.5 text-center font-bold border-r border-gray-300 min-w-[90px] whitespace-nowrap">วันที่</th>
                                ${DAILY_SUMMARY_COLS.map(col => `
                                    <th class="px-2 py-2.5 text-center font-bold border-r border-gray-300 min-w-[78px] whitespace-nowrap">${col.label}</th>
                                `).join('')}
                                <th class="px-2.5 py-2.5 text-center font-bold bg-gray-100 min-w-[74px] whitespace-nowrap">รวม</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${dailyRowsHtml}
                        </tbody>
                        <tfoot>
                            <!-- Row 1: รวม -->
                            <tr>
                                <td class="sticky left-0 z-10 px-2.5 py-2 text-center font-bold text-gray-900 border-r border-b border-gray-300 bg-blue-100 whitespace-nowrap">รวม</td>
                                ${totalFooterColsHtml}
                                <td id="ds_grandTotal" class="px-2.5 py-2 text-center text-sm font-bold text-gray-900 border-b border-gray-300 bg-emerald-200">
                                    ${totals.grandTotal}
                                </td>
                            </tr>
                            <!-- Row 2: ร้านค้าและเปลี่ยนสัญญา -->
                            <tr>
                                <td class="sticky left-0 z-10 px-2 py-2 text-center text-xs font-semibold text-gray-800 border-r border-b border-gray-300 bg-gray-50 whitespace-nowrap">ร้านค้าและเปลี่ยนสัญญา</td>
                                ${deductionFooterColsHtml}
                                <td id="ds_deductionSum" class="px-2.5 py-2 text-center text-sm font-semibold text-gray-800 border-b border-gray-300 bg-gray-50">
                                    ${totals.deductionSum}
                                </td>
                            </tr>
                            <!-- Row 3: เหลือ -->
                            <tr>
                                <td class="sticky left-0 z-10 px-2.5 py-2 text-center font-bold text-gray-900 border-r border-b border-gray-300 bg-gray-100 whitespace-nowrap">เหลือ</td>
                                ${remainingFooterColsHtml}
                                <td id="ds_remainingSum" class="px-2.5 py-2 text-center text-sm font-bold text-gray-900 border-b border-gray-300 bg-gray-100">
                                    ${totals.remainingSum}
                                </td>
                            </tr>
                            <!-- Row 4: เข้า - ออก -->
                            <tr class="bg-white">
                                <td class="sticky left-0 z-10 px-2.5 py-2 text-center font-bold text-gray-900 border-r border-b border-gray-300 bg-white whitespace-nowrap">เข้า - ออก</td>
                                <td id="ds_moveInTotal" colspan="3" class="px-3 py-2 text-center text-base font-bold text-gray-900 border-r border-b border-gray-300" title="จอง + เข้าทันที">
                                    ${totals.moveInTotal}
                                </td>
                                <td id="ds_moveOutTotal" colspan="3" class="px-3 py-2 text-center text-base font-bold text-red-600 border-r border-b border-gray-300" title="ออกคืน + ออกไม่คืน + ตัดหนี">
                                    ${totals.moveOutTotal}
                                </td>
                                <td id="ds_inOutDiff" class="px-2.5 py-2 text-center text-base font-bold border-b border-gray-300 ${inOutClass}">
                                    ${totals.inOutDiff}
                                </td>
                            </tr>
                            <!-- Row 5: หักยึดจอง -->
                            <tr class="bg-white">
                                <td colspan="6" class="border-b border-gray-200 bg-gray-50/40"></td>
                                <td class="px-2 py-2 text-center text-xs sm:text-sm font-semibold text-gray-800 border-l border-r border-b border-gray-300 bg-gray-50 whitespace-nowrap">หักยึดจอง</td>
                                <td class="p-0 border-b border-gray-300 bg-white">
                                    <input
                                        type="text"
                                        inputmode="numeric"
                                        pattern="[0-9]*"
                                        placeholder="-"
                                        value="${forfeitDisplay}"
                                        id="ds_forfeitInput"
                                        aria-label="หักยึดจอง"
                                        oninput="onDailySummaryForfeitInput(this)"
                                        onblur="onDailySummaryCellBlur(this)"
                                        class="w-full h-9 px-1.5 text-center text-sm font-semibold bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-amber-50 focus:ring-2 focus:ring-inset focus:ring-amber-500 transition-colors"
                                    >
                                </td>
                            </tr>
                            <!-- Row 6: รวม (สุทธิ) -->
                            <tr class="bg-white">
                                <td colspan="6" class="bg-gray-50/40"></td>
                                <td class="px-2 py-2.5 text-center text-sm font-bold text-gray-900 border-l border-r border-b border-gray-300 bg-gray-100 whitespace-nowrap">รวม</td>
                                <td id="ds_netTotal" class="px-2.5 py-2.5 text-center text-base font-bold border-b border-gray-300 bg-gray-100 ${netClass}">
                                    ${totals.netTotal}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    `;
}

function sanitizeInputElDigits(inputEl) {
    const raw = String(inputEl.value || '');
    const cleaned = raw.replace(/[^0-9]/g, '');
    if (raw !== cleaned) {
        inputEl.value = cleaned;
    }
    return parseNonNegInt(cleaned);
}

function onDailySummaryCellInput(inputEl) {
    const dayKey = String(inputEl.getAttribute('data-ds-day'));
    const colKey = inputEl.getAttribute('data-ds-col');
    const val = sanitizeInputElDigits(inputEl);

    if (!_dailySummaryState.days[dayKey]) {
        _dailySummaryState.days[dayKey] = createEmptyColRecord();
    }
    _dailySummaryState.days[dayKey][colKey] = val;

    setDailySummaryDirty(true);
    recalculateDailySummaryDOM(dayKey);
}

function onDailySummaryDeductionInput(inputEl) {
    const colKey = inputEl.getAttribute('data-ds-deduction');
    const val = sanitizeInputElDigits(inputEl);
    _dailySummaryState.deduction[colKey] = val;

    setDailySummaryDirty(true);
    recalculateDailySummaryDOM();
}

function onDailySummaryForfeitInput(inputEl) {
    const val = sanitizeInputElDigits(inputEl);
    _dailySummaryState.forfeitBooking = val;

    setDailySummaryDirty(true);
    recalculateDailySummaryDOM();
}

function onDailySummaryCellBlur(inputEl) {
    const val = parseNonNegInt(inputEl.value);
    inputEl.value = val > 0 ? String(val) : '';
}

function onDailySummaryKeyDown(event, inputEl) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const day = parseInt(inputEl.getAttribute('data-ds-day'), 10);
    const colKey = inputEl.getAttribute('data-ds-col');
    const nextInput = document.querySelector(`input[data-ds-day="${day + 1}"][data-ds-col="${colKey}"]`);
    if (nextInput) {
        nextInput.focus();
        nextInput.select();
    } else {
        const dedInput = document.querySelector(`input[data-ds-deduction="${colKey}"]`);
        if (dedInput) {
            dedInput.focus();
            dedInput.select();
        }
    }
}

function recalculateDailySummaryDOM(changedDayKey = null) {
    const totals = computeDailySummaryTotals();

    if (changedDayKey) {
        const rowEl = document.getElementById(`ds_rowTotal_${changedDayKey}`);
        if (rowEl) rowEl.textContent = totals.rowTotals[changedDayKey] ?? 0;
    }

    DAILY_SUMMARY_COLS.forEach(col => {
        const cEl = document.getElementById(`ds_colTotal_${col.key}`);
        if (cEl) cEl.textContent = totals.colTotals[col.key];

        const rem = totals.remaining[col.key];
        const rEl = document.getElementById(`ds_rem_${col.key}`);
        if (rEl) {
            rEl.textContent = rem;
            rEl.classList.toggle('text-red-600', rem < 0);
            rEl.classList.toggle('text-gray-900', rem >= 0);
        }
    });

    const grandEl = document.getElementById('ds_grandTotal');
    if (grandEl) grandEl.textContent = totals.grandTotal;

    const dedSumEl = document.getElementById('ds_deductionSum');
    if (dedSumEl) dedSumEl.textContent = totals.deductionSum;

    const remSumEl = document.getElementById('ds_remainingSum');
    if (remSumEl) remSumEl.textContent = totals.remainingSum;

    const inEl = document.getElementById('ds_moveInTotal');
    if (inEl) inEl.textContent = totals.moveInTotal;

    const outEl = document.getElementById('ds_moveOutTotal');
    if (outEl) outEl.textContent = totals.moveOutTotal;

    const diffEl = document.getElementById('ds_inOutDiff');
    if (diffEl) {
        diffEl.textContent = totals.inOutDiff;
        diffEl.classList.toggle('text-emerald-700', totals.inOutDiff >= 0);
        diffEl.classList.toggle('text-red-600', totals.inOutDiff < 0);
    }

    const netEl = document.getElementById('ds_netTotal');
    if (netEl) {
        netEl.textContent = totals.netTotal;
        netEl.classList.toggle('text-emerald-700', totals.netTotal >= 0);
        netEl.classList.toggle('text-red-600', totals.netTotal < 0);
    }

    // Update top 4 KPI cards
    const kpiIn = document.getElementById('ds_kpi_in');
    const kpiOut = document.getElementById('ds_kpi_out');
    const kpiDiff = document.getElementById('ds_kpi_diff');
    const kpiNet = document.getElementById('ds_kpi_net');
    if (kpiIn) kpiIn.textContent = totals.moveInTotal;
    if (kpiOut) kpiOut.textContent = totals.moveOutTotal;
    if (kpiDiff) {
        kpiDiff.textContent = totals.inOutDiff;
        kpiDiff.classList.toggle('text-emerald-700', totals.inOutDiff >= 0);
        kpiDiff.classList.toggle('text-red-600', totals.inOutDiff < 0);
    }
    if (kpiNet) {
        kpiNet.textContent = totals.netTotal;
        kpiNet.classList.toggle('text-emerald-700', totals.netTotal >= 0);
        kpiNet.classList.toggle('text-red-600', totals.netTotal < 0);
    }
}

async function saveDailySummary() {
    if (_dailySummaryState.isSaving) return;
    if (!STATE.currentProject || !_dailySummaryState.yearMonth) return;

    _dailySummaryState.isSaving = true;
    const saveBtn = document.getElementById('ds_saveBtn');
    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>กำลังบันทึก...</span>';
    }

    try {
        // กรองเก็บเฉพาะวันที่มีตัวเลข > 0 เพื่อประหยัดพื้นที่ Firestore
        const cleanDays = {};
        Object.keys(_dailySummaryState.days).forEach(dayKey => {
            const rec = normalizeColRecord(_dailySummaryState.days[dayKey]);
            const hasAny = DAILY_SUMMARY_COLS.some(c => rec[c.key] > 0);
            if (hasAny) cleanDays[dayKey] = rec;
        });

        const cleanDeduction = normalizeColRecord(_dailySummaryState.deduction);
        const cleanForfeit = parseNonNegInt(_dailySummaryState.forfeitBooking);
        const userName = (STATE.user && (STATE.user.name || STATE.user.username)) || 'User';

        const res = await callApi('saveDailySummary', {
            project: STATE.currentProject,
            yearMonth: _dailySummaryState.yearMonth,
            summaryData: {
                days: cleanDays,
                deduction: cleanDeduction,
                forfeitBooking: cleanForfeit
            },
            user: userName
        }, { silent: true });

        if (res && res.success) {
            _dailySummaryState.updatedBy = res.updatedBy || userName;
            _dailySummaryState.updatedAt = res.updatedAt || new Date().toISOString();
            setDailySummaryDirty(false);
            showToast('สำเร็จ', 'บันทึกสรุปยอดรายวันเรียบร้อยแล้ว', 'success');
            paintDailySummaryView();
        } else {
            showToast('ข้อผิดพลาด', (res && res.message) || 'บันทึกไม่สำเร็จ', 'error');
        }
    } catch (e) {
        console.error('[saveDailySummary]', e);
        showToast('ข้อผิดพลาด', e.message || 'บันทึกไม่สำเร็จ', 'error');
    } finally {
        _dailySummaryState.isSaving = false;
        const btn = document.getElementById('ds_saveBtn');
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-floppy-disk" aria-hidden="true"></i><span>บันทึกข้อมูล</span>';
        }
    }
}

function exportDailySummaryExcel() {
    if (typeof XLSX === 'undefined') {
        showToast('แจ้งเตือน', 'กำลังโหลดไลบรารี Excel กรุณาลองอีกครั้ง', 'error');
        return;
    }

    const project = STATE.currentProject || 'Project';
    const { monthIndex, monthNum, yearBE } = parseYearMonthParts(_dailySummaryState.yearMonth);
    const shortYearBE = String(yearBE).slice(-2);
    const thaiMonthName = THAI_MONTHS_FULL[monthIndex];
    const totals = computeDailySummaryTotals();

    const aoa = [];
    aoa.push([`สรุปยอดห้องประจำเดือน${thaiMonthName} ${yearBE} (${project})`, '', '', '', '', '', '', '']);
    aoa.push(['วันที่', ...DAILY_SUMMARY_COLS.map(c => c.label), 'รวม']);

    for (let day = 1; day <= totals.daysCount; day++) {
        const dayKey = String(day);
        const rec = normalizeColRecord(_dailySummaryState.days[dayKey]);
        const rowVals = DAILY_SUMMARY_COLS.map(c => (rec[c.key] > 0 ? rec[c.key] : ''));
        aoa.push([`${day}/${monthNum}/${shortYearBE}`, ...rowVals, totals.rowTotals[dayKey] || 0]);
    }

    // 6 Footer rows
    aoa.push(['รวม', ...DAILY_SUMMARY_COLS.map(c => totals.colTotals[c.key]), totals.grandTotal]);
    aoa.push([
        'ร้านค้าและเปลี่ยนสัญญา',
        ...DAILY_SUMMARY_COLS.map(c => (totals.deduction[c.key] > 0 ? totals.deduction[c.key] : '-')),
        totals.deductionSum
    ]);
    aoa.push(['เหลือ', ...DAILY_SUMMARY_COLS.map(c => totals.remaining[c.key]), totals.remainingSum]);
    aoa.push(['เข้า - ออก', totals.moveInTotal, '', '', totals.moveOutTotal, '', '', totals.inOutDiff]);
    aoa.push(['', '', '', '', '', '', 'หักยึดจอง', totals.forfeitBooking > 0 ? totals.forfeitBooking : '']);
    aoa.push(['', '', '', '', '', '', 'รวม', totals.netTotal]);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const inOutRowIdx = 2 + totals.daysCount + 3; // 0-based row index of 'เข้า - ออก'

    ws['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } },
        { s: { r: inOutRowIdx, c: 1 }, e: { r: inOutRowIdx, c: 3 } },
        { s: { r: inOutRowIdx, c: 4 }, e: { r: inOutRowIdx, c: 6 } }
    ];
    ws['!cols'] = [
        { wch: 24 },
        { wch: 11 },
        { wch: 13 },
        { wch: 11 },
        { wch: 11 },
        { wch: 12 },
        { wch: 12 },
        { wch: 11 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'สรุปยอดรายวัน');
    XLSX.writeFile(wb, `สรุปยอดห้อง_${project}_${_dailySummaryState.yearMonth}.xlsx`);
    showToast('สำเร็จ', 'ส่งออกไฟล์ Excel เรียบร้อยแล้ว', 'success');
}

// =====================================================
// HISTORICAL EXCEL / CSV IMPORT
// =====================================================

function triggerDailySummaryImport() {
    if (typeof XLSX === 'undefined') {
        showToast('แจ้งเตือน', 'กำลังโหลดไลบรารี Excel กรุณาลองอีกครั้ง', 'error');
        return;
    }
    const inputEl = document.getElementById('ds_importFileInput');
    if (inputEl) {
        inputEl.value = '';
        inputEl.click();
    }
}

function normalizeSpreadsheetYearAD(rawYear) {
    const y = parseInt(rawYear, 10);
    if (!Number.isFinite(y)) return null;
    if (y >= 2400 && y <= 2700) return y - 543;
    if (y >= 1950 && y <= 1999) return (2500 + (y - 1900)) - 543; // Excel parsed 2-digit BE year (e.g. 69 -> 1969 -> 2569 -> 2026)
    if (y >= 2000 && y <= 2150) return y;
    if (y >= 50 && y <= 99) return (2500 + y) - 543;
    if (y >= 0 && y <= 49) return 2000 + y;
    return null;
}

function detectThaiMonthAndYear(text) {
    const str = String(text || '').trim();
    if (!str) return null;

    let monthNum = null;
    for (let i = 0; i < THAI_MONTHS_FULL.length; i++) {
        if (str.includes(THAI_MONTHS_FULL[i]) || str.includes(THAI_MONTHS_ABBR[i])) {
            monthNum = i + 1;
            break;
        }
    }
    if (!monthNum) return null;

    const nowBE = new Date().getFullYear() + 543;
    let yearAD = nowBE - 543;

    const fourDigitMatch = str.match(/(?:25\d{2}|20\d{2})/);
    if (fourDigitMatch) {
        yearAD = normalizeSpreadsheetYearAD(fourDigitMatch[0]) || yearAD;
    } else {
        const twoDigitBE = str.match(/(?:^|\D)(6\d|7\d)(?:\D|$)/);
        if (twoDigitBE) {
            yearAD = normalizeSpreadsheetYearAD(twoDigitBE[1]) || yearAD;
        }
    }

    return `${yearAD}-${String(monthNum).padStart(2, '0')}`;
}

function parseDailyDateCell(cell) {
    if (cell === null || cell === undefined || cell === '') return null;

    if (cell instanceof Date && !isNaN(cell.getTime())) {
        const yearAD = normalizeSpreadsheetYearAD(cell.getFullYear()) || cell.getFullYear();
        return { day: cell.getDate(), monthNum: cell.getMonth() + 1, yearAD };
    }

    if (typeof cell === 'number' && cell > 20000 && typeof XLSX !== 'undefined' && XLSX.SSF && typeof XLSX.SSF.parse_date_code === 'function') {
        const parsed = XLSX.SSF.parse_date_code(cell);
        if (parsed && parsed.d && parsed.m && parsed.y) {
            const yearAD = normalizeSpreadsheetYearAD(parsed.y) || parsed.y;
            return { day: parsed.d, monthNum: parsed.m, yearAD };
        }
    }

    const str = String(cell).trim();
    const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})(?:\s|$)/);
    if (dmy) {
        const p1 = parseInt(dmy[1], 10);
        const p2 = parseInt(dmy[2], 10);
        const rawY = parseInt(dmy[3], 10);
        // Handle both D/M/YY (standard Thai) and fallback if p2 > 12
        const day = p1;
        const monthNum = p2;
        if (day >= 1 && day <= 31 && monthNum >= 1 && monthNum <= 12) {
            const yearAD = normalizeSpreadsheetYearAD(rawY);
            return { day, monthNum, yearAD };
        }
    }

    const iso = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (iso) {
        const yearAD = normalizeSpreadsheetYearAD(iso[1]);
        const monthNum = parseInt(iso[2], 10);
        const day = parseInt(iso[3], 10);
        if (day >= 1 && day <= 31 && monthNum >= 1 && monthNum <= 12) {
            return { day, monthNum, yearAD };
        }
    }

    return null;
}

function cleanTextForMatch(val) {
    return String(val || '').replace(/\s+/g, '').trim();
}

function parseDailySummarySheet(ws, sheetName, fallbackYearMonth) {
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
    if (!Array.isArray(rows) || rows.length === 0) return null;

    // 1. ค้นหาแถวหัวตารางภายใน 12 แถวแรก
    let headerRowIdx = -1;
    const colIdxMap = {
        date: 0,
        book: 1,
        moveInBooked: 2,
        moveInDirect: 3,
        moveOutRefund: 4,
        moveOutNoRefund: 5,
        writeOff: 6
    };

    for (let r = 0; r < Math.min(rows.length, 12); r++) {
        const row = rows[r] || [];
        let matchedHeaders = 0;
        const tempMap = {};

        row.forEach((cell, cIdx) => {
            const txt = cleanTextForMatch(cell);
            if (!txt) return;
            if (txt.includes('วันที่')) { tempMap.date = cIdx; matchedHeaders++; }
            else if (txt === 'จอง') { tempMap.book = cIdx; matchedHeaders++; }
            else if (txt.includes('เข้าจากจอง')) { tempMap.moveInBooked = cIdx; matchedHeaders++; }
            else if (txt.includes('เข้าทันที')) { tempMap.moveInDirect = cIdx; matchedHeaders++; }
            else if (txt.includes('ออกคืน')) { tempMap.moveOutRefund = cIdx; matchedHeaders++; }
            else if (txt.includes('ออกไม่คืน')) { tempMap.moveOutNoRefund = cIdx; matchedHeaders++; }
            else if (txt.includes('ตัดหนี')) { tempMap.writeOff = cIdx; matchedHeaders++; }
        });

        if (matchedHeaders >= 3) {
            headerRowIdx = r;
            Object.assign(colIdxMap, tempMap);
            break;
        }
    }

    // 2. ตรวจจับเดือน/ปีจากหัวเรื่องเหนือตารางหรือชื่อ Sheet
    let detectedYearMonth = null;
    const titleSearchLimit = headerRowIdx >= 0 ? headerRowIdx : Math.min(rows.length, 4);
    for (let r = 0; r < titleSearchLimit && !detectedYearMonth; r++) {
        const joined = (rows[r] || []).join(' ');
        detectedYearMonth = detectThaiMonthAndYear(joined);
    }
    if (!detectedYearMonth) {
        detectedYearMonth = detectThaiMonthAndYear(sheetName);
    }

    // 3. อ่านข้อมูลรายวัน + แถวสรุปล่าง
    const days = {};
    const deduction = createEmptyColRecord();
    let forfeitBooking = 0;
    let firstDateDetected = null;
    let populatedDays = 0;

    const dataStartRow = headerRowIdx >= 0 ? headerRowIdx + 1 : 0;

    for (let r = dataStartRow; r < rows.length; r++) {
        const row = rows[r] || [];
        const firstCellTxt = cleanTextForMatch(row[colIdxMap.date]);
        const rowJoinedTxt = row.map(cleanTextForMatch).join(' ');

        // ตรวจจับแถว หักยึดจอง (มักอยู่คอลัมน์ G แล้วค่าอยู่คอลัมน์ H ถัดไปทางขวา)
        let foundForfeitInRow = false;
        for (let c = 0; c < row.length - 1; c++) {
            if (cleanTextForMatch(row[c]).includes('หักยึดจอง')) {
                forfeitBooking = parseNonNegInt(row[c + 1]);
                foundForfeitInRow = true;
                break;
            }
        }
        if (foundForfeitInRow) continue;

        // ตรวจจับแถว ร้านค้าและเปลี่ยนสัญญา
        if (firstCellTxt.includes('ร้านค้า') || firstCellTxt.includes('เปลี่ยนสัญญา') || rowJoinedTxt.includes('ร้านค้าและเปลี่ยนสัญญา')) {
            DAILY_SUMMARY_COLS.forEach(col => {
                deduction[col.key] = parseNonNegInt(row[colIdxMap[col.key]]);
            });
            continue;
        }

        // หยุดเมื่อเจอแถวสรุปที่ไม่ใช่รายวัน (เช่น "รวม", "เหลือ", "เข้า-ออก")
        if (firstCellTxt === 'รวม' || firstCellTxt === 'เหลือ' || firstCellTxt.startsWith('เข้า')) {
            continue;
        }

        // ตรวจจับแถววันที่ (1..31 หรือ D/M/YY)
        let dayNum = null;
        const dateCell = row[colIdxMap.date];
        if (typeof dateCell === 'number' && dateCell >= 1 && dateCell <= 31 && Number.isInteger(dateCell)) {
            dayNum = dateCell;
        } else {
            const parsedDate = parseDailyDateCell(dateCell);
            if (parsedDate) {
                dayNum = parsedDate.day;
                if (!firstDateDetected && parsedDate.yearAD && parsedDate.monthNum) {
                    firstDateDetected = `${parsedDate.yearAD}-${String(parsedDate.monthNum).padStart(2, '0')}`;
                }
            } else if (/^\d{1,2}$/.test(firstCellTxt)) {
                const n = parseInt(firstCellTxt, 10);
                if (n >= 1 && n <= 31) dayNum = n;
            }
        }

        if (!dayNum || dayNum < 1 || dayNum > 31) continue;

        const rec = createEmptyColRecord();
        let hasValue = false;
        DAILY_SUMMARY_COLS.forEach(col => {
            const v = parseNonNegInt(row[colIdxMap[col.key]]);
            rec[col.key] = v;
            if (v > 0) hasValue = true;
        });

        if (hasValue) {
            days[String(dayNum)] = rec;
            populatedDays++;
        }
    }

    const finalDetectedMonth = detectedYearMonth || firstDateDetected || null;
    const targetYearMonth = finalDetectedMonth || fallbackYearMonth || getCurrentLocalYearMonth();

    // กรณีทั้งชีตไม่มีตัวเลขเลยและไม่เจอ header ให้ข้าม
    if (headerRowIdx < 0 && populatedDays === 0) {
        return null;
    }

    return {
        sheetName: String(sheetName || 'Sheet1'),
        detectedYearMonth: finalDetectedMonth,
        targetYearMonth,
        days,
        deduction,
        forfeitBooking,
        populatedDays
    };
}

function handleDailySummaryFileSelect(event) {
    const file = event && event.target && event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });

            const parsedSheets = [];
            (workbook.SheetNames || []).forEach(sheetName => {
                const ws = workbook.Sheets[sheetName];
                const parsed = parseDailySummarySheet(ws, sheetName, _dailySummaryState.yearMonth);
                if (parsed) {
                    parsedSheets.push(parsed);
                }
            });

            if (parsedSheets.length === 0) {
                showToast('ไม่พบข้อมูล', 'ไม่พบโครงสร้างตารางสรุปยอดรายวันในไฟล์ที่เลือก', 'error');
                return;
            }

            _dailyImportState.fileName = file.name;
            _dailyImportState.sheets = parsedSheets;
            _dailyImportState.selectedIdx = 0;
            _dailyImportState.isImporting = false;

            openDailySummaryImportModal();
        } catch (err) {
            console.error('[handleDailySummaryFileSelect]', err);
            showToast('ข้อผิดพลาด', 'ไม่สามารถอ่านไฟล์ได้: ' + (err.message || 'ไฟล์ไม่ถูกต้อง'), 'error');
        }
    };
    reader.readAsArrayBuffer(file);
}

function ensureDailySummaryImportModal() {
    let modal = document.getElementById('ds_importModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'ds_importModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'ds_importModalTitle');
    modal.className = 'fixed inset-0 bg-gray-900/60 z-50 hidden flex items-center justify-center p-4 backdrop-blur-sm';
    modal.addEventListener('click', (ev) => {
        if (ev.target === modal && !_dailyImportState.isImporting) {
            closeDailySummaryImportModal();
        }
    });
    modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 fade-in-up">
            <div class="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 border border-blue-100">
                        <i class="fa-solid fa-file-import" aria-hidden="true"></i>
                    </div>
                    <div class="min-w-0">
                        <h3 id="ds_importModalTitle" class="text-base font-bold text-gray-900 truncate">นำเข้าข้อมูลสรุปยอดรายวัน</h3>
                        <p id="ds_importFileName" class="text-xs text-gray-500 truncate"></p>
                    </div>
                </div>
                <button type="button" onclick="closeDailySummaryImportModal()"
                    class="w-8 h-8 rounded-lg hover:bg-gray-200 text-gray-500 flex items-center justify-center transition"
                    aria-label="ปิดหน้าต่าง">
                    <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
            </div>
            <div id="ds_importModalBody" class="p-5 overflow-y-auto space-y-4"></div>
        </div>
    `;
    document.body.appendChild(modal);
    return modal;
}

function openDailySummaryImportModal() {
    ensureDailySummaryImportModal();
    renderDailySummaryImportModalBody();
    const modal = document.getElementById('ds_importModal');
    if (modal) modal.classList.remove('hidden');
}

function closeDailySummaryImportModal() {
    if (_dailyImportState.isImporting) return;
    const modal = document.getElementById('ds_importModal');
    if (modal) modal.classList.add('hidden');
}

function onDailyImportSheetChange(idx) {
    _dailyImportState.selectedIdx = parseInt(idx, 10) || 0;
    renderDailySummaryImportModalBody();
}

function onDailyImportMonthDropdownChange() {
    const item = _dailyImportState.sheets[_dailyImportState.selectedIdx];
    const mEl = document.getElementById('ds_impMonth');
    const yEl = document.getElementById('ds_impYear');
    if (!item || !mEl || !yEl) return;
    const yearAD = parseInt(yEl.value, 10) - 543;
    const monthStr = String(parseInt(mEl.value, 10)).padStart(2, '0');
    item.targetYearMonth = `${yearAD}-${monthStr}`;
    renderDailySummaryImportModalBody();
}

function renderDailySummaryImportModalBody() {
    const fileEl = document.getElementById('ds_importFileName');
    const bodyEl = document.getElementById('ds_importModalBody');
    if (!bodyEl) return;

    if (fileEl) fileEl.textContent = _dailyImportState.fileName;

    const item = _dailyImportState.sheets[_dailyImportState.selectedIdx] || _dailyImportState.sheets[0];
    if (!item) return;

    const { monthIndex, yearBE } = parseYearMonthParts(item.targetYearMonth);
    const totals = computeSummaryTotalsFromData(
        item.targetYearMonth,
        item.days,
        item.deduction,
        item.forfeitBooking
    );

    const nowBE = new Date().getFullYear() + 543;
    const minBE = Math.min(nowBE - 6, yearBE - 1);
    const maxBE = Math.max(nowBE + 2, yearBE + 1);
    let yearOpts = '';
    for (let y = minBE; y <= maxBE; y++) {
        yearOpts += `<option value="${y}" ${y === yearBE ? 'selected' : ''}>พ.ศ. ${y}</option>`;
    }
    const monthOpts = THAI_MONTHS_FULL.map((m, idx) =>
        `<option value="${idx + 1}" ${idx === monthIndex ? 'selected' : ''}>${m}</option>`
    ).join('');

    const sheetSelectHtml = _dailyImportState.sheets.length > 1 ? `
        <div>
            <label class="block text-xs font-semibold text-gray-600 mb-1">เลือกแผ่นงาน (Sheet) จากไฟล์ (${_dailyImportState.sheets.length} ชีต)</label>
            <select onchange="onDailyImportSheetChange(this.value)"
                class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
                ${_dailyImportState.sheets.map((s, idx) => {
                    const p = s.detectedYearMonth ? parseYearMonthParts(s.targetYearMonth) : null;
                    const monthBadge = p ? `${THAI_MONTHS_ABBR[p.monthIndex]} ${p.yearBE}` : 'ไม่ระบุเดือน';
                    return `<option value="${idx}" ${idx === _dailyImportState.selectedIdx ? 'selected' : ''}>${escapeHtml(s.sheetName)} (${monthBadge} • ${s.populatedDays} วัน)</option>`;
                }).join('')}
            </select>
        </div>
    ` : '';

    const multiReadySheets = _dailyImportState.sheets.filter(s => s.detectedYearMonth && s.populatedDays > 0);
    const inOutColor = totals.inOutDiff >= 0 ? 'text-emerald-700' : 'text-red-600';
    const netColor = totals.netTotal >= 0 ? 'text-emerald-700' : 'text-red-600';

    bodyEl.innerHTML = `
        ${sheetSelectHtml}

        <div class="bg-gray-50 border border-gray-200 rounded-xl p-3.5 space-y-2">
            <div class="flex items-center justify-between gap-2">
                <label class="text-xs font-semibold text-gray-700">บันทึกเข้าเดือน / ปีของโครงการ <span class="text-emerald-600">${escapeHtml(STATE.currentProject || '')}</span></label>
                ${item.detectedYearMonth
                    ? '<span class="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">ตรวจจับเดือนอัตโนมัติ</span>'
                    : '<span class="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">โปรดยืนยันเดือน</span>'}
            </div>
            <div class="grid grid-cols-2 gap-2">
                <select id="ds_impMonth" onchange="onDailyImportMonthDropdownChange()"
                    class="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    ${monthOpts}
                </select>
                <select id="ds_impYear" onchange="onDailyImportMonthDropdownChange()"
                    class="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    ${yearOpts}
                </select>
            </div>
        </div>

        <!-- Preview Summary -->
        <div class="border border-gray-200 rounded-xl p-3.5 space-y-3 bg-white">
            <div class="flex items-center justify-between text-xs text-gray-600">
                <span>พบข้อมูลรายวัน: <strong class="text-gray-900">${item.populatedDays} วัน</strong> (ยอดรวมทุกช่อง ${totals.grandTotal})</span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div class="bg-gray-50 rounded-lg p-2 border border-gray-100">
                    <div class="text-[11px] text-gray-500">ยอดเข้า</div>
                    <div class="text-base font-bold text-gray-900">${totals.moveInTotal}</div>
                </div>
                <div class="bg-gray-50 rounded-lg p-2 border border-gray-100">
                    <div class="text-[11px] text-gray-500">ยอดออก</div>
                    <div class="text-base font-bold text-red-600">${totals.moveOutTotal}</div>
                </div>
                <div class="bg-gray-50 rounded-lg p-2 border border-gray-100">
                    <div class="text-[11px] text-gray-500">เข้า - ออก</div>
                    <div class="text-base font-bold ${inOutColor}">${totals.inOutDiff}</div>
                </div>
                <div class="bg-gray-50 rounded-lg p-2 border border-gray-100">
                    <div class="text-[11px] text-gray-500">รวมสุทธิ</div>
                    <div class="text-base font-bold ${netColor}">${totals.netTotal}</div>
                </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 pt-1 border-t border-gray-100">
                <span>หักร้านค้าและเปลี่ยนสัญญา: <strong class="text-gray-800">${totals.deductionSum}</strong></span>
                <span>หักยึดจอง: <strong class="text-gray-800">${totals.forfeitBooking}</strong></span>
            </div>
        </div>

        <div class="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 flex items-start gap-2">
            <i class="fa-solid fa-circle-info mt-0.5 flex-shrink-0" aria-hidden="true"></i>
            <span>การบันทึกจะเขียนทับข้อมูลเดิมของเดือนเป้าหมายที่เลือก (แนะนำให้กด "ใส่ลงตาราง" หากต้องการตรวจสอบตัวเลขก่อนบันทึก)</span>
        </div>

        <div class="flex flex-col gap-2 pt-1">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button type="button" onclick="applyImportedSheetToEditor()"
                    class="px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-sm font-semibold transition flex items-center justify-center gap-1.5">
                    <i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>
                    <span>ใส่ลงตาราง (ตรวจก่อน)</span>
                </button>
                <button type="button" id="ds_impSaveOneBtn" onclick="saveImportedSheetDirectly()"
                    class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition flex items-center justify-center gap-1.5">
                    <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
                    <span>นำเข้าและบันทึกทันที</span>
                </button>
            </div>
            ${multiReadySheets.length >= 2 ? `
                <button type="button" id="ds_impSaveAllBtn" onclick="saveAllImportedSheetsDirectly()"
                    class="w-full px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition flex items-center justify-center gap-2">
                    <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
                    <span>นำเข้าและบันทึกทั้งหมด (${multiReadySheets.length} เดือนพร้อมกัน)</span>
                </button>
            ` : ''}
        </div>
    `;
}

function applyImportedSheetToEditor() {
    const item = _dailyImportState.sheets[_dailyImportState.selectedIdx];
    if (!item || !STATE.currentProject) return;

    const targetMonth = item.targetYearMonth;
    const { daysCount } = parseYearMonthParts(targetMonth);
    const maxDay = getDaysInMonthAD(parseYearMonthParts(targetMonth).yearAD, parseYearMonthParts(targetMonth).monthIndex);

    const filteredDays = {};
    Object.keys(item.days || {}).forEach(k => {
        const d = parseInt(k, 10);
        if (d >= 1 && d <= maxDay) {
            filteredDays[String(d)] = normalizeColRecord(item.days[k]);
        }
    });

    _dailySummaryState.project = STATE.currentProject;
    _dailySummaryState.yearMonth = targetMonth;
    _dailySummaryState.days = filteredDays;
    _dailySummaryState.deduction = normalizeColRecord(item.deduction);
    _dailySummaryState.forfeitBooking = parseNonNegInt(item.forfeitBooking);
    _dailySummaryState.isDirty = true;

    closeDailySummaryImportModal();
    paintDailySummaryView();
    showToast('นำเข้าลงตารางแล้ว', 'ตรวจสอบความถูกต้องแล้วกด "บันทึกข้อมูล" เพื่อจัดเก็บ', 'success');
}

async function saveImportedSheetDirectly() {
    const item = _dailyImportState.sheets[_dailyImportState.selectedIdx];
    if (!item || !STATE.currentProject || _dailyImportState.isImporting) return;

    _dailyImportState.isImporting = true;
    const btn = document.getElementById('ds_impSaveOneBtn');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>กำลังบันทึก...</span>';
    }

    try {
        const userName = (STATE.user && (STATE.user.name || STATE.user.username)) || 'User';
        const res = await callApi('saveDailySummary', {
            project: STATE.currentProject,
            yearMonth: item.targetYearMonth,
            summaryData: {
                days: item.days || {},
                deduction: item.deduction || {},
                forfeitBooking: parseNonNegInt(item.forfeitBooking)
            },
            user: userName
        }, { silent: true });

        if (res && res.success) {
            _dailyImportState.isImporting = false;
            closeDailySummaryImportModal();
            showToast('สำเร็จ', `นำเข้าและบันทึกเดือน ${item.targetYearMonth} เรียบร้อยแล้ว`, 'success');
            await renderDailySummary(item.targetYearMonth);
        } else {
            showToast('ข้อผิดพลาด', (res && res.message) || 'นำเข้าไม่สำเร็จ', 'error');
        }
    } catch (e) {
        console.error('[saveImportedSheetDirectly]', e);
        showToast('ข้อผิดพลาด', e.message || 'นำเข้าไม่สำเร็จ', 'error');
    } finally {
        _dailyImportState.isImporting = false;
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i><span>นำเข้าและบันทึกทันที</span>';
        }
    }
}

async function saveAllImportedSheetsDirectly() {
    if (!STATE.currentProject || _dailyImportState.isImporting) return;
    const targets = _dailyImportState.sheets.filter(s => s.detectedYearMonth && s.populatedDays > 0);
    if (targets.length === 0) return;

    _dailyImportState.isImporting = true;
    const btn = document.getElementById('ds_impSaveAllBtn');
    const userName = (STATE.user && (STATE.user.name || STATE.user.username)) || 'User';
    let savedCount = 0;
    let lastMonth = _dailySummaryState.yearMonth;

    try {
        for (let i = 0; i < targets.length; i++) {
            const item = targets[i];
            if (btn) {
                btn.disabled = true;
                btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>กำลังบันทึก (${i + 1}/${targets.length})...</span>`;
            }
            const res = await callApi('saveDailySummary', {
                project: STATE.currentProject,
                yearMonth: item.targetYearMonth,
                summaryData: {
                    days: item.days || {},
                    deduction: item.deduction || {},
                    forfeitBooking: parseNonNegInt(item.forfeitBooking)
                },
                user: userName
            }, { silent: true });

            if (res && res.success) {
                savedCount++;
                lastMonth = item.targetYearMonth;
            }
        }

        _dailyImportState.isImporting = false;
        closeDailySummaryImportModal();
        showToast('สำเร็จ', `นำเข้าและบันทึกข้อมูลทั้งหมด ${savedCount}/${targets.length} เดือนเรียบร้อยแล้ว`, 'success');
        await renderDailySummary(lastMonth);
    } catch (e) {
        console.error('[saveAllImportedSheetsDirectly]', e);
        showToast('ข้อผิดพลาด', e.message || 'เกิดข้อผิดพลาดระหว่างนำเข้า', 'error');
    } finally {
        _dailyImportState.isImporting = false;
    }
}

window.renderDailySummary = renderDailySummary;
window.handleChangeDailySummaryMonth = handleChangeDailySummaryMonth;
window.handleDailySummaryDropdownChange = handleDailySummaryDropdownChange;
window.onDailySummaryCellInput = onDailySummaryCellInput;
window.onDailySummaryDeductionInput = onDailySummaryDeductionInput;
window.onDailySummaryForfeitInput = onDailySummaryForfeitInput;
window.onDailySummaryCellBlur = onDailySummaryCellBlur;
window.onDailySummaryKeyDown = onDailySummaryKeyDown;
window.saveDailySummary = saveDailySummary;
window.exportDailySummaryExcel = exportDailySummaryExcel;
window.triggerDailySummaryImport = triggerDailySummaryImport;
window.handleDailySummaryFileSelect = handleDailySummaryFileSelect;
window.closeDailySummaryImportModal = closeDailySummaryImportModal;
window.onDailyImportSheetChange = onDailyImportSheetChange;
window.onDailyImportMonthDropdownChange = onDailyImportMonthDropdownChange;
window.applyImportedSheetToEditor = applyImportedSheetToEditor;
window.saveImportedSheetDirectly = saveImportedSheetDirectly;
window.saveAllImportedSheetsDirectly = saveAllImportedSheetsDirectly;
