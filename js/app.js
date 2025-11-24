class ProductivityTracker {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.categories = JSON.parse(localStorage.getItem('categories')) || ['Work', 'Personal', 'Study', 'Health'];
        this.settings = JSON.parse(localStorage.getItem('settings')) || {
            notifications: true,
            soundEnabled: true,
            theme: 'light',
            pomodoroLength: 25,
            shortBreak: 5,
            longBreak: 15
        };
        this.profile = JSON.parse(localStorage.getItem('profile')) || null;
        this.isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        this.authMode = 'login'; // 'login' or 'register'
        this.timer = {
            minutes: this.settings.pomodoroLength,
            seconds: 0,
            isRunning: false,
            interval: null,
            currentTaskId: null
        };
        this.deleteTaskId = null;
        this.currentPage = 'dashboard';
        this.init();
    }

    init() {
        this.renderUserMenu();
        this.renderCategoryOptions();
        this.updateGreeting();
        this.renderRecentTasks();
        this.updateStats();
        this.attachEventListeners();
        this.updateTimerDisplay();
        this.checkDueDates();
        this.updateNavigation();
        
        // Show welcome message if just logged in
        if (this.isLoggedIn && this.profile && !sessionStorage.getItem('welcomeShown')) {
            setTimeout(() => {
                this.showToast(`Welcome back, ${this.profile.name}!`, 'success');
                sessionStorage.setItem('welcomeShown', 'true');
            }, 500);
        }
    }

    updateGreeting() {
        const greetingElement = document.getElementById('greetingText');
        if (!greetingElement) return;

        const hour = new Date().getHours();
        let greeting = '';
        
        if (hour >= 5 && hour < 12) {
            greeting = 'Good Morning';
        } else if (hour >= 12 && hour < 18) {
            greeting = 'Good Afternoon';
        } else {
            greeting = 'Good Evening';
        }

        // Add username if logged in
        if (this.isLoggedIn && this.profile) {
            greeting += `, ${this.profile.name}`;
        }

        greetingElement.textContent = greeting;
    }

    renderCategoryOptions() {
        const categorySelect = document.getElementById('quickCategorySelect');
        if (categorySelect) {
            categorySelect.innerHTML = this.categories.map(cat => 
                `<option value="${cat}">${cat}</option>`
            ).join('');
        }
    }

    attachEventListeners() {
        // Quick task form
        const quickForm = document.getElementById('quickTaskForm');
        if (quickForm) {
            quickForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.quickAddTask();
            });
        }

        // Profile form
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateProfile();
            });
        }

        // Timer controls
        const startBtn = document.getElementById('startTimer');
        const pauseBtn = document.getElementById('pauseTimer');
        const resetBtn = document.getElementById('resetTimer');
        
        if (startBtn) startBtn.addEventListener('click', () => this.startTimer());
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.pauseTimer());
        if (resetBtn) resetBtn.addEventListener('click', () => this.resetTimer());

        // Timer presets
        document.querySelectorAll('.timer-preset').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const minutes = parseInt(e.target.dataset.minutes);
                this.setTimer(minutes, 0);
            });
        });

        // Attach auth form listeners
        this.attachAuthListeners();
    }

    attachAuthListeners() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm && !loginForm.dataset.listenerAttached) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
            loginForm.dataset.listenerAttached = 'true';
        }
        
        if (registerForm && !registerForm.dataset.listenerAttached) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
            registerForm.dataset.listenerAttached = 'true';
        }
    }

    // Page Navigation
    showPage(pageName) {
        this.currentPage = pageName;
        document.querySelectorAll('.page').forEach(page => page.classList.add('hidden'));
        document.getElementById(`${pageName}-page`).classList.remove('hidden');
        
        // Update nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('text-violet-600', 'font-semibold');
            link.classList.add('text-gray-700');
        });
        const activeLink = document.querySelector(`[data-page="${pageName}"]`);
        if (activeLink) {
            activeLink.classList.remove('text-gray-700');
            activeLink.classList.add('text-violet-600', 'font-semibold');
        }

        // Update greeting when showing dashboard
        if (pageName === 'dashboard') {
            this.updateGreeting();
        }

        // Load page content
        if (pageName === 'tasks' && window.TasksPage) {
            window.TasksPage.render();
        } else if (pageName === 'analytics' && window.AnalyticsPage) {
            window.AnalyticsPage.render();
        } else if (pageName === 'settings' && window.SettingsPage) {
            window.SettingsPage.render();
        }
    }

    updateNavigation() {
        this.showPage(this.currentPage);
    }

    // Task Management
    quickAddTask() {
        const input = document.getElementById('quickTaskInput');
        const priority = document.getElementById('quickPrioritySelect').value;
        const category = document.getElementById('quickCategorySelect').value;
        const taskTitle = input.value.trim();

        if (taskTitle) {
            this.showLoading();
            setTimeout(() => {
                const task = {
                    id: Date.now(),
                    title: taskTitle,
                    description: '',
                    priority: priority,
                    status: 'pending',
                    category: category,
                    tags: [],
                    dueDate: null,
                    createdAt: new Date().toISOString(),
                    completedAt: null,
                    timeSpent: 0
                };

                this.tasks.unshift(task);
                this.saveTasks();
                this.renderRecentTasks();
                this.updateStats();
                input.value = '';
                this.hideLoading();
                this.showToast('Task added successfully!', 'success');
            }, 300);
        }
    }

    addTask(taskData) {
        const task = {
            id: Date.now(),
            title: taskData.title,
            description: taskData.description || '',
            priority: taskData.priority || 'medium',
            status: 'pending',
            category: taskData.category || 'Work',
            tags: taskData.tags || [],
            dueDate: taskData.dueDate || null,
            createdAt: new Date().toISOString(),
            completedAt: null,
            timeSpent: 0
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.updateStats();
        this.showToast('Task created successfully!', 'success');
        return task;
    }

    toggleTaskStatus(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            if (task.status === 'pending') {
                task.status = 'in-progress';
                this.showToast('Task started!', 'info');
            } else if (task.status === 'in-progress') {
                task.status = 'completed';
                task.completedAt = new Date().toISOString();
                this.showToast('Task completed!', 'success');
            } else {
                task.status = 'pending';
                task.completedAt = null;
                this.showToast('Task reopened', 'info');
            }
            this.saveTasks();
            this.renderRecentTasks();
            this.updateStats();
            if (window.TasksPage) window.TasksPage.render();
        }
    }

    requestDeleteTask(id) {
        this.deleteTaskId = id;
        document.getElementById('deleteModal').classList.remove('hidden');
    }

    confirmDelete() {
        if (this.deleteTaskId) {
            this.tasks = this.tasks.filter(t => t.id !== this.deleteTaskId);
            this.saveTasks();
            this.renderRecentTasks();
            this.updateStats();
            if (window.TasksPage) window.TasksPage.render();
            this.showToast('Task deleted', 'success');
            this.deleteTaskId = null;
        }
        document.getElementById('deleteModal').classList.add('hidden');
    }

    cancelDelete() {
        this.deleteTaskId = null;
        document.getElementById('deleteModal').classList.add('hidden');
    }

    updateTask(id, updates) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            Object.assign(task, updates);
            this.saveTasks();
            this.renderRecentTasks();
            this.updateStats();
            if (window.TasksPage) window.TasksPage.render();
        }
    }

    renderRecentTasks() {
        const container = document.getElementById('recentTasksList');
        if (!container) return;

        const recentTasks = this.tasks.slice(0, 5);

        if (recentTasks.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12">
                    <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                    </svg>
                    <p class="text-gray-400 text-lg">No tasks yet</p>
                    <p class="text-gray-400 text-sm">Add your first task to get started!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = recentTasks.map(task => this.renderTaskItem(task)).join('');
    }

    renderTaskItem(task) {
        const statusColors = {
            'pending': 'border-gray-300 hover:border-violet-500',
            'in-progress': 'border-yellow-500 bg-yellow-50',
            'completed': 'border-green-500 bg-green-50'
        };

        const priorityColors = {
            'high': 'bg-red-100 text-red-700',
            'medium': 'bg-yellow-100 text-yellow-700',
            'low': 'bg-green-100 text-green-700'
        };

        return `
            <div class="task-item border-2 ${statusColors[task.status]} rounded-lg p-4 transition-all duration-200 hover:shadow-md">
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3 flex-1">
                        <button onclick="tracker.toggleTaskStatus(${task.id})" 
                            class="w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200
                                ${task.status === 'completed' ? 'bg-green-500 border-green-500 text-white' : 
                                  task.status === 'in-progress' ? 'bg-yellow-500 border-yellow-500 text-white' : 
                                  'border-gray-300 hover:border-violet-500'}">
                            ${task.status === 'completed' ? '✓' : task.status === 'in-progress' ? '⏳' : ''}
                        </button>
                        <div class="flex-1">
                            <h3 class="font-medium ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-800'}">${task.title}</h3>
                            <div class="flex gap-2 mt-1 flex-wrap">
                                <span class="text-xs px-2 py-1 rounded-full ${priorityColors[task.priority]}">${task.priority}</span>
                                <span class="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">${task.category}</span>
                                ${task.dueDate ? `<span class="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700">Due: ${new Date(task.dueDate).toLocaleDateString()}</span>` : ''}
                            </div>
                        </div>
                    </div>
                    <button onclick="tracker.requestDeleteTask(${task.id})" 
                        class="bg-violet-500 hover:bg-violet-600 focus:outline-2 focus:outline-offset-2 focus:outline-violet-500 active:bg-violet-700 text-white px-3 py-1 rounded-md text-sm font-medium transition ml-4">
                        Delete
                    </button>
                </div>
            </div>
        `;
    }

    // Timer Functions
    startTimer() {
        if (!this.timer.isRunning) {
            this.timer.isRunning = true;
            this.timer.interval = setInterval(() => {
                if (this.timer.seconds === 0) {
                    if (this.timer.minutes === 0) {
                        this.timerComplete();
                        return;
                    }
                    this.timer.minutes--;
                    this.timer.seconds = 59;
                } else {
                    this.timer.seconds--;
                }
                this.updateTimerDisplay();
                
                // Track time for current task
                if (this.timer.currentTaskId) {
                    const task = this.tasks.find(t => t.id === this.timer.currentTaskId);
                    if (task) {
                        task.timeSpent = (task.timeSpent || 0) + 1;
                        this.saveTasks();
                    }
                }
            }, 1000);
        }
    }

    pauseTimer() {
        this.timer.isRunning = false;
        clearInterval(this.timer.interval);
    }

    resetTimer() {
        this.pauseTimer();
        this.setTimer(this.settings.pomodoroLength, 0);
    }

    setTimer(minutes, seconds) {
        this.timer.minutes = minutes;
        this.timer.seconds = seconds;
        this.updateTimerDisplay();
    }

    updateTimerDisplay() {
        const display = document.getElementById('timerDisplay');
        if (display) {
            const mins = this.timer.minutes.toString().padStart(2, '0');
            const secs = this.timer.seconds.toString().padStart(2, '0');
            display.textContent = `${mins}:${secs}`;
        }
    }

    timerComplete() {
        this.pauseTimer();
        if (this.settings.notifications) {
            this.showToast('Pomodoro session complete! Take a break.', 'success');
        }
        if (this.settings.soundEnabled) {
            this.playNotificationSound();
        }
        this.setTimer(this.settings.pomodoroLength, 0);
    }

    playNotificationSound() {
        // Simple beep sound using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    // Statistics
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.status === 'completed').length;
        const inProgress = this.tasks.filter(t => t.status === 'in-progress').length;
        const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;

        const totalEl = document.getElementById('totalTasks');
        const completedEl = document.getElementById('completedTasks');
        const inProgressEl = document.getElementById('inProgressTasks');
        const productivityEl = document.getElementById('productivityScore');

        if (totalEl) totalEl.textContent = total;
        if (completedEl) completedEl.textContent = completed;
        if (inProgressEl) inProgressEl.textContent = inProgress;
        if (productivityEl) productivityEl.textContent = `${productivity}%`;
    }

    // Notifications
    checkDueDates() {
        if (!this.settings.notifications) return;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        this.tasks.forEach(task => {
            if (task.dueDate && task.status !== 'completed') {
                const dueDate = new Date(task.dueDate);
                dueDate.setHours(0, 0, 0, 0);
                const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

                if (diffDays === 0) {
                    this.showToast(`Task "${task.title}" is due today!`, 'warning');
                } else if (diffDays === 1) {
                    this.showToast(`Task "${task.title}" is due tomorrow!`, 'info');
                } else if (diffDays < 0) {
                    this.showToast(`Task "${task.title}" is overdue!`, 'error');
                }
            }
        });

        // Check again in 1 hour
        setTimeout(() => this.checkDueDates(), 3600000);
    }

    toggleNotifications() {
        // Add bell animation
        const bellBtn = document.getElementById('notificationBtn');
        if (bellBtn) {
            bellBtn.classList.add('animate-bounce');
            setTimeout(() => bellBtn.classList.remove('animate-bounce'), 1000);
        }
        
        this.settings.notifications = !this.settings.notifications;
        this.saveSettings();
        this.showToast(`Notifications ${this.settings.notifications ? 'enabled' : 'disabled'}`, 'info');
    }

    // UI Helpers
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        
        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            warning: 'bg-yellow-500',
            info: 'bg-violet-500'
        };

        toast.className = `${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 translate-x-full`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        setTimeout(() => toast.classList.remove('translate-x-full'), 100);
        
        setTimeout(() => {
            toast.classList.add('translate-x-full');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    showLoading() {
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }

    // Data persistence
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    saveCategories() {
        localStorage.setItem('categories', JSON.stringify(this.categories));
    }

    saveSettings() {
        localStorage.setItem('settings', JSON.stringify(this.settings));
    }

    saveProfile() {
        localStorage.setItem('profile', JSON.stringify(this.profile));
    }

    // Search and Filter
    searchTasks(query) {
        query = query.toLowerCase();
        return this.tasks.filter(task => 
            task.title.toLowerCase().includes(query) ||
            task.description.toLowerCase().includes(query) ||
            task.category.toLowerCase().includes(query) ||
            task.tags.some(tag => tag.toLowerCase().includes(query))
        );
    }

    filterTasks(filters) {
        let filtered = [...this.tasks];

        if (filters.status && filters.status !== 'all') {
            filtered = filtered.filter(t => t.status === filters.status);
        }

        if (filters.priority && filters.priority !== 'all') {
            filtered = filtered.filter(t => t.priority === filters.priority);
        }

        if (filters.category && filters.category !== 'all') {
            filtered = filtered.filter(t => t.category === filters.category);
        }

        if (filters.tag) {
            filtered = filtered.filter(t => t.tags.includes(filters.tag));
        }

        return filtered;
    }

    // Authentication
    renderUserMenu() {
        const container = document.getElementById('userMenuContainer');
        const mobileContainer = document.getElementById('mobileUserMenuContainer');

        const userMenuHTML = this.isLoggedIn && this.profile ? `
            <button onclick="tracker.showProfileModal()" class="flex items-center gap-2 bg-violet-100 hover:bg-violet-200 text-violet-700 px-3 py-2 rounded-lg transition font-medium text-sm">
                <div class="w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    ${this.profile.name.charAt(0).toUpperCase()}
                </div>
                <span>${this.profile.name}</span>
            </button>
        ` : `
            <button onclick="tracker.showAuthModal()" class="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white px-4 py-2 rounded-lg font-semibold transition shadow-md hover:shadow-lg text-sm">
                Sign In
            </button>
        `;

        if (container) container.innerHTML = userMenuHTML;
        if (mobileContainer) mobileContainer.innerHTML = userMenuHTML;
    }

    toggleMobileMenu() {
        const mobileMenu = document.getElementById('mobileMenu');
        if (mobileMenu) {
            mobileMenu.classList.toggle('hidden');
        }
    }

    showAuthModal() {
        this.authMode = 'login';
        document.getElementById('authModalTitle').textContent = 'Welcome Back';
        document.getElementById('loginForm').classList.remove('hidden');
        document.getElementById('registerForm').classList.add('hidden');
        document.getElementById('toggleAuthMode').textContent = "Don't have an account? Sign up";
        document.getElementById('authModal').classList.remove('hidden');
        
        // Ensure event listeners are attached
        this.attachAuthListeners();
    }

    hideAuthModal() {
        document.getElementById('authModal').classList.add('hidden');
        document.getElementById('loginForm').reset();
        document.getElementById('registerForm').reset();
    }

    toggleAuthMode() {
        this.authMode = this.authMode === 'login' ? 'register' : 'login';
        
        // Clear error messages
        const emailError = document.getElementById('emailError');
        const emailInput = document.getElementById('registerEmail');
        if (emailError) emailError.classList.add('hidden');
        if (emailInput) emailInput.classList.remove('border-red-500');
        
        if (this.authMode === 'register') {
            document.getElementById('authModalTitle').textContent = 'Create Account';
            document.getElementById('loginForm').classList.add('hidden');
            document.getElementById('registerForm').classList.remove('hidden');
            document.getElementById('toggleAuthMode').textContent = 'Already have an account? Sign in';
        } else {
            document.getElementById('authModalTitle').textContent = 'Welcome Back';
            document.getElementById('loginForm').classList.remove('hidden');
            document.getElementById('registerForm').classList.add('hidden');
            document.getElementById('toggleAuthMode').textContent = "Don't have an account? Sign up";
        }
    }

    handleLogin() {
        const emailInput = document.getElementById('loginEmail');
        const passwordInput = document.getElementById('loginPassword');
        
        if (!emailInput || !passwordInput) {
            console.error('Login form inputs not found');
            return;
        }

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email || !password) {
            this.showToast('Please enter email and password', 'warning');
            return;
        }

        // Simple validation (in real app, this would be server-side)
        const users = JSON.parse(localStorage.getItem('users')) || {};
        const user = users[email];

        if (user && user.password === password) {
            this.isLoggedIn = true;
            this.profile = {
                name: user.name,
                email: user.email,
                bio: user.bio || '',
                memberSince: user.memberSince,
                lastActive: new Date().toISOString()
            };
            
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('profile', JSON.stringify(this.profile));
            
            this.hideAuthModal();
            this.renderUserMenu();
            this.updateGreeting();
            sessionStorage.removeItem('welcomeShown');
            this.showToast(`Welcome back, ${this.profile.name}!`, 'success');
        } else {
            this.showToast('Invalid email or password', 'error');
            // Shake the form
            const loginForm = document.getElementById('loginForm');
            if (loginForm) {
                loginForm.classList.add('animate-shake');
                setTimeout(() => loginForm.classList.remove('animate-shake'), 500);
            }
        }
    }

    handleRegister() {
        const name = document.getElementById('registerName').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        const emailError = document.getElementById('emailError');

        // Hide error message first
        if (emailError) {
            emailError.classList.add('hidden');
        }

        if (!name || !email || !password) {
            this.showToast('Please fill in all fields', 'warning');
            return;
        }

        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('users')) || {};
        
        if (users[email]) {
            // Show inline error message
            if (emailError) {
                emailError.classList.remove('hidden');
                // Add shake animation
                const emailInput = document.getElementById('registerEmail');
                emailInput.classList.add('border-red-500');
                emailInput.classList.add('animate-shake');
                setTimeout(() => {
                    emailInput.classList.remove('animate-shake');
                }, 500);
            }
            // Also show toast
            this.showToast('Email already registered', 'error');
            return;
        }

        // Create new user
        users[email] = {
            name,
            email,
            password, // In real app, this would be hashed
            bio: '',
            memberSince: new Date().toISOString()
        };

        localStorage.setItem('users', JSON.stringify(users));

        // Auto login
        this.isLoggedIn = true;
        this.profile = {
            name,
            email,
            bio: '',
            memberSince: new Date().toISOString(),
            lastActive: new Date().toISOString()
        };

        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('profile', JSON.stringify(this.profile));

        this.hideAuthModal();
        this.renderUserMenu();
        this.updateGreeting();
        sessionStorage.removeItem('welcomeShown');
        this.showToast(`Welcome, ${this.profile.name}! Your account has been created.`, 'success');
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            this.isLoggedIn = false;
            this.profile = null;
            localStorage.setItem('isLoggedIn', 'false');
            localStorage.removeItem('profile');
            sessionStorage.removeItem('welcomeShown');
            
            this.hideProfileModal();
            this.renderUserMenu();
            this.showToast('Logged out successfully', 'info');
        }
    }

    // Profile Management
    showProfileModal() {
        if (!this.isLoggedIn) {
            this.showAuthModal();
            return;
        }
        // Update last active
        this.profile.lastActive = new Date().toISOString();
        this.saveProfile();

        // Populate form
        document.getElementById('userName').value = this.profile.name || '';
        document.getElementById('userEmail').value = this.profile.email || '';
        document.getElementById('userBio').value = this.profile.bio || '';

        // Update display
        document.getElementById('profileName').textContent = this.profile.name || 'User';
        document.getElementById('profileEmail').textContent = this.profile.email || 'user@example.com';
        document.getElementById('profileInitial').textContent = (this.profile.name || 'U').charAt(0).toUpperCase();

        // Update stats
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.status === 'completed').length;
        const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;
        const streak = this.calculateStreak();
        const totalTime = this.tasks.reduce((sum, t) => sum + (t.timeSpent || 0), 0);

        document.getElementById('profileTotalTasks').textContent = total;
        document.getElementById('profileCompletedTasks').textContent = completed;
        document.getElementById('profileProductivity').textContent = `${productivity}%`;
        document.getElementById('profileStreak').textContent = streak;

        // Format time
        const hours = Math.floor(totalTime / 3600);
        const minutes = Math.floor((totalTime % 3600) / 60);
        document.getElementById('totalTimeTracked').textContent = `${hours}h ${minutes}m`;

        // Account info
        const memberSince = new Date(this.profile.memberSince);
        const lastActive = new Date(this.profile.lastActive);
        document.getElementById('memberSince').textContent = memberSince.toLocaleDateString();
        document.getElementById('lastActive').textContent = this.getTimeAgo(lastActive);

        // Show modal
        document.getElementById('profileModal').classList.remove('hidden');
    }

    hideProfileModal() {
        document.getElementById('profileModal').classList.add('hidden');
    }

    updateProfile() {
        const name = document.getElementById('userName')?.value.trim();
        const email = document.getElementById('userEmail')?.value.trim();
        const bio = document.getElementById('userBio')?.value.trim();

        if (name) this.profile.name = name;
        if (email) this.profile.email = email;
        if (bio !== undefined) this.profile.bio = bio;

        localStorage.setItem('profile', JSON.stringify(this.profile));
        
        // Update in users database
        const users = JSON.parse(localStorage.getItem('users')) || {};
        if (users[this.profile.email]) {
            users[this.profile.email].name = name;
            users[this.profile.email].bio = bio;
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Update display
        document.getElementById('profileName').textContent = this.profile.name;
        document.getElementById('profileEmail').textContent = this.profile.email;
        document.getElementById('profileInitial').textContent = this.profile.name.charAt(0).toUpperCase();

        this.renderUserMenu();
        this.showToast('Profile updated successfully!', 'success');
    }

    calculateStreak() {
        // Calculate consecutive days with completed tasks
        const completedTasks = this.tasks
            .filter(t => t.completedAt)
            .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

        if (completedTasks.length === 0) return 0;

        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        for (let i = 0; i < completedTasks.length; i++) {
            const taskDate = new Date(completedTasks[i].completedAt);
            taskDate.setHours(0, 0, 0, 0);

            const diffDays = Math.floor((currentDate - taskDate) / (1000 * 60 * 60 * 24));

            if (diffDays === streak) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else if (diffDays > streak) {
                break;
            }
        }

        return streak;
    }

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
}

