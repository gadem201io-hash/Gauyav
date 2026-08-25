// ============================================
// GAUYAV IDE - Main Application Script
// ============================================

class GauyavIDE {
    constructor() {
        this.currentFile = null;
        this.files = {};
        this.settings = this.loadSettings();
        this.selectedAI = 'gemini';
        this.aiCount = 1;
        this.aiTemperature = 0.7;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupDragDrop();
        this.setupModals();
        this.setupEditor();
        this.loadSettings();
    }

    // ============================================
    // Settings Management
    // ============================================

    loadSettings() {
        const saved = localStorage.getItem('gauyavSettings');
        return saved ? JSON.parse(saved) : {
            githubToken: '',
            githubRepo: 'gadem201io-hash/Gauyav',
            buildCommand: './gradlew assembleRelease',
            geminiKey: '',
            claudeKey: '',
            openaiKey: '',
            deepseekKey: '',
            grokKey: '',
            kimiKey: '',
            autoFormat: true,
            autoSave: true,
            theme: 'dark'
        };
    }

    saveSettings() {
        localStorage.setItem('gauyavSettings', JSON.stringify(this.settings));
        this.applyTheme();
    }

    applyTheme() {
        document.body.className = '';
        if (this.settings.theme !== 'dark') {
            document.body.classList.add(`${this.settings.theme}-theme`);
        }
    }

    // ============================================
    // Event Listeners Setup
    // ============================================

