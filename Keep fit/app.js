// 健身计划记录应用

// 数据存储键名
const STORAGE_KEY = 'fitness_tracker_data';

// 初始化数据
let workouts = [];

// 身体部位关键词映射
const bodyPartKeywords = {
    '胸': ['胸', '卧推', '飞鸟', '夹胸', '俯卧撑'],
    '背': ['背', '引体', '划船', '硬拉', '下拉', '耸肩'],
    '腿': ['腿', '深蹲', '腿举', '弓步', '腿弯举', '腿屈伸', '提踵'],
    '肩': ['肩', '推举', '侧平举', '前平举', '面拉'],
    '手臂': ['臂', '二头', '三头', '弯举', '臂屈伸', '弯举'],
    '核心': ['腹', '核心', '卷腹', '平板', '仰卧起坐', '俄罗斯转体']
};

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initTabs();
    initForm();
    initHistory();
    initStats();
    setDefaultDate();
});

// 设置默认日期为今天
function setDefaultDate() {
    const dateInput = document.getElementById('workout-date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
}

// 加载本地存储的数据
function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        workouts = JSON.parse(stored);
    }
}

// 保存数据到本地存储
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
}

// 初始化标签页切换
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // 更新按钮状态
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // 更新内容显示
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(tabId + '-tab').classList.add('active');
            
            // 刷新统计页面
            if (tabId === 'stats') {
                updateStats();
            }
        });
    });
}

// 添加动作输入行
function addExercise() {
    const container = document.getElementById('exercises-container');
    const exerciseItem = document.createElement('div');
    exerciseItem.className = 'exercise-item';
    exerciseItem.innerHTML = `
        <div class="exercise-row">
            <input type="text" class="exercise-name" placeholder="动作名称" required>
            <input type="number" class="exercise-sets" placeholder="组数" min="1" required>
            <input type="number" class="exercise-reps" placeholder="次数" min="1" required>
            <input type="number" class="exercise-weight" placeholder="重量(kg)" min="0" step="0.5">
            <button type="button" class="btn-remove" onclick="removeExercise(this)">✕</button>
        </div>
    `;
    container.appendChild(exerciseItem);
}

// 删除动作输入行
function removeExercise(btn) {
    const exerciseItems = document.querySelectorAll('.exercise-item');
    if (exerciseItems.length > 1) {
        btn.closest('.exercise-item').remove();
    } else {
        alert('至少保留一个动作');
    }
}

// 初始化表单提交
function initForm() {
    const form = document.getElementById('workout-form');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const date = document.getElementById('workout-date').value;
        const name = document.getElementById('workout-name').value;
        
        // 收集所有动作
        const exercises = [];
        document.querySelectorAll('.exercise-item').forEach(item => {
            const name = item.querySelector('.exercise-name').value;
            const sets = parseInt(item.querySelector('.exercise-sets').value);
            const reps = parseInt(item.querySelector('.exercise-reps').value);
            const weight = parseFloat(item.querySelector('.exercise-weight').value) || 0;
            
            if (name && sets && reps) {
                exercises.push({ name, sets, reps, weight });
            }
        });
        
        if (exercises.length === 0) {
            alert('请至少添加一个完整的动作');
            return;
        }
        
        // 创建训练记录
        const workout = {
            id: Date.now(),
            date,
            name,
            exercises,
            createdAt: new Date().toISOString()
        };
        
        // 添加到数据数组
        workouts.unshift(workout);
        saveData();
        
        // 重置表单
        form.reset();
        setDefaultDate();
        
        // 重置动作列表为单个
        const container = document.getElementById('exercises-container');
        container.innerHTML = `
            <h3>训练动作</h3>
            <div class="exercise-item">
                <div class="exercise-row">
                    <input type="text" class="exercise-name" placeholder="动作名称" required>
                    <input type="number" class="exercise-sets" placeholder="组数" min="1" required>
                    <input type="number" class="exercise-reps" placeholder="次数" min="1" required>
                    <input type="number" class="exercise-weight" placeholder="重量(kg)" min="0" step="0.5">
                    <button type="button" class="btn-remove" onclick="removeExercise(this)">✕</button>
                </div>
            </div>
        `;
        
        alert('训练记录已保存！');
    });
}

// 初始化历史记录页面
function initHistory() {
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');
    
    searchInput.addEventListener('input', renderWorkoutList);
    sortSelect.addEventListener('change', renderWorkoutList);
    
    renderWorkoutList();
}