// Initialize the app
const tracker = new ProductivityTracker();

// Add sample data if no tasks exist
if (tracker.tasks.length === 0) {
    const sampleTasks = [
        { 
            title: 'Complete project proposal', 
            description: 'Finish the Q4 project proposal document',
            priority: 'high', 
            status: 'in-progress', 
            category: 'Work',
            tags: ['urgent', 'project'],
            dueDate: new Date(Date.now() + 86400000).toISOString(),
            createdAt: new Date().toISOString(), 
            completedAt: null, 
            timeSpent: 1800 
        },
        { 
            title: 'Review team feedback', 
            description: 'Go through all team member feedback from last sprint',
            priority: 'medium', 
            status: 'pending', 
            category: 'Work',
            tags: ['review'],
            dueDate: new Date(Date.now() + 172800000).toISOString(),
            createdAt: new Date().toISOString(), 
            completedAt: null, 
            timeSpent: 0 
        },
        { 
            title: 'Update documentation', 
            description: 'Update API documentation with new endpoints',
            priority: 'low', 
            status: 'completed', 
            category: 'Work',
            tags: ['docs'],
            dueDate: null,
            createdAt: new Date(Date.now() - 86400000).toISOString(), 
            completedAt: new Date().toISOString(), 
            timeSpent: 3600 
        }
    ];
    
    sampleTasks.forEach(task => {
        task.id = Date.now() + Math.random();
        tracker.tasks.push(task);
    });
    tracker.saveTasks();
    tracker.renderRecentTasks();
    tracker.updateStats();
}