    setupEventListeners() {
        // Settings
        document.getElementById('settingsBtn').addEventListener('click', () => this.openSettings());
        document.getElementById('closeSettings').addEventListener('click', () => this.closeSettings());
        document.getElementById('savSettingsBtn').addEventListener('click', () => this.saveSettingsModal());

        // Build
        document.getElementById('buildBtn').addEventListener('click', () => this.buildAPK());

        // File Upload
        document.getElementById('uploadArea').addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });
        document.getElementById('fileInput').addEventListener('change', (e) => this.handleFileUpload(e));

        // Editor
        document.getElementById('codeEditor').addEventListener('input', (e) => this.handleCodeChange(e));
        document.getElementById('codeEditor').addEventListener('keydown', (e) => this.handleKeyDown(e));

        // Format Code
        document.getElementById('formatBtn').addEventListener('click', () => this.formatCode());

        // Language Selection
        document.getElementById('languageBtn').addEventListener('click', () => this.openLanguageModal());
        document.getElementById('closeLangModal').addEventListener('click', () => this.closeLanguageModal());

        // Language Selection
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setLanguage(e.target.dataset.lang));
        });

        // Panel Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target));
        });

        // Chat
        document.getElementById('sendBtn').addEventListener('click', () => this.sendAIMessage());
        document.getElementById('chatInput').addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') this.sendAIMessage();
        });

        // AI Selection
        document.querySelectorAll('.ai-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectAI(e.target.closest('.ai-btn')));
        });

        // AI Options
        document.getElementById('aiCount').addEventListener('change', (e) => {
            this.aiCount = parseInt(e.target.value);
        });
        document.getElementById('aiTemp').addEventListener('change', (e) => {
            this.aiTemperature = parseFloat(e.target.value);
        });

        // Terminal
        document.getElementById('terminalInput').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.executeTerminalCommand(e.target.value);
        });

        this.applyTheme();
    }

    // ============================================
    // Settings Modal
    // ============================================

    openSettings() {
        document.getElementById('settingsModal').classList.add('active');
        
        // Load current settings
        document.getElementById('githubToken').value = this.settings.githubToken;
        document.getElementById('githubRepo').value = this.settings.githubRepo;
        document.getElementById('buildCommand').value = this.settings.buildCommand;
        document.getElementById('geminiKey').value = this.settings.geminiKey;
        document.getElementById('claudeKey').value = this.settings.claudeKey;
        document.getElementById('openaiKey').value = this.settings.openaiKey;
        document.getElementById('deepseekKey').value = this.settings.deepseekKey;
        document.getElementById('grokKey').value = this.settings.grokKey;
        document.getElementById('kimiKey').value = this.settings.kimiKey;
        document.getElementById('autoFormat').checked = this.settings.autoFormat;
        document.getElementById('autoSave').checked = this.settings.autoSave;
        document.getElementById('themeSelect').value = this.settings.theme;
    }

    closeSettings() {
        document.getElementById('settingsModal').classList.remove('active');
    }

    saveSettingsModal() {
        this.settings.githubToken = document.getElementById('githubToken').value;
        this.settings.githubRepo = document.getElementById('githubRepo').value;
        this.settings.buildCommand = document.getElementById('buildCommand').value;
        this.settings.geminiKey = document.getElementById('geminiKey').value;
        this.settings.claudeKey = document.getElementById('claudeKey').value;
        this.settings.openaiKey = document.getElementById('openaiKey').value;
        this.settings.deepseekKey = document.getElementById('deepseekKey').value;
        this.settings.grokKey = document.getElementById('grokKey').value;
        this.settings.kimiKey = document.getElementById('kimiKey').value;
        this.settings.autoFormat = document.getElementById('autoFormat').checked;
        this.settings.autoSave = document.getElementById('autoSave').checked;
        this.settings.theme = document.getElementById('themeSelect').value;

        this.saveSettings();
        this.closeSettings();
        this.log('✓ Settings saved!', 'success');
    }

    // ============================================
    // Drag & Drop
    // ============================================

    setupDragDrop() {
        const uploadArea = document.getElementById('uploadArea');

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = 'var(--primary)';
            uploadArea.style.background = 'rgba(99, 102, 241, 0.1)';
        });

        uploadArea.addEventListener('dragleave', (e) => {
            if (e.target === uploadArea) {
                uploadArea.style.borderColor = 'var(--border)';
                uploadArea.style.background = 'transparent';
            }
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = 'var(--border)';
            uploadArea.style.background = 'transparent';
            this.handleDrop(e.dataTransfer.items);
        });
    }

    handleDrop(items) {
        for (let item of items) {
            if (item.kind === 'file') {
                const file = item.getAsFile();
                this.processFile(file);
            }
        }
    }

    handleFileUpload(e) {
        for (let file of e.target.files) {
            this.processFile(file);
        }
    }

    processFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const name = file.name;
            const content = e.target.result;

            this.files[name] = {
                name: name,
                content: content,
                language: this.detectLanguage(name)
            };

            this.addFileToTree(name);
            this.log(`✓ Loaded: ${name}`, 'success');
        };
        reader.readAsText(file);
    }

    detectLanguage(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const langMap = {
            'js': 'javascript', 'ts': 'typescript', 'java': 'java', 'kt': 'kotlin',
            'py': 'python', 'cpp': 'cpp', 'cs': 'csharp', 'php': 'php',
            'rb': 'ruby', 'go': 'go', 'rs': 'rust', 'swift': 'swift',
            'xml': 'xml', 'json': 'json', 'css': 'css', 'html': 'html',
            'gradle': 'gradle', 'sh': 'bash'
        };
        return langMap[ext] || 'javascript';
    }

    addFileToTree(filename) {
        const fileTree = document.getElementById('fileTree');
        if (!fileTree.querySelector(`[data-file="${filename}"]`)) {
            const item = document.createElement('div');
            item.className = 'file-item';
            item.dataset.file = filename;
            item.innerHTML = `<i class="fas fa-file-code"></i> ${filename}`;
            item.addEventListener('click', () => this.openFile(filename));
            fileTree.appendChild(item);
        }
    }

    openFile(filename) {
        if (!this.files[filename]) return;

        this.currentFile = filename;
        const file = this.files[filename];

        document.getElementById('codeEditor').value = file.content;
        document.querySelectorAll('.file-item').forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-file="${filename}"]`).classList.add('active');

        this.addEditorTab(filename);
        this.highlightCode(file.content, file.language);
    }

    addEditorTab(filename) {
        const tabs = document.getElementById('editorTabs');
        if (!tabs.querySelector(`[data-tab="${filename}"]`)) {
            const tab = document.createElement('div');
            tab.className = 'editor-tab active';
            tab.dataset.tab = filename;
            tab.innerHTML = `
                <i class="fas fa-file-code"></i>
                ${filename}
                <span class="close-tab">×</span>
            `;
            
            document.querySelectorAll('.editor-tab').forEach(t => t.classList.remove('active'));
            tabs.appendChild(tab);

            tab.querySelector('.close-tab').addEventListener('click', (e) => {
                e.stopPropagation();
                tab.remove();
                if (this.currentFile === filename) {
                    this.currentFile = null;
                    document.getElementById('codeEditor').value = '';
                }
            });
        } else {
            document.querySelectorAll('.editor-tab').forEach(t => t.classList.remove('active'));
            tabs.querySelector(`[data-tab="${filename}"]`).classList.add('active');
        }
    }

    // ============================================
    // Code Editor
    // ============================================

    setupEditor() {
        const editor = document.getElementById('codeEditor');
        editor.addEventListener('scroll', () => {
            document.getElementById('highlightCode').scrollTop = editor.scrollTop;
            document.getElementById('highlightCode').scrollLeft = editor.scrollLeft;
        });
    }

    handleCodeChange(e) {
        const code = e.target.value;
        const language = this.currentFile ? this.files[this.currentFile].language : 'javascript';
        
        this.highlightCode(code, language);

        if (this.currentFile && this.settings.autoSave) {
            this.files[this.currentFile].content = code;
        }
    }

    handleKeyDown(e) {
        if (e.key === 'Tab') {
            e.preventDefault();
            const editor = e.target;
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            editor.value = editor.value.substring(0, start) + '\t' + editor.value.substring(end);
            editor.selectionStart = editor.selectionEnd = start + 1;
            this.handleCodeChange({ target: editor });
        }
    }

    highlightCode(code, language) {
        const codeBlock = document.getElementById('highlightedCode');
        codeBlock.textContent = code;
        codeBlock.className = `language-${language}`;

        try {
            hljs.highlightElement(codeBlock);
        } catch (e) {
            console.log('Language not available:', language);
        }
    }

    formatCode() {
        // Simple formatting (can be enhanced)
        const editor = document.getElementById('codeEditor');
        let code = editor.value;
        
        code = code.replace(/\t/g, '    '); // Replace tabs with spaces
        code = code.split('\n').map(line => line.trimEnd()).join('\n'); // Remove trailing spaces
        
        editor.value = code;
        this.handleCodeChange({ target: editor });
        this.log('✓ Code formatted!', 'success');
    }

    setLanguage(language) {
        if (this.currentFile) {
            this.files[this.currentFile].language = language;
            this.highlightCode(this.files[this.currentFile].content, language);
        }
        this.closeLanguageModal();
    }

    // ============================================
    // Modal Management
    // ============================================

    setupModals() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('active');
            }
        });
    }

    openLanguageModal() {
        document.getElementById('languageModal').classList.add('active');
    }

    closeLanguageModal() {
        document.getElementById('languageModal').classList.remove('active');
    }

    // ============================================
    // Tab Switching
    // ============================================

    switchTab(btn) {
        const tabName = btn.dataset.tab;
        const parent = btn.parentElement;
        
        // Remove active from all tabs
        parent.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
        parent.parentElement.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        
        // Add active to clicked tab
        btn.classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');
    }

    // ============================================
    // AI Integration
    // ============================================

    selectAI(btn) {
        document.querySelectorAll('.ai-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedAI = btn.dataset.ai;
    }

    async sendAIMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        if (!message) return;

        input.value = '';

        // Add user message
        this.addChatMessage(message, 'user');

        const codeContext = document.getElementById('codeEditor').value;
        const prompt = `${message}\n\nCode context:\n\`\`\`\n${codeContext}\n\`\`\``;

        // Run multiple AI models in parallel
        for (let i = 0; i < this.aiCount; i++) {
            this.queryAI(prompt, i + 1);
        }
    }

    async queryAI(prompt, botNumber) {
        const aiModels = ['gemini', 'claude', 'openai', 'deepseek', 'grok', 'kimi'];
        const models = [];

        // Select models based on count
        for (let i = 0; i < this.aiCount; i++) {
            const index = (aiModels.indexOf(this.selectedAI) + i) % aiModels.length;
            models.push(aiModels[index]);
        }

        const model = models[botNumber - 1];
        const apiKey = this.settings[`${model}Key`];

        if (!apiKey) {
            this.addChatMessage(`⚠️ No API key for ${model}. Configure in Settings.`, 'ai', model);
            return;
        }

        try {
            let response = '';

            if (model === 'gemini') {
                response = await this.queryGemini(prompt, apiKey);
            } else if (model === 'claude') {
                response = await this.queryClaude(prompt, apiKey);
            } else if (model === 'openai') {
                response = await this.queryOpenAI(prompt, apiKey);
            } else if (model === 'deepseek') {
                response = await this.queryDeepSeek(prompt, apiKey);
            } else if (model === 'grok') {
                response = await this.queryGrok(prompt, apiKey);
            } else if (model === 'kimi') {
                response = await this.queryKimi(prompt, apiKey);
            }

            this.addChatMessage(response, 'ai', model);
        } catch (error) {
            this.addChatMessage(`❌ Error: ${error.message}`, 'ai', model);
        }
    }

    async queryGemini(prompt, apiKey) {
        try {
            const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=' + apiKey, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: this.aiTemperature }
                })
            });
            
            if (!response.ok) {
                throw new Error(`Gemini API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Check for errors in response
            if (data.error) {
                throw new Error(data.error.message || 'Gemini API error');
            }
            
            // Safely access nested properties
            if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
                return data.candidates[0].content.parts[0].text;
            } else {
                throw new Error('Invalid response format from Gemini');
            }
        } catch (error) {
            throw new Error(`Gemini: ${error.message}`);
        }
    }

    async queryClaude(prompt, apiKey) {
        try {
            const response = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'x-api-key': apiKey,
                    'anthropic-version': '2023-06-01',
                    'content-type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'claude-3-sonnet-20240229',
                    max_tokens: 1024,
                    messages: [{ role: 'user', content: prompt }],
                    temperature: this.aiTemperature
                })
            });
            
            if (!response.ok) {
                throw new Error(`Claude API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data?.content?.[0]?.text) {
                return data.content[0].text;
            } else {
                throw new Error('Invalid response format from Claude');
            }
        } catch (error) {
            throw new Error(`Claude: ${error.message}`);
        }
    }

    async queryOpenAI(prompt, apiKey) {
        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [{ role: 'user', content: prompt }],
                    temperature: this.aiTemperature,
                    max_tokens: 1024
                })
            });
            
            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data?.choices?.[0]?.message?.content) {
                return data.choices[0].message.content;
            } else {
                throw new Error('Invalid response format from OpenAI');
            }
        } catch (error) {
            throw new Error(`OpenAI: ${error.message}`);
        }
    }

    async queryDeepSeek(prompt, apiKey) {
        try {
            const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'deepseek-chat',
                    messages: [{ role: 'user', content: prompt }],
                    temperature: this.aiTemperature
                })
            });
            
            if (!response.ok) {
                throw new Error(`DeepSeek API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data?.choices?.[0]?.message?.content) {
                return data.choices[0].message.content;
            } else {
                throw new Error('Invalid response format from DeepSeek');
            }
        } catch (error) {
            throw new Error(`DeepSeek: ${error.message}`);
        }
    }

    async queryGrok(prompt, apiKey) {
        try {
            const response = await fetch('https://api.x.ai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'grok-beta',
                    messages: [{ role: 'user', content: prompt }],
                    temperature: this.aiTemperature
                })
            });
            
            if (!response.ok) {
                throw new Error(`Grok API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data?.choices?.[0]?.message?.content) {
                return data.choices[0].message.content;
            } else {
                throw new Error('Invalid response format from Grok');
            }
        } catch (error) {
            throw new Error(`Grok: ${error.message}`);
        }
    }

    async queryKimi(prompt, apiKey) {
        try {
            const response = await fetch('https://api.moonshot.cn/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'moonshot-v1-8k',
                    messages: [{ role: 'user', content: prompt }],
                    temperature: this.aiTemperature
                })
            });
            
            if (!response.ok) {
                throw new Error(`Kimi API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data?.choices?.[0]?.message?.content) {
                return data.choices[0].message.content;
            } else {
                throw new Error('Invalid response format from Kimi');
            }
        } catch (error) {
            throw new Error(`Kimi: ${error.message}`);
        }
    }

    addChatMessage(text, type, aiName = null) {
        const messagesDiv = document.getElementById('chatMessages');
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;

        if (aiName) {
            const nameEl = document.createElement('div');
            nameEl.className = 'message-ai-name';
            nameEl.textContent = `🤖 ${aiName.toUpperCase()}`;
            messageEl.appendChild(nameEl);
        }

        const textEl = document.createElement('div');
        textEl.textContent = text;
        messageEl.appendChild(textEl);

        messagesDiv.appendChild(messageEl);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    // ============================================
    // Build & Deploy
    // ============================================

    buildAPK() {
        if (!this.settings.githubToken || !this.settings.githubRepo) {
            this.log('❌ Configure GitHub settings first!', 'error');
            this.openSettings();
            return;
        }

        this.log('🔨 Starting APK build...', 'warning');
        this.commitAndPush();
    }

    async commitAndPush() {
        try {
            const [owner, repo] = this.settings.githubRepo.split('/');
            
            // Prepare files for commit
            const files = Object.values(this.files).map(f => ({
                path: f.name,
                content: f.content
            }));

            for (let file of files) {
                await this.pushFileToGitHub(owner, repo, file);
            }

            this.log('✓ Files committed to GitHub', 'success');
            this.triggerGitHubActions(owner, repo);
        } catch (error) {
            this.log(`❌ Commit failed: ${error.message}`, 'error');
        }
    }

    async pushFileToGitHub(owner, repo, file) {
        const path = file.path;
        const content = btoa(file.content); // Base64 encode
        const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

        const response = await fetch(url, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${this.settings.githubToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: `Update ${path}`,
                content: content,
                branch: 'main'
            })
        });

        if (!response.ok) {
            throw new Error(`Failed to push ${path}`);
        }
    }

    async triggerGitHubActions(owner, repo) {
        this.log('🚀 Triggering GitHub Actions...', 'warning');
        
        // Create a build workflow file if it doesn't exist
        const workflowContent = `
name: Build APK

on:
  push:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Java
      uses: actions/setup-java@v3
      with:
        java-version: '11'
        distribution: 'adopt'
    
    - name: Build APK
      run: ${this.settings.buildCommand}
    
    - name: Upload APK
      uses: actions/upload-artifact@v3
      with:
        name: apk
        path: |
          app/build/outputs/apk/**/*.apk
          app/build/outputs/bundle/**/*.aab
`;

        try {
            await this.pushFileToGitHub(owner, repo, {
                path: '.github/workflows/build.yml',
                content: workflowContent
            });
            
            this.log('✓ Build workflow created', 'success');
            this.monitorBuildStatus(owner, repo);
        } catch (error) {
            this.log(`Build workflow error: ${error.message}`, 'error');
        }
    }

    async monitorBuildStatus(owner, repo) {
        this.log('📊 Monitoring build status...', 'warning');
        
        const checkStatus = async () => {
            try {
                const response = await fetch(
                    `https://api.github.com/repos/${owner}/${repo}/actions/runs`,
                    {
                        headers: {
                            'Authorization': `Bearer ${this.settings.githubToken}`
                        }
                    }
                );
                
                const data = await response.json();
                const latestRun = data.workflow_runs[0];
                
                if (latestRun.status === 'completed') {
                    if (latestRun.conclusion === 'success') {
                        this.log('✅ APK build successful!', 'success');
                        this.log(`Status: ${latestRun.conclusion.toUpperCase()}`, 'success');
                    } else {
                        this.log(`❌ Build failed: ${latestRun.conclusion}`, 'error');
                    }
                } else {
                    this.log(`Build status: ${latestRun.status}...`, 'warning');
                    setTimeout(checkStatus, 5000);
                }
            } catch (error) {
                this.log(`Status check error: ${error.message}`, 'error');
            }
        };

        await checkStatus();
    }

    // ============================================
    // Terminal
    // ============================================

    executeTerminalCommand(command) {
        const terminal = document.getElementById('terminal');
        const input = document.getElementById('terminalInput');
        
        this.log(`$ ${command}`);
        input.value = '';

        // Simulate command execution
        if (command.startsWith('build')) {
            this.buildAPK();
        } else if (command.startsWith('push')) {
            this.commitAndPush();
        } else if (command === 'clear') {
            terminal.innerHTML = '';
        } else if (command.startsWith('help')) {
            this.log('Available commands:');
            this.log('  build      - Build APK');
            this.log('  push       - Push files to GitHub');
            this.log('  clear      - Clear terminal');
            this.log('  save       - Save all files');
        } else {
            this.log('Command not found. Type "help" for available commands.', 'warning');
        }
    }

    // ============================================
    // Logging
    // ============================================

    log(message, type = 'info') {
        const terminal = document.getElementById('terminal');
        const line = document.createElement('div');
        line.className = `terminal-line ${type === 'success' ? 'success' : type === 'error' ? 'error' : type === 'warning' ? 'warning' : ''}`;
        line.textContent = message;
        terminal.appendChild(line);
        terminal.scrollTop = terminal.scrollHeight;

        // Also add to build log
        const buildLog = document.getElementById('buildLog');
        const logLine = document.createElement('div');
        logLine.className = `log-line ${type === 'success' ? 'success' : type === 'error' ? 'error' : type === 'warning' ? 'warning' : ''}`;
        logLine.textContent = message;
        buildLog.appendChild(logLine);
        buildLog.scrollTop = buildLog.scrollHeight;
    }
}

// ============================================
// Initialize Application
// ============================================

let ide;
document.addEventListener('DOMContentLoaded', () => {
    ide = new GauyavIDE();
    console.log('✅ Gauyav IDE Ready!');
});

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        if (e.key === 's') {
            e.preventDefault();
            if (ide.currentFile) {
                ide.files[ide.currentFile].content = document.getElementById('codeEditor').value;
                ide.log(`✓ ${ide.currentFile} saved!`, 'success');
            }
        }
        if (e.key === 'k') {
            e.preventDefault();
            document.getElementById('settingsBtn').click();
        }
        if (e.key === 'l') {
            e.preventDefault();
            document.getElementById('languageBtn').click();
        }
    }
});