// 渲染训练列表
function renderWorkoutList() {
    const container = document.getElementById('workout-list');
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const sortOrder = document.getElementById('sort-select').value;
    
    // 过滤和排序
    let filtered = workouts.filter(w => 
        w.name.toLowerCase().includes(searchTerm) ||
        w.exercises.some(e => e.name.toLowerCase().includes(searchTerm))
    );
    
    filtered.sort((a, b) => {
        if (sortOrder === 'date-desc') {
            return new Date(b.date) - new Date(a.date);
        } else {
            return new Date(a.date) - new Date(b.date);
        }
    });
    
    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <p>暂无训练记录</p>
                <p style="font-size: 0.9rem; margin-top: 10px;">点击"添加记录"开始记录你的第一次训练吧！</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filtered.map(workout => `
        <div class="workout-item">
            <div class="workout-header">
                <div>
                    <div class="workout-title">${escapeHtml(workout.name)}</div>
                    <div class="workout-date">${formatDate(workout.date)}</div>
                </div>
                <div class="workout-actions">
                    <button class="btn-delete" onclick="deleteWorkout(${workout.id})">删除</button>
                </div>
            </div>
            <div class="exercise-list">
                ${workout.exercises.map(ex => `
                    <div class="exercise-detail">
                        <span class="exercise-name-display">${escapeHtml(ex.name)}</span>
                        <span class="exercise-stats">
                            ${ex.sets}组 × ${ex.reps}次
                            ${ex.weight > 0 ? `@ ${ex.weight}kg` : ''}
                        </span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// 删除训练记录
function deleteWorkout(id) {
    if (confirm('确定要删除这条训练记录吗？')) {
        workouts = workouts.filter(w => w.id !== id);
        saveData();
        renderWorkoutList();
        updateStats();
    }
}

// 初始化统计页面
function initStats() {
    updateStats();
}

// 更新统计数据
function updateStats() {
    // 基础统计
    document.getElementById('total-workouts').textContent = workouts.length;
    document.getElementById('total-exercises').textContent = 
        workouts.reduce((sum, w) => sum + w.exercises.length, 0);
    
    // 本周统计
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const weeklyCount = workouts.filter(w => 
        new Date(w.date) >= weekStart
    ).length;
    document.getElementById('weekly-workouts').textContent = weeklyCount;
    
    // 本月统计
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyCount = workouts.filter(w => 
        new Date(w.date) >= monthStart
    ).length;
    document.getElementById('monthly-workouts').textContent = monthlyCount;
    
    // 更新图表
    updateCharts();
}

// 更新图表
function updateCharts() {
    updateFrequencyChart();
    updateBodyPartChart();
}

// 训练频率图表
function updateFrequencyChart() {
    const ctx = document.getElementById('frequency-chart');
    if (!ctx) return;
    
    // 获取最近30天的数据
    const days = 30;
    const labels = [];
    const data = [];
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const displayDate = `${date.getMonth() + 1}/${date.getDate()}`;
        
        labels.push(displayDate);
        
        const count = workouts.filter(w => w.date === dateStr).length;
        data.push(count);
    }
    
    // 销毁旧图表
    if (window.frequencyChartInstance) {
        window.frequencyChartInstance.destroy();
    }
    
    window.frequencyChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '训练次数',
                data: data,
                backgroundColor: 'rgba(102, 126, 234, 0.6)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// 身体部位分布图表
function updateBodyPartChart() {
    const ctx = document.getElementById('body-part-chart');
    if (!ctx) return;
    
    // 统计各部位训练次数
    const bodyPartCounts = {
        '胸': 0,
        '背': 0,
        '腿': 0,
        '肩': 0,
        '手臂': 0,
        '核心': 0,
        '其他': 0
    };
    
    workouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
            const exName = exercise.name.toLowerCase();
            let matched = false;
            
            for (const [part, keywords] of Object.entries(bodyPartKeywords)) {
                if (keywords.some(kw => exName.includes(kw))) {
                    bodyPartCounts[part]++;
                    matched = true;
                    break;
                }
            }
            
            if (!matched) {
                bodyPartCounts['其他']++;
            }
        });
    });
    
    // 过滤掉为0的数据
    const labels = Object.keys(bodyPartCounts).filter(k => bodyPartCounts[k] > 0);
    const data = labels.map(k => bodyPartCounts[k]);
    
    // 销毁旧图表
    if (window.bodyPartChartInstance) {
        window.bodyPartChartInstance.destroy();
    }
    
    if (data.length === 0) {
        // 没有数据时显示提示
        const parent = ctx.parentElement;
        parent.innerHTML = '<p style="text-align: center; color: #888; padding: 40px;">暂无足够数据生成图表</p>';
        return;
    }
    
    // 重新创建canvas
    const parent = ctx.parentElement;
    parent.innerHTML = '<canvas id="body-part-chart"></canvas>';
    const newCtx = document.getElementById('body-part-chart');
    
    const colors = [
        'rgba(255, 99, 132, 0.7)',
        'rgba(54, 162, 235, 0.7)',
        'rgba(255, 206, 86, 0.7)',
        'rgba(75, 192, 192, 0.7)',
        'rgba(153, 102, 255, 0.7)',
        'rgba(255, 159, 64, 0.7)',
        'rgba(199, 199, 199, 0.7)'
    ];
    
    window.bodyPartChartInstance = new Chart(newCtx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });
}

// 格式化日期
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekDay = weekDays[date.getDay()];
    
    return `${year}年${month}月${day}日 ${weekDay}`;
}

// HTML转义防止XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
