class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.currentFilter = 'all';
        this.nextId = this.getNextId();
        
        this.initializeElements();
        this.bindEvents();
        this.render();
    }

    initializeElements() {
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.taskCount = document.getElementById('taskCount');
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.filterBtns = document.querySelectorAll('.filter-btn');
    }

    bindEvents() {
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });
        
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });
    }

    addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) return;

        const todo = {
            id: this.nextId++,
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.todoInput.value = '';
        this.saveTodos();
        this.render();
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveTodos();
        this.render();
    }

    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    editTodo(id, newText) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo && newText.trim()) {
            todo.text = newText.trim();
            this.saveTodos();
            this.render();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.render();
    }

    clearCompleted() {
        this.todos = this.todos.filter(todo => !todo.completed);
        this.saveTodos();
        this.render();
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }

    render() {
        const filteredTodos = this.getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            this.renderEmptyState();
        } else {
            this.renderTodos(filteredTodos);
        }
        
        this.updateStats();
    }

    renderEmptyState() {
        let message = '';
        let icon = 'fas fa-clipboard-list';
        
        switch (this.currentFilter) {
            case 'active':
                message = 'Aucune tâche active';
                icon = 'fas fa-check-circle';
                break;
            case 'completed':
                message = 'Aucune tâche terminée';
                icon = 'fas fa-tasks';
                break;
            default:
                message = 'Aucune tâche pour le moment';
                icon = 'fas fa-plus-circle';
        }

        this.todoList.innerHTML = `
            <div class="empty-state">
                <i class="${icon}"></i>
                <h3>${message}</h3>
                <p>${this.currentFilter === 'all' ? 'Ajoutez votre première tâche ci-dessus !' : 'Changez de filtre pour voir d\'autres tâches.'}</p>
            </div>
        `;
    }

    renderTodos(todos) {
        this.todoList.innerHTML = todos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <input 
                    type="checkbox" 
                    class="todo-checkbox" 
                    ${todo.completed ? 'checked' : ''}
                    onchange="todoApp.toggleTodo(${todo.id})"
                >
                <span class="todo-text" ondblclick="todoApp.startEdit(${todo.id})">${this.escapeHtml(todo.text)}</span>
                <div class="todo-actions">
                    <button class="edit-btn" onclick="todoApp.startEdit(${todo.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" onclick="todoApp.deleteTodo(${todo.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    startEdit(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (!todo) return;

        const todoItem = document.querySelector(`[onchange="todoApp.toggleTodo(${id})"]`).closest('.todo-item');
        const textElement = todoItem.querySelector('.todo-text');
        
        const input = document.createElement('input');
        input.type = 'text';
        input.value = todo.text;
        input.className = 'edit-input';
        input.style.cssText = `
            flex: 1;
            padding: 5px 10px;
            border: 2px solid #667eea;
            border-radius: 8px;
            font-size: 1rem;
            outline: none;
            background: white;
        `;

        const originalText = textElement.textContent;
        textElement.style.display = 'none';
        textElement.parentNode.insertBefore(input, textElement);
        input.focus();
        input.select();

        const finishEdit = () => {
            const newText = input.value.trim();
            if (newText && newText !== originalText) {
                this.editTodo(id, newText);
            } else {
                textElement.style.display = 'block';
                input.remove();
            }
        };

        input.addEventListener('blur', finishEdit);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                finishEdit();
            } else if (e.key === 'Escape') {
                textElement.style.display = 'block';
                input.remove();
            }
        });
    }

    updateStats() {
        const activeTodos = this.todos.filter(todo => !todo.completed);
        const count = activeTodos.length;
        this.taskCount.textContent = `${count} tâche${count > 1 ? 's' : ''} restante${count > 1 ? 's' : ''}`;
        
        // Masquer le bouton "Supprimer terminées" s'il n'y a pas de tâches terminées
        const completedTodos = this.todos.filter(todo => todo.completed);
        this.clearCompletedBtn.style.display = completedTodos.length > 0 ? 'block' : 'none';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
        localStorage.setItem('nextId', this.nextId.toString());
    }

    loadTodos() {
        const saved = localStorage.getItem('todos');
        return saved ? JSON.parse(saved) : [];
    }

    getNextId() {
        const saved = localStorage.getItem('nextId');
        return saved ? parseInt(saved) : 1;
    }
}

// Initialiser l'application
const todoApp = new TodoApp();

// Ajouter quelques tâches d'exemple si c'est la première fois
if (todoApp.todos.length === 0) {
    const exampleTodos = [
        { id: 1, text: 'Bienvenue dans votre todolist !', completed: false, createdAt: new Date().toISOString() },
        { id: 2, text: 'Double-cliquez sur une tâche pour la modifier', completed: false, createdAt: new Date().toISOString() },
        { id: 3, text: 'Utilisez les filtres pour organiser vos tâches', completed: true, createdAt: new Date().toISOString() }
    ];
    
    todoApp.todos = exampleTodos;
    todoApp.nextId = 4;
    todoApp.saveTodos();
    todoApp.render();
}
