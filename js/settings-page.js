// Settings Page Module
window.SettingsPage = {
    render() {
        const container = document.getElementById('settings-page');
        if (!container) return;

        container.innerHTML = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800 mb-2">Settings</h1>
                <p class="text-gray-600">Customize your productivity tracker</p>
            </div>

            <!-- General Settings -->
            <div class="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 class="text-xl font-semibold mb-4">General Settings</h2>
                
                <div class="space-y-4">
                    <div class="flex items-center justify-between py-3 border-b border-gray-200">
                        <div>
                            <h3 class="font-medium text-gray-800">Enable Notifications</h3>
                            <p class="text-sm text-gray-600">Get notified about due dates and completed tasks</p>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" id="notificationsToggle" class="sr-only peer" 
                                ${tracker.settings.notifications ? 'checked' : ''}>
                            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-500"></div>
                        </label>
                    </div>
                    
                    <div class="flex items-center justify-between py-3 border-b border-gray-200">
                        <div>
                            <h3 class="font-medium text-gray-800">Sound Effects</h3>
                            <p class="text-sm text-gray-600">Play sound when timer completes</p>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" id="soundToggle" class="sr-only peer" 
                                ${tracker.settings.soundEnabled ? 'checked' : ''}>
                            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-500"></div>
                        </label>
                    </div>
                </div>
            </div>

            <!-- Pomodoro Settings -->
            <div class="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 class="text-xl font-semibold mb-4">Pomodoro Timer Settings</h2>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Work Duration (minutes)</label>
                        <input type="number" id="pomodoroLength" min="1" max="60" 
                            value="${tracker.settings.pomodoroLength}"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Short Break (minutes)</label>
                        <input type="number" id="shortBreak" min="1" max="30" 
                            value="${tracker.settings.shortBreak}"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Long Break (minutes)</label>
                        <input type="number" id="longBreak" min="1" max="60" 
                            value="${tracker.settings.longBreak}"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                    </div>
                </div>
                
                <button onclick="SettingsPage.saveTimerSettings()" 
                    class="mt-4 bg-violet-500 hover:bg-violet-600 focus:outline-2 focus:outline-offset-2 focus:outline-violet-500 active:bg-violet-700 text-white px-6 py-2 rounded-lg font-medium transition">
                    Save Timer Settings
                </button>
            </div>

            <!-- Categories Management -->
            <div class="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 class="text-xl font-semibold mb-4">Task Categories</h2>
                
                <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2 mb-4">
                    <input type="text" id="newCategory" placeholder="New category name..." 
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                    <button onclick="SettingsPage.addCategory()" 
                        class="w-full sm:w-auto bg-violet-500 hover:bg-violet-600 focus:outline-2 focus:outline-offset-2 focus:outline-violet-500 active:bg-violet-700 text-white px-6 py-2 rounded-lg font-medium transition whitespace-nowrap">
                        Add Category
                    </button>
                </div>
                
                <div class="flex flex-wrap gap-2" id="categoriesList">
                    ${this.renderCategories()}
                </div>
            </div>

            <!-- Data Management -->
            <div class="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 class="text-xl font-semibold mb-4">Data Management</h2>
                
                <div class="space-y-3">
                    <button onclick="SettingsPage.exportData()" 
                        class="w-full md:w-auto bg-blue-500 hover:bg-blue-600 focus:outline-2 focus:outline-offset-2 focus:outline-blue-500 active:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition">
                        📥 Export All Data (JSON)
                    </button>
                    
                    <button onclick="SettingsPage.importData()" 
                        class="w-full md:w-auto bg-green-500 hover:bg-green-600 focus:outline-2 focus:outline-offset-2 focus:outline-green-500 active:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition">
                        📤 Import Data
                    </button>
                    
                    <button onclick="SettingsPage.clearAllData()" 
                        class="w-full md:w-auto bg-red-500 hover:bg-red-600 focus:outline-2 focus:outline-offset-2 focus:outline-red-500 active:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition">
                        🗑️ Clear All Data
                    </button>
                </div>
                
                <input type="file" id="importFileInput" accept=".json" class="hidden">
            </div>

            <!-- About -->
            <div class="bg-white rounded-lg shadow-md p-6">
                <h2 class="text-xl font-semibold mb-4">About</h2>
                <p class="text-gray-600 mb-2">Trackify v1.0.0</p>
                <p class="text-gray-600 mb-4">Track your productivity with tasks, pomodoro timer, and analytics.</p>
                <p class="text-sm text-gray-500">Built with Tailwind CSS v4</p>
            </div>
        `;

        this.attachEventListeners();
    },

    attachEventListeners() {
        const notificationsToggle = document.getElementById('notificationsToggle');
        const soundToggle = document.getElementById('soundToggle');

        if (notificationsToggle) {
            notificationsToggle.addEventListener('change', (e) => {
                tracker.settings.notifications = e.target.checked;
                tracker.saveSettings();
                tracker.showToast(`Notifications ${e.target.checked ? 'enabled' : 'disabled'}`, 'info');
            });
        }

        if (soundToggle) {
            soundToggle.addEventListener('change', (e) => {
                tracker.settings.soundEnabled = e.target.checked;
                tracker.saveSettings();
                tracker.showToast(`Sound effects ${e.target.checked ? 'enabled' : 'disabled'}`, 'info');
            });
        }
    },

    renderCategories() {
        return tracker.categories.map(category => `
            <span class="inline-flex items-center gap-2 bg-violet-100 text-violet-700 px-3 py-1 rounded-full text-sm">
                ${category}
                <button onclick="SettingsPage.removeCategory('${category}')" 
                    class="hover:text-violet-900 transition">×</button>
            </span>
        `).join('');
    },

    addCategory() {
        const input = document.getElementById('newCategory');
        const categoryName = input.value.trim();

        if (categoryName && !tracker.categories.includes(categoryName)) {
            tracker.categories.push(categoryName);
            tracker.saveCategories();
            input.value = '';
            document.getElementById('categoriesList').innerHTML = this.renderCategories();
            tracker.showToast('Category added successfully!', 'success');
        } else if (tracker.categories.includes(categoryName)) {
            tracker.showToast('Category already exists!', 'warning');
        }
    },

    removeCategory(category) {
        if (confirm(`Remove category "${category}"? Tasks with this category will not be deleted.`)) {
            tracker.categories = tracker.categories.filter(c => c !== category);
            tracker.saveCategories();
            document.getElementById('categoriesList').innerHTML = this.renderCategories();
            tracker.showToast('Category removed', 'success');
        }
    },

    saveTimerSettings() {
        const pomodoroLength = parseInt(document.getElementById('pomodoroLength').value);
        const shortBreak = parseInt(document.getElementById('shortBreak').value);
        const longBreak = parseInt(document.getElementById('longBreak').value);

        if (pomodoroLength > 0 && shortBreak > 0 && longBreak > 0) {
            tracker.settings.pomodoroLength = pomodoroLength;
            tracker.settings.shortBreak = shortBreak;
            tracker.settings.longBreak = longBreak;
            tracker.saveSettings();
            
            // Update timer if not running
            if (!tracker.timer.isRunning) {
                tracker.setTimer(pomodoroLength, 0);
            }
            
            tracker.showToast('Timer settings saved!', 'success');
        }
    },

    exportData() {
        const data = {
            tasks: tracker.tasks,
            categories: tracker.categories,
            settings: tracker.settings,
            exportDate: new Date().toISOString()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `productivity-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        tracker.showToast('Data exported successfully!', 'success');
    },

    importData() {
        const fileInput = document.getElementById('importFileInput');
        
        fileInput.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    
                    if (confirm('This will replace all your current data. Continue?')) {
                        if (data.tasks) tracker.tasks = data.tasks;
                        if (data.categories) tracker.categories = data.categories;
                        if (data.settings) tracker.settings = data.settings;
                        
                        tracker.saveTasks();
                        tracker.saveCategories();
                        tracker.saveSettings();
                        
                        tracker.showToast('Data imported successfully!', 'success');
                        setTimeout(() => location.reload(), 1500);
                    }
                } catch (error) {
                    tracker.showToast('Invalid file format!', 'error');
                }
            };
            
            reader.readAsText(file);
        };
        
        fileInput.click();
    },

    clearAllData() {
        if (confirm('Are you sure you want to clear ALL data? This cannot be undone!')) {
            if (confirm('This is your last chance. Really delete everything?')) {
                localStorage.clear();
                tracker.showToast('All data cleared!', 'success');
                setTimeout(() => location.reload(), 1500);
            }
        }
    }
};
