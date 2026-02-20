// State Management
const state = {
    habits: [],
    currentView: 'month',
    selectedHabitId: null
};

// DOM Elements
const habitForm = document.getElementById('habitForm');
const habitsList = document.getElementById('habitsList');
const calendarHeatmap = document.getElementById('calendarHeatmap');
const analyticsContainer = document.getElementById('analyticsContainer');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const viewButtons = document.querySelectorAll('.view-btn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadHabits();
    renderHabits();
    renderCalendar();
    renderAnalytics();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    habitForm.addEventListener('submit', handleAddHabit);
    editForm.addEventListener('submit', handleEditHabit);
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelEdit').addEventListener('click', closeModal);
    document.getElementById('deleteHabit').addEventListener('click', handleDeleteHabit);
    
    viewButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            viewButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.currentView = btn.dataset.view;
            renderCalendar();
        });
    });

    // Close modal on outside click
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeModal();
        }
    });
}

// Habit Management
function handleAddHabit(e) {
    e.preventDefault();
    const name = document.getElementById('habitName').value.trim();
    const color = document.getElementById('habitColor').value;

    if (!name) return;

    const habit = {
        id: Date.now().toString(),
        name: name,
        color: color,
        completions: {},
        createdAt: new Date().toISOString()
    };

    state.habits.push(habit);
    saveHabits();
    renderHabits();
    renderCalendar();
    renderAnalytics();
    
    habitForm.reset();
    document.getElementById('habitName').focus();
}

function handleEditHabit(e) {
    e.preventDefault();
    const habit = state.habits.find(h => h.id === state.selectedHabitId);
    if (!habit) return;

    habit.name = document.getElementById('editHabitName').value.trim();
    habit.color = document.getElementById('editHabitColor').value;

    saveHabits();
    renderHabits();
    renderCalendar();
    renderAnalytics();
    closeModal();
}

function handleDeleteHabit() {
    if (!confirm('Are you sure you want to delete this habit? This action cannot be undone.')) {
        return;
    }

    state.habits = state.habits.filter(h => h.id !== state.selectedHabitId);
    saveHabits();
    renderHabits();
    renderCalendar();
    renderAnalytics();
    closeModal();
}

function toggleHabitCompletion(habitId, date) {
    const habit = state.habits.find(h => h.id === habitId);
    if (!habit) return;

    const dateKey = formatDateKey(date);
    
    if (habit.completions[dateKey]) {
        delete habit.completions[dateKey];
    } else {
        habit.completions[dateKey] = true;
    }

    saveHabits();
    renderHabits();
    renderCalendar();
    renderAnalytics();
}

function openEditModal(habitId) {
    const habit = state.habits.find(h => h.id === habitId);
    if (!habit) return;

    state.selectedHabitId = habitId;
    document.getElementById('editHabitName').value = habit.name;
    
    // Populate color select
    const colorSelect = document.getElementById('editHabitColor');
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];
    colorSelect.innerHTML = colors.map(color => 
        `<option value="${color}" ${color === habit.color ? 'selected' : ''}>${getColorName(color)}</option>`
    ).join('');

    editModal.classList.add('show');
}

function closeModal() {
    editModal.classList.remove('show');
    state.selectedHabitId = null;
}

