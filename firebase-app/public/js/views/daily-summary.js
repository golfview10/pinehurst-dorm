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

function computeDailySummaryTotals() {
    const { yearAD, monthIndex } = parseYearMonthParts(_dailySummaryState.yearMonth);
    const daysCount = getDaysInMonthAD(yearAD, monthIndex);

    const rowTotals = {};
    const colTotals = createEmptyColRecord();
    let grandTotal = 0;

    for (let day = 1; day <= daysCount; day++) {
        const dayKey = String(day);
        const rec = normalizeColRecord(_dailySummaryState.days[dayKey]);
        let rSum = 0;
        DAILY_SUMMARY_COLS.forEach(col => {
            const v = rec[col.key];
            colTotals[col.key] += v;
            rSum += v;
        });
        rowTotals[dayKey] = rSum;
        grandTotal += rSum;
    }

    const deduction = normalizeColRecord(_dailySummaryState.deduction);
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
    const forfeitBooking = parseNonNegInt(_dailySummaryState.forfeitBooking);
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
    const minYearBE = Math.min(currentYearBE - 3, yearBE - 1);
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
            <!-- Top Toolbar Card -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-5">
                <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <div class="flex flex-wrap items-center gap-2">
                            <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                                <i class="fa-solid fa-table-list text-base" aria-hidden="true"></i>
                            </div>
                            <h2 class="text-lg sm:text-xl font-bold text-gray-900">
                                สรุปยอดห้องประจำเดือน${escapeHtml(thaiMonthName)} ${yearBE}
                                <span class="text-emerald-600">(${escapeHtml(project)})</span>
                            </h2>
                            <span id="ds_dirtyBadge" class="${_dailySummaryState.isDirty ? '' : 'hidden'} px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                                ยังไม่บันทึก
                            </span>
                        </div>
                        <p class="text-xs text-gray-500 mt-1.5 flex items-center gap-2">
                            <i class="fa-regular fa-clock" aria-hidden="true"></i>
                            <span>${updatedInfo}</span>
                            ${_dailySummaryState.isLoading ? '<span class="text-emerald-600 font-medium"><i class="fa-solid fa-spinner fa-spin mr-1"></i>กำลังโหลด...</span>' : ''}
                        </p>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                        <!-- Month Navigation -->
                        <div class="inline-flex items-center bg-gray-50 border border-gray-200 rounded-xl p-1 gap-1">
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

                        <button type="button" id="ds_saveBtn" onclick="saveDailySummary()"
                            class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-1.5 transition ${_dailySummaryState.isDirty ? 'ring-2 ring-amber-400' : ''}">
                            <i class="fa-solid fa-floppy-disk" aria-hidden="true"></i>
                            <span>บันทึก</span>
                        </button>

                        <button type="button" onclick="exportDailySummaryExcel()"
                            class="px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition">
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
            btn.innerHTML = '<i class="fa-solid fa-floppy-disk" aria-hidden="true"></i><span>บันทึก</span>';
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
