// Analytics Page Module
window.AnalyticsPage = {
    render() {
        const container = document.getElementById('analytics-page');
        if (!container) return;

        const stats = this.calculateStats();

        container.innerHTML = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800 mb-2">Analytics</h1>
                <p class="text-gray-600">Track your productivity and progress</p>
            </div>

            <!-- Overview Stats -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div class="bg-white rounded-lg shadow-md p-6">
                    <h3 class="text-sm font-medium text-gray-600 mb-2">Completion Rate</h3>
                    <p class="text-3xl font-bold text-violet-600">${stats.completionRate}%</p>
                    <p class="text-sm text-gray-500 mt-1">${stats.completed} of ${stats.total} tasks</p>
                </div>
                
                <div class="bg-white rounded-lg shadow-md p-6">
                    <h3 class="text-sm font-medium text-gray-600 mb-2">Total Time Spent</h3>
                    <p class="text-3xl font-bold text-blue-600">${this.formatTime(stats.totalTime)}</p>
                    <p class="text-sm text-gray-500 mt-1">Across all tasks</p>
                </div>
                
                <div class="bg-white rounded-lg shadow-md p-6">
                    <h3 class="text-sm font-medium text-gray-600 mb-2">Average Task Time</h3>
                    <p class="text-3xl font-bold text-green-600">${this.formatTime(stats.avgTime)}</p>
                    <p class="text-sm text-gray-500 mt-1">Per completed task</p>
                </div>
            </div>

            <!-- Tasks by Status -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div class="bg-white rounded-lg shadow-md p-6">
                    <h3 class="text-lg font-semibold mb-4">Tasks by Status</h3>
                    <div class="space-y-3">
                        ${this.renderStatusBar('Pending', stats.pending, stats.total, 'bg-gray-400')}
                        ${this.renderStatusBar('In Progress', stats.inProgress, stats.total, 'bg-yellow-500')}
                        ${this.renderStatusBar('Completed', stats.completed, stats.total, 'bg-green-500')}
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow-md p-6">
                    <h3 class="text-lg font-semibold mb-4">Tasks by Priority</h3>
                    <div class="space-y-3">
                        ${this.renderStatusBar('High', stats.highPriority, stats.total, 'bg-red-500')}
                        ${this.renderStatusBar('Medium', stats.mediumPriority, stats.total, 'bg-yellow-500')}
                        ${this.renderStatusBar('Low', stats.lowPriority, stats.total, 'bg-green-500')}
                    </div>
                </div>
            </div>

            <!-- Tasks by Category -->
            <div class="bg-white rounded-lg shadow-md p-6 mb-8">
                <h3 class="text-lg font-semibold mb-4">Tasks by Category</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    ${this.renderCategoryStats(stats.byCategory)}
                </div>
            </div>

            <!-- Weekly Progress -->
            <div class="bg-white rounded-lg shadow-md p-6 mb-8">
                <h3 class="text-lg font-semibold mb-4">Weekly Progress</h3>
                <div class="space-y-3">
                    ${this.renderWeeklyProgress(stats.weeklyData)}
                </div>
            </div>

            <!-- Recent Completions -->
            <div class="bg-white rounded-lg shadow-md p-6">
                <h3 class="text-lg font-semibold mb-4">Recently Completed Tasks</h3>
                <div class="space-y-2">
                    ${this.renderRecentCompletions()}
                </div>
            </div>
        `;
    },

    calculateStats() {
        const tasks = tracker.tasks;
        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'completed').length;
        const inProgress = tasks.filter(t => t.status === 'in-progress').length;
        const pending = tasks.filter(t => t.status === 'pending').length;
        
        const highPriority = tasks.filter(t => t.priority === 'high').length;
        const mediumPriority = tasks.filter(t => t.priority === 'medium').length;
        const lowPriority = tasks.filter(t => t.priority === 'low').length;
        
        const totalTime = tasks.reduce((sum, t) => sum + (t.timeSpent || 0), 0);
        const completedTasks = tasks.filter(t => t.status === 'completed');
        const avgTime = completedTasks.length > 0 
            ? completedTasks.reduce((sum, t) => sum + (t.timeSpent || 0), 0) / completedTasks.length 
            : 0;
        
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        // Group by category
        const byCategory = {};
        tracker.categories.forEach(cat => {
            byCategory[cat] = {
                total: tasks.filter(t => t.category === cat).length,
                completed: tasks.filter(t => t.category === cat && t.status === 'completed').length
            };
        });
        
        // Weekly data (last 7 days)
        const weeklyData = this.getWeeklyData();
        
        return {
            total,
            completed,
            inProgress,
            pending,
            highPriority,
            mediumPriority,
            lowPriority,
            totalTime,
            avgTime,
            completionRate,
            byCategory,
            weeklyData
        };
    },

    getWeeklyData() {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        const weekData = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);
            
            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);
            
            const tasksCompleted = tracker.tasks.filter(t => {
                if (!t.completedAt) return false;
                const completedDate = new Date(t.completedAt);
                return completedDate >= date && completedDate < nextDate;
            }).length;
            
            weekData.push({
                day: days[date.getDay()],
                date: date.toLocaleDateString(),
                completed: tasksCompleted
            });
        }
        
        return weekData;
    },

    renderStatusBar(label, count, total, colorClass) {
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
        return `
            <div>
                <div class="flex justify-between text-sm mb-1">
                    <span class="font-medium text-gray-700">${label}</span>
                    <span class="text-gray-600">${count} (${percentage}%)</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="${colorClass} h-2 rounded-full transition-all duration-500" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    },

    renderCategoryStats(byCategory) {
        return Object.entries(byCategory).map(([category, data]) => {
            const percentage = data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0;
            return `
                <div class="bg-gray-50 rounded-lg p-4">
                    <h4 class="font-medium text-gray-800 mb-2">${category}</h4>
                    <p class="text-2xl font-bold text-violet-600 mb-1">${data.completed}/${data.total}</p>
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-violet-500 h-2 rounded-full" style="width: ${percentage}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    },

    renderWeeklyProgress(weeklyData) {
        const maxCompleted = Math.max(...weeklyData.map(d => d.completed), 1);
        
        return weeklyData.map(day => {
            const barHeight = (day.completed / maxCompleted) * 100;
            return `
                <div class="flex items-center gap-4">
                    <span class="text-sm font-medium text-gray-600 w-12">${day.day}</span>
                    <div class="flex-1 bg-gray-200 rounded-full h-8 relative">
                        <div class="bg-violet-500 h-8 rounded-full flex items-center justify-end pr-3 transition-all duration-500" 
                             style="width: ${barHeight}%">
                            ${day.completed > 0 ? `<span class="text-white text-sm font-medium">${day.completed}</span>` : ''}
                        </div>
                    </div>
                    <span class="text-xs text-gray-500 w-20">${day.date}</span>
                </div>
            `;
        }).join('');
    },

    renderRecentCompletions() {
        const recentCompleted = tracker.tasks
            .filter(t => t.status === 'completed' && t.completedAt)
            .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
            .slice(0, 10);
        
        if (recentCompleted.length === 0) {
            return '<p class="text-gray-400 text-center py-4">No completed tasks yet</p>';
        }
        
        return recentCompleted.map(task => {
            const completedDate = new Date(task.completedAt);
            const timeAgo = this.getTimeAgo(completedDate);
            
            return `
                <div class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div class="flex-1">
                        <p class="font-medium text-gray-800">${task.title}</p>
                        <p class="text-sm text-gray-500">${task.category} • ${timeAgo}</p>
                    </div>
                    <span class="text-green-500">✓</span>
                </div>
            `;
        }).join('');
    },

    formatTime(seconds) {
        if (seconds < 60) return `${seconds}s`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m`;
        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;
        return `${hours}h ${remainingMinutes}m`;
    },

    getTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);
        
        if (seconds < 60) return 'just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    }
};
