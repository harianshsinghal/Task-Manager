document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskGrid = document.getElementById('task-grid');
    const filterPendingBtn = document.getElementById('filter-pending');
    const filterCompletedBtn = document.getElementById('filter-completed');
    const categoryFilter = document.getElementById('category-filter');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');
    const dateSubtitle = document.getElementById('date-subtitle');
    const taskPriority = document.getElementById('task-priority');
    const taskCategory = document.getElementById('task-category');

    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [
        { id: 1, title: 'Redesign User Profile Flow', completed: false, priority: 'high', category: 'design', time: '10:30 AM' },
        { id: 2, title: 'Weekly Team Sync', completed: false, priority: 'medium', category: 'management', time: '1:00 PM' },
        { id: 3, title: 'Review Q3 Prototypes', completed: false, priority: 'low', category: 'development', time: '4:15 PM' }
    ];
    let currentFilter = 'pending'; // 'pending' or 'completed'
    let currentCategory = 'all';
    let isLightMode = localStorage.getItem('isLightMode') === 'true';

    // Initialize Theme
    if (isLightMode) {
        document.documentElement.classList.add('light-mode');
        themeIcon.classList.replace('ph-sun', 'ph-moon');
    }

    // --- Core Functions ---

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        updateProgress();
    }

    function updateProgress() {
        const completedTasks = tasks.filter(t => t.completed).length;
        const pendingTasks = tasks.length - completedTasks;

        // Format Current Date
        const today = new Date();
        const weekday = today.toLocaleDateString('en-US', { weekday: 'long' });
        const month = today.toLocaleDateString('en-US', { month: 'long' });
        const day = today.getDate();

        let suffix = 'th';
        if (day % 10 === 1 && day !== 11) suffix = 'st';
        else if (day % 10 === 2 && day !== 12) suffix = 'nd';
        else if (day % 10 === 3 && day !== 13) suffix = 'rd';

        let dateString = `${weekday}, ${month} ${day}${suffix}`;

        // Set subtitle
        if (dateSubtitle) {
            dateSubtitle.innerHTML = `${dateString} &bull; ${pendingTasks} task${pendingTasks !== 1 ? 's' : ''} remaining`;
        }

        if (tasks.length === 0) {
            progressFill.style.strokeDashoffset = 283;
            progressText.textContent = '0%';
            return;
        }

        const percentage = Math.round((completedTasks / tasks.length) * 100);

        // 283 is the stroke-dasharray value for the SVG circle
        const offset = 283 - (283 * (percentage / 100));
        progressFill.style.strokeDashoffset = offset;
        progressText.textContent = `${percentage}%`;
    }

    function renderTasks() {
        taskGrid.innerHTML = '';

        let filteredTasks = tasks.filter(task => {
            const matchesStatus = currentFilter === 'pending' ? !task.completed : task.completed;
            const matchesCategory = currentCategory === 'all' ? true : task.category === currentCategory;
            return matchesStatus && matchesCategory;
        });

        if (filteredTasks.length === 0) {
            taskGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
                    <i class="ph ph-check-circle" style="font-size: 48px; margin-bottom: 16px;"></i>
                    <p>No tasks found in this view.</p>
                </div>
            `;
            return;
        }

        filteredTasks.forEach(task => {
            const taskEl = document.createElement('div');
            taskEl.className = `task-card ${task.completed ? 'completed' : ''}`;

            // Format priority for css classes
            const priorityClass = task.priority;

            // Map category to icon
            let categoryIcon = 'ph-folder';
            if (task.category === 'design') categoryIcon = 'ph-paint-brush';
            if (task.category === 'development') categoryIcon = 'ph-code';
            if (task.category === 'personal') categoryIcon = 'ph-user';

            taskEl.innerHTML = `
                <div class="card-header">
                    <div class="task-actions">
                        <div class="radio-circle ${task.completed ? 'blue' : ''}" data-id="${task.id}" style="${task.completed ? 'background-color: var(--accent-blue);' : ''}">
                            ${task.completed ? '<i class="ph-bold ph-check" style="color: white; font-size: 12px; display: flex; justify-content: center; align-items: center; height: 100%;"></i>' : ''}
                        </div>
                        <span class="priority-badge ${priorityClass}">${task.priority.toUpperCase()}</span>
                    </div>
                    <button class="delete-btn" data-id="${task.id}" title="Delete Task">
                        <i class="ph ph-trash"></i>
                    </button>
                </div>
                <div class="card-body">
                    <h3>${task.title}</h3>
                </div>
                <div class="card-footer">
                    <div class="time"><i class="ph-fill ph-clock"></i> ${task.time}</div>
                    <div class="category" style="text-transform: capitalize;"><i class="ph-fill ${categoryIcon}"></i> ${task.category}</div>
                </div>
            `;
            taskGrid.appendChild(taskEl);
        });
    }

    function addTask(title) {
        if (!title.trim()) return;

        const newTask = {
            id: Date.now(),
            title: title.trim(),
            completed: false,
            priority: taskPriority ? taskPriority.value : 'medium',
            category: taskCategory ? taskCategory.value : 'personal',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        tasks.unshift(newTask); // Add to beginning
        saveTasks();

        // Switch to pending view if not already there to see the new task
        if (currentFilter !== 'pending') {
            filterPendingBtn.click();
        } else {
            renderTasks();
        }

        taskInput.value = '';
        if (taskPriority) taskPriority.value = 'medium';
        if (taskCategory) taskCategory.value = 'personal';
    }

    function toggleTaskComplete(id) {
        const task = tasks.find(t => t.id === Number(id));
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        }
    }

    function deleteTask(id) {
        tasks = tasks.filter(t => t.id !== Number(id));
        saveTasks();
        renderTasks();
    }

    // --- Event Listeners ---

    // Add Task
    addTaskBtn.addEventListener('click', () => addTask(taskInput.value));
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask(taskInput.value);
    });

    // Task Interactions (Event Delegation)
    taskGrid.addEventListener('click', (e) => {
        const radioCircle = e.target.closest('.radio-circle');
        const deleteBtn = e.target.closest('.delete-btn');

        if (radioCircle) {
            toggleTaskComplete(radioCircle.dataset.id);
        } else if (deleteBtn) {
            deleteTask(deleteBtn.dataset.id);
        }
    });

    // Filtering
    filterPendingBtn.addEventListener('click', () => {
        currentFilter = 'pending';
        filterCompletedBtn.classList.remove('active');
        filterPendingBtn.classList.add('active');
        renderTasks();
    });

    filterCompletedBtn.addEventListener('click', () => {
        currentFilter = 'completed';
        filterPendingBtn.classList.remove('active');
        filterCompletedBtn.classList.add('active');
        renderTasks();
    });

    categoryFilter.addEventListener('change', (e) => {
        currentCategory = e.target.value;
        renderTasks();
    });

    // Theme Toggle
    themeToggle.addEventListener('click', () => {
        isLightMode = !isLightMode;
        document.documentElement.classList.toggle('light-mode', isLightMode);

        if (isLightMode) {
            themeIcon.classList.replace('ph-sun', 'ph-moon');
        } else {
            themeIcon.classList.replace('ph-moon', 'ph-sun');
        }

        localStorage.setItem('isLightMode', isLightMode);
    });

    // Initial Render
    updateProgress();
    renderTasks();

    // Check every minute to keep the date updated if the day passes midnight
    setInterval(updateProgress, 60000);
});
