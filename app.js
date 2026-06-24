// --- Apex Ledger Core Logic ---

document.addEventListener('DOMContentLoaded', () => {
  
  // --- Seed / Initial Database ---
  const DEFAULT_LEDGER_DATA = [
    {
      id: "row-1",
      slNo: 1,
      name: "Aarav Sharma",
      date: "2026-06-10",
      amount: 25000,
      interest: 500,
      status: "paid",
      paidAmount: 25500,
      remarks: "Settled in full via bank transfer"
    },
    {
      id: "row-2",
      slNo: 2,
      name: "Ishaan Verma",
      date: "2026-06-15",
      amount: 18000,
      interest: 360,
      status: "pending",
      paidAmount: 8000,
      remarks: "Interest paid, balance promised next week"
    },
    {
      id: "row-3",
      slNo: 3,
      name: "Meera Nair",
      date: "2026-06-18",
      amount: 40000,
      interest: 800,
      status: "pending",
      paidAmount: 0,
      remarks: "Pending cash collection"
    },
    {
      id: "row-4",
      slNo: 4,
      name: "Aditya Roy",
      date: "2026-06-20",
      amount: 12000,
      interest: 240,
      status: "paid",
      paidAmount: 12240,
      remarks: "Cleared early"
    }
  ];

  // --- App State ---
  let state = {
    ledger: [],
    isAdmin: false,
    theme: 'dark',
    activeTab: 'dashboard',
    preferences: {
      currency: '₹',
      defaultInterestRate: 2,
      autoSl: true
    },
    filters: {
      search: '',
      status: 'all',
      dateFrom: '',
      dateTo: ''
    }
  };

  // --- DOM Elements ---
  const elRowsContainer = document.getElementById('ledger-rows');
  const elBtnAddRow = document.getElementById('btn-add-row');
  const elEditLockIndicator = document.getElementById('edit-lock-indicator');
  const elUserRoleLabel = document.getElementById('user-role-label');
  const elUserStatusSub = document.getElementById('user-status-sub');
  const elAvatarIcon = document.getElementById('avatar-icon');
  
  // Auth Controls
  const elBtnAuthToggle = document.getElementById('btn-auth-toggle');
  const elAuthIcon = document.getElementById('auth-icon');
  const elAuthBtnText = document.getElementById('auth-btn-text');
  const elModalAuth = document.getElementById('modal-auth');
  const elCloseAuthModal = document.getElementById('close-auth-modal');
  const elBtnCancelAuth = document.getElementById('btn-cancel-auth');
  const elAuthForm = document.getElementById('auth-form');
  const elAdminPasswordInput = document.getElementById('admin-password');
  
  // Database Controls
  const elBtnBackupModal = document.getElementById('btn-backup-modal');
  const elModalBackup = document.getElementById('modal-backup');
  const elCloseBackupModal = document.getElementById('close-backup-modal');
  const elBtnExportDb = document.getElementById('btn-export-db');
  const elImportDbFile = document.getElementById('import-db-file');
  const elLabelUpload = document.getElementById('label-upload');
  const elFileNameLabel = document.getElementById('file-name-label');
  const elBtnResetDb = document.getElementById('btn-reset-db');
  
  // KPI Metrics
  const elKpiTotalCollection = document.getElementById('kpi-total-collection');
  const elKpiMonthlyCollection = document.getElementById('kpi-monthly-collection');
  const elKpiDailyCollection = document.getElementById('kpi-daily-collection');
  const elKpiPendingAmount = document.getElementById('kpi-pending-amount');
  const elKpiInterestEarned = document.getElementById('kpi-interest-earned');
  const elKpiPendingCount = document.getElementById('kpi-pending-count');
  const elKpiCurrentMonth = document.getElementById('kpi-current-month');
  const elKpiTodayDate = document.getElementById('kpi-today-date');

  // Search & Filters
  const elSearchInput = document.getElementById('search-input');
  const elFilterStatus = document.getElementById('filter-status');
  const elFilterDateFrom = document.getElementById('filter-date-from');
  const elFilterDateTo = document.getElementById('filter-date-to');
  const elBtnClearFilters = document.getElementById('btn-clear-filters');
  
  // Exports & Prints
  const elBtnExportExcel = document.getElementById('btn-export-excel');
  const elBtnExportPdf = document.getElementById('btn-export-pdf');
  const elBtnPrintRegister = document.getElementById('btn-print-register');

  // Table Summaries
  const elSummaryTotalAmount = document.getElementById('summary-total-amount');
  const elSummaryTotalInterest = document.getElementById('summary-total-interest');
  const elSummaryGrandTotal = document.getElementById('summary-grand-total');
  const elSummaryTotalPaid = document.getElementById('summary-total-paid');
  const elSummaryGrandBalance = document.getElementById('summary-grand-balance');

  // Navigation Items
  const elNavDashboard = document.getElementById('nav-dashboard');
  const elNavRegister = document.getElementById('nav-register');
  const elNavAnalytics = document.getElementById('nav-analytics');
  const elNavSettings = document.getElementById('nav-settings');
  
  // Views
  const elDashboardView = document.getElementById('dashboard-view');
  const elAnalyticsView = document.getElementById('analytics-view');
  const elSettingsView = document.getElementById('settings-view');

  // Settings Fields
  const elSetCurrency = document.getElementById('set-currency');
  const elSetInterestRate = document.getElementById('set-interest-rate');
  const elSetAutoSl = document.getElementById('set-auto-sl');
  const elBtnSaveSettings = document.getElementById('btn-save-settings');

  // Theme Trigger
  const elThemeToggle = document.getElementById('theme-toggle');

  // Toast Container
  const elToastContainer = document.getElementById('toast-container');

  // --- Initialize Application ---
  function init() {
    // 1. Theme Configuration
    const savedTheme = localStorage.getItem('apex_ledger_theme');
    if (savedTheme === 'light') {
      state.theme = 'light';
      document.body.classList.add('light-theme');
      updateThemeToggleIcon();
    }

    // 2. Authentication Recovery
    const adminSession = localStorage.getItem('apex_ledger_admin_session');
    if (adminSession === 'true') {
      state.isAdmin = true;
    }
    updateAuthUI();

    // 3. Preferences Recovery
    const savedPreferences = localStorage.getItem('apex_ledger_preferences');
    if (savedPreferences) {
      state.preferences = JSON.parse(savedPreferences);
    }
    loadPreferencesUI();

    // 4. Data Loading
    const savedData = localStorage.getItem('apex_ledger_database');
    if (savedData) {
      state.ledger = JSON.parse(savedData);
    } else {
      state.ledger = [...DEFAULT_LEDGER_DATA];
      localStorage.setItem('apex_ledger_database', JSON.stringify(state.ledger));
    }

    // 5. Render Initial Application Layout
    updateKpis();
    renderTable();
    renderAnalyticsCharts();
    
    // Set dynamic date labels in KPIs
    const dateObj = new Date();
    const currentMonthName = dateObj.toLocaleString('default', { month: 'long', year: 'numeric' });
    const todayStringStr = dateObj.toLocaleDateString('default', { day: 'numeric', month: 'short', year: 'numeric' });
    elKpiCurrentMonth.textContent = currentMonthName;
    elKpiTodayDate.textContent = todayStringStr;

    // Load Lucide Icons
    lucide.createIcons();
    
    showToast('info', 'System ready. Welomed in Guest Mode.');
  }

  // --- Render Functions ---

  function renderTable() {
    elRowsContainer.innerHTML = '';
    
    const filteredRows = getFilteredLedger();
    
    if (filteredRows.length === 0) {
      const emptyTr = document.createElement('tr');
      emptyTr.innerHTML = `
        <td colspan="11" style="text-align: center; padding: 32px; color: var(--text-muted);">
          <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
            <i data-lucide="inbox" style="width: 32px; height: 32px;"></i>
            <span>No transactions matching filter options found.</span>
          </div>
        </td>
      `;
      elRowsContainer.appendChild(emptyTr);
      lucide.createIcons({attrs: {class: 'size-6'}});
      updateSummaryFooter([]);
      return;
    }

    filteredRows.forEach((row, index) => {
      const tr = document.createElement('tr');
      tr.id = row.id;
      
      // Auto classes if new
      if (row.isNew) {
        tr.classList.add('ledger-row-new');
        delete row.isNew; // Remove flag so it doesn't animate again
      }

      const total = Number(row.amount || 0) + Number(row.interest || 0);
      const balance = total - Number(row.paidAmount || 0);
      const formattedTotal = formatCurrency(total);
      const formattedBalance = formatCurrency(balance);
      const isSettled = balance <= 0;

      tr.innerHTML = `
        <td class="col-sl">
          <input type="text" class="td-input" data-field="slNo" value="${row.slNo}" ${state.isAdmin ? '' : 'disabled'}>
        </td>
        <td class="col-name">
          <input type="text" class="td-input" data-field="name" value="${row.name}" placeholder="Full Name" ${state.isAdmin ? '' : 'disabled'}>
        </td>
        <td class="col-date">
          <input type="date" class="td-input" data-field="date" value="${row.date}" ${state.isAdmin ? '' : 'disabled'}>
        </td>
        <td class="col-amount">
          <input type="number" step="0.01" class="td-input" data-field="amount" value="${row.amount}" placeholder="0.00" ${state.isAdmin ? '' : 'disabled'}>
        </td>
        <td class="col-interest">
          <input type="number" step="0.01" class="td-input" data-field="interest" value="${row.interest}" placeholder="0.00" ${state.isAdmin ? '' : 'disabled'}>
        </td>
        <td class="col-total">
          <span class="col-total-val">${formattedTotal}</span>
        </td>
        <td class="col-status">
          <select class="status-pill-select ${row.status}" data-field="status" ${state.isAdmin ? '' : 'disabled'}>
            <option value="pending" ${row.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="paid" ${row.status === 'paid' ? 'selected' : ''}>Paid</option>
          </select>
        </td>
        <td class="col-paid">
          <input type="number" step="0.01" class="td-input" data-field="paidAmount" value="${row.paidAmount}" placeholder="0.00" ${state.isAdmin ? '' : 'disabled'}>
        </td>
        <td class="col-balance">
          <span class="col-balance-val ${isSettled ? 'settled' : ''}">${formattedBalance}</span>
        </td>
        <td class="col-remarks">
          <input type="text" class="td-input" data-field="remarks" value="${row.remarks || ''}" placeholder="Add remarks..." ${state.isAdmin ? '' : 'disabled'}>
        </td>
        <td class="col-actions">
          <button class="btn-row-delete" title="Delete record" data-id="${row.id}" ${state.isAdmin ? '' : 'disabled'}>
            <i data-lucide="trash-2"></i>
          </button>
        </td>
      `;

      // Cell Edit Bindings
      tr.querySelectorAll('.td-input, .status-pill-select').forEach(element => {
        element.addEventListener('change', (e) => {
          const field = e.target.getAttribute('data-field');
          let val = e.target.value;
          
          if (['amount', 'interest', 'paidAmount', 'slNo'].includes(field)) {
            val = Number(val) || 0;
          }

          updateLedgerRow(row.id, field, val);
        });

        // Enter key moves down or saves
        element.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.target.blur();
          }
        });
      });

      // Delete Row Button Action
      tr.querySelector('.btn-row-delete').addEventListener('click', () => {
        deleteLedgerRow(row.id);
      });

      elRowsContainer.appendChild(tr);
    });

    // Load icons inside table
    lucide.createIcons();
    
    // Update Summaries based on active filtered rows
    updateSummaryFooter(filteredRows);
  }

  function updateSummaryFooter(filteredRows) {
    let totAmt = 0;
    let totInt = 0;
    let grandTot = 0;
    let totPaid = 0;
    let grandBal = 0;

    filteredRows.forEach(row => {
      const amt = Number(row.amount || 0);
      const interest = Number(row.interest || 0);
      const paid = Number(row.paidAmount || 0);
      const rowTotal = amt + interest;
      const rowBal = rowTotal - paid;

      totAmt += amt;
      totInt += interest;
      grandTot += rowTotal;
      totPaid += paid;
      grandBal += rowBal;
    });

    elSummaryTotalAmount.textContent = formatCurrency(totAmt);
    elSummaryTotalInterest.textContent = formatCurrency(totInt);
    elSummaryGrandTotal.textContent = formatCurrency(grandTot);
    elSummaryTotalPaid.textContent = formatCurrency(totPaid);
    elSummaryGrandBalance.textContent = formatCurrency(grandBal);
  }

  function updateKpis() {
    const today = getTodayDateStr();
    const currentMonth = today.substring(0, 7); // "YYYY-MM"

    let totalCollection = 0;
    let monthlyCollection = 0;
    let dailyCollection = 0;
    let totalPending = 0;
    let totalInterest = 0;
    let pendingCount = 0;

    state.ledger.forEach(row => {
      const amt = Number(row.amount || 0);
      const interest = Number(row.interest || 0);
      const paid = Number(row.paidAmount || 0);
      const rowTotal = amt + interest;
      const rowBal = rowTotal - paid;

      totalCollection += paid;
      totalInterest += interest;
      
      if (row.date) {
        if (row.date === today) {
          dailyCollection += paid;
        }
        if (row.date.substring(0, 7) === currentMonth) {
          monthlyCollection += paid;
        }
      }

      if (row.status === 'pending' || rowBal > 0) {
        totalPending += rowBal;
        pendingCount++;
      }
    });

    elKpiTotalCollection.textContent = formatCurrency(totalCollection);
    elKpiMonthlyCollection.textContent = formatCurrency(monthlyCollection);
    elKpiDailyCollection.textContent = formatCurrency(dailyCollection);
    elKpiPendingAmount.textContent = formatCurrency(totalPending);
    elKpiInterestEarned.textContent = formatCurrency(totalInterest);
    
    elKpiPendingCount.textContent = `${pendingCount} active balance record${pendingCount !== 1 ? 's' : ''}`;
  }

  // --- Analytical Graphs (Custom SVG Engine) ---

  function renderAnalyticsCharts() {
    const elInflow = document.getElementById('monthly-inflow-chart');
    const elStatus = document.getElementById('status-distribution-chart');
    
    if (!elInflow || !elStatus) return;

    // 1. Monthly cash inflow data
    const monthlyTotals = {};
    state.ledger.forEach(row => {
      if (!row.date) return;
      const dateObj = new Date(row.date);
      const monthLabel = dateObj.toLocaleString('default', { month: 'short' });
      monthlyTotals[monthLabel] = (monthlyTotals[monthLabel] || 0) + Number(row.paidAmount || 0);
    });

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYearMonths = months.map(m => ({
      month: m,
      val: monthlyTotals[m] || 0
    }));

    const maxVal = Math.max(...currentYearMonths.map(m => m.val), 5000); // at least 5000 scale
    
    let barsHtml = '';
    const chartW = 420;
    const chartH = 180;
    const padX = 35;
    const padY = 20;
    const barSpacing = (chartW - padX * 2) / 12;

    currentYearMonths.forEach((data, index) => {
      const x = padX + index * barSpacing + (barSpacing - 18) / 2;
      const height = (data.val / maxVal) * (chartH - padY * 2);
      const y = chartH - padY - height;

      barsHtml += `
        <!-- Bar -->
        <rect class="chart-bar" x="${x}" y="${y}" width="18" height="${height}" rx="3">
          <title>${data.month}: ${formatCurrency(data.val)}</title>
        </rect>
        <!-- X Axis Label -->
        <text class="chart-axis-text" x="${x + 9}" y="${chartH - 4}" text-anchor="middle">${data.month}</text>
      `;
    });

    elInflow.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${chartW} ${chartH}">
        <defs>
          <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent-emerald)" />
            <stop offset="100%" stop-color="var(--accent-emerald)" stop-opacity="0" />
          </linearGradient>
        </defs>
        
        <!-- Y Axis Grid Lines -->
        <line class="chart-grid-line" x1="${padX}" y1="${padY}" x2="${chartW - padX}" y2="${padY}" />
        <text class="chart-axis-text" x="${padX - 8}" y="${padY + 4}" text-anchor="end">${formatCompact(maxVal)}</text>
        
        <line class="chart-grid-line" x1="${padX}" y1="${chartH / 2}" x2="${chartW - padX}" y2="${chartH / 2}" />
        <text class="chart-axis-text" x="${padX - 8}" y="${chartH / 2 + 4}" text-anchor="end">${formatCompact(maxVal / 2)}</text>
        
        <line class="chart-grid-line" x1="${padX}" y1="${chartH - padY}" x2="${chartW - padX}" y2="${chartH - padY}" />
        <text class="chart-axis-text" x="${padX - 8}" y="${chartH - padY + 4}" text-anchor="end">0</text>
        
        ${barsHtml}
      </svg>
    `;

    // 2. Status Distribution (Paid vs Pending) donut chart
    let paidCount = 0;
    let pendingCount = 0;
    
    state.ledger.forEach(row => {
      if (row.status === 'paid') paidCount++;
      else pendingCount++;
    });

    const totalCount = paidCount + pendingCount;
    const paidPct = totalCount > 0 ? (paidCount / totalCount) * 100 : 100;
    const pendingPct = totalCount > 0 ? (pendingCount / totalCount) * 100 : 0;
    
    // Donut SVG parameters
    const r = 30;
    const circ = 2 * Math.PI * r;
    const paidDash = (paidPct / 100) * circ;
    const pendingDash = circ - paidDash;

    elStatus.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 160 160" style="max-height: 180px;">
        <circle cx="80" cy="80" r="${r}" fill="none" stroke="var(--bg-tertiary)" stroke-width="8" />
        
        <!-- Paid slice -->
        <circle cx="80" cy="80" r="${r}" class="donut-segment segment-paid" 
                stroke-dasharray="${paidDash} ${circ}" 
                stroke-dashoffset="0" 
                transform="rotate(-90 80 80)"/>
                
        <!-- Pending slice -->
        <circle cx="80" cy="80" r="${r}" class="donut-segment segment-pending" 
                stroke-dasharray="${pendingDash} ${circ}" 
                stroke-dashoffset="-${paidDash}" 
                transform="rotate(-90 80 80)"/>
                
        <!-- Inner status labels -->
        <text x="80" y="75" text-anchor="middle" font-weight="700" fill="var(--text-primary)" font-size="12">${totalCount} Total</text>
        <text x="80" y="92" text-anchor="middle" font-size="8" fill="var(--text-muted)">RECORDS</text>
        
        <!-- Legend labels -->
        <text x="10" y="145" font-size="8" fill="var(--accent-emerald)" font-weight="700">● Paid: ${paidCount} (${Math.round(paidPct)}%)</text>
        <text x="90" y="145" font-size="8" fill="var(--accent-gold)" font-weight="700">● Pending: ${pendingCount} (${Math.round(pendingPct)}%)</text>
      </svg>
    `;
  }

  // --- Ledger State Mutations ---

  function updateLedgerRow(id, field, value) {
    const rowIndex = state.ledger.findIndex(row => row.id === id);
    if (rowIndex === -1) return;

    const row = { ...state.ledger[rowIndex] };
    row[field] = value;

    // Excel Auto Calculations
    if (field === 'amount' || field === 'interest') {
      const amt = Number(row.amount || 0);
      const interest = Number(row.interest || 0);
      
      // Auto calculate totals
      const newTotal = amt + interest;
      
      // If paid was previously matching total, keep it synced
      if (row.status === 'paid' && Number(row.paidAmount) === (Number(state.ledger[rowIndex].amount) + Number(state.ledger[rowIndex].interest))) {
        row.paidAmount = newTotal;
      }
    }

    if (field === 'status') {
      if (value === 'paid') {
        // Automatically set paidAmount to Grand Row Total if not filled
        const total = Number(row.amount || 0) + Number(row.interest || 0);
        if (Number(row.paidAmount || 0) === 0) {
          row.paidAmount = total;
        }
      } else {
        // Status pending: if fully paid, empty paidAmount or reset
        const total = Number(row.amount || 0) + Number(row.interest || 0);
        if (Number(row.paidAmount || 0) === total) {
          row.paidAmount = 0;
        }
      }
    }

    if (field === 'paidAmount') {
      const total = Number(row.amount || 0) + Number(row.interest || 0);
      const paid = Number(value || 0);
      if (paid >= total && total > 0) {
        row.status = 'paid';
      } else {
        row.status = 'pending';
      }
    }

    state.ledger[rowIndex] = row;
    saveDatabase();
    
    // UI update
    updateKpis();
    updateSummaryFooter(getFilteredLedger());
    
    // Update calculations in DOM directly without full re-render for smooth experience
    const tr = document.getElementById(id);
    if (tr) {
      const total = Number(row.amount || 0) + Number(row.interest || 0);
      const balance = total - Number(row.paidAmount || 0);
      
      tr.querySelector('.col-total-val').textContent = formatCurrency(total);
      
      const balanceValSpan = tr.querySelector('.col-balance-val');
      balanceValSpan.textContent = formatCurrency(balance);
      if (balance <= 0) {
        balanceValSpan.classList.add('settled');
      } else {
        balanceValSpan.classList.remove('settled');
      }

      // Sync status color
      const statusSelect = tr.querySelector('[data-field="status"]');
      statusSelect.className = `status-pill-select ${row.status}`;
      statusSelect.value = row.status;

      // Sync paid amount visual
      const paidInput = tr.querySelector('[data-field="paidAmount"]');
      paidInput.value = row.paidAmount;
    }

    renderAnalyticsCharts();
  }

  function addLedgerRow() {
    if (!state.isAdmin) {
      showToast('error', 'Authentication required. Log in as Admin to add rows.');
      return;
    }

    // Auto S.L. calculation
    let nextSl = 1;
    if (state.preferences.autoSl && state.ledger.length > 0) {
      const sls = state.ledger.map(r => Number(r.slNo) || 0);
      nextSl = Math.max(...sls) + 1;
    }

    // Auto default Interest calculation based on user interest rate settings
    const defaultInterestRate = Number(state.preferences.defaultInterestRate || 0);
    
    const newRowObj = {
      id: `row-${Date.now()}`,
      slNo: nextSl,
      name: '',
      date: getTodayDateStr(),
      amount: 0,
      interest: 0,
      status: 'pending',
      paidAmount: 0,
      remarks: '',
      isNew: true
    };

    state.ledger.push(newRowObj);
    saveDatabase();
    
    updateKpis();
    renderTable();
    renderAnalyticsCharts();
    
    // Auto focus on the Name field of the new row
    const newRowTr = document.getElementById(newRowObj.id);
    if (newRowTr) {
      const nameInput = newRowTr.querySelector('input[data-field="name"]');
      if (nameInput) nameInput.focus();
    }
    
    showToast('success', `Added serial row #${nextSl}`);
  }

  function deleteLedgerRow(id) {
    if (!state.isAdmin) {
      showToast('error', 'Authentication required. Log in as Admin.');
      return;
    }

    const index = state.ledger.findIndex(row => row.id === id);
    if (index === -1) return;

    const row = state.ledger[index];
    state.ledger.splice(index, 1);
    saveDatabase();

    updateKpis();
    renderTable();
    renderAnalyticsCharts();
    
    showToast('info', `Deleted row serial #${row.slNo}`);
  }

  function saveDatabase() {
    localStorage.setItem('apex_ledger_database', JSON.stringify(state.ledger));
  }

  // --- Auth Logic ---

  function toggleAuth() {
    if (state.isAdmin) {
      // Log out
      state.isAdmin = false;
      localStorage.setItem('apex_ledger_admin_session', 'false');
      updateAuthUI();
      renderTable();
      updateBackupModalButtons();
      showToast('info', 'Logged out. Access restricted to Guest Mode.');
    } else {
      // Open Login Modal
      openModal(elModalAuth);
      elAdminPasswordInput.focus();
    }
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const pw = elAdminPasswordInput.value;
    
    if (pw === 'admin123') {
      state.isAdmin = true;
      localStorage.setItem('apex_ledger_admin_session', 'true');
      
      closeModal(elModalAuth);
      elAdminPasswordInput.value = '';
      
      updateAuthUI();
      renderTable();
      updateBackupModalButtons();
      showToast('success', 'Logged in as Administrator. Database editing unlocked.');
    } else {
      showToast('error', 'Invalid password. Try "admin123".');
      elAdminPasswordInput.select();
    }
  }

  function updateAuthUI() {
    if (state.isAdmin) {
      // Admin Active UI
      elBtnAddRow.removeAttribute('disabled');
      
      elBtnAuthToggle.classList.add('admin-active');
      elAuthIcon.setAttribute('data-lucide', 'log-out');
      elAuthBtnText.textContent = 'Admin Logout';
      
      elUserRoleLabel.textContent = 'Administrator';
      elUserStatusSub.textContent = 'Full Database Access';
      elAvatarIcon.textContent = 'A';
      elAvatarIcon.classList.add('admin-active');
      
      elEditLockIndicator.className = 'status-indicator success';
      elEditLockIndicator.innerHTML = '<i data-lucide="unlock" class="size-4"></i> Admin Mode - Cell Editing Unlocked';
    } else {
      // Guest Mode UI
      elBtnAddRow.setAttribute('disabled', 'true');
      
      elBtnAuthToggle.classList.remove('admin-active');
      elAuthIcon.setAttribute('data-lucide', 'log-in');
      elAuthBtnText.textContent = 'Admin Login';
      
      elUserRoleLabel.textContent = 'Guest Mode';
      elUserStatusSub.textContent = 'Read-Only';
      elAvatarIcon.textContent = 'G';
      elAvatarIcon.classList.remove('admin-active');
      
      elEditLockIndicator.className = 'status-indicator warning';
      elEditLockIndicator.innerHTML = '<i data-lucide="lock" class="size-4"></i> Guest Mode (Read-Only) - Log in to edit';
    }
    
    // Reload Icons
    lucide.createIcons();
  }

  // --- Settings Logic ---

  function loadPreferencesUI() {
    elSetCurrency.value = state.preferences.currency || '₹';
    elSetInterestRate.value = state.preferences.defaultInterestRate || 2;
    elSetAutoSl.checked = state.preferences.autoSl !== false;
  }

  function enableSettingsSave() {
    elBtnSaveSettings.removeAttribute('disabled');
  }

  function saveSettings() {
    state.preferences.currency = elSetCurrency.value || '₹';
    state.preferences.defaultInterestRate = Number(elSetInterestRate.value) || 0;
    state.preferences.autoSl = elSetAutoSl.checked;

    localStorage.setItem('apex_ledger_preferences', JSON.stringify(state.preferences));
    elBtnSaveSettings.setAttribute('disabled', 'true');
    
    // Trigger update on tables & totals for currency display
    renderTable();
    updateKpis();
    showToast('success', 'Application settings saved successfully.');
  }

  // --- Filtering & Search ---

  function getFilteredLedger() {
    return state.ledger.filter(row => {
      // 1. Search Query
      const q = state.filters.search.toLowerCase();
      const matchSearch = q === '' || 
        String(row.slNo).includes(q) ||
        (row.name && row.name.toLowerCase().includes(q)) ||
        (row.remarks && row.remarks.toLowerCase().includes(q));

      // 2. Status Match
      const matchStatus = state.filters.status === 'all' || row.status === state.filters.status;

      // 3. Date Range Match
      let matchDate = true;
      if (row.date) {
        if (state.filters.dateFrom && row.date < state.filters.dateFrom) matchDate = false;
        if (state.filters.dateTo && row.date > state.filters.dateTo) matchDate = false;
      } else {
        if (state.filters.dateFrom || state.filters.dateTo) matchDate = false;
      }

      return matchSearch && matchStatus && matchDate;
    });
  }

  function handleFilterChange() {
    state.filters.search = elSearchInput.value;
    state.filters.status = elFilterStatus.value;
    state.filters.dateFrom = elFilterDateFrom.value;
    state.filters.dateTo = elFilterDateTo.value;
    
    renderTable();
  }

  function clearFilters() {
    elSearchInput.value = '';
    elFilterStatus.value = 'all';
    elFilterDateFrom.value = '';
    elFilterDateTo.value = '';
    
    state.filters = {
      search: '',
      status: 'all',
      dateFrom: '',
      dateTo: ''
    };

    renderTable();
    showToast('info', 'Filters reset to defaults.');
  }

  // --- Themes Toggling ---

  function toggleTheme() {
    if (state.theme === 'dark') {
      state.theme = 'light';
      document.body.classList.add('light-theme');
      localStorage.setItem('apex_ledger_theme', 'light');
      showToast('info', 'Switched to Light Theme.');
    } else {
      state.theme = 'dark';
      document.body.classList.remove('light-theme');
      localStorage.setItem('apex_ledger_theme', 'dark');
      showToast('info', 'Switched to Dark Theme.');
    }
    updateThemeToggleIcon();
  }

  function updateThemeToggleIcon() {
    const icon = elThemeToggle.querySelector('.theme-icon');
    if (state.theme === 'light') {
      icon.setAttribute('data-lucide', 'sun');
    } else {
      icon.setAttribute('data-lucide', 'moon');
    }
    lucide.createIcons();
  }

  // --- Modal Logic ---

  function openModal(modalEl) {
    modalEl.classList.add('active');
  }

  function closeModal(modalEl) {
    modalEl.classList.remove('active');
  }

  function updateBackupModalButtons() {
    if (state.isAdmin) {
      elBtnResetDb.removeAttribute('disabled');
    } else {
      elBtnResetDb.setAttribute('disabled', 'true');
    }
  }

  // --- Backup & Restore (JSON Engine) ---

  function downloadBackup() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.ledger, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    
    const today = new Date().toISOString().slice(0, 10);
    downloadAnchor.setAttribute("download", `apex_ledger_backup_${today}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('success', 'Backup exported successfully.');
  }

  function handleBackupImport(e) {
    const file = e.target.files[0];
    if (!file) return;

    elFileNameLabel.textContent = file.name;

    const reader = new FileReader();
    reader.onload = function(evt) {
      try {
        const parsed = JSON.parse(evt.target.result);
        
        // Simple structural validation
        if (Array.isArray(parsed)) {
          state.ledger = parsed;
          saveDatabase();
          updateKpis();
          renderTable();
          renderAnalyticsCharts();
          closeModal(elModalBackup);
          elFileNameLabel.textContent = 'No file selected';
          elImportDbFile.value = '';
          showToast('success', `Successfully imported ${parsed.length} database records.`);
        } else {
          showToast('error', 'Invalid file layout. Must be a JSON array.');
        }
      } catch (err) {
        showToast('error', 'Error parsing JSON file.');
      }
    };
    reader.readAsText(file);
  }

  function resetDbToDefault() {
    if (!state.isAdmin) return;
    
    if (confirm('Are you sure you want to restore original demonstration template transactions? Current inputs will be completely replaced.')) {
      state.ledger = [...DEFAULT_LEDGER_DATA];
      saveDatabase();
      updateKpis();
      renderTable();
      renderAnalyticsCharts();
      closeModal(elModalBackup);
      showToast('info', 'Database reset to default setup.');
    }
  }

  // --- Document Exports (Excel & PDF CDNs) ---

  function exportToExcel() {
    if (typeof XLSX === 'undefined') {
      showToast('error', 'Excel library (SheetJS) is loading. Please wait a second.');
      return;
    }

    try {
      const dataToExport = getFilteredLedger().map(row => {
        const total = Number(row.amount || 0) + Number(row.interest || 0);
        const balance = total - Number(row.paidAmount || 0);
        return {
          "S.L. No": row.slNo,
          "Person Name": row.name || 'Unnamed',
          "Date": row.date || '',
          "Amount (₹)": Number(row.amount || 0),
          "Interest (₹)": Number(row.interest || 0),
          "Total Amount (₹)": total,
          "Status": row.status.toUpperCase(),
          "Paid Amount (₹)": Number(row.paidAmount || 0),
          "Balance Outstanding (₹)": balance,
          "Remarks": row.remarks || ''
        };
      });

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Transactions Register");
      
      const fileName = `Ledger_Register_${new Date().toISOString().slice(0, 10)}.xlsx`;
      XLSX.writeFile(wb, fileName);
      showToast('success', `Exported register to ${fileName}`);
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to generate Excel file.');
    }
  }

  function exportToPdf() {
    if (typeof html2pdf === 'undefined') {
      showToast('error', 'PDF generator library is loading. Please wait a second.');
      return;
    }

    showToast('info', 'Generating PDF report. Please wait...');
    
    // Temporarily apply clean layouts or target printable container
    const element = document.getElementById('dashboard-view');
    
    const opt = {
      margin:       0.3,
      filename:     `Ledger_Report_${new Date().toISOString().slice(0, 10)}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'landscape' }
    };

    html2pdf().set(opt).from(element).save()
      .then(() => {
        showToast('success', 'PDF document downloaded.');
      })
      .catch(err => {
        console.error(err);
        showToast('error', 'Error rendering PDF.');
      });
  }

  function printRegister() {
    window.print();
  }

  // --- Toast System ---

  function showToast(type, message) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-octagon';
    if (type === 'warning') iconName = 'alert-triangle';

    toast.innerHTML = `
      <div class="toast-icon">
        <i data-lucide="${iconName}" class="size-5"></i>
      </div>
      <div class="toast-message">${message}</div>
    `;

    elToastContainer.appendChild(toast);
    lucide.createIcons();

    // Trigger transition Reflow
    setTimeout(() => {
      toast.classList.add('show');
    }, 10);

    // Fade out and remove
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3500);
  }

  // --- Helper Functions ---

  function formatCurrency(val) {
    const num = Number(val) || 0;
    return `${state.preferences.currency} ${num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  function formatCompact(val) {
    const num = Number(val) || 0;
    if (num >= 10000000) return `${state.preferences.currency} ${(num/10000000).toFixed(1)}Cr`;
    if (num >= 100000) return `${state.preferences.currency} ${(num/100000).toFixed(1)}L`;
    if (num >= 1000) return `${state.preferences.currency} ${(num/1000).toFixed(1)}k`;
    return `${state.preferences.currency} ${num}`;
  }

  function getTodayDateStr() {
    return new Date().toISOString().split('T')[0];
  }

  // --- Navigation & Routing ---

  function switchTab(tabId) {
    state.activeTab = tabId;
    
    // Clear styles
    elNavDashboard.classList.remove('active');
    elNavRegister.classList.remove('active');
    elNavAnalytics.classList.remove('active');
    elNavSettings.classList.remove('active');
    
    elDashboardView.classList.add('hidden');
    elAnalyticsView.classList.add('hidden');
    elSettingsView.classList.add('hidden');
    
    // Clear specific filters layout adjustments
    const elTableCard = document.querySelector('.table-card');
    const elKpiGrid = document.querySelector('.kpi-grid');
    const elControlsPanel = document.querySelector('.controls-panel');
    
    elKpiGrid.style.display = 'grid';
    elControlsPanel.style.display = 'flex';
    
    if (tabId === 'dashboard') {
      elNavDashboard.classList.add('active');
      elDashboardView.classList.remove('hidden');
    } else if (tabId === 'register') {
      elNavRegister.classList.add('active');
      elDashboardView.classList.remove('hidden');
      
      // Hide KPIs and Filters for a spreadsheet-only view
      elKpiGrid.style.display = 'none';
      elControlsPanel.style.display = 'none';
    } else if (tabId === 'analytics') {
      elNavAnalytics.classList.add('active');
      elAnalyticsView.classList.remove('hidden');
      renderAnalyticsCharts();
    } else if (tabId === 'settings') {
      elNavSettings.classList.add('active');
      elSettingsView.classList.remove('hidden');
      loadPreferencesUI();
    }
  }

  // --- Event Bindings ---

  // Main Add Row Event
  elBtnAddRow.addEventListener('click', addLedgerRow);

  // Authentication Dialog Bindings
  elBtnAuthToggle.addEventListener('click', toggleAuth);
  elCloseAuthModal.addEventListener('click', () => closeModal(elModalAuth));
  elBtnCancelAuth.addEventListener('click', () => closeModal(elModalAuth));
  elAuthForm.addEventListener('submit', handleLoginSubmit);

  // Database Backup Modal Dialog Bindings
  elBtnBackupModal.addEventListener('click', () => {
    updateBackupModalButtons();
    openModal(elModalBackup);
  });
  elCloseBackupModal.addEventListener('click', () => closeModal(elModalBackup));
  elBtnExportDb.addEventListener('click', downloadBackup);
  elImportDbFile.addEventListener('change', handleBackupImport);
  elBtnResetDb.addEventListener('click', resetDbToDefault);

  // Filter Event Listeners
  elSearchInput.addEventListener('input', handleFilterChange);
  elFilterStatus.addEventListener('change', handleFilterChange);
  elFilterDateFrom.addEventListener('change', handleFilterChange);
  elFilterDateTo.addEventListener('change', handleFilterChange);
  elBtnClearFilters.addEventListener('click', clearFilters);

  // Theme Toggle Button
  elThemeToggle.addEventListener('click', toggleTheme);

  // Document Export Buttons
  elBtnExportExcel.addEventListener('click', exportToExcel);
  elBtnExportPdf.addEventListener('click', exportToPdf);
  elBtnPrintRegister.addEventListener('click', printRegister);

  // Navigation Panel Trigger Links
  elNavDashboard.addEventListener('click', (e) => { e.preventDefault(); switchTab('dashboard'); });
  elNavRegister.addEventListener('click', (e) => { e.preventDefault(); switchTab('register'); });
  elNavAnalytics.addEventListener('click', (e) => { e.preventDefault(); switchTab('analytics'); });
  elNavSettings.addEventListener('click', (e) => { e.preventDefault(); switchTab('settings'); });

  // Settings Change Listener
  elSetCurrency.addEventListener('input', enableSettingsSave);
  elSetInterestRate.addEventListener('input', enableSettingsSave);
  elSetAutoSl.addEventListener('change', enableSettingsSave);
  elBtnSaveSettings.addEventListener('click', saveSettings);

  // Modal overlay click closing helpers
  window.addEventListener('click', (e) => {
    if (e.target === elModalAuth) closeModal(elModalAuth);
    if (e.target === elModalBackup) closeModal(elModalBackup);
  });

  // --- Run Init ---
  init();

});