// Rendering Functions
function renderHabits() {
    if (state.habits.length === 0) {
        habitsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <p class="empty-message">No habits yet</p>
                <p class="empty-hint">Add your first habit to get started!</p>
            </div>
        `;
        return;
    }

    habitsList.innerHTML = state.habits.map(habit => {
        const stats = calculateHabitStats(habit);
        const today = new Date();
        const todayKey = formatDateKey(today);
        const isCompletedToday = habit.completions[todayKey] || false;

        return `
            <div class="habit-item">
                <div class="habit-header">
                    <div class="habit-title">
                        <div class="habit-color-indicator" style="background-color: ${habit.color};"></div>
                        <span class="habit-name">${escapeHtml(habit.name)}</span>
                    </div>
                    <div class="habit-actions">
                        <button class="btn btn-small btn-secondary" onclick="openEditModal('${habit.id}')">
                            ✏️ Edit
                        </button>
                        <button 
                            class="btn btn-small ${isCompletedToday ? 'btn-secondary' : 'btn-primary'}" 
                            onclick="toggleHabitCompletion('${habit.id}', new Date())"
                        >
                            ${isCompletedToday ? '✓ Completed' : '○ Complete Today'}
                        </button>
                    </div>
                </div>
                <div class="habit-stats">
                    <div class="stat-item">
                        <span class="stat-label">Streak</span>
                        <span class="stat-value ${stats.streak > 0 ? 'highlight' : ''}">${stats.streak} days</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">This Week</span>
                        <span class="stat-value">${stats.thisWeek}/${stats.totalDaysThisWeek}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">This Month</span>
                        <span class="stat-value">${stats.thisMonth}/${stats.totalDaysThisMonth}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Total</span>
                        <span class="stat-value">${stats.totalCompletions}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderCalendar() {
    if (state.habits.length === 0) {
        calendarHeatmap.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📅</div>
                <p class="empty-message">No habits to display</p>
                <p class="empty-hint">Add habits to see your heatmap</p>
            </div>
        `;
        return;
    }

    const days = state.currentView === 'year' ? 365 : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days + 1);
    startDate.setHours(0, 0, 0, 0);
    
    // Group completions by date across all habits
    const dateCompletions = {};
    state.habits.forEach(habit => {
        Object.keys(habit.completions).forEach(dateKey => {
            if (!dateCompletions[dateKey]) {
                dateCompletions[dateKey] = 0;
            }
            dateCompletions[dateKey]++;
        });
    });

    // Create calendar grid
    const gridHTML = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        const dateKey = formatDateKey(date);
        const completionCount = dateCompletions[dateKey] || 0;
        const level = getCompletionLevel(completionCount, state.habits.length);
        const isToday = isSameDay(date, today);
        
        const tooltip = `${formatDate(date)}\n${completionCount} ${completionCount === 1 ? 'habit' : 'habits'} completed`;
        
        gridHTML.push(`
            <div 
                class="calendar-day level-${level} ${completionCount > 0 ? 'has-data' : ''} ${isToday ? 'today' : ''}"
                title="${tooltip}"
                data-date="${dateKey}"
            ></div>
        `);
    }

    // Create grid with proper columns
    calendarHeatmap.innerHTML = `<div class="calendar-grid" style="grid-template-columns: repeat(7, 1fr);">${gridHTML.join('')}</div>`;
}

function renderAnalytics() {
    if (state.habits.length === 0) {
        analyticsContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📊</div>
                <p class="empty-message">No data yet</p>
                <p class="empty-hint">Complete habits to see your analytics</p>
            </div>
        `;
        return;
    }

    const analytics = calculateOverallAnalytics();

    analyticsContainer.innerHTML = `
        <div class="analytics-card">
            <div class="analytics-title">Total Habits</div>
            <div class="analytics-value">${state.habits.length}</div>
            <div class="analytics-description">Active habits tracked</div>
        </div>
        <div class="analytics-card">
            <div class="analytics-title">Total Completions</div>
            <div class="analytics-value">${analytics.totalCompletions}</div>
            <div class="analytics-description">All time completions</div>
        </div>
        <div class="analytics-card">
            <div class="analytics-title">Best Streak</div>
            <div class="analytics-value">${analytics.bestStreak}</div>
            <div class="analytics-description">Longest streak across all habits</div>
        </div>
        <div class="analytics-card">
            <div class="analytics-title">This Week</div>
            <div class="analytics-value">${analytics.thisWeekCompletionRate}%</div>
            <div class="analytics-description">Completion rate this week</div>
        </div>
        <div class="analytics-card">
            <div class="analytics-title">This Month</div>
            <div class="analytics-value">${analytics.thisMonthCompletionRate}%</div>
            <div class="analytics-description">Completion rate this month</div>
        </div>
        <div class="analytics-card">
            <div class="analytics-title">Most Consistent</div>
            <div class="analytics-value">${analytics.mostConsistentHabit || 'N/A'}</div>
            <div class="analytics-description">Highest completion rate</div>
        </div>
    `;
}

// Statistics Functions
function calculateHabitStats(habit) {
    const today = new Date();
    const completions = Object.keys(habit.completions);
    
    // Calculate streak
    let streak = 0;
    const checkDate = new Date(today);
    while (true) {
        const dateKey = formatDateKey(checkDate);
        if (habit.completions[dateKey]) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }

    // This week
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    let thisWeek = 0;
    let totalDaysThisWeek = 0;
    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        if (date <= today) {
            totalDaysThisWeek++;
            if (habit.completions[formatDateKey(date)]) {
                thisWeek++;
            }
        }
    }

    // This month
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    let thisMonth = 0;
    let totalDaysThisMonth = 0;
    const checkMonthDate = new Date(monthStart);
    while (checkMonthDate <= today && checkMonthDate.getMonth() === today.getMonth()) {
        totalDaysThisMonth++;
        if (habit.completions[formatDateKey(checkMonthDate)]) {
            thisMonth++;
        }
        checkMonthDate.setDate(checkMonthDate.getDate() + 1);
    }

    return {
        streak,
        thisWeek,
        totalDaysThisWeek,
        thisMonth,
        totalDaysThisMonth,
        totalCompletions: completions.length
    };
}

function calculateOverallAnalytics() {
    let totalCompletions = 0;
    let bestStreak = 0;
    let totalThisWeek = 0;
    let totalThisMonth = 0;
    let totalPossibleThisWeek = 0;
    let totalPossibleThisMonth = 0;
    let mostConsistentHabit = null;
    let highestRate = 0;

    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    state.habits.forEach(habit => {
        const stats = calculateHabitStats(habit);
        totalCompletions += stats.totalCompletions;
        bestStreak = Math.max(bestStreak, stats.streak);
        totalThisWeek += stats.thisWeek;
        totalThisMonth += stats.thisMonth;
        totalPossibleThisWeek += stats.totalDaysThisWeek;
        totalPossibleThisMonth += stats.totalDaysThisMonth;

        // Calculate consistency rate
        const rate = stats.totalCompletions > 0 ? 
            (stats.totalCompletions / Object.keys(habit.completions).length) * 100 : 0;
        if (rate > highestRate) {
            highestRate = rate;
            mostConsistentHabit = habit.name;
        }
    });

    const thisWeekCompletionRate = totalPossibleThisWeek > 0 ? 
        Math.round((totalThisWeek / totalPossibleThisWeek) * 100) : 0;
    const thisMonthCompletionRate = totalPossibleThisMonth > 0 ? 
        Math.round((totalThisMonth / totalPossibleThisMonth) * 100) : 0;

    return {
        totalCompletions,
        bestStreak,
        thisWeekCompletionRate,
        thisMonthCompletionRate,
        mostConsistentHabit
    };
}

function getCompletionLevel(count, totalHabits) {
    if (count === 0) return 0;
    if (totalHabits === 0) return 0;
    const percentage = (count / totalHabits) * 100;
    if (percentage >= 80) return 4;
    if (percentage >= 60) return 3;
    if (percentage >= 40) return 2;
    if (percentage > 0) return 1;
    return 0;
}

// Utility Functions
function formatDateKey(date) {
    return date.toISOString().split('T')[0];
}

function formatDate(date) {
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined 
    });
}

function isSameDay(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getColorName(color) {
    const colors = {
        '#6366f1': 'Blue',
        '#10b981': 'Green',
        '#f59e0b': 'Orange',
        '#ef4444': 'Red',
        '#8b5cf6': 'Purple',
        '#ec4899': 'Pink',
        '#06b6d4': 'Cyan',
        '#f97316': 'Amber'
    };
    return colors[color] || 'Blue';
}

// LocalStorage Functions
function saveHabits() {
    localStorage.setItem('habits', JSON.stringify(state.habits));
}

function loadHabits() {
    const saved = localStorage.getItem('habits');
    if (saved) {
        try {
            state.habits = JSON.parse(saved);
        } catch (e) {
            console.error('Error loading habits:', e);
            state.habits = [];
        }
    }
}

// Make functions available globally for onclick handlers
window.toggleHabitCompletion = toggleHabitCompletion;
window.openEditModal = openEditModal;
