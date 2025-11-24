// Tasks Page Module
window.TasksPage = {
    currentFilter: {
        status: 'all',
        priority: 'all',
        category: 'all',
        search: ''
    },

    render() {
        const container = document.getElementById('tasks-page');
        if (!container) return;

        container.innerHTML = `
            <div class="mb-6">
                <h1 class="text-3xl font-bold text-gray-800 mb-2">All Tasks</h1>
                <p class="text-gray-600">Manage and organize your tasks</p>
            </div>

            <!-- Search and Filters -->
            <div class="bg-white rounded-lg shadow-md p-6 mb-6">
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input type="text" id="searchTasks" placeholder="Search tasks..." 
                        class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                    
                    <select id="filterStatus" class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>
                    
                    <select id="filterPriority" class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                        <option value="all">All Priority</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>
                    
                    <select id="filterCategory" class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                        <option value="all">All Categories</option>
                        ${tracker.categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                    </select>
                </div>
                
                <div class="mt-4 flex gap-2">
                    <button onclick="TasksPage.clearFilters()" class="bg-gray-200 hover:bg-gray-300 focus:outline-2 focus:outline-offset-2 focus:outline-gray-400 active:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium transition">
                        Clear Filters
                    </button>
                    <button onclick="TasksPage.showAddTaskModal()" class="bg-violet-500 hover:bg-violet-600 focus:outline-2 focus:outline-offset-2 focus:outline-violet-500 active:bg-violet-700 text-white px-4 py-2 rounded-md font-medium transition">
                        + Add New Task
                    </button>
                </div>
            </div>

            <!-- Task List -->
            <div class="bg-white rounded-lg shadow-md p-6">
                <div id="tasksList" class="space-y-3"></div>
            </div>

            <!-- Add Task Modal -->
            <div id="addTaskModal" class="hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                <div class="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                    <h3 class="text-2xl font-semibold mb-4">Add New Task</h3>
                    <form id="addTaskForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                            <input type="text" id="taskTitle" required
                                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea id="taskDescription" rows="3"
                                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500"></textarea>
                        </div>
                        
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                                <select id="taskPriority" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                                    <option value="low">Low</option>
                                    <option value="medium" selected>Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>
                            
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <select id="taskCategory" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                                    ${tracker.categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                            <input type="date" id="taskDueDate"
                                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
                            <input type="text" id="taskTags" placeholder="urgent, important, review"
                                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-2 focus:outline-offset-2 focus:outline-violet-500">
                        </div>
                        
                        <div class="flex gap-3 justify-end pt-4">
                            <button type="button" onclick="TasksPage.hideAddTaskModal()" 
                                class="bg-gray-200 hover:bg-gray-300 focus:outline-2 focus:outline-offset-2 focus:outline-gray-400 active:bg-gray-400 text-gray-700 px-6 py-2 rounded-md font-medium transition">
                                Cancel
                            </button>
                            <button type="submit" 
                                class="bg-violet-500 hover:bg-violet-600 focus:outline-2 focus:outline-offset-2 focus:outline-violet-500 active:bg-violet-700 text-white px-6 py-2 rounded-md font-medium transition">
                                Add Task
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        this.attachEventListeners();
        this.renderTasks();
    },

    attachEventListeners() {
        const searchInput = document.getElementById('searchTasks');
        const statusFilter = document.getElementById('filterStatus');
        const priorityFilter = document.getElementById('filterPriority');
        const categoryFilter = document.getElementById('filterCategory');
        const addTaskForm = document.getElementById('addTaskForm');

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.currentFilter.search = e.target.value;
                this.renderTasks();
            });
        }

        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.currentFilter.status = e.target.value;
                this.renderTasks();
            });
        }

        if (priorityFilter) {
            priorityFilter.addEventListener('change', (e) => {
                this.currentFilter.priority = e.target.value;
                this.renderTasks();
            });
        }

        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.currentFilter.category = e.target.value;
                this.renderTasks();
            });
        }

        if (addTaskForm) {
            addTaskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddTask();
            });
        }
    },

    renderTasks() {
        const container = document.getElementById('tasksList');
        if (!container) return;

        let tasks = tracker.tasks;

        // Apply search
        if (this.currentFilter.search) {
            tasks = tracker.searchTasks(this.currentFilter.search);
        }

        // Apply filters
        tasks = tracker.filterTasks(this.currentFilter);

        if (tasks.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12">
                    <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                    </svg>
                    <p class="text-gray-400 text-lg">No tasks found</p>
                    <p class="text-gray-400 text-sm">Try adjusting your filters or add a new task</p>
                </div>
            `;
            return;
        }

        container.innerHTML = tasks.map(task => tracker.renderTaskItem(task)).join('');
    },

    showAddTaskModal() {
        document.getElementById('addTaskModal').classList.remove('hidden');
    },

    hideAddTaskModal() {
        document.getElementById('addTaskModal').classList.add('hidden');
        document.getElementById('addTaskForm').reset();
    },

    handleAddTask() {
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const priority = document.getElementById('taskPriority').value;
        const category = document.getElementById('taskCategory').value;
        const dueDate = document.getElementById('taskDueDate').value;
        const tagsInput = document.getElementById('taskTags').value.trim();
        const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()) : [];

        if (title) {
            tracker.addTask({
                title,
                description,
                priority,
                category,
                dueDate: dueDate || null,
                tags
            });

            this.hideAddTaskModal();
            this.renderTasks();
        }
    },

    clearFilters() {
        this.currentFilter = {
            status: 'all',
            priority: 'all',
            category: 'all',
            search: ''
        };

        document.getElementById('searchTasks').value = '';
        document.getElementById('filterStatus').value = 'all';
        document.getElementById('filterPriority').value = 'all';
        document.getElementById('filterCategory').value = 'all';

        this.renderTasks();
    }
};
